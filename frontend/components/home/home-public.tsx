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
  Sparkles,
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
      "Structured concept notes, step-by-step mathematical & physics derivations, theorem proofs, and solved NEB/IOE/CEE past questions.",
    href: "/how-it-works",
    icon: BookOpen,
    tone: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  },
  {
    title: "Interactive science",
    badge: "SVG & 3D Labs",
    description:
      "Visual schematic diagrams, interactive 3D apparatus simulations, mind-maps, and formula sheets for intuition-first understanding.",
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

const CONCEPT_DIAGRAMS = [
  {
    subject: "Physics",
    title: "Projectile & Vector Decomposition",
    formula: "R = (u² sin 2θ) / g   ·   vₓ = u cos θ",
    accent: "text-sky-600 dark:text-sky-400 border-sky-500/25 bg-sky-500/5",
    svg: (
      <svg viewBox="0 0 320 170" className="h-44 w-full" role="img" aria-label="Projectile motion parabolic trajectory and velocity vector diagram">
        <defs>
          <marker id="arrow-sky" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="currentColor" className="text-sky-500" />
          </marker>
        </defs>
        {/* Grid & Axes */}
        <line x1="28" y1="142" x2="296" y2="142" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1.5" />
        <line x1="28" y1="20" x2="28" y2="142" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1.5" />
        <line x1="160" y1="42" x2="160" y2="142" stroke="currentColor" strokeOpacity="0.2" strokeDasharray="4 4" />
        {/* Parabolic Trajectory */}
        <path
          d="M 28 142 Q 160 -20 286 142"
          fill="none"
          stroke="currentColor"
          className="text-sky-500"
          strokeWidth="2.5"
        />
        {/* Velocity Vector at Launch */}
        <line x1="28" y1="142" x2="96" y2="66" stroke="currentColor" className="text-sky-500" strokeWidth="2" markerEnd="url(#arrow-sky)" />
        <line x1="28" y1="142" x2="96" y2="142" stroke="currentColor" className="text-emerald-500" strokeWidth="1.5" strokeDasharray="3 3" />
        {/* Peak Point */}
        <circle cx="160" cy="61" r="4.5" fill="currentColor" className="text-amber-500" />
        <line x1="160" y1="61" x2="210" y2="61" stroke="currentColor" className="text-amber-500" strokeWidth="1.8" markerEnd="url(#arrow-sky)" />
        {/* Angle Arc */}
        <path d="M 52 142 A 24 24 0 0 0 44 124" fill="none" stroke="currentColor" className="text-sky-400" strokeWidth="1.5" />
        {/* Labels */}
        <text x="58" y="132" fontSize="11" fontWeight="700" fill="currentColor" className="text-foreground">θ</text>
        <text x="72" y="60" fontSize="11" fontWeight="700" fill="currentColor" className="text-sky-500">u</text>
        <text x="166" y="53" fontSize="10" fontWeight="700" fill="currentColor" className="text-amber-500">Hₘₐₓ (vᵧ = 0)</text>
        <text x="240" y="158" fontSize="10" fontWeight="600" fill="currentColor" className="text-muted-foreground">Range R</text>
        <text x="8" y="30" fontSize="10" fontWeight="600" fill="currentColor" className="text-muted-foreground">y</text>
      </svg>
    ),
  },
  {
    subject: "Chemistry",
    title: "Benzene π-Delocalization & sp² Orbitals",
    formula: "C₆H₆ · 6 π e⁻ · Bond order = 1.5 (120°)",
    accent: "text-emerald-600 dark:text-emerald-400 border-emerald-500/25 bg-emerald-500/5",
    svg: (
      <svg viewBox="0 0 320 170" className="h-44 w-full" role="img" aria-label="Benzene aromatic ring and delocalized pi electron cloud SVG diagram">
        {/* Outer Hexagon */}
        <polygon
          points="110,32 162,62 162,118 110,148 58,118 58,62"
          fill="none"
          stroke="currentColor"
          className="text-emerald-500"
          strokeWidth="2.5"
        />
        {/* Delocalized Pi Ring */}
        <circle
          cx="110"
          cy="90"
          r="30"
          fill="none"
          stroke="currentColor"
          className="text-emerald-400"
          strokeWidth="2"
          strokeDasharray="5 4"
        />
        {/* C-H Bonds */}
        <line x1="110" y1="32" x2="110" y2="14" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.5" />
        <line x1="162" y1="62" x2="178" y2="52" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.5" />
        <line x1="162" y1="118" x2="178" y2="128" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.5" />
        <line x1="110" y1="148" x2="110" y2="164" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.5" />
        <line x1="58" y1="118" x2="42" y2="128" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.5" />
        <line x1="58" y1="62" x2="42" y2="52" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.5" />
        {/* Orbital Lobe Diagram on Right */}
        <ellipse cx="246" cy="64" rx="14" ry="26" fill="currentColor" fillOpacity="0.16" stroke="currentColor" className="text-emerald-500" strokeWidth="1.8" />
        <ellipse cx="246" cy="116" rx="14" ry="26" fill="currentColor" fillOpacity="0.06" stroke="currentColor" className="text-teal-400" strokeWidth="1.8" />
        <line x1="214" y1="90" x2="278" y2="90" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.5" />
        <circle cx="246" cy="90" r="3.5" fill="currentColor" className="text-foreground" />
        <text x="196" y="34" fontSize="10" fontWeight="700" fill="currentColor" className="text-emerald-500">Un-hybridized 2p_z</text>
        <text x="206" y="156" fontSize="10" fontWeight="600" fill="currentColor" className="text-muted-foreground">sp² planar · 120°</text>
      </svg>
    ),
  },
  {
    subject: "Mathematics",
    title: "Derivative Tangent & Definite Integral",
    formula: "f'(x₀) = lim_{h→0} [f(x₀+h) − f(x₀)] / h",
    accent: "text-violet-600 dark:text-violet-400 border-violet-500/25 bg-violet-500/5",
    svg: (
      <svg viewBox="0 0 320 170" className="h-44 w-full" role="img" aria-label="Calculus curve with tangent slope and shaded definite integral area">
        {/* Axes */}
        <line x1="26" y1="142" x2="296" y2="142" stroke="currentColor" strokeOpacity="0.3" strokeWidth="1.5" />
        <line x1="42" y1="16" x2="42" y2="154" stroke="currentColor" strokeOpacity="0.3" strokeWidth="1.5" />
        {/* Shaded Integral Area */}
        <path
          d="M 100 142 L 100 105 C 140 82, 180 56, 224 44 L 224 142 Z"
          fill="currentColor"
          fillOpacity="0.14"
          className="text-violet-500"
        />
        {/* Smooth Function Curve */}
        <path
          d="M 48 134 C 95 112, 155 72, 278 32"
          fill="none"
          stroke="currentColor"
          className="text-violet-500"
          strokeWidth="2.5"
        />
        {/* Tangent Line at x0 */}
        <line x1="94" y1="126" x2="242" y2="30" stroke="currentColor" className="text-amber-500" strokeWidth="2" />
        <circle cx="164" cy="80" r="4.5" fill="currentColor" className="text-amber-500" />
        {/* Labels */}
        <text x="96" y="156" fontSize="10" fontWeight="700" fill="currentColor" className="text-muted-foreground">a</text>
        <text x="160" y="156" fontSize="10" fontWeight="700" fill="currentColor" className="text-amber-500">x₀</text>
        <text x="220" y="156" fontSize="10" fontWeight="700" fill="currentColor" className="text-muted-foreground">b</text>
        <text x="148" y="34" fontSize="10" fontWeight="700" fill="currentColor" className="text-amber-500">slope = dy/dx</text>
        <text x="134" y="122" fontSize="11" fontWeight="700" fill="currentColor" className="text-violet-500">∫ₐᵇ f(x) dx</text>
      </svg>
    ),
  },
  {
    subject: "Biology",
    title: "DNA Double Helix & Base Pairing",
    formula: "A = T (2 H-bonds)   ·   G ≡ C (3 H-bonds)",
    accent: "text-rose-600 dark:text-rose-400 border-rose-500/25 bg-rose-500/5",
    svg: (
      <svg viewBox="0 0 320 170" className="h-44 w-full" role="img" aria-label="DNA double helix base pairing schematic SVG diagram">
        {/* Two sugar-phosphate strands */}
        <path
          d="M 30 48 Q 85 116 140 48 T 250 48 T 300 84"
          fill="none"
          stroke="currentColor"
          className="text-rose-500"
          strokeWidth="2.8"
        />
        <path
          d="M 30 116 Q 85 48 140 116 T 250 116 T 300 80"
          fill="none"
          stroke="currentColor"
          className="text-teal-500"
          strokeWidth="2.8"
        />
        {/* Base Pair Rungs */}
        {[58, 85, 112, 168, 195, 222].map((x, idx) => (
          <line
            key={x}
            x1={x}
            y1={idx % 2 === 0 ? 64 : 74}
            x2={x}
            y2={idx % 2 === 0 ? 100 : 90}
            stroke="currentColor"
            strokeOpacity="0.45"
            strokeWidth="2"
            strokeDasharray={idx % 2 === 0 ? undefined : "3 2"}
          />
        ))}
        {/* Annotations */}
        <text x="26" y="34" fontSize="10" fontWeight="700" fill="currentColor" className="text-rose-500">5&apos; → 3&apos; strand</text>
        <text x="26" y="138" fontSize="10" fontWeight="700" fill="currentColor" className="text-teal-500">3&apos; ← 5&apos; strand</text>
        <text x="72" y="156" fontSize="10" fontWeight="600" fill="currentColor" className="text-muted-foreground">A=T (2 H) · G≡C (3 H) · 3.4 nm/turn</text>
      </svg>
    ),
  },
];

const STEPS = [
  {
    number: "01",
    title: "Explore concepts publicly",
    description: "Review the NEB Class 11 & 12 curriculum structure, inspect concept diagrams, and ask Veer’s free guide.",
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

/** Pure, solid top navigation bar — no floating pill or translucent overlay. */
function PublicHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
        <Brand />
        <nav aria-label="Primary public navigation" className="hidden items-center gap-6 lg:flex">
          {PRIMARY_LINKS.map((href) => {
            const label = href === "/plans" ? "View Plan" : (navItemForHref(href)?.label ?? href);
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
        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="hidden items-center gap-1.5 px-3 py-2 text-sm font-semibold text-foreground transition-colors hover:text-primary sm:inline-flex"
          >
            Sign in
          </Link>
          <Link
            href="/signup"
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-bold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            Create account
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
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

/** Hero Knowledge Architecture SVG Blueprint */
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

        {/* SVG Knowledge Architecture Diagram */}
        <div className="mt-4 rounded-xl border border-border/80 bg-muted/20 p-3">
          <svg
            viewBox="0 0 420 210"
            className="w-full"
            role="img"
            aria-label="NEB Class 11 and 12 connected study architecture diagram"
          >
            {/* Connecting edges */}
            <line x1="210" y1="54" x2="72" y2="118" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1.5" />
            <line x1="210" y1="54" x2="164" y2="118" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1.5" />
            <line x1="210" y1="54" x2="256" y2="118" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1.5" />
            <line x1="210" y1="54" x2="348" y2="118" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1.5" />
            <line x1="72" y1="150" x2="210" y2="180" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1.5" strokeDasharray="4 3" />
            <line x1="164" y1="150" x2="210" y2="180" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1.5" strokeDasharray="4 3" />
            <line x1="256" y1="150" x2="210" y2="180" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1.5" strokeDasharray="4 3" />
            <line x1="348" y1="150" x2="210" y2="180" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1.5" strokeDasharray="4 3" />

            {/* Root Node */}
            <rect x="130" y="14" width="160" height="40" rx="8" fill="currentColor" fillOpacity="0.1" stroke="currentColor" className="text-primary" strokeWidth="1.8" />
            <text x="210" y="32" textAnchor="middle" fontSize="11" fontWeight="800" fill="currentColor" className="text-foreground">NEB Core Syllabus</text>
            <text x="210" y="46" textAnchor="middle" fontSize="9" fontWeight="600" fill="currentColor" className="text-muted-foreground">6 Subjects · Unit-Ordered</text>

            {/* 4 Subject Pillars */}
            {[
              { x: 32, label: "Physics", sub: "Waves · Optics", cls: "text-sky-500" },
              { x: 124, label: "Chemistry", sub: "Organic · Mole", cls: "text-emerald-500" },
              { x: 216, label: "Math", sub: "Calculus · Vec", cls: "text-violet-500" },
              { x: 308, label: "Biology", sub: "Cell · Genetics", cls: "text-rose-500" },
            ].map((node) => (
              <g key={node.label}>
                <rect x={node.x} y="114" width="80" height="38" rx="7" fill="currentColor" fillOpacity="0.08" stroke="currentColor" className={node.cls} strokeWidth="1.5" />
                <text x={node.x + 40} y="131" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="currentColor" className="text-foreground">{node.label}</text>
                <text x={node.x + 40} y="144" textAnchor="middle" fontSize="8.5" fontWeight="600" fill="currentColor" className="text-muted-foreground">{node.sub}</text>
              </g>
            ))}

            {/* Bottom Outcome Node */}
            <rect x="95" y="172" width="230" height="30" rx="7" fill="currentColor" fillOpacity="0.1" stroke="currentColor" className="text-emerald-500" strokeWidth="1.5" />
            <text x="210" y="191" textAnchor="middle" fontSize="10" fontWeight="800" fill="currentColor" className="text-foreground">
              Derivations · SVG Labs · PYQs · Mock Exams
            </text>
          </svg>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2 text-center">
          {[
            { k: "6", v: "Subjects" },
            { k: "SVG + 3D", v: "Concept Labs" },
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
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                NEB Class 11 &amp; 12 · Academic Study System
              </p>
              <h1 className="prose-fluid-h1 mt-5 max-w-3xl">
                One calm place to learn, practise, and move forward.
              </h1>
              <p className="prose-fluid-body mt-5 max-w-2xl text-muted-foreground">
                Master Physics, Chemistry, Biology, Mathematics, English, and Nepali with structured concepts, step-by-step derivations, interactive SVG &amp; 3D science diagrams, past exam questions, and Veer study guidance.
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
                Public concept previews and the Veer guide need no account.
              </p>
            </div>
            <div className="motion-safe:animate-fade-in" style={{ animationDelay: "100ms" }}>
              <StudyPreview />
            </div>
          </div>
        </section>

        {/* Visual Concept Diagrams Showcase (SVG) */}
        <section aria-labelledby="concept-diagrams" className="border-b border-border/70 bg-muted/20">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
            <div className="max-w-2xl">
              <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-primary">
                Visual Concept Library
              </p>
              <h2 id="concept-diagrams" className="prose-fluid-h2 mt-2">
                Core concepts illustrated with crisp SVG diagrams.
              </h2>
              <p className="prose-fluid-body mt-3 text-muted-foreground">
                Every complex topic pairs rigorous equations with clean, scalable scientific schematics for rapid recall.
              </p>
            </div>
            <div className="mt-10 grid gap-5 md:grid-cols-2">
              {CONCEPT_DIAGRAMS.map((item) => (
                <article
                  key={item.title}
                  className="flex flex-col justify-between rounded-2xl border border-border bg-card p-5 shadow-sm"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className={`rounded-md border px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider ${item.accent}`}>
                      {item.subject}
                    </span>
                    <code className="text-[11px] font-semibold text-muted-foreground">
                      {item.formula}
                    </code>
                  </div>
                  <h3 className="prose-fluid-h4 mt-3">{item.title}</h3>
                  <div className="mt-4 rounded-xl border border-border/70 bg-background p-3">
                    {item.svg}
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
              Explore the syllabus structure, worked derivations, interactive science visuals, and exam preparation tools.
            </p>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {STUDY_FEATURES.map(({ title, badge, description, href, icon: Icon, tone }) => (
              <Link key={title} href={href} className="group rounded-2xl border border-border bg-card p-6 transition-colors hover:border-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <div className="flex items-center justify-between">
                  <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${tone}`} aria-hidden="true">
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
                <li key={number} className="relative rounded-2xl border border-border bg-card p-6">
                  <div className="flex items-center justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary" aria-hidden="true">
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
              Veer’s public guide gives concise answers on science, math, and curriculum topics. Create an account when you are ready for the full study library.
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
                <Link key={title} href={href} className="group rounded-2xl border border-border bg-card p-5 transition-colors hover:border-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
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

        {/* FAQ */}
        <section aria-labelledby="faq-title" className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:py-20">
          <div className="text-center">
            <CircleHelp className="mx-auto h-7 w-7 text-primary" aria-hidden="true" />
            <h2 id="faq-title" className="prose-fluid-h2 mt-4">A few useful answers.</h2>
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
