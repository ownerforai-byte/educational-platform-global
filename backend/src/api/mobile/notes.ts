import { existsSync } from "fs";
import { readFile } from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import { Router, Request } from "express";
import {
  CONTENT_CACHE_TTL_MS,
  CONTENT_CDN_CACHE_CONTROL,
  contentCache,
} from "../../lib/cache.js";
import { resolveDataPath } from "../../utils/paths";
import { serverError } from "../../middleware/error-handler";
import { sendError } from "../../lib/response.js";
import {
  mobileNotesResponseSchema,
  mobileTopicConceptResponseSchema,
  mobileTopicResourcesResponseSchema,
} from "../contracts/public-schemas.js";
import { coordsOf, loadContentManifest } from "./manifest.js";
import { cursorPage, parseCursorPagination } from "./pagination.js";

/**
 * GET /api/mobile/notes?subject=&chapter=&limit=&cursor= — the r-notes
 * catalog for the native note reader, cursor-paginated with the shared
 * /api/mobile convention (see ./pagination.ts).
 *
 * REUSE: reads the same manifest file the website /api/r-notes route serves
 * (content/resources/exports/manifest.json) through the same shared content
 * cache. The mobile route adds pagination and compact rows instead of the
 * website's whole-catalog payload.
 *
 * Pagination anchor: the next index into the (deterministic) filtered list.
 * The manifest is static between deploys, so an index anchor is stable. The
 * cursor itself stays opaque to clients (base64url {anchor}).
 *
 * ADDITIVE: /api/r-notes is unchanged.
 *
 * GET /api/mobile/notes/concept?class=&subject=&unit=&topic= — ONE topic's
 * classified concept file (native study parity audit fixes #3+#4), resolved
 * the way the website resolves it: `useTopicConcept`
 * (frontend/components/content/ravikishan-concept-panels.tsx) loads the
 * shared generated manifest (`frontend/public/data/content/manifest.json`,
 * the same file `loadContentManifest` reads for /pyqs + /formulas) and finds
 * the entry whose PATH coordinates are (classDir, subjectSlug, unitSlug)
 * under `notes/concepts/` AND whose embedded `data.topicSlug` equals the
 * requested topic — NEVER by guessing a filename (authored files are
 * numbered, e.g. `01-newton-s-law-of-gravitation.json`, so a bare-slug path
 * misses). Two deliberate deviations from the web panels, both from the
 * audit's wrong-note hardening: (1) there is NO first-entry-in-unit
 * fallback — an unmatched topic is an honest 404, not another topic's
 * concept; (2) when several entries share the exact topicSlug, the richest
 * (most note characters, then manifest order) wins, mirroring
 * `pickCanonicalNoteEntry` in the web topic workspace instead of a stub
 * that happens to sit first. Coordinate matching is case-insensitive, the
 * class accepts the track slug (`class-11-notes`) or dir (`class-11`), and
 * legacy unit-dir aliases collapse exactly like
 * `UNIT_DIR_ALIASES` in frontend/lib/content/paths.ts.
 *
 * `mcs` carries the concept file's authored topic MCQs (`data.mcs[]`) —
 * the array the website's MCQ tab renders (`topic-vertical-notes.tsx`:
 * `(activeData?.mcs ?? []).filter(question && options.length)`), capped at
 * the corpus schema's 40. The legacy parallel `mcqs` field is deliberately
 * NOT merged: the web tab never reads it either.
 *
 * `quick3` carries the fact-bank entrance traps behind the website's
 * Quick 3 self-check (frontend/components/content/topic-vertical-notes.tsx:
 * `factBank.entranceTraps.slice(0, 3)`). That bank is authored as TS modules
 * (frontend/features/high-yield-facts/*), not JSON and not served by any
 * endpoint, so — like mobile/units.ts reads the web SYLLABUS literal — this
 * route parses the same bank files at runtime when present (monorepo
 * deployments) and degrades to `quick3: []` when they are absent (bundled
 * deployments). Entry selection is an exact port of
 * `findHighYieldTopicData(..., unitSlug)`: subject filter, exact
 * `unitSlugs` match, keyword-score tie-break, and NO keyword fallback when
 * the unit has no entry. Absent fields stay absent-server-true: the concept
 * file's own lists are returned as authored (trimmed, blanks dropped) and
 * fields the corpus does not carry (e.g. `related`) come back empty.
 */
const router = Router();

interface RExportManifestItem {
  subject: string;
  chapter: string;
  id: string;
  title: string;
  notes: string[];
}

async function loadManifest(): Promise<RExportManifestItem[]> {
  return contentCache.getOrLoad("mobile-notes:manifest", CONTENT_CACHE_TTL_MS, async () => {
    const manifestPath = resolveDataPath("resources", "exports", "manifest.json");
    const content = await readFile(manifestPath, "utf-8");
    return JSON.parse(content) as RExportManifestItem[];
  });
}

router.get("/", async (req: Request, res) => {
  try {
    const manifest = await loadManifest();

    const subject = typeof req.query.subject === "string" ? req.query.subject : undefined;
    const chapter = typeof req.query.chapter === "string" ? req.query.chapter : undefined;

    // Chapter matching is case-insensitive end-to-end (audit fix #4): the
    // manifest chapter names ("Atomic structure") and the syllabus unit
    // titles a client sends ("atomic structure") differ only by case, and an
    // exact filter silently returned an empty catalog for the right chapter.
    let filtered = manifest;
    if (subject) {
      const wantedSubject = subject.trim().toLowerCase();
      filtered = filtered.filter((item) => item.subject.trim().toLowerCase() === wantedSubject);
    }
    if (chapter) {
      const wantedChapter = chapter.trim().toLowerCase();
      filtered = filtered.filter((item) => item.chapter.trim().toLowerCase() === wantedChapter);
    }

    const { limit, cursor } = parseCursorPagination(req);
    const start = cursor ? Number(cursor.anchor) || 0 : 0;
    const end = Math.min(start + limit, filtered.length);

    const items = filtered.slice(start, end).map((item) => ({
      id: item.id,
      subject: item.subject,
      chapter: item.chapter,
      title: item.title,
      noteCount: Array.isArray(item.notes) ? item.notes.length : 0,
    }));

    const nextAnchor = end < filtered.length ? String(end) : null;

    res.setHeader("Cache-Control", CONTENT_CDN_CACHE_CONTROL);
    const body = { ok: true as const, data: cursorPage(items, nextAnchor) };
    mobileNotesResponseSchema.parse(body);
    return res.json(body);
  } catch (err) {
    return serverError(res, err);
  }
});

// ── Topic concept (fixes #3+#4) ─────────────────────────────────────────────

const CONCEPT_PREFIX = "notes/concepts/";

/** Port of `LEGACY_CLASS_DIRS` + `classDirOfTrack` (frontend/lib/content/paths.ts). */
const LEGACY_CLASS_DIRS: Record<string, string> = {
  "class-6": "class-6",
  "class-7": "class-7",
  "class-8": "class-8",
  "class-9": "class-9",
  "class-10": "class-10",
  "class-11": "class-11",
  "class-11-notes": "class-11",
  "class-11e": "class-11",
  "class-12": "class-12",
  "class-12-notes": "class-12",
};

function normalizeClassDir(value: string): string {
  const trimmed = value.trim().toLowerCase().replace(/-notes$/, "");
  return LEGACY_CLASS_DIRS[trimmed] ?? LEGACY_CLASS_DIRS[`${trimmed}-notes`] ?? trimmed;
}

/** Port of `UNIT_DIR_ALIASES` (frontend/lib/content/paths.ts): legacy dir → canonical unit id. */
const UNIT_DIR_ALIASES: Record<string, string> = {
  "work-energy-power": "work-energy-and-power",
  "basic-concept-organic": "basic-concept-of-organic-chemistry",
  "chemical-bonding": "chemical-bonding-and-shapes-of-molecules",
};

function stringArrayOf(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((line): line is string => typeof line === "string")
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
}

function stringFieldOf(data: Record<string, unknown>, key: string): string {
  const value = data[key];
  return typeof value === "string" ? value.trim() : "";
}

interface ConceptExercise {
  question: string;
  steps: string[];
  answer: string;
}

interface ConceptMcq {
  question: string;
  options: string[];
  answer: string;
  explanation: string;
}

/** A shipped `syllabus-notes/<subject>/_manifest.json` row (website manifest). */
interface SyllabusNoteManifestRow {
  unitSlug: string;
  topicSlug: string;
  title: string;
  filename: string;
  source: string;
  duplicateType?: number;
}

// ── Shipped syllabus-notes fallback (empty-tab parity with the website) ─────
//
// The classified manifest (`content/manifest.json`) is only one of the two
// sources the website's topic workspace reads (`topic-vertical-notes.tsx`).
// The second is the shipped subject manifest under
// `frontend/public/data/syllabus-notes/<subject>/_manifest.json` — flat,
// class-blind, matched by `resolveUnitSlug` + the shared topic matching, with
// the payload shipped publicly at `syllabus-notes/<subject>/<unit>/<file>`.
// Physics class-11 alone resolves 287/287 topics there, so a topic absent
// from the classified corpus is usually NOT empty on the website. This is the
// mobile port of that second source: the same manifest row shape, the same
// unit/topic matching, and the same "no note, honest 404" contract.
//
// Topic matching is the website's `noteMatchesTopic` (`lib/note-topic-match`):
// exact slug, then one-sided prefix (near-miss slugs like `alkanes-conformations`
// against `alkanes`), then the numbered-content-stem equality the app's own
// `selectTopicNote` already uses. Nothing beyond that — a match that merely
// CONTAINS the needle is another topic's note.

/** Website `resolveUnitSlug` unit-key normalization (unit folders carry aliases). */
const SYLLABUS_UNIT_ALIASES: Record<string, string[]> = {
  "classification-of-elements-and-periodic-table": [
    "classification-of-elements-and-periodic-table",
    "classification-of-elements",
  ],
  "chemical-bonding-and-shapes-of-molecules": [
    "chemical-bonding-and-shapes-of-molecules",
    "chemical-bonding",
  ],
};

/**
 * Slug comparison form — an exact port of the website's `compactSlug`
 * (`frontend/lib/note-topic-match.ts`): everything except letters, digits and
 * combining marks is stripped, so hyphens from apostrophes ("mendel-s-laws")
 * and title-length differences ("alkanes" / "alkanes-conformations-…") compare
 * equal. Devanagari (\p{L}\p{M}) survives, like the web matcher.
 */
function compactSlug(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, "");
}

/** Minimum compact length before a prefix match counts — guards stubs. */
const MIN_PREFIX_CHARS = 6;

/** "03-mendels-laws-of-inheritance.json" → "mendels-laws-of-inheritance". */
function filenameStem(filename: string): string {
  return filename.replace(/\.[a-z0-9]+$/i, "").replace(/^\d+[-_. ]+/, "");
}

/**
 * Match quality for one manifest row (the website's `noteMatchQuality`):
 *   3 — exact topic-slug match,
 *   2 — the note filename carries the topic slug,
 *   1 — compact-form prefix match in either direction,
 *   0 — no match.
 */
function rowMatchQuality(row: SyllabusNoteManifestRow, topicSlug: string): number {
  if (!topicSlug) return 0;
  const entrySlug = row.topicSlug.trim();
  if (entrySlug && entrySlug.toLowerCase() === topicSlug.toLowerCase()) return 3;
  if (row.filename.includes(topicSlug)) return 2;

  const wanted = compactSlug(topicSlug);
  if (wanted.length < MIN_PREFIX_CHARS) return 0;

  const candidates = [entrySlug, filenameStem(row.filename)];
  for (const candidate of candidates) {
    const compact = compactSlug(candidate);
    if (compact.length < MIN_PREFIX_CHARS) continue;
    if (compact.startsWith(wanted) || wanted.startsWith(compact)) return 1;
  }
  return 0;
}

/** Port of `noteMatchesTopic(entrySlug, filename, topicSlug)` for one manifest row. */
function rowMatchesTopic(row: SyllabusNoteManifestRow, topicSlug: string): boolean {
  return rowMatchQuality(row, topicSlug) > 0;
}

/** Load one subject's shipped manifest (cached like every other content read). */
async function loadSyllabusNoteManifest(
  subjectSlug: string,
): Promise<SyllabusNoteManifestRow[] | null> {
  return contentCache.getOrLoad(
    `mobile-topic-concept:syllabus-manifest:${subjectSlug}:v1`,
    CONTENT_CACHE_TTL_MS,
    async () => {
      try {
        const manifestPath = path.join(
          resolveDataPath("syllabus-notes", subjectSlug),
          "_manifest.json",
        );
        const content = await readFile(manifestPath, "utf-8");
        const parsed = JSON.parse(content) as unknown;
        if (!Array.isArray(parsed)) return [];
        return parsed.filter(
          (row): row is SyllabusNoteManifestRow =>
            !!row &&
            typeof row === "object" &&
            typeof (row as SyllabusNoteManifestRow).unitSlug === "string" &&
            typeof (row as SyllabusNoteManifestRow).topicSlug === "string" &&
            typeof (row as SyllabusNoteManifestRow).filename === "string",
        );
      } catch {
        // A subject without a shipped manifest contributes nothing — the
        // honest empty case, never an error (the classified route already 404s).
        return null;
      }
    },
  );
}

/** The shipped note body for one manifest row, or null when the file is absent. */
async function loadSyllabusNoteBody(
  subjectSlug: string,
  row: SyllabusNoteManifestRow,
): Promise<Record<string, unknown> | null> {
  const filePath = path.join(
    resolveDataPath("syllabus-notes", subjectSlug),
    row.unitSlug,
    row.filename,
  );
  try {
    const content = await readFile(filePath, "utf-8");
    const parsed = JSON.parse(content) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null;
    return parsed as Record<string, unknown>;
  } catch {
    return null;
  }
}

/**
 * The concept file's authored `mcs[]` (audit fix #5), mapped like the web
 * MCQ tab reads them: blank questions and option-less items never render.
 * `answer` stays verbatim (letter or option text); `explanation` is "" when
 * the authored item carries none. Capped at the corpus schema's max of 40
 * (`frontend/lib/content/schema/concept.ts` McqSchema array).
 */
function mcqsOf(data: Record<string, unknown>): ConceptMcq[] {
  if (!Array.isArray(data.mcs)) return [];
  const mcqs: ConceptMcq[] = [];
  for (const raw of data.mcs) {
    if (!raw || typeof raw !== "object") continue;
    const item = raw as Record<string, unknown>;
    const question = typeof item.question === "string" ? item.question.trim() : "";
    const options = stringArrayOf(item.options);
    if (!question || options.length === 0) continue;
    mcqs.push({
      question,
      options,
      answer: typeof item.answer === "string" ? item.answer.trim() : "",
      explanation: typeof item.explanation === "string" ? item.explanation.trim() : "",
    });
    if (mcqs.length >= 40) break;
  }
  return mcqs;
}

function exercisesOf(data: Record<string, unknown>): ConceptExercise[] {
  if (!Array.isArray(data.exercises)) return [];
  const exercises: ConceptExercise[] = [];
  for (const raw of data.exercises) {
    if (!raw || typeof raw !== "object") continue;
    const exercise = raw as Record<string, unknown>;
    const question = typeof exercise.question === "string" ? exercise.question.trim() : "";
    if (!question) continue;
    exercises.push({
      question,
      steps: stringArrayOf(exercise.steps),
      answer: typeof exercise.answer === "string" ? exercise.answer.trim() : "",
    });
  }
  return exercises;
}

// ── Fact bank (Quick 3 source) ──────────────────────────────────────────────

interface EntranceTrap {
  trap: string;
  truth: string;
  examRef: string;
}

interface FactBankEntry {
  topicKeywords: string[];
  unitSlugs: string[];
  subject: string;
  entranceTraps: EntranceTrap[];
}

/**
 * Bank files per subject — an exact port of `SUBJECT_BANK_LOADERS` in
 * frontend/features/high-yield-facts/high-yield-topic-facts-lazy.ts (the
 * loader `TopicVerticalNotes` actually reads), plus the always-included
 * core bank. Subjects without a loader read the core bank only, exactly
 * like `getLoadedHighYieldBank`.
 */
const FACT_BANK_FILES_BY_SUBJECT: Record<string, string[]> = {
  physics: [
    "high-yield-topic-facts-physics.ts",
    "high-yield-topic-facts-physics-2.ts",
  ],
  chemistry: [
    "high-yield-topic-facts-chemistry.ts",
    "high-yield-topic-facts-chemistry-organic.ts",
  ],
  biology: ["high-yield-topic-facts-biology.ts"],
  mathematics: ["high-yield-topic-facts-mathematics.ts"],
  nepali: ["high-yield-topic-facts-languages.ts"],
  english: ["high-yield-topic-facts-languages.ts"],
};
const FACT_BANK_CORE_FILE = "high-yield-topic-facts-core.ts";

function factBankFileCandidates(file: string): string[] {
  const candidates = [
    path.join(process.cwd(), "frontend", "features", "high-yield-facts", file),
    path.join(process.cwd(), "..", "frontend", "features", "high-yield-facts", file),
    path.join(process.cwd(), "..", "..", "frontend", "features", "high-yield-facts", file),
  ];
  try {
    candidates.push(
      fileURLToPath(
        new URL(`../../../../frontend/features/high-yield-facts/${file}`, import.meta.url),
      ),
    );
  } catch {
    // Non-file module URL (bundled runtime): cwd candidates only.
  }
  return candidates;
}

/** Decode one JS string literal token ('…', "…" or `…`) starting at `start`. */
function readStringLiteral(
  text: string,
  start: number,
): { value: string; end: number } | null {
  const quote = text[start];
  if (quote !== '"' && quote !== "'" && quote !== "`") return null;
  let i = start + 1;
  while (i < text.length) {
    const ch = text[i];
    if (ch === "\\") {
      i += 2;
      continue;
    }
    if (ch === quote) {
      const token = text.slice(start, i + 1);
      if (quote === '"') {
        try {
          return { value: JSON.parse(token) as string, end: i + 1 };
        } catch {
          return { value: token.slice(1, -1), end: i + 1 };
        }
      }
      const value = token
        .slice(1, -1)
        .replace(/\\'/g, "'")
        .replace(/\\`/g, "`")
        .replace(/\\\\/g, "\\");
      return { value, end: i + 1 };
    }
    i += 1;
  }
  return null;
}

/** Read a flat `["…", "…"]` string array whose `[` is at `start`. */
function readStringArray(
  text: string,
  start: number,
): { values: string[]; end: number } | null {
  if (text[start] !== "[") return null;
  const values: string[] = [];
  let i = start + 1;
  while (i < text.length) {
    const ch = text[i];
    if (ch === "]") return { values, end: i + 1 };
    if (ch === '"' || ch === "'" || ch === "`") {
      const literal = readStringLiteral(text, i);
      if (!literal) return null;
      values.push(literal.value);
      i = literal.end;
      continue;
    }
    i += 1;
  }
  return null;
}

/** Index just past the `]` matching the `[` at `start` (string/comment aware). */
function matchingBracketEnd(text: string, start: number): number {
  let depth = 0;
  let i = start;
  while (i < text.length) {
    const ch = text[i];
    if (ch === '"' || ch === "'" || ch === "`") {
      const literal = readStringLiteral(text, i);
      i = literal ? literal.end : i + 1;
      continue;
    }
    if (ch === "/" && text[i + 1] === "/") {
      const newline = text.indexOf("\n", i);
      i = newline === -1 ? text.length : newline + 1;
      continue;
    }
    if (ch === "/" && text[i + 1] === "*") {
      const close = text.indexOf("*/", i + 2);
      i = close === -1 ? text.length : close + 2;
      continue;
    }
    if (ch === "[") depth += 1;
    if (ch === "]") {
      depth -= 1;
      if (depth === 0) return i + 1;
    }
    i += 1;
  }
  return text.length;
}

function skipWhitespace(text: string, start: number): number {
  let i = start;
  while (i < text.length && /\s/.test(text[i])) i += 1;
  return i;
}

/**
 * Parse the `topicKeywords` / `unitSlugs` / `subject` / `entranceTraps`
 * fields out of one authored fact-bank module. A targeted field scrape (not
 * an eval): the bank files are plain `HighYieldTopicData[]` literals, and
 * the route only ever needs those four fields. Entries always open with
 * `topicKeywords:`, which is the flush point for the previous entry.
 */
function parseFactBank(text: string): FactBankEntry[] {
  const entries: FactBankEntry[] = [];
  let current: FactBankEntry | null = null;
  const flush = () => {
    if (current && current.topicKeywords.length > 0) entries.push(current);
    current = null;
  };

  const keyPattern = /\b(topicKeywords|unitSlugs|subject|entranceTraps)\s*:/g;
  let match: RegExpExecArray | null;
  while ((match = keyPattern.exec(text)) !== null) {
    const key = match[1];
    const valueStart = skipWhitespace(text, keyPattern.lastIndex);
    if (key === "topicKeywords") {
      flush();
      current = { topicKeywords: [], unitSlugs: [], subject: "", entranceTraps: [] };
      const array = readStringArray(text, valueStart);
      if (array) current.topicKeywords = array.values;
      continue;
    }
    if (!current) continue;
    if (key === "unitSlugs") {
      const array = readStringArray(text, valueStart);
      if (array) current.unitSlugs = array.values;
    } else if (key === "subject") {
      const literal = readStringLiteral(text, valueStart);
      if (literal) current.subject = literal.value;
    } else if (key === "entranceTraps") {
      if (text[valueStart] !== "[") continue;
      const segment = text.slice(valueStart, matchingBracketEnd(text, valueStart));
      const traps: EntranceTrap[] = [];
      let trap: EntranceTrap | null = null;
      const trapKeyPattern = /\b(trap|truth|examRef)\s*:/g;
      let trapMatch: RegExpExecArray | null;
      while ((trapMatch = trapKeyPattern.exec(segment)) !== null) {
        const trapKey = trapMatch[1];
        const literal = readStringLiteral(
          segment,
          skipWhitespace(segment, trapKeyPattern.lastIndex),
        );
        if (!literal) continue;
        if (trapKey === "trap") {
          trap = { trap: literal.value, truth: "", examRef: "" };
          traps.push(trap);
        } else if (trap && trapKey === "truth") {
          trap.truth = literal.value;
        } else if (trap && trapKey === "examRef") {
          trap.examRef = literal.value;
        }
      }
      current.entranceTraps = traps.filter((t) => t.trap.trim() && t.truth.trim());
    }
  }
  flush();
  return entries;
}

async function loadFactBankEntries(subjectSlug: string): Promise<FactBankEntry[]> {
  const subjectKey = subjectSlug.trim().toLowerCase();
  const cacheKey = `mobile-topic-concept:fact-bank:v1:${subjectKey || "core"}`;
  return contentCache.getOrLoad(cacheKey, CONTENT_CACHE_TTL_MS, async () => {
    const files = [FACT_BANK_CORE_FILE, ...(FACT_BANK_FILES_BY_SUBJECT[subjectKey] ?? [])];
    const entries: FactBankEntry[] = [];
    for (const file of files) {
      for (const candidate of factBankFileCandidates(file)) {
        if (!existsSync(candidate)) continue;
        try {
          entries.push(...parseFactBank(await readFile(candidate, "utf-8")));
        } catch {
          // Unreadable bank file: its entries simply do not resolve (the
          // concept route still answers; quick3 degrades to empty).
        }
        break;
      }
    }
    return entries;
  });
}

/**
 * Exact port of `findHighYieldTopicData(entries, subject, topic, title,
 * unitSlug)` (frontend/features/high-yield-facts/high-yield-topic-facts-match.ts):
 * subject filter (`general` always passes), then exact `unitSlugs` match —
 * one match wins, several are tie-broken by keyword score (keywords shorter
 * than 5 chars never count), zero matches is `null` with NO keyword
 * fallback, because that fallback is what handed wrong-topic facts to
 * unmatched topics on the web.
 */
function findFactBankEntry(
  entries: FactBankEntry[],
  subjectSlug: string,
  topicSlug: string,
  topicTitle: string,
  unitSlug: string,
): FactBankEntry | null {
  const normSubject = subjectSlug.trim().toLowerCase();
  const searchStr = `${topicSlug} ${topicTitle}`.toLowerCase();
  const keywordScore = (entry: FactBankEntry) =>
    entry.topicKeywords.reduce(
      (total, keyword) =>
        keyword.length >= 5 && searchStr.includes(keyword.toLowerCase()) ? total + 1 : total,
      0,
    );
  const candidates = entries.filter(
    (entry) => entry.subject === "general" || normSubject.includes(entry.subject.toLowerCase()),
  );
  const unitMatches = candidates.filter((entry) => entry.unitSlugs.includes(unitSlug));
  if (unitMatches.length === 0) return null;
  return unitMatches.reduce((best, entry) =>
    keywordScore(entry) > keywordScore(best) ? entry : best,
  );
}

router.get("/concept", async (req: Request, res) => {
  try {
    const queryOf = (name: string) =>
      typeof req.query[name] === "string" ? (req.query[name] as string).trim() : "";
    const classParam = queryOf("class");
    const subject = queryOf("subject");
    const unit = queryOf("unit");
    const topic = queryOf("topic");
    if (!classParam || !subject || !unit || !topic) {
      return sendError(
        res,
        "class, subject, unit and topic query parameters are required",
        400,
      );
    }

    const classDir = normalizeClassDir(classParam);
    const subjectLower = subject.toLowerCase();
    const unitLower = unit.toLowerCase();
    const unitCanonical = UNIT_DIR_ALIASES[unitLower] ?? unitLower;
    const topicLower = topic.toLowerCase();

    const manifest = await loadContentManifest();
    interface Match {
      path: string;
      data: Record<string, unknown>;
      noteChars: number;
      index: number;
    }
    const matches: Match[] = [];
    manifest.forEach((entry, index) => {
      const coords = coordsOf(entry.path, CONCEPT_PREFIX);
      if (!coords || !coords.unit) return;
      if (coords.classDir.toLowerCase() !== classDir.toLowerCase()) return;
      if (coords.subject.toLowerCase() !== subjectLower) return;
      const pathUnit = coords.unit.toLowerCase();
      if (pathUnit !== unitCanonical && pathUnit !== unitLower) return;
      const data = entry.data as unknown as Record<string, unknown>;
      const entryTopicSlug = typeof data.topicSlug === "string" ? data.topicSlug.trim() : "";
      if (entryTopicSlug.toLowerCase() !== topicLower) return;
      matches.push({
        path: entry.path,
        data,
        noteChars: stringArrayOf(data.notes).reduce((sum, line) => sum + line.length, 0),
        index,
      });
    });

    // Richest exact-topicSlug entry wins (see header); manifest order breaks ties.
    const best = matches.reduce<Match | null>(
      (winner, candidate) =>
        !winner ||
        candidate.noteChars > winner.noteChars ||
        (candidate.noteChars === winner.noteChars && candidate.index < winner.index)
          ? candidate
          : winner,
      null,
    );
    let data: Record<string, unknown> | null = best?.data ?? null;
    let resolvedPath = best?.path ?? "";
    let unitSlugOut = stringFieldOf(best?.data ?? {}, "unitSlug") || unit;
    let topicSlugOut = stringFieldOf(best?.data ?? {}, "topicSlug") || topic;
    let titleOut = stringFieldOf(best?.data ?? {}, "title");

    if (!data) {
      // ── Shipped syllabus-notes fallback ───────────────────────────────────
      //
      // The website reads a SECOND corpus the classified manifest does not
      // carry: `frontend/public/data/syllabus-notes/<subject>/` (flat subject
      // manifest + payload files). Physics class-11 alone resolves 287/287
      // topics there. Match by unit alias + the website's topic matching,
      // rank the way the web ranks (match quality, then duplicateType, then
      // manifest order), and take the first body that loads.
      const rows = await loadSyllabusNoteManifest(subjectLower);
      if (rows && rows.length > 0) {
        const unitAliases = new Set(
          [unitLower, ...(SYLLABUS_UNIT_ALIASES[unitLower] ?? [])].map(compactSlug),
        );
        const relevant = rows.filter(
          (row) =>
            unitAliases.has(compactSlug(row.unitSlug)) && rowMatchesTopic(row, topicLower),
        );
        const ranked = relevant
          .map((row, index) => ({ row, index }))
          .sort((a, b) => {
            const qa = rowMatchQuality(a.row, topicLower);
            const qb = rowMatchQuality(b.row, topicLower);
            if (qa !== qb) return qb - qa;
            const da = a.row.duplicateType ?? 1;
            const db = b.row.duplicateType ?? 1;
            if (da !== db) return da - db;
            return a.index - b.index;
          })
          .map((r) => r.row);
        for (const row of ranked) {
          const body = await loadSyllabusNoteBody(subjectLower, row);
          if (!body) continue;
          data = body;
          resolvedPath = `syllabus-notes/${subjectLower}/${row.unitSlug}/${row.filename}`;
          unitSlugOut = row.unitSlug;
          topicSlugOut = row.topicSlug;
          titleOut = stringFieldOf(body, "title") || stringFieldOf(body, "topicTitle") || row.title;
          break;
        }
      }
    }

    if (!data) {
      return sendError(res, "Topic concept not found", 404);
    }

    const factEntries = await loadFactBankEntries(subject);
    const factEntry = findFactBankEntry(
      factEntries,
      subject,
      topic,
      stringFieldOf(data, "topicTitle") || stringFieldOf(data, "title"),
      unitCanonical,
    );
    const quick3 = (factEntry?.entranceTraps ?? []).slice(0, 3).map((trap) => ({
      trap: trap.trap.trim(),
      truth: trap.truth.trim(),
      examRef: trap.examRef.trim(),
    }));

    res.setHeader("Cache-Control", CONTENT_CDN_CACHE_CONTROL);
    const body = {
      ok: true as const,
      data: {
        path: resolvedPath,
        title: titleOut,
        topicSlug: topicSlugOut || topic,
        unitSlug: unitSlugOut,
        summary: stringFieldOf(data, "summary"),
        notes: stringArrayOf(data.notes),
        keyPoints: stringArrayOf(data.keyPoints),
        importantConcepts: stringArrayOf(data.importantConcepts),
        importantNotes: stringArrayOf(data.importantNotes),
        importantStatements: stringArrayOf(data.importantStatements),
        specialNotes: stringArrayOf(data.specialNotes),
        universalFacts: stringArrayOf(data.universalFacts),
        confusion: stringArrayOf(data.confusion),
        examShortTricks: stringArrayOf(data.examShortTricks),
        practiceQuestions: stringArrayOf(data.practiceQuestions),
        exercises: exercisesOf(data),
        // The shipped corpus authors step-by-step numericals and formula rows
        // the website renders verbatim (its Numericals tab's "Additional
        // numerical" cards and formula rows) — pass them through unchanged.
        numericals: stringArrayOf(data.numericals),
        formulas: stringArrayOf(data.formulas),
        bounds: stringArrayOf(data.bounds),
        examNotes: stringArrayOf(data.examNotes),
        related: stringArrayOf(data.related),
        quick3,
        mcs: mcqsOf(data),
      },
    };
    mobileTopicConceptResponseSchema.parse(body);
    return res.json(body);
  } catch (err) {
    return serverError(res, err);
  }
});

// ── Chapter resources (audit fix #5) ──────────────────────────────────────
//
// GET /api/mobile/notes/resources?class=&subject=&unit= — the documents
// filed under ONE chapter (unit), the mobile port of the website's
// `getChapterDocs` (frontend/lib/streams/chapter-resources.ts) plus the
// chapter-scoped NoteSwift / Nepalieducate stream entries the web topic
// Resources tab frames (content-tabs.tsx TabPanel kind="resources"):
//   platform docs   — DOCS snapshot + DOC_LOCATIONS classification
//   webnotee docs   — WEBNOTEE_DOCS snapshot + WEBNOTEE_LOCATIONS (class 11)
//   nepalenotes     — NEPALENOTES_CHAPTERS records with a Drive PDF
//   noteswift / nepalieducate — generated-catalog entries matching the unit
// Exact-chapter only, like `DocumentsAndPdfs` on the web: general/subject
// references and borrowed stream blocks are NOT included, and a unit with
// no filed document is an honest empty list. The class-11-notes /
// class-12-notes interactives (`renderResources`) and the canonical-notes
// card (`RavikishanTopicResources`) are React surfaces with no mobile
// payload and stay web-only. Sources are runtime-parsed from the same
// frontend registries the web reads (the F3 fact-bank pattern); a source
// whose files are absent (bundled deployment) simply contributes nothing.
// Stream-source flags (`lib/streams/stream-sources.ts`) gate each source
// exactly like `isStreamSourceEnabled` does on the web.

interface ChapterResourceItem {
  id: string;
  title: string;
  url: string;
  kind: string;
  description: string;
  source: string;
  /**
   * "chapter" = filed under this exact unit; "subject" = subject-wide
   * reference (stream pool entry with no unit — Old is Gold banks, general
   * study hubs). Mirrors the website stream block's scope split.
   */
  scope: "chapter" | "subject";
}

interface CatalogDoc {
  key: string;
  title: string;
  subject: string;
  topic?: string;
  description?: string;
  href: string;
  kind: string;
  classSlug?: string;
}

interface CatalogWebnoteeDoc {
  id: string;
  title: string;
  subject: string;
  driveUrl: string;
  description?: string;
  kind?: string;
}

interface NepalEnotesRecord {
  classYear: string;
  subjectSlug: string;
  slug: string;
  title: string;
  driveIds: string[];
  unitId: string;
  chapterUrl: string;
}

interface GeneratedStreamEntry {
  id: string;
  title: string;
  classYear: string;
  subjectSlug: string;
  unitId: string | null;
  driveIds: string[];
}

const CLASS_11_TRACK = "class-11-notes";
const CLASS_12_TRACK = "class-12-notes";

function frontendSourceCandidates(relativePath: string): string[] {
  const segments = relativePath.split("/");
  const candidates = [
    path.join(process.cwd(), "frontend", ...segments),
    path.join(process.cwd(), "..", "frontend", ...segments),
    path.join(process.cwd(), "..", "..", "frontend", ...segments),
  ];
  try {
    candidates.push(
      fileURLToPath(
        new URL(`../../../../frontend/${relativePath}`, import.meta.url),
      ),
    );
  } catch {
    // Non-file module URL (bundled runtime): cwd candidates only.
  }
  return candidates;
}

async function readFirstFrontendFile(relativePath: string): Promise<string | null> {
  for (const candidate of frontendSourceCandidates(relativePath)) {
    if (!existsSync(candidate)) continue;
    try {
      return await readFile(candidate, "utf-8");
    } catch {
      return null;
    }
  }
  return null;
}

/** Index just past the `}` matching the `{` at `start` (string/comment aware). */
function matchingBraceEnd(text: string, start: number): number {
  let depth = 0;
  let i = start;
  while (i < text.length) {
    const ch = text[i];
    if (ch === "/" && text[i + 1] === "/") {
      const newline = text.indexOf("\n", i);
      i = newline === -1 ? text.length : newline + 1;
      continue;
    }
    if (ch === "/" && text[i + 1] === "*") {
      const close = text.indexOf("*/", i + 2);
      i = close === -1 ? text.length : close + 2;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === "`") {
      const literal = readStringLiteral(text, i);
      i = literal ? literal.end : i + 1;
      continue;
    }
    if (ch === "{") depth += 1;
    if (ch === "}") {
      depth -= 1;
      if (depth === 0) return i + 1;
    }
    i += 1;
  }
  return text.length;
}

/** The `{...}` object-literal segment of a `const NAME: Type = {...}` table. */
function objectTableSegment(text: string, declaration: string): string {
  const start = text.indexOf(declaration);
  if (start === -1) return "";
  const brace = text.indexOf("{", text.indexOf("=", start));
  if (brace === -1) return "";
  return text.slice(brace, matchingBraceEnd(text, brace));
}

/** The `[...]` array-literal segment of a `const NAME: Type = [...]` table. */
function arrayTableSegment(text: string, declaration: string): string {
  const start = text.indexOf(declaration);
  if (start === -1) return "";
  const eq = text.indexOf("=", start);
  if (eq === -1) return "";
  const bracket = text.indexOf("[", eq);
  if (bracket === -1) return "";
  let depth = 0;
  let i = bracket;
  while (i < text.length) {
    const ch = text[i];
    if (ch === "/" && text[i + 1] === "/") {
      const newline = text.indexOf("\n", i);
      i = newline === -1 ? text.length : newline + 1;
      continue;
    }
    if (ch === "/" && text[i + 1] === "*") {
      const end = text.indexOf("*/", i);
      i = end === -1 ? text.length : end + 2;
      continue;
    }
    if (ch === '"') {
      i += 1;
      while (i < text.length && text[i] !== '"') {
        if (text[i] === "\\") i += 1;
        i += 1;
      }
      i += 1;
      continue;
    }
    if (ch === "[") depth += 1;
    if (ch === "]") {
      depth -= 1;
      if (depth === 0) return text.slice(bracket, i + 1);
    }
    i += 1;
  }
  return "";
}

async function loadStreamFlags(): Promise<Record<string, boolean>> {
  return contentCache.getOrLoad("mobile-chapter-resources:stream-flags:v1", CONTENT_CACHE_TTL_MS, async () => {
    const flags: Record<string, boolean> = {};
    const text = await readFirstFrontendFile("lib/streams/stream-sources.ts");
    if (!text) return flags;
    const from = text.indexOf("STREAM_SOURCES");
    const to = text.indexOf("STREAM_SOURCE_IDS", from === -1 ? 0 : from);
    const segment = text.slice(from === -1 ? 0 : from, to === -1 ? undefined : to);
    const flagPattern = /(\w+):\s*\{\s*enabled:\s*(true|false)/g;
    let match: RegExpExecArray | null;
    while ((match = flagPattern.exec(segment)) !== null) {
      flags[match[1]] = match[2] === "true";
    }
    return flags;
  });
}

/**
 * The website stream pool's subject-wide reference entries that are NOT in
 * the backend docs snapshot: the Old is Gold solution banks (parsed from
 * `frontend/lib/streams/docs-catalog.ts` — the snapshot generator only emits
 * `DOCS`, and these live in the separate `OLD_IS_GOLD_DOCS` literal). Each
 * entry carries its class year in the title ("…(Class 11)"); entries without
 * a year marker are treated as class 11 like the web's historical default.
 */
interface SubjectReferenceDoc {
  key: string;
  title: string;
  subject: string;
  description: string;
  href: string;
  kind: string;
  classYear: "11" | "12";
}

async function loadOldIsGoldDocs(): Promise<SubjectReferenceDoc[]> {
  return contentCache.getOrLoad("mobile-chapter-resources:old-is-gold:v1", CONTENT_CACHE_TTL_MS, async () => {
    const text = await readFirstFrontendFile("lib/streams/docs-catalog.ts");
    if (!text) return [];
    const segment = arrayTableSegment(text, "const OLD_IS_GOLD_DOCS");
    if (!segment) return [];
    const driveDocPattern = /driveDoc\(\s*"([^"]+)"\s*\)/;
    const docs: SubjectReferenceDoc[] = [];
    const entryPattern = /\{\s*key:\s*"([^"]+)"[\s\S]*?\n\s*\},/g;
    let match: RegExpExecArray | null;
    while ((match = entryPattern.exec(segment)) !== null) {
      const body = match[0];
      const key = match[1];
      const title = /title:\s*"((?:[^"\\]|\\.)*)"/.exec(body)?.[1] ?? "";
      const subject = /subject:\s*"([^"]+)"/.exec(body)?.[1] ?? "";
      const description = /description:\s*"((?:[^"\\]|\\.)*)"/.exec(body)?.[1] ?? "";
      const driveId = driveDocPattern.exec(body)?.[1];
      if (!driveId || !title || !subject) continue;
      const classYear = /\(Class\s*(11|12)\)/i.exec(title)?.[1] === "12" ? "12" : "11";
      docs.push({
        key,
        title: title.replace(/\\"/g, '"').replace(/\\\\/g, "\\"),
        subject,
        description: description.replace(/\\"/g, '"').replace(/\\\\/g, "\\"),
        href: `https://drive.google.com/file/d/${driveId}/preview`,
        kind: "pdf",
        classYear,
      });
    }
    return docs;
  });
}

interface DocsCatalogSnapshot {
  docs: CatalogDoc[];
  webnotee: CatalogWebnoteeDoc[];
}

/**
 * The backend-shipped docs snapshot (`mobile/data/docs-catalog.json`,
 * generated from the web DOCS / WEBNOTEE_DOCS registries by
 * backend/tests/fixtures/mobile/cluster-b/generate-catalogs.ts) — the
 * mobile corpus route's `/docs-catalog` payload. Always present where this
 * router is.
 */
async function loadDocsCatalogSnapshot(): Promise<DocsCatalogSnapshot> {
  return contentCache.getOrLoad("mobile-chapter-resources:docs-catalog:v1", CONTENT_CACHE_TTL_MS, async () => {
    try {
      const snapshotPath = path.join(
        path.dirname(fileURLToPath(import.meta.url)),
        "data",
        "docs-catalog.json",
      );
      const parsed = JSON.parse(await readFile(snapshotPath, "utf-8")) as {
        docs?: CatalogDoc[];
        webnotee?: CatalogWebnoteeDoc[];
      };
      return { docs: parsed.docs ?? [], webnotee: parsed.webnotee ?? [] };
    } catch {
      return { docs: [], webnotee: [] };
    }
  });
}

interface ChapterDocLocations {
  docLocations: Map<string, string[]>;
  webnoteeLocations: Map<string, string | null>;
}

interface ChapterResourcesSnapshot {
  [scope: string]: { docs?: Array<Record<string, unknown>>; streams?: Array<Record<string, unknown>> };
}

/**
 * The build-time chapter resources snapshot
 * (`mobile/data/chapter-resources.json`, generated from the frontend
 * chapter-resources registry by generate-catalogs.ts): per chapter scope
 * (`class/subject/unit`) the documents and stream PDFs the website lists.
 * Empty when the file is absent - the runtime parsing then stays in charge.
 */
async function loadChapterResourcesSnapshot(): Promise<ChapterResourcesSnapshot> {
  return contentCache.getOrLoad("mobile-chapter-resources:snapshot:v1", CONTENT_CACHE_TTL_MS, async () => {
    try {
      const snapshotPath = path.join(
        path.dirname(fileURLToPath(import.meta.url)),
        "data",
        "chapter-resources.json",
      );
      return JSON.parse(await readFile(snapshotPath, "utf-8")) as ChapterResourcesSnapshot;
    } catch {
      return {};
    }
  });
}

/**
 * Parse `DOC_LOCATIONS` / `WEBNOTEE_LOCATIONS` out of
 * frontend/lib/streams/chapter-resources.ts — the plain literal entries
 * plus all three spread sources the web table derives its remaining keys
 * from: Physics XI solution units (`physics-xi-u<no>-<unit>-solutions`),
 * the `english-xii-` docs (filed under `language-development`), and
 * LANGUAGE_UNIT_SOLUTIONS (key → unitId).
 */
async function loadChapterDocLocations(): Promise<ChapterDocLocations> {
  return contentCache.getOrLoad("mobile-chapter-resources:doc-locations:v2", CONTENT_CACHE_TTL_MS, async () => {
    const docLocations = new Map<string, string[]>();
    const webnoteeLocations = new Map<string, string | null>();
    const [registryText, physicsText, languageText, snapshot, chapterSnapshot] = await Promise.all([
      readFirstFrontendFile("lib/streams/chapter-resources.ts"),
      readFirstFrontendFile("lib/streams/physics-xi-solutions.ts"),
      readFirstFrontendFile("lib/streams/language-unit-solutions.ts"),
      loadDocsCatalogSnapshot(),
      loadChapterResourcesSnapshot(),
    ]);
    // The build-time snapshot (frontend registries, already classified) is the
    // source that exists in the deployed bundle; runtime parsing below only
    // fills gaps when the frontend files happen to be present.
    for (const [scope, entry] of Object.entries(chapterSnapshot)) {
      const unitId = scope.split("/")[2];
      if (!unitId) continue;
      for (const doc of entry.docs ?? []) {
        const key = String(doc.id ?? doc.key ?? "");
        if (key) docLocations.set(key, [...new Set([...(docLocations.get(key) ?? []), unitId])]);
      }
    }
    if (registryText) {
      const docSegment = objectTableSegment(registryText, "const DOC_LOCATIONS");
      const docPattern = /"([^"]+)"\s*:\s*\[([^\]]*)\]/g;
      let match: RegExpExecArray | null;
      while ((match = docPattern.exec(docSegment)) !== null) {
        docLocations.set(
          match[1],
          [...match[2].matchAll(/"([^"]+)"/g)].map((unit) => unit[1]),
        );
      }
      const webSegment = objectTableSegment(registryText, "const WEBNOTEE_LOCATIONS");
      const webPattern = /"([^"]+)"\s*:\s*(?:"([^"]*)"|null)/g;
      while ((match = webPattern.exec(webSegment)) !== null) {
        webnoteeLocations.set(match[1], match[2] !== undefined ? match[2] : null);
      }
    }
    if (physicsText) {
      // `physicsXiSolutionDocKey(unit)` = `physics-xi-u${unit.unitNo}-${unit.unitId}-solutions`
      const unitPattern = /unitId:\s*"([^"]+)",\s*\n\s*unitNo:\s*(\d+)/g;
      let match: RegExpExecArray | null;
      while ((match = unitPattern.exec(physicsText)) !== null) {
        docLocations.set(`physics-xi-u${match[2]}-${match[1]}-solutions`, [match[1]]);
      }
    }
    // The `english-xii-` spread: every such DOCS key files under the
    // class-12 `language-development` unit.
    for (const doc of snapshot.docs) {
      if (doc.key.startsWith("english-xii-") && !docLocations.has(doc.key)) {
        docLocations.set(doc.key, ["language-development"]);
      }
    }
    if (languageText) {
      const chunks = languageText.split(/\{\s*\n\s*key:\s*"/);
      for (const chunk of chunks.slice(1)) {
        const key = chunk.split('"')[0];
        const unitId = /unitId:\s*"([^"]+)"/.exec(chunk)?.[1];
        if (key && unitId && !docLocations.has(key)) docLocations.set(key, [unitId]);
      }
    }
    return { docLocations, webnoteeLocations };
  });
}

async function loadNepalEnotesRecords(): Promise<NepalEnotesRecord[]> {
  return contentCache.getOrLoad("mobile-chapter-resources:nepalenotes:v1", CONTENT_CACHE_TTL_MS, async () => {
    const text = await readFirstFrontendFile("lib/streams/nepalenotes-streams.ts");
    if (!text) return [];
    const records: NepalEnotesRecord[] = [];
    const recordPattern =
      /classYear:\s*"(11|12)",\s*subjectSlug:\s*"([^"]+)",\s*slug:\s*"([^"]+)",\s*title:\s*"((?:[^"\\]|\\.)*)",\s*driveIds:\s*\[([^\]]*)\],\s*unitId:\s*"([^"]+)",\s*chapterUrl:\s*"([^"]+)"/g;
    let match: RegExpExecArray | null;
    while ((match = recordPattern.exec(text)) !== null) {
      records.push({
        classYear: match[1],
        subjectSlug: match[2],
        slug: match[3],
        title: match[4].replace(/\\"/g, '"').replace(/\\\\/g, "\\"),
        driveIds: [...match[5].matchAll(/"([^"]+)"/g)].map((id) => id[1]),
        unitId: match[6],
        chapterUrl: match[7],
      });
    }
    return records;
  });
}

async function loadGeneratedStreamEntries(
  relativePath: string,
  cacheKey: string,
): Promise<GeneratedStreamEntry[]> {
  return contentCache.getOrLoad(cacheKey, CONTENT_CACHE_TTL_MS, async () => {
    const text = await readFirstFrontendFile(relativePath);
    if (!text) return [];
    try {
      const parsed = JSON.parse(text) as { entries?: GeneratedStreamEntry[] };
      return Array.isArray(parsed.entries) ? parsed.entries : [];
    } catch {
      return [];
    }
  });
}

router.get("/resources", async (req: Request, res) => {
  try {
    const queryOf = (name: string) =>
      typeof req.query[name] === "string" ? (req.query[name] as string).trim() : "";
    const classParam = queryOf("class");
    const subject = queryOf("subject");
    const unit = queryOf("unit");
    if (!classParam || !subject || !unit) {
      return sendError(
        res,
        "class, subject and unit query parameters are required",
        400,
      );
    }

    const classDir = normalizeClassDir(classParam);
    const track =
      classDir === "class-11" ? CLASS_11_TRACK : classDir === "class-12" ? CLASS_12_TRACK : `${classDir}-notes`;
    const classYear = track === CLASS_11_TRACK ? "11" : track === CLASS_12_TRACK ? "12" : null;
    const subjectLower = subject.toLowerCase();
    const unitLower = unit.toLowerCase();

    const [flags, snapshot, locations, chapterSnapshot, nepalenotes, noteswift, nepalieducate, oldIsGold] = await Promise.all([
      loadStreamFlags(),
      loadDocsCatalogSnapshot(),
      loadChapterDocLocations(),
      loadChapterResourcesSnapshot(),
      loadNepalEnotesRecords(),
      loadGeneratedStreamEntries(
        "lib/streams/noteswift-catalog.generated.json",
        "mobile-chapter-resources:noteswift:v1",
      ),
      loadGeneratedStreamEntries(
        "lib/streams/nepalieducate-catalog.generated.json",
        "mobile-chapter-resources:nepalieducate:v1",
      ),
      loadOldIsGoldDocs(),
    ]);
    const enabled = (source: string) => flags[source] !== false;
    const subjectMatches = (value: string) => value.trim().toLowerCase() === subjectLower;
    // The app sends the DB chapter slug ("chemical-bonding"), the locations hold
    // syllabus unit ids ("chemical-bonding-and-shapes-of-molecules"): accept
    // either when one is a prefix of the other.
    const unitMatches = (candidate: string) => {
      const c = candidate.toLowerCase();
      if (!c) return false;
      if (c === unitLower) return true;
      // Prefix only across a slug boundary: "chemical-bonding" matches
      // "chemical-bonding-and-shapes-of-molecules" but never a random unit.
      return c.startsWith(`${unitLower}-`) || unitLower.startsWith(`${c}-`);
    };

    const items: ChapterResourceItem[] = [];
    const seenUrls = new Set<string>();
    const push = (item: ChapterResourceItem) => {
      if (!item.url || seenUrls.has(item.url)) return;
      seenUrls.add(item.url);
      items.push(item);
    };

    // Platform documents filed under this exact unit (`getChapterDocs`).
    if (enabled("platform")) {
      for (const doc of snapshot.docs) {
        if ((doc.classSlug ?? CLASS_11_TRACK) !== track) continue;
        if (!subjectMatches(doc.subject)) continue;
        if (!(locations.docLocations.get(doc.key) ?? []).some(unitMatches)) continue;
        push({
          id: doc.key,
          title: doc.title,
          url: doc.href,
          kind: doc.kind,
          description: doc.description ?? "",
          source: "platform",
          scope: "chapter",
        });
      }
    }

    // WebNotee exercise PDFs/articles (class 11 track only, like the web).
    if (enabled("webnotee") && track === CLASS_11_TRACK) {
      for (const doc of snapshot.webnotee) {
        if (!subjectMatches(doc.subject)) continue;
        if (!unitMatches(locations.webnoteeLocations.get(doc.id) ?? "")) continue;
        push({
          id: doc.id,
          title: doc.title,
          url: doc.driveUrl,
          kind: doc.kind ?? "pdf",
          description: doc.description ?? "",
          source: "webnotee",
          scope: "chapter",
        });
      }
    }

    // NepalEnotes chapter PDFs (the source that carries class-12 chapters).
    if (enabled("nepalenotes") && classYear) {
      for (const record of nepalenotes) {
        if (record.classYear !== classYear) continue;
        if (record.subjectSlug !== subjectLower) continue;
        if (record.unitId !== unitLower) continue;
        if (record.driveIds.length === 0) continue;
        push({
          id: `nepalenotes:${record.classYear}:${record.subjectSlug}:${record.slug}`,
          title: record.title,
          url: `https://drive.google.com/file/d/${record.driveIds[0]}/preview`,
          kind: "pdf",
          description: `Nepal Enotes chapter notes \u2014 streamed live from Google Drive. Source: ${record.chapterUrl}`,
          source: "nepalenotes",
          scope: "chapter",
        });
      }
    }

    // NoteSwift / Nepalieducate chapter solution PDFs (chapter-scoped
    // entries only; subject-wide entries frame as a separate web block).
    const pushGenerated = (entries: GeneratedStreamEntry[], source: string) => {
      for (const entry of entries) {
        if (!classYear || entry.classYear !== classYear) continue;
        if (entry.subjectSlug !== subjectLower) continue;
        if (entry.unitId !== unitLower) continue;
        entry.driveIds.forEach((driveId, index) => {
          push({
            id: `${entry.id}:pdf:${driveId}`,
            title:
              entry.driveIds.length > 1
                ? `${entry.title} \u00b7 solution PDF ${index + 1}`
                : `${entry.title} \u00b7 solution PDF`,
            url: `https://drive.google.com/file/d/${driveId}/preview`,
            kind: "pdf",
            description: "",
            source,
            scope: "chapter",
          });
        });
      }
    };
    if (enabled("noteswift")) pushGenerated(noteswift, "noteswift");
    if (enabled("nepalieducate") && track === CLASS_11_TRACK) {
      pushGenerated(nepalieducate, "nepalieducate");
    }

    // Subject-wide stream references (the website stream pool's unit-less
    // entries: Old is Gold solution banks + general study hubs filed under
    // no unit). The web frames these as "Subject reference" blocks beside
    // each chapter's own docs, so the app's Books tab shows the same set.
    if (enabled("platform")) {
      for (const doc of snapshot.docs) {
        if ((doc.classSlug ?? CLASS_11_TRACK) !== track) continue;
        if (!subjectMatches(doc.subject)) continue;
        if ((locations.docLocations.get(doc.key) ?? []).includes(unitLower)) continue;
        if (doc.kind !== "pdf" && doc.kind !== "html") continue;
        push({
          id: doc.key,
          title: doc.title,
          url: doc.href,
          kind: doc.kind,
          description: doc.description ?? "",
          source: "platform",
          scope: "subject",
        });
      }
      for (const doc of oldIsGold) {
        if (doc.classYear !== (track === CLASS_12_TRACK ? "12" : "11")) continue;
        if (!subjectMatches(doc.subject)) continue;
        push({
          id: doc.key,
          title: doc.title,
          url: doc.href,
          kind: doc.kind,
          description: doc.description,
          source: "platform",
          scope: "subject",
        });
      }
    }

    // Stream PDFs filed under this unit (the website's "Direct stream" blocks),
    // from the build-time snapshot: the frontend registry they come from is not
    // staged into the deployed bundle. Added last so every named source above
    // keeps its slot when two entries share one URL.
    for (const [scope, entry] of Object.entries(chapterSnapshot)) {
      const [snapClass, snapSubject, snapUnit] = scope.split("/");
      if (snapClass !== track || snapSubject !== subjectLower || !unitMatches(snapUnit ?? "")) continue;
      for (const streamBlock of entry.streams ?? []) {
        const source = String(streamBlock.source ?? "");
        push({
          id: String(streamBlock.id ?? ""),
          title: String(streamBlock.title ?? ""),
          url: String(streamBlock.src ?? ""),
          kind: source === "platform" ? "pdf" : "link",
          description: String(streamBlock.sourceLabel ?? ""),
          source: `stream:${source}`,
          scope: streamBlock.scope === "subject" ? "subject" : "chapter",
        });
      }
    }

    res.setHeader("Cache-Control", CONTENT_CDN_CACHE_CONTROL);
    const body = {
      ok: true as const,
      data: {
        classSlug: track,
        subjectSlug: subjectLower,
        unitSlug: unitLower,
        items,
      },
    };
    mobileTopicResourcesResponseSchema.parse(body);
    return res.json(body);
  } catch (err) {
    return serverError(res, err);
  }
});

export default router;
