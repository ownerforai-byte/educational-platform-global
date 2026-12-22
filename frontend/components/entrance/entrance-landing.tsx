import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CircleCheck,
  Quote,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { wordOfTheDay, wordsByCategory, WORD_CATEGORY_LABELS } from "@/lib/core/words-collection";
import { PublicFooter } from "@/components/layout/public-footer";
import { VisitorGuideWidget } from "@/components/home/visitor-guide-widget";

export type EntranceLandingTrack = {
  title: string;
  description: string;
  icon: LucideIcon;
  href: string;
  meta: string;
};

export type EntranceLandingProps = {
  /** Short exam name, e.g. "CEE". */
  exam: string;
  /** Full title, e.g. "CEE Medical Entrance". */
  title: string;
  eyebrow: string;
  /** One-sentence promise under the title. */
  intro: string;
  /** Longer paragraph under the hero. */
  description: string;
  /** Accent classes for the hero band (tailwind static classes only). */
  accent: { chip: string; bar: string; icon: string };
  tracks: EntranceLandingTrack[];
  steps: Array<{ title: string; body: string }>;
  examPath: string;
  syllabusPath: string;
};

function WordsWall() {
  const today = wordOfTheDay(new Date());
  const groups = wordsByCategory();

  return (
    <section aria-labelledby="words-title" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
      <div className="max-w-2xl">
        <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-primary">Words to carry</p>
        <h2 id="words-title" className="prose-fluid-h2 mt-2">Mysteries, philosophies, and lines worth keeping.</h2>
        <p className="prose-fluid-body mt-3 text-muted-foreground">
          A collection of sayings from mathematicians, philosophers, scientists, poets and the Upanishads. One line leads each day.
        </p>
      </div>

      <figure className="mt-8 rounded-2xl border border-primary/25 bg-primary/5 p-6 sm:p-8">
        <Quote className="h-6 w-6 text-primary" aria-hidden="true" />
        <blockquote className="mt-3">
          <p className="prose-fluid-h3 font-semibold leading-relaxed text-foreground">“{today.text}”</p>
        </blockquote>
        <figcaption className="mt-3 text-sm font-semibold text-muted-foreground">— {today.author}</figcaption>
      </figure>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {groups.map(({ category, entries }) => (
          <div key={category} className="rounded-2xl border border-border bg-card p-5">
            <h3 className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-primary">
              {WORD_CATEGORY_LABELS[category]}
            </h3>
            <ul className="mt-3 space-y-3">
              {entries.slice(0, 4).map((entry) => (
                <li key={entry.text}>
                  <p className="prose-fluid-small leading-relaxed text-foreground">“{entry.text}”</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">— {entry.author}</p>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

/** The three landing platforms; each page's footer shows the other two. */
const PLATFORM_LANDINGS = [
  { id: "neb", label: "NEB Study Platform", href: "/home" },
  { id: "cee", label: "CEE Portal", href: "/cee-entrance" },
  { id: "ioe", label: "IOE Portal", href: "/ioe-entrance" },
] as const;

function EntranceFooter({ exam }: { exam: string }) {
  // Same footer on all three landings; only the two sibling platform links
  // change per page (NEB home shows CEE + IOE, CEE shows NEB + IOE, IOE shows
  // NEB + CEE).
  const current = exam.toLowerCase()
  return (
    <PublicFooter
      exam={exam}
      links={PLATFORM_LANDINGS.filter((entry) => entry.id !== current).map(({ label, href }) => ({ label, href }))}
      examBlurb={`${exam} preparation built on the Class 11 and 12 NEB curriculum. An independent study platform; check the official examination authority for syllabus, dates and seats.`}
    />
  );
}

export function EntranceLandingPage({
  exam,
  title,
  eyebrow,
  intro,
  description,
  accent,
  tracks,
  steps,
  examPath,
  syllabusPath,
}: EntranceLandingProps) {
  return (
    <div className="min-h-screen overflow-x-clip bg-background text-foreground">
      <a href="#entrance-content" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-primary focus:px-4 focus:py-3 focus:text-primary-foreground">
        Skip to content
      </a>

      <header className="sticky top-0 z-40 border-b border-border bg-background">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link href="/" className="inline-flex items-center gap-2.5 text-sm font-extrabold">
            <span aria-hidden="true" className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-white">
              <BookOpen className="h-4 w-4" />
            </span>
            NEB Study Platform
          </Link>
          <nav aria-label="Entrance navigation" className="flex items-center gap-2">
            <Link href={examPath} className="hidden h-9 items-center rounded-lg px-3 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground sm:inline-flex">
              Full {exam} track
            </Link>
            <Link href="/signup" className="inline-flex h-9 items-center rounded-lg bg-primary px-4 text-sm font-bold text-primary-foreground transition hover:bg-primary/90">
              Create account
            </Link>
          </nav>
        </div>
      </header>

      <main id="entrance-content">
        {/* Hero */}
        <section className="border-b border-border/70">
          <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16 lg:px-8 lg:py-20">
            <div>
              <p className={`inline-flex items-center gap-2 rounded-md border px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.16em] ${accent.chip}`}>
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                {eyebrow}
              </p>
              <h1 className="prose-fluid-h1 mt-5 max-w-3xl">{title}</h1>
              <p className="prose-fluid-body mt-4 max-w-2xl font-semibold text-foreground">{intro}</p>
              <p className="prose-fluid-body mt-3 max-w-2xl text-muted-foreground">{description}</p>
              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <Link href={examPath} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-primary px-6 text-sm font-bold text-primary-foreground transition hover:bg-primary/90">
                  Open the {exam} track
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link href={syllabusPath} className="inline-flex min-h-12 items-center justify-center rounded-lg border border-border bg-background px-6 text-sm font-bold text-foreground transition hover:border-primary hover:text-primary">
                  See the syllabus base
                </Link>
              </div>
            </div>
            <div className={`rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6 ${accent.icon}`}>
              <p className="text-[10px] font-extrabold uppercase tracking-[0.18em]">How this page helps</p>
              <ol className="mt-4 space-y-4">
                {steps.map((step, index) => (
                  <li key={step.title} className="flex gap-3">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-background/70 text-xs font-bold">{index + 1}</span>
                    <div>
                      <p className="text-sm font-extrabold text-foreground">{step.title}</p>
                      <p className="mt-0.5 text-xs leading-5 text-foreground/80">{step.body}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* Tracks */}
        <section aria-labelledby="tracks-title" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="max-w-2xl">
            <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-primary">Study tracks</p>
            <h2 id="tracks-title" className="prose-fluid-h2 mt-2">Choose the route that fits your preparation.</h2>
          </div>
          <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {tracks.map(({ title: trackTitle, description: trackDescription, icon: Icon, href, meta }) => (
              <Link key={href} href={href} className="group rounded-2xl border border-border bg-card p-6 transition-colors hover:border-primary/50">
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary" aria-hidden="true">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground">{meta}</span>
                </div>
                <h3 className="prose-fluid-h4 mt-5">{trackTitle}</h3>
                <p className="prose-fluid-small mt-2 text-muted-foreground">{trackDescription}</p>
                <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-primary">
                  Open <ArrowRight className="h-3.5 w-3.5 transition-transform motion-safe:group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
          <div className="mt-8 flex items-start gap-3 rounded-2xl border border-amber-500/40 bg-amber-500/5 p-5">
            <CircleCheck className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" aria-hidden="true" />
            <p className="text-sm leading-6 text-muted-foreground">
              Official {exam} syllabus, dates and admission instructions come from the examination authority, not this page. The platform links study material and practice tools only.
            </p>
          </div>
        </section>

        <div className="border-y border-border/70 bg-muted/20">
          <WordsWall />
        </div>
      </main>

      <EntranceFooter exam={exam} />
      {/* Same free Verner AI public guide as the NEB Study Platform landing. */}
      <VisitorGuideWidget />
    </div>
  );
}
