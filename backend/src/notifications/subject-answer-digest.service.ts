import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { resolveDataPath } from "../utils/paths.js";
import { agnesComplete, type AIChatMessage } from "../ai/service.js";
import { fetchDiagrams, type DiagramImage } from "../ai/media/diagram-search.js";
import { fetchGoogleDiagrams, type GoogleDiagram } from "../ai/media/google-diagrams.js";
import { saveChatBatch } from "../services/chat-history.service.js";
import { sendMail } from "../utils/mailer.js";
import { logger } from "../lib/logger.js";
import { answerHtml, answerRecipients, subjectForSlot } from "./pyq-reminder.service.js";

/**
 * 15-minute Veer answer digest.
 *
 * Every 15 minutes, one subject comes up in rotation. For it Veer writes SIX
 * 8-mark questions (conceptual + past-year style) and a full NEB-exam answer
 * for each, illustrated with at least FIVE diagrams (self-drawn SVG first,
 * then real Wikimedia Commons files, then Google Images references when the
 * CSE is configured). The answer is saved as a chat session (so it opens in
 * the app and on the website) and emailed in full to the configured Gmail
 * recipients, since a push can only carry a couple of lines.
 */

export const QUESTIONS_PER_SUBJECT = 6;
export const MARKS_PER_QUESTION = 8;
export const MIN_DIAGRAMS_PER_SUBJECT = 5;
/** The 15-minute cadence: slot = minutes of the UTC day / 15. */
export const SLOT_MINUTES = 15;

const PYQ_ROOT = "practice/questions";
const MAX_BANK_FILES = 60;
const SESSION_PREFIX = "veer-answer";

export function slotOf15(now = new Date()): number {
  return Math.floor((now.getUTCHours() * 60 + now.getUTCMinutes()) / SLOT_MINUTES);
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

/** A few real past-year questions of one subject, as prompts to model on. */
async function samplePyqPrompts(subject: string, limit = 6): Promise<string[]> {
  const prompts: string[] = [];
  const root = resolveDataPath(PYQ_ROOT);
  let classDirs: string[] = [];
  try {
    classDirs = (await readdir(root, { withFileTypes: true }))
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name);
  } catch {
    return prompts;
  }
  for (const classDir of classDirs) {
    if (prompts.length >= limit) break;
    const subjectDir = path.join(root, classDir, subject);
    let files: string[] = [];
    try {
      files = (await readdir(subjectDir)).filter((name) => name.endsWith(".json")).slice(0, MAX_BANK_FILES);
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

const DIGEST_SYSTEM_PROMPT = `You are Veer, the NEB (+2) exam-setter and examiner for the Ravikishan platform. You write a complete solved answer set for ONE subject in the official NEB board-exam style.

Respond in Markdown. For EACH of the six questions use exactly this shape:

## Q1. (8 marks) <question text>
**Answer.**
<A full NEB-style answer: define the key terms, state the law/theory, derive or solve with numbered steps and a reason per step, show substitution and units for numericals, and end with the final result. Aim for everything a full-marks answer needs.>
**Diagram.**
\`\`\`svg <short caption>
<svg viewBox="0 0 640 400">…</svg>
\`\`\`
<Repeat the Diagram block as many times as needed.>

RULES:
- Exactly ${QUESTIONS_PER_SUBJECT} questions, each worth ${MARKS_PER_QUESTION} marks.
- Mix conceptual questions and NEB past-year style questions; vary the chapter within the subject.
- Write almost every detail: in brackets add the short justification or the value used, e.g. "F = ma (Newton's second law, m in kg, a in m/s²)".
- Every answer carries AT LEAST ONE detailed, fully labelled SVG drawing of its own; the whole set carries at least ${MIN_DIAGRAMS_PER_SUBJECT}.
- The SVG is static markup: svg, g, title, desc, path, rect, circle, ellipse, line, polyline, polygon, text, tspan with plain attributes. No script, style, defs, gradients, markers, images or external references.
- Use $...$ LaTeX for mathematics and chemical equations, and \`\`\`math fences for display equations.
- Never invent a fact, formula or unit; if a figure reference is attached, draw your own accurate figure instead of embedding it.`;

function buildDigestPrompt(subject: string, pyqPrompts: string[]): string {
  return `Write today's solved NEB answer set for the subject: ${subject}.

${QUESTIONS_PER_SUBJECT} questions, ${MARKS_PER_QUESTION} marks each, covering different chapters of ${subject}.

Real past-year questions from this subject (style and scope; do not copy them verbatim):
${pyqPrompts.length ? pyqPrompts.map((prompt, index) => `${index + 1}. ${prompt}`).join("\n") : "Use the official NEB syllabus and standard board questions."}

Return the Markdown described in the system prompt, with a fully solved answer and at least one labelled SVG diagram per question.`;
}

/**
 * Diagram hunt for one question: Veer's own SVGs stay; Commons files and
 * Google Images references are fetched to top the subject up to its minimum.
 */
async function diagramFallbacks(
  question: string,
  wanted: number,
): Promise<{ commons: DiagramImage[]; google: GoogleDiagram[] }> {
  if (wanted <= 0) return { commons: [], google: [] };
  const [commons, google] = await Promise.all([
    fetchDiagrams(question, wanted).catch(() => [] as DiagramImage[]),
    fetchGoogleDiagrams(question, [], wanted).catch(() => [] as GoogleDiagram[]),
  ]);
  return { commons, google };
}

function svgCount(markdown: string): number {
  return (markdown.match(/```svg/gi) ?? []).length;
}

/** The real-image references appended after Veer's own drawings. */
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

  const subjects = await listAnswerSubjects();
  const subject = subjectForSlot(subjects, slotOf15(now));
  if (!subject) return { sent: false, reason: "No subjects available" };

  const pyqPrompts = await samplePyqPrompts(subject);
  const generated = (
    await agnesComplete([
      { role: "system", content: DIGEST_SYSTEM_PROMPT },
      { role: "user", content: buildDigestPrompt(subject, pyqPrompts) },
    ] satisfies AIChatMessage[])
  ).trim();
  if (!generated) return { sent: false, subject, reason: "No answer could be produced" };

  const subjectLabel = subject.charAt(0).toUpperCase() + subject.slice(1);
  const shortfall = Math.max(0, MIN_DIAGRAMS_PER_SUBJECT - svgCount(generated));
  const { commons, google } = await diagramFallbacks(`${subject} NEB diagram`, shortfall);
  const withFigures = [generated, figureMarkdown(subjectLabel, commons, google)]
    .filter(Boolean)
    .join("\n\n");

  const day = now.toISOString().slice(0, 10);
  const sessionId = `${SESSION_PREFIX}-${subject}-${day}-${slotOf15(now)}`;

  // Saved like a real chat session, so the same answer opens in the app and
  // on the website (both read the user's chat history).
  try {
    await saveChatBatch(userId, sessionId, [
      { role: "user", content: `Give me 6 solved 8-mark NEB questions with diagrams for ${subject}.` },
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
    const html = await answerHtml(
      subjectLabel,
      `Solved ${subjectLabel} set — ${QUESTIONS_PER_SUBJECT} × ${MARKS_PER_QUESTION} marks`,
      withFigures,
    );
    const results = await Promise.all(
      recipients.map((to) =>
        sendMail({
          to,
          subject: `Veer's ${subjectLabel} answer set (6 × 8 marks, solved)`,
          html,
          text: withFigures,
        }),
      ),
    );
    sent = results.some((mail) => mail.sent);
  }

  return {
    sent,
    subject,
    sessionId,
    diagrams: svgCount(withFigures) + commons.length + google.length,
  };
}
