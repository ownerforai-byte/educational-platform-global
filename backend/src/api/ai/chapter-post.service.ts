import { gunzipSync, gzipSync } from "node:zlib";
import { isR2StorageActive, r2Download, r2Upload } from "../../storage/r2.js";

/**
 * Chapter Post papers — the owner-only 75-mark NEB model set shown in each
 * chapter's Post tab. One private JSON object per chapter scope under
 * `chapter-posts/`; R2 is the durable copy, and the paper is never public.
 *
 * Storage size: the JSON is gzipped before upload and transparently unzipped
 * on read (R2 keeps the small compressed form; the API always returns plain
 * JSON). Diagram SVGs are capped per figure, which is what actually keeps a
 * paper small.
 */

/** The full NEB paper (75) plus the extra-practice part (25) = 100. */
export const CHAPTER_POST_NEB_MARKS = 75;
export const CHAPTER_POST_EXTRA_MARKS = 25;
export const CHAPTER_POST_TOTAL_MARKS =
  CHAPTER_POST_NEB_MARKS + CHAPTER_POST_EXTRA_MARKS;

/**
 * Official NEB board-paper structure for the 75-mark science paper (theory
 * 75): Group A objective 11 × 1, Group B short 8 × 5, Group C long 4 × 8,
 * Group D applied long 2 × 10. Checked by validateNebStructure(), not just
 * requested in the prompt.
 */
export const NEB_PAPER_STRUCTURE = [
  // Group A = 11 × 1 is the verified board structure for the 75-mark paper;
  // B and C carry the remaining 64 marks (8 × 5 + 3 × 8 = 75).
  { group: "A", format: "mcq", count: 11, marks: 1 },
  { group: "B", format: "short-answer", count: 8, marks: 5 },
  { group: "C", format: "long-answer", count: 3, marks: 8 },
] as const;

/**
 * Group totals of the NEB part, counted per group with the board's caps
 * (11 MCQ, 8 short, 3 long) so extra-practice questions are never counted.
 */
export function nebGroupTotals(
  questions: Array<{ format: string; marks: number }>,
): { mcqMarks: number; shortMarks: number; longMarks: number; total: number } {
  // The board part is the paper in board order (shapeNebPart's output), so the
  // first question of each format is a board question. Counting by format over
  // the raw, interleaved paper would count Extra Practice questions first and
  // report a total over 75.
  const ordered = boardOrder(questions);
  const sum = (format: string, cap: number) =>
    ordered
      .filter((question) => question.format === format)
      .slice(0, cap)
      .reduce((total, question) => total + question.marks, 0);
  const mcqMarks = sum("mcq", 11);
  const shortMarks = sum("short-answer", 8);
  const longMarks = sum("long-answer", 3);
  return { mcqMarks, shortMarks, longMarks, total: mcqMarks + shortMarks + longMarks };
}

/** All MCQs, then all shorts, then all longs - the NEB board order. */
function boardOrder<T extends { format: string }>(questions: T[]): T[] {
  return [
    ...questions.filter((question) => question.format === "mcq"),
    ...questions.filter((question) => question.format === "short-answer"),
    ...questions.filter((question) => question.format === "long-answer"),
  ];
}

/**
 * Deterministic NEB structure: reshapes ONLY the board part to exactly
 * 11×1 + 8×5 + 3×8 = 75, and keeps everything after it (the Extra
 * Practice part) untouched. Counts come from the model; the exact marks are
 * assigned here so a drifting answer can never fail the paper.
 */
export function shapeNebPart<T extends { format: string; marks: number }>(
  questions: T[],
): { neb: T[]; extra: T[] } {
  const mcq = questions.filter((question) => question.format === "mcq");
  const short = questions.filter((question) => question.format === "short-answer");
  const long = questions.filter((question) => question.format === "long-answer");

  const usedMcq = mcq.slice(0, 11);
  const usedShort = short.slice(0, 8);
  const usedLong = long.slice(0, 3);

  const neb = [
    ...usedMcq.map((question) => ({ ...question, marks: 1 })),
    ...usedShort.map((question) => ({ ...question, marks: 5 })),
    ...[8, 8, 8]
      .map((marks, index) => (usedLong[index] ? { ...usedLong[index], marks } : null))
      .filter((question): question is T => question !== null),
  ];

  // Everything the board part did not use stays as extra, marks unchanged.
  // The caller assembles [...neb, ...extra], so the paper is board-first and
  // nebGroupTotals can never count an extra question as a board one.
  const used = new Set<unknown>([...usedMcq, ...usedShort, ...usedLong]);
  const extra = questions.filter((question) => !used.has(question));
  return { neb, extra };
}

/** Problems with the NEB part of a set (empty array = it matches the board). */
export function validateNebStructure(
  questions: Array<{ format: string; marks: number }>,
): string[] {
  const totals = nebGroupTotals(questions);
  const problems: string[] = [];
  if (totals.mcqMarks !== 11) problems.push(`Group A (MCQ) is ${totals.mcqMarks} marks, NEB has 11 × 1`);
  if (totals.shortMarks !== 40) problems.push(`Group B (short) is ${totals.shortMarks} marks, NEB has 8 × 5`);
  if (totals.longMarks !== 24) problems.push(`Group C (long) is ${totals.longMarks} marks, NEB has 3 × 8`);
  if (totals.total !== CHAPTER_POST_NEB_MARKS) problems.push(`NEB part is ${totals.total} marks, not ${CHAPTER_POST_NEB_MARKS}`);
  return problems;
}

/** Longest caption accepted, in characters. */
export const MAX_DIAGRAM_CAPTION = 140;

export interface ChapterPostDiagram {
  /** Complete `<svg>…</svg>` markup, validated against the allowlist below. */
  svg: string;
  caption: string;
}

export interface ChapterPostQuestion {
  id: string;
  format: "mcq" | "short-answer" | "long-answer";
  prompt: string;
  marks: number;
  options: string[];
  correctAnswer: string;
  explanation: string;
  modelAnswer: string;
  /** Labelled figures that belong with this question (and its answer). */
  diagrams: ChapterPostDiagram[];
}

/**
 * One question slot of the filled template: the question, its answer, the
 * diagram boxes, and the side panel (hint / shortcut / trick / what to write).
 */
export interface ChapterPostSectionItem {
  id: string;
  question: string;
  answer: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
  hint: string;
  diagrams: ChapterPostDiagram[];
}

/** One rectangular section of the template (MCQ / short / long). */
export interface ChapterPostSection {
  id: "mcq" | "short" | "long";
  title: string;
  items: ChapterPostSectionItem[];
}

/**
 * The filled Post template. The layout (boxes per section, hint sidebar,
 * corrections) is written once per day and stays; only the contents change
 * with each new set (`filledAt` / `sourceDay` say which).
 */
export interface ChapterPostTemplate {
  day: string;
  filledAt: string;
  templateId: string;
  sections: ChapterPostSection[];
  corrections: string[];
}

export interface ChapterExamPaper {
  setId: string;
  classSlug: string;
  subjectSlug: string;
  unitId: string;
  subjectName: string;
  chapterTitle: string;
  generatedAt: string;
  totalMarks: number;
  questions: ChapterPostQuestion[];
  /** Filled template layout (absent on older papers). */
  template?: ChapterPostTemplate;
}

/*
 * SVG safety. The paper HTML is rendered through the frontend's sanitizing
 * markdown pipeline, but the stored JSON must never carry a dangerous drawing
 * in the first place, so every diagram is checked here against the same
 * conservative policy the notes use: shape/text primitives only, no
 * scripting, styling, external fetches or id references.
 */
const FORBIDDEN_SVG = [
  /<script/i,
  /<style/i,
  /<foreignObject/i,
  /<iframe/i,
  /<object/i,
  /<embed/i,
  /<image/i,
  /<use\b/i,
  /<a\b/i,
  /<defs/i,
  /<marker/i,
  /<linearGradient/i,
  /<radialGradient/i,
  /<pattern/i,
  /<clipPath/i,
  /<mask/i,
  /<animate/i,
  /url\(\s*#/i,
  /javascript:/i,
  /data:text\/html/i,
  /\son[a-z]+\s*=/i,
];

export const ALLOWED_SVG_TAGS = new Set([
  "svg",
  "g",
  "title",
  "desc",
  "path",
  "rect",
  "circle",
  "ellipse",
  "line",
  "polyline",
  "polygon",
  "text",
  "tspan",
]);

/** True when the markup is one `<svg>…</svg>` block using only allowed tags. */
export function isSafeSvg(svg: string): boolean {
  const trimmed = svg.trim();
  if (!trimmed.startsWith("<svg") || !trimmed.endsWith("</svg>")) return false;
  if (FORBIDDEN_SVG.some((pattern) => pattern.test(trimmed))) return false;
  for (const match of trimmed.matchAll(/<\/?([A-Za-z][\w:-]*)/g)) {
    if (!ALLOWED_SVG_TAGS.has(match[1])) return false;
  }
  return true;
}

const SAFE_SEGMENT = /^[A-Za-z0-9._-]+$/;

/** Scope is a path, so every segment is validated before it becomes an R2 key. */
export function chapterPostKey(classSlug: string, subjectSlug: string, unitId: string): string {
  for (const segment of [classSlug, subjectSlug, unitId]) {
    if (!SAFE_SEGMENT.test(segment) || segment === "." || segment === "..") {
      throw new Error("Invalid chapter scope");
    }
  }
  return `chapter-posts/${classSlug}/${subjectSlug}/${unitId}.json`;
}

export function parseChapterScope(scope: string): {
  classSlug: string;
  subjectSlug: string;
  unitId: string;
} | null {
  const parts = scope.split("/");
  if (parts.length !== 3) return null;
  const [classSlug, subjectSlug, unitId] = parts;
  try {
    chapterPostKey(classSlug, subjectSlug, unitId);
  } catch {
    return null;
  }
  return { classSlug, subjectSlug, unitId };
}

/** DB class dir (`class-11`) → website track slug (`class-11-notes`). */
export function chapterClassSlug(slug: string): string {
  return /^class-\d+$/.test(slug) ? `${slug}-notes` : slug;
}

/**
 * Stateless rotation for the nightly job: the catalogue is walked in cycles so
 * every chapter gets its turn even when one run can only afford a batch.
 */
export function rotateBatch<T>(
  items: readonly T[],
  cursor: number,
  limit: number,
): { batch: T[]; nextCursor: number } {
  if (items.length === 0) return { batch: [], nextCursor: 0 };
  const start = ((Math.trunc(cursor) % items.length) + items.length) % items.length;
  const count = Math.min(Math.max(1, limit), items.length);
  const batch = Array.from({ length: count }, (_, index) => items[(start + index) % items.length]);
  return { batch, nextCursor: (start + count) % items.length };
}

const CURSOR_KEY = "chapter-posts/.cursor.json";

export interface ChapterPostRoundState {
  cursor: number;
  round: number;
  totalChapters: number;
  completedInRound: number;
  lastScope: string | null;
  updatedAt: string | null;
}

const DEFAULT_ROUND_STATE: ChapterPostRoundState = {
  cursor: 0,
  round: 1,
  totalChapters: 0,
  completedInRound: 0,
  lastScope: null,
  updatedAt: null,
};

/**
 * Interleaves chapters across `(classSlug, subjectSlug)` buckets by lesson index:
 * Pass 0 takes Lesson 1 of every subject, Pass 1 takes Lesson 2 of every subject
 * that has one, and so on until all subjects' longest chapter list finishes.
 * Unequal unit counts are handled cleanly without repeating or dropping any unit,
 * so 1 full pass through the returned array equals 1 complete round across all
 * chapters of every subject.
 */
export function buildRoundCatalogue<
  T extends { classSlug: string; subjectSlug: string; unitId: string },
>(items: readonly T[]): T[] {
  if (items.length === 0) return [];
  const buckets = new Map<string, T[]>();
  const seenScopes = new Set<string>();

  for (const item of items) {
    const scopeKey = `${item.classSlug}/${item.subjectSlug}/${item.unitId}`;
    if (seenScopes.has(scopeKey)) continue;
    seenScopes.add(scopeKey);
    const bucketKey = `${item.classSlug}/${item.subjectSlug}`;
    const list = buckets.get(bucketKey);
    if (list) list.push(item);
    else buckets.set(bucketKey, [item]);
  }

  const orderedBuckets = Array.from(buckets.values());
  const maxUnits = orderedBuckets.reduce((max, list) => Math.max(max, list.length), 0);
  const interleaved: T[] = [];

  for (let pass = 0; pass < maxUnits; pass += 1) {
    for (const bucket of orderedBuckets) {
      if (pass < bucket.length) {
        interleaved.push(bucket[pass]);
      }
    }
  }
  return interleaved;
}

/**
 * Advances the round cursor by `steps` modulo `total`, incrementing `round`
 * each time the walk wraps past the end of a full round back to index 0
 * (Lesson 1 of each subject).
 */
export function advanceRoundPosition(
  cursor: number,
  round: number,
  total: number,
  steps: number,
): { nextCursor: number; nextRound: number; roundsCompleted: number } {
  const safeRound = Number.isInteger(round) && round >= 1 ? round : 1;
  if (total <= 0) return { nextCursor: 0, nextRound: safeRound, roundsCompleted: 0 };
  const start = ((Math.trunc(cursor) % total) + total) % total;
  const delta = Math.max(0, Math.trunc(steps));
  const rawEnd = start + delta;
  const roundsCompleted = Math.floor(rawEnd / total);
  return {
    nextCursor: rawEnd % total,
    nextRound: safeRound + roundsCompleted,
    roundsCompleted,
  };
}

/** Reads persisted round progress (backwards-compatible with legacy `{ cursor }`). */
export async function readRoundState(): Promise<ChapterPostRoundState> {
  if (!isR2StorageActive()) return { ...DEFAULT_ROUND_STATE };
  const object = await r2Download(CURSOR_KEY);
  if (!object) return { ...DEFAULT_ROUND_STATE };
  try {
    const parsed = JSON.parse(object.buffer.toString("utf8")) as Partial<ChapterPostRoundState>;
    const cursor =
      typeof parsed.cursor === "number" && Number.isInteger(parsed.cursor) && parsed.cursor >= 0
        ? parsed.cursor
        : 0;
    const round =
      typeof parsed.round === "number" && Number.isInteger(parsed.round) && parsed.round >= 1
        ? parsed.round
        : 1;
    const totalChapters =
      typeof parsed.totalChapters === "number" &&
      Number.isInteger(parsed.totalChapters) &&
      parsed.totalChapters >= 0
        ? parsed.totalChapters
        : 0;
    const completedInRound =
      typeof parsed.completedInRound === "number" &&
      Number.isInteger(parsed.completedInRound) &&
      parsed.completedInRound >= 0
        ? parsed.completedInRound
        : cursor;
    return {
      cursor,
      round,
      totalChapters,
      completedInRound,
      lastScope: typeof parsed.lastScope === "string" ? parsed.lastScope : null,
      updatedAt: typeof parsed.updatedAt === "string" ? parsed.updatedAt : null,
    };
  } catch {
    return { ...DEFAULT_ROUND_STATE };
  }
}

export async function writeRoundState(state: ChapterPostRoundState): Promise<void> {
  if (!isR2StorageActive()) return;
  await r2Upload(CURSOR_KEY, Buffer.from(JSON.stringify(state)), "application/json", {
    cacheControl: "private, no-store",
  });
}

/** Where the nightly walk resumes (0 when nothing is stored yet). */
export async function readNightlyCursor(): Promise<number> {
  return (await readRoundState()).cursor;
}

export async function writeNightlyCursor(cursor: number): Promise<void> {
  const current = await readRoundState();
  await writeRoundState({
    ...current,
    cursor: Math.max(0, Math.trunc(cursor)),
    updatedAt: new Date().toISOString(),
  });
}

export async function readChapterPost(key: string): Promise<ChapterExamPaper | null> {
  if (!isR2StorageActive()) return null;
  const object = await r2Download(key);
  if (!object) return null;
  // Objects written by writeChapterPost are gzip; a hand-placed plain JSON
  // object still reads (1f 8b is the gzip magic).
  const raw =
    object.buffer.length > 2 && object.buffer[0] === 0x1f && object.buffer[1] === 0x8b
      ? gunzipSync(object.buffer)
      : object.buffer;
  try {
    return JSON.parse(raw.toString("utf8")) as ChapterExamPaper;
  } catch {
    return null;
  }
}

/** Writes the private paper (gzipped); returns false when this deployment has no R2. */
export async function writeChapterPost(key: string, paper: ChapterExamPaper): Promise<boolean> {
  if (!isR2StorageActive()) return false;
  await r2Upload(key, gzipSync(Buffer.from(JSON.stringify(paper))), "application/json", {
    cacheControl: "private, no-store",
  });
  return true;
}

const USED_QUESTIONS_KEY = "chapter-posts/.used-questions.json";
/** How many recent questions are remembered (old ones fall out). */
const USED_QUESTIONS_MAX = 600;

/**
 * The recent questions already sent (across the digest and the Post
 * generator), newest last, so a new set never repeats them.
 */
export async function readUsedQuestions(): Promise<string[]> {
  if (!isR2StorageActive()) return [];
  const object = await r2Download(USED_QUESTIONS_KEY);
  if (!object) return [];
  try {
    const parsed = JSON.parse(object.buffer.toString("utf8")) as { questions?: unknown };
    return Array.isArray(parsed.questions)
      ? parsed.questions.filter((q): q is string => typeof q === "string")
      : [];
  } catch {
    return [];
  }
}

/** Record newly asked questions, keeping only the newest ones. */
export async function appendUsedQuestions(questions: string[]): Promise<void> {
  if (!isR2StorageActive() || questions.length === 0) return;
  const previous = await readUsedQuestions();
  const merged = [...previous, ...questions.map((q) => q.trim().slice(0, 200)).filter(Boolean)];
  const trimmed = merged.slice(-USED_QUESTIONS_MAX);
  await r2Upload(
    USED_QUESTIONS_KEY,
    Buffer.from(JSON.stringify({ questions: trimmed })),
    "application/json",
    { cacheControl: "private, no-store" },
  );
}

const INDEX_KEY = "chapter-posts/.index.json";

export interface ChapterIndexEntry {
  scope: string;
  key: string;
  subjectSlug: string;
  unitId: string;
  chapterTitle: string;
  /** Last day a set was written here (null = slot reserved, not written yet). */
  savedDay: string | null;
  updatedAt: string | null;
}

export interface ChapterPostIndex {
  day: string;
  reservedAt: string;
  entries: ChapterIndexEntry[];
}

export async function readChapterIndex(): Promise<ChapterPostIndex | null> {
  if (!isR2StorageActive()) return null;
  const object = await r2Download(INDEX_KEY);
  if (!object) return null;
  try {
    return JSON.parse(object.buffer.toString("utf8")) as ChapterPostIndex;
  } catch {
    return null;
  }
}

/**
 * Reserve a slot for every chapter before the day's writing starts: the
 * index lists each chapter with the exact R2 key its set will live at, so a
 * chapter can never be silently skipped for lack of a place. Existing
 * entries keep their savedDay; a chapter's set overwrites its entry on save.
 */
export async function reserveChapterSlots(
  chapters: Array<{ classSlug: string; subjectSlug: string; unitId: string; chapterTitle: string }>,
  day: string,
): Promise<ChapterPostIndex | null> {
  if (!isR2StorageActive()) return null;
  const previous = await readChapterIndex();
  const byKey = new Map((previous?.entries ?? []).map((entry) => [entry.key, entry]));
  const entries: ChapterIndexEntry[] = [];
  for (const chapter of chapters) {
    let key: string;
    try {
      key = chapterPostKey(chapter.classSlug, chapter.subjectSlug, chapter.unitId);
    } catch {
      // One unformable scope (e.g. a non-ASCII folder name) must not abort
      // the reservation for every other chapter.
      continue;
    }
    const old = byKey.get(key);
    entries.push({
      scope: `${chapter.classSlug}/${chapter.subjectSlug}/${chapter.unitId}`,
      key,
      subjectSlug: chapter.subjectSlug,
      unitId: chapter.unitId,
      chapterTitle: chapter.chapterTitle,
      savedDay: old?.savedDay ?? null,
      updatedAt: old?.updatedAt ?? null,
    });
  }
  const index: ChapterPostIndex = { day, reservedAt: new Date().toISOString(), entries };
  await r2Upload(INDEX_KEY, Buffer.from(JSON.stringify(index)), "application/json", {
    cacheControl: "private, no-store",
  });
  return index;
}

/** Record that one chapter's set was written (keeps the reserved index current). */
export async function markChapterSaved(key: string, day: string): Promise<void> {
  if (!isR2StorageActive()) return;
  const index = await readChapterIndex();
  if (!index) return;
  const entry = index.entries.find((candidate) => candidate.key === key);
  if (!entry) return;
  entry.savedDay = day;
  entry.updatedAt = new Date().toISOString();
  await r2Upload(INDEX_KEY, Buffer.from(JSON.stringify(index)), "application/json", {
    cacheControl: "private, no-store",
  });
}
