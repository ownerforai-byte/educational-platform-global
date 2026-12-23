import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Bot,
  CalendarDays,
  Check,
  ChevronRight,
  CircleHelp,
  Compass,
  FlaskConical,
  GraduationCap,
  Landmark,
  Layers3,
  Leaf,
  Flame,
  LogIn,
  Menu,
  MessageCircleQuestion,
  Sparkles,
  Target,
  Trophy,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import { VisitorGuideWidget } from "@/components/home/visitor-guide-widget";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { PublicFooter as PublicFooterShared } from "@/components/layout/public-footer";
import { LEGAL_LINKS } from "@/lib/core/legal-links";
import {
  NAV_SECTIONS,
  navItemForHref,
  navMinLevel,
} from "@/lib/core/navigation";
import {
  PLATFORM_DISPLAY_NAME,
  PLATFORM_TAGLINE,
} from "@/lib/core/platform-brand";

const PRIMARY_LINKS = [
  "/about",
  "/what-it-has",
  "/how-it-works",
  "/ai/community",
] as const;

const STUDY_FEATURES: Array<{
  title: string;
  description: string;
  badge: string;
  href: string;
  icon: LucideIcon;
  tone: string;
}> = [
  {
    title: "A clear syllabus map",
    badge: "NEB 2076/2078",
    description:
      "Every Class 11 and 12 unit in Physics, Chemistry, Biology, Mathematics, English, and Nepali mapped in official curriculum order.",
    href: "/what-it-has",
    icon: Layers3,
    tone: "bg-sky-500/10 text-sky-600 dark:text-sky-400",
  },
  {
    title: "Notes, proofs, and PYQs",
    badge: "Deep Mastery",
    description:
      "Structured concept notes, step-by-step mathematical & physics derivations, theorem proofs, and solved NEB/IOE/CEE past questions.",
    href: "/how-it-works",
    icon: BookOpen,
    tone: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  },
  {
    title: "Interactive science",
    badge: "Visual & 3D Labs",
    description:
      "Visual schematic diagrams, interactive 3D apparatus simulations, mind-maps, and formula sheets for intuition-first understanding.",
    href: "/how-it-works",
    icon: FlaskConical,
    tone: "bg-violet-500/10 text-violet-600 dark:text-violet-400",
  },
  {
    title: "Verner study guidance",
    badge: "AI Study Guide",
    description:
      "Ask the free public guide a concept question right here, then unlock curriculum-grounded problem solving inside your account.",
    href: "/features",
    icon: Bot,
    tone: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  },
  {
    title: "Exam-focused practice",
    badge: "NEB · IOE · CEE",
    description:
      "Timed mock tests, spaced-repetition flashcards (SRS), topic drills, and formula recall built for board and entrance readiness.",
    href: "/official-sources",
    icon: Target,
    tone: "bg-rose-500/10 text-rose-600 dark:text-rose-400",
  },
  {
    title: "Official references",
    badge: "Verified Sources",
    description:
      "Transparent curriculum alignment, CDC/NEB textbook references, and clear independence policy in Official Sources.",
    href: "/official-sources",
    icon: Landmark,
    tone: "bg-teal-500/10 text-teal-600 dark:text-teal-400",
  },
];


const STEPS = [
  {
    number: "01",
    title: "Explore concepts publicly",
    description: "Review the NEB Class 11 & 12 curriculum structure, inspect concept diagrams, and ask Verner’s free guide.",
    icon: Compass,
  },
  {
    number: "02",
    title: "Create your account",
    description: "Set up your personal learner profile first, then choose the study plan that matches your class.",
    icon: GraduationCap,
  },
  {
    number: "03",
    title: "Master every unit",
    description: "Study notes, derivations, virtual labs, mind-maps, and PYQs in official NEB order.",
    icon: CalendarDays,
  },
];

const AUDIENCES: Array<{
  title: string;
  description: string;
  href: string;
  icon: LucideIcon;
}> = [
  { title: "Students", description: "Build a steady Class 11 or 12 study routine.", href: "/onboarding", icon: BookOpen },
  { title: "Parents", description: "Understand how the study space is organized.", href: "/parents", icon: Users },
];

const FAQS = [
  {
    question: "What can I use without signing in?",
    answer: "You can read the public information pages, view plans, visit Community, set study goals, and ask the free text-only guide on this page.",
  },
  {
    question: "Where does sign in take me?",
    answer: "After sign in, you go directly to the study home included in your account’s current plan.",
  },
  {
    question: "Are the notes and virtual labs public?",
    answer: "The public pages explain how those resources work. The full study library opens inside the plan that includes it.",
  },
  {
    question: "Is this an official NEB website?",
    answer: "No. This is an independent study platform. Its source and non-affiliation policy is available in Official Sources.",
  },
];

const legalHrefs = new Set(LEGAL_LINKS.map(([, href]) => href));
const hiddenNavHrefs = new Set(["/school", "/teachers"]);

const publicGroups = NAV_SECTIONS.flatMap((section) => {
  const items = section.items.filter(
    (item) =>
      !section.ownerOnly &&
      !item.ownerOnly &&
      navMinLevel(item, section) === "guest" &&
      !legalHrefs.has(item.href) &&
      !hiddenNavHrefs.has(item.href),
  );
  return items.length ? [{ label: section.label, items }] : [];
});

function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <Link
      href="/"
      aria-label={`${PLATFORM_DISPLAY_NAME} home`}
      className="group inline-flex items-center gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    >
      <span
        aria-hidden="true"
        className={`${compact ? "h-8 w-8 rounded-lg" : "h-9 w-9 rounded-lg"} flex shrink-0 items-center justify-center bg-emerald-600 text-white`}
      >
        <Leaf className={compact ? "h-4 w-4" : "h-5 w-5"} />
      </span>
      <span className={compact ? "text-sm font-extrabold tracking-tight" : "text-base font-extrabold tracking-tight"}>
        {PLATFORM_DISPLAY_NAME}
        {!compact && (
          <span className="mt-0.5 block text-[11px] font-medium tracking-normal text-muted-foreground">
            {PLATFORM_TAGLINE}
          </span>
        )}
      </span>
    </Link>
  );
}

/** Pure, solid top navigation bar — no floating pill or translucent overlay. */
function PublicHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
        <Brand />
        <nav aria-label="Primary public navigation" className="hidden items-center gap-6 lg:flex">
          {PRIMARY_LINKS.map((href) => {
            const label = navItemForHref(href)?.label ?? href;
            return (
              <Link
                key={href}
                href={href}
                className="inline-flex h-16 items-center border-b-2 border-transparent px-1 text-sm font-semibold text-muted-foreground transition-colors hover:border-primary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {label}
              </Link>
            );
          })}
        </nav>
        {/* Theme switch on every screen size: dark mode existed but had no switch (audit M4). */}
        <ThemeToggle variant="dropdown" compact ariaLabel="Choose theme" />
        <div className="flex items-center gap-3 lg:hidden">
          <details className="group relative">
            <summary
              aria-label="Open public navigation"
              className="flex h-10 w-10 cursor-pointer list-none items-center justify-center rounded-lg border border-border bg-card text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden"
            >
              <Menu className="h-5 w-5 group-open:hidden" aria-hidden="true" />
              <X className="hidden h-5 w-5 group-open:block" aria-hidden="true" />
            </summary>
            <nav
              aria-label="All public navigation"
              className="absolute right-0 top-12 max-h-[calc(100dvh-5rem)] w-[min(22rem,calc(100vw-2rem))] overflow-y-auto rounded-xl border border-border bg-card p-4 shadow-xl"
            >
              <div className="grid gap-4">
                {publicGroups.map((group) => (
                  <div key={group.label}>
                    <p className="px-3 text-[10px] font-extrabold uppercase tracking-[0.16em] text-muted-foreground">
                      {group.label}
                    </p>
                    <ul className="mt-1 grid gap-0.5">
                      {group.items.map((item) => (
                        <li key={item.href}>
                          <Link
                            href={item.href}
                            className="flex min-h-10 items-center justify-between gap-3 rounded-lg px-3 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            {item.href === "/plans" ? "View Plan" : item.label}
                            <ChevronRight className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}

/** Hero Knowledge Architecture Preview (pure HTML/CSS, no SVG) */
function StudyPreview() {
  return (
    <div className="relative mx-auto w-full max-w-xl lg:mx-0">
      <div className="overflow-hidden rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
        <div className="flex items-center justify-between border-b border-border pb-4">
          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-primary">
              NEB Knowledge Graph
            </p>
            <p className="mt-1 text-sm font-extrabold text-foreground">
              Concepts → Proofs → Visual Labs → PYQs
            </p>
          </div>
          <span className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[10px] font-bold text-emerald-700 dark:text-emerald-400">
            Class 11 &amp; 12
          </span>
        </div>

        {/* Pure HTML/CSS Knowledge Architecture Preview */}
        <div className="mt-4 space-y-3 rounded-xl border border-border/80 bg-muted/20 p-3.5">
          <div className="mx-auto max-w-xs rounded-lg border-2 border-primary/40 bg-primary/10 px-4 py-2.5 text-center">
            <p className="text-xs font-extrabold text-foreground">NEB Core Syllabus</p>
            <p className="mt-0.5 text-[10px] font-semibold text-muted-foreground">6 Subjects · Unit-Ordered</p>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {[
              { label: "Physics", sub: "Waves · Optics", cls: "border-sky-500/40 bg-sky-500/10" },
              { label: "Chemistry", sub: "Organic · Mole", cls: "border-emerald-500/40 bg-emerald-500/10" },
              { label: "Math", sub: "Calculus · Vec", cls: "border-violet-500/40 bg-violet-500/10" },
              { label: "Biology", sub: "Cell · Genetics", cls: "border-rose-500/40 bg-rose-500/10" },
            ].map((node) => (
              <div key={node.label} className={`rounded-lg border px-2.5 py-2 text-center ${node.cls}`}>
                <p className="text-[11px] font-extrabold text-foreground">{node.label}</p>
                <p className="mt-0.5 text-[9px] font-semibold text-muted-foreground">{node.sub}</p>
              </div>
            ))}
          </div>

          <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-center">
            <p className="text-[11px] font-extrabold text-foreground">
              Derivations · Visual Labs · PYQs · Mock Exams
            </p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2 text-center">
          {[
            { k: "6", v: "Subjects" },
            { k: "Visual + 3D", v: "Concept Labs" },
            { k: "NEB · IOE · CEE", v: "PYQ Bank" },
          ].map((item) => (
            <div key={item.v} className="rounded-lg border border-border/70 bg-background px-2 py-2.5">
              <p className="text-xs font-extrabold text-foreground">{item.k}</p>
              <p className="mt-0.5 text-[10px] font-semibold text-muted-foreground">{item.v}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function PublicFooter() {
  return <PublicFooterShared />;
}

export function HomePublic() {
  return (
    <div data-testid="public-home" className="flex min-h-screen flex-col overflow-x-clip bg-background text-foreground">
      <a href="#public-content" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-primary focus:px-4 focus:py-3 focus:text-primary-foreground">
        Skip to content
      </a>
      <PublicHeader />
      <main id="public-content" className="flex-1 px-4 py-12 sm:px-6 lg:px-8">
        {/* Hero: sell the platform — syllabus proof up front, not a quote */}
        <section className="mx-auto grid w-full max-w-6xl items-center gap-10 lg:grid-cols-2 lg:gap-14">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl lg:text-[2.6rem] lg:leading-[1.15]">
              NEB Class 11 &amp; 12 — CDC notes, PYQs, 3D labs &amp; Verner AI
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground">
              Structured notes, step-by-step derivations, visual and 3D labs, and past papers — every
              chapter follows the official CDC/NEB curriculum, with PYQ banks from NEB, IOE and CEE exams.
            </p>
            <p className="mt-5 inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-4 py-1.5 text-xs font-semibold text-primary">
              <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              Refer a friend and get 100 sparks for Verner AI and content.
            </p>
            <p className="mt-2 max-w-lg text-xs leading-relaxed text-muted-foreground">
              Every signed-in account can share a referral code — both you and your friend receive 100 sparks each to use directly on Verner AI and tier study content.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href="/features"
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-6 text-sm font-bold text-primary-foreground transition hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Explore free chapters
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/signup"
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border bg-background px-6 text-sm font-bold text-foreground transition hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Create free account
              </Link>
              <Link
                href="/login"
                className="text-sm font-semibold text-muted-foreground underline-offset-4 transition hover:text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Sign in
              </Link>
            </div>
          </div>
          <StudyPreview />
        </section>

        {/* Subject / feature grid — the pitch, rendered */}
        <section aria-labelledby="study-features-heading" className="mx-auto mt-16 w-full max-w-6xl">
          <h2 id="study-features-heading" className="text-2xl font-bold tracking-tight text-foreground">
            What you get
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Six pillars, all built around the NEB Class 11 &amp; 12 curriculum.
          </p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {STUDY_FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <Link
                  key={feature.title}
                  href={feature.href}
                  className="group rounded-2xl border border-border bg-card p-5 shadow-sm transition hover:border-primary/40 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className={`rounded-xl p-2 ${feature.tone}`}>
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="rounded-full border border-border/70 bg-muted/40 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-muted-foreground">
                      {feature.badge}
                    </span>
                  </div>
                  <h3 className="mt-3 text-sm font-bold text-foreground">{feature.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{feature.description}</p>
                </Link>
              );
            })}
          </div>
        </section>

        {/* FAQ — answer the questions guests actually ask */}
        <section aria-labelledby="faq-heading" className="mx-auto mt-16 w-full max-w-3xl">
          <h2 id="faq-heading" className="text-2xl font-bold tracking-tight text-foreground">
            Questions, answered
          </h2>
          <div className="mt-5 grid gap-3">
            {FAQS.map((faq) => (
              <details key={faq.question} className="group rounded-2xl border border-border bg-card px-5 py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-bold text-foreground [&::-webkit-details-marker]:hidden">
                  {faq.question}
                  <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-90" aria-hidden="true" />
                </summary>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{faq.answer}</p>
              </details>
            ))}
          </div>
        </section>
      </main>
      <VisitorGuideWidget />
      <PublicFooter />
    </div>
  );
}
