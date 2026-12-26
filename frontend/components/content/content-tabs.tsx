"use client";

import type { ComponentType, ReactNode } from "react";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookMarked,
  BookOpen,
  Brain,
  Calculator,
  Download,
  ExternalLink,
  FileText,
  Link2,
  ListChecks,
  FileQuestion,
  Loader2,
  NotebookPen,
  Plus,
  Sparkles,
  Target,
  Trash2,
} from "lucide-react";
import { ConceptFieldPanel, type RavikishanConceptField } from "./ravikishan-concept-panels";
import { RavikishanTopicResources } from "./ravikishan-topic-resources";
import { CuratedNotesTab } from "./curated-notes-tab";
import { TopicJournalPanel } from "./topic-journal-panel";
import { TopicVerticalNotes, type TopicLearningSection } from "./topic-vertical-notes";
import { EmptyState } from "./empty-state";
import { AnalyticalGeometryResources } from "./analytical-geometry-resources";
import { LimitsContinuityResources } from "./limits-continuity-resources";
import { LogicSetsResources } from "./logic-sets-resources";
import { FunctionsResources } from "./functions-resources";
import { CurveSketchingResources } from "./curve-sketching-resources";
import { SequenceSeriesResources } from "./sequence-series-resources";
import { MatricesDeterminantsResources } from "./matrices-determinants-resources";
import { QuadraticEquationResources } from "./quadratic-equation-resources";
import { ComplexNumberResources } from "./complex-number-resources";
import { DifferentiationResources } from "./differentiation-resources";
import { ApplicationDerivativesResources } from "./application-derivatives-resources";
import { AntiderivativesResources } from "./antiderivatives-resources";
import { NumericalIntegrationResources } from "./numerical-integration-resources";
import { TrigonometryResources } from "./trigonometry-resources";
import { VectorsResources } from "./vectors-resources";
import { StatisticsProbabilityResources } from "./statistics-probability-resources";
import { getTopicPath } from "@/features/syllabus/content-router";
import { hasLanguageProTrack } from "@/features/syllabus/language-pro";
import { getTopicEntryBySlug } from "@/lib/core/syllabus";
import type { SyllabusUnit } from "@/lib/core/syllabus";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DirectStreamPdfBlocks } from "./direct-stream-pdf-blocks";
import { NepalieducateStreamBlocks } from "./nepalieducate-stream-blocks";
import { NoteswiftStreamBlocks } from "./noteswift-stream-blocks";
import {
  getChapterDocs,
  getChapterNepalieducateStreamPdfs,
  getChapterNoteswiftStreamPdfs,
  getChapterStreamPdfs,
  type ChapterDoc,
} from "@/lib/chapter-resources";
import { pdfViewerHref, downloadDoc, downloadFileName } from "@/lib/pdf-src";
import { useSession } from "@/features/auth/hooks/use-session";
import { ACCESS_LABELS, hasLevel, type AccessLevel } from "@/lib/core/access-level";
import { A4DocumentSurface } from "@/features/docs/academic-doc-layout";
import { isStandaloneReaderChrome } from "@/lib/standalone-reader";
import { renderNoteHtml } from "@/lib/content/pipeline";
import { ensureMathDelimiters } from "@/lib/content/katex";
import {
  fetchCommunityModelSets,
  type CommunityModelSetItem,
} from "@/lib/api/community";

export type CompanionTabProfile =
  | "default"
  | "language-syllabus-pro"
  /** Legacy id kept so existing call sites keep resolving to the language set. */
  | "nepali-syllabus-pro";

type ContentTabsProps = {
  classSlug: string;
  subjectSlug: string;
  unitId: string;
  topicSlug: string;
  unit?: SyllabusUnit;
  /** Nepali syllabus topics use the language pro tab set (no MCQ / numerical / entrance rails). */
  tabProfile?: CompanionTabProfile;
};

type ResourceSpec = {
  title: string;
  description: string;
  component: ComponentType;
  match: (unitId: string, subjectSlug: string, topicSlug: string) => boolean;
};

const ALGEBRA_SECTION = {
  title: "Algebra Resources",
  description:
    "Interactive resources for logic, functions, curve sketching, sequences, matrices, quadratic equations, and complex numbers.",
};

const ALGEBRA_TOPIC_RESOURCES: {
  keyword: string;
  title: string;
  description: string;
  component: ComponentType;
}[] = [
  { keyword: "logic", title: "Logic & Sets", description: "Statement logic, set operations, and Venn diagram applications.", component: LogicSetsResources },
  { keyword: "function", title: "Functions", description: "Domain, range, composition, inverse functions, and types of functions.", component: FunctionsResources },
  { keyword: "curve", title: "Curve Sketching", description: "Increasing/decreasing intervals, maxima/minima, and concavity analysis.", component: CurveSketchingResources },
  { keyword: "sequence", title: "Sequences & Series", description: "AP/GP, convergence tests, mean value theorem, and series sums.", component: SequenceSeriesResources },
  { keyword: "matrice", title: "Matrices & Determinants", description: "Matrix operations, determinants, and solving linear systems.", component: MatricesDeterminantsResources },
  { keyword: "quadratic", title: "Quadratic Equations", description: "Factorization, completing the square, and nature of roots.", component: QuadraticEquationResources },
  { keyword: "complex", title: "Complex Numbers", description: "Argand diagram, polar form, and De Moivre's theorem.", component: ComplexNumberResources },
];

const UNIT_RESOURCES: ResourceSpec[] = [
  { title: "Analytical Geometry Resources", description: "PDF exercise solutions, theory summaries, and interactive conic section & straight-line visualizations for this unit.", component: AnalyticalGeometryResources, match: (u, s) => u === "analytic-geometry" && s === "mathematics" },
  { title: "Trigonometry Resources", description: "Interactive unit circle, inverse trigonometric functions, and trigonometric equation solver.", component: TrigonometryResources, match: (u, s) => u === "trigonometry" && s === "mathematics" },
  { title: "Vectors Resources", description: "Interactive 2D vector diagrams, dot product visualization, and linear dependence explorer.", component: VectorsResources, match: (u, s) => u === "vectors" && s === "mathematics" },
  { title: "Statistics & Probability Resources", description: "Interactive data dispersion analyzer, probability experiments, and binomial distribution visualizer.", component: StatisticsProbabilityResources, match: (u, s) => u === "statistics-and-probability" && s === "mathematics" },
  { title: "Limits and Continuity Resources", description: "Interactive limit visualizations, continuity analysis, and theory summaries for this unit.", component: LimitsContinuityResources, match: (u, s) => u === "limits-and-continuity" && s === "mathematics" },
  { title: "Differentiation Resources", description: "Interactive derivative calculators, tangent/normal visualizations, and theory summaries.", component: DifferentiationResources, match: (u, s) => u === "differentiation" && s === "mathematics" },
  { title: "Application of Derivatives", description: "Tangent/normal lines, max/min, increasing/decreasing intervals, rate of change.", component: ApplicationDerivativesResources, match: (u, s) => u === "application-of-derivatives" && s === "mathematics" },
  { title: "Antiderivatives & Integration", description: "Indefinite integrals, definite integrals, area under curves, and fundamental theorem.", component: AntiderivativesResources, match: (u, s) => u === "antiderivatives" && s === "mathematics" },
  { title: "Numerical Integration", description: "Trapezoidal rule, Simpson's rule, and numerical approximation methods.", component: NumericalIntegrationResources, match: (u, s) => u === "numerical-integration" && s === "mathematics" },
];

// Nepali Math XI unit capsules (Mat. 007). Each unit's Resources tab leads with
// exactly one capsule; the four calculus sub-units all belong to Unit 6.
const MATH_NEPALI_CAPSULES: Record<number, { name: string; file: string }> = {
  1: { name: "Algebra", file: "Math_XI_Unit_01_algebra_NP.docx" },
  2: { name: "Trigonometry", file: "Math_XI_Unit_02_trigonometry_NP.docx" },
  3: { name: "Analytic Geometry", file: "Math_XI_Unit_03_analytic-geometry_NP.docx" },
  4: { name: "Vectors", file: "Math_XI_Unit_04_vectors_NP.docx" },
  5: { name: "Statistics & Probability", file: "Math_XI_Unit_05_statistics-probability_NP.docx" },
  6: { name: "Calculus", file: "Math_XI_Unit_06_calculus_NP.docx" },
  7: { name: "Computational Methods / Mechanics", file: "Math_XI_Unit_07_computational-mechanics_NP.docx" },
};

const MATH_UNIT_CAPSULE_NO: Record<string, number> = {
  algebra: 1,
  trigonometry: 2,
  "analytic-geometry": 3,
  vectors: 4,
  "statistics-and-probability": 5,
  "limits-and-continuity": 6,
  differentiation: 6,
  "application-of-derivatives": 6,
  antiderivatives: 6,
  "numerical-integration": 7,
};

function NepaliCapsuleCard({ unitNo }: { unitNo: number }) {
  const capsule = MATH_NEPALI_CAPSULES[unitNo];
  return (
    <div className="flex items-start gap-3 p-3 rounded-lg border border-emerald-200 dark:border-emerald-800 bg-emerald-50/40 dark:bg-emerald-950/20">
      <FileText className="w-5 h-5 text-emerald-600 mt-0.5 shrink-0" />
      <div className="flex-1 min-w-0">
        <h4 className="text-sm font-semibold">Unit {unitNo} — {capsule.name}: नेपाली रिसोर्स केप्सुल</h4>
        <p className="text-xs text-muted-foreground mt-0.5">
          Likely NEB questions with short answers and exam shortcuts, comparison tables, professor&apos;s theory with viva bank, and a quick memo.
        </p>
      </div>
      <Button asChild size="sm" variant="outline" className="shrink-0">
        <a href={`/materials/${capsule.file}`} download>
          <ExternalLink className="w-3.5 h-3.5 mr-1" />
          Download DOCX
        </a>
      </Button>
    </div>
  );
}

function ResourceCard({ title, description, Component }: { title: string; description: string; Component: ComponentType }) {
  return (
    <Card className="border-primary/20">
      <CardHeader>
        <CardTitle className="text-lg">{title}</CardTitle>
        <p className="text-sm text-muted-foreground mt-0.5">{description}</p>
      </CardHeader>
      <CardContent>
        <Component />
      </CardContent>
    </Card>
  );
}

function renderResources(
  classSlug: string,
  unitId: string,
  subjectSlug: string,
  topicSlug: string,
  topicTitle: string,
): ReactNode {
  const body = renderUnitResources(classSlug, unitId, subjectSlug, topicSlug, topicTitle);
  const capsuleNo = subjectSlug === "mathematics" ? MATH_UNIT_CAPSULE_NO[unitId] : undefined;
  if (!capsuleNo) return body;
  return (
    <div className="space-y-4">
      <NepaliCapsuleCard unitNo={capsuleNo} />
      {body}
    </div>
  );
}

function renderUnitResources(
  classSlug: string,
  unitId: string,
  subjectSlug: string,
  topicSlug: string,
  topicTitle: string,
): ReactNode {
  // Class 11 Algebra — topic-level classification within the unit section
  if (unitId === "algebra" && subjectSlug === "mathematics") {
    const sub = ALGEBRA_TOPIC_RESOURCES.find((r) => topicSlug.includes(r.keyword));
    return (
      <div className="space-y-4">
        <div className="space-y-2">
          <h2 className="text-2xl font-semibold tracking-tight">{ALGEBRA_SECTION.title}</h2>
          <p className="text-sm text-muted-foreground">{ALGEBRA_SECTION.description}</p>
        </div>
        <div className="flex items-start gap-3 p-3 rounded-lg border border-blue-200 dark:border-blue-800 bg-blue-50/40 dark:bg-blue-950/20">
          <FileText className="w-5 h-5 text-blue-500 mt-0.5 shrink-0" />
          <div className="flex-1 min-w-0">
            <h4 className="text-sm font-semibold">NEB Class 11 Algebra — Official Master Resource Document</h4>
            <p className="text-xs text-muted-foreground mt-0.5">
              Complete unit notes covering Logic, Real Numbers, Functions, Curves, Sequences, Matrices, Quadratics, Complex Numbers, and Binomial Theorem.
            </p>
          </div>
          <Button asChild size="sm" variant="outline" className="shrink-0">
            <a href="/materials/Math_XI_Unit_01_algebra.docx">
              <ExternalLink className="w-3.5 h-3.5 mr-1" />
              Download DOCX
            </a>
          </Button>
        </div>
        {sub ? (
          <ResourceCard title={sub.title} description={sub.description} Component={sub.component} />
        ) : (
          <EmptyState
            title={`No interactive resource for ${topicTitle} yet`}
            description={`The theory for ${topicTitle} is fully covered by the Class 11 Algebra master document above and by this topic's Details tab — nothing is missing from the syllabus itself. An interactive drill for this specific topic is authored here only when it adds something the notes cannot show.`}
            action={{
              label: "Open the mathematics notes hub",
              href: `/${classSlug}-notes/mathematics`,
            }}
          />
        )}
      </div>
    );
  }

  // Unit-level resources for all other matches
  const spec = UNIT_RESOURCES.find((r) => r.match(unitId, subjectSlug, topicSlug));
  if (!spec) {
    return (
      <EmptyState
        title={`No dedicated interactive resource for ${topicTitle}`}
        description="This topic's Details tab carries the full authored theory, and the chapter documents above cover the unit. A purpose-built interactive for this topic is added only when it genuinely teaches something static notes cannot — a missing one here is not a gap in the syllabus coverage."
        action={{
          label: `Open the ${subjectSlug} notes hub`,
          href: `/${classSlug}-notes/${subjectSlug}`,
        }}
      />
    );
  }
  return (
    <div className="space-y-4">
      <ResourceCard title={spec.title} description={spec.description} Component={spec.component} />
    </div>
  );
}

type TabKind = "learning" | "field" | "journal" | "resources" | "curated" | "post";

type ContentTab = {
  id: string;
  label: string;
  icon: ComponentType<{ className?: string }>;
  minTier: AccessLevel;
  kind: TabKind;
  learningSection?: TopicLearningSection;
  field?: RavikishanConceptField;
  description: string;
};

/**
 * Language syllabus pro topics (Nepali and English) — the language study
 * surface: companion tabs only, no STEM practice rails.
 */
export const LANGUAGE_SYLLABUS_PRO_TAB_IDS = [
  "notes",
  "self-check",
  "curated-notes",
  "related",
  "bounds",
  "exam-tips",
  "journal",
  "resources",
  "post",
] as const;

const ALL_COMPANION_TABS: ContentTab[] = [
  { id: "notes", label: "Details", icon: FileText, minTier: "member", kind: "learning", learningSection: "notes", description: "The complete chapter on one A4 sheet — full notes with KaTeX math, key points, exam notes, common confusions and every worked exercise." },
  { id: "mcq", label: "MCQs", icon: ListChecks, minTier: "member", kind: "learning", learningSection: "mcq", description: "Answer topic MCQs vertically with immediate feedback." },
  { id: "numericals", label: "Step-by-step Numericals", icon: Calculator, minTier: "member", kind: "learning", learningSection: "numericals", description: "Follow worked problems, then try the related practice." },
  { id: "entrance", label: "Entrance Question Bank", icon: Target, minTier: "member", kind: "learning", learningSection: "entrance", description: "Practise the full entrance bank in Learn or Test mode." },
  { id: "self-check", label: "Quick 3 Self-check", icon: Brain, minTier: "member", kind: "learning", learningSection: "self-check", description: "Recall three key ideas without reopening the document." },
  { id: "curated-notes", label: "Curated Notes", icon: Sparkles, minTier: "member", kind: "curated", description: "One tap — Veer writes compact revision notes from your progress and quiz history." },
  { id: "related", label: "Related Topics", icon: Link2, minTier: "member", kind: "field", field: "related", description: "Topics that connect to this one." },
  { id: "bounds", label: "Bounds & Limits", icon: Target, minTier: "member", kind: "field", field: "bounds", description: "Where each formula stops being valid." },
  { id: "exam-tips", label: "Exam Tips", icon: BookMarked, minTier: "plus", kind: "field", field: "examNotes", description: "How the exam asks — and how to answer." },
  { id: "journal", label: "Journal", icon: NotebookPen, minTier: "plus", kind: "journal", description: "Your private study journal for this topic." },
  { id: "resources", label: "Resources & Docs", icon: FileText, minTier: "member", kind: "resources", description: "All documents, added PDFs and unit resources." },
  { id: "post", label: "Post", icon: FileQuestion, minTier: "owner", kind: "post", description: "Daily AI-written 75-mark NEB model question paper and solved answer key for this chapter." },
];

export function buildCompanionTabs(profile: CompanionTabProfile = "default"): ContentTab[] {
  if (profile !== "default") {
    const allowed = new Set<string>(LANGUAGE_SYLLABUS_PRO_TAB_IDS);
    return ALL_COMPANION_TABS.filter((tab) => allowed.has(tab.id));
  }
  return ALL_COMPANION_TABS;
}

/** Restricted tabs stay visible in a muted, non-interactive state. */
function LockedTabCard({ tab }: { tab: ContentTab }) {
  return (
    <Card aria-disabled="true" className="mx-auto max-w-xl cursor-not-allowed border-border/60 bg-muted/30 p-8 text-center opacity-65 grayscale">
      <div className="mx-auto inline-flex items-center rounded-2xl border border-border/60 bg-muted px-3 py-1.5" aria-disabled="true">
        <span className="text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground/70">
          {ACCESS_LABELS[tab.minTier]}
        </span>
      </div>
      <CardTitle className="mt-4 text-xl text-muted-foreground">
        Will be available here soon
      </CardTitle>
      <p className="mt-2 text-sm text-muted-foreground">{tab.description}</p>
      {/* Restricted content stays visible but inert; no lock icon or plans link. */}
      <p
        aria-disabled="true"
        className="mt-6 inline-flex h-10 cursor-not-allowed items-center rounded-xl border border-border/60 bg-muted/40 px-5 text-sm font-semibold text-muted-foreground/50 grayscale"
      >
        Will be available here soon
      </p>
    </Card>
  );
}

/**
 * The Resources tab's document shelf — ONLY documents filed under this exact
 * chapter in lib/chapter-resources.ts. General references and documents that
 * belong to another unit are deliberately excluded; they stay in the global
 * PDF Library and Resource Vault instead of leaking into every chapter.
 */
function DocumentsAndPdfs({
  classSlug,
  subjectSlug,
  unitId,
}: {
  classSlug: string;
  subjectSlug: string;
  unitId: string;
}) {
  const docs: ChapterDoc[] = useMemo(
    () => getChapterDocs(classSlug, subjectSlug, unitId),
    [classSlug, subjectSlug, unitId],
  );

  return (
    <Card className="border-primary/20">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <CardTitle className="text-lg">Chapter Documents &amp; Added PDFs</CardTitle>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Only the documents filed under this chapter. The full catalog lives in the PDF Library.
            </p>
          </div>
          <Button asChild size="sm" variant="outline" className="shrink-0">
            <Link href="/pdfs">
              PDF Library <ArrowRight className="ml-1 h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {docs.length === 0 ? (
          <p className="rounded-lg border border-dashed border-border/60 p-4 text-xs text-muted-foreground">
            No chapter-specific documents yet. General and full-syllabus references are in the PDF Library.
          </p>
        ) : (
          <ul className="grid gap-2">
            {docs.map((doc) => (
              <li
                key={doc.id}
                className="flex items-start gap-2.5 rounded-lg border border-border/60 bg-muted/20 p-2.5"
              >
                <FileText className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold leading-tight">{doc.title}</p>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">
                    {doc.subject} · {doc.topic} · {doc.kind.toUpperCase()}
                  </p>
                  <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground/80">
                    {doc.description}
                  </p>
                  <div className="mt-1.5 flex gap-3">
                    <a
                      href={doc.kind === "docx" ? doc.href : pdfViewerHref(doc.href, doc.title)}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline"
                    >
                      Open <ExternalLink className="h-3 w-3" />
                    </a>
                    <button
                      type="button"
                      onClick={() => downloadDoc(doc.href, downloadFileName(doc.href, doc.title))}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-muted-foreground hover:text-foreground"
                    >
                      <Download className="h-3 w-3" /> Download
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

function ChapterPostPanel({
  classSlug,
  subjectSlug,
  unitId,
  chapterTitle,
  topics,
}: {
  classSlug: string;
  subjectSlug: string;
  unitId: string;
  chapterTitle: string;
  topics: string[];
}) {
  const [paper, setPaper] = useState<ChapterExamPaper | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [nebSets, setNebSets] = useState<CommunityModelSetItem[]>([]);
  const [nebLoading, setNebLoading] = useState(true);
  const [openAnswers, setOpenAnswers] = useState<Record<string, boolean>>({});

  const scope = `${classSlug}/${subjectSlug}/${unitId}`;

  // Generation runs continuously in the background (the deployed nightly
  // walk plus the running batches), so there is nothing to press here: the
  // tab just reads the saved set from R2 and keeps checking for the next one.
  useEffect(() => {
    let active = true;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const load = async (first: boolean) => {
      if (first) setIsLoading(true);
      try {
        const result = await getChapterPost(scope);
        if (!active) return;
        setError(null);
        setPaper(result.paper);
      } catch (loadError) {
        if (active && first) {
          setError(loadError instanceof Error ? loadError.message : "Could not load the saved paper.");
        }
      } finally {
        if (active) setIsLoading(false);
      }
      if (active) timer = setTimeout(() => void load(false), 60_000);
    };

    void load(true);
    return () => {
      active = false;
      if (timer) clearTimeout(timer);
    };
  }, [scope]);

  // Also load the GitHub Actions NEB model sets for this subject so the Post
  // tab has real solved questions ready immediately alongside the 75-mark paper.
  useEffect(() => {
    let active = true;
    const loadSets = async () => {
      try {
        const res = await fetchCommunityModelSets({
          kind: "neb",
          subject: subjectSlug,
          limit: 25,
        });
        if (active) setNebSets(res.items ?? []);
      } catch {
        if (active) setNebSets([]);
      } finally {
        if (active) setNebLoading(false);
      }
    };
    void loadSets();
    return () => {
      active = false;
    };
  }, [subjectSlug]);

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <p className="text-xs text-muted-foreground print:hidden">
          Verner-generated NEB model paper · 75 marks · written continuously, one chapter after another, and saved
          privately in R2 · this page refreshes itself every minute
        </p>
        {error && <p role="alert" className="rounded-lg border border-rose-300 bg-rose-50 p-3 text-sm text-rose-700 print:hidden">{error}</p>}
        {isLoading && !paper ? (
          <p className="text-sm text-muted-foreground print:hidden">Loading the saved chapter paper…</p>
        ) : paper ? (
          <ChapterPostPaper paper={paper} />
        ) : (
          <div className="space-y-1 rounded-lg border border-dashed border-border p-4 text-sm text-muted-foreground print:hidden">
            <p className="font-semibold text-foreground">This chapter&apos;s 75-mark paper is queued.</p>
            <p>
              Verner writes the chapter sets continuously, one chapter after another, and saves each in
              R2. Check the live NEB subject model sets below while this chapter is generated.
            </p>
          </div>
        )}
      </div>

      <section className="space-y-3 border-t border-border pt-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold capitalize">
              NEB {subjectSlug.replace(/-\d+$/, "")} Model Sets
            </h3>
            <p className="text-xs text-muted-foreground">
              Continuously generated Class 11 &amp; 12 solved board questions for {chapterTitle}.
            </p>
          </div>
          <Link
            href="/ai/community/sets"
            className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
          >
            All CEE &amp; NEB sets
            <ArrowRight className="h-3 w-3" aria-hidden />
          </Link>
        </div>

        {nebLoading ? (
          <p className="text-sm text-muted-foreground">Loading NEB model sets…</p>
        ) : nebSets.length === 0 ? (
          <p className="rounded-lg border border-dashed border-border p-4 text-sm text-muted-foreground">
            No NEB model sets published for this subject yet.
          </p>
        ) : (
          <div className="space-y-3">
            {nebSets.map((item, idx) => {
              const revealed = Boolean(openAnswers[item.id]);
              return (
                <div key={item.id} className="rounded-xl border border-border bg-card p-4 space-y-2.5">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                    <span className="rounded-full bg-primary/10 px-2 py-0.5 text-primary">
                      NEB Set {idx + 1}
                    </span>
                    <span className="rounded-full bg-muted px-2 py-0.5">
                      {item.classLevel === "class-11"
                        ? "Class 11"
                        : item.classLevel === "class-12"
                          ? "Class 12"
                          : "NEB +2"}
                    </span>
                    {item.createdAt && (
                      <span>{item.createdAt.slice(0, 10)}</span>
                    )}
                  </div>
                  <PostText content={item.question} className="text-sm font-medium [&_p]:my-1" />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      setOpenAnswers((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                    }
                  >
                    {revealed ? "Hide Answer & Explanation" : "Show Answer & Explanation"}
                  </Button>
                  {revealed && (
                    <div className="space-y-2 rounded-lg border border-emerald-200 bg-emerald-50/60 p-3 text-sm dark:border-emerald-900 dark:bg-emerald-950/30">
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-wide text-emerald-700 dark:text-emerald-400">
                          Answer
                        </p>
                        <PostText content={item.answer} className="mt-0.5 [&_p]:my-1" />
                      </div>
                      {item.explanation && (
                        <div>
                          <p className="text-[11px] font-bold uppercase tracking-wide text-emerald-700 dark:text-emerald-400">
                            Explanation
                          </p>
                          <PostText content={item.explanation} className="mt-0.5 [&_p]:my-1" />
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

/** One model diagram: the SVG goes through the same sanitizing pipeline as notes. */
function PostDiagram({ diagram }: { diagram: ChapterPostDiagram }) {
  const html = useMemo(() => {
    const captionLine = diagram.caption ? ` ${diagram.caption.replace(/[`\n]/g, " ")}` : "";
    return renderNoteHtml("```svg" + captionLine + "\n" + diagram.svg + "\n```");
  }, [diagram]);
  return (
    <div
      className="edu-visual mx-auto max-w-md [&_svg]:h-auto [&_svg]:w-full"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

/** Rendered inline: `$…$` becomes KaTeX, ``` fences stay code, text stays text. */
function PostText({ content, className = "" }: { content: string; className?: string }) {
  // Agent-solution safety net: Veer occasionally writes LaTeX commands bare
  // (no $...$). ensureMathDelimiters wraps those runs so every solution
  // renders, while already-delimited math goes through unchanged.
  const html = useMemo(() => renderNoteHtml(ensureMathDelimiters(content)), [content]);
  return <div className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}

/**
 * The filled template: each question is its own rectangular box, with an
 * answer box and diagram boxes directly underneath and a side box holding the
 * hint / shortcut / trick. The corrections close the paper.
 */
function ChapterPostTemplateView({ template, header }: { template: ChapterPostTemplate; header: ReactNode }) {
  return (
    <article aria-label="Chapter NEB Post template">
      {header}
      <p className="mb-4 text-center text-xs text-muted-foreground">
        Template of {template.day} · boxes stay, contents change with each set (filled{" "}
        {new Date(template.filledAt).toLocaleString("en-GB", { timeZone: "Asia/Kathmandu" })})
      </p>
      <div className="space-y-8">
        {template.sections.map((section) => (
          <section key={section.id} className="space-y-5">
            <h2 className="border-b-2 border-slate-700 pb-1.5 text-base font-extrabold uppercase tracking-wide">{section.title}</h2>
            {section.items.map((item, index) => (
              <div key={item.id} className="break-inside-avoid rounded-xl border-2 border-slate-700 p-3 sm:p-4">
                <div className="grid gap-3 lg:grid-cols-[1fr_15rem]">
                  <div className="space-y-3">
                    {/* Question box */}
                    <div className="rounded-lg border border-slate-400 p-3">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Question {index + 1}</p>
                      <PostText content={item.question} className="mt-1" />
                      {item.options.length > 0 && (
                        <div className="mt-2 grid grid-cols-2 gap-x-6 gap-y-1">
                          {item.options.map((option, optionIndex) => (
                            <p key={optionIndex}>{String.fromCharCode(97 + optionIndex)}. <PostText content={option} className="inline [&_p]:inline" /></p>
                          ))}
                        </div>
                      )}
                    </div>
                    {/* Answer box */}
                    <div className="rounded-lg border border-emerald-500/60 bg-emerald-50/50 p-3">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">Answer</p>
                      {item.correctAnswer && <p className="mt-0.5 font-semibold">Correct option: ({item.correctAnswer})</p>}
                      <PostText content={item.answer} className="mt-1 [&_p]:my-1" />
                    </div>
                    {/* Diagram boxes, one per diagram */}
                    {item.diagrams.length > 0 && (
                      <div className="grid gap-2 sm:grid-cols-2">
                        {item.diagrams.map((diagram, diagramIndex) => (
                          <div key={diagramIndex} className="rounded-lg border border-dashed border-sky-500/60 p-2">
                            <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-sky-700">Diagram {diagramIndex + 1}</p>
                            <PostDiagram diagram={diagram} />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  {/* Side box: hint / shortcut / trick / what to remember */}
                  <aside className="rounded-lg border border-amber-500/60 bg-amber-50/60 p-3 lg:self-start">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-amber-700">Hint · Shortcut · Trick</p>
                    {item.hint ? (
                      <PostText content={item.hint} className="mt-1 [&_p]:my-1 [&_p]:text-sm" />
                    ) : (
                      <p className="mt-1 text-sm text-muted-foreground">Written by the hint agent for this box.</p>
                    )}
                  </aside>
                </div>
              </div>
            ))}
          </section>
        ))}
      </div>
      {template.corrections.length > 0 && (
        <section className="mt-8 rounded-xl border-2 border-violet-500/50 bg-violet-50/50 p-4">
          <h2 className="text-sm font-extrabold uppercase tracking-wide text-violet-700">Corrections &amp; guidance</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
            {template.corrections.map((correction, index) => (
              <li key={index}><PostText content={correction} className="inline [&_p]:inline" /></li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}

function ChapterPostPaper({ paper }: { paper: ChapterExamPaper }) {
  // MCQs first (Group A), then short and long answers mixed one after
  // another (owner request: "a mix of short and long … one after another"),
  // with the answer key following the same order.
  const mcqs = paper.questions.filter((question) => question.format === "mcq");
  const shorts = paper.questions.filter((question) => question.format === "short-answer");
  const longs = paper.questions.filter((question) => question.format === "long-answer");
  const written: ChapterPostQuestion[] = [];
  for (let i = 0; i < Math.max(shorts.length, longs.length); i += 1) {
    if (shorts[i]) written.push(shorts[i]);
    if (longs[i]) written.push(longs[i]);
  }
  const ordered = [...mcqs, ...written];
  const mcqCount = mcqs.length;

  const header = (
    <header className="mb-8 border-b-2 border-slate-800 pb-5 text-center">
      <p className="text-xs font-bold uppercase tracking-[0.2em]">National Examination Board</p>
      <h1 className="mt-3 text-2xl font-extrabold">{paper.subjectName}</h1>
      <p className="mt-1 text-lg font-semibold">{paper.chapterTitle}</p>
      <p className="mt-3 text-sm">Model Question Set · Full Marks: {paper.totalMarks} · Time: 3 Hours</p>
      <p className="mt-1 text-xs">Date: {new Date(paper.generatedAt).toLocaleDateString("en-GB", { timeZone: "Asia/Kathmandu" })}</p>
    </header>
  );

  // A paper with a filled template renders as the boxed layout.
  if (paper.template) {
    return <ChapterPostTemplateView template={paper.template} header={header} />;
  }

  return (
    <article aria-label="Chapter NEB question paper and answer key">
      {header}

      <section className="space-y-4">
        <h2 className="border-b border-slate-400 pb-2 text-lg font-bold">Question Paper · Solved</h2>
        <p className="text-sm"><strong>Instructions:</strong> Attempt all questions. Show necessary steps in numerical answers. Marks are indicated beside each question; each answer follows its question.</p>

        {mcqCount > 0 && (
          <section className="space-y-4">
            <h3 className="text-base font-bold">Group A · Multiple Choice Questions <span className="font-normal">(attempt all)</span></h3>
            {ordered.slice(0, mcqCount).map((q, index) => (
              <div key={q.id} className="break-inside-avoid">
                <p><strong>Q{index + 1}.</strong> <PostText content={q.prompt} className="inline [&_p]:inline" /> <span>({q.marks})</span></p>
                <div className="mt-1 grid grid-cols-2 gap-x-6 gap-y-1 pl-6">
                  {q.options.map((option, optionIndex) => (
                    <p key={optionIndex}>{String.fromCharCode(97 + optionIndex)}. <PostText content={option} className="inline [&_p]:inline" /></p>
                  ))}
                </div>
                {/* Answer and explanation directly under the question. */}
                <div className="mt-2 space-y-1 rounded-lg border border-emerald-200 bg-emerald-50/60 px-3 py-2">
                  <p><strong>Answer;</strong> &apos;<PostText content={q.correctAnswer} className="inline [&_p]:inline" />&apos;</p>
                  <PostText content={q.explanation} className="[&_p]:my-0 [&_p]:text-sm" />
                </div>
                {q.diagrams.length > 0 && (
                  <div className="mt-2 space-y-2 pl-6">
                    {q.diagrams.map((diagram, diagramIndex) => (
                      <PostDiagram key={diagramIndex} diagram={diagram} />
                    ))}
                  </div>
                )}
              </div>
            ))}
          </section>
        )}

        {written.length > 0 && (
          <section className="space-y-4">
            <h3 className="text-base font-bold">
              Group B · Short and Long Answer Questions <span className="font-normal">(short and long alternate)</span>
            </h3>
            {written.map((q, index) => (
              <div key={q.id} className="break-inside-avoid">
                <p><strong>Q{mcqCount + index + 1}.</strong> <PostText content={q.prompt} className="inline [&_p]:inline" /> <span>({q.marks})</span></p>
                {/* The solved answer sits right below its question. */}
                <div className="mt-2 border-l-2 border-emerald-300 pl-4">
                  <PostText content={q.modelAnswer} className="[&_p]:my-1" />
                </div>
                {q.diagrams.length > 0 && (
                  <div className="mt-2 space-y-2 pl-6">
                    {q.diagrams.map((diagram, diagramIndex) => (
                      <PostDiagram key={diagramIndex} diagram={diagram} />
                    ))}
                  </div>
                )}
              </div>
            ))}
          </section>
        )}

        <p className="mt-8 border-t border-slate-300 pt-3 text-xs">Generated by Verner AI · Set ID: {paper.setId}</p>
      </section>
    </article>
  );
}

type ChapterPostDiagram = {
  svg: string;
  caption: string;
};

type ChapterPostQuestion = {
  id: string;
  format: "mcq" | "short-answer" | "long-answer";
  prompt: string;
  marks: number;
  options: string[];
  correctAnswer: string;
  explanation: string;
  modelAnswer: string;
  diagrams: ChapterPostDiagram[];
};

/** One question slot of the filled template (mirrors the backend shape). */
type ChapterPostTemplateItem = {
  id: string;
  question: string;
  answer: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
  hint: string;
  diagrams: ChapterPostDiagram[];
};

type ChapterPostTemplate = {
  day: string;
  filledAt: string;
  templateId: string;
  sections: Array<{
    id: "mcq" | "short" | "long";
    title: string;
    items: ChapterPostTemplateItem[];
  }>;
  corrections: string[];
};

type ChapterExamPaper = {
  setId: string;
  classSlug: string;
  subjectSlug: string;
  unitId: string;
  subjectName: string;
  chapterTitle: string;
  generatedAt: string;
  totalMarks: number;
  questions: ChapterPostQuestion[];
  template?: ChapterPostTemplate;
};

async function getChapterPost(scope: string): Promise<{ paper: ChapterExamPaper | null }> {
  const response = await fetch(`/api/ai/chapter-post?scope=${encodeURIComponent(scope)}`, { credentials: "include" });
  const body = await response.json();
  if (!response.ok) throw new Error(body.error ?? "Could not load the saved paper.");
  return body;
}

function TabPanel({
  tab,
  classSlug,
  subjectSlug,
  unitId,
  topicSlug,
  topicTitle,
  chapterTitle,
  unitTopics,
  topicPath,
  onOpenNotes,
}: {
  tab: ContentTab;
  classSlug: string;
  subjectSlug: string;
  unitId: string;
  topicSlug: string;
  topicTitle: string;
  chapterTitle: string;
  unitTopics: string[];
  topicPath: string;
  onOpenNotes: () => void;
}) {
  if (tab.kind === "journal") {
    return (
      <TopicJournalPanel
        classSlug={classSlug}
        subjectSlug={subjectSlug}
        unitId={unitId}
        topicSlug={topicSlug}
        topicTitle={topicTitle}
      />
    );
  }

  if (tab.kind === "resources") {
    const streamPdfs = getChapterStreamPdfs(classSlug, subjectSlug, unitId);
    const noteswiftPdfs = getChapterNoteswiftStreamPdfs(classSlug, subjectSlug, unitId);
    const nepalieducatePdfs = getChapterNepalieducateStreamPdfs(classSlug, subjectSlug, unitId);
    return (
      <div className="space-y-4">
        {/* ⚠️ IMPORTANT — RETAINED CODE, NOT DEAD CODE (lib/stream-sources.ts).
            All three sources (webnotee, platform, nepalenotes) are LIVE and
            streaming. Owner request 2026-11-08 hides ONLY the small source
            badge. DO NOT remove this call or its imports — the renderer is
            doc-count driven with no fixed two-block cap. */}
        <DirectStreamPdfBlocks
          pdfs={streamPdfs}
          classSlug={classSlug}
          subjectSlug={subjectSlug}
          unitId={unitId}
        />
        <NoteswiftStreamBlocks pdfs={noteswiftPdfs} />
        <NepalieducateStreamBlocks pdfs={nepalieducatePdfs} />
        <RavikishanTopicResources
          classSlug={classSlug}
          subjectSlug={subjectSlug}
          unitId={unitId}
          topicSlug={topicSlug}
          onOpenNotes={onOpenNotes}
        />
        <DocumentsAndPdfs classSlug={classSlug} subjectSlug={subjectSlug} unitId={unitId} />
        {renderResources(classSlug, unitId, subjectSlug, topicSlug, topicTitle)}
      </div>
    );
  }

  if (tab.kind === "curated") {
    return (
      <CuratedNotesTab
        classSlug={classSlug}
        subjectSlug={subjectSlug}
        unitId={unitId}
        topicTitle={topicTitle}
      />
    );
  }

  if (tab.kind === "post") {
    return (
      <ChapterPostPanel
        classSlug={classSlug}
        subjectSlug={subjectSlug}
        unitId={unitId}
        chapterTitle={chapterTitle}
        topics={unitTopics}
      />
    );
  }

  if (!tab.field) return null;
  return (
    <ConceptFieldPanel
      field={tab.field}
      classSlug={classSlug}
      subjectSlug={subjectSlug}
      unitId={unitId}
      topicSlug={topicSlug}
      topicTitle={topicTitle}
      inHostPaper
    />
  );
}

export function ContentTabs({
  classSlug,
  subjectSlug,
  unitId,
  topicSlug,
  unit,
  tabProfile,
}: ContentTabsProps) {
  const { user } = useSession();

  const topicTitle = unit
    ? getTopicEntryBySlug(unit, topicSlug)?.title ?? topicSlug
    : topicSlug;

  const topicPath = getTopicPath(classSlug, subjectSlug, unitId, topicSlug);

  const resolvedProfile: CompanionTabProfile =
    tabProfile ?? (hasLanguageProTrack(subjectSlug) ? "language-syllabus-pro" : "default");

  const tabs = useMemo(() => buildCompanionTabs(resolvedProfile), [resolvedProfile]);

  const [activeTab, setActiveTab] = useState<string>("notes");
  const active = tabs.find((t) => t.id === activeTab) ?? tabs[0];
  const unlocked = hasLevel(user, active.minTier);
  const canAccessLearning = hasLevel(user, "member");
  const showLearning = active.kind === "learning" && unlocked;
  const standalone = isStandaloneReaderChrome();

  return (
    <div className="space-y-4">
      {/* Tab navigation — one tab per content part; swipe/scroll sideways. */}
      <div
        className="no-scrollbar flex gap-1 overflow-x-auto border-b border-border"
        role="tablist"
        aria-label="Topic content sections"
      >
        {tabs.map((tab) => {
          const TabIcon = tab.icon;
          const locked = !hasLevel(user, tab.minTier);
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              title={tab.description}
              className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap px-3 py-2 text-xs font-medium transition-colors ${
                activeTab === tab.id
                  ? "border-b-2 border-primary text-primary"
                  : locked
                    ? "text-muted-foreground/45 cursor-not-allowed"
                    : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <TabIcon className="h-3.5 w-3.5" />
              {tab.label}
              {locked && (
                <span className="text-[9px] font-bold uppercase text-muted-foreground/50" aria-hidden="true">
                  {ACCESS_LABELS[tab.minTier]}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="min-h-[200px]" role="tabpanel">
        {canAccessLearning && (
          <div hidden={!showLearning}>
            <TopicVerticalNotes
              classSlug={classSlug}
              subjectSlug={subjectSlug}
              unitId={unitId}
              topicSlug={topicSlug}
              topicTitle={topicTitle}
              section={active.kind === "learning" ? active.learningSection : "notes"}
            />
          </div>
        )}
        {!showLearning && (!unlocked ? (
          <LockedTabCard tab={active} />
        ) : active.kind !== "learning" ? (
          <div className="space-y-3">
            {!standalone && (
              <>
                <div className="flex items-center justify-between gap-2 print:hidden">
                  <h3 className="text-lg font-semibold">{active.label}</h3>
                  <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary">
                    {ACCESS_LABELS[active.minTier]}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground print:hidden">{active.description}</p>
              </>
            )}
            <A4DocumentSurface className="mt-2">
              <TabPanel
                tab={active}
                classSlug={classSlug}
                subjectSlug={subjectSlug}
                unitId={unitId}
                topicSlug={topicSlug}
                topicTitle={topicTitle}
                chapterTitle={unit?.title ?? unitId}
                unitTopics={unit?.topics ?? []}
                topicPath={topicPath}
                onOpenNotes={() => setActiveTab("notes")}
              />
            </A4DocumentSurface>
          </div>
        ) : null)}
      </div>

      {!standalone && (
        <p className="font-mono text-xs text-muted-foreground">Source: {topicPath}</p>
      )}
    </div>
  );
}
