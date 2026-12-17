import { readFile } from "fs/promises";
import { contentCache } from "../../lib/cache.js";
import { loadManifestSnapshot } from "../../lib/manifest-snapshot.js";
import { resolveDataPath } from "../../utils/paths";

/**
 * Shared reader for the website content manifest
 * (`frontend/public/data/content/manifest.json`, generated from `content/`).
 *
 * REUSE (Agent 2 boundary): the PYQ and formula-sheet catalogs read the SAME
 * manifest the website's corpus loaders consume — no duplicated curriculum
 * data, no new authoring surface. The manifest is static between deploys, so
 * the pagination anchor in the list routes is a stable list index.
 *
 * Entry shape (subset the mobile routes need):
 *   { path: "practice/questions/class-11/physics/<unit>/01-neb-2023.json",
 *     data: { title, unitSlug, topicSlug, source, notes: string[] } }
 */
export interface ManifestEntry {
  path: string;
  data: {
    title?: unknown;
    unitSlug?: unknown;
    topicSlug?: unknown;
    source?: unknown;
    notes?: unknown;
    /**
     * Structured question rows (`{ question, marks, solution }`) carried by
     * `practice/questions/**` entries in the current corpus generation. The
     * catalog counts them via [lineCountOf]; the /file routes read the source
     * files for the full payloads.
     */
    questions?: unknown;
    /**
     * Pre-built mind-map tree carried by `visuals/mindmaps/**` entries
     * (`{ id, label, children? }`). ADDITIVE (Wave 3 cluster E): the mobile
     * mindmap catalog reads this inline tree — no tree builder is ported.
     * Existing PYQ/formula readers ignore the field, so behavior is unchanged.
     */
    root?: unknown;
  };
}

/**
 * The raw pre-built mind-map root off a manifest entry (or null). ADDITIVE
 * (Wave 3 cluster E) — validation of the tree shape lives in the mindmap route.
 */
export function mindmapRootOf(entry: ManifestEntry): unknown {
  return entry.data.root ?? null;
}

/** Load (and cache) the shared content manifest. Empty array if absent. */
export async function loadContentManifest(): Promise<ManifestEntry[]> {
  return contentCache.getOrLoad(
    "mobile-manifest:content",
    CONTENT_MANIFEST_CACHE_TTL_MS,
    async () => {
      const sourcePath = resolveDataPath("content", "manifest.json");
      try {
        // Fast path: a sidecar snapshot of the PARSED manifest (rebuilt only
        // when the source file's mtime/size changes) keeps restarts and TTL
        // expirations off the multi-second 38MB JSON.parse.
        const snapshot = await loadManifestSnapshot<ManifestEntry>(sourcePath);
        if (snapshot) return snapshot;
      } catch {
        // Snapshot plumbing is best-effort; fall through to the raw read.
      }
      try {
        const raw = await readFile(sourcePath, "utf-8");
        const parsed = JSON.parse(raw) as unknown;
        return Array.isArray(parsed) ? (parsed as ManifestEntry[]) : [];
      } catch {
        // The manifest is a generated artifact; a deploy without it must degrade
        // to an honest empty catalog, never a 500.
        return [];
      }
    },
    // Serve stale while a background re-parse refreshes it: a request NEVER
    // blocks on the 38MB parse after the first load.
    CONTENT_MANIFEST_STALE_MS,
  );
}

/**
 * Manifest cache windows. The manifest is a generated artifact that only
 * changes between deploys, so the in-process window can be long; the disk
 * snapshot (lib/manifest-snapshot.ts) makes even the rebuild cheap.
 */
export const CONTENT_MANIFEST_CACHE_TTL_MS = 10 * 60_000;
export const CONTENT_MANIFEST_STALE_MS = 24 * 60 * 60_000;

/** String array out of a manifest entry's `notes` field (or []). */
export function notesOf(entry: ManifestEntry): string[] {
  return Array.isArray(entry.data.notes) ? entry.data.notes.filter((n): n is string => typeof n === "string") : [];
}

/**
 * Count of question/formula lines an entry carries, tolerating BOTH payload
 * shapes the corpus ships: legacy `notes: string[]` lines and the structured
 * `questions: [{ question, marks, solution }]` rows (366 of 383 PYQ files).
 * The manifest mirrors `notes` for the legacy shape only, so without this the
 * catalog under-counts (or shows 0) for every structured entry.
 */
export function lineCountOf(entry: ManifestEntry): number {
  const notes = notesOf(entry).length;
  if (notes > 0) return notes;
  const questions = entry.data.questions;
  if (!Array.isArray(questions)) return 0;
  return questions.filter((q) => {
    if (typeof q === "string") return q.trim().length > 0;
    return (
      q !== null &&
      typeof q === "object" &&
      typeof (q as { question?: unknown }).question === "string" &&
      (q as { question: string }).question.trim().length > 0
    );
  }).length;
}

/** Title out of a manifest entry (or a fallback built from the file name). */
export function titleOf(entry: ManifestEntry): string {
  const t = entry.data.title;
  if (typeof t === "string" && t.trim().length > 0) return t;
  const file = entry.path.split("/").pop() ?? entry.path;
  return file.replace(/\.json$/, "").replace(/-/g, " ");
}

/**
 * Split a manifest path under a classified section into its coordinates.
 * `practice/questions/{class}/{subject}/[{unit}/]file.json` and
 * `formulas/{class}/{subject}/{unit}/file.json` — unit is optional for PYQs
 * (see frontend/lib/content/paths.ts KIND_SECTIONS).
 */
export function coordsOf(
  path: string,
  prefix: string,
): { classDir: string; subject: string; unit: string | null; file: string } | null {
  if (!path.startsWith(prefix)) return null;
  const parts = path.slice(prefix.length).split("/").filter(Boolean);
  if (parts.length < 3) return null;
  const file = parts.pop() as string;
  const unit = parts.length >= 3 ? (parts.pop() as string) : null;
  const subject = parts.pop() as string;
  const classDir = parts.pop() as string;
  if (!classDir || !subject || !file.endsWith(".json")) return null;
  return { classDir, subject, unit, file };
}

/** NEB year parsed from a PYQ file name (`01-neb-2023.json` → 2023). */
export function yearOfFile(file: string): number | null {
  const m = file.match(/(19|20)\d{2}/);
  return m ? Number(m[0]) : null;
}

/**
 * Validate a client-supplied content path for the file detail endpoints:
 * it must stay under the allowed section prefix and contain no traversal.
 * Returns the split segments, or null when the path must be rejected.
 */
export function safeContentPath(path: string, prefix: string): string[] | null {
  if (typeof path !== "string" || !path.startsWith(prefix) || !path.endsWith(".json")) return null;
  const segments = path.split("/").filter(Boolean);
  if (segments.some((s) => s === "." || s === ".." || s.includes("\\"))) return null;
  return segments;
}
