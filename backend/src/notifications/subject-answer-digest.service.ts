import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { resolveDataPath } from "../utils/paths.js";
import { agnesComplete, createAIService, type AIChatMessage } from "../ai/service.js";
import { fetchDiagrams, type DiagramImage } from "../ai/media/diagram-search.js";
import { fetchGoogleDiagrams, type GoogleDiagram } from "../ai/media/google-diagrams.js";
import { saveChatBatch } from "../services/chat-history.service.js";
import { sendMail } from "../utils/mailer.js";
import { logger } from "../lib/logger.js";
import { isR2StorageActive, r2Download, r2Upload } from "../storage/r2.js";
import { appendUsedQuestions, readUsedQuestions } from "../api/ai/chapter-post.service.js";
import { answerHtml, answerRecipients } from "./pyq-reminder.service.js";

/**
 * 15-minute Veer answer digest.
 *
 * Every 15 minutes Veer writes ONE solved 8-mark question per subject, drawn
 * from the whole six-subject syllabus (any chapter, grade 11 or 12), each
 * with a full NEB-exam answer, and real diagram images from Google Images
 * (when configured) or Wikimedia Commons. Subjects rotate per run
 * (run = slot % subjectCount) so each run leads with a different subject. The
 * set is saved as a chat session (so it opens in the app and on the website)
 * and emailed in full to the configured Gmail recipients, since a push can
 * only carry a couple of lines.
 */

export const MARKS_PER_QUESTION = 8;
export const MIN_DIAGRAMS_PER_SET = 5;
/** The 15-minute cadence: slot = minutes of the UTC day / 15. */
export const SLOT_MINUTES = 15;

const PYQ_ROOT = "practice/questions";
const MAX_BANK_FILES = 60;
const SESSION_PREFIX = "veer-answer";

export function slotOf15(now = new Date()): number {
  return Math.floor((now.getUTCHours() * 60 + now.getUTCMinutes()) / SLOT_MINUTES);
}

/**
 * Which chapters each subject may use for now (owner request). "all" walks
 * every chapter; a list restricts the walk to those chapter folders, in the
 * listed order's spirit but still sorted by the tree (grade 11 first).
 */
export const DIGEST_SCOPE: Record<string, "all" | string[]> = {
  biology: [
    // cell biology, floral diversity, microbiology, faunal diversity
    "biomolecules-and-cell-biology",
    "floral-diversity",
    "introductory-microbiology",
    "faunal-diversity",
  ],
  physics: [
    // physical quantity, vectors, kinematics, dynamics
    "physical-quantities",
    "vectors",
    "kinematics",
    "dynamics",
    // the complete heat portion
    "heat-and-temperature",
    "quantity-of-heat",
    "rate-of-heat-flow",
    "thermal-expansion",
    "thermodynamics",
    "ideal-gas",
    // optics: reflection, refraction, lenses, prisms, dispersion
    "reflection-at-curved-mirror",
    "refraction-at-plane-surfaces",
    "lenses",
    "refraction-through-prisms",
    "dispersion",
    // electrostatics — all
    "electric-charges",
    "electric-field",
    "potential-potential-difference-and-potential-energy",
    "capacitor",
    "electrostatics",
  ],
  chemistry: [
    // unit 1 foundations, atomic structure, periodic table, bonding
    "foundation-and-fundamentals",
    "atomic-structure",
    "classification-of-elements",
    "classification-of-elements-and-periodic-table",
    "chemical-bonding-and-shapes-of-molecules",
    // oxidation and reduction, states of matter, equilibrium, organic
    "oxidation-and-reduction",
    "oxidation-reduction",
    "states-of-matter",
    "chemical-equilibrium",
    "basic-concept-of-organic-chemistry",
    "fundamental-principles-of-organic-chemistry",
    "fundamental-principles-organic",
    "hydrocarbons",
    "aromatic-hydrocarbons",
  ],
  mathematics: [
    // matrices, quadratic equations, complex numbers, sequences & series
    "algebra",
    // analytical geometry (all three chapters) + inverse trigonometry
    "analytic-geometry",
    "trigonometry",
    "three-dimensional-geometry",
    // calculus: limits, continuity, derivatives
    "calculus",
    "limits-and-continuity",
    "differentiation",
  ],
  english: "all",
  nepali: "all",
};

/** The scope for a subject (unlisted subjects keep every chapter). */
export function scopeFor(subject: string): "all" | string[] {
  const key = Object.keys(DIGEST_SCOPE).find((name) => subject.toLowerCase().includes(name));
  return key ? DIGEST_SCOPE[key] : "all";
}

const CHAPTER_CURSOR_KEY = "answer-digest/chapter-cursor.json";

type ChapterCursor = Record<string, number>;

/** Persisted per-subject chapter position (0-based), so each set moves on. */
async function readChapterCursor(): Promise<ChapterCursor> {
  if (!isR2StorageActive()) return {};
  const object = await r2Download(CHAPTER_CURSOR_KEY);
  if (!object) return {};
  try {
    const parsed = JSON.parse(object.buffer.toString("utf8")) as ChapterCursor;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

async function writeChapterCursor(cursor: ChapterCursor): Promise<void> {
  if (!isR2StorageActive()) return;
  await r2Upload(CHAPTER_CURSOR_KEY, Buffer.from(JSON.stringify(cursor)), "application/json", {
    cacheControl: "private, no-store",
  });
}

/**
 * Chapters of one subject in curriculum order, grade 11 first. Read from the
 * content tree (`content/notes/concepts/<class>/<subject>/<chapter>/`), so it
 * is the same order students see on the website; the PYQ bank is the fallback
 * when a subject has no content tree (e.g. a language folder naming).
 */
async function chaptersOf(subject: string): Promise<string[]> {
  const root = resolveDataPath("notes/concepts");
  const found: string[] = [];
  let classDirs: string[] = [];
  try {
    classDirs = (await readdir(root, { withFileTypes: true }))
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name)
      .sort();
  } catch {
    classDirs = [];
  }
  for (const classDir of classDirs) {
    // Grade 11 leads for now; grade 12 joins the same walk afterwards.
    if (!/^class-(11|12)$/.test(classDir)) continue;
    try {
      const subjectEntries = await readdir(path.join(root, classDir), { withFileTypes: true });
      for (const subjectEntry of subjectEntries) {
        if (!subjectEntry.isDirectory() || !subjectEntry.name.includes(subject)) continue;
        const chapterEntries = await readdir(path.join(root, classDir, subjectEntry.name), {
          withFileTypes: true,
        });
        // Owner scope: only the listed chapters for now (English/Nepali: all).
        const scope = scopeFor(subject);
        const allowed = scope === "all" ? null : new Set(scope);
        for (const chapter of chapterEntries.sort((a, b) => a.name.localeCompare(b.name))) {
          if (!chapter.isDirectory()) continue;
          if (allowed && !allowed.has(chapter.name)) continue;
          if (!found.includes(chapter.name)) found.push(chapter.name);
        }
      }
    } catch {
      // One unreadable class folder must not hide the others.
    }
  }
  return found;
}

/**
 * The chapter's own syllabus content as grounding text (bounded): the
 * authored note JSON under the chapter folder, so the question is built on
 * what the app itself teaches. Empty when nothing is authored yet.
 */
async function chapterContent(subject: string, chapter: string): Promise<string> {
  const root = resolveDataPath("notes/concepts");
  const snippets: string[] = [];
  let budget = 3500;
  for (const classDir of ["class-11", "class-12"]) {
    let subjectDirs: string[] = [];
    try {
      subjectDirs = (await readdir(path.join(root, classDir), { withFileTypes: true }))
        .filter((entry) => entry.isDirectory() && entry.name.includes(subject))
        .map((entry) => entry.name);
    } catch {
      continue;
    }
    for (const subjectDir of subjectDirs) {
      const chapterDir = path.join(root, classDir, subjectDir, chapter);
      let files: string[] = [];
      try {
        files = (await readdir(chapterDir)).filter((name) => name.endsWith(".json")).sort();
      } catch {
        continue;
      }
      for (const file of files) {
        if (budget <= 0) break;
        try {
          const parsed = JSON.parse(await readFile(path.join(chapterDir, file), "utf8")) as {
            title?: unknown;
            notes?: unknown;
          };
          const title = typeof parsed.title === "string" ? parsed.title : file.replace(/\.json$/, "");
          const notes = Array.isArray(parsed.notes)
            ? parsed.notes.filter((note): note is string => typeof note === "string").join(" ")
            : "";
          const text = `${title}: ${notes}`.slice(0, Math.min(900, budget));
          if (text.trim().length > title.length + 2) {
            snippets.push(text);
            budget -= text.length;
          }
        } catch {
          // A broken note file is skipped, never fatal.
        }
      }
    }
  }
  return snippets.join("\n").slice(0, 4000);
}

/** Every subject the answer bank covers (folder names under practice/questions). */
export async function listAnswerSubjects(): Promise<string[]> {
  const subjects = new Set<string>();
  const root = resolveDataPath(PYQ_ROOT);
  let classDirs: string[] = [];
  try {
    classDirs = (await readdir(root, { withFileTypes: true }))
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name);
  } catch {
    return [];
  }
  for (const classDir of classDirs) {
    try {
      const entries = await readdir(path.join(root, classDir), { withFileTypes: true });
      for (const entry of entries) {
        if (entry.isDirectory()) subjects.add(entry.name);
      }
    } catch {
      // One unreadable class folder must not hide the others.
    }
  }
  return [...subjects].sort();
}

/**
 * Real past-year questions of one subject, as prompts to model on. Class
 * folders are visited in increasing order (grade 11 before 12) and files in
 * the order they appear in the bank (roughly chapter order), so the first
 * prompts are grade-11, chapter-ordered questions.
 */
async function samplePyqPrompts(subject: string, limit = 4): Promise<string[]> {
  const prompts: string[] = [];
  const root = resolveDataPath(PYQ_ROOT);
  let classDirs: string[] = [];
  try {
    classDirs = (await readdir(root, { withFileTypes: true }))
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name)
      .sort();
  } catch {
    return prompts;
  }
  for (const classDir of classDirs) {
    if (prompts.length >= limit) break;
    const subjectDir = path.join(root, classDir, subject);
    let files: string[] = [];
    try {
      files = (await readdir(subjectDir)).filter((name) => name.endsWith(".json")).sort().slice(0, MAX_BANK_FILES);
    } catch {
      continue;
    }
    for (const file of files) {
      if (prompts.length >= limit) break;
      try {
        const parsed = JSON.parse(await readFile(path.join(subjectDir, file), "utf8")) as {
          questions?: Array<{ question?: unknown }>;
        };
        for (const question of parsed.questions ?? []) {
          if (typeof question?.question === "string" && question.question.trim()) {
            prompts.push(question.question.trim());
            if (prompts.length >= limit) break;
          }
        }
      } catch {
        // A broken bank file is skipped, never fatal.
      }
    }
  }
  return prompts;
}

const DIGEST_SYSTEM_PROMPT = `You are Verner, the NEB (+2) exam-setter and examiner for the Ravikishan platform. You write one complete solved 8-mark question for EACH of the six subjects, in the official NEB board-exam style.

Respond in Markdown, one block per subject in the order given:
## Q1. (8 marks) <subject>: <question text>
**Answer.**
<A full NEB-style answer: define the key terms, state the law/theory, derive or solve with numbered steps and a reason per step, show substitution and units for numericals, and end with the final result. Aim for everything a full-marks answer needs.>

CHOOSING EACH QUESTION (one per subject):
- Draw from the WHOLE subject (any chapter, grade 11 or 12), not a fixed chapter.
- The prompt names the chapter to start from: prefer a question in THAT chapter, and move on to the rest of the subject when it is exhausted.
- Prefer the most important, conceptual and past-year questions.
- If past-year questions are supplied for a subject, model yours on them (never copy verbatim).

RULES:
- Exactly one question per subject, each worth ${MARKS_PER_QUESTION} marks.
- Write almost every detail: in brackets add the short justification or the value used, e.g. "F = ma (Newton's second law, m in kg, a in m/s²)".
- MATH: put every formula, number-with-unit and chemical equation in $...$ LaTeX (\\ce{...} for chemistry). Never write raw symbols like ^, _, \\, or $ without a matching pair in prose.
- Markdown tables (with the key terms in bold) are welcome wherever a comparison is clearer than prose.
- Never invent a fact, formula or unit.
- Do NOT write SVG or any diagram code: real diagrams are attached from Google Images / Wikimedia Commons by the platform.`;

function buildDigestPrompt(
  subjects: string[],
  pyqBySubject: Record<string, string[]>,
  chapterBySubject: Record<string, string | null>,
  contentBySubject: Record<string, string>,
  usedQuestions: string[],
): string {
  const subjectLines = subjects
    .map((subject, index) => {
      const prompts = pyqBySubject[subject] ?? [];
      const chapter = chapterBySubject[subject];
      const content = contentBySubject[subject] ?? "";
      return [
        `${index + 1}. ${subject}${chapter ? ` — this time cover the chapter: ${chapter}` : ""}`,
        content
          ? `   chapter content from the app (ground the question in this): ${content.slice(0, 700).replace(/\s+/g, " ")}`
          : `   no authored chapter content yet; use the official NEB syllabus.`,
        prompts.length
          ? `   past-year questions (style and scope; do not copy): ${prompts.join(" | ")}`
          : `   no past-year sample available; use the NEB syllabus and standard board questions.`,
      ].join("\n");
    })
    .join("\n");

  return `Write today's solved NEB answer set: ONE ${MARKS_PER_QUESTION}-mark question from EACH of these ${subjects.length} subjects, in this order:

${subjectLines}

For each subject: start from the named chapter when one is given, then draw on the WHOLE subject (all chapters, grade 11 and 12), ground the question in the app's chapter content above, and enrich it with the syllabus and web/Google knowledge (official NEB sources, standard textbooks). Write everything in ENGLISH only, even for Nepali-language subjects (quote Nepali text only when the question itself requires it).

NEVER REPEAT A QUESTION ALREADY SENT (ask a genuinely different question, same NEB/CEE scope and style):
${usedQuestions.length ? usedQuestions.slice(-120).map((question, index) => `${index + 1}. ${question}`).join("\n") : "Nothing sent yet."}

Return the Markdown described in the system prompt, with a fully solved answer for every question. No SVG or diagram code.`;
}

/*
 * Multi-agent quality pipeline (owner request: divide the work among free
 * NVIDIA NIM agents, then one NIM review at the end, then send).
 *
 *   draft     → NIM A writes the six-subject set
 *   accuracy  → NIM B checks facts, marks total, units, completeness
 *   polish    → NIM C checks emphasis, tables, formatting and guidance
 *   review    → NIM D merges the corrections into the final set
 *
 * Each stage degrades safely: a failed stage keeps the previous text, so a
 * flaky free endpoint never costs the whole set.
 */
const NIM_DRAFT = "nvidia";
const NIM_REVIEW_A = "nvidia-2";
const NIM_REVIEW_B = "nvidia";
const NIM_FINAL = "nvidia-2";

let _service: ReturnType<typeof createAIService> | null = null;
function getService() {
  _service ??= createAIService();
  return _service;
}

/**
 * Per-stage ceiling: a free NIM endpoint can stall for minutes, and the whole
 * run must fit inside the function timeout, so a slow stage is skipped (the
 * next stage or the draft still ships) instead of hanging the set.
 */
const NIM_STAGE_TIMEOUT_MS = Number(process.env.ANSWER_DIGEST_NIM_TIMEOUT_MS) || 75_000;

async function nimAsk(provider: string, system: string, user: string): Promise<string> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const service = getService();
    const reply = await Promise.race([
      service.chat(provider, [
        { role: "system", content: system },
        { role: "user", content: user },
      ] satisfies AIChatMessage[]),
      new Promise<string>((resolve) => {
        timer = setTimeout(() => resolve(""), NIM_STAGE_TIMEOUT_MS);
      }),
    ]);
    return reply.trim();
  } catch (err) {
    logger.warn("[answer-digest] NIM stage skipped", {
      provider,
      error: err instanceof Error ? err.message : String(err),
    });
    return "";
  } finally {
    if (timer) clearTimeout(timer);
  }
}

const ACCURACY_REVIEW_PROMPT = `You are a strict NEB examiner reviewing a solved question set. Return the COMPLETE revised set (same Markdown structure), fixing:
- factual or conceptual errors, wrong laws, formulas, units or final results;
- missing working steps or missing final answers;
- the 8-mark total per question (marks shown match the depth of the answer);
- invented facts (remove or replace them with the correct syllabus content);
- math that is not wrapped in $...$ (wrap every formula, value and chemical equation).
Keep everything that is already correct. No commentary, only the revised set.`;

const POLISH_REVIEW_PROMPT = `You are an NEB paper editor. Return the COMPLETE revised set (same Markdown structure), improving:
- EMPHASIS: key terms in **bold** at first use; the examinable phrase of each definition highlighted with ==...==;
- TABLES: wherever two or more things are compared, convert the prose into a markdown table with the key terms bold;
- FORMATTING: clean headings, $...$ LaTeX for all math and \\ce{...} for chemical equations (also inside tables and lists);
- GUIDANCE: one short "Exam tip" line at the end of each answer (how it is marked / what students lose marks for);
- WORD ACCURACY: precise NEB terminology, no filler.
Keep the content and marks intact. No commentary, only the revised set.`;

const FINAL_REVIEW_PROMPT = `You are the final NEB examiner approving a set for students. You receive the set and two review reports. Return the FINAL COMPLETE set in the same Markdown structure, applying every correction that is right and rejecting any that are wrong, then verify:
- exactly one question per subject, 8 marks each, fully solved;
- emphasis (**bold** terms, ==highlights==), tables where a comparison belongs, LaTeX math inside $...$;
- an exam tip per answer.
Output only the final set.`;

/**
 * Draft with NIM A, review with NIM B and NIM C, then merge under NIM D's
 * final review. Falls back to the Agnes draft if every NIM stage is down.
 */
async function writeReviewedSet(subjects: string[], digestPrompt: string): Promise<string> {
  const fallbackDraft = async () =>
    (
      await agnesComplete([
        { role: "system", content: DIGEST_SYSTEM_PROMPT },
        { role: "user", content: digestPrompt },
      ] satisfies AIChatMessage[])
    ).trim();

  const draft =
    (await nimAsk(NIM_DRAFT, DIGEST_SYSTEM_PROMPT, digestPrompt)) || (await fallbackDraft());
  if (!draft) return "";

  const [accuracyReport, polishReport] = await Promise.all([
    nimAsk(NIM_REVIEW_A, ACCURACY_REVIEW_PROMPT, draft),
    nimAsk(NIM_REVIEW_B, POLISH_REVIEW_PROMPT, draft),
  ]);

  const final = await nimAsk(
    NIM_FINAL,
    FINAL_REVIEW_PROMPT,
    `SUBJECTS: ${subjects.join(", ")}

SET:
${draft}

ACCURACY REVIEW:
${accuracyReport || "(unavailable)"}

PRESENTATION REVIEW:
${polishReport || "(unavailable)"}`,
  );

  // Prefer the reviewed merge; else the polished text; else the draft.
  return final || polishReport || accuracyReport || draft;
}

/**
 * Diagram hunt: real images only (Google Images first, Wikimedia Commons as
 * the fallback), never model-written SVG code.
 */
async function findDiagrams(
  subject: string,
  subjectLabel: string,
  wanted: number,
): Promise<{ commons: DiagramImage[]; google: GoogleDiagram[] }> {
  if (wanted <= 0) return { commons: [], google: [] };
  const query = `${subject} NEB diagram`;
  const google = await fetchGoogleDiagrams(query, [subject, subjectLabel.toLowerCase()], wanted).catch(
    () => [] as GoogleDiagram[],
  );
  const remaining = wanted - google.length;
  const commons =
    remaining > 0 ? await fetchDiagrams(query, remaining).catch(() => [] as DiagramImage[]) : [];
  return { commons, google };
}

/** The real-image references that illustrate the set. */
function figureMarkdown(
  subjectLabel: string,
  commons: DiagramImage[],
  google: GoogleDiagram[],
): string {
  const lines: string[] = [];
  if (commons.length) {
    lines.push(`**Reference diagrams (Wikimedia Commons).**`);
    for (const image of commons) {
      lines.push(`![${image.file.replace(/^File:/, "").replace(/\.\w+$/, "")}](${image.url})`);
      lines.push(`<sub>${image.file} · ${image.license}</sub>`);
    }
  }
  if (google.length) {
    lines.push(`**More ${subjectLabel} diagrams (Google Images).**`);
    for (const image of google) {
      // The direct image URL from Google CSE renders as the picture itself;
      // the source page is credited underneath.
      lines.push(`![${image.title}](${image.url})`);
      const source = image.page ? ` · <sub>source: ${image.page}</sub>` : "";
      lines.push(`<sub>${image.title}${source}</sub>`);
    }
  }
  return lines.join("\n\n");
}

export interface DigestResult {
  sent: boolean;
  reason?: string;
  subject?: string;
  sessionId?: string;
  diagrams?: number;
}

function addDays(isoDate: string, days: number): string {
  const date = new Date(`${isoDate}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

/**
 * One 15-minute run. `alreadySent` is the caller's per-user+slot guard.
 * All subjects are covered in rotation (subject = slot % subjectCount) so
 * each one comes up again after the others had their turn.
 */
export async function sendSubjectAnswerDigest(
  userId: string,
  opts: {
    alreadySent?: boolean;
    now?: Date;
    /** Email the configured recipients even when userId is not one of them
     *  (unattended cron runs; the owner list, not the account id, decides). */
    forceEmail?: boolean;
  } = {},
): Promise<DigestResult> {
  if (opts.alreadySent) return { sent: false, reason: "Already sent this slot" };
  // No quiet-hours skip: this digest is delivered by email, not a push, so it
  // runs around the clock (owner request). The push-based daily reminders
  // still respect quiet hours.
  const now = opts.now ?? new Date();

  // One concept from each of the six subjects. The run rotates the starting
  // subject (run = slot % subjectCount) so every run leads with a different
  // one while all six stay covered.
  const allSubjects = await listAnswerSubjects();
  if (allSubjects.length === 0) return { sent: false, reason: "No subjects available" };
  const rotation = slotOf15(now) % allSubjects.length;
  const subjects = [...allSubjects.slice(rotation), ...allSubjects.slice(0, rotation)];

  const pyqEntries = await Promise.all(
    subjects.map(async (subject) => [subject, await samplePyqPrompts(subject)] as const),
  );
  const pyqBySubject = Object.fromEntries(pyqEntries);

  // Each set takes the NEXT chapter of every subject, wrapping to the first
  // chapter once a subject is complete (owner request).
  const cursor = await readChapterCursor();
  const chapterLists = await Promise.all(subjects.map((subject) => chaptersOf(subject)));
  const chapterBySubject: Record<string, string | null> = {};
  const nextCursor: ChapterCursor = { ...cursor };
  subjects.forEach((subject, index) => {
    const chapters = chapterLists[index];
    if (chapters.length === 0) {
      chapterBySubject[subject] = null;
      return;
    }
    const position = (cursor[subject] ?? 0) % chapters.length;
    chapterBySubject[subject] = chapters[position];
    nextCursor[subject] = (position + 1) % chapters.length;
  });

  // The chapter's own app content grounds each question (syllabus first,
  // then web/Google enrichment inside the prompt).
  const contentBySubject: Record<string, string> = {};
  await Promise.all(
    subjects.map(async (subject) => {
      const chapter = chapterBySubject[subject];
      contentBySubject[subject] = chapter ? await chapterContent(subject, chapter) : "";
    }),
  );

  // What was already sent recently (digest + Post sets), so nothing repeats.
  const usedQuestions = await readUsedQuestions();

  const generated = await writeReviewedSet(
    subjects,
    buildDigestPrompt(subjects, pyqBySubject, chapterBySubject, contentBySubject, usedQuestions),
  );
  if (!generated) return { sent: false, reason: "No answer could be produced" };

  // Record this set's questions so the next interval never repeats them.
  await appendUsedQuestions(
    [...generated.matchAll(/^##+\s*Q\d+[^\n]*$/gm)].map((match) => match[0].replace(/^##+\s*/, "")),
  ).catch(() => undefined);

  // Real diagram images (Google first, Commons fallback) for each subject.
  const perSubject = Math.max(1, Math.ceil(MIN_DIAGRAMS_PER_SET / subjects.length));
  const found = await Promise.all(
    subjects.map((subject) =>
      findDiagrams(
        subject,
        subject.charAt(0).toUpperCase() + subject.slice(1),
        perSubject,
      ).then((result) => ({ subject, ...result })),
    ),
  );
  const diagrams = found.reduce(
    (total, entry) => total + entry.commons.length + entry.google.length,
    0,
  );
  const figureBlocks = found
    .map((entry) =>
      figureMarkdown(entry.subject.charAt(0).toUpperCase() + entry.subject.slice(1), entry.commons, entry.google),
    )
    .filter(Boolean);
  const withFigures = [generated, ...figureBlocks].filter(Boolean).join("\n\n");

  // The chapter positions advance only once the set for them exists.
  await writeChapterCursor(nextCursor);

  const day = now.toISOString().slice(0, 10);
  const sessionId = `${SESSION_PREFIX}-mixed-${day}-${slotOf15(now)}`;

  // Saved like a real chat session, so the same answer opens in the app and
  // on the website (both read the user's chat history).
  try {
    await saveChatBatch(userId, sessionId, [
      { role: "user", content: `Give me one solved 8-mark NEB question with diagrams from each of: ${subjects.join(", ")}.` },
      { role: "assistant", content: withFigures },
    ]);
  } catch (err) {
    logger.warn("[answer-digest] could not save the session", {
      error: err instanceof Error ? err.message : String(err),
    });
  }

  const recipients = answerRecipients();
  const emailAllowed =
    recipients.length > 0 &&
    (opts.forceEmail || recipients.some((email) => email === userId.toLowerCase()));
  let sent = false;
  if (emailAllowed) {
    const subtitle = `Solved NEB set — ${subjects.length} × ${MARKS_PER_QUESTION} marks, one per subject`;
    // HTML is the document (owner: the PDF mangled the math): KaTeX typesets
    // every formula, diagrams travel inline, and nothing is flattened.
    const html = await answerHtml("Mixed subjects", subtitle, withFigures);
    // The same rendered document also travels as a file (owner request:
    // "send html also"), so it can be opened and printed outside the email.
    const htmlAttachment = [
      {
        filename: `veer-answer-set-${day}.html`,
        contentType: "text/html",
        content: Buffer.from(html, "utf8"),
      },
    ];
    const results = await Promise.all(
      recipients.map((to) =>
        sendMail({
          to,
          subject: `Verner's NEB answer set (${subjects.length} × 8 marks, solved)`,
          html,
          text: withFigures,
          attachments: htmlAttachment,
        }),
      ),
    );
    sent = results.some((mail) => mail.sent);
  }

  return {
    sent,
    subject: subjects.join("+"),
    sessionId,
    diagrams,
  };
}
