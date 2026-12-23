/**
 * Per-formula visual classification for the formula sheets: every line is
 * tagged so the UI can classify it (Equation / Definition / Rule / Note) and
 * border it accordingly. Pure and browser-safe (no `node:fs`, no DOM, no KaTeX)
 * so both prerendered static formula pages and `"use client"` components can
 * import it without pulling Node built-ins into client chunks.
 */
export type FormulaKind = "display" | "equation" | "definition" | "rule" | "note";

export interface ClassifiedFormulaLine {
  /** The original line, unchanged — annotations key on this exact string. */
  text: string;
  kind: FormulaKind;
  /** The inline `$…$` math segments found on the line (already delimited). */
  mathSpans: string[];
  /** True when the line carries a heading prefix. */
  heading: boolean;
}

const MATH_COMMAND_HINT =
  /\\(?:frac|dfrac|tfrac|sqrt|sum|int|prod|lim|ce|pu|alpha|beta|gamma|delta|epsilon|theta|lambda|mu|nu|pi|rho|sigma|tau|phi|chi|psi|omega|Delta|Omega|Sigma|Phi|Theta|Pi|Lambda|nabla|partial|hbar|ell|sin|cos|tan|cot|sec|csc|log|ln|exp|cdot|times|div|pm|mp|leq|geq|neq|approx|equiv|infty|rightarrow|leftarrow|Rightarrow|vec|hat|bar|dot|overline|underline|mathbb|mathrm|text|begin|end|left|right|binom|angle|perp|parallel|circ|degree|therefore)/;

const EQUATION_HINT = /=[^=]/;

const DEFINITION_HINT =
  /\b(?:defined as|is defined|defined by|means|means that|refers to|called|defined to be)\b/i;

const RULE_HINT =
  /\b(?:law of|law is|rule is|rule:|condition|must|always|never|only if|if and only if|proportional to|varies (?:directly|inversely)|conservation|conserved|holds when|applies when|given by|is given by|states that)\b/i;

const DISPLAY_ONLY = /^\$\$[\s\S]+\$\$$/;

/** Collect `$…$` / `$$…$$` spans in a line (display spans kept whole). */
function mathSpansOf(line: string): string[] {
  const spans: string[] = [];
  for (const match of line.matchAll(/\$\$[\s\S]+?\$\$|\$[^$\n]+?\$/g)) {
    spans.push(match[0]);
  }
  return spans;
}

/**
 * Classify one formula-sheet line. Order matters:
 *  1. headings stay headings (rendered as section titles, not cards)
 *  2. a line that is only `$$…$$` is display math (bordered formula card)
 *  3. a line with `$…$` spans or LaTeX commands is an equation
 *  4. prose defining a term ("X is defined as…") is a definition
 *  5. prose stating a law/rule/condition/equation is a rule
 *  6. everything else is a note.
 */
export function classifyFormulaLine(line: string): ClassifiedFormulaLine {
  const heading = line.startsWith("### ") || line.startsWith("## ") || line.startsWith("# ");
  const mathSpans = mathSpansOf(line);
  if (heading) return { text: line, kind: "note", mathSpans, heading: true };
  if (DISPLAY_ONLY.test(line.trim())) {
    return { text: line, kind: "display", mathSpans, heading: false };
  }
  if (mathSpans.length > 0 || MATH_COMMAND_HINT.test(line)) {
    return { text: line, kind: "equation", mathSpans, heading: false };
  }
  if (DEFINITION_HINT.test(line)) {
    return { text: line, kind: "definition", mathSpans, heading: false };
  }
  if (RULE_HINT.test(line) || EQUATION_HINT.test(line)) {
    return { text: line, kind: "rule", mathSpans, heading: false };
  }
  return { text: line, kind: "note", mathSpans, heading: false };
}
