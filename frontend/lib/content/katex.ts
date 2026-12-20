import type { KatexOptions } from "katex";
import katex from "katex";
import "katex/contrib/mhchem";

/**
 * Common LaTeX commands used by the stream repair in [sanitizeMathContent]:
 * only a fragment that completes into one of these (or is exactly one of
 * these) is glued back together; anything unknown is left for KaTeX.
 */
const LATEX_COMMANDS = new Set<string>([
  "frac", "dfrac", "tfrac", "sqrt", "text", "textbf", "textit", "mathrm",
  "mathbf", "mathit", "mathsf", "mathbb", "mathcal", "operatorname", "left",
  "right", "begin", "end", "cdot", "times", "div", "pm", "mp", "cup", "cap",
  "subset", "subseteq", "supset", "supseteq", "in", "notin", "ni", "infty",
  "alpha", "beta", "gamma", "delta", "epsilon", "varepsilon", "zeta", "eta",
  "theta", "iota", "kappa", "lambda", "mu", "nu", "xi", "pi", "rho", "sigma",
  "tau", "upsilon", "phi", "varphi", "chi", "psi", "omega", "Gamma", "Delta",
  "Theta", "Lambda", "Xi", "Pi", "Sigma", "Upsilon", "Phi", "Psi", "Omega",
  "sum", "prod", "int", "oint", "lim", "log", "ln", "exp", "sin", "cos", "tan",
  "sec", "csc", "cot", "arcsin", "arccos", "arctan", "sinh", "cosh", "tanh",
  "le", "leq", "ge", "geq", "ne", "neq", "approx", "equiv", "sim", "propto",
  "to", "rightarrow", "leftarrow", "Rightarrow", "Leftarrow", "leftrightarrow",
  "Leftrightarrow", "implies", "mapsto", "forall", "exists", "neg", "land",
  "lor", "therefore", "because", "vec", "hat", "bar", "tilde", "dot", "ddot",
  "overline", "underline", "overbrace", "underbrace", "quad", "qquad",
  "partial", "nabla", "circ", "degree", "langle", "rangle", "lvert", "rvert",
  "lVert", "rVert", "binom", "choose", "overline", "boxed", "cancel", "color",
  "space", "hspace", "vspace", "nonumber", "notag", "tag",
]);

/**
 * Shared KaTeX macros available to every math expression on the platform.
 * Keeps authoring terse and consistent across subjects.
 */
export const KATEX_MACROS: Record<string, string> = {
  // ── Number sets / logic ────────────────────────────────────────────────
  "\\R": "\\mathbb{R}",
  "\\N": "\\mathbb{N}",
  "\\Z": "\\mathbb{Z}",
  "\\Q": "\\mathbb{Q}",
  "\\C": "\\mathbb{C}",
  "\\oo": "\\infty",
  // ── Set notation ───────────────────────────────────────────────────────
  // \\set{x}{x > 0}  →  { x | x > 0 }
  "\\set": "\\left\\{\\,#1\\;\\middle|\\;#2\\,\\right\\}",
  "\\card": "\\left|#1\\right|",
  "\\pow": "\\mathcal{P}\\!\\left(#1\\right)",
  // ── Calculus ───────────────────────────────────────────────────────────
  "\\dd": "\\mathrm{d}",
  "\\dx": "\\,dx",
  "\\dt": "\\,dt",
  // \\limto{x}{0}  →  lim_{x → 0}
  "\\limto": "\\lim_{#1 \\to #2}",
  // ── Linear algebra / determinants ──────────────────────────────────────
  "\\tr": "\\operatorname{tr}",
  "\\rank": "\\operatorname{rank}",
  "\\adj": "\\operatorname{adj}",
  "\\diag": "\\operatorname{diag}",
  "\\T": "^{\\mathsf{T}}",
  "\\inv": "^{-1}",
  "\\orth": "^{\\perp}",
  // ── Vectors (existing) + misc science ─────────────────────────────────
  "\\abs": "\\left|#1\\right|",
  "\\norm": "\\left\\lVert#1\\right\\rVert",
  // ── Vectors ────────────────────────────────────────────────────────────
  "\\ve": "\\vec{#1}",
  "\\vv": "\\boldsymbol{#1}",
  // Unit vectors along the coordinate axes
  "\\uvi": "\\hat{\\imath}",
  "\\uvj": "\\hat{\\jmath}",
  "\\uvk": "\\hat{k}",
  "\\dotp": "\\cdot",
  "\\cross": "\\times",
  // \\proj{u}{v}  →  proj_u v
  "\\proj": "\\text{proj}_{#1}\\,#2",
  "\\unit": "\\,\\mathrm{#1}",
  "\\degree": "^{\\circ}",
  "\\half": "\\tfrac{1}{2}",
  "\\ee": "\\mathrm{e}",
  "\\ii": "\\mathrm{i}",
  "\\eps": "\\varepsilon",
  // ── Physics specific additions ─────────────────────────────────────────
  "\\ddt": "\\frac{\\mathrm{d}}{\\mathrm{d}t}",
  "\\ddx": "\\frac{\\mathrm{d}}{\\mathrm{d}x}",
  "\\partialt": "\\frac{\\partial}{\\partial t}",
  "\\partialx": "\\frac{\\partial}{\\partial x}",
  "\\ket": "\\left|#1\\right\\rangle",
  "\\bra": "\\left\\langle#1\\right|",
  // NOTE: no self-referential macros (`"\\hbar": "\\hbar"`, `"\\ln": "\\ln"`):
  // KaTeX expands macros recursively, so a macro that expands to itself hits
  // "Too many expansions" and the whole expression renders as an error. Those
  // commands are native to KaTeX and need no macro entry.
};

export const KATEX_OPTIONS: KatexOptions & { macros: Record<string, string> } = {
  throwOnError: false,
  strict: false,
  errorColor: "#ef4444",
  trust: false,
  output: "htmlAndMathml",
  macros: KATEX_MACROS,
};

/**
 * Repairs export/JSON escaping where LaTeX commands arrive with repeated
 * backslashes (for example `\\circ` instead of `\circ`).
 * Also sanitizes stray backslashes that are not part of valid commands.
 */
/**
 * Every direct `katex.render` / `renderToString` call must run through this
 * (or `renderKatexHtml`) so JSON double-escaping is repaired consistently.
 */
export function prepareKatexExpression(expression: string): string {
  return normalizeLatexExpression(expression);
}

/** Named HTML entities that appear inside exported math (KaTeX reads the real character). */
const MATH_ENTITIES: Record<string, string> = {
  sqrt: "√", sup2: "²", sup3: "³", nbsp: " ", deg: "°", times: "×", divide: "÷",
  plusmn: "±", minus: "−", theta: "θ", alpha: "α", beta: "β", gamma: "γ",
  delta: "δ", lambda: "λ", mu: "μ", pi: "π", sigma: "σ", omega: "ω", phi: "φ",
  le: "≤", ge: "≥", ne: "≠", asymp: "≈", infin: "∞", rarr: "→", larr: "←",
  harr: "↔", rArr: "⇒", hArr: "⇔", frac12: "½", frac14: "¼", frac34: "¾",
  ndash: "–", mdash: "—", hellip: "…", prime: "′", Prime: "″", ang: "∠",
  perp: "⊥", there4: "∴", sum: "∑", int: "∫", part: "∂", nabla: "∇",
};

/**
 * Decode HTML entities that leaked into math (`&#178;` → ², `&theta;` → θ).
 * KaTeX renders the real characters, but chokes on the raw entity text.
 */
function decodeMathEntities(expr: string): string {
  if (!expr.includes("&")) return expr;
  return expr
    .replace(/&#x([0-9a-f]+);/gi, (_, hex: string) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec: string) => String.fromCodePoint(Number(dec)))
    .replace(/&([A-Za-z][A-Za-z0-9]*);/g, (whole, name: string) => MATH_ENTITIES[name] ?? whole);
}

/**
 * The command a mangled fragment belongs to: the fragment itself when it is a
 * known command, else the one known command that is the fragment plus the
 * single character the control code replaced (`rac` → `frac`, `ar` → `bar`).
 */
function commandForFragment(fragment: string): string | null {
  if (LATEX_COMMANDS.has(fragment)) return fragment;
  for (const command of LATEX_COMMANDS) {
    if (command.length === fragment.length + 1 && command.endsWith(fragment)) return command;
  }
  return null;
}

/**
 * Control characters in math mean a backslash was lost or a letter was
 * replaced in an earlier export (`\frac` → form-feed + "rac", `\bar` →
 * backslash + backspace + "ar"). Rebuild the command, then drop what is left.
 */
function repairLostBackslashes(expr: string): string {
  const CTRL = "\\u0000-\\u0008\\u000b\\u000c\\u000e-\\u001f";
  const ctrlRe = new RegExp(`[${CTRL}]`);
  if (!ctrlRe.test(expr)) return expr;
  return expr
    // backslash + control + letters: the control code ate a letter of the command
    .replace(new RegExp(`\\\\[${CTRL}]+([A-Za-z]+)`, "g"), (_m, word: string) => {
      const command = commandForFragment(word);
      return command ? `\\${command}` : `\\${word}`;
    })
    // control + letters: the control code ate the backslash
    .replace(new RegExp(`[${CTRL}]+([A-Za-z]+)`, "g"), (_m, word: string) => {
      const command = commandForFragment(word);
      return command ? `\\${command}` : word;
    })
    .replace(new RegExp(`[${CTRL}]`, "g"), "");
}

/** A complete `\begin{env}…\end{env}` block (matrix, aligned, cases, array…). */
const ENV_BLOCK_RE = /\\begin\{([A-Za-z*]+)\}[\s\S]*?\\end\{\1\}/g;

/**
 * Collapse double-escaped commands (`\\theta` → `\theta`) OUTSIDE math
 * environments. Inside one, a double backslash is a row break: collapsing
 * `\\b_1` to `\b_1` deletes the break and leaves the undefined command `\b`,
 * which is why every compact matrix (no space after `\\`) rendered as a red
 * KaTeX error.
 */
function collapseDoubleEscapedCommands(input: string): string {
  const outside = (chunk: string) => chunk.replace(/\\\\([A-Za-z][A-Za-z0-9]*)/g, "\\$1");
  let out = "";
  let last = 0;
  for (const match of input.matchAll(ENV_BLOCK_RE)) {
    const index = match.index ?? 0;
    out += outside(input.slice(last, index)) + match[0];
    last = index + match[0].length;
  }
  return out + outside(input.slice(last));
}

export function normalizeLatexExpression(expression: string): string {
  if (!expression) return expression;

  // 0. Export damage first: HTML entities and control characters standing in
  //    for ², √, θ and lost backslashes (see the helpers above).
  expression = repairLostBackslashes(decodeMathEntities(expression));

  // 1. Fix triple+ backslashes -> single
  let result = expression.replace(/\\{3,}(?=[A-Za-z])/g, "\\");
  
  // 2. Collapse double-escaped command names from JSON/export (\\theta → \theta).
  //    Row breaks inside environments are left alone (see the helper).
  result = collapseDoubleEscapedCommands(result);
  
  // 3. Remove only truly stray backslashes. `\\` pairs (row breaks) are
  // consumed atomically so they are never dissected; commands and non-letter
  // escapes like `\,`, `\{`, `\%`, `\|` survive. Stripping those broke
  // rendering of well-formed LaTeX (and turned `\\=` into a broken `\=`).
  result = result.replace(/(\\\\)|\\(?![A-Za-z\s,;:!{}|$%&#_./-])/g, "$1");
  
  return result;
}

/**
 * Sanitizes the content of a math block to ensure that stray characters
 * that would break rendering or look like raw code are handled.
 * This prevents displaying ; @ # % ^ & * / > { } ] [ \ | as raw text
 * if they are part of the math expression that KaTeX can't parse well.
 */
export function sanitizeMathContent(content: string): string {
  // 1. Normalize backslashes first
  let cleanContent = normalizeLatexExpression(content);

  // 1b. Repair a command cut in half by streaming, e.g. `\tfra` + `c{...}`
  // (a partial chunk glued onto the rest of its own command): the shorter
  // prefix must be a prefix of the longer word, and the longer word must be a
  // real LaTeX command. Unknown fragments are left alone for KaTeX to report.
  cleanContent = cleanContent.replace(
    /\\([a-zA-Z]{2,})\s*([a-zA-Z])(?![a-zA-Z])/g,
    (whole, head: string, next: string) => {
      // Never split a command that is already complete (`\dotp` must not
      // become `\dot`); only glue a fragment that continues into a real one.
      if (LATEX_COMMANDS.has(head)) return whole;
      const joined = head + next;
      if (!LATEX_COMMANDS.has(joined)) return whole;
      return `\\${joined}`;
    },
  );
  
  // 2. Remove stray caret signs (^) that are not followed by a valid argument
  // In LaTeX, ^ is a superscript operator. It usually needs { } or a char after it.
  // If it's at the end, or followed by whitespace/invalid chars, remove it.
  // We look for ^ that is NOT followed by {, alphanum, or common math symbols
  cleanContent = cleanContent.replace(/\^(?![{a-zA-Z0-9~\\])/, "");
  
  // 3. Remove stray subscripts (_) if not followed by valid content
  cleanContent = cleanContent.replace(/_(?![{a-zA-Z0-9~\\])/g, "");
  
  // 4. Handle common "leak" characters that shouldn't be raw in math mode
  // If we see ; @ # & * / > < | that are not part of a command, they might be
  // accidental inputs. In strict math mode, these often cause parse errors
  // which render as red text.
  // Since we can't perfectly distinguish "intended literal text" from "garbage"
  // without context, we will rely on KaTeX's throwOnError: false to handle
  // most cases, but we can strip obvious garbage if it's not inside \text{}.
  
  // Heuristic: If the line contains a lot of special chars but no backslashes,
  // it might be plain text accidentally put in math delimiters.
  // However, for now, we just return the cleaned content.
  
  return cleanContent;
}

/**
 * Normalizes math delimiters that remark-math does not understand natively
 * into its `$` / `$$` forms. Code fences and inline code are left untouched
 * so snippets keep their literal backslashes.
 * Also ensures that stray delimiters are cleaned up.
 */
export function normalizeMathDelimiters(text: string): string {
  if (!text) return text;
  
  // Split by code blocks to avoid touching them
  const segments = text.split(/(`[^`\n]*`|```[\s\S]*?```)/g);
  
  return segments
    .map((segment) => {
      if (!segment) return segment;
      if (segment.startsWith("`")) return segment;
      
      let normalized = segment;

      // Multi-line display bodies ($$ ... $$, converted \[ ... \] / \$ ... \$)
      // MUST keep the $$ fences on their own lines: remark-math's flow parser
      // only closes a $$ block at a line start, so gluing "$$\begin{aligned}"
      // onto one line breaks parsing — the aligned/matrix/cases environment is
      // then never opened and every & and \\ inside renders as a KaTeX error
      // (owner report 2026-10-27: "step by step derivations… katex and latex
      // should work properly"). Single-line bodies stay compact as before.
      const displayMath = (body: string): string => {
        const clean = sanitizeMathContent(String(body).trim());
        return clean.includes("\n") ? `$$\n${clean}\n$$` : `$$${clean}$$`;
      };

      // Replace \[ ... \] / \( ... \) / \$ ... \$ — sanitize bodies so export
      // double-escaping is fixed before remark-math sees the delimiters.
      normalized = normalized.replace(/\\\[((?:.|\n)*?)\\\]/g, (_m, body) =>
        displayMath(body),
      );

      normalized = normalized.replace(/\\\(((?:.|\n)*?)\\\)/g, (_m, body) =>
        `$${sanitizeMathContent(String(body).trim())}$`,
      );

      normalized = normalized.replace(/\\\$([\s\S]*?)\\\$/g, (_m, body) =>
        displayMath(body),
      );

      // Block math, then inline (blocks first so $$ pairs are not split).
      normalized = normalized.replace(
        /\$\$([\s\S]*?)\$\$/g,
        (_m, body) => displayMath(body),
      );

      normalized = normalized.replace(
        /(?<!\$)\$(?!\$)((?:\\.|[^$\\])+)\$/g,
        (_m, body) => `$${sanitizeMathContent(String(body).trim())}$`,
      );

      // 4b. Merge a span that is only a dangling script into the span before
      // it: "$x_1$$^2$" came from a superscript written outside its span, and
      // KaTeX cannot render "^2" without a base. Merging keeps the base.
      normalized = normalized.replace(
        /\$([^$\n]+)\$(\$[\^_][^$\n]*\$)/g,
        (_m, base: string, script: string) => `$${base}${script.slice(1, -1)}$`,
      );

      // 5. Handle stray single $ that are not part of a valid math block
      // This is tricky. If we have $x$ y $z$, it's fine.
      // If we have $x y$, it might be treated as text.
      // We'll assume that if there's an odd number of $, the last one is stray.
      // This is a best-effort heuristic.
      
      // Count non-escaped $
      const dollarCount = (normalized.match(/(?<!\\)\$/g) || []).length;
      if (dollarCount % 2 !== 0) {
        // If odd, remove the last stray $
        const lastDollarIndex = normalized.lastIndexOf('$');
        if (lastDollarIndex !== -1) {
           // Check if it's not part of a $$ pair
           // This logic is complex, so we just leave it for now
           // Or we can try to balance it
        }
      }
      
      return normalized;
    })
    .join("");
}

/** Normalized raw LaTeX → static HTML (client or SSR). */
export function renderKatexHtml(expression: string, displayMode = false): string {
  return katex.renderToString(prepareKatexExpression(expression), {
    ...KATEX_OPTIONS,
    displayMode,
    throwOnError: false,
  });
}

/** LaTeX commands whose presence signals "this run is math, not prose". */
const MATH_COMMAND_RE =
  /\\(?:frac|dfrac|tfrac|sqrt|int|oint|sum|prod|lim|alpha|beta|gamma|delta|epsilon|theta|lambda|mu|pi|rho|sigma|tau|phi|psi|omega|Delta|Omega|Sigma|Phi|Theta|Pi|Lambda|nabla|partial|hbar|ell|sin|cos|tan|cot|sec|csc|arcsin|arccos|arctan|log|ln|exp|cdot|times|div|pm|mp|leq|geq|neq|approx|equiv|infty|to|rightarrow|leftarrow|Rightarrow|implies|triangle|square|angle|perp|parallel|degree|circ|therefore|because|forall|exists|emptyset|subset|subseteq|cup|cap|in|notin|langle|rangle|vec|hat|bar|dot|overline|underline|mathbb|mathbf|text|begin|end|left|right|binom)/;

/**
 * Characters allowed inside a math run between commands: digits, operators,
 * brackets/braces, primes, sub/superscript markers, units like m/s, and spaces
 * separating them. Prose words (2+ letters after a space) terminate a run.
 */
const MATH_RUN_CORE = /[0-9+\-*/^_=<>≈(),{}\[\]|\s]/;

/**
 * Safety net for agent-written solutions that contain LaTeX commands but no
 * math delimiters (the model occasionally writes `\frac{a}{b}` bare). Each
 * maximal math-ish run containing a command is wrapped in `$...$` so the
 * KaTeX pipeline renders it; surrounding prose is left untouched. Runs never
 * cross a newline. Applied ONLY to agent-solution surfaces (chapter Post),
 * never to the global note pipeline, so authored notes keep full control.
 */
export function ensureMathDelimiters(text: string): string {
  if (!text) return text;
  // Already delimited (any real math delimiter present) → pipeline handles it.
  if (/\$|\\\(|\\\[/.test(text)) return text;

  const lines = text.split("\n");
  return lines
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
        // A command starts a candidate run; extend left over math-ish chars.
        let start = i;
        while (start > 0 && MATH_RUN_CORE.test(line[start - 1])) start -= 1;
        // Extend right: commands with balanced-brace args, single-letter
        // variables, digits, operators; stop at prose words (2+ letters).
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
            // Single letter directly attached (mc, mgh, x2) or a one-letter
            // variable after a command is math; a 2+ letter word following
            // whitespace is prose and terminates the run — except ALL-CAPS
            // labels (\triangle ABC), which are math identifiers.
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
        // Keep separators that slipped into the run edges as plain text.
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
          // Drop the characters the left-extension overlaps — they are already
          // in `out` (spaces, commas) or they would be emitted twice.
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
