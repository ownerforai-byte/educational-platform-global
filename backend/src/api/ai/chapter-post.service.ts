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

export const CHAPTER_POST_TOTAL_MARKS = 75;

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

export interface ChapterExamPaper {
  setId: string;
  classSlug: string;
  subjectSlug: string;
  unitId: string;
  subjectName: string;
  chapterTitle: string;
  generatedAt: string;
  totalMarks: typeof CHAPTER_POST_TOTAL_MARKS;
  questions: ChapterPostQuestion[];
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

/** Where the nightly walk resumes (0 when nothing is stored yet). */
export async function readNightlyCursor(): Promise<number> {
  if (!isR2StorageActive()) return 0;
  const object = await r2Download(CURSOR_KEY);
  if (!object) return 0;
  try {
    const parsed = JSON.parse(object.buffer.toString("utf8")) as { cursor?: unknown };
    return Number.isInteger(parsed.cursor) && (parsed.cursor as number) >= 0 ? (parsed.cursor as number) : 0;
  } catch {
    return 0;
  }
}

export async function writeNightlyCursor(cursor: number): Promise<void> {
  if (!isR2StorageActive()) return;
  await r2Upload(CURSOR_KEY, Buffer.from(JSON.stringify({ cursor })), "application/json", {
    cacheControl: "private, no-store",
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
