/**
 * Vector embeddings generator (architecture phase 5 — build-time RAG pipeline).
 *
 *   npm run rag:embed                 # embed new/changed corpus chunks
 *   npm run rag:embed -- --dry-run    # report what would be embedded
 *   npm run rag:embed -- --source content/notes/.../topic.json   (repeatable)
 *   npm run rag:embed -- --limit 100  (cap chunks per run)
 *
 * Needs SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY and VOYAGE_API_KEY (backend/.env
 * or CI secrets) and migration 044_curriculum_embeddings.sql applied.
 * Incremental: unchanged chunks (same content hash + model) are skipped, and
 * each batch is upserted immediately so rate-limited runs resume cleanly.
 */
import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(here, "..", ".env") });
dotenv.config({ path: path.join(here, "..", "..", ".env") });

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const sources: string[] = [];
let limit = 0;
for (let i = 0; i < args.length; i++) {
  if (args[i] === "--source" && args[i + 1]) sources.push(args[++i]);
  if (args[i] === "--limit" && args[i + 1]) limit = Number(args[++i]) || 0;
}

const required = ["SUPABASE_URL", "SUPABASE_SERVICE_ROLE_KEY", ...(dryRun ? [] : ["VOYAGE_API_KEY"])];
for (const key of required) {
  if (!process.env[key]?.trim()) {
    console.error(`[rag:embed] ${key} is not set — aborting.`);
    process.exit(1);
  }
}

const { embedCorpusSources, embeddingModel } = await import("../src/ai/vector-retrieval.js");
const started = Date.now();
const result = await embedCorpusSources(sources.length ? sources : "all", { dryRun, limit });
console.log(
  `[rag:embed] model=${embeddingModel()} chunks=${result.chunks} embedded=${result.embedded} ` +
    `unchanged=${result.skipped} tokens=${result.totalTokens}` +
    `${dryRun ? ` toEmbed=${result.chunks - result.skipped} (dry run)` : ""} ` +
    `in ${((Date.now() - started) / 1000).toFixed(1)}s`,
);
