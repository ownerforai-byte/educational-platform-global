import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import remarkRehype from "remark-rehype";
import rehypeRaw from "rehype-raw";
import rehypeSanitize, { defaultSchema } from "rehype-sanitize";
import type { Schema } from "hast-util-sanitize";
import rehypeHighlight from "rehype-highlight";
import rehypeKatex from "rehype-katex";
import rehypeStringify from "rehype-stringify";
// Side-effect: registers \ce{...} / \pu{...} chemistry macros on the shared
// KaTeX instance used by rehype-katex (and lib/content/renderers.tsx).
import "katex/contrib/mhchem";
import "katex/dist/katex.min.css";
import "highlight.js/styles/github-dark.css";
import { KATEX_OPTIONS, normalizeMathDelimiters } from "@/lib/content/katex";
import { normalizeCalloutBlocks, remarkEduCallouts } from "@/lib/content/callouts";
import {
  SVG_SANITIZE_ATTRIBUTES,
  SVG_SANITIZE_TAGS,
  remarkVisuals,
} from "@/lib/content/visuals";
import { ARTIFACT_ELEMENT, remarkArtifacts } from "@/lib/content/artifacts";

/**
 * Universal note rendering pipeline — the single system every incoming note
 * goes through, regardless of source or content type.
 *
 * Supported out of the box:
 *  - Markdown: headings, lists, links, images, blockquotes
 *  - GFM: tables, strikethrough, task lists, autolinks
 *  - Math: `$...$`, `$$...$$`, `\(...\)`, `\[...\]` via KaTeX (+ mhchem `\ce`)
 *  - Raw HTML in notes: parsed then sanitized (scripts/iframes/handlers removed)
 *  - Code fences: syntax-highlighted server-side (` ```lang `), no client JS
 *  - Exam callouts: `:::formula … :::` / `:::trick … :::` blocks and
 *    `> [!TRAP] …` alerts → colour-coded revision boxes (see lib/content/callouts.ts)
 *  - Model-drawn figures: a ` ```svg ` fence becomes an inline SVG figure the
 *    student can see (see lib/content/visuals.ts). Still no client JS — an SVG
 *    drawing is static markup, and it is sanitized like any other input.
 *
 * Trust order matters: sanitize runs FIRST on author-supplied markup; the
 * highlighter and KaTeX run afterwards and are trusted generators, so their
 * output (classes, inline styles, MathML) is never stripped.
 */
const sanitizeSchema: Schema = {
  ...defaultSchema,
  tagNames: [
    ...(defaultSchema.tagNames ?? []),
    "details",
    "summary",
    "figure",
    "figcaption",
    "mark",
    "abbr",
    "kbd",
    "ins",
    "sub",
    "sup",
    "video",
    "audio",
    "source",
    // Model-drawn figures (lib/content/visuals.ts). Shape, group and text
    // primitives only: no scripting, no external fetches, no id references.
    ...SVG_SANITIZE_TAGS,
    // Runnable artefacts (lib/content/artifacts.ts): the mount point only. It
    // carries the artefact source as a plain string attribute — nothing in an
    // attribute executes; the element renders it inside a sandboxed iframe.
    ARTIFACT_ELEMENT,
  ],
  attributes: {
    ...defaultSchema.attributes,
    // KaTeX/highlight rely on classes; keep ids for deep links. Both are also
    // needed because sanitization runs before those trusted transforms.
    "*": [...(defaultSchema.attributes?.["*"] ?? []), "className", "id"],
    // Drawn + web diagrams: a model-embedded ![…](url) or a data: URL must
    // survive sanitization (no scripts, just an <img src>).
    img: [
      ...(defaultSchema.attributes?.img ?? []),
      "src",
      "alt",
      "loading",
    ],
    code: [
      ...(defaultSchema.attributes?.code ?? []),
      ["className", /^language-./],
    ],
    input: [...(defaultSchema.attributes?.input ?? []), "disabled", "type", "checked"],
    ...SVG_SANITIZE_ATTRIBUTES,
    [ARTIFACT_ELEMENT]: ["artifactsource", "artifactcaption", "running"],
  },
  // Inline drawn figures are data: URLs; remote web/diagram URLs are
  // http(s). No other protocol may reach an <img src>.
  protocols: {
    ...defaultSchema.protocols,
    img: ["http:", "https:", "data:"],
  },
};

/**
 * Wrap every `<table>` in a horizontal-scroll container so wide answer tables
 * (Veer chat comparisons, big observation sheets) stay fully readable instead
 * of squeezing every column until the values are unreadable.
 */
function rehypeWrapTables() {
  return (tree: unknown): void => {
    const walk = (node: { children?: unknown[] }): void => {
      const children = node.children;
      if (!Array.isArray(children)) return;
      for (let i = 0; i < children.length; i += 1) {
        const child = children[i] as { type?: string; tagName?: string; children?: unknown[] };
        if (child && child.type === "element" && child.tagName === "table") {
          children[i] = {
            type: "element",
            tagName: "div",
            properties: { className: ["table-scroll"] },
            children: [child],
          };
          continue;
        }
        walk(child as { children?: unknown[] });
      }
    };
    walk(tree as { children?: unknown[] });
  };
}

/**
 * Math written INSIDE raw HTML (`<p>slope $m = 1$</p>`).
 *
 * remark-math only tokenizes markdown text, so `$…$` inside an `html` node
 * (common in exported notes) never becomes a math node and renders as raw
 * dollar text. This plugin runs right after remarkMath and splits each html
 * node around `$…$` / `$$…$$`, re-emitting the math parts as real math nodes
 * (with `mdast-util-math` helpers) so rehype-katex renders them.
 */
function remarkMathInHtml() {
  const splitHtml = (value: string): Array<{ type: "html" | "math"; value: string }> => {
    const out: Array<{ type: "html" | "math"; value: string }> = [];
    const re = /\$\$([^$]+?)\$\$|\$([^$\n]+?)\$/g;
    let last = 0;
    for (const match of value.matchAll(re)) {
      const index = match.index ?? 0;
      if (index > last) out.push({ type: "html", value: value.slice(last, index) });
      out.push({ type: "math", value: (match[1] ?? match[2] ?? "").trim() });
      last = index + match[0].length;
    }
    if (last < value.length) out.push({ type: "html", value: value.slice(last) });
    return out;
  };

  return (tree: { children?: unknown[] }) => {
    const visit = (parent: { children: unknown[] }) => {
      const next: unknown[] = [];
      for (const node of parent.children as Array<{ type?: string; value?: string; children?: unknown[] }>) {
        if (node?.type === "html" && typeof node.value === "string" && node.value.includes("$")) {
          const parts = splitHtml(node.value);
          if (parts.some((p) => p.type === "math")) {
            for (const part of parts) {
              if (part.type === "html") next.push({ type: "html", value: part.value });
              // remark-rehype's math handler reads the inline flag from data.
              else if (part.value) next.push({ type: "math", value: part.value, data: { hName: "math", hProperties: {}, hChildren: [], meta: null } });
            }
            continue;
          }
          next.push(node);
          continue;
        }
        if (Array.isArray(node?.children)) visit(node as { children: unknown[] });
        next.push(node);
      }
      parent.children = next;
    };
    if (Array.isArray(tree.children)) visit(tree as { children: unknown[] });
  };
}

export const noteProcessor = unified()
  .use(remarkParse)
  .use(remarkGfm)
  .use(remarkMath, { singleDollarTextMath: true })
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  .use(remarkMathInHtml as any)
  .use(remarkEduCallouts)
  .use(remarkVisuals)
  .use(remarkArtifacts)
  .use(remarkRehype, { allowDangerousHtml: true })
  .use(rehypeRaw)
  .use(rehypeSanitize, sanitizeSchema)
  .use(rehypeHighlight, { detect: false })
  .use(rehypeKatex, KATEX_OPTIONS)
  .use(rehypeWrapTables)
  .use(rehypeStringify);

/** Markdown/HTML note text → sanitized static HTML string (synchronous). */
export function renderNoteHtml(noteText: string): string {
  return String(
    noteProcessor.processSync(
      normalizeCalloutBlocks(normalizeMathDelimiters(noteText)),
    ).value,
  );
}
