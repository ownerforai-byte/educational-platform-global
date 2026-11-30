"use client";

import { useState } from "react";
import Link from "next/link";
import { BookOpen, Clock, ExternalLink } from "lucide-react";
import {
  DocPaper,
  DocToolbar,
  DocSectionHeading,
  DocHighlightCard,
  getDocFontClass,
  type DocFontSize,
} from "@/features/docs/academic-doc-layout";
import { getSubjectNav } from "../queries";
import { hasLanguageProTrack } from "../language-pro";
import { SubjectSectionNav } from "./subject-section-nav";

const CLASS_LABEL: Record<string, string> = {
  "class-11-notes": "Class 11",
  "class-12-notes": "Class 12",
};

/**
 * Subject Curriculum tab — the official NEB curriculum for one subject,
 * rendered as one Docs Viewer paper with one section per chapter (unit).
 * Topic order, titles and teaching hours come only from `lib/core/syllabus.ts`
 * (the single source of truth) — nothing is hand-copied or reordered here.
 */
export function SubjectCurriculumView({
  classSlug,
  subjectSlug,
}: {
  classSlug: string;
  subjectSlug: string;
}) {
  const { subject, units } = getSubjectNav(classSlug, subjectSlug);
  const basePath = `/${classSlug}/${subjectSlug}`;
  const [fontSize, setFontSize] = useState<DocFontSize>("base");
  const fontClass = getDocFontClass(fontSize);

  if (!subject) {
    return (
      <div className="mx-auto max-w-3xl py-10">
        <p className="text-sm text-muted-foreground">
          Official curriculum has not been added for this subject yet.
        </p>
      </div>
    );
  }

  const classLabel = CLASS_LABEL[classSlug] ?? classSlug;
  const totalHours = units.reduce((sum, u) => sum + (u.hours ?? 0), 0);
  const totalTopics = units.reduce((sum, u) => sum + u.topicEntries.length, 0);
  const languagePro = hasLanguageProTrack(subjectSlug);

  return (
    <div className="space-y-6">
      <SubjectSectionNav basePath={basePath} active="curriculum" />

      <DocPaper ariaLabel={`${subject.name} ${classLabel} official curriculum`}>
        <DocToolbar
          badge="Docs Viewer · Official NEB Curriculum"
          title={`${subject.name} — Curriculum (${classLabel})`}
          subtitle="The complete official curriculum, chapter by chapter: every unit in NEB order with its teaching hours and full topic list."
          metadata={[
            { label: classLabel, tone: "primary" },
            { label: `${units.length} chapters`, tone: "sky" },
            ...(totalHours > 0 ? [{ label: `${totalHours} teaching hrs`, tone: "emerald" as const }] : []),
            { label: `${totalTopics} topics`, tone: "muted" },
          ]}
          fontSize={fontSize}
          onFontSizeChange={setFontSize}
        />

        <div className={`space-y-6 ${fontClass}`}>
          {/* Overview */}
          <DocHighlightCard type="summary" title="About this curriculum">
            <p>{subject.description}</p>
            <p className="mt-2 text-[13px] text-muted-foreground">
              Chapters and topics follow the official NEB curriculum order
              {totalHours > 0 ? " with CDC teaching-hour allocation per chapter" : ""}.
              Open any topic to reach its notes, or a chapter for its full study set.
            </p>
          </DocHighlightCard>

          {/* Chapter contents */}
          <DocSectionHeading id="curriculum-chapters" icon={<BookOpen className="h-4 w-4" />}>
            Curriculum by chapter
          </DocSectionHeading>
          <nav aria-label="Chapter contents" className="flex flex-wrap gap-1.5">
            {units.map((unit, i) => (
              <a
                key={unit.id}
                href={`#chapter-${i + 1}`}
                className="rounded-md border border-border bg-muted/40 px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/50 hover:text-primary"
              >
                {i + 1}. {unit.title}
              </a>
            ))}
          </nav>

          {/* One section per chapter */}
          {units.map((unit, i) => {
            const chapterNo = i + 1;
            return (
              <section
                key={unit.id}
                id={`chapter-${chapterNo}`}
                className="scroll-mt-24 space-y-3 rounded-lg border border-border/60 bg-muted/10 p-4"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-primary/15 text-[11px] font-bold text-primary">
                    {chapterNo}
                  </span>
                  <h4 className="text-base font-bold text-foreground">{unit.title}</h4>
                  {typeof unit.hours === "number" && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-border bg-background px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      {unit.hours} hrs
                    </span>
                  )}
                  {typeof unit.introducedIn === "number" && (
                    <span
                      className="rounded-full border border-sky-500/30 bg-sky-500/10 px-2 py-0.5 text-[10px] font-semibold text-sky-700 dark:text-sky-300"
                      title="Bikram Sambat year this unit first appeared in the official NEB curriculum"
                    >
                      Added {unit.introducedIn} BS
                    </span>
                  )}
                </div>

                <ol className="ml-1 space-y-1.5">
                  {unit.topicEntries.map((topic, t) => (
                    <li key={topic.slug} className="flex items-start gap-2">
                      <span className="mt-px shrink-0 font-mono text-[10px] font-semibold text-muted-foreground/80">
                        {chapterNo}.{t + 1}
                      </span>
                      <Link
                        href={`${basePath}/chapters/${unit.id}/topics/${topic.slug}${languagePro ? "/pro" : ""}`}
                        className="hover:text-primary hover:underline"
                      >
                        {topic.title}
                      </Link>
                    </li>
                  ))}
                </ol>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-border/50 pt-2 text-xs">
                  <Link
                    href={`${basePath}/chapters/${unit.id}`}
                    className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
                  >
                    <BookOpen className="h-3 w-3" />
                    Chapter {chapterNo} study set
                  </Link>
                  <Link
                    href={`${basePath}/${unit.id}`}
                    className="inline-flex items-center gap-1 text-muted-foreground transition-colors hover:text-primary"
                  >
                    Unit notes
                    <ExternalLink className="h-3 w-3" />
                  </Link>
                </div>
              </section>
            );
          })}

          {/* Source note */}
          <DocHighlightCard type="definition" title="Source">
            <p className="text-[13px] text-muted-foreground">
              Chapter order, titles, topics and teaching hours are read directly from the
              platform&apos;s official syllabus registry (NEB curriculum {classLabel === "Class 11" ? "2076" : "2078"}).
              This page never reorders or rewrites the curriculum.
            </p>
          </DocHighlightCard>
        </div>
      </DocPaper>
    </div>
  );
}
