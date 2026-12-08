import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { resolveDataPath } from "../utils/paths.js";
import { agnesComplete, type AIChatMessage } from "../ai/service.js";
import { sendNotification } from "./notification.service.js";
import { sendMail } from "../utils/mailer.js";
import { logger } from "../lib/logger.js";

/**
 * PYQ-aware Veer reminder (pre-warm).
 *
 * For one user: pick a previous-year question from the exam bank
 * (content/practice/questions/**), pre-generate Veer's full worked answer,
 * store it under the user's chat session, and only then push it with the
 * question + answer preview and a deep link to that chat. The notification
 * always carries an answer that already exists.
 */

const PYQ_ROOT = "practice/questions";
const SESSION_PREFIX = "pyq-aware";
const MAX_FILES = 60;

export interface PyqQuestion {
  /** Stable key: the content path without extension. */
  key: string;
  /** Subject folder the question came from (biology, physics, …). */
  subject: string;
  question: string;
  /** Authored solution when the bank has one. */
  solution?: string;
}

export interface PyqAwareResult {
  sent: boolean;
  reason?: string;
  subject?: string;
  questionKey?: string;
  sessionId?: string;
}

type BankFile = {
  title?: unknown;
  questions?: unknown;
};

/** Walk the bank (bounded) and group every structured question by subject. */
async function collectBySubject(): Promise<Map<string, PyqQuestion[]>> {
  const bySubject = new Map<string, PyqQuestion[]>();
  let total = 0;
  const walk = async (dir: string, depth: number, subject: string): Promise<void> => {
    if (depth > 5 || total >= MAX_FILES) return;
    const entries = await readdir(dir, { withFileTypes: true });
    for (const entry of entries) {
      if (total >= MAX_FILES) return;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        // class-11/biology/… → the first folder under the root is the subject.
        const nextSubject = subject || (depth === 1 ? entry.name : "");
        await walk(full, depth + 1, nextSubject);
        continue;
      }
      if (!entry.name.endsWith(".json") || !subject) continue;
      try {
        const parsed = JSON.parse(await readFile(full, "utf8")) as BankFile;
        const questions = Array.isArray(parsed.questions) ? parsed.questions : [];
        questions.forEach((q, i) => {
          if (q && typeof q === "object") {
            const rec = q as { question?: unknown; solution?: unknown };
            if (typeof rec.question === "string" && rec.question.trim()) {
              const list = bySubject.get(subject) ?? [];
              list.push({
                key: `${subject}/${path.relative(dir, full).split(path.sep).join("/")}#${i}`,
                subject,
                question: rec.question.trim(),
                solution: typeof rec.solution === "string" ? rec.solution : undefined,
              });
              bySubject.set(subject, list);
              total += 1;
            }
          }
        });
      } catch {
        // A single broken bank file must not stop the walk.
      }
    }
  };
  await walk(resolveDataPath(PYQ_ROOT), 0, "");
  return bySubject;
}

/**
 * 30-minute slot of the UTC day. Cron runs every 30 minutes; slot 0 is the
 * day's first push, so the rotation resets each day.
 */
export function slotOf(now = new Date()): number {
  return now.getUTCHours() * 2 + (now.getUTCMinutes() >= 30 ? 1 : 0);
}

/**
 * One subject after another: subject = slot % subjectCount, so with six
 * subjects each gets a turn every 3 hours, in a stable alphabetical order.
 */
export function subjectForSlot(subjects: string[], slot: number): string | null {
  if (subjects.length === 0) return null;
  const sorted = [...subjects].sort();
  return sorted[((slot % sorted.length) + sorted.length) % sorted.length];
}

/** Quiet hours in Nepal time: nothing is pushed from 23:00 until 03:30. */
export const QUIET_HOURS = { startMinutes: 23 * 60, endMinutes: 3 * 60 + 30 } as const;

/** True when `now` (UTC) falls inside the 23:00–03:30 Asia/Kathmandu window. */
export function isQuietHours(now = new Date()): boolean {
  // Asia/Kathmandu is UTC+05:45 (no DST).
  const nepalMinutes =
    (now.getUTCHours() * 60 + now.getUTCMinutes() + 5 * 60 + 45) % (24 * 60);
  const { startMinutes, endMinutes } = QUIET_HOURS;
  // The window crosses midnight (23:00 → 03:30).
  return nepalMinutes >= startMinutes || nepalMinutes < endMinutes;
}

/** Deterministic per user+slot so the same user gets one question per slot. */
function pickForUser(questions: PyqQuestion[], userId: string, slotKey: string): PyqQuestion | null {
  if (questions.length === 0) return null;
  let hash = 0;
  for (const ch of `${userId}:${slotKey}`) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return questions[hash % questions.length];
}

async function generateAnswer(q: PyqQuestion): Promise<string> {
  const messages: AIChatMessage[] = [
    {
      role: "system",
      content:
        "You are Veer, an NEB (Nepal) study tutor. Answer the past-year question fully: restate what is asked, give the complete step-by-step solution with reasoning, and end with the final answer and the marks it would earn. Use plain text with short headings; no greetings.",
    },
    { role: "user", content: q.question },
  ];
  const generated = (await agnesComplete(messages)).trim();
  if (generated) return generated;
  return q.solution?.trim() ?? "";
}

/**
 * Run the pre-warm for one user in one 30-minute slot. `alreadySent` is the
 * caller's persisted per-user+slot guard so a retry never double-pushes.
 */
export async function sendPyqAwareReminder(
  userId: string,
  opts: { alreadySent?: boolean; now?: Date } = {},
): Promise<PyqAwareResult> {
  if (opts.alreadySent) return { sent: false, reason: "Already sent this slot" };
  const now = opts.now ?? new Date();
  if (isQuietHours(now)) return { sent: false, reason: "Quiet hours (23:00–03:30 Nepal)" };
  const day = now.toISOString().slice(0, 10);
  const slot = slotOf(now);
  const bySubject = await collectBySubject();
  const subject = subjectForSlot([...bySubject.keys()], slot);
  if (!subject) return { sent: false, reason: "No PYQ questions available" };
  const picked = pickForUser(bySubject.get(subject) ?? [], userId, `${day}:${slot}`);
  if (!picked) return { sent: false, reason: `No ${subject} questions available` };

  let answer = "";
  try {
    answer = await generateAnswer(picked);
  } catch (err) {
    logger.warn("[pyq-reminder] answer generation failed, using authored solution", {
      questionKey: picked.key,
      error: err instanceof Error ? err.message : String(err),
    });
    answer = picked.solution?.trim() ?? "";
  }
  if (!answer) return { sent: false, reason: "No answer could be produced" };

  const subjectLabel = subject.charAt(0).toUpperCase() + subject.slice(1);
  const sessionId = `${SESSION_PREFIX}-${subject}-${day}-${slot}`;

  // Owner request: a push is word-limited, so the full Veer answer goes by
  // Gmail instead. Recipients come from PYQ_ANSWER_EMAILS (comma-separated,
  // no website/app account needed), falling back to the owner address.
  const recipients = answerRecipients();
  if (recipients.length > 0 && recipients.some((email) => email === userId.toLowerCase())) {
    const results = await Promise.all(
      recipients.map((to) =>
        sendMail({
          to,
          subject: `Veer solved a ${subjectLabel} PYQ`,
          html: answerHtml(subjectLabel, picked, answer),
          text: `Question:\n${picked.question}\n\nAnswer:\n${answer}`,
        }),
      ),
    );
    return { sent: results.some((mail) => mail.sent), subject, questionKey: picked.key, sessionId };
  }

  const preview = answer
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 2)
    .join(" ")
    .slice(0, 160);

  const result = await sendNotification(userId, {
    kind: "study_reminder",
    category: "curriculum",
    title: `Veer solved a ${subjectLabel} PYQ`,
    body: `${picked.question.slice(0, 120)}${picked.question.length > 120 ? "…" : ""} → ${preview}`,
    deepLink: `/chat?session=${encodeURIComponent(sessionId)}`,
    actionLabel: "Open answer",
    metadata: {
      sessionId,
      subject,
      question: picked.question,
      answer,
      questionKey: picked.key,
    },
  });

  return { sent: result.sent, subject, questionKey: picked.key, sessionId };
}

/**
 * Every address that receives the full answer by email: PYQ_ANSWER_EMAILS
 * (comma-separated, deduplicated, lowercased) plus the owner address when set.
 */
export function answerRecipients(): string[] {
  const raw = [
    process.env.PYQ_ANSWER_EMAILS ?? "",
    process.env.OWNER_EMAIL ?? "",
  ].join(",");
  const seen = new Set<string>();
  for (const part of raw.split(",")) {
    const email = part.trim().toLowerCase();
    if (email && email.includes("@")) seen.add(email);
  }
  return [...seen];
}

function escapeHtmlText(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * The full answer as plain email HTML: paragraphs are preserved exactly as
 * Veer wrote them (no truncation), with headings bolded. Kept deliberately
 * simple so LaTeX-heavy answers stay readable as text.
 */
function answerHtml(
  subjectLabel: string,
  picked: PyqQuestion,
  answer: string,
): string {
  const paragraphs = answer
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block) =>
      block.length < 80 && !/[.!?;:,]$/.test(block)
        ? `<h3 style="margin:18px 0 6px;font-size:15px;">${escapeHtmlText(block)}</h3>`
        : `<p style="margin:0 0 12px;line-height:1.7;white-space:pre-wrap;">${escapeHtmlText(block)}</p>`,
    )
    .join("\n");
  return `<!doctype html>
<html>
  <body style="margin:0;padding:24px;background:#f4f6fb;font-family:Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#111827;">
    <div style="max-width:680px;margin:0 auto;background:#ffffff;border:1px solid #e5e7eb;border-radius:14px;padding:26px 30px;">
      <div style="font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#2563eb;">
        Veer · ${escapeHtmlText(subjectLabel)} · NEB previous-year question
      </div>
      <h2 style="margin:10px 0 16px;font-size:18px;line-height:1.5;">${escapeHtmlText(picked.question)}</h2>
      <hr style="border:none;border-top:1px solid #e5e7eb;margin:16px 0;"/>
      ${paragraphs}
      <p style="margin:22px 0 0;font-size:12px;color:#9ca3af;">Full answer written by Veer and delivered by email because a notification only fits a couple of lines.</p>
    </div>
  </body>
</html>`;
}
