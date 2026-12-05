"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Brain,
  ChevronRight,
  FileText,
  Layers,
  Network,
  Radio,
  Target,
} from "lucide-react";
import { DocPaper } from "@/features/docs/academic-doc-layout";
import { DirectStreamPdfBlocks } from "@/components/content/direct-stream-pdf-blocks";
import type { ChapterStreamPdf } from "@/lib/chapter-resources";
import {
  syllabusChapterHref,
  syllabusSubjectHref,
  type ExamTrack,
} from "@/lib/core/exam-syllabus";

type TabKey = "syllabus" | "chapters" | "theory" | "mindmap" | "resources";

const TAB_ORDER: readonly { key: TabKey; label: string; icon: typeof FileText }[] = [
  { key: "syllabus", label: "Syllabus", icon: FileText },
  { key: "chapters", label: "Chapters", icon: Layers },
  { key: "theory", label: "Theory", icon: BookOpen },
  { key: "mindmap", label: "Mind Maps", icon: Network },
  { key: "resources", label: "Resources", icon: Radio },
];

/**
 * Entrance-exam study hub for one subject of a track: a Docs-Viewer paper with
 * the same tab set as a class subject hub (Syllabus / Chapters / Theory /
 * Mind Maps / Resources). Syllabus and unit data come from
 * lib/core/exam-syllabus.ts; chapter links point into the NEB notes routes
 * where a unit maps onto the official syllabus, and the Resources tab streams
 * the NEB-classified chapter PDFs through the shared Direct Stream renderer.
 */
export function ExamStudyHub({
  track,
  subjectSlug,
  streamPdfs,
}: {
  track: ExamTrack;
  subjectSlug: string;
  streamPdfs: ChapterStreamPdf[];
}) {
  const [tab, setTab] = useState<TabKey>("syllabus");
  const subject = track.subjects.find((s) => s.slug === subjectSlug);
  if (!subject) return null;

  const unitCount = subject.units.length;
  const topicCount = subject.units.reduce((n, u) => n + u.topics.length, 0);
  const chapterLinks = subject.units.filter((u) => syllabusChapterHref(u)).length;

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8">
      <div className="print:hidden">
        <Link
          href={`/exams/${track.id}`}
          className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to {track.name}
        </Link>
      </div>

      <DocPaper ariaLabel={`${subject.name} study hub for ${track.name}`}>
        <header className="border-b border-border/60 pb-4">
          <p className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-primary">
            <Target className="h-3 w-3" aria-hidden="true" />
            {track.shortName} · {track.tagline}
          </p>
          <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            {subject.name}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">{subject.description}</p>
          <dl className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted-foreground">
            <div className="flex items-center gap-1"><dt>Units</dt><dd className="font-semibold text-foreground">{unitCount}</dd></div>
            <div className="flex items-center gap-1"><dt>Topics</dt><dd className="font-semibold text-foreground">{topicCount}</dd></div>
            <div className="flex items-center gap-1"><dt>NEB chapter links</dt><dd className="font-semibold text-foreground">{chapterLinks}</dd></div>
          </dl>
        </header>

        {/* Tab bar */}
        <div
          role="tablist"
          aria-label={`${subject.name} sections`}
          className="flex gap-1 overflow-x-auto border-b border-border/60 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {TAB_ORDER.map(({ key, label, icon: Icon }) => {
            const active = tab === key;
            return (
              <button
                key={key}
                role="tab"
                type="button"
                id={`exam-tab-${key}`}
                aria-selected={active}
                aria-controls={`exam-panel-${key}`}
                onClick={() => setTab(key)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-t-lg border-b-2 px-3 py-2 text-sm font-semibold transition-colors ${active
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-foreground hover:text-foreground"
                  }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                {label}
              </button>
            );
          })}
        </div>

        {/* Syllabus */}
        {tab === "syllabus" && (
          <section id="exam-panel-syllabus" role="tabpanel" aria-labelledby="exam-tab-syllabus" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              {subject.units.map((unit, index) => (
                <div key={unit.id} className="rounded-2xl border border-border/70 bg-card p-4 shadow-xs">
                  <h3 className="flex items-center gap-2 text-sm font-semibold text-primary">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary/10 text-xs font-bold">
                      {index + 1}
                    </span>
                    {unit.title}
                  </h3>
                  {unit.summary && <p className="mt-1 text-xs text-muted-foreground">{unit.summary}</p>}
                  <ul className="mt-2 space-y-2">
                    {unit.topics.map((topic) => (
                      <li key={topic.slug}>
                        <p className="text-xs font-semibold text-foreground">{topic.title}</p>
                        <ul className="ml-2 space-y-0.5">
                          {topic.points.map((point) => (
                            <li key={point} className="flex items-start gap-1.5 text-xs text-muted-foreground">
                              <span className="mt-0.5 text-primary/70">&bull;</span>
                              <span>{point}</span>
                            </li>
                          ))}
                        </ul>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Chapters */}
        {tab === "chapters" && (
          <section id="exam-panel-chapters" role="tabpanel" aria-labelledby="exam-tab-chapters" className="space-y-3">
            <p className="text-xs text-muted-foreground">
              Study units with their linked NEB chapter notes. Units without a chapter link are covered by this hub&apos;s theory and resources.
            </p>
            <div className="grid gap-3">
              {subject.units.map((unit, index) => {
                const chapterHref = syllabusChapterHref(unit);
                const subjectHref = syllabusSubjectHref(unit);
                return (
                  <div key={unit.id} className="rounded-2xl border border-border/70 bg-card p-4">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-primary">Unit {index + 1}</span>
                        <h3 className="text-base font-semibold text-foreground">{unit.title}</h3>
                        <p className="text-xs text-muted-foreground">
                          {unit.topics.length} topic{unit.topics.length === 1 ? "" : "s"}
                          {unit.summary ? ` · ${unit.summary}` : ""}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        {subjectHref && (
                          <Link
                            href={subjectHref}
                            className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground"
                          >
                            Subject hub
                          </Link>
                        )}
                        {chapterHref ? (
                          <Link
                            href={chapterHref}
                            className="inline-flex items-center gap-1 rounded-lg bg-primary px-2.5 py-1.5 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
                          >
                            Open chapter
                            <ArrowRight className="h-3 w-3" aria-hidden="true" />
                          </Link>
                        ) : (
                          <span className="rounded-lg border border-dashed border-border px-2.5 py-1.5 text-xs text-muted-foreground">
                            Covered by this hub
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Theory */}
        {tab === "theory" && (
          <section id="exam-panel-theory" role="tabpanel" aria-labelledby="exam-tab-theory" className="space-y-4">
            <p className="text-xs text-muted-foreground">
              High-yield theory points per unit. Read the linked chapter when a point needs full derivation depth.
            </p>
            <div className="space-y-4">
              {subject.units.map((unit) => (
                <div key={unit.id} className="rounded-2xl border border-border/70 bg-card p-4">
                  <h3 className="text-sm font-semibold text-foreground">{unit.title}</h3>
                  {unit.theory && unit.theory.length > 0 ? (
                    <ul className="mt-2 space-y-1.5">
                      {unit.theory.map((point) => (
                        <li key={point} className="flex items-start gap-2 text-sm text-muted-foreground">
                          <ChevronRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-1 text-xs text-muted-foreground">Theory notes for this unit are being prepared.</p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Mind maps */}
        {tab === "mindmap" && (
          <section id="exam-panel-mindmap" role="tabpanel" aria-labelledby="exam-tab-mindmap" className="space-y-4">
            <p className="text-xs text-muted-foreground">
              A quick node view of each unit. Follow a node into the syllabus tab for its study points.
            </p>
            <div className="grid gap-4 md:grid-cols-2">
              {subject.units.map((unit) => (
                <div key={unit.id} className="rounded-2xl border border-border/70 bg-card p-4">
                  <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
                    <Brain className="h-4 w-4 text-primary" aria-hidden="true" />
                    {unit.title}
                  </h3>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {(unit.mindmap ?? unit.topics.map((t) => t.title)).map((node) => (
                      <span key={node} className="rounded-full border border-primary/20 bg-primary/5 px-2.5 py-1 text-xs text-foreground">
                        {node}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Resources */}
        {tab === "resources" && (
          <section id="exam-panel-resources" role="tabpanel" aria-labelledby="exam-tab-resources" className="space-y-4">
            <p className="text-xs text-muted-foreground">
              Streamed PDFs for this subject, read in place. Sources are the platform&apos;s classified NEB document pool for the matching class track.
            </p>
            {streamPdfs.length > 0 ? (
              <DirectStreamPdfBlocks pdfs={streamPdfs} unitTitle={`${track.shortName} ${subject.name}`} />
            ) : (
              <div className="rounded-2xl border border-dashed border-border/70 bg-muted/20 p-6 text-center">
                <Radio className="mx-auto h-6 w-6 text-muted-foreground/60" aria-hidden="true" />
                <p className="mt-2 text-sm font-medium text-foreground">No streamed PDFs for this subject yet</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Reserved stream slots are ready; documents will appear here as they are classified.
                </p>
              </div>
            )}
          </section>
        )}
      </DocPaper>
    </div>
  );
}
