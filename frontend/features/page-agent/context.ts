import type { PageAgentTemplateWire } from "./types";

/**
 * Web port of Android's `PageAgentContext` + `PageAgentContextResolver`
 * (android-native/.../ui/components/agent/PageAgentContext.kt): turns the
 * live URL + document title into the same structured page descriptor the
 * native agent sends, so both surfaces ask the backend about the same page.
 *
 * Pure and unit-testable: no DOM access except `cleanDocumentTitle`, which
 * takes the title string as an argument.
 */

export type PageAgentTemplate = PageAgentTemplateWire;

export const PAGE_AGENT_TEMPLATE_BADGE: Record<PageAgentTemplate, string> = {
  mcq: "MCQ Mode",
  periodic_table: "Periodic Table Mode",
  study_notes: "Study Notes Mode",
  formulas: "Formula Mode",
  lab: "Lab & Practical Mode",
  general: "Live Agent",
};

export interface PageAgentContext {
  route: string;
  template: PageAgentTemplate;
  pageTitle: string;
  subject?: string;
  topic?: string;
  frameSummary?: string;
  revision: number;
}

export function pageAgentSignature(context: PageAgentContext): string {
  return [
    context.route,
    context.template,
    context.pageTitle,
    context.subject ?? "",
    context.topic ?? "",
    context.frameSummary ?? "",
    String(context.revision),
  ].join("|");
}

/**
 * Optional frame-level updates emitted by individual pages (e.g. the selected
 * element in the Periodic Table, the active tab on a study unit) — the web
 * twin of Android's `PageAgentContextBus`. Cleared whenever the route changes.
 */
export interface PageAgentFrameOverride {
  routePattern: string | null;
  frameSummary: string | null;
  topicOverride?: string;
  titleOverride?: string;
  revision: number;
}

type FrameListener = (override: PageAgentFrameOverride | null) => void;

let frameOverride: PageAgentFrameOverride | null = null;
const frameListeners = new Set<FrameListener>();

function emitFrame() {
  for (const listener of frameListeners) listener(frameOverride);
}

export function subscribePageAgentFrame(listener: FrameListener): () => void {
  frameListeners.add(listener);
  return () => {
    frameListeners.delete(listener);
  };
}

export function getPageAgentFrame(): PageAgentFrameOverride | null {
  return frameOverride;
}

export function updatePageAgentFrame(update: {
  routePattern?: string | null;
  frameSummary: string | null;
  topicOverride?: string;
  titleOverride?: string;
}): void {
  const clean = (v: string | null | undefined) => {
    const t = v?.trim();
    return t ? t : null;
  };
  frameOverride = {
    routePattern: update.routePattern ?? null,
    frameSummary: clean(update.frameSummary),
    topicOverride: clean(update.topicOverride) ?? undefined,
    titleOverride: clean(update.titleOverride) ?? undefined,
    revision: (frameOverride?.revision ?? 0) + 1,
  };
  emitFrame();
}

/** Drop the frame override when navigation leaves the route it was set for. */
export function clearPageAgentFrameForRoute(pathname: string): void {
  if (!frameOverride) return;
  const base = pathname.replace(/^\/+/, "");
  if (frameOverride.routePattern === null || frameOverride.routePattern !== base) {
    frameOverride = null;
    emitFrame();
  }
}

const SUBJECT_WORDS = new Map<string, string>([
  ["physics", "Physics"],
  ["chemistry", "Chemistry"],
  ["biology", "Biology"],
  ["botany", "Biology"],
  ["zoology", "Biology"],
  ["math", "Mathematics"],
  ["maths", "Mathematics"],
  ["mathematics", "Mathematics"],
  ["nepali", "Nepali"],
  ["english", "English"],
  ["grammar", "English"],
  ["writing", "English"],
]);

/** Segments that name a hub, never a topic. */
const HUB_SEGMENTS = new Set([
  "notes",
  "chapters",
  "topics",
  "subjects",
  "class-6-notes",
  "class-7-notes",
  "class-8-notes",
  "class-9-notes",
  "class-10-notes",
  "class-11-notes",
  "class-12-notes",
  "class-11",
  "class-12",
]);

export function humanizeSlug(slug: string): string {
  return slug
    .split(/[-_\s]+/)
    .filter(Boolean)
    .map((word) => {
      const decoded = safeDecode(word);
      return decoded.charAt(0).toUpperCase() + decoded.slice(1);
    })
    .join(" ")
    .trim();
}

function safeDecode(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

/** "Newton's Laws | Ravikisan's Platform" → "Newton's Laws". */
export function cleanDocumentTitle(rawTitle: string | null | undefined): string | undefined {
  const title = rawTitle?.trim();
  if (!title) return undefined;
  const head = title.split(/[|·–—-]\s*(Ravikisan|RN\b)/i)[0]?.trim() || title;
  const cleaned = head.replace(/\s+/g, " ").trim();
  return cleaned && cleaned.toLowerCase() !== "ravikisan's platform" ? cleaned : undefined;
}

function resolveTemplate(basePath: string): PageAgentTemplate {
  const first = basePath.split("/")[0] ?? "";
  const combined = basePath.toLowerCase();

  if (
    first === "periodic-table" ||
    first === "ad-p-table" ||
    combined.includes("periodic-table") ||
    combined.includes("periodic table")
  ) {
    return "periodic_table";
  }
  if (
    first === "practice" ||
    first === "quiz" ||
    first === "pyqs" ||
    first === "mock-exams" ||
    first === "quiz-bank" ||
    first === "srs" ||
    first === "ai-quiz" ||
    first === "exams" ||
    combined.includes("cee-entrance") ||
    combined.includes("ioe-entrance")
  ) {
    return "mcq";
  }
  if (
    first.startsWith("formulas") ||
    first === "theorems" ||
    first === "derivations" ||
    combined.includes("formula")
  ) {
    return "formulas";
  }
  if (
    first.startsWith("lab") ||
    first.startsWith("practical") ||
    first === "graphs" ||
    first === "science-graph-bank"
  ) {
    return "lab";
  }
  if (
    first.startsWith("study") ||
    first.startsWith("class") ||
    first === "subjects" ||
    first === "notes" ||
    first === "chapters" ||
    combined.includes("/topics/") ||
    first === "my-notes" ||
    first === "syllabus" ||
    first === "revision" ||
    first.startsWith("mindmap") ||
    first.startsWith("knowledge") ||
    first === "lessons" ||
    first === "legend" ||
    first === "resources" ||
    first === "pdfs" ||
    first === "ai" ||
    first.startsWith("loksewa") ||
    first === "world-knowledge"
  ) {
    return "study_notes";
  }
  return "general";
}

function inferSubject(segments: string[]): string | undefined {
  for (const segment of segments) {
    const hit = SUBJECT_WORDS.get(segment.toLowerCase());
    if (hit) return hit;
    for (const word of segment.toLowerCase().split(/[-_]/)) {
      const wordHit = SUBJECT_WORDS.get(word);
      if (wordHit) return wordHit;
    }
  }
  return undefined;
}

function inferTopic(basePath: string, segments: string[]): string | undefined {
  const last = segments[segments.length - 1];
  if (!last || HUB_SEGMENTS.has(last)) return undefined;
  // Single-segment hubs keep the page title from the document.
  if (segments.length < 2 && !basePath.includes("/")) return undefined;
  return humanizeSlug(last) || undefined;
}

function buildTitle(
  basePath: string,
  subject: string | undefined,
  topic: string | undefined,
): string {
  const first = basePath.split("/")[0] ?? "";
  if (first === "periodic-table" || first === "ad-p-table") return "Periodic Table";
  if (first === "practice" || first === "quiz-bank") return "Practice MCQ Quiz";
  if (first === "pyqs") return "Past Year Questions (PYQs)";
  if (first === "mock-exams") return "NEB Mock Exams";
  if (first === "exams") return "Exams Hub";
  if (first === "ai-quiz") return "AI Quiz Studio";
  if (first === "srs") return "Spaced Repetition Flashcards";
  if (basePath.includes("/topics/")) {
    return [subject, topic].filter(Boolean).join(" — ") || "Study Topic";
  }
  if (first.startsWith("formulas")) return [subject, "Formulas"].filter(Boolean).join(" ");
  if (first === "theorems") return "Key Theorems";
  if (first === "derivations") return "Derivations";
  if (first.startsWith("lab")) return ["Science Lab", topic].filter(Boolean).join(" — ");
  if (first.startsWith("practical")) return ["Practical", topic].filter(Boolean).join(" — ");
  if (first === "graphs" || first === "science-graph-bank") return "Science Graphs";
  if (first === "chapters") return [subject, topic].filter(Boolean).join(" — ") || "Study Unit";
  return humanizeSlug(basePath.replace(/\//g, " ")) || "Study Page";
}

export function resolvePageAgentContext(input: {
  pathname: string | null | undefined;
  documentTitle?: string | null;
  frameOverride?: PageAgentFrameOverride | null;
}): PageAgentContext {
  const rawPath = (input.pathname ?? "").split(/[?#]/)[0] ?? "";
  const basePath = rawPath.replace(/^\/+/, "") || "home";
  const segments = basePath.split("/").filter(Boolean);

  const subject = inferSubject(segments);
  const topic = inferTopic(basePath, segments);
  const template = resolveTemplate(basePath);
  const defaultTitle =
    cleanDocumentTitle(input.documentTitle) ?? buildTitle(basePath, subject, topic);

  const frame = input.frameOverride ?? null;
  const effectiveFrame =
    frame && (frame.routePattern === null || frame.routePattern === basePath) ? frame : null;

  const route = input.pathname?.split(/[?#]/)[0] || `/${basePath}`;

  return {
    route,
    template,
    pageTitle: effectiveFrame?.titleOverride ?? defaultTitle,
    subject,
    topic: effectiveFrame?.topicOverride ?? topic,
    frameSummary: effectiveFrame?.frameSummary ?? undefined,
    revision: effectiveFrame?.revision ?? 0,
  };
}
