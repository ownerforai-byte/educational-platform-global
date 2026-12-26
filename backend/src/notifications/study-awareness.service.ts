import { readdir } from "node:fs/promises";
import path from "node:path";
import { resolveDataPath } from "../utils/paths.js";
import { agnesComplete, type AIChatMessage } from "../ai/service.js";
import { sendNotification } from "./notification.service.js";
import { logger } from "../lib/logger.js";
import { isR2StorageActive, r2Download, r2Upload } from "../storage/r2.js";

/**
 * Study-awareness chain (owner request 2026-12-14): a scheduled Function
 * triggers Veer every 7 minutes; Veer picks ONE concept from the rotation
 *
 *   biology → physics → chemistry → mathematics → english → nepali → (repeat)
 *
 * explains it in a few words with an example, and sends it to the user as a
 * message (in-app log + push). The rotation position is persisted in R2 so
 * consecutive runs move on one subject at a time.
 */

/** Exactly the order the owner asked for. */
export const AWARENESS_SUBJECTS = [
  "biology",
  "physics",
  "chemistry",
  "mathematics",
  "english",
  "nepali",
] as const;

export type AwarenessSubject = (typeof AWARENESS_SUBJECTS)[number];

/** The chain cadence: one message every 7 minutes. */
export const AWARENESS_INTERVAL_MINUTES = 7;

const CURSOR_KEY = "study-awareness/subject-cursor.json";

type AwarenessCursor = { index: number };

async function readCursor(): Promise<AwarenessCursor> {
  if (!isR2StorageActive()) return { index: 0 };
  const object = await r2Download(CURSOR_KEY);
  if (!object) return { index: 0 };
  try {
    const parsed = JSON.parse(object.buffer.toString("utf8")) as AwarenessCursor;
    return { index: Number.isFinite(parsed?.index) ? parsed.index : 0 };
  } catch {
    return { index: 0 };
  }
}

async function writeCursor(cursor: AwarenessCursor): Promise<void> {
  if (!isR2StorageActive()) return;
  await r2Upload(CURSOR_KEY, Buffer.from(JSON.stringify(cursor)), "application/json", {
    cacheControl: "private, no-store",
  });
}

/** The subject for this run: the persisted position, advanced by one. */
export async function nextAwarenessSubject(): Promise<{ subject: AwarenessSubject; next: AwarenessCursor }> {
  const cursor = await readCursor();
  const index = ((cursor.index % AWARENESS_SUBJECTS.length) + AWARENESS_SUBJECTS.length) % AWARENESS_SUBJECTS.length;
  return {
    subject: AWARENESS_SUBJECTS[index],
    next: { index: (index + 1) % AWARENESS_SUBJECTS.length },
  };
}

/** A bounded slice of the subject's authored notes, to ground the concept. */
async function subjectGrounding(subject: string): Promise<string> {
  const root = resolveDataPath("notes/concepts");
  const snippets: string[] = [];
  let budget = 1600;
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
      let chapters: string[] = [];
      try {
        chapters = (await readdir(path.join(root, classDir, subjectDir), { withFileTypes: true }))
          .filter((entry) => entry.isDirectory())
          .map((entry) => entry.name)
          .sort();
      } catch {
        continue;
      }
      for (const chapter of chapters) {
        if (budget <= 0) return snippets.join("\n").slice(0, 1800);
        snippets.push(`${chapter.replace(/-/g, " ")}`);
        budget -= chapter.length;
      }
    }
  }
  return snippets.join(", ").slice(0, 1800);
}

const AWARENESS_PROMPT = `You are Verner, an NEB (Nepal) study teacher. Write ONE short study-awareness message about the subject given.
Rules: pick ONE exam-relevant concept, explain it plainly in 2-4 sentences with one concrete example, keep the whole body under 90 words.
Use $...$ LaTeX for any formula (\\ce{...} for chemistry). No markdown headings, no greeting, no code fences.
Answer as strict JSON: {"title":"<under 60 chars>","body":"<the message>"}`;

export interface AwarenessRunResult {
  sent: boolean;
  subject: AwarenessSubject;
  title?: string;
  reason?: string;
}

/** One run of the chain: pick the next subject, write the message, push it. */
export async function runStudyAwareness(
  userId: string,
  opts: { now?: Date } = {},
): Promise<AwarenessRunResult> {
  const { subject, next } = await nextAwarenessSubject();
  const grounding = await subjectGrounding(subject);
  let title = `${subject.charAt(0).toUpperCase() + subject.slice(1)}: a concept to recall`;
  let body = "";
  try {
    const reply = await agnesComplete([
      { role: "system", content: AWARENESS_PROMPT },
      {
        role: "user",
        content: `Subject: ${subject}. Chapters on the platform: ${grounding || "(official NEB syllabus)"}.`,
      },
    ] satisfies AIChatMessage[]);
    const start = reply.indexOf("{");
    const end = reply.lastIndexOf("}");
    if (start >= 0 && end > start) {
      const parsed = JSON.parse(reply.slice(start, end + 1)) as { title?: unknown; body?: unknown };
      if (typeof parsed.title === "string" && parsed.title.trim()) title = parsed.title.trim().slice(0, 60);
      if (typeof parsed.body === "string") body = parsed.body.trim();
    }
  } catch (err) {
    logger.warn("[study-awareness] Verner message failed", {
      error: err instanceof Error ? err.message : String(err),
    });
  }
  if (!body) {
    return { sent: false, subject, reason: "No message could be produced" };
  }

  await sendNotification(userId, {
    kind: "study_reminder",
    category: "curriculum",
    title,
    body,
    deepLink: `/class-11-notes/${subject}`,
    actionLabel: "Open notes",
  });
  await writeCursor(next);
  return { sent: true, subject, title };
}
