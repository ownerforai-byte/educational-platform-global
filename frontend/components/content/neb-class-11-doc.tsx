"use client";

/**
 * NEB Class 11 Topic Document — the single reading surface for the canonical
 * `content/notes/neb/class-11/**` topic files. Uses the mandated Academic Docs
 * Viewer layout (DocPaper / DocToolbar / DocSectionHeading / DocHighlightCard /
 * MathMarkdown) so every NEB topic renders as a printable A4 academic sheet.
 */

import { useState } from "react";
import Link from "next/link";
import {
  DocPaper,
  DocToolbar,
  DocSectionHeading,
  DocHighlightCard,
  getDocFontClass,
  type DocFontSize,
} from "@/features/docs/academic-doc-layout";
import { MathMarkdown } from "@/components/content/math-markdown";
import type { NebTopicFile, NebPriorityEntry } from "@/lib/core/neb-class-11";

function nebTopicHref(subject: string, unitId: string, topicSlug: string): string {
  return `/topics/class-11/${encodeURIComponent(subject)}/${encodeURIComponent(unitId)}/${encodeURIComponent(topicSlug)}`;
}
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ChevronRight,
  Clock,
  ExternalLink,
  FileText,
  Lightbulb,
  ListChecks,
  Scissors,
  Target,
  AlertCircle,
} from "lucide-react";

const TIER_CLASS: Record<string, string> = {
  high: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300",
  medium: "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300",
  low: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
};

function OrderedMarkdownList({
  items,
  fontClass,
}: {
  items: string[];
  fontClass: string;
}) {
  return (
    <ol className={`list-decimal space-y-2 pl-6 ${fontClass}`}>
      {items.map((item, i) => (
        <li key={i} className="leading-relaxed">
          <MathMarkdown content={item} />
        </li>
      ))}
    </ol>
  );
}

function BulletMarkdownList({
  items,
  fontClass,
}: {
  items: string[];
  fontClass: string;
}) {
  return (
    <ul className={`space-y-2 ${fontClass}`}>
      {items.map((item, i) => (
        <li
          key={i}
          className="rounded-lg border border-border/50 bg-muted/20 px-3 py-2 leading-relaxed"
        >
          <MathMarkdown content={item} />
        </li>
      ))}
    </ul>
  );
}

export function NebClass11Doc({
  data,
  previous,
  next,
}: {
  data: NebTopicFile;
  previous?: NebPriorityEntry;
  next?: NebPriorityEntry;
}) {
  const [fontSize, setFontSize] = useState<DocFontSize>("base");
  const fontClass = getDocFontClass(fontSize);
  const { neb, legend, nebAnswerBlueprint: bp, wiredSources } = data;
  const subjectLabel = data.subject.charAt(0).toUpperCase() + data.subject.slice(1);

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-2 py-6 sm:py-8">
      <nav className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
        <Link href="/topics/class-11" className="hover:text-foreground hover:underline">
          Class 11 Topics
        </Link>
        <ChevronRight className="h-3 w-3" />
        <span className="font-medium text-foreground">{subjectLabel}</span>
        <ChevronRight className="h-3 w-3" />
        <span className="truncate">{data.unitTitle}</span>
      </nav>

      <DocPaper ariaLabel={`NEB Class 11 ${subjectLabel} — ${data.topicTitle}`}>
        <DocToolbar
          badge="NEB Class 11 · Canonical Topic Note"
          title={data.topicTitle}
          subtitle={`${subjectLabel} · ${data.unitTitle}`}
          metadata={[
            { label: `NEB Priority ${neb.priorityScore}/100`, tone: "primary" },
            { label: `${neb.priorityTier.toUpperCase()} YIELD`, tone: neb.priorityTier === "high" ? "emerald" : "amber" },
            { label: neb.questionNumbers, tone: "sky" },
          ]}
          fontSize={fontSize}
          onFontSizeChange={setFontSize}
        />

        <div className={`space-y-8 p-5 sm:p-8 ${fontClass}`}>
          {/* NEB exam card */}
          <section className="space-y-4">
            <DocSectionHeading id="neb-exam-card" icon={<Target className="h-5 w-5 text-primary" />}>
              NEB Exam Card
            </DocSectionHeading>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-xl border border-border/70 bg-muted/20 p-3">
                <p className="text-[11px] uppercase tracking-wider text-muted-foreground">Priority in {subjectLabel}</p>
                <p className="mt-1 text-lg font-bold">
                  #{neb.priorityRankInSubject || "—"}
                  <span className={`ml-2 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${TIER_CLASS[neb.priorityTier] ?? ""}`}>
                    {neb.priorityTier}
                  </span>
                </p>
                <p className="text-xs text-muted-foreground">Score {neb.priorityScore}/100</p>
              </div>
              <div className="rounded-xl border border-border/70 bg-muted/20 p-3">
                <p className="text-[11px] uppercase tracking-wider text-muted-foreground">NEB Content Area</p>
                <p className="mt-1 text-sm font-semibold">{neb.contentArea}</p>
                <p className="text-xs text-muted-foreground">{neb.contentAreaMarks} marks · {neb.unitHours ?? "—"} unit hrs</p>
              </div>
              <div className="rounded-xl border border-border/70 bg-muted/20 p-3">
                <p className="text-[11px] uppercase tracking-wider text-muted-foreground">Asking Pattern</p>
                <p className="mt-1 text-sm font-semibold">{neb.questionNumbers}</p>
                <p className="text-xs text-muted-foreground">{neb.cognitiveLevels}</p>
              </div>
              <div className="rounded-xl border border-border/70 bg-muted/20 p-3">
                <p className="text-[11px] uppercase tracking-wider text-muted-foreground">Paper Shape</p>
                <p className="mt-1 text-xs leading-relaxed">{neb.paperPattern}</p>
                <p className="mt-1 text-[11px] text-muted-foreground">{neb.cognitiveDistribution}</p>
              </div>
            </div>
            <DocHighlightCard type="summary" title="Marking & time rules">
              <p>{neb.markingRemarks}</p>
              <p className="mt-1 text-sm text-muted-foreground">{bp.timeBudget} · {bp.markingRule}</p>
            </DocHighlightCard>
          </section>

          {/* NEB 1-mark answer blueprint */}
          <section className="space-y-4">
            <DocSectionHeading id="neb-blueprint" icon={<ListChecks className="h-5 w-5 text-emerald-600" />}>
              NEB Answer Blueprint (1 Mark per Element)
            </DocSectionHeading>
            <div className="grid gap-4 lg:grid-cols-2">
              <DocHighlightCard type="example" title={`5-mark SAQ — ${neb.questionNumbers}`}>
                <OrderedMarkdownList items={bp.saq5Marks.length ? bp.saq5Marks : [data.nebStudyPrompt.saq]} fontClass={fontClass} />
              </DocHighlightCard>
              <DocHighlightCard type="practice" title="8-mark LAQ — step-by-step elements">
                <OrderedMarkdownList items={bp.laq8Marks.length ? bp.laq8Marks : [data.nebStudyPrompt.laq]} fontClass={fontClass} />
              </DocHighlightCard>
            </div>
            <DocHighlightCard type="formula" title="1-mark MCQ check">
              <p className="font-medium">{bp.mcqCheck.question}</p>
              {bp.mcqCheck.options.length > 0 && (
                <ul className="mt-2 grid gap-1 sm:grid-cols-2">
                  {bp.mcqCheck.options.map((opt, i) => (
                    <li key={i} className="text-sm">
                      <span className="font-mono font-semibold">{String.fromCharCode(65 + i)}.</span>{" "}
                      <MathMarkdown content={opt} />
                    </li>
                  ))}
                </ul>
              )}
              {bp.mcqCheck.answer && (
                <p className="mt-2 text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                  Answer: {bp.mcqCheck.answer}
                  {bp.mcqCheck.explanation ? ` — ${bp.mcqCheck.explanation}` : ""}
                </p>
              )}
            </DocHighlightCard>
          </section>

          {/* High-definition conceptual structure */}
          {data.highDefinition && (
            <section className="space-y-4">
              <DocSectionHeading id="neb-hd" icon={<BookOpen className="h-5 w-5 text-primary" />}>
                High-Definition Concept &amp; Context
              </DocSectionHeading>
              <DocHighlightCard type="summary" title="Context within the syllabus">
                <MathMarkdown content={data.highDefinition.context} />
              </DocHighlightCard>
              <DocHighlightCard type="definition" title="Core concept">
                <MathMarkdown content={data.highDefinition.coreConcept} />
              </DocHighlightCard>
              <div className="space-y-2">
                <h4 className="text-sm font-semibold">Conceptual explanation chain</h4>
                <OrderedMarkdownList
                  items={data.highDefinition.conceptualExplanation.map((s) => `**${s.stage}:** ${s.content}`)}
                  fontClass={fontClass}
                />
              </div>
              <div className="space-y-2">
                <h4 className="text-sm font-semibold">Learning sequence</h4>
                <OrderedMarkdownList items={data.highDefinition.learningSequence} fontClass={fontClass} />
              </div>
            </section>
          )}

          {/* Structured tables */}
          {data.tables && data.tables.length > 0 && (
            <section className="space-y-4">
              <DocSectionHeading id="neb-tables" icon={<ListChecks className="h-5 w-5 text-sky-600" />}>
                Study Tables ({data.tables.length})
              </DocSectionHeading>
              {data.tables.map((table, ti) => (
                <div key={ti} className="space-y-2">
                  <h4 className="text-sm font-semibold">{table.title}</h4>
                  <div className="overflow-x-auto rounded-xl border border-border/60">
                    <table className="w-full border-collapse text-sm">
                      <thead>
                        <tr className="bg-muted/50">
                          {table.headers.map((h, hi) => (
                            <th key={hi} className="border-b border-border/60 px-3 py-2 text-left font-semibold">{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {table.rows.map((row, ri) => (
                          <tr key={ri} className="border-b border-border/40 last:border-b-0">
                            {row.map((cell, ci) => (
                              <td key={ci} className="px-3 py-2 align-top leading-relaxed">
                                <MathMarkdown content={cell} />
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}
            </section>
          )}

          {/* Schematic graphs & diagrams */}
          {((data.graphs && data.graphs.length > 0) || (data.hdDiagrams && data.hdDiagrams.length > 0)) && (
            <section className="space-y-4">
              <DocSectionHeading id="neb-graphs" icon={<Lightbulb className="h-5 w-5 text-amber-500" />}>
                Graphs &amp; Diagrams (schematic study aids)
              </DocSectionHeading>
              {data.graphs?.map((g, gi) => (
                <DocHighlightCard key={`g-${gi}`} type="formula" title={`Graph: ${g.title}`}>
                  <p className="text-sm"><strong>Axes:</strong> {g.xAxis} (x) · {g.yAxis} (y)</p>
                  <p className="text-sm"><strong>Relation:</strong> <MathMarkdown content={g.relation} /></p>
                  <p className="text-sm"><strong>Shape:</strong> {g.shapeDescription}</p>
                  <p className="text-sm text-muted-foreground"><strong>Exam use:</strong> {g.examUse}</p>
                </DocHighlightCard>
              ))}
              {data.hdDiagrams?.map((d, di) => (
                <DocHighlightCard key={`d-${di}`} type="example" title={`Diagram: ${d.title}`}>
                  <p className="text-sm">{d.caption}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                    {d.nodes.map((node, ni) => (
                      <span key={ni} className="inline-flex items-center gap-2 rounded-lg border border-border/60 bg-muted/30 px-2.5 py-1">
                        <MathMarkdown content={node} />
                        {ni < d.nodes.length - 1 && <span aria-hidden="true">→</span>}
                      </span>
                    ))}
                  </div>
                </DocHighlightCard>
              ))}
            </section>
          )}

          {/* Mindmap */}
          {data.mindmap && data.mindmap.branches.length > 0 && (
            <section className="space-y-3">
              <DocSectionHeading id="neb-mindmap" icon={<Lightbulb className="h-5 w-5 text-violet-500" />}>
                Mindmap — {data.mindmap.centralConcept}
              </DocSectionHeading>
              <div className="grid gap-3 sm:grid-cols-2">
                {data.mindmap.branches.map((b, bi) => (
                  <div key={bi} className="rounded-xl border border-border/50 bg-muted/20 p-3">
                    <h4 className="text-sm font-semibold">{b.topic}</h4>
                    <BulletMarkdownList items={b.details} fontClass={fontClass} />
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Comprehension & mastery */}
          {data.comprehension && (
            <section className="space-y-3">
              <DocSectionHeading id="neb-comprehension" icon={<Target className="h-5 w-5 text-emerald-600" />}>
                Comprehension &amp; Mastery ({data.comprehension.bloomLevel})
              </DocSectionHeading>
              <BulletMarkdownList items={data.comprehension.conceptualQuestions} fontClass={fontClass} />
              <DocHighlightCard type="practice" title="Self-check checklist">
                <ul className="list-disc space-y-1 pl-5 text-sm">
                  {data.comprehension.selfCheckChecklist.map((item, i) => <li key={i}>{item}</li>)}
                </ul>
                <p className="mt-2 text-sm text-muted-foreground">{data.comprehension.masteryCriteria}</p>
              </DocHighlightCard>
            </section>
          )}

          {/* Concept notes */}
          <section className="space-y-4">
            <DocSectionHeading id="neb-notes" icon={<BookOpen className="h-5 w-5 text-primary" />}>
              Concept Notes
            </DocSectionHeading>
            {data.summary.length > 0 && (
              <DocHighlightCard type="summary" title="Big picture">
                {data.summary.map((s, i) => (
                  <p key={i} className="mb-2 last:mb-0"><MathMarkdown content={s} /></p>
                ))}
              </DocHighlightCard>
            )}
            {data.notes.length > 0 ? (
              <div className="space-y-3">
                {data.notes.map((note, i) => (
                  <div key={i} className="rounded-xl border border-border/50 bg-muted/15 p-3 leading-relaxed">
                    <MathMarkdown content={note} />
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">Concept notes are drawn from the wired sources linked below.</p>
            )}
            {data.specificConditions.length > 0 && (
              <DocHighlightCard type="definition" title="Conditions & specific cases">
                <BulletMarkdownList items={data.specificConditions} fontClass={fontClass} />
              </DocHighlightCard>
            )}
          </section>

          {/* Legend & key facts */}
          <section className="space-y-4">
            <DocSectionHeading id="neb-legend" icon={<Lightbulb className="h-5 w-5 text-amber-500" />}>
              Legend &amp; Key Facts
            </DocSectionHeading>
            {legend.formulas.length > 0 && (
              <DocHighlightCard type="formula" title="Formulas & relations">
                <BulletMarkdownList items={legend.formulas.map((f) => f.content)} fontClass={fontClass} />
              </DocHighlightCard>
            )}
            {legend.definitions.length > 0 && (
              <DocHighlightCard type="definition" title="Definitions">
                <BulletMarkdownList items={legend.definitions.map((f) => f.content)} fontClass={fontClass} />
              </DocHighlightCard>
            )}
            {legend.keyFacts.length > 0 && (
              <div className="space-y-2">
                <h4 className="flex items-center gap-2 text-sm font-semibold"><FileText className="h-4 w-4 text-sky-500" /> Key facts</h4>
                <BulletMarkdownList items={legend.keyFacts.map((f) => f.content)} fontClass={fontClass} />
              </div>
            )}
            {legend.confusions.length > 0 && (
              <div className="space-y-2">
                <h4 className="flex items-center gap-2 text-sm font-semibold text-rose-600 dark:text-rose-400">
                  <AlertCircle className="h-4 w-4" /> Common confusions
                </h4>
                {legend.confusions.map((c, i) => (
                  <DocHighlightCard key={i} type="trap" title={c.misconception}>
                    <MathMarkdown content={c.clarification} />
                  </DocHighlightCard>
                ))}
              </div>
            )}
          </section>

          {/* Exam shortcuts & time savers */}
          {(data.examShortcuts.length > 0 || data.timeSavers.length > 0) && (
            <section className="space-y-4">
              <DocSectionHeading id="neb-shortcuts" icon={<Scissors className="h-5 w-5 text-emerald-500" />}>
                Exam Shortcuts &amp; Time-Saving Notes
              </DocSectionHeading>
              {data.examShortcuts.length > 0 && (
                <DocHighlightCard type="trick" title="Exam shortcuts">
                  <BulletMarkdownList items={data.examShortcuts} fontClass={fontClass} />
                </DocHighlightCard>
              )}
              {data.timeSavers.length > 0 && (
                <DocHighlightCard type="summary" title="Rapid revision points">
                  <BulletMarkdownList items={data.timeSavers} fontClass={fontClass} />
                </DocHighlightCard>
              )}
            </section>
          )}

          {/* PYQ-style practice */}
          {data.pyqPractice.length > 0 && (
            <section className="space-y-4">
              <DocSectionHeading id="neb-practice" icon={<Clock className="h-5 w-5 text-violet-500" />}>
                PYQ-Style Practice with Answers
              </DocSectionHeading>
              <div className="space-y-3">
                {data.pyqPractice.map((item, i) => (
                  <DocHighlightCard
                    key={i}
                    type="practice"
                    title={item.type === "mcq" ? `MCQ ${i + 1} · ${item.group}` : `Short answer ${i + 1} · ${item.group}`}
                  >
                    {item.type === "mcq" ? (
                      <>
                        <MathMarkdown content={item.question ?? ""} />
                        {item.options && item.options.length > 0 && (
                          <ul className="mt-2 grid gap-1 sm:grid-cols-2">
                            {item.options.map((opt, j) => (
                              <li key={j} className="text-sm">
                                <span className="font-mono font-semibold">{String.fromCharCode(65 + j)}.</span>{" "}
                                <MathMarkdown content={opt} />
                              </li>
                            ))}
                          </ul>
                        )}
                        {item.answer && (
                          <p className="mt-2 text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                            Answer: {item.answer}
                            {item.explanation ? ` — ${item.explanation}` : ""}
                          </p>
                        )}
                      </>
                    ) : (
                      <MathMarkdown content={item.content ?? ""} />
                    )}
                  </DocHighlightCard>
                ))}
              </div>
            </section>
          )}

          {/* Wired sources */}
          <section className="space-y-3">
            <DocSectionHeading id="neb-sources" icon={<ExternalLink className="h-5 w-5 text-muted-foreground" />}>
              Wired Sources &amp; Canonical Pages
            </DocSectionHeading>
            <div className="flex flex-wrap gap-2 text-xs">
              <Link href={wiredSources.canonicalTopicHref} className="rounded-full border border-border bg-muted/40 px-3 py-1.5 font-medium text-primary hover:border-primary">
                Open canonical topic notes →
              </Link>
              <Link href={wiredSources.legendHref} className="rounded-full border border-border bg-muted/40 px-3 py-1.5 font-medium text-primary hover:border-primary">
                Concepts, Legends &amp; Facts →
              </Link>
              <Link href={wiredSources.exercisesHref} className="rounded-full border border-border bg-muted/40 px-3 py-1.5 font-medium text-primary hover:border-primary">
                Topic exercises →
              </Link>
            </div>
            <div className="grid gap-2 text-xs text-muted-foreground sm:grid-cols-2">
              <div>
                <p className="font-semibold text-foreground">Merged concept files ({data.improvements.wiredConceptFilesMerged})</p>
                <ul className="mt-1 break-all">
                  {wiredSources.conceptFiles.map((p, i) => <li key={i}>{p}</li>)}
                </ul>
              </div>
              <div>
                <p className="font-semibold text-foreground">Note archive entries ({data.improvements.wiredArchiveFiles})</p>
                <ul className="mt-1 break-all">
                  {wiredSources.noteArchives.map((p, i) => <li key={i}>{p}</li>)}
                </ul>
              </div>
            </div>
          </section>
        </div>
      </DocPaper>

      {/* NEB-priority navigation inside this subject */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-4 text-sm">
        {previous ? (
          <Link
            href={nebTopicHref(previous.subject, previous.unitId, previous.topicSlug)}
            className="inline-flex items-center gap-2 font-semibold text-primary hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="max-w-xs truncate">#{previous.rank} {previous.topicTitle}</span>
          </Link>
        ) : <span />}
        <Link href="/topics/class-11" className="text-xs font-medium text-muted-foreground hover:text-foreground hover:underline">
          All Class 11 topics
        </Link>
        {next ? (
          <Link
            href={nebTopicHref(next.subject, next.unitId, next.topicSlug)}
            className="inline-flex items-center gap-2 font-semibold text-primary hover:underline"
          >
            <span className="max-w-xs truncate">#{next.rank} {next.topicTitle}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        ) : <span />}
      </div>
    </div>
  );
}
