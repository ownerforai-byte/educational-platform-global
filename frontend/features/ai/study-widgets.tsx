"use client";

import React, { useCallback, useState } from "react";
import { Network, BookOpenCheck, ListChecks, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/providers/auth-provider";
import { aiSparkTierFor, type AiSparkUserLike } from "@/features/ai/ai-spark-tiers";

export type StudyWidgetKey = "understanding" | "theory" | "objective";

const DEFAULT_STUDY_WIDGET: StudyWidgetKey = "understanding";
const ALL_STUDY_WIDGETS: StudyWidgetKey[] = ["understanding", "theory", "objective"];
const MEMBER_STUDY_WIDGETS: StudyWidgetKey[] = ["theory"];
const STUDY_WIDGET_LS_KEY = "neb_study_widget_v1";

export interface StudyWidgetInfo {
  key: StudyWidgetKey;
  label: string;
  Icon: LucideIcon;
  subtitle: string;
  instruction: string;
  activeClass: string;
}

export const STUDY_WIDGET_OPTIONS: StudyWidgetInfo[] = [
  {
    key: "understanding",
    label: "Understanding",
    Icon: Network,
    subtitle: "Classification tree · simplest details",
    activeClass:
      "border-primary bg-primary/15 text-primary shadow-sm ring-1 ring-primary/25",
    instruction: `STUDY WIDGET MODE: UNDERSTANDING (CLASSIFICATION TREE WITH SIMPLE DETAILS).
Explain the answer as a rich, easy-to-follow classification tree in the SIMPLEST everyday language so more helpful details are clearly seen:
• Organize into clear parent -> child -> leaf hierarchy using ## Main Branches, ### Sub-branches, and #### Detail leaves.
• Under each branch use compact bullet points ("- Key Idea: ...", "- Formula: $$...$$", "- Simple Example: ...", "- Watch out: ...") packed with clear micro-details rather than dense walls of text.
• Include exact formulas in $LaTeX$ / $$LaTeX$$, concrete real-life analogies, and step-by-step cause -> effect logic.
• Keep every point crystal clear, beginner-friendly, and rich with exam-useful detail.`,
  },
  {
    key: "theory",
    label: "Subjective",
    Icon: BookOpenCheck,
    subtitle: "Full subject learning · concepts & derivations",
    activeClass:
      "border-violet-500 bg-violet-500/15 text-violet-700 dark:text-violet-300 shadow-sm ring-1 ring-violet-500/25",
    instruction: `STUDY WIDGET MODE: THEORY (COMPLETE SUBJECT LEARNING).
Teach this topic thoroughly like a structured NEB textbook chapter:
1. ## Core Concept & Definition — precise academic definition and physical/chemical/biological meaning.
2. ## Principle & Derivation / Mechanism — complete step-by-step reasoning, laws, or reaction/biological mechanism.
3. ## Mathematical Formulation & Units — display $$LaTeX$$ equations with SI units and variable meanings.
4. ## Worked Example — one complete NEB exam-style solved example showing Given -> Formula -> Calculation -> Final Answer.
5. ## Exam Focus & Summary — key takeaways and common mistakes to avoid.`,
  },
  {
    key: "objective",
    label: "Objective",
    Icon: ListChecks,
    subtitle: "MCQs · hints · explanations",
    activeClass:
      "border-amber-500 bg-amber-500/15 text-amber-800 dark:text-amber-300 shadow-sm ring-1 ring-amber-500/25",
    instruction: `STUDY WIDGET MODE: OBJECTIVE (EXAM MCQS WITH HINTS & EXPLANATIONS).
Present practice as numbered Multiple-Choice Questions tailored to NEB / CEE / IOE entrance level:
For EVERY question follow this exact format:
**Q1.** Clear question stem with any formula in $LaTeX$
A) Option one
B) Option two
C) Option three
D) Option four
**Hint:** Brief 1-line clue before revealing the answer.
**Answer:** Correct option letter & value — clear 1–3 sentence **Explanation** showing why it is right (and why key distractors are wrong).

CRITICAL SPACING RULE: Always leave TWO blank lines (and a "---" divider line) AFTER each completed question's Explanation before starting **Q2.**, **Q3.**, etc., so every question is cleanly separated by generous 2-line spacing.`,
  },
];

export function loadStudyWidget(): StudyWidgetKey {
  if (typeof window === "undefined") return DEFAULT_STUDY_WIDGET;
  try {
    const raw = localStorage.getItem(STUDY_WIDGET_LS_KEY);
    if (raw === "understanding" || raw === "theory" || raw === "objective") {
      return raw;
    }
    return DEFAULT_STUDY_WIDGET;
  } catch {
    return DEFAULT_STUDY_WIDGET;
  }
}

export function saveStudyWidget(key: StudyWidgetKey): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STUDY_WIDGET_LS_KEY, key);
  } catch {
    /* blocked */
  }
}

/**
 * Allowed chat study widgets based strictly on plan tier (NOT earned referral
 * sparks). Members see only Subjective; Understanding and Objective are
 * reserved for Plus, Pro, and Owner without displaying plan labels in the UI.
 */
export function allowedStudyWidgetsForUser(
  user: AiSparkUserLike | null | undefined,
): StudyWidgetKey[] {
  const tier = aiSparkTierFor(user);
  if (tier === "plus" || tier === "pro" || tier === "owner") {
    return ALL_STUDY_WIDGETS;
  }
  return MEMBER_STUDY_WIDGETS;
}

function resolveAllowedWidgets(
  user: AiSparkUserLike | null | undefined,
  isLoading: boolean,
): StudyWidgetKey[] {
  if (user != null) return allowedStudyWidgetsForUser(user);
  if (!isLoading) return MEMBER_STUDY_WIDGETS;
  return ALL_STUDY_WIDGETS;
}

export function useStudyWidget(
  initial?: StudyWidgetKey,
): [StudyWidgetKey, (key: StudyWidgetKey) => void] {
  const { user, isLoading } = useAuth();
  const allowed = resolveAllowedWidgets(user, isLoading);
  const [widget, setWidget] = useState<StudyWidgetKey>(
    () => loadStudyWidget() ?? initial ?? DEFAULT_STUDY_WIDGET,
  );
  const effectiveWidget: StudyWidgetKey = allowed.includes(widget) ? widget : "theory";
  const set = useCallback(
    (next: StudyWidgetKey) => {
      const coerced = allowed.includes(next) ? next : "theory";
      saveStudyWidget(coerced);
      setWidget(coerced);
    },
    [allowed, setWidget],
  );
  return [effectiveWidget, set];
}

export function getStudyWidgetInfo(key: StudyWidgetKey): StudyWidgetInfo {
  return STUDY_WIDGET_OPTIONS.find((w) => w.key === key) ?? STUDY_WIDGET_OPTIONS[0];
}

/**
 * Ensures Objective MCQ questions (`**Q2.**` / `Q2.` / `### Q2.`) after the
 * first question are separated by a horizontal divider so `.objective-mcq-spacing`
 * renders a consistent 2-line visual gap between questions.
 */
export function formatObjectiveSpacing(content: string): string {
  if (!content.trim()) return content;
  const lines = content.split("\n");
  const out: string[] = [];
  let seenQuestion = false;
  const qRegex = /^\s*(?:#{1,4}\s*)?(?:\*\*)?Q\d+[.):]/;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (qRegex.test(line)) {
      if (seenQuestion) {
        const lastNonBlank = [...out].reverse().find((l) => l.trim().length > 0);
        if (lastNonBlank !== "---") {
          if (out.length > 0 && out[out.length - 1].trim() !== "") out.push("");
          out.push("---");
          out.push("");
        }
      }
      seenQuestion = true;
    }
    out.push(line);
  }
  return out.join("\n");
}

interface StudyWidgetSelectorProps {
  value: StudyWidgetKey;
  onChange: (next: StudyWidgetKey) => void;
  allowedWidgets?: StudyWidgetKey[];
  compact?: boolean;
  className?: string;
}

/**
 * Selectable study widgets visible while chatting across Veer Chat, Page Agent,
 * and AI tools. Silently filters to Subjective for Member tier while Plus, Pro,
 * and Owner see Understanding · Subjective · Objective.
 */
export function StudyWidgetSelector({
  value,
  onChange,
  allowedWidgets,
  compact = false,
  className,
}: StudyWidgetSelectorProps) {
  const { user, isLoading } = useAuth();
  const allowed = allowedWidgets ?? resolveAllowedWidgets(user, isLoading);
  const visibleOptions = STUDY_WIDGET_OPTIONS.filter((opt) => allowed.includes(opt.key));
  const activeKey = allowed.includes(value) ? value : (allowed[0] ?? "theory");

  return (
    <div
      role="group"
      aria-label="Study mode widgets"
      className={cn(
        "flex flex-wrap items-center gap-1.5",
        compact ? "mb-1.5" : "mb-2",
        className,
      )}
    >
      {visibleOptions.map((opt) => {
        const Icon = opt.Icon;
        const active = opt.key === activeKey;
        return (
          <button
            key={opt.key}
            type="button"
            aria-pressed={active}
            title={opt.subtitle}
            onClick={() => onChange(opt.key)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border font-semibold transition-all",
              compact ? "px-2.5 py-1 text-[10px]" : "px-3 py-1 text-[11px]",
              active
                ? opt.activeClass
                : "border-border/70 bg-card/80 text-muted-foreground hover:border-primary/40 hover:text-foreground",
            )}
          >
            <Icon className={compact ? "h-3 w-3 shrink-0" : "h-3.5 w-3.5 shrink-0"} />
            <span>{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}
