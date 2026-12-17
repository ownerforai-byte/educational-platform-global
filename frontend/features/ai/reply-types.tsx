"use client";

import React, { useState, useCallback } from "react";
import { cn } from "@/lib/utils";
import { VeerChip, VeerSection } from "@/components/ai/veer-chip";
import {
  Atom,
  Sparkles,
  BookOpen,
  Presentation,
  ChevronDown,
  type LucideIcon,
} from "lucide-react";

// ── Core type ───────────────────────────────────────────────────────────────

export type ReplyTypeKey = "classification" | "standard" | "worldclass" | "formal";

const DEFAULT_REPLY_TYPE: ReplyTypeKey = "classification";

// ── Local storage persistence ──────────────────────────────────────────────

const REPLY_TYPE_LS_KEY = "neb_reply_type_v1";

export function loadReplyType(): ReplyTypeKey {
  if (typeof window === "undefined") return DEFAULT_REPLY_TYPE;
  try {
    const raw = localStorage.getItem(REPLY_TYPE_LS_KEY);
    if (!raw) return DEFAULT_REPLY_TYPE;
    const validKeys: ReplyTypeKey[] = [
      "classification",
      "standard",
      "worldclass",
      "formal",
    ];
    return validKeys.includes(raw as ReplyTypeKey)
      ? (raw as ReplyTypeKey)
      : DEFAULT_REPLY_TYPE;
  } catch {
    return DEFAULT_REPLY_TYPE;
  }
}

export function saveReplyType(t: ReplyTypeKey): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(REPLY_TYPE_LS_KEY, t);
  } catch {
    /* blocked */
  }
}

// ── Hook ────────────────────────────────────────────────────────────────────

export function useReplyType(initial?: ReplyTypeKey): [
  ReplyTypeKey,
  (t: ReplyTypeKey) => void,
] {
  const [key, setKey] = useState<ReplyTypeKey>(
    () => loadReplyType() ?? initial ?? DEFAULT_REPLY_TYPE,
  );
  const set = useCallback(
    (next: ReplyTypeKey) => {
      saveReplyType(next);
      setKey(next);
    },
    [],
  );
  return [key, set];
}

// ── Definitions ─────────────────────────────────────────────────────────────

interface ReplyTypeInfo {
  key: ReplyTypeKey;
  label: string;
  Icon: LucideIcon;
  subtitle: string;
  /** Short system-prompt block Veer uses to format replies. */
  instruction: string;
}

export const REPLY_TYPE_OPTIONS: ReplyTypeInfo[] = [
  {
    key: "classification",
    label: "Type 1",
    Icon: Atom,
    subtitle: "Classification tree · step cards · numbered reasoning",
    instruction: `REPLY STYLE: CLASSIFICATION TREE (TYPE 1).
Render your answer primarily as a classification tree using fenced \`steps\` blocks.
• Open a \`\`\`steps code block
• Each major branch gets a ### heading on its own line
• Under each heading write 2–5 explanatory lines
• A svg or run fence may sit inside any step's body
• Close the \`steps\` fence at the very end
• After the tree, add a brief wrapping paragraph
• Use 5–7 top-level branches maximum`,
  },
  {
    key: "standard",
    label: "Type 2",
    Icon: Sparkles,
    subtitle: "Normal · straightforward · no frills",
    instruction: `REPLY STYLE: STANDARD (TYPE 2).
Write in plain, readable prose. Rules:
• Direct answer in the first 1–2 sentences — no preamble, no "Here is…"
• About 3–5 sentences per paragraph, one idea per paragraph
• No heavy formatting — skip bold on individual terms, skip headings unless natural
• Natural end: stop once the question is fully answered
• Skip closing blocks (**To get this concept**, **In short**, **Key words**)
• Warm tone but unembellished — like a professor writing a forum post`,
  },
  {
    key: "worldclass",
    label: "Type 3",
    Icon: BookOpen,
    subtitle: "World-class prose · highlighted terms · proper start & end",
    instruction: `REPLY STYLE: WORLD-CLASS PROSE (TYPE 3).
Polished, publication-quality prose following this exact structure:

OPENING (2–3 lines max): State WHY this topic matters — real-world relevance or curiosity — then give the core definition.

BODY paragraphs:
• Each paragraph: claim sentence → supporting details/mechanism/example → transition/mini-conclusion
• HIGHLIGHT key technical terms in **bold** on FIRST use only (not repeats)
• Use descriptive sub-headings (2–6 words) between major ideas; never generic labels
• Prefer flowing narrative over bullet dumps
• Compare WHY things differ before WHAT the difference is

CLOSING BLOCKS (always present, in order):
1. **To get this concept — think:** one concrete everyday example
2. **In short:** one-or-two-line summary
3. **Key words:** bullet list of 3–6 terms with short meanings (3–8 words each)

Rules: Always state WHY before WHAT. Formulas in $LaTeX$. Tables for structured data.`,
  },
  {
    key: "formal",
    label: "Type 4",
    Icon: Presentation,
    subtitle: "Formal · presentations · assignments · reports",
    instruction: `REPLY STYLE: FORMAL DOCUMENT (TYPE 4).
Format as a structured, formal piece ready for academic submission (presentation notes, assignment, report).

STRUCTURE:
1. Title: # Topic Name
2. Abstract/intro paragraph (3–4 sentences stating scope and purpose)
3. Numbered sections: ## 1. Overview, ## 2. Theory, ## 3. Application, ## 4. Conclusion
4. References section at end listing sources by name

FORMATTING RULES:
• Use numbered points (1., 2., 3.) within sections
• Markdown tables for ALL comparisons, classifications, or data listings
• All formulas in display $$LaTeX$$ with units beside every quantity
• Bold key terms at first use in each section
• Tone: strictly academic, objective, no casual language, no analogies
• Copy-paste quality — suitable for Word/Google Docs without additional formatting`,
  },
];

export function getReplyTypeInfo(key: ReplyTypeKey): ReplyTypeInfo {
  return (
    REPLY_TYPE_OPTIONS.find((o) => o.key === key) ?? REPLY_TYPE_OPTIONS[0]
  );
}

// ── Badge (inline pill showing current type) ────────────────────────────────

interface ReplyTypeBadgeProps {
  type: ReplyTypeKey;
  compact?: boolean;
  onClick?: () => void;
  className?: string;
}

export function ReplyTypeBadge({
  type,
  compact,
  onClick,
  className,
}: ReplyTypeBadgeProps) {
  const info = getReplyTypeInfo(type);
  const { Icon: CompIcon } = info;
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-1 rounded-full border border-border/60 bg-card/80 hover:bg-primary/5 transition-colors",
        compact ? "px-1.5 py-0.5 text-[9px]" : "px-2 py-0.5 text-[10px]",
        className,
      )}
      title={info.subtitle}
      aria-label={`Reply type: ${info.label}`}>
      <CompIcon className="h-3 w-3 shrink-0 text-primary" />
      {compact ? info.label : info.label}
    </button>
  );
}

// ── FLOATING TYPE CHIPS — rise above the composer while typing ───────────

interface FloatingReplyTypeChipsProps {
  /** True while the draft has text — chips float in; empty draft — fade out. */
  visible: boolean;
  value: ReplyTypeKey;
  onChange: (t: ReplyTypeKey) => void;
  className?: string;
}

/**
 * Floating reply-type picker: the four answer formats rise above the composer
 * the moment the student starts typing and fade out when the draft empties.
 * The active type is highlighted; tapping a chip switches the type that the
 * next send uses.
 */
export function FloatingReplyTypeChips({
  visible,
  value,
  onChange,
  className = "",
}: FloatingReplyTypeChipsProps) {
  return (
    <div
      aria-hidden={!visible}
      className={[
        "overflow-hidden transition-all duration-300",
        visible
          ? "pointer-events-auto mb-2 max-h-24 translate-y-0 opacity-100"
          : "pointer-events-none mb-0 max-h-0 translate-y-2 opacity-0",
        className,
      ].join(" ")}
    >
      <VeerSection title="Reply type" icon={Presentation} border="dash">
        {REPLY_TYPE_OPTIONS.map((opt) => (
          <VeerChip
            key={opt.key}
            label={opt.label}
            title={opt.subtitle}
            icon={opt.Icon}
            active={opt.key === value}
            tabIndex={visible ? 0 : -1}
            onClick={() => onChange(opt.key)}
          />
        ))}
      </VeerSection>
    </div>
  );
}

// ── Full-width dropdown selector (for toolbars, headers, settings) ──────────

interface ReplyTypeSelectorProps {
  value: ReplyTypeKey;
  onChange: (t: ReplyTypeKey) => void;
  /** Shrink the picker to a two-icon pill. */
  compact?: boolean;
}

export function ReplyTypeSelector({
  value,
  onChange,
  compact,
}: ReplyTypeSelectorProps) {
  const current = getReplyTypeInfo(value);
  const [open, setOpen] = useState(false);
  const ref = React.useRef<HTMLDivElement>(null);

  // Close on outside click
  React.useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div ref={ref} className="relative">
      {compact ? (
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className={cn(
            "inline-flex items-center gap-1 rounded-full border border-border/60 bg-card/80 px-2 py-1 text-[10px] font-medium text-muted-foreground hover:text-foreground transition-colors",
            "hover:border-primary/40",
          )}
          title={current.subtitle}
          aria-label="Reply type selector"
          aria-expanded={open}>
          <current.Icon className="h-3.5 w-3.5 text-primary" />
          <ChevronDown className="h-2.5 w-2.5" />
        </button>
      ) : (
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className={cn(
            "inline-flex items-center gap-2 rounded-xl border border-border/60 bg-card/80 px-3 py-1.5 text-[11px] font-medium text-muted-foreground hover:border-primary/40 transition-colors",
          )}
          title={current.subtitle}
          aria-label="Reply type selector"
          aria-expanded={open}>
          <current.Icon className="h-4 w-4 text-primary" />
          <span>{current.label}</span>
          <ChevronDown className="h-3 w-3" />
        </button>
      )}

      {/* Dropdown panel */}
      {open && (
        <div className="absolute right-0 top-full z-50 mt-1 w-64 rounded-xl border border-border/80 bg-card shadow-xl overflow-hidden">
          <div className="px-3 py-2 border-b border-border/40 bg-muted/30">
            <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
              Reply type
            </p>
          </div>
          <ul className="py-1">
            {REPLY_TYPE_OPTIONS.map((opt) => {
              const selected = opt.key === value;
              const ActiveIcon = opt.Icon;
              return (
                <li key={opt.key}>
                  <button
                    type="button"
                    onClick={() => {
                      onChange(opt.key);
                      setOpen(false);
                    }}
                    className={cn(
                      "flex w-full items-start gap-2.5 px-3 py-2 text-left transition-colors",
                      selected
                        ? "bg-primary/10 text-foreground"
                        : "text-muted-foreground hover:bg-muted/60",
                    )}>
                    <ActiveIcon className="h-4 w-4 mt-0.5 shrink-0 text-primary" />
                    <div>
                      <span className="block text-[11px] font-semibold">{opt.label}</span>
                      <span className="block text-[10px] opacity-70">{opt.subtitle}</span>
                    </div>
                    {selected && (
                      <span className="ml-auto self-center text-primary text-xs">✓</span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
