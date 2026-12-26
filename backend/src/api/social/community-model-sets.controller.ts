import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { Router, type Request, type Response } from "express";
import { rateLimit } from "../../middleware/rateLimit.js";
import { resolveDataPath } from "../../utils/paths.js";

/**
 * Community model sets API.
 *
 * GET /api/community/model-sets?kind=cee|neb&subject=<slug>&classLevel=class-11|class-12&limit=100
 *
 * Reads the GitHub Actions generated sets under `content/community/model-sets/`.
 * In non-test environments it refreshes from raw GitHub every 10 minutes so new
 * `community-model-sets.yml` pushes appear live on Web and Android without
 * needing a Firebase Functions redeploy; local disk files are always the fallback.
 */

export type ModelSetKind = "cee" | "neb";

export interface CommunityModelSetItem {
  id: string;
  kind: ModelSetKind;
  subject: string;
  classLevel: string;
  question: string;
  answer: string;
  explanation: string;
  extraSolution: string;
  provider: string;
  model: string;
  createdAt: string;
}

const KNOWN_SUBJECTS = ["physics", "chemistry", "biology", "mathematics", "english", "nepali"] as const;
const RAW_GITHUB_BASE =
  "https://raw.githubusercontent.com/ownerforai-byte/educational-platform-global/main/content/community/model-sets";
const CACHE_TTL_MS = 10 * 60_000;
const FETCH_TIMEOUT_MS = 4_000;

interface CacheEntry {
  items: CommunityModelSetItem[];
  fetchedAt: number;
}

let cache: CacheEntry | null = null;

function knownFiles(): Array<{ filename: string; kind: ModelSetKind; subject: string }> {
  const out: Array<{ filename: string; kind: ModelSetKind; subject: string }> = [];
  for (const subject of KNOWN_SUBJECTS) {
    out.push({ filename: `${subject}.json`, kind: "neb", subject });
    out.push({ filename: `cee-${subject}.json`, kind: "cee", subject });
  }
  return out;
}

export function normalizeSubjectSlug(raw: string): string {
  const cleaned = raw.trim().toLowerCase().replace(/^class-\d+(?:-notes)?-?/, "");
  if (cleaned === "math" || cleaned === "maths") return "mathematics";
  const match = KNOWN_SUBJECTS.find((subject) => cleaned === subject || cleaned.startsWith(`${subject}-`));
  return match ?? cleaned;
}

export function normalizeClassLevel(raw: unknown): string {
  const value = typeof raw === "string" ? raw.trim().toLowerCase() : "";
  if (value === "class-11" || value === "11" || value === "class-11-notes") return "class-11";
  if (value === "class-12" || value === "12" || value === "class-12-notes") return "class-12";
  return "neb-plus2";
}

function stableId(kind: ModelSetKind, subject: string, question: string, createdAt: string, index: number): string {
  const digest = createHash("sha1")
    .update(`${kind}|${subject}|${createdAt}|${question.slice(0, 120)}`)
    .digest("hex")
    .slice(0, 10);
  return `${kind}-${subject}-${index}-${digest}`;
}

function normalizeItems(
  rawList: unknown,
  fallbackKind: ModelSetKind,
  fallbackSubject: string,
): CommunityModelSetItem[] {
  if (!Array.isArray(rawList)) return [];
  const items: CommunityModelSetItem[] = [];
  rawList.forEach((row, index) => {
    if (!row || typeof row !== "object") return;
    const entry = row as Record<string, unknown>;
    const question = typeof entry.question === "string" ? entry.question.trim() : "";
    const answer = typeof entry.answer === "string" ? entry.answer.trim() : "";
    const explanation = typeof entry.explanation === "string" ? entry.explanation.trim() : "";
    const extraSolution = typeof entry.extraSolution === "string" ? entry.extraSolution.trim() : "";
    if (!question || !answer) return;

    const kindRaw = typeof entry.kind === "string" ? entry.kind.trim().toLowerCase() : fallbackKind;
    const kind: ModelSetKind = kindRaw === "cee" ? "cee" : "neb";
    const subjectRaw = typeof entry.subject === "string" ? entry.subject : fallbackSubject;
    const subject = normalizeSubjectSlug(subjectRaw || fallbackSubject);
    const createdAt = typeof entry.createdAt === "string" ? entry.createdAt.trim() : "";
    const provider = typeof entry.provider === "string" ? entry.provider.trim() : "";
    const model = typeof entry.model === "string" ? entry.model.trim() : "";
    const classLevel = normalizeClassLevel(entry.classLevel);

    items.push({
      id: stableId(kind, subject, question, createdAt, index),
      kind,
      subject,
      classLevel,
      question,
      answer,
      explanation,
      extraSolution,
      provider,
      model,
      createdAt,
    });
  });
  return items;
}

async function readLocalFile(filename: string): Promise<unknown[] | null> {
  try {
    const filePath = path.join(resolveDataPath("community", "model-sets"), filename);
    const raw = await readFile(filePath, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

async function readRemoteFile(filename: string): Promise<unknown[] | null> {
  try {
    const res = await fetch(`${RAW_GITHUB_BASE}/${filename}`, {
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      headers: { Accept: "application/json" },
    });
    if (!res.ok) return null;
    const parsed = await res.json();
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function dedupeAndSort(items: CommunityModelSetItem[]): CommunityModelSetItem[] {
  const seen = new Set<string>();
  const out: CommunityModelSetItem[] = [];
  for (const item of items) {
    const key = `${item.kind}|${item.subject}|${item.question.toLowerCase().replace(/\s+/g, " ")}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(item);
  }
  out.sort((a, b) => {
    const ta = a.createdAt ? Date.parse(a.createdAt) : 0;
    const tb = b.createdAt ? Date.parse(b.createdAt) : 0;
    if (tb !== ta) return tb - ta;
    return b.id.localeCompare(a.id);
  });
  return out;
}

export async function loadAllModelSets(options?: { allowRemote?: boolean }): Promise<CommunityModelSetItem[]> {
  const now = Date.now();
  const allowRemote = options?.allowRemote ?? process.env.NODE_ENV !== "test";

  if (cache && now - cache.fetchedAt < CACHE_TTL_MS) {
    return cache.items;
  }

  const files = knownFiles();
  const batches = await Promise.all(
    files.map(async ({ filename, kind, subject }) => {
      const local = await readLocalFile(filename);
      const remote = allowRemote ? await readRemoteFile(filename) : null;
      const merged: CommunityModelSetItem[] = [
        ...normalizeItems(remote, kind, subject),
        ...normalizeItems(local, kind, subject),
      ];
      return merged;
    }),
  );

  const items = dedupeAndSort(batches.flat());
  cache = { items, fetchedAt: now };
  return items;
}

export function clearModelSetsCache(): void {
  cache = null;
}

const router = Router();

router.get("/", rateLimit, async (req: Request, res: Response) => {
  try {
    const kindParam = typeof req.query.kind === "string" ? req.query.kind.trim().toLowerCase() : "";
    const subjectParam = typeof req.query.subject === "string" ? req.query.subject.trim() : "";
    const classParam = typeof req.query.classLevel === "string" ? req.query.classLevel.trim() : "";
    const limitRaw = Number(req.query.limit);
    const limit = Number.isFinite(limitRaw) && limitRaw > 0 ? Math.min(Math.floor(limitRaw), 300) : 100;

    const all = await loadAllModelSets();
    const normalizedSubject = subjectParam ? normalizeSubjectSlug(subjectParam) : "";
    const normalizedClass = classParam ? normalizeClassLevel(classParam) : "";

    const filtered = all.filter((item) => {
      if (kindParam === "cee" || kindParam === "neb") {
        if (item.kind !== kindParam) return false;
      }
      if (normalizedSubject && normalizedSubject !== "all" && item.subject !== normalizedSubject) {
        return false;
      }
      if (
        normalizedClass &&
        classParam.toLowerCase() !== "all" &&
        item.classLevel !== normalizedClass &&
        item.classLevel !== "neb-plus2"
      ) {
        return false;
      }
      return true;
    });

    const subjects = Array.from(new Set(all.map((item) => item.subject))).sort();
    const kinds = Array.from(new Set(all.map((item) => item.kind))).sort();
    const updatedAt = all[0]?.createdAt ?? "";

    res.set("Cache-Control", "public, max-age=120, stale-while-revalidate=600");
    res.json({
      items: filtered.slice(0, limit),
      total: filtered.length,
      subjects,
      kinds,
      updatedAt,
    });
  } catch {
    res.status(500).json({ error: "Could not load community model sets." });
  }
});

export default router;
