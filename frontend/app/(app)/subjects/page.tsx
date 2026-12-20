"use client";

import { useState } from "react";
import Link from "next/link";
import { Bookmark, BookOpenCheck, Compass, FlaskConical, GraduationCap, History, Search } from "lucide-react";
import { useSession } from "@/features/auth/hooks/use-session";
import { useSectionTierOverrides } from "@/lib/hooks/use-section-tiers";
import { navigationAccess } from "@/lib/core/study-navigation";
import { useStudyGoals } from "@/components/study/use-study-goals";
import { SYLLABUS } from "@/lib/core/syllabus";
import { useLiveStats } from "@/lib/hooks/use-live-stats";
import { getSubjectVisual } from "@/lib/ui/subject-visuals";
import { EmptyState } from "@/components/content/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { useStaggeredReveal } from "@/lib/hooks/use-staggered-reveal";

// ─── Progress ring ─────────────────────────────────────────────────────────
function ProgressRing({ percent, textClass }: { percent: number; textClass: string }) {
  const size = 52;
  const r = (size - 8) / 2;
  const circ = 2 * Math.PI * r;
  const dash = circ * (percent / 100);
  return (
    <div className={`relative flex items-center justify-center ${textClass}`}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="currentColor" strokeWidth="5" className="opacity-20" />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="currentColor" strokeWidth="5"
          strokeDasharray={`${dash} ${circ}`} strokeLinecap="round" />
      </svg>
      <span className="absolute text-[11px] font-black text-foreground">{percent}%</span>
    </div>
  );
}

// ─── Live subject card ─────────────────────────────────────────────────────
function SubjectCard({ subject, classLabel, notesSlug, percent, completedChapters }: {
  subject: { slug: string; name: string; units: { id: string }[] };
  classLabel: string;
  notesSlug: string;
  /** Real completion from the student's progress journey. */
  percent: number;
  completedChapters: number;
}) {
  const visual = getSubjectVisual(subject.slug);
  return (
    <Link href={`/${notesSlug}/${subject.slug}`}
      className={`card-rise-in lazy-render flex h-full flex-col overflow-hidden rounded-3xl border border-border/60 bg-card shadow-sm transition-all hover:shadow-md hover:-translate-y-0.5 ${visual.border}`}>
      <div className={`relative flex items-center justify-center bg-gradient-to-br py-6 ${visual.bg}`}>
        <ProgressRing percent={percent} textClass={visual.text} />
      </div>
      <div className="flex flex-col gap-1.5 p-3.5">
        <h3 className="text-sm font-extrabold leading-tight text-foreground">
          <span className="mr-1" aria-hidden="true">{visual.glyph}</span>
          {subject.name}
        </h3>
        <span className={`inline-flex w-fit items-center rounded-full px-2 py-0.5 text-[10px] font-semibold ${visual.badge}`}>
          {classLabel}
        </span>
        <div className="mt-1 flex items-center justify-between text-[11px] text-muted-foreground">
          <span>{completedChapters}/{subject.units.length} ch</span>
          <span className="font-semibold">{percent}%</span>
        </div>
        <div className="h-1 w-full overflow-hidden rounded-full bg-muted/60">
          <div className={`h-1 rounded-full ${visual.text.replace("text-", "bg-")}`} style={{ width: `${percent}%` }} />
        </div>
      </div>
    </Link>
  );
}

function SubjectCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="lazy-render flex h-full min-h-[168px] flex-col overflow-hidden rounded-3xl border border-border/60 bg-card shadow-sm"
    >
      <Skeleton className="h-[76px] w-full rounded-none" />
      <div className="flex flex-col gap-2 p-3.5">
        <Skeleton className="h-4 w-4/5" />
        <Skeleton className="h-3 w-1/3" />
        <Skeleton className="mt-1 h-1.5 w-full" />
      </div>
    </div>
  );
}

const STUDY_TOOLS = [
  { href: "/practice", label: "Practice", icon: BookOpenCheck },
  { href: "/practice/mistakes", label: "Mistakes", icon: History },
  { href: "/srs", label: "Review", icon: Bookmark },
  { href: "/exams", label: "Exams", icon: GraduationCap },
  { href: "/lab", label: "Labs", icon: FlaskConical },
  { href: "/resources", label: "Library", icon: Compass },
];

export default function SubjectsPage() {
  const { user } = useSession();
  return <Learn key={user?.id} user={user} />;
}

function Learn({ user }: Pick<ReturnType<typeof useSession>, "user">) {
  const overrides = useSectionTierOverrides();
  const { goals } = useStudyGoals();
  const [selection, setSelection] = useState<string>();
  const preferred = goals.subjects[0]?.split("/")[0];
  const canOpen = (href: string) => {
    const { visible, locked } = navigationAccess(href, user, overrides);
    return visible && !locked;
  };
  const classes = SYLLABUS.filter((grade) => canOpen("/" + grade.slug));
  const grade = classes.find((item) => item.slug === (selection ?? preferred))
    ?? classes.find((item) => item.slug === "class-11-notes")
    ?? classes[0];
  const notesSlug = grade?.slug;
  const classFilter = grade?.name.replace(/ Notes$/, "") ?? "Learn";
  const liveSubjects = grade?.subjects ?? [];
  const totalSubjects = liveSubjects.length;
  const tools = STUDY_TOOLS.filter((tool) => canOpen(tool.href));

  // Live completion from the real progress journey — no literal zeros.
  const { subjectProgress } = useLiveStats();
  const progressFor = (slug: string) =>
    subjectProgress[`${notesSlug}/${slug}`] ?? {
      completedUnits: 0,
      totalUnits: 0,
      percent: 0,
    };
  const completedSubjects = liveSubjects.filter((s) => progressFor(s.slug).percent >= 100).length;
  const overallPercent =
    liveSubjects.length > 0
      ? Math.round(
          liveSubjects.reduce((sum, s) => sum + progressFor(s.slug).percent, 0) /
            liveSubjects.length,
        )
      : 0;

  const visibleCount = useStaggeredReveal(totalSubjects);

  return (
    <div className="mx-auto max-w-2xl space-y-5 px-4 py-6">

      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-foreground">My Subjects</h1>
          <p className="text-xs text-muted-foreground">{classFilter} · Pick a subject to study</p>
        </div>
        {canOpen("/search") && <Link href="/search" aria-label="Search subjects"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-border/60 bg-card text-muted-foreground hover:text-foreground transition-colors">
          <Search className="h-4 w-4" />
        </Link>}
      </div>

      {tools.length > 0 && (
        <nav aria-label="Study tools" className="flex flex-wrap gap-2">
          {tools.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href}
              className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-border bg-card px-3 text-sm font-medium hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring">
              <Icon aria-hidden="true" className="h-4 w-4 text-primary" />
              {label}
            </Link>
          ))}
        </nav>
      )}

      {grade && (<>
      {/* Overall progress */}
      <div className="flex items-center gap-3 rounded-2xl border border-border/60 bg-card p-3.5">
        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-500 dark:bg-amber-900/30">🎯</div>
        <div className="flex-1 min-w-0">
          <p className="text-xs font-semibold text-foreground">{completedSubjects} of {totalSubjects} completed</p>
          <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-muted/60">
            <div
              className="h-1.5 rounded-full bg-amber-400 transition-[width] duration-300"
              style={{ width: `${overallPercent}%` }}
            />
          </div>
        </div>
        <span className="text-xs font-bold text-amber-500">{overallPercent}%</span>
      </div>

      {/* Class filter pills — every grade the platform serves */}
      <div className="flex flex-wrap gap-2 border-b border-border/60 pb-3" role="group" aria-label="Filter subjects by class">
        {classes.map((c) => (
          <button key={c.slug} type="button" onClick={() => setSelection(c.slug)} aria-pressed={notesSlug === c.slug}
            className={`shrink-0 min-h-11 rounded-full px-3 py-1.5 text-xs font-semibold transition-all ${
              notesSlug === c.slug ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
            }`}>
            {c.name.replace(/ Notes$/, "")}
          </button>
        ))}
      </div>

      {/* Subject count */}
      <p className="text-xs font-semibold text-muted-foreground">{totalSubjects} subjects</p>

      {/* Keep space for cards during their short staggered entrance. */}
      <div key={classFilter} className="grid grid-cols-2 gap-3" aria-busy={visibleCount < totalSubjects}>
        {liveSubjects.map((subject, index) =>
              index < visibleCount ? (
                <SubjectCard
                  key={subject.slug}
                  subject={subject}
                  classLabel={classFilter}
                  notesSlug={notesSlug ?? ""}
                  percent={progressFor(subject.slug).percent}
                  completedChapters={progressFor(subject.slug).completedUnits}
                />
              ) : (
                <SubjectCardSkeleton key={`skel-${subject.slug}`} />
              ),
            )}
      </div>

      </>)}
      {liveSubjects.length === 0 && (
        <EmptyState
          icon={<Compass className="h-6 w-6" />}
          title="No subjects available"
          description="Check your plan or choose an available study tool above."
        />
      )}

    </div>
  );
}
