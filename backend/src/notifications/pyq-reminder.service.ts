import { readdir, readFile } from "node:fs/promises";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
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
    // Rendered once: every recipient gets the same polished document.
    const html = await answerHtml(subjectLabel, picked, answer);
    const results = await Promise.all(
      recipients.map((to) =>
        sendMail({
          to,
          subject: `Veer solved a ${subjectLabel} PYQ`,
          html,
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

/** Only static shape/text SVG elements survive into an email. */
const SAFE_SVG_TAGS = new Set([
  "svg", "g", "title", "desc", "path", "rect", "circle", "ellipse", "line",
  "polyline", "polygon", "text", "tspan",
]);
const FORBIDDEN_SVG = /<script|<style|<foreignObject|<iframe|<object|<embed|<image|<use\b|<a\b|<defs|<marker|<linearGradient|<radialGradient|<pattern|<clipPath|<mask|<animate|url\(\s*#|javascript:|\son[a-z]+\s*=/i;

function isSafeSvgMarkup(svg: string): boolean {
  if (!svg.trim().startsWith("<svg") || FORBIDDEN_SVG.test(svg)) return false;
  for (const match of svg.matchAll(/<\/?([A-Za-z][\w:-]*)/g)) {
    if (!SAFE_SVG_TAGS.has(match[1])) return false;
  }
  return true;
}

let cachedKatexCss: string | null = null;

/**
 * KaTeX's stylesheet for the email head, resolved from the installed package
 * (min.css next to dist). Empty when the package isn't present, in which case
 * the math still shows as plain (styled-span) text.
 */
export function katexCss(): string {
  if (cachedKatexCss !== null) return cachedKatexCss;
  try {
    const require = createRequire(import.meta.url);
    const entry = require.resolve("katex");
    const root = path.dirname(path.dirname(entry)); // dist/katex.js → package root
    cachedKatexCss = readFileSync(path.join(root, "dist", "katex.min.css"), "utf8");
  } catch {
    cachedKatexCss = "";
  }
  return cachedKatexCss;
}

/** KaTeX when available (workspace dependency); the raw TeX otherwise. */
async function renderTex(tex: string, displayMode: boolean): Promise<string> {
  try {
    const katex = (await import("katex")) as unknown as {
      default?: { renderToString: (t: string, o?: object) => string };
      renderToString?: (t: string, o?: object) => string;
    };
    const render = katex.renderToString ?? katex.default?.renderToString;
    if (!render) return escapeHtmlText(tex);
    return render(tex, { displayMode, throwOnError: false, output: "html", strict: "ignore" });
  } catch {
    return escapeHtmlText(tex);
  }
}

/** Inline markdown (bold, italics, code, links) with math left untouched. */
function inlineMarkdown(text: string): string {
  return escapeHtmlText(text)
    .replace(/`([^`]+)`/g, "<code style=\"background:#f3f4f6;border-radius:4px;padding:1px 5px;font-family:Consolas,Menlo,monospace;font-size:12px;\">$1</code>")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/(^|[\s(])\*([^*\n]+)\*(?=[\s).,;:!?]|$)/g, "$1<em>$2</em>")
    .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, "<a href=\"$2\" style=\"color:#2563eb;\">$1</a>");
}

/**
 * One answer body → polished email HTML:
 *  - `$…$` / `$$…$$` render through KaTeX,
 *  - ```svg fences become inline (allowlisted) diagrams,
 *  - ``` math fences and inline code stay monospace,
 *  - ![alt](url) figures become images, or a labelled Google Images link,
 *  - headings, lists, quotes, rules and bold/italic markdown are kept.
 */
export async function renderAnswerHtml(answer: string): Promise<string> {
  const blocks = answer.replace(/\r\n/g, "\n").split(/```/);
  // Even segments are prose; odd segments are fenced code: svg / math / text.
  const out: string[] = [];

  for (let index = 0; index < blocks.length; index += 1) {
    const segment = blocks[index];
    if (index % 2 === 1) {
      const newline = segment.indexOf("\n");
      const lang = (newline === -1 ? segment : segment.slice(0, newline)).trim().toLowerCase();
      const body = (newline === -1 ? "" : segment.slice(newline + 1)).trim();
      if (lang.startsWith("svg") && isSafeSvgMarkup(body)) {
        out.push(`<div style="margin:14px 0;text-align:center;">${body}</div>`);
      } else if (lang === "math" || lang === "latex" || lang === "tex") {
        out.push(`<div style="margin:12px 0;overflow-x:auto;text-align:center;">${await renderTex(body, true)}</div>`);
      } else {
        out.push(`<pre style="margin:12px 0;padding:10px 12px;background:#f6f8fa;border-radius:8px;overflow-x:auto;font-family:Consolas,Menlo,monospace;font-size:12px;">${escapeHtmlText(body)}</pre>`);
      }
      continue;
    }
    out.push(await renderProse(segment));
  }
  return out.join("\n");
}

async function renderProse(prose: string): Promise<string> {
  const lines = prose.split("\n");
  const html: string[] = [];
  let paragraph: string[] = [];
  let list: { ordered: boolean; items: string[] } | null = null;

  const flushParagraph = async () => {
    if (paragraph.length === 0) return;
    const text = paragraph.join(" ");
    paragraph = [];
    html.push(`<p style="margin:0 0 12px;line-height:1.75;">${await inlineWithMath(text)}</p>`);
  };
  const flushList = () => {
    if (!list) return;
    const tag = list.ordered ? "ol" : "ul";
    html.push(
      `<${tag} style="margin:0 0 12px;padding-left:22px;line-height:1.75;">${list.items
        .map((item) => `<li style="margin:2px 0;">${inlineMarkdown(item)}</li>`)
        .join("")}</${tag}>`,
    );
    list = null;
  };

  for (const rawLine of lines) {
    const line = rawLine.trimEnd();
    const heading = /^(#{1,4})\s+(.*)$/.exec(line);
    const bullet = /^\s*[-*•]\s+(.*)$/.exec(line);
    const numbered = /^\s*\d+[.)]\s+(.*)$/.exec(line);
    const rule = /^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(line);
    const image = /^\s*!\[([^\]]*)\]\(([^)\s]+)\)\s*$/.exec(line);

    if (!line.trim()) {
      await flushParagraph();
      flushList();
    } else if (heading) {
      await flushParagraph();
      flushList();
      const size = heading[1].length <= 2 ? 16 : 14;
      html.push(`<h3 style="margin:18px 0 6px;font-size:${size}px;line-height:1.4;">${inlineMarkdown(heading[2])}</h3>`);
    } else if (rule) {
      await flushParagraph();
      flushList();
      html.push('<hr style="border:none;border-top:1px solid #e5e7eb;margin:14px 0;"/>');
    } else if (image) {
      await flushParagraph();
      flushList();
      const [, alt, src] = image;
      const safeAlt = escapeHtmlText(alt || "Diagram");
      if (/^https?:\/\//i.test(src) && /\.(png|jpe?g|gif|webp|svg)(\?|$)/i.test(src)) {
        html.push(`<div style="margin:14px 0;text-align:center;"><img src="${escapeHtmlText(src)}" alt="${safeAlt}" style="max-width:100%;border-radius:8px;"/><div style="font-size:12px;color:#6b7280;margin-top:4px;">${safeAlt}</div></div>`);
      } else {
        // Not a direct image file (e.g. a Google Images link) → a labelled button.
        html.push(`<div style="margin:14px 0;"><a href="${escapeHtmlText(src)}" style="display:inline-block;padding:8px 14px;border-radius:10px;background:#eff6ff;color:#2563eb;font-size:13px;font-weight:600;text-decoration:none;">🖼 ${safeAlt}</a></div>`);
      }
    } else if (bullet || numbered) {
      await flushParagraph();
      const ordered = Boolean(numbered);
      if (!list || list.ordered !== ordered) flushList();
      list ??= { ordered, items: [] };
      list.items.push((bullet ?? numbered)![1]);
    } else if (line.trimStart().startsWith(">")) {
      await flushParagraph();
      flushList();
      html.push(`<blockquote style="margin:12px 0;padding:8px 14px;border-left:3px solid #93c5fd;background:#f8fafc;color:#374151;">${inlineMarkdown(line.replace(/^\s*>\s?/, ""))}</blockquote>`);
    } else {
      flushList();
      paragraph.push(line.trim());
    }
  }
  await flushParagraph();
  flushList();
  return html.join("\n");
}

/** Inline text: `$…$` math via KaTeX, everything else as markdown. */
async function inlineWithMath(text: string): Promise<string> {
  const parts = text.split(/(\$\$[^$]+\$\$|\$[^$\n]+\$)/g);
  const rendered: string[] = [];
  for (const part of parts) {
    if (part.startsWith("$$") && part.endsWith("$$") && part.length > 4) {
      rendered.push(`<span style="display:block;margin:8px 0;text-align:center;">${await renderTex(part.slice(2, -2), true)}</span>`);
    } else if (part.startsWith("$") && part.endsWith("$") && part.length > 2) {
      rendered.push(await renderTex(part.slice(1, -1), false));
    } else {
      rendered.push(inlineMarkdown(part));
    }
  }
  return rendered.join("");
}

/** The full answer as a polished email (await for the KaTeX rendering). */
async function answerHtml(
  subjectLabel: string,
  picked: PyqQuestion,
  answer: string,
): Promise<string> {
  const paragraphs = await renderAnswerHtml(answer);
  return `<!doctype html>
<html>
  <head>
    <meta charset="utf-8"/>
    <meta name="viewport" content="width=device-width,initial-scale=1"/>
    <!-- KaTeX markup is meaningless without its stylesheet, so it travels
         with the email; clients that strip <style> still show the text. -->
    <style>${katexCss()}</style>
  </head>
  <body style="margin:0;padding:24px;background:#f4f6fb;font-family:Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#111827;">
    <div style="max-width:680px;margin:0 auto;background:#ffffff;border:1px solid #e5e7eb;border-radius:14px;padding:26px 30px;">
      <div style="font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#2563eb;">
        Veer · ${escapeHtmlText(subjectLabel)} · NEB previous-year question
      </div>
      <h2 style="margin:10px 0 16px;font-size:18px;line-height:1.5;">${await inlineWithMath(picked.question)}</h2>
      <hr style="border:none;border-top:1px solid #e5e7eb;margin:16px 0;"/>
      ${paragraphs}
      <p style="margin:22px 0 0;font-size:12px;color:#9ca3af;">Full answer written by Veer and delivered by email because a notification only fits a couple of lines.</p>
    </div>
  </body>
</html>`;
}
