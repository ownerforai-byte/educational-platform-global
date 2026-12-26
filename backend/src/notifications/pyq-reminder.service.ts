import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";

/**
 * Shared helpers for the answer digest (subject-answer-digest.service.ts):
 * quiet hours, subject rotation, the Gmail recipient list and the
 * KaTeX/markdown email renderer. The 30-minute single-question job that
 * used to live here was replaced by the 15-minute subject digest.
 */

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

/**
 * Shared math macros (mirror of frontend/lib/content/katex.ts KATEX_MACROS):
 * terse, consistent authoring across subjects. Kept in sync by the renderer
 * test, which checks a few of them render.
 */
export const TEX_MACROS: Record<string, string> = {
  "\\R": "\\mathbb{R}",
  "\\N": "\\mathbb{N}",
  "\\Z": "\\mathbb{Z}",
  "\\Q": "\\mathbb{Q}",
  "\\C": "\\mathbb{C}",
  "\\oo": "\\infty",
  "\\abs": "\\left|#1\\right|",
  "\\norm": "\\left\\lVert#1\\right\\rVert",
  "\\ve": "\\vec{#1}",
  "\\vv": "\\boldsymbol{#1}",
  "\\dotp": "\\cdot",
  "\\cross": "\\times",
  "\\degree": "^{\\circ}",
  "\\half": "\\tfrac{1}{2}",
  "\\ee": "\\mathrm{e}",
  "\\ii": "\\mathrm{i}",
  "\\eps": "\\varepsilon",
  "\\ddt": "\\frac{\\mathrm{d}}{\\mathrm{d}t}",
  "\\ddx": "\\frac{\\mathrm{d}}{\\mathrm{d}x}",
  "\\ket": "\\left|#1\\right\\rangle",
  "\\bra": "\\left\\langle#1\\right|",
};

let mhchemLoaded = false;

/**
 * KaTeX with mhchem (chemistry: \ce{H2SO4}, \pu{...}) and the shared macros.
 * Errors render in red instead of throwing, so one bad fragment never costs
 * the whole answer.
 */
async function renderTex(tex: string, displayMode: boolean): Promise<string> {
  try {
    const katex = (await import("katex")) as unknown as {
      default?: { renderToString: (t: string, o?: object) => string };
      renderToString?: (t: string, o?: object) => string;
    };
    const render = katex.renderToString ?? katex.default?.renderToString;
    if (!render) return escapeHtmlText(tex);
    if (!mhchemLoaded) {
      // Registers \ce / \pu on the shared KaTeX instance (chemistry).
      await import("katex/contrib/mhchem" as string).catch(() => undefined);
      mhchemLoaded = true;
    }
    return render(tex, {
      displayMode,
      throwOnError: false,
      errorColor: "#ef4444",
      output: "html",
      strict: "ignore",
      trust: false,
      macros: TEX_MACROS,
    });
  } catch {
    return escapeHtmlText(tex);
  }
}

/**
 * Short bold terms (≤4 words) in a table cell are the exam's key terms, so
 * they get a highlight chip; long bold phrases stay plain bold. Runs on the
 * already-markdown-rendered cell (inlineMarkdown produced the <strong>).
 */
function highlightTerms(html: string): string {
  return html.replace(/<strong>([^<]+)<\/strong>/g, (match, inner: string) =>
    inner.trim().split(/\s+/).length <= 4
      ? `<strong style="background:#fef3c7;padding:0 3px;border-radius:3px;">${inner}</strong>`
      : match,
  );
}

/** Inline markdown (bold, italics, code, links, ==highlight==) with math left untouched. */
function inlineMarkdown(text: string): string {
  return escapeHtmlText(text)
    .replace(/`([^`]+)`/g, "<code style=\"background:#f3f4f6;border-radius:4px;padding:1px 5px;font-family:Consolas,Menlo,monospace;font-size:12px;\">$1</code>")
    .replace(/==([^=]+)==/g, "<mark style=\"background:#fef08a;padding:0 3px;border-radius:3px;\">$1</mark>")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/(^|[\s(])\*([^*\n]+)\*(?=[\s).,;:!?]|$)/g, "$1<em>$2</em>")
    .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, "<a href=\"$2\" style=\"color:#2563eb;\">$1</a>");
}

/** Cells of one table row: pipe-delimited, or tab-delimited when unpiped. */
function tableCells(line: string): string[] {
  const trimmed = line.trim();
  if (!trimmed.includes("|") && trimmed.includes("\t")) {
    return trimmed.split("\t").map((cell) => cell.trim());
  }
  const inner = trimmed.replace(/^\|/, "").replace(/\|$/, "");
  return inner.split("|").map((cell) => cell.trim());
}

/** A markdown table (header + `---` separator + rows) → styled HTML. */
async function renderTable(header: string, rows: string[]): Promise<string> {
  const headCells = await Promise.all(
    tableCells(header).map(
      async (cell) =>
        `<th style="padding:7px 10px;text-align:left;font-size:12px;background:#eff6ff;border:1px solid #dbeafe;color:#1e3a8a;">${await inlineWithMath(cell)}</th>`,
    ),
  );
  const head = headCells.join("");
  const bodyRows = await Promise.all(
    rows.map(async (row) => {
      const cells = (
        await Promise.all(
          tableCells(row).map(
            async (cell) =>
              `<td style="padding:7px 10px;font-size:13px;border:1px solid #e5e7eb;vertical-align:top;">${highlightTerms(await inlineWithMath(cell))}</td>`,
          ),
        )
      ).join("");
      return `<tr>${cells}</tr>`;
    }),
  );
  return `<div style="margin:12px 0;overflow-x:auto;"><table style="border-collapse:collapse;width:100%;"><thead><tr>${head}</tr></thead><tbody>${bodyRows.join("")}</tbody></table></div>`;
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
  let table: { header: string; rows: string[] } | null = null;

  const flushParagraph = async () => {
    if (paragraph.length === 0) return;
    const text = paragraph.join(" ");
    paragraph = [];
    html.push(`<p style="margin:0 0 12px;line-height:1.75;">${await inlineWithMath(text)}</p>`);
  };
  const flushList = async () => {
    if (!list) return;
    const tag = list.ordered ? "ol" : "ul";
    const items = await Promise.all(
      list.items.map(async (item) => `<li style="margin:2px 0;">${await inlineWithMath(item)}</li>`),
    );
    html.push(
      `<${tag} style="margin:0 0 12px;padding-left:22px;line-height:1.75;">${items.join("")}</${tag}>`,
    );
    list = null;
  };
  const flushTable = async () => {
    if (!table) return;
    html.push(await renderTable(table.header, table.rows));
    table = null;
  };

  for (const rawLine of lines) {
    const line = rawLine.trimEnd();
    const heading = /^(#{1,4})\s+(.*)$/.exec(line);
    const bullet = /^\s*[-*•]\s+(.*)$/.exec(line);
    const numbered = /^\s*\d+[.)]\s+(.*)$/.exec(line);
    const rule = /^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(line);
    const image = /^\s*!\[([^\]]*)\]\(([^)\s]+)\)\s*$/.exec(line);
    // Pipe tables, plus tab-separated rows (Veer often pastes those).
    const isTableRow = /^\s*\|.*\|\s*$/.test(line) || (line.includes("\t") && line.split("\t").filter((c) => c.trim()).length >= 2);
    const isTableRule =
      /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)+\|?\s*$/.test(line) ||
      /^\s*(-{2,}\s*\t\s*)+-{0,}\s*$/.test(line);

    if (!line.trim()) {
      await flushParagraph();
      await flushList();
      await flushTable();
    } else if (isTableRow || isTableRule) {
      await flushParagraph();
      await flushList();
      if (isTableRule) {
        // Separator only: it confirms the row already held as header.
      } else if (table) {
        table.rows.push(line);
      } else {
        // First row starts the table; the separator retargets it as header.
        table = { header: line, rows: [] };
      }
    } else if (heading) {
      await flushParagraph();
      await flushList();
      await flushTable();
      const size = heading[1].length <= 2 ? 16 : 14;
      html.push(`<h3 style="margin:18px 0 6px;font-size:${size}px;line-height:1.4;">${inlineMarkdown(heading[2])}</h3>`);
    } else if (rule) {
      await flushParagraph();
      await flushList();
      await flushTable();
      html.push('<hr style="border:none;border-top:1px solid #e5e7eb;margin:14px 0;"/>');
    } else if (image) {
      await flushParagraph();
      await flushList();
      await flushTable();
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
      await flushTable();
      const ordered = Boolean(numbered);
      if (!list || list.ordered !== ordered) await flushList();
      list ??= { ordered, items: [] };
      list.items.push((bullet ?? numbered)![1]);
    } else if (line.trimStart().startsWith(">")) {
      await flushParagraph();
      await flushList();
      await flushTable();
      html.push(`<blockquote style="margin:12px 0;padding:8px 14px;border-left:3px solid #93c5fd;background:#f8fafc;color:#374151;">${await inlineWithMath(line.replace(/^\s*>\s?/, ""))}</blockquote>`);
    } else {
      await flushList();
      await flushTable();
      paragraph.push(line.trim());
    }
  }
  await flushParagraph();
  await flushList();
  await flushTable();
  return html.join("\n");
}

/** LaTeX commands whose presence signals "this run is math, not prose". */
const MATH_COMMAND_RE =
  /\\(?:frac|dfrac|tfrac|sqrt|int|oint|sum|prod|lim|alpha|beta|gamma|delta|epsilon|theta|lambda|mu|pi|rho|sigma|tau|phi|psi|omega|Delta|Omega|Sigma|Phi|Theta|Pi|Lambda|nabla|partial|hbar|ell|sin|cos|tan|cot|sec|csc|arcsin|arccos|arctan|log|ln|exp|cdot|times|div|pm|mp|leq|geq|neq|approx|equiv|infty|to|rightarrow|leftarrow|Rightarrow|implies|triangle|square|angle|perp|parallel|degree|circ|therefore|because|forall|exists|emptyset|subset|subseteq|cup|cap|in|notin|langle|rangle|vec|hat|bar|dot|overline|underline|mathbb|mathbf|text|begin|end|left|right|binom|ce|pu)/;

/** Characters allowed inside a math run: digits, operators, brackets, units. */
const MATH_RUN_CORE = /[0-9+\-*/^_=<>≈(),{}\[\]|\s]/;

/**
 * Safety net for Veer's answers that contain LaTeX commands but no math
 * delimiters (the model occasionally writes `\frac{a}{b}` bare, which arrived
 * as unreadable text). Each maximal math-ish run containing a command is
 * wrapped in `$...$` so KaTeX renders it; prose is left untouched and runs
 * never cross a newline. Ported from frontend/lib/content/katex.ts.
 */
export function ensureMathDelimiters(text: string): string {
  if (!text) return text;
  if (/\$|\\\(|\\\[/.test(text)) return text;
  return text
    .split("\n")
    .map((line) => {
      if (!MATH_COMMAND_RE.test(line)) return line;
      let out = "";
      let i = 0;
      while (i < line.length) {
        const command = /\\[A-Za-z]+/.exec(line.slice(i));
        if (!command || command.index !== 0 || !MATH_COMMAND_RE.test(command[0])) {
          out += line[i];
          i += 1;
          continue;
        }
        let start = i;
        while (start > 0 && MATH_RUN_CORE.test(line[start - 1])) start -= 1;
        let end = i;
        let guard = 0;
        while (end < line.length && guard < 2000) {
          guard += 1;
          const ch = line[end];
          if (ch === "\\") {
            const next = /\\[A-Za-z]+/.exec(line.slice(end));
            if (next && MATH_COMMAND_RE.test(next[0])) {
              end += next[0].length;
              continue;
            }
            break;
          }
          if (MATH_RUN_CORE.test(ch)) {
            end += 1;
            continue;
          }
          if (/[A-Za-z]/.test(ch)) {
            let j = end;
            while (j < line.length && /[A-Za-z]/.test(line[j])) j += 1;
            const word = line.slice(end, j);
            const previousChar = line[end - 1] ?? "";
            const attachedToRun = end === i || !/\s/.test(previousChar);
            const allCapsLabel = /^[A-Z]{2,5}$/.test(word);
            if (word.length === 1 || attachedToRun || allCapsLabel) {
              end = j;
              continue;
            }
            break;
          }
          break;
        }
        const raw = line.slice(start, end);
        const leadSpace = (/^\s*/.exec(raw) ?? [""])[0];
        const trailSpace = (/\s*$/.exec(raw) ?? [""])[0];
        let run = raw.trim();
        let leadExtra = "";
        const leadPunct = /^[,;]+/.exec(run);
        if (leadPunct) {
          leadExtra = leadPunct[0];
          run = run.slice(leadPunct[0].length);
        }
        let trailExtra = "";
        const trailPunct = /[,;]+$/.exec(run);
        if (trailPunct) {
          trailExtra = trailPunct[0];
          run = run.slice(0, run.length - trailPunct[0].length);
        }
        if (run) {
          out = out.slice(0, out.length - (i - start)) + leadSpace + leadExtra + "$" + run + "$" + trailExtra + trailSpace;
          i = end;
        } else {
          out += line.slice(i, i + command[0].length);
          i += command[0].length;
        }
      }
      return out;
    })
    .join("\n");
}

/**
 * Inline text with ALL common LaTeX delimiters turned into KaTeX:
 * `$$…$$` and `\[…\]` display, `$…$` and `\(…\)` inline. Bare LaTeX runs
 * are wrapped first (ensureMathDelimiters). Everything else is markdown.
 */
async function inlineWithMath(text: string): Promise<string> {
  const parts = ensureMathDelimiters(text).split(/(\$\$[\s\S]+?\$\$|\\\[[\s\S]+?\\\]|\$[^$\n]+\$|\\\([\s\S]+?\\\))/g);
  const rendered: string[] = [];
  for (const part of parts) {
    if (!part) continue;
    if (part.startsWith("$$") && part.endsWith("$$") && part.length > 4) {
      rendered.push(`<span style="display:block;margin:8px 0;text-align:center;">${await renderTex(part.slice(2, -2), true)}</span>`);
    } else if (part.startsWith("\\[") && part.endsWith("\\]")) {
      rendered.push(`<span style="display:block;margin:8px 0;text-align:center;">${await renderTex(part.slice(2, -2), true)}</span>`);
    } else if (part.startsWith("\\(") && part.endsWith("\\)")) {
      rendered.push(await renderTex(part.slice(2, -2), false));
    } else if (part.startsWith("$") && part.endsWith("$") && part.length > 2) {
      rendered.push(await renderTex(part.slice(1, -1), false));
    } else {
      rendered.push(inlineMarkdown(part));
    }
  }
  return rendered.join("");
}

/** The full answer as a polished email (await for the KaTeX rendering). */
export async function answerHtml(
  subjectLabel: string,
  question: string,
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
        Verner · ${escapeHtmlText(subjectLabel)} · NEB previous-year question
      </div>
      <h2 style="margin:10px 0 16px;font-size:18px;line-height:1.5;">${await inlineWithMath(question)}</h2>
      <hr style="border:none;border-top:1px solid #e5e7eb;margin:16px 0;"/>
      ${paragraphs}
      <p style="margin:22px 0 0;font-size:12px;color:#9ca3af;">Full answer written by Verner and delivered by email because a notification only fits a couple of lines.</p>
    </div>
  </body>
</html>`;
}
