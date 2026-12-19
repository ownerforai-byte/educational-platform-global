import Link from "next/link";
import { EmptyState } from "@/components/content/empty-state";
import { BackButton } from "@/components/navigation/back-button";
import { getSubjectVisual } from "@/lib/ui/subject-visuals";
import { getSubjectNav } from "../queries";
import { groupUnitsByBookOrder } from "../book-classification";
import { OfficialSyllabusPanel } from "./official-syllabus-panel";
import { SubjectSectionNav } from "./subject-section-nav";
import {
  Clock,
  ArrowRight,
  GraduationCap,
  Layers,
  Sparkles,
} from "lucide-react";

export async function SubjectHubView({
  classSlug,
  subjectSlug,
}: {
  classSlug: string;
  subjectSlug: string;
}) {
  const { subject, units } = getSubjectNav(classSlug, subjectSlug);
  const basePath = `/${classSlug}/${subjectSlug}`;

  if (!subject) {
    return (
      <div className="mx-auto max-w-6xl py-10">
        <EmptyState
          title="Subject not found"
          description="This subject is not in the official syllabus for this class track."
        />
      </div>
    );
  }

  const emoji = getSubjectVisual(subject.name).glyph;
  const totalHours = units.reduce((acc, u) => acc + (u.hours || 0), 0);
  const groups = groupUnitsByBookOrder(classSlug, subjectSlug, units);

  return (
    <div className="mx-auto max-w-6xl space-y-8 py-8 md:py-14 px-4">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary">
            <GraduationCap className="h-4 w-4" />
            <span>NEB Curriculum Subject Hub</span>
          </div>
          <h1 className="text-2xl md:text-4xl font-extrabold tracking-tight mt-1 text-foreground">
            {emoji} {subject.name}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground max-w-2xl">{subject.description}</p>
        </div>
        <BackButton variant="inline" />
      </div>

      <SubjectSectionNav basePath={basePath} active="hub" />

      {/* 1. COMPLETE SYLLABUS ABOVE */}
      <OfficialSyllabusPanel
        heading="Complete Official Subject Syllabus"
        description="Official Curriculum Development Centre (CDC) syllabus guidelines. All notes, 3D labs, and formulas are mapped strictly according to these units and topics."
        units={units}
        basePath={basePath}
      />

      {/* 2. SUBJECT OPENS ON UNITS */}
      <section className="space-y-4 pt-2">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-foreground flex items-center gap-2">
              <Layers className="h-5 w-5 text-primary" />
              <span>Syllabus Units ({units.length})</span>
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Select any unit to open its chapters, topics, and complete study notes.
            </p>
          </div>
          {totalHours > 0 && (
            <span className="text-xs font-semibold px-3 py-1 rounded-full bg-primary/10 text-primary flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" />
              {totalHours} Total Hours
            </span>
          )}
        </div>

        <div className="space-y-6">
          {groups.map((group) => (
            <div key={`${group.code}-${group.title}`} className="space-y-3">
              <div className="rounded-2xl border border-primary/25 bg-primary/5 p-3.5 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-primary/15 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-primary">
                      <Layers className="h-3 w-3" />
                      {group.code}
                    </span>
                    <h3 className="text-base font-extrabold tracking-tight text-foreground">
                      {group.title}
                    </h3>
                  </div>
                  <span className="text-[11px] font-semibold text-muted-foreground">
                    {group.units.length} {group.units.length === 1 ? "Unit" : "Units"}
                    {group.totalHours > 0 ? ` · ${group.totalHours} hrs` : ""}
                  </span>
                </div>
                <div className="flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-xs font-medium text-amber-900 dark:text-amber-200">
                  <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
                  <span>{group.levelHighlight}</span>
                </div>
              </div>

              <div className="grid gap-4">
                {group.units.map(({ unit, bookOrder }) => (
                  <Link
                    key={unit.id}
                    href={`${basePath}/chapters/${unit.id}`}
                    className="group flex flex-col justify-between rounded-3xl border border-border/70 bg-card p-5 shadow-sm transition-all hover:border-primary/50 hover:shadow-md hover:-translate-y-0.5"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-primary/10 text-primary">
                          Unit {bookOrder}
                        </span>
                        {unit.hours && (
                          <span className="text-[11px] text-muted-foreground flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {unit.hours} hrs
                          </span>
                        )}
                      </div>

                      {/* The addition date marks this one unit — in front of its
                          title, not a corner stamp over the whole topic card. */}
                      <h4 className="text-lg font-extrabold tracking-tight text-foreground mt-3 group-hover:text-primary transition-colors">
                        {typeof unit.introducedIn === "number" && (
                          <span
                            className="mr-2 inline-flex items-center rounded-full border border-sky-500/30 bg-sky-500/10 px-2 py-0.5 align-middle text-[10px] font-semibold text-sky-700 dark:text-sky-300"
                            title="Bikram Sambat year this unit first appeared in the official NEB curriculum"
                          >
                            Added {unit.introducedIn} BS
                          </span>
                        )}
                        {unit.title}
                      </h4>
                      <p className="text-xs text-muted-foreground mt-1">
                        {unit.topicEntries.length} Topic{unit.topicEntries.length !== 1 ? "s" : ""}
                      </p>

                      {/* Topics Preview */}
                      <div className="mt-3 pt-3 border-t border-border/50 flex flex-wrap gap-1">
                        {unit.topicEntries.slice(0, 3).map((t) => (
                          <span key={t.slug} className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-muted/60 text-foreground/90 truncate max-w-[200px]">
                            {t.title}
                          </span>
                        ))}
                        {unit.topicEntries.length > 3 && (
                          <span className="text-[10px] text-muted-foreground px-1 py-0.5">
                            +{unit.topicEntries.length - 3} more
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="mt-5 pt-3 border-t border-border/50 flex items-center justify-between text-xs font-semibold text-primary">
                      <span>Open Unit Chapters &amp; Topics</span>
                      <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

    </div>
  );
}
