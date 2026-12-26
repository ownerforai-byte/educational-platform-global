import { randomUUID } from "node:crypto";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { Router, type Request, type Response } from "express";
import { serverError } from "../../middleware/error-handler.js";
import { rateLimit } from "../../middleware/rateLimit.js";
import { requireAuth, requireOwnerEmail } from "../../middleware/auth.js";
import { createAIService, type AIChatMessage } from "../../ai/service.js";
import { getWorkLaneProvider } from "../../ai/config.js";
import { logger } from "../../lib/logger.js";
import { resolveDataPath } from "../../utils/paths.js";
import { listProgressCatalogRows } from "../../db/repositories/progress-catalog.repository.js";
import { extractJsonObject } from "./generate.controller.js";
import {
  CHAPTER_POST_EXTRA_MARKS,
  CHAPTER_POST_NEB_MARKS,
  CHAPTER_POST_TOTAL_MARKS,
  MAX_DIAGRAM_CAPTION,
  advanceRoundPosition,
  buildRoundCatalogue,
  chapterClassSlug,
  chapterPostKey,
  isSafeSvg,
  markChapterSaved,
  parseChapterScope,
  readChapterIndex,
  appendUsedQuestions,
  readChapterPost,
  readUsedQuestions,
  reserveChapterSlots,
  NEB_PAPER_STRUCTURE,
  shapeNebPart,
  validateNebStructure,
  readRoundState,
  writeChapterPost,
  writeRoundState,
  type ChapterExamPaper,
  type ChapterPostDiagram,
  type ChapterPostQuestion,
} from "./chapter-post.service.js";

/**
 * Chapter Post papers.
 *
 * GET  /api/ai/chapter-post?scope=class-11-notes/physics/kinematics  (owner)
 * POST /api/ai/chapter-post/generate                                 (owner)
 * POST /api/ai/chapter-post/cron?limit=&cursor=                      (cron key)
 *
 * Each chapter gets one 75-mark NEB-style set (MCQ + short + long answers)
 * with a solved answer key and labelled SVG diagrams. Veer writes it from the
 * chapter's topics, a live web search for past-year questions and the
 * already-saved set (which it must not repeat). The finished paper is stored
 * privately in R2. The cron route is the 2 a.m. Asia/Kathmandu walk over every
 * active chapter (stateless cursor rotation, bounded batch per run).
 */

const router = Router();

let _service: ReturnType<typeof createAIService> | null = null;
function getService() {
  if (!_service) _service = createAIService();
  return _service;
}

const MAX_TOPICS = 60;
const MAX_CHAPTER_TITLE = 200;

/**
 * CEE (MEC Common Entrance for health sciences) reference for the prompt:
 * the official format is 200 single-best-response MCQs in 3 hours with four
 * options and a recall:understanding:application ratio of 30:50:20. For
 * Biology, Physics and Chemistry the CEE weightage is 40 questions each.
 */
const CEE_REFERENCE = `CEE (MEC Common Entrance) format: 200 single-best-response MCQs, 3 hours, four options (A-D), recall:understanding:application = 30:50:20. Biology (Zoology 40 + Botany 40), Physics 40 and Chemistry 40 questions.`;
const CEE_SUBJECTS = new Set(["biology", "physics", "chemistry"]);
/** Cap per drawing so a paper with a dozen diagrams stays small. */
const MAX_DIAGRAM_CHARS = 14_000;
const MIN_SET_DIAGRAMS = 5;
const MIN_SAVABLE_SET_DIAGRAMS = 1;
const MIN_BIOLOGY_WRITTEN_DIAGRAMS = 2;

export function isLanguageSubject(subjectSlug: string): boolean {
  const low = subjectSlug.toLowerCase();
  return low.includes("english") || low.includes("nepali");
}

const NON_DIAGRAM_KEYWORDS = [
  "social",
  "economics",
  "accounting",
  "business",
  "marketing",
  "hotel",
  "law",
  "sociology",
  "education",
  "population",
  "mass-comm",
  "journalism",
];

export function isNonDiagramSubject(subjectSlug: string): boolean {
  if (isLanguageSubject(subjectSlug)) return true;
  const low = subjectSlug.toLowerCase();
  return NON_DIAGRAM_KEYWORDS.some((kw) => low.includes(kw));
}

function cleanTopics(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((topic): topic is string => typeof topic === "string" && topic.trim().length > 0)
    .map((topic) => topic.trim().slice(0, 300))
    .slice(0, MAX_TOPICS);
}

function searchContext(results: { title: string; snippet?: string; url?: string }[]): string {
  return results
    .slice(0, 6)
    .map((result, index) => `${index + 1}. ${result.title}${result.url ? ` (${result.url})` : ""}\n${result.snippet ?? ""}`)
    .join("\n\n");
}

function cronKeyOk(req: Request): boolean {
  const expected = process.env.COMMUNITY_BOT_CRON_KEY?.trim();
  if (!expected) return false;
  return req.get("x-community-bot-cron-key") === expected;
}

const SET_SYSTEM_PROMPT = `You are Verner, the NEB (+2) exam-setter for the Ravikishan platform. You write ONE complete model question set for ONE chapter only, in the official NEB board-exam style, with a fully solved answer key and labelled diagrams.

OUTPUT FORMAT — return ONLY valid JSON, no markdown fences and no commentary:
{
  "questions": [
    {
      "format": "mcq",
      "prompt": "question text",
      "options": ["option a", "option b", "option c", "option d"],
      "correctIndex": 0,
      "explanation": "why the correct option is right and the others are wrong",
      "marks": 1,
      "diagrams": [{ "caption": "what the drawing shows", "svg": "<svg viewBox=\\"0 0 640 400\\">…</svg>" }]
    },
    {
      "format": "short-answer",
      "prompt": "question text",
      "modelAnswer": "complete NEB-style answer with working, units and final result",
      "marks": 5,
      "diagrams": [{ "caption": "…", "svg": "…" }]
    },
    {
      "format": "long-answer",
      "prompt": "question text",
      "modelAnswer": "complete structured answer: given data, formula, numbered steps with reasons, result with units, conclusion",
      "marks": 10,
      "diagrams": [{ "caption": "…", "svg": "…" }]
    }
  ]
}

HARD RULES:
- The sum of every question's "marks" MUST be EXACTLY ${CHAPTER_POST_TOTAL_MARKS}.
- The NEB paper is the first ${CHAPTER_POST_NEB_MARKS} marks with EXACTLY this structure (counts are checked, a different split is rejected):
${NEB_PAPER_STRUCTURE.map((group) => `  · Group ${group.group}: ${group.count} × ${group.format} at ${group.marks} mark${group.marks === 1 ? "" : "s"} = ${group.count * group.marks} marks`).join("\n")}
- Then add the EXTRA PRACTICE part worth ${CHAPTER_POST_EXTRA_MARKS} marks (marked "Extra Practice · ${CHAPTER_POST_EXTRA_MARKS} marks" in the prompt of each of its questions): more short answers (5 marks each) and long answers (10 marks each), so a student who finished the board paper keeps practising.
- After the MCQs, INTERLEAVE the short and long answers one after another (short, long, short, long …) in NEB paper style, not all shorts then all longs.
- Vary each question's form (define, derive, numerical, compare, explain-with-example) so consecutive questions never test the same concept.
- EVERY question must be about THIS chapter's listed topics only. Never pull a question from another unit.
- Cover the chapter widely: each major topic appears at least once, and no concept is repeated with only cosmetic rewording.
- Mix conceptual, numerical, application and comparison questions; balance easy, medium and exam-hard items.
- MCQ options are exactly four, parallel in grammar, and exactly one is defensibly correct.
- Written model answers must be complete enough to score full marks: show the formula, substitution, calculation and units for numericals; define and explain for theory.
- Use $...$ LaTeX for mathematics, chemistry formulae and equations. NEVER write LaTeX commands outside the delimiters: every \\frac, \\sqrt, \\sin, \\alpha and similar command must sit inside $...$ (inline) or $$...$$ (display). Prose stays outside the delimiters.
- Do not copy a question verbatim from the AVOID list or from the provided context.

DIAGRAM RULES:
- The whole set carries AT LEAST ${MIN_SET_DIAGRAMS} detailed SVG diagrams, attached to the questions they explain. Add more whenever a drawing teaches better than words (apparatus, ray diagrams, circuits, cycles, anatomy, graphs, chemical structures).
- BIOLOGY: every short-answer and long-answer question carries AT LEAST ${MIN_BIOLOGY_WRITTEN_DIAGRAMS} diagrams (e.g. the structure plus the process). An MCQ gets one whenever a diagram helps.
- Each "svg" is ONE complete static <svg viewBox="0 0 640 400">…</svg> drawing: labelled shapes (rect, circle, ellipse, path, line, polygon, polyline, text) with clean geometry, readable <text> labels, and no script, style, defs, gradients, markers, images or external references.
- Drawings must be accurate to the concept, detailed (multiple labelled parts), and no longer than ${MAX_DIAGRAM_CHARS} characters each.`;

function buildUserPrompt(input: {
  classSlug: string;
  subjectSlug: string;
  unitId: string;
  chapterTitle: string;
  topics: string[];
  today: string;
  variation: string;
  web: string;
  previousPrompts: string[];
}): string {
  return `Write today's chapter Post set.

Class: ${input.classSlug}
Subject: ${input.subjectSlug}
Chapter: ${input.chapterTitle} (${input.unitId})
Nepal date: ${input.today}
Variation token (guarantees a fresh paper): ${input.variation}

CHAPTER TOPICS (authoritative scope):
${input.topics.length > 0 ? input.topics.map((topic, index) => `${index + 1}. ${topic}`).join("\n") : "Use the full official NEB scope of this chapter."}

LIVE SEARCH CONTEXT (web, may be incomplete; verify every claim against the syllabus):
${input.web || "No web context was available. Use the NEB curriculum and your own verified knowledge."}

AVOID REPEATING THESE ALREADY-SAVED QUESTIONS:
${input.previousPrompts.length > 0 ? input.previousPrompts.map((prompt, index) => `${index + 1}. ${prompt}`).join("\n") : "No saved set for this chapter yet."}

${CEE_SUBJECTS.has(input.subjectSlug.toLowerCase())
    ? `CEE GROUNDING (this subject is on the CEE entrance):
${CEE_REFERENCE}
- Where the chapter overlaps CEE, include the CEE-level fact, formula or numerical in the answer (mark it "(CEE)"), with the standard CEE-style distractor trap in the explanation.
- Cover the chapter's CEE-high-yield points, not only the board ones.`
    : ""}

Return ONLY the JSON object described in the system prompt. Verify before answering that the marks add up to exactly ${CHAPTER_POST_TOTAL_MARKS} and that the set carries at least ${MIN_SET_DIAGRAMS} diagrams.`;
}

interface RawQuestion {
  format?: string;
  prompt?: unknown;
  options?: unknown;
  correctIndex?: unknown;
  explanation?: unknown;
  modelAnswer?: unknown;
  marks?: unknown;
  diagrams?: unknown;
}

function normalizeDiagrams(raw: unknown): ChapterPostDiagram[] {
  if (!Array.isArray(raw)) return [];
  const diagrams: ChapterPostDiagram[] = [];
  for (const item of raw) {
    const d = (item ?? {}) as { svg?: unknown; caption?: unknown };
    if (typeof d.svg !== "string") continue;
    const svg = d.svg.trim();
    if (svg.length > MAX_DIAGRAM_CHARS || !isSafeSvg(svg)) continue;
    const caption =
      typeof d.caption === "string" ? d.caption.trim().slice(0, MAX_DIAGRAM_CAPTION) : "";
    diagrams.push({ svg, caption });
    if (diagrams.length >= 4) break;
  }
  return diagrams;
}

function normalizeQuestions(raw: unknown): { questions: ChapterPostQuestion[]; problems: string[] } {
  const problems: string[] = [];
  const list = Array.isArray(raw) ? raw : [];
  const questions: ChapterPostQuestion[] = [];

  list.forEach((item, index) => {
    const q = (item ?? {}) as RawQuestion;
    const label = `Q${index + 1}`;
    const problemsBefore = problems.length;
    const prompt = typeof q.prompt === "string" ? q.prompt.trim() : "";
    const marks = Number(q.marks);
    if (!prompt) {
      problems.push(`${label}: missing prompt`);
      return;
    }
    if (!Number.isInteger(marks) || marks < 1 || marks > 20) {
      problems.push(`${label}: marks must be a whole number from 1 to 20`);
      return;
    }

    if (q.format === "mcq") {
      const options = Array.isArray(q.options)
        ? q.options.map((option) => String(option).trim()).filter(Boolean).slice(0, 4)
        : [];
      const correctIndex = Number(q.correctIndex);
      if (options.length !== 4) problems.push(`${label}: MCQ needs exactly four options`);
      if (!Number.isInteger(correctIndex) || correctIndex < 0 || correctIndex >= options.length) {
        problems.push(`${label}: MCQ correctIndex is out of range`);
      }
      if (problems.length > problemsBefore) return;
      questions.push({
        id: `q${index + 1}-${randomUUID().slice(0, 8)}`,
        format: "mcq",
        prompt,
        marks,
        options,
        correctAnswer: String.fromCharCode(97 + correctIndex),
        explanation: typeof q.explanation === "string" ? q.explanation.trim() : "",
        modelAnswer: "",
        diagrams: normalizeDiagrams(q.diagrams),
      });
      return;
    }

    if (q.format === "short-answer" || q.format === "long-answer") {
      const modelAnswer = typeof q.modelAnswer === "string" ? q.modelAnswer.trim() : "";
      if (!modelAnswer) {
        problems.push(`${label}: ${q.format} needs a modelAnswer`);
        return;
      }
      questions.push({
        id: `q${index + 1}-${randomUUID().slice(0, 8)}`,
        format: q.format,
        prompt,
        marks,
        options: [],
        correctAnswer: "",
        explanation: "",
        modelAnswer,
        diagrams: normalizeDiagrams(q.diagrams),
      });
      return;
    }

    problems.push(`${label}: format must be mcq, short-answer or long-answer`);
  });

  return { questions, problems };
}

/**
 * Force the set to exactly 75 marks when it is close (a whole-set rewrite for
 * a 5-mark slip wasted a full generation). Shortfall: the last long answer
 * absorbs it, or a high-mark question is split so no single item exceeds the
 * NEB long-answer cap. Excess: extra marks come off the highest-mark items.
 * The questions themselves are untouched.
 */
const MAX_QUESTION_MARKS = 20;

export function repairMarks(questions: ChapterPostQuestion[]): void {
  if (questions.length === 0) return;

  // A question worth more than the cap is split into equal-mark parts (the
  // model sometimes writes one 60-mark essay); the prompt is kept so the
  // solver still knows what each part asks.
  for (let index = questions.length - 1; index >= 0; index -= 1) {
    const question = questions[index];
    if (question.marks <= MAX_QUESTION_MARKS) continue;
    const parts = Math.ceil(question.marks / MAX_QUESTION_MARKS);
    const base = Math.floor(question.marks / parts);
    const remainder = question.marks - base * parts;
    const pieces: ChapterPostQuestion[] = Array.from({ length: parts }, (_, part) => ({
      ...question,
      id: `${question.id}-${part + 1}`,
      prompt: parts > 1 ? `${question.prompt} (Part ${part + 1} of ${parts})` : question.prompt,
      marks: base + (part < remainder ? 1 : 0),
    }));
    questions.splice(index, 1, ...pieces);
  }

  let total = questions.reduce((sum, question) => sum + question.marks, 0);

  while (total < CHAPTER_POST_TOTAL_MARKS) {
    const shortfall = CHAPTER_POST_TOTAL_MARKS - total;
    const target = [...questions].reverse().find((question) => question.marks < MAX_QUESTION_MARKS);
    if (!target) break;
    const raise = Math.min(shortfall, MAX_QUESTION_MARKS - target.marks);
    target.marks += raise;
    total += raise;
  }

  while (total > CHAPTER_POST_TOTAL_MARKS) {
    const excess = total - CHAPTER_POST_TOTAL_MARKS;
    const target = [...questions].sort((a, b) => b.marks - a.marks)[0];
    const drop = Math.min(excess, target.marks - 1);
    if (drop <= 0) break;
    target.marks -= drop;
    total -= drop;
  }
}

/**
 * Adjust ONLY the Extra Practice part after `shapeNebPart` so its marks sum
 * to exactly CHAPTER_POST_EXTRA_MARKS (25, giving total 100), or drop it to
 * `[]` (giving an exact 75-mark NEB paper) when the per-question cap prevents
 * reaching 25. Never leaves the paper at 95 marks.
 */
export function repairExtraMarks(extra: ChapterPostQuestion[]): ChapterPostQuestion[] {
  if (extra.length === 0) return [];
  const items: ChapterPostQuestion[] = extra.map((q) => ({
    ...q,
    marks: Math.min(Math.max(Math.round(Number(q.marks) || 1), 1), MAX_QUESTION_MARKS),
  }));

  if (items.length > CHAPTER_POST_EXTRA_MARKS) {
    return items.slice(0, CHAPTER_POST_EXTRA_MARKS).map((q) => ({ ...q, marks: 1 }));
  }

  let total = items.reduce((sum, q) => sum + q.marks, 0);

  if (total < CHAPTER_POST_EXTRA_MARKS) {
    const capacity = items.length * MAX_QUESTION_MARKS;
    if (capacity < CHAPTER_POST_EXTRA_MARKS) {
      return [];
    }
    const order = [
      ...items.filter((q) => q.format !== "mcq"),
      ...items.filter((q) => q.format === "mcq"),
    ];
    let guard = 0;
    while (total < CHAPTER_POST_EXTRA_MARKS && guard < 200) {
      guard += 1;
      const target = order.find((q) => q.marks < MAX_QUESTION_MARKS);
      if (!target) break;
      const raise = Math.min(CHAPTER_POST_EXTRA_MARKS - total, MAX_QUESTION_MARKS - target.marks);
      target.marks += raise;
      total += raise;
    }
  } else if (total > CHAPTER_POST_EXTRA_MARKS) {
    let guard = 0;
    while (total > CHAPTER_POST_EXTRA_MARKS && guard < 200) {
      guard += 1;
      const target = [...items].sort((a, b) => b.marks - a.marks)[0];
      if (!target || target.marks <= 1) break;
      const drop = Math.min(total - CHAPTER_POST_EXTRA_MARKS, target.marks - 1);
      target.marks -= drop;
      total -= drop;
    }
  }

  return total === CHAPTER_POST_EXTRA_MARKS ? items : [];
}

function validatePaper(questions: ChapterPostQuestion[], subjectSlug: string): string[] {
  const problems: string[] = [];
  const total = questions.reduce((sum, question) => sum + question.marks, 0);
  if (total !== CHAPTER_POST_TOTAL_MARKS && total !== CHAPTER_POST_NEB_MARKS) {
    problems.push(`marks add up to ${total}, not ${CHAPTER_POST_NEB_MARKS} or ${CHAPTER_POST_TOTAL_MARKS}`);
  }
  for (const format of ["mcq", "short-answer", "long-answer"] as const) {
    if (!questions.some((question) => question.format === format)) {
      problems.push(`missing ${format} questions`);
    }
  }
  if (!isNonDiagramSubject(subjectSlug)) {
    const diagrams = questions.reduce((sum, question) => sum + question.diagrams.length, 0);
    if (diagrams < MIN_SAVABLE_SET_DIAGRAMS) {
      problems.push(`only ${diagrams} diagrams; at least ${MIN_SAVABLE_SET_DIAGRAMS} are required`);
    }
  }
  return problems;
}

/**
 * Parse a JSON object from a model reply, repairing a truncated one instead
 * of discarding it: a cut-off reply usually ends mid-array, so the parse is
 * retried after dropping the last incomplete entry and closing the brackets.
 * Returns null only when no object can be recovered.
 */
export function parseJsonLeniently(text: string): unknown | null {
  const start = text.indexOf("{");
  if (start === -1) return null;
  const body = text.slice(start);

  // Attempt 1: the complete object as written.
  const complete = extractJsonObject(body);
  if (complete) {
    try {
      return JSON.parse(complete);
    } catch {
      // Fall through to the repair below.
    }
  }

  // Attempt 2: keep only the array entries that are fully closed. The end of
  // the last complete entry is the last position where the stack is back to
  // "inside the questions array", so a half-written entry is dropped while
  // every complete one before it is kept.
  const stack: string[] = [];
  let inString = false;
  let escaped = false;
  let lastCompleteEntryEnd = -1;
  let closersAtCut: string[] = [];
  for (let i = 0; i < body.length; i += 1) {
    const ch = body[i];
    if (inString) {
      if (escaped) escaped = false;
      else if (ch === "\\") escaped = true;
      else if (ch === '"') inString = false;
      continue;
    }
    if (ch === '"') inString = true;
    else if (ch === "{" || ch === "[") stack.push(ch === "{" ? "}" : "]");
    else if (ch === "}" || ch === "]") {
      stack.pop();
      // Just closed an entry object directly inside an array: everything
      // open at this point is a container the repair must close.
      if (ch === "}" && stack[stack.length - 1] === "]") {
        lastCompleteEntryEnd = i;
        closersAtCut = [...stack];
      }
    }
  }
  if (lastCompleteEntryEnd <= 0) return null;
  try {
    return JSON.parse(body.slice(0, lastCompleteEntryEnd + 1) + closersAtCut.reverse().join(""));
  } catch {
    return null;
  }
}

async function askVeer(
  messages: AIChatMessage[],
): Promise<{ questions: ChapterPostQuestion[]; problems: string[] }> {
  const aiService = getService();
  const raw = await aiService.chat(getWorkLaneProvider("quiz-generate"), messages);
  const parsed = parseJsonLeniently(raw) as { questions?: unknown } | null;
  if (!parsed) return { questions: [], problems: ["the reply contained no recoverable JSON"] };
  const normalized = normalizeQuestions(parsed.questions);
  repairMarks(normalized.questions);
  return normalized;
}

const DIAGRAM_LIBRARY_PROMPT = `You are drawing the missing diagrams for an NEB model question set. For EACH requested item draw ONE accurate, detailed, labelled static SVG diagram that truly explains it.

Respond with ONLY valid JSON:
{ "diagrams": [ { "index": 1, "caption": "short caption", "svg": "<svg viewBox=\\"0 0 640 400\\">…</svg>" } ] }

RULES:
- Use only shape and text primitives (svg, g, title, desc, path, rect, circle, ellipse, line, polyline, polygon, text, tspan) with plain attributes.
- No script, style, defs, gradients, markers, clip paths, masks, images, <use> or external references.
- Label every important part with <text>; make the geometry clean and the drawing recognisable.
- One <svg> per item, at most ${MAX_DIAGRAM_CHARS} characters.`;

/**
 * Ask Verner for ONLY the question groups a set is missing (e.g. it wrote MCQs
 * but no short or long answers) and append them, instead of discarding a
 * partly-valid set and paying for a whole regeneration. Existing questions
 * are kept and passed in so the fill complements rather than repeats them.
 */
async function fillMissingGroups(
  questions: ChapterPostQuestion[],
  input: PostInput,
): Promise<void> {
  for (const group of NEB_PAPER_STRUCTURE) {
    const currentCount = questions.filter((question) => question.format === group.format).length;
    const deficit = group.count - currentCount;
    if (deficit <= 0) continue;

    const itemSchema =
      group.format === "mcq"
        ? `{ "format": "mcq", "prompt": "…", "options": ["option a", "option b", "option c", "option d"], "correctIndex": 0, "explanation": "why the correct option is right", "marks": ${group.marks} }`
        : `{ "format": "${group.format}", "prompt": "…", "modelAnswer": "complete answer with working and units", "marks": ${group.marks}, "diagrams": [ { "caption": "…", "svg": "<svg viewBox=\\"0 0 640 400\\">…</svg>" } ] }`;

    const prompt = `You are Verner, the NEB (+2) exam-setter. The chapter set below needs ${deficit} more ${group.format} question(s) (${group.marks} mark${group.marks === 1 ? "" : "s"} each) to complete Group ${group.group}. Write EXACTLY ${deficit} ${group.format} question(s) for THIS chapter only, each with a complete answer.

Respond with ONLY valid JSON, no markdown fences:
{ "questions": [ ${itemSchema} ] }

Chapter: ${input.chapterTitle} (${input.unitId}) · ${input.subjectSlug}
Topics: ${input.topics.slice(0, 30).join("; ") || "the full official NEB scope of this chapter"}
Already in the set (do not repeat): ${questions.map((question) => question.prompt.slice(0, 80)).join(" | ") || "none"}
${group.format === "mcq" ? "Every MCQ must have exactly 4 options and correctIndex 0-3." : "Diagrams use only shape/text SVG primitives (no script, style, defs or external references)."}`;

    try {
      const raw = await getService().chat(getWorkLaneProvider("quiz-generate"), [
        { role: "system", content: SET_SYSTEM_PROMPT },
        { role: "user", content: prompt },
      ]);
      const parsed = parseJsonLeniently(raw) as { questions?: unknown } | null;
      if (!parsed) continue;
      const filled = normalizeQuestions(parsed.questions);
      const matching = filled.questions
        .filter((question) => question.format === group.format)
        .slice(0, deficit)
        .map((question) => ({ ...question, marks: group.marks }));
      questions.push(...matching);
    } catch (err) {
      logger.warn("[chapter-post] group fill skipped", {
        format: group.format,
        deficit,
        error: err instanceof Error ? err.message : String(err),
      });
    }
  }
}

/**
 * Top up diagrams so a set reaches the set-wide minimum AND, for Biology,
 * every written answer reaches its own 2-diagram requirement. Requested per
 * question, so one request covers all the deficits; only safe, allowlisted
 * SVGs are kept.
 */
async function fillDiagramGap(
  questions: ChapterPostQuestion[],
  subjectSlug: string,
  chapterTitle: string,
): Promise<void> {
  if (isNonDiagramSubject(subjectSlug)) return;

  const isBiology = subjectSlug.toLowerCase().includes("biology");
  const wantedFor = (question: ChapterPostQuestion) =>
    isBiology && question.format !== "mcq"
      ? Math.max(0, MIN_BIOLOGY_WRITTEN_DIAGRAMS - question.diagrams.length)
      : 0;

  const countDiagrams = () =>
    questions.reduce((sum, question) => sum + question.diagrams.length, 0);
  let setWideMissing = MIN_SET_DIAGRAMS - countDiagrams();

  const requests: string[] = [];
  const requestedIndices = new Set<number>();
  questions.forEach((question, index) => {
    const wanted = wantedFor(question);
    if (wanted > 0) {
      requestedIndices.add(index);
      requests.push(`${index + 1}. [${question.format}] needs ${wanted} more diagram(s): ${question.prompt.slice(0, 180)}`);
    }
  });
  if (setWideMissing > 0 && requests.length === 0) {
    // Distribute missing diagrams across multiple questions (up to 2 each),
    // preferring written answers first, so the set can genuinely reach 5+.
    const candidates = questions
      .map((question, index) => ({ question, index }))
      .filter(({ question }) => question.diagrams.length < MIN_BIOLOGY_WRITTEN_DIAGRAMS)
      .sort((a, b) => {
        const rank = (f: ChapterPostQuestion["format"]) => (f === "long-answer" ? 0 : f === "short-answer" ? 1 : 2);
        return rank(a.question.format) - rank(b.question.format);
      });
    const maxCandidates = Math.min(candidates.length, Math.ceil(setWideMissing / 2) + 2);
    let remaining = setWideMissing;
    for (let i = 0; i < maxCandidates && remaining > 0; i += 1) {
      const { question, index } = candidates[i];
      if (requestedIndices.has(index)) continue;
      const room = Math.max(1, MIN_BIOLOGY_WRITTEN_DIAGRAMS - question.diagrams.length);
      const ask = Math.min(remaining, room);
      requestedIndices.add(index);
      requests.push(`${index + 1}. [${question.format}] add ${ask} diagram(s): ${question.prompt.slice(0, 180)}`);
      remaining -= ask;
    }
  }
  if (requests.length === 0) return;

  const aiService = getService();
  const request = `${DIAGRAM_LIBRARY_PROMPT}\n\nSubject: ${subjectSlug}\nChapter: ${chapterTitle}\nDraw the missing diagram(s) for each item below (use its number as "index"; you may return several entries for one index):\n${requests.join("\n")}`;

  try {
    const raw = await aiService.chat(getWorkLaneProvider("quiz-generate"), [
      { role: "system", content: DIAGRAM_LIBRARY_PROMPT },
      { role: "user", content: request },
    ]);
    const parsed = parseJsonLeniently(raw) as { diagrams?: unknown } | null;
    if (!parsed || !Array.isArray(parsed.diagrams)) return;
    for (const item of parsed.diagrams) {
      const entry = (item ?? {}) as { index?: unknown; svg?: unknown; caption?: unknown };
      const target = questions[Number(entry.index) - 1];
      if (!target || typeof entry.svg !== "string") continue;
      // Respect each question's own need so the extras never pile onto one.
      if (target.diagrams.length >= Math.max(MIN_BIOLOGY_WRITTEN_DIAGRAMS, wantedFor(target))) continue;
      const svg = entry.svg.trim();
      if (svg.length > MAX_DIAGRAM_CHARS || !isSafeSvg(svg)) continue;
      target.diagrams.push({
        svg,
        caption: typeof entry.caption === "string" ? entry.caption.trim().slice(0, MAX_DIAGRAM_CAPTION) : "",
      });
      if (target.diagrams.length === 1) setWideMissing -= 1;
    }
  } catch (err) {
    logger.warn("[chapter-post] diagram top-up skipped", {
      error: err instanceof Error ? err.message : String(err),
    });
  }
}

interface PostInput {
  classSlug: string;
  subjectSlug: string;
  unitId: string;
  chapterTitle: string;
  topics: string[];
}

/**
 * One paper, start to finish: web context → Verner → validate → top up
 * diagrams → save. Shared by the owner button and the nightly cron so both
 * produce exactly the same kind of set.
 */
async function generateChapterPaper(
  input: PostInput,
): Promise<{ paper?: ChapterExamPaper; error?: string; status: number; saved: boolean }> {
  const { classSlug, subjectSlug, unitId } = input;
  const key = chapterPostKey(classSlug, subjectSlug, unitId);
  const title = input.chapterTitle.trim().slice(0, MAX_CHAPTER_TITLE) || unitId;
  const existing = await readChapterPost(key);
  const aiService = getService();

  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kathmandu",
    dateStyle: "full",
  }).format(new Date());
  const classDigits = classSlug.match(/class-(\d+)/)?.[1] ?? "";

  let web = "";
  try {
    const search = await aiService.search(
      getWorkLaneProvider("search"),
      `${subjectSlug} ${title} NEB${classDigits ? ` class ${classDigits}` : ""} past year questions`,
    );
    web = searchContext(search.results);
  } catch {
    web = "";
  }

  const messages: AIChatMessage[] = [
    { role: "system", content: SET_SYSTEM_PROMPT },
    {
      role: "user",
      content: buildUserPrompt({
        classSlug,
        subjectSlug,
        unitId,
        chapterTitle: title,
        topics: input.topics,
        today,
        variation: randomUUID(),
        web,
        // The chapter's saved set plus recently sent questions everywhere,
        // so the same question is never asked again after an interval.
        previousPrompts: [
          ...(existing?.questions.map((question) => question.prompt) ?? []),
          ...(await readUsedQuestions()),
        ],
      }),
    },
  ];

  let result = await askVeer(messages);
  // An invalid paper gets one corrective round; a valid paper short of
  // diagrams is topped up instead of being thrown away.
  if (result.problems.length > 0) {
    messages.push(
      { role: "assistant", content: JSON.stringify({ questions: result.questions }) },
      {
        role: "user",
        content: `Your set has these problems: ${result.problems.join("; ")}. Rewrite the COMPLETE set and return only the corrected JSON object. Every question must stay inside this chapter, every diagram must be a safe static SVG, and the marks must add up to exactly ${CHAPTER_POST_TOTAL_MARKS}.`,
      },
    );
    result = await askVeer(messages);
  }

  // Missing groups are filled in place rather than discarding the set.
  await fillMissingGroups(result.questions, input);
  if (
    result.questions.length > 0 &&
    result.problems.length === 1 &&
    result.problems[0] === "the reply contained no recoverable JSON"
  ) {
    result.problems = [];
  }
  repairMarks(result.questions);

  // Board part missing a group (e.g. no long answers at all) → ask for ONLY
  // the NEB part in the exact structure instead of failing the chapter.
  if (validateNebStructure(result.questions).length > 0) {
    const structureLines = NEB_PAPER_STRUCTURE.map(
      (group) => `Group ${group.group}: ${group.count} × ${group.format} at ${group.marks} mark${group.marks === 1 ? "" : "s"}`,
    ).join("; ");
    const raw = await askAgent(
      getWorkLaneProvider("quiz-generate") || "nvidia",
      `You are Verner, the NEB exam-setter. Write ONLY the ${CHAPTER_POST_NEB_MARKS}-mark NEB board part for ONE chapter, in exactly this structure: ${structureLines}. Total = ${CHAPTER_POST_NEB_MARKS} marks.

Return ONLY JSON: { "questions": [ { "format": "mcq"|"short-answer"|"long-answer", "prompt": "…", "options": ["a","b","c","d"] (mcq only), "correctIndex": 0 (mcq only), "explanation": "…" (mcq only), "modelAnswer": "…" (written only), "marks": n } ] }`,
      `Chapter: ${title} (${unitId}) · ${subjectSlug}
Topics: ${input.topics.slice(0, 30).join("; ") || "official NEB scope"}
Already used (never repeat): ${(existing?.questions ?? []).map((question) => question.prompt.slice(0, 80)).join(" | ") || "none"}`,
    );
    const parsed = parseJsonLeniently(raw) as { questions?: unknown } | null;
    if (parsed) {
      try {
        const neb = normalizeQuestions(parsed.questions).questions;
        if (neb.length > 0) {
          // Replace the NEB part, keep the extra-practice questions.
          let running = 0;
          const keep: ChapterPostQuestion[] = [];
          for (const question of result.questions) {
            if (running >= CHAPTER_POST_NEB_MARKS) keep.push(question);
            running += question.marks;
          }
          result.questions = [...neb, ...keep];
          result.problems = [];
          repairMarks(result.questions);
        }
      } catch {
        // A malformed repair keeps the original set; the hard check below decides.
      }
    }
  }

  // Last, deterministic: the board part is rebuilt to exactly
  // 11×1 + 8×5 + 3×8 = 75 and the Extra Practice part is repaired to exactly
  // 25 (total 100) or dropped cleanly (total 75). Runs after the repair so a
  // drifting rewrite cannot undo it.
  {
    const shaped = shapeNebPart(result.questions);
    const repairedExtra = repairExtraMarks(shaped.extra);
    result.questions = [...shaped.neb, ...repairedExtra];
  }

  // The NEB part must match the board's group structure (hard check), on
  // top of the generic paper checks.
  const structuralProblems = [
    ...validatePaper(result.questions, subjectSlug).filter(
      (problem) => !problem.startsWith("only ") && !problem.includes("Biology written answers need"),
    ),
    ...validateNebStructure(result.questions),
  ];
  if (result.problems.length > 0 || structuralProblems.length > 0) {
    const problems = [...result.problems, ...structuralProblems];
    return {
      status: 502,
      saved: false,
      error: `Verner could not produce a valid 75-mark set: ${problems.join("; ")}`,
    };
  }

  await fillDiagramGap(result.questions, subjectSlug, title);

  const diagramProblems = validatePaper(result.questions, subjectSlug).filter(
    (problem) => problem.startsWith("only ") || problem.includes("Biology written answers need"),
  );
  if (diagramProblems.length > 0) {
    return {
      status: 502,
      saved: false,
      error: `Verner's set is short of diagrams: ${diagramProblems.join("; ")}`,
    };
  }

  const paper: ChapterExamPaper = {
    setId: randomUUID(),
    classSlug,
    subjectSlug,
    unitId,
    subjectName: subjectSlug,
    chapterTitle: title,
    generatedAt: new Date().toISOString(),
    totalMarks: result.questions.reduce((sum, question) => sum + question.marks, 0),
    questions: result.questions,
  };

  // The template layout is written once per day and stored with the paper;
  // each new set refills the same boxes with non-repeated content (agents).
  try {
    await attachTemplate(paper, input, existing);
  } catch (err) {
    logger.warn("[chapter-post] template skipped", {
      error: err instanceof Error ? err.message : String(err),
    });
  }

  const saved = await writeChapterPost(key, paper);
  if (!saved) {
    return { paper, status: 200, saved: false, error: "Cloud storage is not configured, so the set could not be saved." };
  }
  // Keep the reserved index honest: this chapter's slot now holds today's set,
  // and its questions join the no-repeat ledger.
  await markChapterSaved(key, paper.generatedAt.slice(0, 10)).catch(() => undefined);
  await appendUsedQuestions(paper.questions.map((question) => question.prompt)).catch(() => undefined);
  return { paper, status: 201, saved: true };
}

/** Per-agent ceiling: a free endpoint must never stall the whole chapter. */
const AGENT_TIMEOUT_MS = Number(process.env.CHAPTER_POST_AGENT_TIMEOUT_MS) || 80_000;

/** One agent call with provider failover and a hard ceiling; "" means skipped. */
async function askAgent(
  providers: string | readonly string[],
  system: string,
  user: string,
): Promise<string> {
  const list = typeof providers === "string" ? [providers] : providers;
  for (const provider of list) {
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      const reply = await Promise.race([
        getService().chat(provider, [
          { role: "system", content: system },
          { role: "user", content: user },
        ] satisfies AIChatMessage[]),
        new Promise<string>((resolve) => {
          timer = setTimeout(() => resolve(""), AGENT_TIMEOUT_MS);
        }),
      ]);
      const trimmed = reply.trim();
      if (trimmed) return trimmed;
    } catch (err) {
      logger.warn("[chapter-post] agent skipped", {
        provider,
        error: err instanceof Error ? err.message : String(err),
      });
    } finally {
      if (timer) clearTimeout(timer);
    }
  }
  return "";
}

const TEMPLATE_AGENT_PROMPT = `You design today's NEB "Post" template for one chapter of one subject. The layout is fixed (one question box, one answer box, one diagram box per question, plus a side box and corrections); you write today's framing.

Return ONLY JSON:
{ "mcqTitle": "…", "shortTitle": "…", "longTitle": "…", "corrections": ["what to write / when / think like this / act like this — 4-8 short student suggestions"] }

Rules: titles are short NEB section names; corrections are concrete exam guidance for THIS chapter (no generic filler, no repetition from earlier days).`;

const FILL_AGENT_PROMPT = (kind: "MCQ" | "short" | "long") => `You fill the ${kind} section of an NEB Post template. For every item write the side-box guidance and sharpen the answer.

Return ONLY JSON: { "items": [ { "id": "…", "hint": "shortcut / trick / key formula / what to remember (2-3 short lines)", "answer": "the full answer, NEB/CEE-grade, with every step" } ] }

Rules:
- Keep the same ids, in the same order, one entry per item.
- Base everything on NEB and CEE reality (board style, standard marks, real shortcuts).
- Never repeat a fact, idea or example used by another item; use $...$ LaTeX and \\ce{...} for chemistry.
- The answer must be complete and self-contained (definition, working, units, final result where relevant).`;

const VERIFY_AGENT_PROMPT = `You are the verifier that runs AFTER every section of an NEB Post template is filled. Reviews the whole filled template and upgrades it toward NEB, CEE and reality.

Return ONLY JSON:
{ "corrections": ["…"], "overrides": [ { "id": "…", "hint": "…", "answer": "…" } ] }

Rules:
- Change anything repeated (same fact, example or figure twice), wrong, or below NEB standard.
- Overrides replace only the fields you include for that id; omit ids that are already correct.
- corrections are the final student-facing notes (keep them short).`;

/**
 * Attach the filled template to a paper:
 *   1. template agent writes today's layout framing + corrections (stored),
 *   2. three fill agents (MCQ, short, long) run in parallel,
 *   3. the verifier runs only after all three filled sections complete.
 * Every stage is bounded and optional: a failure keeps the previous text.
 */
async function attachTemplate(
  paper: ChapterExamPaper,
  input: PostInput,
  previous: ChapterExamPaper | null,
): Promise<void> {
  const day = new Date().toISOString().slice(0, 10);
  const sections = (["mcq", "short", "long"] as const).map((kind) => {
    const format = kind === "mcq" ? "mcq" : kind === "short" ? "short-answer" : "long-answer";
    const items = paper.questions
      .filter((question) => question.format === format)
      .map((question) => ({
        id: question.id,
        question: question.prompt,
        answer: question.format === "mcq" ? question.explanation : question.modelAnswer,
        options: question.options,
        correctAnswer: question.correctAnswer,
        explanation: question.explanation,
        hint: "",
        diagrams: question.diagrams,
      }));
    return { id: kind, title: "", items };
  });

  const avoided = (previous?.questions ?? []).map((question) => question.prompt).join(" | ").slice(0, 1500);
  const chapterLine = `Chapter: ${paper.chapterTitle} (${input.unitId}) · Subject: ${input.subjectSlug} · Class: ${input.classSlug}\nTopics: ${input.topics.slice(0, 20).join("; ") || "official NEB scope"}\nAlready used in earlier sets (never repeat): ${avoided || "none"}`;

  // 1. Template agent (GLM 4.7 Flash free primary, NVIDIA free failover).
  const templateRaw = await askAgent(["zai", "nvidia", "nvidia-2"], TEMPLATE_AGENT_PROMPT, chapterLine);
  let corrections: string[] = [];
  const templateJson = extractJsonObject(templateRaw);
  if (templateJson) {
    try {
      const parsed = JSON.parse(templateJson) as {
        mcqTitle?: unknown; shortTitle?: unknown; longTitle?: unknown; corrections?: unknown;
      };
      const titles: Record<string, unknown> = { mcq: parsed.mcqTitle, short: parsed.shortTitle, long: parsed.longTitle };
      for (const section of sections) {
        if (typeof titles[section.id] === "string" && (titles[section.id] as string).trim()) {
          section.title = (titles[section.id] as string).trim().slice(0, 80);
        }
      }
      corrections = Array.isArray(parsed.corrections)
        ? parsed.corrections.filter((c): c is string => typeof c === "string" && c.trim().length > 0).slice(0, 8)
        : [];
    } catch {
      // Keep the defaults.
    }
  }
  sections.forEach((section, index) => {
    section.title ||= index === 0 ? "Group A · MCQs" : index === 1 ? "Group B · Short Answer Questions" : "Group C · Long Answer Questions";
  });

  // 2. Fill agents, one per section, in parallel across GLM 4.7 Flash free +
  // NVIDIA free with failover. Items an agent skips are retried (up to 3 attempts).
  const profiles: ReadonlyArray<readonly string[]> = [
    ["zai", "nvidia"],
    ["nvidia", "zai"],
    ["nvidia-2", "zai", "nvidia"],
  ];
  const applyFill = (raw: string, index: number): void => {
    const json = extractJsonObject(raw);
    if (!json) return;
    try {
      const parsed = JSON.parse(json) as { items?: Array<{ id?: unknown; hint?: unknown; answer?: unknown }> };
      for (const entry of parsed.items ?? []) {
        const target = sections[index].items.find((item) => item.id === entry.id);
        if (!target) continue;
        if (typeof entry.hint === "string" && entry.hint.trim()) target.hint = entry.hint.trim().slice(0, 600);
        if (typeof entry.answer === "string" && entry.answer.trim().length > target.answer.length / 2) {
          target.answer = entry.answer.trim().slice(0, 6000);
        }
      }
    } catch {
      // A malformed fill keeps the paper's own answers.
    }
  };
  const fillSection = async (index: number): Promise<void> => {
    const section = sections[index];
    if (section.items.length === 0) return;
    const kind = (["MCQ", "short", "long"] as const)[index];
    for (let attempt = 0; attempt < 3; attempt += 1) {
      const pending = section.items.filter((item) => !item.hint);
      if (pending.length === 0) return;
      const items = pending
        .map(
          (item, itemIndex) =>
            `${itemIndex + 1}. id=${item.id} | ${item.question}${item.options.length ? ` | options: ${item.options.join(" / ")}` : ""} | current answer: ${item.answer.slice(0, 300)}`,
        )
        .join("\n");
      const raw = await askAgent(profiles[index], FILL_AGENT_PROMPT(kind), `${chapterLine}\n\n${section.title} items (every one needs a hint):\n${items}`);
      applyFill(raw, index);
    }
  };
  await Promise.all(sections.map((_, index) => fillSection(index)));

  // 3. Verifier, only after all fill agents completed.
  const verifyInput = sections
    .map((section) =>
      `${section.title}:\n${section.items
        .map((item) => `id=${item.id} | Q: ${item.question.slice(0, 200)}\n  hint: ${item.hint.slice(0, 200)}\n  answer: ${item.answer.slice(0, 400)}`)
        .join("\n")}`,
    )
    .join("\n\n");
  const verifyRaw = await askAgent(["nvidia", "zai", "nvidia-2"], VERIFY_AGENT_PROMPT, `${chapterLine}\n\n${verifyInput}`);
  const verifyJson = extractJsonObject(verifyRaw);
  if (verifyJson) {
    try {
      const parsed = JSON.parse(verifyJson) as {
        corrections?: unknown;
        overrides?: Array<{ id?: unknown; hint?: unknown; answer?: unknown }>;
      };
      if (Array.isArray(parsed.corrections)) {
        const extra = parsed.corrections.filter((c): c is string => typeof c === "string" && c.trim().length > 0);
        corrections = [...new Set([...corrections, ...extra])].slice(0, 10);
      }
      for (const override of parsed.overrides ?? []) {
        for (const section of sections) {
          const target = section.items.find((item) => item.id === override.id);
          if (!target) continue;
          if (typeof override.hint === "string" && override.hint.trim()) target.hint = override.hint.trim().slice(0, 600);
          if (typeof override.answer === "string" && override.answer.trim()) target.answer = override.answer.trim().slice(0, 6000);
        }
      }
    } catch {
      // Verification is an upgrade; a malformed report changes nothing.
    }
  }

  paper.template = {
    day,
    filledAt: new Date().toISOString(),
    templateId: randomUUID(),
    sections,
    corrections,
  };
}

/**
 * Fallback catalogue loader walking `content/notes/concepts/<class>/<subject>/<chapter>`
 * when Supabase catalog rows are empty or unreachable.
 */
async function loadCatalogueFromContentTree(): Promise<PostInput[]> {
  const root = resolveDataPath("notes/concepts");
  const list: PostInput[] = [];
  let classDirs: string[] = [];
  try {
    classDirs = (await readdir(root, { withFileTypes: true }))
      .filter((entry) => entry.isDirectory() && /^class-\d+/.test(entry.name))
      .map((entry) => entry.name)
      .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  } catch {
    return [];
  }

  for (const classDir of classDirs) {
    const classPath = path.join(root, classDir);
    let subjectDirs: string[] = [];
    try {
      subjectDirs = (await readdir(classPath, { withFileTypes: true }))
        .filter((entry) => entry.isDirectory())
        .map((entry) => entry.name)
        .sort();
    } catch {
      continue;
    }

    for (const subjectSlug of subjectDirs) {
      const subjectPath = path.join(classPath, subjectSlug);
      let chapterDirs: string[] = [];
      try {
        chapterDirs = (await readdir(subjectPath, { withFileTypes: true }))
          .filter((entry) => entry.isDirectory())
          .map((entry) => entry.name)
          .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
      } catch {
        continue;
      }

      for (const unitId of chapterDirs) {
        const chapterPath = path.join(subjectPath, unitId);
        const topicTitles: string[] = [];
        try {
          const files = (await readdir(chapterPath))
            .filter((name) => name.endsWith(".json"))
            .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
          for (const file of files.slice(0, MAX_TOPICS)) {
            const raw = await readFile(path.join(chapterPath, file), "utf8").catch(() => "");
            if (!raw) continue;
            try {
              const parsed = JSON.parse(raw) as { topicTitle?: unknown; title?: unknown };
              const title =
                typeof parsed.topicTitle === "string" && parsed.topicTitle.trim()
                  ? parsed.topicTitle.trim()
                  : typeof parsed.title === "string" && parsed.title.trim()
                    ? parsed.title.trim()
                    : file.replace(/\.json$/, "");
              topicTitles.push(title);
            } catch {
              // Skip unreadable topic JSON files.
            }
          }
        } catch {
          // Proceed even without topic metadata.
        }
        // Folder names can carry non-ASCII look-alikes (a Cyrillic "о" in
        // class-7 vyakarana-gahirоkaran); the R2 key must stay ASCII-safe.
        const safeUnitId =
          unitId.replace(/[^A-Za-z0-9._-]+/g, "-").replace(/^-+|-+$/g, "") || "chapter";
        list.push({
          classSlug: chapterClassSlug(classDir),
          subjectSlug,
          unitId: safeUnitId,
          chapterTitle: unitId.replace(/-/g, " "),
          topics: cleanTopics(topicTitles),
        });
      }
    }
  }
  return list;
}

/**
 * Loads the active chapter catalogue (DB first, content-tree fallback when DB is
 * empty or unavailable) and orders it into round-robin lesson passes across subjects.
 */
async function loadOrderedRoundCatalogue(): Promise<PostInput[]> {
  let rawCatalogue: PostInput[] = [];
  try {
    const { classes, subjects, chapters, topics } = await listProgressCatalogRows();
    const classOrder = new Map(classes.map((row, idx) => [row.id, idx]));
    const classById = new Map(classes.map((row) => [row.id, row]));
    const subjectOrder = new Map(subjects.map((row, idx) => [row.id, idx]));
    const subjectById = new Map(subjects.map((row) => [row.id, row]));
    const topicsByChapter = new Map<string, string[]>();
    for (const topic of topics) {
      const list = topicsByChapter.get(topic.chapter_id) ?? [];
      list.push(topic.title);
      topicsByChapter.set(topic.chapter_id, list);
    }

    const dbList: Array<PostInput & { _c: number; _s: number; _u: number }> = [];
    chapters.forEach((chapter, chIdx) => {
      const subject = subjectById.get(chapter.subject_id);
      const cls = subject ? classById.get(subject.class_id) : undefined;
      if (!subject || !cls) return;
      dbList.push({
        classSlug: chapterClassSlug(cls.slug),
        subjectSlug: subject.slug,
        unitId: chapter.slug,
        chapterTitle: chapter.title,
        topics: cleanTopics(topicsByChapter.get(chapter.id) ?? []),
        _c: classOrder.get(cls.id) ?? 0,
        _s: subjectOrder.get(subject.id) ?? 0,
        _u: chIdx,
      });
    });

    // Grade 11 leads (owner request): the class number orders classes, then
    // the DB's own subject/chapter order within a class.
    const classNum = (slug: string) => Number(slug.match(/\d+/)?.[0] ?? 99);
    dbList.sort(
      (a, b) =>
        classNum(a.classSlug) - classNum(b.classSlug) || a._s - b._s || a._u - b._u,
    );
    rawCatalogue = dbList.map(({ _c, _s, _u, ...rest }) => rest);
  } catch (err) {
    logger.warn("[chapter-post] DB catalog unavailable, falling back to content tree", {
      error: err instanceof Error ? err.message : String(err),
    });
  }

  // The DB catalogue is incomplete (87 chapters vs 156 in the content tree),
  // so the tree is merged in too: every real chapter gets a turn, and a scope
  // present in both keeps the DB row's title/topics.
  const treeCatalogue = await loadCatalogueFromContentTree();
  const seen = new Set(rawCatalogue.map((entry) => `${entry.classSlug}/${entry.subjectSlug}/${entry.unitId}`));
  for (const entry of treeCatalogue) {
    const scope = `${entry.classSlug}/${entry.subjectSlug}/${entry.unitId}`;
    if (seen.has(scope)) continue;
    seen.add(scope);
    rawCatalogue.push(entry);
  }
  return buildRoundCatalogue(rawCatalogue);
}

router.get("/", requireAuth, requireOwnerEmail, rateLimit, async (req: Request, res: Response) => {
  try {
    const scope = typeof req.query.scope === "string" ? req.query.scope : "";
    const parsed = parseChapterScope(scope);
    if (!parsed) {
      res.status(400).json({ error: "scope must be class/subject/chapter" });
      return;
    }
    const paper = await readChapterPost(
      chapterPostKey(parsed.classSlug, parsed.subjectSlug, parsed.unitId),
    );
    res.json({ paper });
  } catch (err) {
    serverError(res, err);
  }
});

router.get("/status", requireAuth, requireOwnerEmail, rateLimit, async (_req: Request, res: Response) => {
  try {
    const status = await readRoundState();
    res.json({ status });
  } catch (err) {
    serverError(res, err);
  }
});

router.post("/generate", requireAuth, requireOwnerEmail, rateLimit, async (req: Request, res: Response) => {
  try {
    const { classSlug, subjectSlug, unitId, chapterTitle, topics } = req.body as {
      classSlug?: string;
      subjectSlug?: string;
      unitId?: string;
      chapterTitle?: string;
      topics?: unknown;
    };
    if (!classSlug || !subjectSlug || !unitId) {
      res.status(400).json({ error: "classSlug, subjectSlug and unitId are required" });
      return;
    }
    const outcome = await generateChapterPaper({
      classSlug,
      subjectSlug,
      unitId,
      chapterTitle: chapterTitle ?? unitId,
      topics: cleanTopics(topics),
    });
    if (!outcome.saved) {
      res.status(outcome.status === 502 ? 502 : 503).json({ error: outcome.error ?? "Could not save the set." });
      return;
    }
    res.status(201).json({ paper: outcome.paper });
  } catch (err) {
    serverError(res, err);
  }
});

/**
 * POST /api/ai/chapter-post/cron?limit=&cursor=  (x-community-bot-cron-key)
 *
 * The 2 a.m. Asia/Kathmandu job (firebase/functions chapterPostDaily). Walks
 * the active chapter catalogue with a stateless cursor: `limit` chapters per
 * run, each one generated by the same routine as the owner button. Failures
 * are reported per chapter and never stop the batch. Optional `scope=a/b/c`
 * targets exactly one chapter.
 */
router.post("/cron", async (req: Request, res: Response) => {
  if (!cronKeyOk(req)) {
    res.status(401).json({ ok: false, error: "Unauthorized" });
    return;
  }
  try {
    const limit = Math.min(Math.max(Number(req.query.limit) || 3, 1), 10);
    const savedState = await readRoundState();
    const cursorParam = Number(req.query.cursor);
    const roundParam = Number(req.query.round);
    const cursor =
      Number.isInteger(cursorParam) && cursorParam >= 0 ? cursorParam : savedState.cursor;
    const round =
      Number.isInteger(roundParam) && roundParam >= 1 ? roundParam : savedState.round;
    const single = typeof req.query.scope === "string" ? parseChapterScope(req.query.scope) : null;

    // One unit of work = one chapter. Chapters run in a rolling window of
    // PARALLEL_CHAPTERS across round-interleaved subjects (Lesson 1 of each
    // subject, then Lesson 2, ..., until every chapter finishes 1 round and wraps).
    const PARALLEL_CHAPTERS = Math.min(Math.max(Number(req.query.parallel) || 5, 1), 8);
    const budgetMs = req.query.budgetMs === "0"
      ? 0
      : Math.min(Math.max(Number(req.query.budgetMs) || 6 * 60_000, 0), 8 * 60_000);
    const startedAt = Date.now();
    const results: Array<{ scope: string; ok: boolean; error?: string }> = [];
    let processedCount = 0;
    let lastScope: string | null = savedState.lastScope;
    const runChapter = async (chapter: PostInput): Promise<void> => {
      const scope = `${chapter.classSlug}/${chapter.subjectSlug}/${chapter.unitId}`;
      try {
        const outcome = await generateChapterPaper(chapter);
        results.push(outcome.saved ? { scope, ok: true } : { scope, ok: false, error: outcome.error });
      } catch (err) {
        results.push({ scope, ok: false, error: err instanceof Error ? err.message : String(err) });
      } finally {
        processedCount += 1;
        lastScope = scope;
      }
    };

    let nextCursor = cursor;
    let nextRound = round;
    let roundsCompleted = 0;
    let totalChapters = savedState.totalChapters;

    if (single) {
      await runChapter({ ...single, chapterTitle: single.unitId, topics: [] });
      nextCursor = cursor + 1;
    } else {
      const classesParam = typeof req.query.classes === "string" ? req.query.classes : "";
      const allowedClasses = new Set(
        classesParam
          .split(",")
          .map((value) => value.trim())
          .filter(Boolean)
          .map((value) => chapterClassSlug(value)),
      );
      const fullCatalogue = await loadOrderedRoundCatalogue();
      const catalogue =
        allowedClasses.size > 0
          ? fullCatalogue.filter((entry) => allowedClasses.has(chapterClassSlug(entry.classSlug)))
          : fullCatalogue;
      totalChapters = catalogue.length;

      // Reserve every chapter's R2 slot before writing, so no chapter can be
      // left without a place. Checked on every run (cheap: one small object),
      // so a catalogue that grew after the round started is still covered.
      if (catalogue.length > 0) {
        try {
          const day = new Date().toISOString().slice(0, 10);
          const existing = await readChapterIndex();
          const reserved = new Set((existing?.entries ?? []).map((entry) => entry.scope));
          const missing = catalogue.filter(
            (chapter) =>
              !reserved.has(`${chapter.classSlug}/${chapter.subjectSlug}/${chapter.unitId}`),
          );
          if (existing === null || missing.length > 0) {
            await reserveChapterSlots(
              catalogue.map(({ classSlug, subjectSlug, unitId, chapterTitle }) => ({
                classSlug,
                subjectSlug,
                unitId,
                chapterTitle,
              })),
              day,
            );
            logger.info("[chapter-post] reserved R2 slots", {
              chapters: catalogue.length,
              added: missing.length,
              day,
            });
          }
        } catch (err) {
          logger.warn("[chapter-post] slot reservation failed", {
            error: err instanceof Error ? err.message : String(err),
          });
        }
      }

      if (catalogue.length > 0) {
        const startCursor = cursor % catalogue.length;
        const maxChaptersThisRun = budgetMs === 0 ? Math.min(limit, catalogue.length) : catalogue.length;
        const running = new Set<Promise<void>>();
        let scheduledCount = 0;
        let withinBudget = true;

        const startNext = (): void => {
          if (!withinBudget || scheduledCount >= maxChaptersThisRun) return;
          const chapter = catalogue[(startCursor + scheduledCount) % catalogue.length];
          scheduledCount += 1;
          const task = runChapter(chapter).finally(() => running.delete(task));
          running.add(task);
        };

        const initialWorkers = Math.min(PARALLEL_CHAPTERS, maxChaptersThisRun);
        for (let slot = 0; slot < initialWorkers; slot += 1) startNext();

        while (running.size > 0) {
          await Promise.race(running);
          if (withinBudget && budgetMs > 0 && Date.now() - startedAt > budgetMs) {
            withinBudget = false;
          }
          if (withinBudget) startNext();
        }

        const advanced = advanceRoundPosition(startCursor, round, catalogue.length, processedCount);
        nextCursor = advanced.nextCursor;
        nextRound = advanced.nextRound;
        roundsCompleted = advanced.roundsCompleted;
      }
    }

    if (!single && totalChapters > 0) {
      await writeRoundState({
        cursor: nextCursor,
        round: nextRound,
        totalChapters,
        completedInRound: nextCursor,
        lastScope,
        updatedAt: new Date().toISOString(),
      });
    }

    const generatedCount = results.filter((result) => result.ok).length;
    const failedCount = results.filter((result) => !result.ok).length;
    logger.info("[chapter-post] cron batch done", {
      generated: generatedCount,
      failed: failedCount,
      round: nextRound,
      roundsCompleted,
      nextCursor,
      totalChapters,
    });

    // Chain mode: continue seamlessly through every subject until the round completes
    // and wraps back to Round N+1 Lesson 1 of each subject. Guard on generatedCount > 0
    // so total storage/AI outages cannot trigger an unbounded tight retry loop.
    const chained = req.query.chain === "1";
    if (chained && !single && totalChapters > 0 && generatedCount > 0) {
      const base = (process.env.COMMUNITY_BOT_API_BASE ?? `${req.protocol}://${req.get("host")}`).replace(/\/+$/, "");
      const key = process.env.COMMUNITY_BOT_CRON_KEY?.trim() ?? "";
      void fetch(`${base}/api/ai/chapter-post/cron?limit=${limit}&parallel=${PARALLEL_CHAPTERS}&chain=1`, {
        method: "POST",
        headers: { "content-type": "application/json", "x-community-bot-cron-key": key },
        body: "{}",
      }).catch((err: unknown) => {
        logger.warn("[chapter-post] chain hand-off failed", {
          error: err instanceof Error ? err.message : String(err),
        });
      });
    }

    res.json({
      ok: true,
      data: {
        results,
        round: nextRound,
        roundsCompleted,
        nextCursor,
        totalChapters,
        chained,
      },
    });
  } catch (err) {
    serverError(res, err);
  }
});

export default router;
