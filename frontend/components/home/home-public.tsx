import Link from "next/link";
import {
  ArrowRight,
  Atom,
  BookOpen,
  Bot,
  CalendarDays,
  Check,
  ChevronRight,
  CircleHelp,
  Compass,
  FileText,
  FlaskConical,
  GraduationCap,
  Landmark,
  Layers3,
  Leaf,
  LogIn,
  Menu,
  MessageCircleQuestion,
  School,
  ShieldCheck,
  Sparkles,
  Target,
  Trophy,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import { VisitorHomeChat } from "@/components/home/visitor-home-chat";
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
  "/features",
  "/how-it-works",
  "/ai/community",
  "/plans",
] as const;

const FEATURES: Array<{
  title: string;
  description: string;
  href: string;
  icon: LucideIcon;
  tone: string;
}> = [
  {
    title: "A clear syllabus map",
    description: "See how Class 11 and 12 subjects, units, and study resources fit together.",
    href: "/what-it-has",
    icon: Layers3,
    tone: "bg-sky-500/10 text-sky-600 dark:text-sky-400",
  },
  {
    title: "Notes, proofs, and PYQs",
    description: "Explore the study system behind curriculum notes, worked proofs, and past questions.",
    href: "/features",
    icon: BookOpen,
    tone: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  },
  {
    title: "Interactive science",
    description: "Learn how virtual labs, formula sheets, diagrams, and visual models support difficult concepts.",
    href: "/how-it-works",
    icon: FlaskConical,
    tone: "bg-violet-500/10 text-violet-600 dark:text-violet-400",
  },
  {
    title: "Veer study guidance",
    description: "Ask the free public guide a question, then discover the deeper study tools inside your plan.",
    href: "#public-guide",
    icon: Bot,
    tone: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  },
  {
    title: "Exam-focused practice",
    description: "Understand the practice, revision, and exam-preparation paths built around NEB study.",
    href: "/official-sources",
    icon: Target,
    tone: "bg-rose-500/10 text-rose-600 dark:text-rose-400",
  },
  {
    title: "Official references",
    description: "Check the platform’s source policy, curriculum references, and independence statement.",
    href: "/official-sources",
    icon: Landmark,
    tone: "bg-teal-500/10 text-teal-600 dark:text-teal-400",
  },
];

const STEPS = [
  {
    number: "01",
    title: "Explore publicly",
    description: "Read about the platform, compare plans, visit the community, and ask the free guide.",
    icon: Compass,
  },
  {
    number: "02",
    title: "Create your account",
    description: "Choose the study plan that fits your class and open your personal learning space.",
    icon: GraduationCap,
  },
  {
    number: "03",
    title: "Follow your study path",
    description: "Move through notes, practice, labs, and revision from the home included in your plan.",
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
  { title: "Teachers", description: "Explore resources for classroom explanation.", href: "/teachers", icon: School },
  { title: "Parents", description: "Understand how the study space is organized.", href: "/parents", icon: Users },
  { title: "Schools", description: "Review the platform for institutional use.", href: "/school", icon: Landmark },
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

const publicGroups = NAV_SECTIONS.flatMap((section) => {
  const items = section.items.filter(
    (item) =>
      !section.ownerOnly &&
      !item.ownerOnly &&
      navMinLevel(item, section) === "guest" &&
      !legalHrefs.has(item.href),
  );
  return items.length ? [{ label: section.label, items }] : [];
});

function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <Link
      href="/"
      aria-label={`${PLATFORM_DISPLAY_NAME} home`}
      className="group inline-flex items-center gap-3 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    >
      <span
        aria-hidden="true"
        className={`${compact ? "h-9 w-9 rounded-xl" : "h-10 w-10 rounded-2xl"} flex shrink-0 items-center justify-center bg-gradient-to-br from-emerald-600 to-teal-600 text-white shadow-md shadow-emerald-600/20 transition-transform motion-safe:group-hover:-rotate-3`}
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

function PublicHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-border/70 bg-background/85 backdrop-blur-xl supports-[backdrop-filter]:bg-background/70">
      <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <Brand />
        <nav aria-label="Primary public navigation" className="hidden items-center gap-1 lg:flex">
          {PRIMARY_LINKS.map((href) => (
            <Link
              key={href}
              href={href}
              className="inline-flex min-h-10 items-center rounded-full px-4 text-sm font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {navItemForHref(href)?.label ?? href}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Link
            href="/login"
            className="hidden min-h-10 items-center rounded-full px-4 text-sm font-bold text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:inline-flex"
          >
            Sign in
          </Link>
          <Link
            href="/signup"
            className="inline-flex min-h-10 items-center gap-2 rounded-full bg-primary px-4 text-sm font-bold text-primary-foreground shadow-md shadow-primary/20 transition hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:px-5"
          >
            Create account
            <ArrowRight className="hidden h-4 w-4 sm:block" aria-hidden="true" />
          </Link>
          <details className="group relative lg:hidden">
            <summary
              aria-label="Open public navigation"
              className="flex h-10 w-10 cursor-pointer list-none items-center justify-center rounded-full border border-border bg-card text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden"
            >
              <Menu className="h-5 w-5 group-open:hidden" aria-hidden="true" />
              <X className="hidden h-5 w-5 group-open:block" aria-hidden="true" />
            </summary>
            <nav
              aria-label="All public navigation"
              className="absolute right-0 top-12 max-h-[calc(100dvh-5rem)] w-[min(22rem,calc(100vw-2rem))] overflow-y-auto rounded-3xl border border-border/80 bg-card p-4 shadow-2xl"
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
                            className="flex min-h-10 items-center justify-between gap-3 rounded-xl px-3 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            {item.label}
                            <ChevronRight className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
                <Link
                  href="/login"
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-border bg-background text-sm font-bold text-foreground"
                >
                  <LogIn className="h-4 w-4" aria-hidden="true" />
                  Sign in
                </Link>
              </div>
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}

function StudyPreview() {
  return (
    <div className="relative mx-auto w-full max-w-xl lg:mx-0">
      <div aria-hidden="true" className="absolute -inset-6 rounded-[3rem] bg-gradient-to-br from-emerald-500/15 via-teal-500/10 to-sky-500/15 blur-3xl" />
      <div className="relative overflow-hidden rounded-[2rem] border border-border/80 bg-card/95 p-4 shadow-2xl shadow-emerald-950/10 backdrop-blur sm:p-5">
        <div className="flex items-center justify-between gap-4 border-b border-border/70 pb-4">
          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-primary">Your study space</p>
            <p className="mt-1 text-sm font-extrabold text-foreground">A clear path through every chapter</p>
          </div>
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary" aria-hidden="true">
            <BookOpen className="h-5 w-5" />
          </span>
        </div>
        <div className="mt-4 rounded-2xl border border-border/70 bg-muted/25 p-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-400" aria-hidden="true">
                <Atom className="h-5 w-5" />
              </span>
              <div>
                <p className="text-xs font-bold text-foreground">Physics · Class 11</p>
                <p className="mt-0.5 text-[11px] text-muted-foreground">Unit 4 · Motion in a plane</p>
              </div>
            </div>
            <span className="rounded-full bg-emerald-500/10 px-2.5 py-1 text-[10px] font-bold text-emerald-700 dark:text-emerald-400">In progress</span>
          </div>
          <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-border">
            <div className="h-full w-2/3 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500" />
          </div>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-3">
          {[
            { label: "Read notes", icon: FileText, tone: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" },
            { label: "Practice", icon: Target, tone: "bg-amber-500/10 text-amber-600 dark:text-amber-400" },
            { label: "Virtual lab", icon: FlaskConical, tone: "bg-violet-500/10 text-violet-600 dark:text-violet-400" },
            { label: "Ask Veer", icon: Sparkles, tone: "bg-sky-500/10 text-sky-600 dark:text-sky-400" },
          ].map(({ label, icon: Icon, tone }) => (
            <div key={label} className="flex items-center gap-2.5 rounded-2xl border border-border/70 bg-background p-3">
              <span className={`flex h-8 w-8 items-center justify-center rounded-xl ${tone}`} aria-hidden="true">
                <Icon className="h-4 w-4" />
              </span>
              <span className="text-xs font-bold text-foreground">{label}</span>
            </div>
          ))}
        </div>
        <div className="mt-4 flex items-center gap-2 rounded-2xl bg-primary/[0.06] px-4 py-3 text-xs text-muted-foreground">
          <ShieldCheck className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
          One organized home for the resources in your plan.
        </div>
      </div>
    </div>
  );
}

function PublicFooter() {
  return (
    <footer className="border-t border-border/80 bg-muted/20">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid gap-10 lg:grid-cols-[1.15fr_2fr]">
          <div>
            <Brand />
            <p className="mt-5 max-w-sm text-sm leading-7 text-muted-foreground">
              An independent, syllabus-first study companion for NEB Class 11 and 12 students in Nepal.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              <Link href="/signup" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-bold text-primary-foreground transition hover:bg-primary/90">
                Create account <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link href="/login" className="inline-flex min-h-11 items-center rounded-full border border-border bg-background px-5 text-sm font-bold text-foreground transition hover:border-primary hover:text-primary">
                Sign in
              </Link>
            </div>
          </div>
          <nav aria-label="Public site directory" className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3">
            {publicGroups.map((group) => (
              <div key={group.label}>
                <h2 className="text-xs font-extrabold uppercase tracking-[0.14em] text-foreground">{group.label}</h2>
                <ul className="mt-3 space-y-1">
                  {group.items.map((item) => (
                    <li key={item.href}>
                      <Link href={item.href} className="inline-flex min-h-8 items-center text-sm text-muted-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>
        <div className="mt-10 border-t border-border/80 pt-6">
          <nav aria-label="Legal" className="flex flex-wrap gap-x-5 gap-y-3">
            {LEGAL_LINKS.map(([label, href]) => (
              <Link key={href} href={href} className="inline-flex min-h-8 items-center text-xs font-semibold text-muted-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                {label}
              </Link>
            ))}
          </nav>
          <div className="mt-5 flex flex-col gap-2 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
            <p suppressHydrationWarning>© {new Date().getFullYear()} {PLATFORM_DISPLAY_NAME} · {PLATFORM_TAGLINE}</p>
            <p>Independent platform · Not affiliated with NEB or the Government of Nepal.</p>
          </div>
        </div>
      </div>
    </footer>
  );
}

export function HomePublic() {
  return (
    <div data-testid="public-home" className="min-h-screen overflow-x-clip bg-background text-foreground">
      <a href="#public-content" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-primary focus:px-4 focus:py-3 focus:text-primary-foreground">
        Skip to content
      </a>
      <PublicHeader />
      <main id="public-content">
        <section className="relative isolate overflow-hidden border-b border-border/60">
          <div aria-hidden="true" className="pointer-events-none absolute -top-40 left-1/2 -z-10 h-[32rem] w-[60rem] -translate-x-1/2 rounded-full bg-emerald-500/15 blur-[120px]" />
          <div aria-hidden="true" className="pointer-events-none absolute bottom-0 right-0 -z-10 h-72 w-72 rounded-full bg-sky-500/10 blur-[100px]" />
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:px-8 lg:py-24">
            <div className="motion-safe:animate-fade-in">
              <p className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-4 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.16em] text-primary">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                NEB Class 11 &amp; 12 · Nepal
              </p>
              <h1 className="mt-6 max-w-3xl text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
                One calm place to learn, practise, and move forward.
              </h1>
              <p className="mt-6 max-w-2xl text-base leading-8 text-muted-foreground sm:text-lg">
                Explore a study system built around the NEB syllabus — notes, practice, interactive science, past questions, and Veer guidance — then open the plan that fits your learning.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link href="/signup" className="group inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-bold text-primary-foreground shadow-lg shadow-primary/25 transition hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background">
                  Create your account
                  <ArrowRight className="h-4 w-4 transition-transform motion-safe:group-hover:translate-x-0.5" aria-hidden="true" />
                </Link>
                <Link href="/login" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border-2 border-border bg-background px-6 text-sm font-bold text-foreground transition hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background">
                  <LogIn className="h-4 w-4" aria-hidden="true" />
                  Sign in
                </Link>
              </div>
              <p className="mt-4 inline-flex items-center gap-2 text-xs font-medium text-muted-foreground">
                <Check className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                Public information and the free guide need no account.
              </p>
              <dl className="mt-9 grid max-w-xl grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  { value: "11 + 12", label: "NEB classes" },
                  { value: "Free", label: "Public guide" },
                  { value: "4 paths", label: "Study audiences" },
                  { value: "1 home", label: "Your plan" },
                ].map((item) => (
                  <div key={item.label} className="rounded-2xl border border-border/70 bg-card/70 px-3 py-4 text-center backdrop-blur">
                    <dd className="text-lg font-extrabold tracking-tight text-foreground">{item.value}</dd>
                    <dt className="mt-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">{item.label}</dt>
                  </div>
                ))}
              </dl>
            </div>
            <div className="motion-safe:animate-fade-in" style={{ animationDelay: "100ms" }}>
              <StudyPreview />
            </div>
          </div>
        </section>

        <section aria-labelledby="public-features" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="max-w-2xl">
            <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-primary">Explore the platform</p>
            <h2 id="public-features" className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">Everything has a place in your study path.</h2>
            <p className="mt-4 text-base leading-7 text-muted-foreground">
              Start with the public guides to understand the resources, the learning method, and the plan that opens them.
            </p>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map(({ title, description, href, icon: Icon, tone }) => (
              <Link key={title} href={href} className="group rounded-3xl border border-border/80 bg-card p-6 shadow-sm transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-1 hover:border-primary/40 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <span className={`flex h-11 w-11 items-center justify-center rounded-2xl ${tone}`} aria-hidden="true">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mt-5 text-base font-extrabold tracking-tight">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{description}</p>
                <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-primary">
                  Learn more <ArrowRight className="h-3.5 w-3.5 transition-transform motion-safe:group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </section>

        <section aria-labelledby="how-it-works" className="border-y border-border/70 bg-muted/20">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
            <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
              <div className="max-w-2xl">
                <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-primary">Simple by design</p>
                <h2 id="how-it-works" className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">From first look to focused study.</h2>
              </div>
              <Link href="/how-it-works" className="inline-flex min-h-11 items-center gap-2 text-sm font-extrabold text-primary hover:underline">
                See how it works <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            <ol className="mt-10 grid gap-5 md:grid-cols-3">
              {STEPS.map(({ number, title, description, icon: Icon }) => (
                <li key={number} className="relative rounded-3xl border border-border/80 bg-card p-6">
                  <div className="flex items-center justify-between">
                    <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 text-primary" aria-hidden="true">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="text-3xl font-black tracking-tight text-border">{number}</span>
                  </div>
                  <h3 className="mt-6 text-lg font-extrabold tracking-tight">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{description}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="public-guide" aria-labelledby="guide-title" className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16 lg:px-8 lg:py-24">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-4 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.16em] text-primary">
              <MessageCircleQuestion className="h-3.5 w-3.5" aria-hidden="true" />
              Free public guide
            </p>
            <h2 id="guide-title" className="mt-5 text-3xl font-extrabold tracking-tight sm:text-4xl">Ask a question before you begin.</h2>
            <p className="mt-4 text-base leading-7 text-muted-foreground">
              Veer’s public guide gives short text answers about the platform and general study questions. Create an account when you are ready for the full study space.
            </p>
            <ul className="mt-6 space-y-3">
              {["No account required", "Short, simple text answers", "A friendly first look at the platform"].map((item) => (
                <li key={item} className="flex items-center gap-3 text-sm font-semibold text-foreground">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600" aria-hidden="true">
                    <Check className="h-3.5 w-3.5" />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <VisitorHomeChat />
        </section>

        <section aria-labelledby="audiences-title" className="border-y border-border/70 bg-muted/20">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
            <div className="max-w-2xl">
              <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-primary">Made for real study routines</p>
              <h2 id="audiences-title" className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">A useful space for every side of learning.</h2>
            </div>
            <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {AUDIENCES.map(({ title, description, href, icon: Icon }) => (
                <Link key={title} href={href} className="group rounded-3xl border border-border/80 bg-card p-5 transition hover:border-primary/40 hover:bg-primary/[0.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  <Icon className="h-6 w-6 text-primary" aria-hidden="true" />
                  <h3 className="mt-5 text-base font-extrabold">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{description}</p>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-primary">Explore <ArrowRight className="h-3.5 w-3.5 transition-transform motion-safe:group-hover:translate-x-0.5" aria-hidden="true" /></span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section aria-labelledby="faq-title" className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:py-24">
          <div className="text-center">
            <CircleHelp className="mx-auto h-7 w-7 text-primary" aria-hidden="true" />
            <h2 id="faq-title" className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">A few useful answers.</h2>
            <p className="mt-3 text-muted-foreground">Need more detail? Visit the <Link href="/help" className="font-bold text-primary hover:underline">Help Center</Link>.</p>
          </div>
          <div className="mt-9 divide-y divide-border border-y border-border">
            {FAQS.map(({ question, answer }) => (
              <details key={question} className="group py-1">
                <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-5 py-4 text-sm font-extrabold text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden sm:text-base">
                  {question}
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border text-lg text-muted-foreground transition-transform group-open:rotate-45" aria-hidden="true">+</span>
                </summary>
                <p className="max-w-3xl pb-5 pr-10 text-sm leading-7 text-muted-foreground">{answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="px-4 pb-16 sm:px-6 lg:px-8 lg:pb-24">
          <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] border border-primary/20 bg-gradient-to-br from-emerald-600 via-teal-600 to-sky-700 px-6 py-12 text-center text-white shadow-2xl shadow-emerald-900/15 sm:px-10 lg:py-16">
            <div aria-hidden="true" className="pointer-events-none absolute -left-20 -top-24 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
            <div aria-hidden="true" className="pointer-events-none absolute -bottom-28 -right-16 h-80 w-80 rounded-full bg-sky-300/15 blur-3xl" />
            <div className="relative mx-auto max-w-3xl">
              <Trophy className="mx-auto h-8 w-8 text-amber-200" aria-hidden="true" />
              <h2 className="mt-5 text-3xl font-extrabold tracking-tight sm:text-4xl">Your next chapter starts with one clear step.</h2>
              <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-emerald-50">
                Create an account to open your study home, or sign in to continue where you left off.
              </p>
              <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                <Link href="/signup" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-white px-6 text-sm font-extrabold text-emerald-800 shadow-lg transition hover:bg-emerald-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-emerald-700">
                  Create account <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link href="/login" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border-2 border-white/40 bg-white/10 px-6 text-sm font-extrabold text-white transition hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">
                  <LogIn className="h-4 w-4" aria-hidden="true" /> Sign in
                </Link>
              </div>
              <p className="mt-5 text-xs font-medium text-emerald-100">Prefer to compare first? <Link href="/plans" className="font-bold text-white underline underline-offset-4">View plans</Link>.</p>
            </div>
          </div>
        </section>
      </main>
      <PublicFooter />
    </div>
  );
}
