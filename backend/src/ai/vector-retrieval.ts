/**
 * Vector retrieval for the AI tutor (architecture phase 5 — pgvector RAG).
 *
 * - `chunkCorpusEntry()`  splits a CorpusEntry into section-level chunks.
 * - `embedTexts()`        OpenAI embeddings over fetch (server-only key).
 * - `embedCorpusSources()` (re)embeds the given corpus sources, skipping
 *                          chunks whose content hash is unchanged.
 * - `searchCurriculum()`  semantic top-k via `match_curriculum_chunks`, with
 *                          query results cached in the two-tier hot cache.
 *
 * Disabled unless `RAG_VECTOR_ENABLED=true` and `OPENAI_API_KEY` is set; when
 * disabled `searchCurriculum` returns [] and callers keep the existing
 * lexical corpus retrieval — the vector path is strictly additive.
 */
import { createHash } from "node:crypto";
import type { CorpusEntry } from "./curriculum-corpus.js";
import { getCorpus } from "./curriculum-corpus.js";
import { supabaseAdmin } from "../db/supabase.js";
import { cached } from "../lib/distributed-cache.js";
import { logger } from "../lib/logger.js";

export const EMBEDDING_DIMENSIONS = 1536;
const MAX_CHUNK_CHARS = 6_000;
const EMBED_BATCH = 64;

export function embeddingModel(): string {
  return process.env.EMBEDDING_MODEL?.trim() || "text-embedding-3-small";
}

export function isVectorRagEnabled(env: NodeJS.ProcessEnv = process.env): boolean {
  const flag = env.RAG_VECTOR_ENABLED?.trim().toLowerCase();
  return (flag === "1" || flag === "true" || flag === "yes") && Boolean(env.OPENAI_API_KEY?.trim());
}

export interface CurriculumChunk {
  id: string;
  source_id: string;
  class_level: string;
  subject: string;
  unit: string;
  topic_slug: string;
  title: string;
  section_label: string;
  content: string;
  content_hash: string;
}

export function chunkCorpusEntry(entry: CorpusEntry): CurriculumChunk[] {
  if (entry.filler) return [];
  const chunks: CurriculumChunk[] = [];
  entry.sections.forEach((section, index) => {
    const body = section.lines.join("\n").trim();
    if (!body) return;
    const content = `${entry.title} — ${section.label}\n${body}`.slice(0, MAX_CHUNK_CHARS);
    chunks.push({
      id: `${entry.id}#${index}`,
      source_id: entry.id,
      class_level: entry.classLevel,
      subject: entry.subject,
      unit: entry.unit,
      topic_slug: entry.topicSlug,
      title: entry.title,
      section_label: section.label,
      content,
      content_hash: createHash("sha256").update(content).digest("hex"),
    });
  });
  return chunks;
}

export async function embedTexts(texts: string[]): Promise<number[][]> {
  const key = process.env.OPENAI_API_KEY?.trim();
  if (!key) throw new Error("OPENAI_API_KEY is not set");
  const out: number[][] = [];
  for (let i = 0; i < texts.length; i += EMBED_BATCH) {
    const batch = texts.slice(i, i + EMBED_BATCH);
    const res = await fetch("https://api.openai.com/v1/embeddings", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model: embeddingModel(), input: batch, dimensions: EMBEDDING_DIMENSIONS }),
    });
    if (!res.ok) throw new Error(`embeddings ${res.status}: ${(await res.text()).slice(0, 200)}`);
    const body = (await res.json()) as { data: Array<{ index: number; embedding: number[] }> };
    const sorted = [...body.data].sort((a, b) => a.index - b.index);
    out.push(...sorted.map((d) => d.embedding));
  }
  return out;
}

/** (Re)embed the given corpus sources. Returns counts; never embeds unchanged chunks. */
export async function embedCorpusSources(
  sourceIds: readonly string[] | "all",
  opts: { dryRun?: boolean } = {},
): Promise<{ chunks: number; embedded: number; skipped: number }> {
  const corpus = getCorpus();
  const wanted = sourceIds === "all" ? null : new Set(sourceIds);
  const chunks = corpus.entries
    .filter((e) => !wanted || wanted.has(e.id))
    .flatMap(chunkCorpusEntry);
  if (!chunks.length) return { chunks: 0, embedded: 0, skipped: 0 };

  const existing = new Map<string, string>();
  const ids = chunks.map((c) => c.id);
  for (let i = 0; i < ids.length; i += 500) {
    const { data, error } = await supabaseAdmin
      .from("curriculum_embeddings")
      .select("id, content_hash, model")
      .in("id", ids.slice(i, i + 500));
    if (error) throw new Error(`curriculum_embeddings read: ${error.message}`);
    for (const row of (data ?? []) as Array<{ id: string; content_hash: string; model: string }>) {
      if (row.model === embeddingModel()) existing.set(row.id, row.content_hash);
    }
  }
  const stale = chunks.filter((c) => existing.get(c.id) !== c.content_hash);
  if (opts.dryRun || !stale.length) {
    return { chunks: chunks.length, embedded: 0, skipped: chunks.length - stale.length };
  }

  const vectors = await embedTexts(stale.map((c) => c.content));
  const rows = stale.map((c, i) => ({
    ...c,
    model: embeddingModel(),
    embedding: JSON.stringify(vectors[i]),
    updated_at: new Date().toISOString(),
  }));
  for (let i = 0; i < rows.length; i += 200) {
    const { error } = await supabaseAdmin.from("curriculum_embeddings").upsert(rows.slice(i, i + 200));
    if (error) throw new Error(`curriculum_embeddings upsert: ${error.message}`);
  }
  logger.info("rag.embedded", { chunks: chunks.length, embedded: stale.length });
  return { chunks: chunks.length, embedded: stale.length, skipped: chunks.length - stale.length };
}

export interface CurriculumMatch {
  id: string;
  source_id: string;
  class_level: string;
  subject: string;
  unit: string;
  topic_slug: string;
  title: string;
  section_label: string;
  content: string;
  similarity: number;
}

/** Semantic top-k. Returns [] when vector RAG is disabled or on any failure. */
export async function searchCurriculum(
  query: string,
  opts: { limit?: number; classLevel?: string; subject?: string } = {},
): Promise<CurriculumMatch[]> {
  const q = query.trim();
  if (!q || !isVectorRagEnabled()) return [];
  const limit = Math.min(Math.max(opts.limit ?? 8, 1), 20);
  const cacheKey = `rag:${createHash("sha1")
    .update(`${embeddingModel()}|${opts.classLevel ?? ""}|${opts.subject ?? ""}|${limit}|${q.toLowerCase()}`)
    .digest("hex")}`;
  try {
    return await cached(cacheKey, async () => {
      const [vector] = await embedTexts([q.slice(0, 4_000)]);
      const { data, error } = await supabaseAdmin.rpc("match_curriculum_chunks", {
        query_embedding: JSON.stringify(vector),
        match_count: limit,
        filter_class: opts.classLevel ?? null,
        filter_subject: opts.subject ?? null,
      });
      if (error) throw new Error(error.message);
      return (data ?? []) as CurriculumMatch[];
    }, 600);
  } catch (err) {
    logger.warn("rag.search_failed", { error: err instanceof Error ? err.message : String(err) });
    return [];
  }
}
