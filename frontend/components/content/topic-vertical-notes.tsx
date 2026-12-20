"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import {
  AlertTriangle,
  Atom,
  BookOpen,
  Brain,
  Calculator,
  CheckCircle2,
  ExternalLink,
  FileText,
  FlaskConical,
  HelpCircle,
  Lightbulb,
  ListChecks,
  ListOrdered,
  Maximize2,
  Minimize2,
  RotateCcw,
  Scale,
  ShieldAlert,
  Sparkles,
  Target,
  XCircle,
} from "lucide-react";
import { loadData } from "@/lib/data-loader";
import { classDirOfTrack, parseContentPath } from "@/lib/content/paths";
import { MathMarkdown } from "@/components/content/math-markdown";
import { NoteBlocks } from "@/components/content/rich-note";
import { EntranceQuiz } from "@/components/content/entrance-quiz";
import { A4DocumentSurface } from "@/features/docs/academic-doc-layout";
import { getEntranceQuestions } from "@/lib/entrance-questions";
import { FormulaCard } from "@/components/content/formula-card";
import { BookmarkButton } from "@/components/content/bookmark-button";
import {
  emptyHighYieldTopicData,
  hasHighYieldTopicData,
  type HighYieldTopicData,
} from "@/lib/high-yield-topic-facts-match";
import {
  ensureHighYieldForSubject,
  getLoadedHighYieldTopicData,
} from "@/lib/high-yield-topic-facts-lazy";
import { resolveLabVisualEntry } from "@/lib/lab-visual-index";
import { getLabVisualNode } from "@/lib/lab-visual-loaders";
import { getActivityForTopic } from "@/lib/lab-manifest";
import { noteMatchQuality, noteMatchesTopic, pickCanonicalNoteEntry } from "@/lib/note-topic-match";
import { resolveUnitSlug } from "@/lib/syllabus-notes-manifest";
import { isContentUnlockKind, type ContentUnlockTarget } from "@/lib/api/credits";
import { revealTopicNote } from "@/lib/content/note-reveal";
import { ActivityJourney } from "@/components/lab/activity-journey";
import type { LanguageStudy } from "@/lib/content/schema/language-study";
import { LanguageStudyView } from "@/features/syllabus/components/language-study-view";

const SchematicDiagramLazy = dynamic(
  () => import("@/components/lab/schematic-diagram").then((m) => m.SchematicDiagram),
  {
    ssr: false,
    loading: () => (
      <div className="min-h-[380px] animate-pulse rounded-2xl border border-border/60 bg-background/50" />
    ),
  },
);

export interface RichTopicConcept {
  title?: string;
  unitSlug?: string;
  topicSlug?: string;
  topicTitle?: string;
  relevance?: number;
  notes?: string[];
  confusion?: string[];
  practice?: string[];
  universalFacts?: string[];
  examples?: string[];
  practiceQuestions?: string[];
  formulas?: string[];
  keyPoints?: string[];
  summary?: string;
  specialNotes?: string[];
  importantStatements?: string[];
  importantNotes?: string[];
  examShortTricks?: string[];
  examNotes?: string[];
  /** Authored worked exercises: question → steps (the working) → answer. */
  exercises?: Array<{ id?: string; question?: string; steps?: string[]; answer?: string }>;
  mcs?: Array<{ question: string; options: string[]; answer: string }>;
  importantConcepts?: string[];
  importantTasks?: string[];
  numericals?: string[];
  duplicateType?: number;
  animation3D?: string;
  motionGraphics?: string;
  formulaSpecs?: unknown[];
  blocks?: unknown[];
  languageStudy?: LanguageStudy;
  /** Authored concept map (centralConcept + branches) — optional. */
  mindmap?: {
    centralConcept?: string;
    branches?: Array<{
      topic?: string;
      details?: unknown;
      subtopics?: unknown;
    }>;
  } | null;
}

interface ManifestItem {
  unitSlug: string;
  topicSlug: string;
  title: string;
  noteCount: number;
  source: "ravikishan" | "r-export";
  duplicateType?: number;
  filename: string;
}

export type TopicLearningSection = "notes" | "mcq" | "numericals" | "entrance" | "self-check";

interface TopicVerticalNotesProps {
  classSlug: string;
  subjectSlug: string;
  unitId: string;
  topicSlug: string;
  topicTitle: string;
  section?: TopicLearningSection;
}

type LearningSectionProps = {
  id: string;
  title: string;
  description?: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
  children: React.ReactNode;
};

function LearningSection({
  id,
  title,
  description,
  icon: Icon,
  badge,
  children,
}: LearningSectionProps) {
  return (
    <section aria-labelledby={id} className="overflow-hidden rounded-3xl border border-border/70 bg-card shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/60 bg-muted/20 px-5 py-4 sm:px-6">
        <div className="flex min-w-0 items-start gap-2.5">
          <Icon className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
          <div>
            <h3 id={id} className="text-base font-bold text-foreground">{title}</h3>
            {description && <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{description}</p>}
          </div>
        </div>
        {badge && (
          <span className="rounded-full bg-primary/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-primary">
            {badge}
          </span>
        )}
      </div>
      <div className="space-y-5 p-5 sm:p-6">{children}</div>
    </section>
  );
}

function isBoilerplate(text: string): boolean {
  if (!text) return true;
  return (
    /^Key Formula \d+:/i.test(text) ||
    /^Key Point \d+:/i.test(text) ||
    /^Example \d+:/i.test(text) ||
    /^Q\d+\.\s*(Define and explain|Solve problems|Differentiate between|Derive the key formula|What are the applications)/i.test(text)
  );
}

/** One paper-style Details section: heading rule + MathMarkdown items. */
function PaperDetailSection({ title, items, ordered = false }: { title: string; items: string[]; ordered?: boolean }) {
  if (!items.length) return null;
  return (
    <section className="break-inside-avoid space-y-2">
      <h3 className="border-b border-slate-400 pb-2 text-base font-bold">{title}</h3>
      <ol className="space-y-2">
        {items.map((item, index) => (
          <li key={`${title}-${index}`} className="flex items-start gap-2 text-sm leading-relaxed">
            <span className="mt-0.5 shrink-0 font-bold text-primary">{ordered ? `${index + 1}.` : "•"}</span>
            <MathMarkdown content={item} className="min-w-0 flex-1" />
          </li>
        ))}
      </ol>
    </section>
  );
}

/** A worked exercise: question, then the full working, then the answer. */
function WorkedExercise({ exercise, index }: { exercise: NonNullable<RichTopicConcept["exercises"]>[number]; index: number }) {
  const steps = exercise.steps ?? [];
  return (
    <section className="break-inside-avoid space-y-1 rounded-lg border border-slate-200 bg-slate-50/60 p-3">
      <p className="text-sm font-bold">Exercise {index + 1}. <MathMarkdown content={exercise.question ?? ""} className="inline [&_p]:inline" /></p>
      {steps.length > 0 && (
        <div className="space-y-1 pl-4">
          <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Working</p>
          {steps.map((step, stepIndex) => (
            <div key={stepIndex} className="flex items-start gap-2 text-sm leading-relaxed">
              <span className="mt-0.5 shrink-0 font-bold text-slate-400">{stepIndex + 1}.</span>
              <MathMarkdown content={step} className="min-w-0 flex-1" />
            </div>
          ))}
        </div>
      )}
      {exercise.answer ? (
        <p className="pl-4 text-sm"><strong>Answer:</strong> <MathMarkdown content={exercise.answer} className="inline [&_p]:inline" /></p>
      ) : null}
    </section>
  );
}

function VisualWorkspace({
  classSlug,
  subjectSlug,
  unitId,
  topicSlug,
  topicTitle,
  concepts,
  notebook = false,
}: {
  classSlug: string;
  subjectSlug: string;
  unitId: string;
  topicSlug: string;
  topicTitle: string;
  concepts: RichTopicConcept[];
  notebook?: boolean;
}) {
  const [visualTab, setVisualTab] = useState<"schematic" | "3d">("schematic");
  const [visualKey, setVisualKey] = useState(0);
  const [isVisualRefreshing, setIsVisualRefreshing] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [fullscreenError, setFullscreenError] = useState<string | null>(null);
  const visualPanelRef = useRef<HTMLDivElement>(null);

  // O(1) synchronous lookup: whether this topic has a 3D visual (drives tab
  // visibility). This pulls in NO three.js and NO topic-visual chunk — the
  // visuals only load when the 3D branch below actually mounts.
  const labVisualEntry = useMemo(() => resolveLabVisualEntry(topicSlug), [topicSlug]);
  // Manifest association (explicit topic slug or declared alias only). When it
  // exists the learner gets the five journey actions beside the inline scene.
  const manifestActivity = useMemo(() => getActivityForTopic(topicSlug), [topicSlug]);

  useEffect(() => {
    const sync = () => setIsFullscreen(document.fullscreenElement === visualPanelRef.current);
    document.addEventListener("fullscreenchange", sync);
    return () => document.removeEventListener("fullscreenchange", sync);
  }, []);

  const visualTabs = useMemo<Array<"schematic" | "3d">>(
    () => (labVisualEntry ? ["schematic", "3d"] : ["schematic"]),
    [labVisualEntry],
  );

  const onVisualTabKeyDown = (event: React.KeyboardEvent) => {
    const index = visualTabs.indexOf(visualTab);
    if (index < 0) return;
    let nextIndex: number | null = null;
    if (event.key === "ArrowRight") nextIndex = (index + 1) % visualTabs.length;
    if (event.key === "ArrowLeft") nextIndex = (index - 1 + visualTabs.length) % visualTabs.length;
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = visualTabs.length - 1;
    if (nextIndex === null) return;
    event.preventDefault();
    const next = visualTabs[nextIndex];
    setVisualTab(next);
    document.getElementById(`visual-tab-${next}`)?.focus();
  };

  const toggleFullscreen = async () => {
    setFullscreenError(null);
    try {
      if (document.fullscreenElement === visualPanelRef.current) await document.exitFullscreen();
      else if (visualPanelRef.current?.requestFullscreen) await visualPanelRef.current.requestFullscreen();
      else setFullscreenError("Fullscreen is not supported here. You can still zoom and pan the diagram.");
    } catch {
      setFullscreenError("Fullscreen could not be opened. You can still zoom and pan the diagram.");
    }
  };

  return (
    <section
      ref={visualPanelRef}
      aria-labelledby="visual-workspace-heading"
      className={
        notebook
          ? `a4-visual-section ${isFullscreen ? "h-screen overflow-y-auto" : "overflow-hidden"}`
          : `rounded-3xl border border-border/70 bg-card shadow-sm ${isFullscreen ? "h-screen overflow-y-auto" : "overflow-hidden"}`
      }
    >
      <div
        className={
          notebook
            ? "a4-visual-toolbar flex flex-wrap items-center justify-between gap-3 py-2"
            : "flex flex-wrap items-center justify-between gap-3 border-b border-border/60 bg-muted/20 px-5 py-4 sm:px-6"
        }
      >
        <div className="flex items-center gap-2.5">
          <FlaskConical className="h-5 w-5 text-sky-500" />
          <div>
            <h3 id="visual-workspace-heading" className="text-base font-bold">See the concept in action</h3>
            <p className="mt-1 text-xs text-muted-foreground">Use the labels and hotspots before returning to the explanation.</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setIsVisualRefreshing(true);
              setVisualKey((key) => key + 1);
              setTimeout(() => setIsVisualRefreshing(false), 500);
            }}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-primary/30 bg-primary/10 px-3 text-xs font-bold text-primary"
          >
            <RotateCcw className={`h-3.5 w-3.5 ${isVisualRefreshing ? "animate-spin" : ""}`} />
            Refresh
          </button>
          <button
            type="button"
            onClick={toggleFullscreen}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-border/60 px-3 text-xs font-bold text-muted-foreground"
          >
            {isFullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
            {isFullscreen ? "Exit" : "Full screen"}
          </button>
          <div role="tablist" aria-label="Visual mode" className="flex rounded-xl border border-border/60 bg-background p-1">
            <button
              type="button"
              role="tab"
              id="visual-tab-schematic"
              aria-selected={visualTab === "schematic"}
              aria-controls="visual-panel"
              tabIndex={visualTab === "schematic" ? 0 : -1}
              onKeyDown={onVisualTabKeyDown}
              onClick={() => setVisualTab("schematic")}
              className={`min-h-10 rounded-lg px-3 text-xs font-bold ${visualTab === "schematic" ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}
            >
              Schematic
            </button>
            {labVisualEntry && (
              <button
                type="button"
                role="tab"
                id="visual-tab-3d"
                aria-selected={visualTab === "3d"}
                aria-controls="visual-panel"
                tabIndex={visualTab === "3d" ? 0 : -1}
                onKeyDown={onVisualTabKeyDown}
                onClick={() => setVisualTab("3d")}
                className={`min-h-10 rounded-lg px-3 text-xs font-bold ${visualTab === "3d" ? "bg-sky-600 text-white" : "text-muted-foreground"}`}
              >
                3D visual
              </button>
            )}
          </div>
        </div>
      </div>
      <div id="visual-panel" role="tabpanel" aria-labelledby={`visual-tab-${visualTab}`} className="space-y-4 p-3 sm:p-6">
        {fullscreenError && <p role="status" className="text-sm text-muted-foreground">{fullscreenError}</p>}
        {visualTab === "schematic" ? (
          <SchematicDiagramLazy
            key={`schematic-${visualKey}`}
            subjectSlug={subjectSlug}
            topicSlug={topicSlug}
            topicTitle={topicTitle}
            unitId={unitId}
            classSlug={classSlug}
            concepts={concepts}
          />
        ) : labVisualEntry ? (
          <>
            <div key={`3d-${visualKey}`} className="flex min-h-[380px] items-center justify-center overflow-hidden rounded-2xl border border-border/60">
              {getLabVisualNode(labVisualEntry)}
            </div>
            {manifestActivity && (
              <div className="rounded-2xl border border-border/60 bg-muted/10 p-3">
                <ActivityJourney activity={manifestActivity} />
              </div>
            )}
          </>
        ) : null}
        <p className="rounded-xl border border-border/60 bg-background/70 px-3 py-2 text-[11px] text-muted-foreground">
          {visualTab === "3d" ? "Drag to rotate · Scroll to zoom · Pinch on touch" : "Hover or tap a labelled hotspot, then walk through the guided tour."}
        </p>
      </div>
    </section>
  );
}

function FactBank({ factBank }: { factBank: HighYieldTopicData }) {
  return (
    <LearningSection
      id="note-fact-bank"
      title="Remember the high-yield facts"
      description="Connect each law to its formula and its validity conditions instead of memorising isolated lines."
      icon={Target}
      badge="Exam revision"
    >
      <div className="flex flex-wrap gap-2">
        {[
          ["Governing laws", factBank.governingLaws.length],
          ["Constants", factBank.constantsAndValues.length],
          ["Entrance traps", factBank.entranceTraps.length],
          ["Speed formulas", factBank.speedFormulas.length],
        ].filter(([, count]) => Number(count) > 0).map(([label, count]) => (
          <span key={label} className="rounded-full border border-border/60 bg-muted/30 px-3 py-1 text-[11px] font-semibold text-muted-foreground">
            <strong className="mr-1 text-foreground">{count}</strong>{label}
          </span>
        ))}
      </div>

      {factBank.governingLaws.length > 0 && (
        <div className="space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">Laws and when they apply</h4>
          <div className="space-y-3">
            {factBank.governingLaws.map((law, index) => (
              <article key={`${law.name}-${index}`} className="rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-4">
                <div className="flex items-center justify-between gap-3">
                  <h5 className="text-sm font-bold">{law.name}</h5>
                  <Scale className="h-4 w-4 shrink-0 text-emerald-500" />
                </div>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{law.statement}</p>
                <div className="mt-3 border-t border-emerald-500/20 pt-3">
                  <MathMarkdown content={law.formula} className="text-sm font-bold text-emerald-600 dark:text-emerald-400" />
                  <p className="mt-2 text-xs italic text-muted-foreground">Valid when: {law.conditions}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {factBank.constantsAndValues.length > 0 && (
        <div className="space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Constants and exact values</h4>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {factBank.constantsAndValues.map((constant, index) => (
              <div key={`${constant.name}-${index}`} className="rounded-xl border border-border/60 bg-muted/20 p-3">
                <MathMarkdown content={`$${constant.symbol}$`} className="text-xs font-bold text-primary" />
                <p className="mt-1 text-sm font-extrabold">{constant.value} <span className="font-normal text-muted-foreground">{constant.unit}</span></p>
                <p className="mt-1 text-xs text-muted-foreground">{constant.name}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </LearningSection>
  );
}

function answerIndex(answer: string, options: string[]): number {
  const normalized = answer.trim().toLowerCase();
  const exact = options.findIndex((option) => option.trim().toLowerCase() === normalized);
  if (exact >= 0) return exact;
  const letter = normalized.match(/^[a-d](?:[).:]\s*|\s+)?$/)?.[0]?.[0];
  return letter ? letter.charCodeAt(0) - 97 : -1;
}

/** Map ManifestItem.source to the ContentKind the backend expects. */
function kindForSource(source: ManifestItem["source"]): ContentUnlockTarget["kind"] {
  if (source === "ravikishan") return "concepts";
  return "theory";
}

/**
 * Note resolution order for the workspace:
 *
 *   1. The shipped subject manifest (`syllabus-notes/<subject>/_manifest.json`)
 *      — flat and class-blind, with the payload shipped publicly under the
 *      same path. It is matched for EVERY class page now: near-miss slugs
 *      ("alkanes" vs "alkanes-conformations-…") and class-12-unit-keyed notes
 *      (e.g. `heredity-and-evolution` → Mendel) live here and used to be
 *      unreachable from the pages that needed them. The gated fetch is
 *      attempted first; on failure the shipped copy is read from the entry's
 *      own physical folder, so a cross-class entry can never blank the note
 *      area just because the gated path resolves `concepts/<page-class>/…`.
 *   2. The supplementary `content/manifest.json` — its paths carry the real
 *      class directory and filename, so it is filtered by the page's class.
 *
 * Topic matching is shared across both branches and the server's
 * "coming soon" decider: `@/lib/note-topic-match`.
 */

/** Last path segment when it is a plain `.json` filename. */
function filenameFromContentPath(relPath: string): string | undefined {
  const filename = relPath.split(/[\\/]/).at(-1);
  return filename && /\.json$/i.test(filename) ? filename : undefined;
}

/**
 * Fetch one paid note body from the spark-gated server endpoint.
 * The backend derives the unlock-window identity from these content coordinates.
 */
async function fetchTopicNoteBody(params: ContentUnlockTarget): Promise<RichTopicConcept> {
  // The proxy has no timeout and the backend can stall on its auth lookups; an
  // unbounded await left the topic workspace on the loading spinner forever.
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), NOTE_REVEAL_TIMEOUT_MS);
  try {
    return await revealTopicNote<RichTopicConcept>(params, controller.signal);
  } finally {
    clearTimeout(timer);
  }
}

/** Upper bound for one gated note body; past this the caller uses its fallback. */
const NOTE_REVEAL_TIMEOUT_MS = 9000;

export function TopicVerticalNotes({
  classSlug,
  subjectSlug,
  unitId,
  topicSlug,
  topicTitle,
  section = "notes",
}: TopicVerticalNotesProps) {
  const [sources, setSources] = useState<Array<{ meta: ManifestItem; data: RichTopicConcept }>>([]);
  const [supplementary, setSupplementary] = useState<RichTopicConcept | null>(null);
  const [loading, setLoading] = useState(true);
  const [noteLoadFailed, setNoteLoadFailed] = useState(false);
  const [bankVersion, setBankVersion] = useState(0);
  const [mcqAnswers, setMcqAnswers] = useState<Record<number, number>>({});
  const [selfCheckAnswers, setSelfCheckAnswers] = useState<Record<number, number>>({});

  useEffect(() => {
    let cancelled = false;
    ensureHighYieldForSubject(subjectSlug).then(() => {
      if (!cancelled) setBankVersion((version) => version + 1);
    });
    return () => {
      cancelled = true;
    };
  }, [subjectSlug]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setSources([]);
    setSupplementary(null);
    setNoteLoadFailed(false);
    setMcqAnswers({});
    setSelfCheckAnswers({});

    const classDir = classDirOfTrack(classSlug);

    /**
     * One built manifest entry → its note body.
     *
     * The gated endpoint is authoritative for members, but the same payload is
     * already shipped publicly under `public/data/syllabus-notes` (byte-checked
     * by `content:build --check`). When the endpoint is unavailable the shipped
     * copy is used so the page renders instead of going blank.
     */
    const loadManifestNote = async (meta: ManifestItem): Promise<RichTopicConcept | null> => {
      try {
        return await fetchTopicNoteBody({
          kind: kindForSource(meta.source),
          classSlug,
          subjectSlug,
          unitSlug: unitId,
          filename: meta.filename,
        });
      } catch {
        try {
          return await loadData<RichTopicConcept>(
            `syllabus-notes/${subjectSlug}/${meta.unitSlug}/${meta.filename}`,
          );
        } catch {
          return null;
        }
      }
    };

    loadData<ManifestItem[]>(`syllabus-notes/${subjectSlug}/_manifest.json`)
      .then(async (manifest) => {
        if (cancelled) return;

        // 1. Class-correct source first: `content/manifest.json` embeds the
        //    payload and its path names the real class dir + filename, so a
        //    class-12 page reads its own file rather than a class-11 copy.
        let supplementaryManifest: Array<{ path: string; data: RichTopicConcept }> = [];
        try {
          supplementaryManifest = await loadData<Array<{ path: string; data: RichTopicConcept }>>(
            "content/manifest.json",
          );
        } catch {
          // Corpus unavailable — fall through to the flat manifest below.
        }
        if (cancelled) return;

        // Rank corpus candidates exactly like the flat branch: match quality
        // first, then content richness (total note characters — a 7-block
        // deep-dive beats a 14-line stub list that history happened to place
        // earlier in the corpus), then original corpus order.
        const corpusCandidates = supplementaryManifest
          .map((item, index) => {
            const parsed = parseContentPath(item.path);
            if (!parsed || parsed.classDir !== classDir || parsed.unitSlug !== unitId) return null;
            if (!isContentUnlockKind(parsed.kind)) return null;
            const filename = filenameFromContentPath(item.path);
            const topicSlugOfItem =
              typeof item.data?.topicSlug === "string" ? item.data.topicSlug : undefined;
            if (!noteMatchesTopic(topicSlugOfItem, filename, topicSlug)) return null;
            const noteChars = Array.isArray(item.data?.notes)
              ? item.data.notes.reduce((sum, n) => sum + (typeof n === "string" ? n.length : 0), 0)
              : 0;
            return { topicSlug: topicSlugOfItem, filename, noteChars, index, item, kind: parsed.kind };
          })
          .filter((c): c is NonNullable<typeof c> => c !== null);
        const best = pickCanonicalNoteEntry(corpusCandidates, topicSlug);
        const match = best?.item;

        if (match && best) {
          const parsed = parseContentPath(match.path);
          const filename = filenameFromContentPath(match.path);
          let body: RichTopicConcept | null = null;
          if (filename && parsed && isContentUnlockKind(best.kind)) {
            try {
              body = await fetchTopicNoteBody({
                kind: best.kind,
                classSlug,
                subjectSlug: parsed.subjectSlug ?? subjectSlug,
                unitSlug: unitId,
                filename,
              });
            } catch {
              body = null;
            }
          }
          if (cancelled) return;
          if (body) setSupplementary(body);
          else setSupplementary(match.data);
        } else {
          // 2. Fallback: the flat subject manifest — notes filed under shared
          //    or legacy unit folders (and near-miss slugs) still surface
          //    here; the shipped public copy is the load fallback in
          //    `loadManifestNote`, so cross-class entries render too.
          const wantedUnit = resolveUnitSlug(unitId);
          const relevant = manifest.filter(
            (item) =>
              resolveUnitSlug(item.unitSlug) === wantedUnit &&
              noteMatchesTopic(item.topicSlug, item.filename, topicSlug),
          );
          if (relevant.length > 0) {
            // Rank candidates by match quality (exact slug beats a prefix-matched
            // legacy stub) before duplicateType, then load in that order until one
            // resolves — a 4-block stub must never outrank the detailed note it
            // duplicates just because it appears first in the manifest.
            const ranked = relevant
              .map((meta, index) => ({ meta, index }))
              .sort((a, b) => {
                const qa = noteMatchQuality(a.meta.topicSlug, a.meta.filename, topicSlug);
                const qb = noteMatchQuality(b.meta.topicSlug, b.meta.filename, topicSlug);
                if (qa !== qb) return qb - qa;
                const da = a.meta.duplicateType ?? 1;
                const db = b.meta.duplicateType ?? 1;
                if (da !== db) return da - db;
                return a.index - b.index;
              })
              .map((r) => r.meta);
            let canonical: { meta: ManifestItem; data: RichTopicConcept } | null = null;
            for (const meta of ranked) {
              const data = await loadManifestNote(meta);
              if (cancelled) return;
              if (data) {
                canonical = { meta, data };
                break;
              }
            }
            setSources(canonical ? [canonical] : []);
            if (!canonical) setNoteLoadFailed(true);
          } else {
            // Neither source carries a note for this topic.
            setNoteLoadFailed(true);
          }
        }

        if (!cancelled) setLoading(false);
      })
      .catch(() => {
        if (!cancelled) {
          setNoteLoadFailed(true);
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [subjectSlug, unitId, topicSlug]);

  const highYield = useMemo(() => {
    void bankVersion;
    return getLoadedHighYieldTopicData(subjectSlug, topicSlug, topicTitle, unitId);
  }, [subjectSlug, topicSlug, topicTitle, unitId, bankVersion]);
  const factBank = useMemo(
    () => highYield ?? emptyHighYieldTopicData(topicTitle, subjectSlug),
    [highYield, topicTitle, subjectSlug],
  );
  const activeData = sources[0]?.data ?? supplementary;

  const rawNotes = activeData?.notes ?? [];
  const rawExamples = (activeData?.examples ?? []).filter((item) => !isBoilerplate(item));
  const rawImportantConcepts = activeData?.importantConcepts ?? [];
  const rawImportantNotes = activeData?.importantNotes ?? [];
  const rawImportantStatements = activeData?.importantStatements ?? [];
  const rawExamNotes = activeData?.examNotes ?? [];
  // Worked exercises carry the full working (question → steps → answer) and
  // previously rendered nowhere; the Details sheet shows all of them.
  const workedExercises = useMemo(
    () => (activeData?.exercises ?? []).filter((exercise) => exercise.question?.trim()),
    [activeData],
  );
  const hasBlocks = Array.isArray(activeData?.blocks) && (activeData?.blocks as unknown[]).length > 0;
  const summary = activeData?.summary;
  const rawUniversalFacts = activeData?.universalFacts ?? [];
  const rawSpecialNotes = activeData?.specialNotes ?? [];
  const rawConfusion = activeData?.confusion ?? [];
  const rawKeyPoints = (activeData?.keyPoints ?? []).filter((item) => !isBoilerplate(item));
  const rawFormulas = (activeData?.formulas ?? []).filter((item) => !isBoilerplate(item));
  const rawExamShortTricks = activeData?.examShortTricks ?? [];
  const rawImportantTasks = activeData?.importantTasks ?? [];
  const rawPracticeQuestions = (activeData?.practiceQuestions ?? []).filter((item) => !isBoilerplate(item));
  const rawPractice = activeData?.practice ?? [];
  // Authored concept map for this topic (only ~10 JSONs carry one today; every
  // other topic gets a map derived in features/docs/doc-mindmap.ts).
  const rawMindmap = activeData?.mindmap ?? null;
  const languageStudy = activeData?.languageStudy;
  const rawNumericals = activeData?.numericals ?? [];
  const rawMcqs = (activeData?.mcs ?? []).filter((item) => item.question?.trim() && item.options?.length > 0);

  const entranceQuestions = useMemo(() => getEntranceQuestions(subjectSlug, unitId), [subjectSlug, unitId]);
  const populatedFormulas = useMemo(
    () => rawFormulas.length > 0
      ? rawFormulas
      : factBank.speedFormulas.map((formula) => `**${formula.name}**: $${formula.formula}$ — ${formula.description}${formula.dimensions ? ` [Dimension: $${formula.dimensions}$]` : ""}`),
    [rawFormulas, factBank],
  );
  const structuredFormulas = useMemo(() => rawFormulas.length > 0 ? [] : factBank.speedFormulas, [rawFormulas, factBank]);
  const populatedExamples = useMemo(
    () => rawExamples.length > 0
      ? rawExamples
      : factBank.workedNumericals.map((example) => `**Problem:** ${example.problem}\n\n**Given:** ${example.given}\n\n${example.steps.map((step, index) => `**Step ${index + 1}:** ${step}`).join("\n\n")}\n\n**Answer:** ${example.answer}`),
    [rawExamples, factBank],
  );
  const populatedKeyPoints = useMemo(
    () => rawKeyPoints.length > 0
      ? rawKeyPoints
      : factBank.keyTermsAndDefinitions.map((item) => `**${item.term}**: ${item.definition} *(Why it matters: ${item.significance})*`),
    [rawKeyPoints, factBank],
  );
  const conceptCheckQuiz = useMemo(
    () => factBank.entranceTraps.slice(0, 3).map((trap, index) => ({
      id: index,
      question: `Concept check ${index + 1}: which statement is accurate?`,
      options: [trap.trap, trap.truth],
      explanation: `${trap.truth} (${trap.examRef})`,
    })),
    [factBank],
  );

  if (loading) {
    return (
      <div id="topic-notes" className="flex scroll-mt-24 flex-col items-center justify-center gap-3 py-12" role="status" aria-live="polite" aria-busy="true">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" aria-hidden="true" />
        <p className="text-sm text-muted-foreground">Loading the syllabus document and learning activities…</p>
      </div>
    );
  }


  if (section === "mcq") {
    return (
      <div id="topic-notes" className="scroll-mt-24">
        <LearningSection
          id="topic-mcqs-heading"
          title={`Topic MCQs${rawMcqs.length ? ` — ${rawMcqs.length} questions` : ""}`}
          description="Choose an answer to reveal the correct option immediately. Scroll down for the next question."
          icon={ListChecks}
          badge="Instant feedback"
        >
          {rawMcqs.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border/70 p-6 text-center">
              <p className="text-sm font-semibold">No topic-specific MCQs are authored yet.</p>
              <p className="mt-2 text-xs text-muted-foreground">Use the Entrance Question Bank tab for the available exam-style practice.</p>
            </div>
          ) : rawMcqs.map((question, questionIndex) => {
            const selected = mcqAnswers[questionIndex];
            const correct = answerIndex(question.answer, question.options);
            return (
              <article key={`${question.question}-${questionIndex}`} className="rounded-2xl border border-border/70 bg-muted/20 p-4 sm:p-5">
                <div className="flex items-start gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/15 text-xs font-bold text-primary">{questionIndex + 1}</span>
                  <h4 className="text-sm font-bold leading-relaxed">{question.question}</h4>
                </div>
                <div className="mt-4 space-y-2 sm:pl-9">
                  {question.options.map((option, optionIndex) => {
                    const revealed = selected !== undefined;
                    const isCorrect = optionIndex === correct;
                    const isSelected = optionIndex === selected;
                    return (
                      <button
                        key={`${option}-${optionIndex}`}
                        type="button"
                        onClick={() => setMcqAnswers((answers) => ({ ...answers, [questionIndex]: optionIndex }))}
                        className={`flex w-full items-start justify-between gap-3 rounded-xl border p-3 text-left text-sm transition-colors ${revealed && isCorrect ? "border-emerald-500/40 bg-emerald-500/10" : revealed && isSelected ? "border-rose-500/40 bg-rose-500/10" : "border-border/60 bg-card hover:border-primary/40"}`}
                      >
                        <span>{String.fromCharCode(65 + optionIndex)}. {option}</span>
                        {revealed && isCorrect && <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />}
                        {revealed && isSelected && !isCorrect && <XCircle className="h-4 w-4 shrink-0 text-rose-500" />}
                      </button>
                    );
                  })}
                </div>
                {selected !== undefined && (
                  <p className="mt-3 rounded-xl border border-sky-500/20 bg-sky-500/5 p-3 text-xs leading-relaxed sm:ml-9">
                    <strong>Correct answer: </strong>{question.answer}
                  </p>
                )}
              </article>
            );
          })}
        </LearningSection>
      </div>
    );
  }

  if (section === "numericals") {
    const additionalNumericals = [...rawNumericals, ...rawPractice];
    return (
      <div id="topic-notes" className="scroll-mt-24 space-y-6">
        <LearningSection
          id="topic-numericals-heading"
          title="Step-by-step numericals"
          description="Follow the given values, reasoning steps and final answer in order. Every problem stays in one vertical reading flow."
          icon={Calculator}
          badge={`${populatedExamples.length + additionalNumericals.length} worked sets`}
        >
          {populatedExamples.length === 0 && additionalNumericals.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-border/70 p-6 text-center text-sm text-muted-foreground">No worked numericals are authored for this topic yet.</p>
          ) : (
            <>
              {populatedExamples.map((example, index) => (
                <article key={`${example}-${index}`} className="rounded-2xl border border-border/60 bg-muted/20 p-4 sm:p-5">
                  <h4 className="mb-3 flex items-center gap-2 text-sm font-bold"><span className="rounded-full bg-primary/15 px-2 py-1 text-xs text-primary">{index + 1}</span>Worked problem</h4>
                  <MathMarkdown content={example} className="space-y-3 text-sm leading-relaxed text-foreground" />
                </article>
              ))}
              {additionalNumericals.map((numerical, index) => (
                <article key={`${numerical}-${index}`} className="rounded-2xl border border-sky-500/20 bg-sky-500/5 p-4 sm:p-5">
                  <h4 className="mb-3 text-sm font-bold text-sky-600 dark:text-sky-400">Additional numerical {index + 1}</h4>
                  <MathMarkdown content={numerical} className="text-sm leading-relaxed" />
                </article>
              ))}
            </>
          )}
        </LearningSection>

        {(rawPracticeQuestions.length > 0 || rawImportantTasks.length > 0) && (
          <LearningSection id="topic-practice-heading" title="Practice after the worked examples" icon={FileText} badge="Your turn">
            {rawPracticeQuestions.map((question, index) => (
              <div key={`${question}-${index}`} className="flex items-start gap-3 rounded-xl border border-border/60 p-4 text-sm leading-relaxed">
                <strong className="shrink-0 text-primary">Q{index + 1}</strong><span>{question}</span>
              </div>
            ))}
            {rawImportantTasks.map((task, index) => (
              <div key={`${task}-${index}`} className="flex items-start gap-3 rounded-xl bg-emerald-500/5 p-3 text-sm"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />{task}</div>
            ))}
          </LearningSection>
        )}
      </div>
    );
  }

  if (section === "entrance") {
    return (
      <div id="topic-notes" className="scroll-mt-24">
        <LearningSection
          id="topic-entrance-heading"
          title={`Entrance Question Bank — ${entranceQuestions.length} questions`}
          description="Use Learn mode for immediate explanations or Test mode to attempt the full vertical bank before scoring."
          icon={Target}
          badge="CEE / IOE / NEB"
        >
          <EntranceQuiz questions={entranceQuestions} title={topicTitle} />
        </LearningSection>
      </div>
    );
  }

  if (section === "self-check") {
    return (
      <div id="topic-notes" className="scroll-mt-24">
        <LearningSection
          id="topic-self-check-heading"
          title="Quick 3-question self-check"
          description="Answer without reopening the notes. Each choice immediately explains the misconception or confirms the correct idea."
          icon={Brain}
          badge="Recall, don't reread"
        >
          {conceptCheckQuiz.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-border/70 p-6 text-center text-sm text-muted-foreground">No self-check questions are available for this topic yet.</p>
          ) : conceptCheckQuiz.map((question, index) => {
            const selected = selfCheckAnswers[question.id];
            return (
              <article key={question.id} className="rounded-2xl border border-border/70 bg-muted/20 p-4 sm:p-5">
                <div className="flex items-start gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-500/15 text-xs font-bold text-indigo-500">{index + 1}</span>
                  <h4 className="text-sm font-bold">{question.question}</h4>
                </div>
                <div className="mt-4 space-y-2 sm:pl-9">
                  {question.options.map((option, optionIndex) => {
                    const revealed = selected !== undefined;
                    const isCorrect = optionIndex === 1;
                    const isSelected = selected === optionIndex;
                    return (
                      <button
                        key={`${option}-${optionIndex}`}
                        type="button"
                        onClick={() => setSelfCheckAnswers((answers) => ({ ...answers, [question.id]: optionIndex }))}
                        className={`flex w-full items-start justify-between gap-3 rounded-xl border p-3 text-left text-sm ${revealed && isCorrect ? "border-emerald-500/40 bg-emerald-500/10" : revealed && isSelected ? "border-rose-500/40 bg-rose-500/10" : "border-border/60 bg-card hover:border-indigo-500/40"}`}
                      >
                        <span>{option}</span>
                        {revealed && isCorrect && <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />}
                      </button>
                    );
                  })}
                </div>
                {selected !== undefined && <p className="mt-3 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3 text-xs leading-relaxed sm:ml-9"><strong>Explanation: </strong>{question.explanation}</p>}
              </article>
            );
          })}
        </LearningSection>
      </div>
    );
  }

  return (
    <A4DocumentSurface className="mt-0" innerClassName="a4-notebook-flow">
      <article aria-label={`${topicTitle} study notes`}>
        {/* Post-style paper masthead — notes read like the chapter Post paper. */}
        <header className="mb-8 border-b-2 border-slate-800 pb-5 text-center">
          <p className="text-xs font-bold uppercase tracking-[0.2em]">NEB Study Notes</p>
          <h1 className="mt-3 text-2xl font-extrabold">{topicTitle}</h1>
          <p className="mt-1 text-sm text-slate-600">
            {classSlug.replace(/-notes$/, "").replace(/-/g, " ")} · {subjectSlug} · Unit: {unitId.replace(/-/g, " ")}
          </p>
          <div className="mt-3 flex justify-center">
            <BookmarkButton
              item={{
                id: `topic:${classSlug}:${subjectSlug}:${unitId}:${topicSlug}`,
                title: topicTitle,
                subtitle: `${subjectSlug} · ${unitId.replace(/-/g, " ")}`,
                href: `/chapters/${unitId}/topics/${topicSlug}`,
                kind: "topic",
              }}
            />
          </div>
        </header>
        <div id="topic-notes" className="scroll-mt-24">
        {(subjectSlug.toLowerCase().includes("chem") ||
          topicTitle.toLowerCase().includes("element") ||
          topicTitle.toLowerCase().includes("atom")) && (
          <p className="a4-notebook-kicker mb-2">
            <Link href="/periodic-table" className="underline underline-offset-2">
              Open periodic table &amp; CEE questions
            </Link>
          </p>
        )}

        {noteLoadFailed && !activeData && (
          <p role="status" className="mb-3 text-sm leading-relaxed text-amber-900">
            This topic&apos;s document body could not be loaded. Refresh the page to retry; diagrams and checks below may still work.
          </p>
        )}

        {languageStudy && (
          <LanguageStudyView
            study={languageStudy}
            language={subjectSlug === "nepali" ? "nepali" : "english"}
            exercisesHref={`/${classSlug}/${subjectSlug}/chapters/${unitId}/topics/${topicSlug}/exercises`}
          />
        )}

        {/* When a topic ships no structured blocks, its raw note lines are the body. */}
        {!hasBlocks && rawNotes.length > 0 && (
          <div className="space-y-2">
            {rawNotes.map((note, index) => (
              <MathMarkdown key={`note-${index}`} content={note} className="text-sm leading-relaxed" />
            ))}
          </div>
        )}
        <NoteBlocks blocks={activeData?.blocks} formulaSpecs={activeData?.formulaSpecs} />

        {/*
         * Details completion: every concept-JSON field that no other surface
         * renders appears here, so the Details sheet is truly complete.
         * Everything goes through MathMarkdown, so KaTeX/LaTeX works in all.
         */}
        <div className="mt-6 space-y-6">
          {populatedKeyPoints.length > 0 && (
            <PaperDetailSection title="Key points" items={populatedKeyPoints} />
          )}
          {summary ? (
            <section className="break-inside-avoid space-y-2">
              <h3 className="border-b border-slate-400 pb-2 text-base font-bold">In summary</h3>
              <MathMarkdown content={summary} className="text-sm leading-relaxed" />
            </section>
          ) : null}
          {rawImportantConcepts.length > 0 && (
            <PaperDetailSection title="Important concepts" items={rawImportantConcepts} />
          )}
          {rawImportantNotes.length > 0 && (
            <PaperDetailSection title="Important notes" items={rawImportantNotes} />
          )}
          {rawImportantStatements.length > 0 && (
            <PaperDetailSection title="Key statements" items={rawImportantStatements} />
          )}
          {(rawExamNotes.length > 0 || rawExamShortTricks.length > 0) && (
            <PaperDetailSection
              title="Exam notes and short tricks"
              items={[...rawExamNotes, ...rawExamShortTricks]}
            />
          )}
          {rawConfusion.length > 0 && (
            <PaperDetailSection title="Common confusions" items={rawConfusion} />
          )}
          {rawUniversalFacts.length > 0 && (
            <PaperDetailSection title="Universal facts" items={rawUniversalFacts} />
          )}
          {rawSpecialNotes.length > 0 && (
            <PaperDetailSection title="Special notes" items={rawSpecialNotes} />
          )}
          {rawPracticeQuestions.length > 0 && (
            <PaperDetailSection title="Practice questions" items={rawPracticeQuestions} ordered />
          )}
          {workedExercises.length > 0 && (
            <section className="break-inside-avoid space-y-2">
              <h3 className="border-b border-slate-400 pb-2 text-base font-bold">
                Worked exercises — with the working
              </h3>
              <div className="space-y-3">
                {workedExercises.map((exercise, index) => (
                  <WorkedExercise key={exercise.id ?? index} exercise={exercise} index={index} />
                ))}
              </div>
            </section>
          )}
        </div>

        {hasHighYieldTopicData(highYield) && <FactBank factBank={factBank} />}

        <VisualWorkspace
          notebook
          classSlug={classSlug}
          subjectSlug={subjectSlug}
          unitId={unitId}
          topicSlug={topicSlug}
          topicTitle={topicTitle}
          concepts={activeData ? [activeData] : []}
        />

        <p className="mt-8 border-t border-slate-300 pt-3 text-center text-xs text-slate-500">
          Source: {`${classSlug} · ${subjectSlug} · ${unitId} · ${topicSlug}`}
        </p>
        </div>
      </article>
    </A4DocumentSurface>
  );
}
