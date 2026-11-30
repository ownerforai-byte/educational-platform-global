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
  LogIn,
  Menu,
  MessageCircleQuestion,
  School,
  Target,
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
  "/what-it-has",
  "/how-it-works",
  "/ai/community",
  "/plans",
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
      "Structured concept notes, step-by-step mathematical and physics derivations, theorem proofs, and solved NEB/IOE/CEE past questions.",
    href: "/how-it-works",
    icon: BookOpen,
    tone: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  },
  {
    title: "Interactive science",
    badge: "Visual & 3D Labs",
    description:
      "Interactive apparatus simulations, structured concept sheets, mind-maps, and formula references built for intuition-first understanding.",
    href: "/how-it-works",
    icon: FlaskConical,
    tone: "bg-violet-500/10 text-violet-600 dark:text-violet-400",
  },
  {
    title: "Veer study guidance",
    badge: "AI Study Guide",
    description:
      "Ask the free public guide a concept question right here, then unlock curriculum-grounded problem solving inside your account.",
    href: "#public-guide",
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

const CORE_CONCEPTS = [
  {
    subject: "Physics",
    title: "Projectile & Rotational Dynamics",
    equation: "R = (u² sin 2θ) / g   ·   τ = I α   ·   L = I ω",
    summary:
      "Resolve 2D motion into independent horizontal and vertical components, then connect torque, moment of inertia, and angular momentum conservation.",
    accent: "text-sky-600 dark:text-sky-400 border-sky-500/25 bg-sky-500/5",
  },
  {
    subject: "Chemistry",
    title: "Aromaticity & Chemical Equilibrium",
    equation: "4n + 2 π e⁻ (Hückel)   ·   Kₚ = Kc (RT)^Δn",
    summary:
      "Understand sp² hybridization and π-delocalization in benzene alongside Le Chatelier shifts, Kp/Kc relations, and ionic equilibria.",
    accent: "text-emerald-600 dark:text-emerald-400 border-emerald-500/25 bg-emerald-500/5",
  },
  {
    subject: "Mathematics",
    title: "Differential & Integral Calculus",
    equation: "f′(x) = lim_{h→0} [f(x+h) − f(x)] / h   ·   ∫ₐᵇ f(x) dx = F(b) − F(a)",
    summary:
      "Link tangent slopes, maxima/minima optimization, and antiderivatives to area under curves and first-order differential equations.",
    accent: "text-violet-600 dark:text-violet-400 border-violet-500/25 bg-violet-500/5",
  },
  {
    subject: "Biology",
    title: "Molecular Genetics & Bioenergetics",
    equation: "DNA → mRNA → Polypeptide   ·   C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O + ATP",
    summary:
      "Trace semi-conservative replication, transcription, translation, and cellular respiration pathways from glycolysis through oxidative phosphorylation.",
    accent: "text-rose-600 dark:text-rose-400 border-rose-500/25 bg-rose-500/5",
  },
];

const STEPS = [
  {
    number: "01",
    title: "Explore concepts publicly",
    description: "Review the NEB Class 11 & 12 curriculum structure, inspect core formulas, and ask Veer’s free guide.",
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

/** Static, full-width website header (no floating bar, no Sign in / Create account buttons). */
function PublicHeader() {
  return (
    <header className="border-b border-border bg-background">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
        <Brand />
        <nav aria-label="Primary public navigation" className="hidden items-center gap-7 lg:flex">
          {PRIMARY_LINKS.map((href) => {
            const label = href === "/plans" ? "View Plan" : (navItemForHref(href)?.label ?? href);
            return (
              <Link
                key={href}
                href={href}
                className="inline-flex h-16 items-center border-b-2 border-transparent text-sm font-semibold text-muted-foreground transition-colors hover:border-primary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {label}
              </Link>
            );
          })}
        </nav>
        <details className="group relative lg:hidden">
          <summary
            aria-label="Open public navigation"
            className="flex h-10 w-10 cursor-pointer list-none items-center justify-center rounded-lg border border-border bg-card text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden"
          >
            <Menu className="h-5 w-5 group-open:hidden" aria-hidden="true" />
            <X className="hidden h-5 w-5 group-open:block" aria-hidden="true" />
          </summary>
          <nav
            aria-label="All public navigation"
            className="absolute right-0 top-12 z-50 max-h-[calc(100dvh-5rem)] w-[min(22rem,calc(100vw-2rem))] overflow-y-auto rounded-xl border border-border bg-card p-4 shadow-xl"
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
    </header>
  );
}

/** Pure HTML/CSS Curriculum Matrix (no custom SVG). */
function StudyPreview() {
  const subjects = [
    { name: "Physics", topics: "Mechanics · Heat · Optics · Modern", tag: "Class 11 & 12" },
    { name: "Chemistry", topics: "Physical · Inorganic · Organic", tag: "Class 11 & 12" },
    { name: "Mathematics", topics: "Algebra · Vectors · Calculus", tag: "Class 11 & 12" },
    { name: "Biology", topics: "Botany · Zoology · Genetics", tag: "Class 11 & 12" },
  ];

  return (
    <div className="mx-auto w-full max-w-xl lg:mx-0">
      <div className="rounded-xl border border-border bg-card p-5 shadow-sm sm:p-6">
        <div className="flex items-center justify-between border-b border-border pb-4">
          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-primary">
              NEB Curriculum Index
            </p>
            <p className="mt-1 text-sm font-extrabold text-foreground">
              Concepts → Derivations → Labs → PYQs
            </p>
          </div>
          <span className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[10px] font-bold text-emerald-700 dark:text-emerald-400">
            6 Subjects
          </span>
        </div>

        <div className="mt-4 divide-y divide-border rounded-lg border border-border bg-background">
          {subjects.map((subj) => (
            <div key={subj.name} className="flex items-center justify-between gap-3 px-4 py-3">
              <div>
                <p className="text-sm font-bold text-foreground">{subj.name}</p>
                <p className="text-xs text-muted-foreground">{subj.topics}</p>
              </div>
              <span className="shrink-0 rounded border border-border bg-muted/40 px-2 py-0.5 text-[10px] font-bold text-muted-foreground">
                {subj.tag}
              </span>
            </div>
          ))}
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2 text-center">
          {[
            { k: "11 + 12", v: "NEB Syllabus" },
            { k: "Proofs & Labs", v: "Deep Study" },
            { k: "NEB · IOE · CEE", v: "PYQ Practice" },
          ].map((item) => (
            <div key={item.v} className="rounded-lg border border-border bg-muted/20 px-2 py-2.5">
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
  return (
    <footer className="border-t border-border bg-muted/20">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid gap-10 lg:grid-cols-[1.15fr_2fr]">
          <div>
            <Brand />
            <p className="mt-5 max-w-sm text-sm leading-7 text-muted-foreground">
              An independent, syllabus-first study companion for NEB Class 11 and 12 students in Nepal.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              <Link href="/signup" className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary px-5 text-sm font-bold text-primary-foreground transition hover:bg-primary/90">
                Create account <ArrowRight className="h-4 w-4" aria-hidden="true" />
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
                        {item.href === "/plans" ? "View Plan" : item.label}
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
        {/* Hero Section */}
        <section className="border-b border-border/70 bg-background">
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-14 sm:px-6 sm:py-18 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:px-8 lg:py-20">
            <div className="motion-safe:animate-fade-in">
              <p className="inline-flex items-center gap-2 rounded-md border border-primary/25 bg-primary/10 px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.16em] text-primary">
                NEB Class 11 &amp; 12 · Academic Study System
              </p>
              <h1 className="prose-fluid-h1 mt-5 max-w-3xl">
                One calm place to learn, practise, and move forward.
              </h1>
              <p className="prose-fluid-body mt-5 max-w-2xl text-muted-foreground">
                Master Physics, Chemistry, Biology, Mathematics, English, and Nepali with structured concepts, step-by-step derivations, interactive labs, past exam questions, and Veer study guidance.
              </p>
              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <Link href="/signup" className="group inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-primary px-6 text-sm font-bold text-primary-foreground transition hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
                  Create account
                  <ArrowRight className="h-4 w-4 transition-transform motion-safe:group-hover:translate-x-0.5" aria-hidden="true" />
                </Link>
                <Link href="/login" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-border bg-background px-6 text-sm font-bold text-foreground transition hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
                  <LogIn className="h-4 w-4" aria-hidden="true" />
                  Sign in
                </Link>
              </div>
              <p className="mt-4 inline-flex items-center gap-2 text-xs font-medium text-muted-foreground">
                <Check className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                Public concept notes and the Veer guide need no account.
              </p>
            </div>
            <div className="motion-safe:animate-fade-in" style={{ animationDelay: "100ms" }}>
              <StudyPreview />
            </div>
          </div>
        </section>

        {/* Core Concepts & Formula Reference (pure typography, no SVG) */}
        <section aria-labelledby="concept-library" className="border-b border-border/70 bg-muted/20">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
            <div className="max-w-2xl">
              <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-primary">
                Core Knowledge Reference
              </p>
              <h2 id="concept-library" className="prose-fluid-h2 mt-2">
                Foundational concepts, laws, and key equations.
              </h2>
              <p className="prose-fluid-body mt-3 text-muted-foreground">
                Every unit pairs clear conceptual explanations with exact mathematical relationships for board and entrance exams.
              </p>
            </div>
            <div className="mt-10 grid gap-5 md:grid-cols-2">
              {CORE_CONCEPTS.map((item) => (
                <article
                  key={item.title}
                  className="flex flex-col justify-between rounded-xl border border-border bg-card p-6 shadow-sm"
                >
                  <div>
                    <span className={`inline-block rounded-md border px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider ${item.accent}`}>
                      {item.subject}
                    </span>
                    <h3 className="prose-fluid-h4 mt-3">{item.title}</h3>
                    <p className="prose-fluid-small mt-2 text-muted-foreground">{item.summary}</p>
                  </div>
                  <div className="mt-4 rounded-lg border border-border bg-background px-3.5 py-2.5">
                    <code className="text-xs font-semibold text-foreground">{item.equation}</code>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Study Features Section */}
        <section aria-labelledby="public-features" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="max-w-2xl">
            <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-primary">Study Architecture</p>
            <h2 id="public-features" className="prose-fluid-h2 mt-2">Everything built for deep conceptual mastery.</h2>
            <p className="prose-fluid-body mt-3 text-muted-foreground">
              Explore the syllabus structure, worked derivations, interactive science tools, and exam preparation modules.
            </p>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {STUDY_FEATURES.map(({ title, badge, description, href, icon: Icon, tone }) => (
              <Link key={title} href={href} className="group rounded-xl border border-border bg-card p-6 transition-colors hover:border-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <div className="flex items-center justify-between">
                  <span className={`flex h-10 w-10 items-center justify-center rounded-lg ${tone}`} aria-hidden="true">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground">
                    {badge}
                  </span>
                </div>
                <h3 className="prose-fluid-h4 mt-5">{title}</h3>
                <p className="prose-fluid-small mt-2 text-muted-foreground">{description}</p>
                <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-primary">
                  Explore <ArrowRight className="h-3.5 w-3.5 transition-transform motion-safe:group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* Study Workflow Steps */}
        <section aria-labelledby="how-it-works" className="border-y border-border/70 bg-muted/20">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
            <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
              <div className="max-w-2xl">
                <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-primary">Structured Learning</p>
                <h2 id="how-it-works" className="prose-fluid-h2 mt-2">From first concept to exam mastery.</h2>
              </div>
              <Link href="/how-it-works" className="inline-flex min-h-11 items-center gap-2 text-sm font-extrabold text-primary hover:underline">
                See how it works <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            <ol className="mt-10 grid gap-5 md:grid-cols-3">
              {STEPS.map(({ number, title, description, icon: Icon }) => (
                <li key={number} className="relative rounded-xl border border-border bg-card p-6">
                  <div className="flex items-center justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary" aria-hidden="true">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="text-3xl font-black tracking-tight text-border">{number}</span>
                  </div>
                  <h3 className="prose-fluid-h4 mt-5">{title}</h3>
                  <p className="prose-fluid-small mt-2 text-muted-foreground">{description}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Free Public Guide */}
        <section id="public-guide" aria-labelledby="guide-title" className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16 lg:px-8 lg:py-20">
          <div>
            <p className="inline-flex items-center gap-2 rounded-md border border-primary/25 bg-primary/10 px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.16em] text-primary">
              <MessageCircleQuestion className="h-3.5 w-3.5" aria-hidden="true" />
              Free public guide
            </p>
            <h2 id="guide-title" className="prose-fluid-h2 mt-5">Ask a concept question before you begin.</h2>
            <p className="prose-fluid-body mt-4 text-muted-foreground">
              Type any science, math, or curriculum question to get a concise answer. Replies appear only after you ask.
            </p>
            <ul className="mt-6 space-y-3">
              {["No account required", "Instant concept explanations", "Curriculum-aligned guidance"].map((item) => (
                <li key={item} className="prose-fluid-small flex items-center gap-3 font-semibold text-foreground">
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

        {/* Audiences */}
        <section aria-labelledby="audiences-title" className="border-y border-border/70 bg-muted/20">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
            <div className="max-w-2xl">
              <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-primary">Made for real study routines</p>
              <h2 id="audiences-title" className="prose-fluid-h2 mt-2">A useful space for every side of learning.</h2>
            </div>
            <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {AUDIENCES.map(({ title, description, href, icon: Icon }) => (
                <Link key={title} href={href} className="group rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  <Icon className="h-6 w-6 text-primary" aria-hidden="true" />
                  <h3 className="prose-fluid-h4 mt-5">{title}</h3>
                  <p className="prose-fluid-small mt-2 text-muted-foreground">{description}</p>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-primary">Explore <ArrowRight className="h-3.5 w-3.5 transition-transform motion-safe:group-hover:translate-x-0.5" aria-hidden="true" /></span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Create Account Section ABOVE View Plan */}
        <section aria-labelledby="create-account-cta" className="border-b border-border/70 bg-background">
          <div className="mx-auto max-w-4xl px-4 py-14 text-center sm:px-6 lg:px-8">
            <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-primary">Step 1 · Start Studying</p>
            <h2 id="create-account-cta" className="prose-fluid-h2 mt-2">Create your study account</h2>
            <p className="prose-fluid-body mx-auto mt-3 max-w-xl text-muted-foreground">
              Open your personal learning workspace for Class 11 and 12 notes, derivations, virtual labs, and practice tracking.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link href="/signup" className="inline-flex min-h-12 items-center gap-2 rounded-lg bg-primary px-6 text-sm font-bold text-primary-foreground transition hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                Create account <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link href="/login" className="inline-flex min-h-12 items-center gap-2 rounded-lg border border-border bg-card px-6 text-sm font-bold text-foreground transition hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <LogIn className="h-4 w-4" aria-hidden="true" />
                Sign in
              </Link>
            </div>
          </div>
        </section>

        {/* View Plan Section (below Create Account) */}
        <section aria-labelledby="view-plan-cta" className="border-b border-border/70 bg-muted/20">
          <div className="mx-auto max-w-4xl px-4 py-12 text-center sm:px-6 lg:px-8">
            <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-primary">Step 2 · Study Access</p>
            <h2 id="view-plan-cta" className="prose-fluid-h3 mt-2">Compare study access options</h2>
            <p className="prose-fluid-small mx-auto mt-2 max-w-lg text-muted-foreground">
              See what is included across Member, Plus, and Pro study plans for NEB Class 11 &amp; 12.
            </p>
            <div className="mt-5">
              <Link href="/plans" className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-primary bg-background px-6 text-sm font-bold text-primary transition hover:bg-primary hover:text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                View Plan <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>

        {/* Questions & Answers (without writing "FAQ") */}
        <section aria-labelledby="answers-title" className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:py-20">
          <div className="text-center">
            <CircleHelp className="mx-auto h-7 w-7 text-primary" aria-hidden="true" />
            <h2 id="answers-title" className="prose-fluid-h2 mt-4">A few useful answers.</h2>
            <p className="prose-fluid-body mt-3 text-muted-foreground">Need more detail? Visit the <Link href="/help" className="font-bold text-primary hover:underline">Help Center</Link>.</p>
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
      </main>
      <PublicFooter />
    </div>
  );
}
