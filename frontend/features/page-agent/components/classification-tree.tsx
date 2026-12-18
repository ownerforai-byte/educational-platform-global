"use client";

import { useMemo } from "react";
import { InteractiveMarkdown } from "@/components/content/interactive-markdown";
import { MathMarkdown } from "@/components/content/math-markdown";

export interface ClassificationBranchNode {
  title: string;
  notes: string[];
  children: ClassificationBranchNode[];
}

export interface ParsedTheoryAndTree {
  rootTitle: string;
  theory: string;
  branches: ClassificationBranchNode[];
}

/**
 * Parse `# Root`, `## Theory`, and `##`/`###`/`####`/`#####` classification
 * branches + compact bullet notes while staying resilient to partial tokens
 * during live SSE streaming.
 */
export function parseTheoryAndTree(markdown: string): ParsedTheoryAndTree {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  let rootTitle = "";
  const theoryLines: string[] = [];
  const branches: ClassificationBranchNode[] = [];

  // Stack of active heading nodes by markdown heading level (2..6)
  const stack: Array<{ level: number; node: ClassificationBranchNode }> = [];
  let inTheory = false;
  let seenAnyBranch = false;
  let openMathDelimiter: "$$" | "\\[" | null = null;

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();

    if (openMathDelimiter) {
      const current = stack[stack.length - 1]?.node;
      if (!inTheory && seenAnyBranch && current && current.notes.length > 0) {
        current.notes[current.notes.length - 1] += `\n${rawLine}`;
      } else if (inTheory || !seenAnyBranch) {
        theoryLines.push(rawLine);
      }
      if (
        (openMathDelimiter === "$$" && trimmed.includes("$$")) ||
        (openMathDelimiter === "\\[" && trimmed.includes("\\]"))
      ) {
        openMathDelimiter = null;
      }
      continue;
    }

    const headingMatch = /^(#{1,6})\s+(.*)$/.exec(trimmed);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const headingText = headingMatch[2].trim();
      if (level === 1 && !rootTitle) {
        rootTitle = headingText;
        continue;
      }
      if (level === 2 && /^theory\b/i.test(headingText)) {
        inTheory = true;
        stack.length = 0;
        continue;
      }
      inTheory = false;
      seenAnyBranch = true;
      const node: ClassificationBranchNode = {
        title: headingText || "Branch",
        notes: [],
        children: [],
      };
      while (stack.length > 0 && stack[stack.length - 1].level >= level) {
        stack.pop();
      }
      if (stack.length === 0) {
        branches.push(node);
      } else {
        stack[stack.length - 1].node.children.push(node);
      }
      stack.push({ level, node });
      continue;
    }

    if (inTheory || !seenAnyBranch) {
      if (trimmed || theoryLines.length > 0) {
        theoryLines.push(rawLine);
      }
      continue;
    }

    const current = stack[stack.length - 1]?.node;
    if (current && trimmed) {
      const isBullet = /^[-*•]\s+/.test(trimmed) || /^\d+[.)]\s+/.test(trimmed);
      const cleaned = trimmed.replace(/^[-*•]\s+/, "");
      const prevNote = current.notes[current.notes.length - 1];
      const shouldContinuePrevNote =
        !isBullet &&
        prevNote !== undefined &&
        (/^\s+/.test(rawLine) || /[:：]$/.test(prevNote.trimEnd()));
      if (shouldContinuePrevNote) {
        current.notes[current.notes.length - 1] = `${prevNote}\n${cleaned}`;
      } else {
        current.notes.push(cleaned);
      }
      if (trimmed === "$$" || (trimmed.startsWith("$$") && !trimmed.slice(2).includes("$$"))) {
        openMathDelimiter = "$$";
      } else if (trimmed.startsWith("\\[") && !trimmed.slice(2).includes("\\]")) {
        openMathDelimiter = "\\[";
      }
    }
  }

  return {
    rootTitle,
    theory: theoryLines.join("\n").trim(),
    branches,
  };
}

const BRANCH_ACCENTS = [
  "border-sky-500/35 bg-sky-500/5",
  "border-emerald-500/35 bg-emerald-500/5",
  "border-violet-500/35 bg-violet-500/5",
  "border-amber-500/35 bg-amber-500/5",
  "border-rose-500/35 bg-rose-500/5",
] as const;

function BranchCard({
  node,
  accentClass,
  depth = 0,
}: {
  node: ClassificationBranchNode;
  accentClass: string;
  depth?: number;
}) {
  return (
    <div className={`min-w-[170px] max-w-[260px] shrink-0 rounded-xl border p-2.5 shadow-xs ${accentClass}`}>
      <div className="text-[11px] font-bold leading-snug text-foreground [&_p]:my-0 [&_p]:text-[11px] [&_p]:font-bold">
        <MathMarkdown content={node.title} />
      </div>
      {node.notes.length > 0 && (
        <ul className="mt-1.5 space-y-1">
          {node.notes.map((note, idx) => (
            <li
              key={`${idx}-${note.slice(0, 20)}`}
              className="flex items-start gap-1.5 text-[10.5px] leading-snug text-muted-foreground"
            >
              <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-primary/70" aria-hidden />
              <span className="min-w-0 flex-1 [&_p]:my-0 [&_p]:text-[10.5px] [&_p]:leading-snug [&_.katex]:text-[10.5px]">
                <MathMarkdown content={note} />
              </span>
            </li>
          ))}
        </ul>
      )}
      {node.children.length > 0 && (
        <div className="mt-2 space-y-2 border-l border-border/80 pl-2.5">
          {node.children.map((child, idx) => (
            <div key={`${child.title}-${idx}`} className="relative">
              <span
                aria-hidden
                className="absolute -left-2.5 top-3 h-px w-2.5 bg-border/80"
              />
              <BranchCard
                node={child}
                accentClass={depth === 0 ? "border-border bg-background/90" : "border-border/70 bg-muted/30"}
                depth={depth + 1}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function ClassificationTree({
  markdown,
  streaming = false,
}: {
  markdown: string;
  streaming?: boolean;
}) {
  const parsed = useMemo(() => parseTheoryAndTree(markdown), [markdown]);

  if (!parsed.theory && parsed.branches.length === 0) {
    return (
      <InteractiveMarkdown
        content={markdown}
        className="chat-reading [&_h1]:text-sm [&_h2]:text-xs [&_h3]:text-xs"
      />
    );
  }

  return (
    <div className="space-y-3">
      {parsed.theory && (
        <div className="rounded-xl border border-primary/20 bg-primary/5 p-3">
          <div className="mb-1 flex items-center justify-between gap-2">
            <p className="text-[10px] font-extrabold uppercase tracking-wider text-primary">
              Theory
            </p>
            {streaming && parsed.branches.length === 0 && (
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-primary">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary" />
                Streaming…
              </span>
            )}
          </div>
          <InteractiveMarkdown
            content={parsed.theory}
            className="chat-reading text-xs leading-relaxed [&_h1]:text-sm [&_h2]:text-xs [&_h3]:text-xs [&_p]:text-xs"
          />
        </div>
      )}

      {parsed.branches.length > 0 && (
        <div className="rounded-xl border border-border bg-background/60 p-2.5">
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground">
              Classification Tree
            </span>
            {streaming && (
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-primary">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary" />
                Streaming…
              </span>
            )}
          </div>
          <div className="overflow-x-auto pb-1">
            <div className="inline-flex min-w-full flex-col items-center">
              {parsed.rootTitle && (
                <>
                  <div className="rounded-lg border border-primary/40 bg-primary/10 px-3 py-1.5 text-center text-xs font-extrabold text-foreground [&_p]:my-0 [&_p]:text-xs [&_p]:font-extrabold">
                    <MathMarkdown content={parsed.rootTitle} />
                  </div>
                  <div className="h-3 w-px bg-border" aria-hidden />
                </>
              )}
              <div className="relative flex items-start gap-2.5 pt-2">
                {parsed.branches.length > 1 && (
                  <div
                    aria-hidden
                    className="absolute left-12 right-12 top-0 h-px bg-border"
                  />
                )}
                {parsed.branches.map((branch, index) => (
                  <div key={`${branch.title}-${index}`} className="flex flex-col items-center">
                    <div className="-mt-2 mb-0 h-2 w-px bg-border" aria-hidden />
                    <BranchCard
                      node={branch}
                      accentClass={BRANCH_ACCENTS[index % BRANCH_ACCENTS.length]}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
