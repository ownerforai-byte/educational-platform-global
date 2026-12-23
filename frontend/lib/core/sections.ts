import type { LucideIcon } from "lucide-react";
import {
  Atom,
  Award,
  BookOpen,
  Calculator,
  Crown,
  FileQuestion,
  FileText,
  FlaskConical,
  FunctionSquare,
  Globe,
  GraduationCap,
  Image as ImageIcon,
  LayoutDashboard,
  Library,
  LineChart,
  MessageCircle,
  NotebookPen,
  Download,
  Gift,
  Receipt,
  PenTool,
  Search,
  Settings,
  Users,
  HelpCircle,
  Sigma,
  Sparkles,
  Stethoscope,
  Target,
  TrendingUp,
  Brain,
  Calendar,
  Timer,
  Layers,
} from "lucide-react";
import { hasLevel, type AccessLevel } from "@/lib/core/access-level";
import type { AiSparkUserLike } from "@/lib/ai/ai-spark-tiers";

/**
 * THE SECTION REGISTRY — plan.md §3, the single source of truth for
 * "which content sections exist and which rung opens each one".
 *
 * Consumed by:
 *   - the home sections rail (components/home/home-sections.tsx),
 *   - the public /plans availability matrix,
 *   - any tier gate that must decide "may this viewer reach this section?".
 *
 * Diversity rule (plan.md §4): new kinds of content land as NEW rows here —
 * never as an endless column inside an existing section.
 */

export interface PlatformSection {
  id: string;
  title: string;
  description: string;
  /** Minimum access rung (plan.md §2). Owner reaches everything. */
  minTier: AccessLevel;
  icon: LucideIcon;
  href: string;
}

export const SECTIONS: PlatformSection[] = [
  // ── Guest rung ──
  {
    id: "guest-home-chat",
    title: "Chat with AI",
    description:
      "Free on the guest home: a text box and a send button. Ask real syllabus questions — Verner AI explains concepts, solves examples, and guides you step by step.",
    minTier: "guest",
    icon: MessageCircle,
    href: "/",
  },
  {
    id: "visuals-mindmaps",
    title: "Visuals & Mindmaps",
    description: "HD visuals, concept maps and legend sheets. Opens at Plus.",
    minTier: "plus",
    icon: ImageIcon,
    href: "/mindmap",
  },
  {
    id: "ad-p-table",
    title: "Periodic Table",
    description: "The 118-element periodic table and CEE entrance hub. Opens at Plus.",
    minTier: "plus",
    icon: Atom,
    href: "/ad-p-table",
  },
  {
    id: "labs-3d",
    title: "3D Labs & Videos",
    description: "Interactive labs across physics, chemistry, biology and math. Opens at Plus.",
    minTier: "plus",
    icon: FlaskConical,
    href: "/lab",
  },
  {
    id: "diagram-hub",
    title: "Diagram Hub",
    description: "The drawing studio — every diagram, editable. Opens at Plus.",
    minTier: "plus",
    icon: PenTool,
    href: "/mind-studio",
  },
  {
    id: "ai-quiz",
    title: "AI Quiz",
    description: "Adaptive quizzes. Opens at Plus.",
    minTier: "plus",
    icon: Brain,
    href: "/ai-quiz",
  },
  {
    id: "veer-chat",
    title: "Verner AI Chat",
    description: "Study, Nepali, and Grammar consoles. Opens at Plus.",
    minTier: "plus",
    icon: MessageCircle,
    href: "/chat",
  },
  {
    id: "veer-studio",
    title: "Verner Studio",
    description: "Math, diagrams, deep-dive, search, and the tutor console. Opens at Plus.",
    minTier: "plus",
    icon: Brain,
    href: "/ai",
  },
  {
    id: "community-feed",
    title: "Community",
    description:
      "Open to all: read posts and use Community Chat. Members read bot answers; guests see a sign-in gate on replies.",
    minTier: "guest",
    icon: Users,
    href: "/ai/community",
  },
  {
    id: "veer-math",
    title: "Verner Math Solver",
    description: "Step-by-step calculus, algebra and formula derivations solver.",
    minTier: "plus",
    icon: Sigma,
    href: "/ai/math",
  },
  {
    id: "veer-deep-dive",
    title: "Deep Concept Studio",
    description: "Syllabus breakdowns, conceptual visualizers and exam deep-dives.",
    minTier: "plus",
    icon: Sparkles,
    href: "/ai/deep-dive",
  },

  // ── Member rung ──
  {
    id: "search",
    title: "Search",
    description: "Search the whole library.",
    minTier: "plus",
    icon: Search,
    href: "/search",
  },
  {
    id: "class-11-notes",
    title: "Class 11 Notes",
    description: "Theory notes for all six CDC subjects.",
    minTier: "plus",
    icon: BookOpen,
    href: "/class-11-notes",
  },
  {
    id: "formula-sheets",
    title: "Legends & Key Facts",
    description: "Key facts, common misconceptions and revision notes by topic.",
    minTier: "plus",
    icon: FunctionSquare,
    href: "/legend",
  },
  {
    id: "resources-reference",
    title: "Resources & Reference",
    description: "Extra references and practical notebooks.",
    minTier: "plus",
    icon: Library,
    href: "/resources",
  },
  {
    id: "progress-profile",
    title: "My Space",
    description: "Personal study tools, profile, people and account settings.",
    minTier: "plus",
    icon: TrendingUp,
    href: "/profile",
  },
  {
    id: "formula-sheets-library",
    title: "Formula Sheets",
    description: "Formula sheets. Opens at Plus.",
    minTier: "plus",
    icon: FunctionSquare,
    href: "/formulas",
  },
  {
    id: "practice-basics",
    title: "Practice basics",
    description: "Topic practice sets. Opens at Plus.",
    minTier: "plus",
    icon: Target,
    href: "/quiz",
  },
  {
    id: "notice-board",
    title: "Notice board",
    description: "Standing notices. Opens at Plus.",
    minTier: "plus",
    icon: FileText,
    href: "/notice",
  },

  // ── Plus rung ──
  {
    id: "class-12-notes",
    title: "Class 12 Notes",
    description: "Advanced theory notes and board-exam depth.",
    minTier: "plus",
    icon: GraduationCap,
    href: "/class-12-notes",
  },
  {
    id: "journal",
    title: "Journal",
    description: "Your study journal — private entries, one per day.",
    minTier: "pro",
    icon: NotebookPen,
    href: "/journal",
  },
  {
    id: "worked-numericals",
    title: "Worked Numericals",
    description: "Numerical Physics & Chemistry worked-problem hubs.",
    minTier: "pro",
    icon: Calculator,
    href: "/knowledge/numerical-physics",
  },
  {
    id: "practice-pyq",
    title: "Practice & PYQ",
    description: "Topic practice and past-year question banks — from the past.",
    minTier: "plus",
    icon: FileQuestion,
    href: "/pyqs",
  },
  {
    id: "cee-entrance",
    title: "CEE Medical Entrance",
    description: "CEE-pattern MCQs, traps and high-yield facts.",
    minTier: "pro",
    icon: Stethoscope,
    href: "/ai-quiz",
  },
  {
    id: "board-suite",
    title: "Board Exam Suite",
    description: "Exam countdown, grand tests and CDC syllabi.",
    minTier: "pro",
    icon: Target,
    href: "/exam-countdown",
  },

  // ── Pro rung ──
  {
    id: "derivations-theorems",
    title: "Derivations & Theorems",
    description: "Step-by-step proofs with diagrams.",
    minTier: "pro",
    icon: Sigma,
    href: "/derivations",
  },
  {
    id: "engineering-entrance",
    title: "Engineering (IOE) Entrance",
    description: "Entrance numericals and pattern sets.",
    minTier: "pro",
    icon: Calculator,
    href: "/knowledge/numerical-chemistry",
  },
  {
    id: "loksewa",
    title: "Loksewa",
    description: "Loksewa GK and paper-pattern preparation.",
    minTier: "pro",
    icon: Globe,
    href: "/loksewa",
  },
  {
    id: "graph-bank",
    title: "Graph Bank",
    description: "Science graph bank and plotted explorables.",
    minTier: "pro",
    icon: LineChart,
    href: "/science-graph-bank",
  },
  {
    id: "pdf-library",
    title: "PDF Library",
    description: "Reference documents, each opening in the viewer.",
    minTier: "pro",
    icon: FileText,
    href: "/pdfs",
  },
  {
    id: "knowledge-hubs",
    title: "Knowledge Hubs",
    description: "World Knowledge, General Knowledge, writing & vocabulary.",
    minTier: "pro",
    icon: Globe,
    href: "/knowledge",
  },

  // ── Study desk (goals, today hub, settings, report card) ──
  {
    id: "onboarding",
    title: "Set Your Study Goals",
    description: "Pick subjects, exam date, target and daily study time. Open to everyone.",
    minTier: "guest",
    icon: Target,
    href: "/onboarding",
  },
  {
    id: "dashboard",
    title: "Dashboard",
    description: "Today hub: streak, exam countdown, daily plan and what to open next. Opens at Member.",
    minTier: "member",
    icon: LayoutDashboard,
    href: "/dashboard",
  },
  {
    id: "settings",
    title: "Settings",
    description: "Language, theme, study goals, notifications and accessibility. Opens at Member.",
    minTier: "member",
    icon: Settings,
    href: "/settings",
  },
  {
    id: "report-card",
    title: "Report Card",
    description: "A printable progress snapshot to share. Opens at Plus.",
    minTier: "plus",
    icon: FileText,
    href: "/report-card",
  },
  {
    id: "planner",
    title: "Weekly Planner",
    description: "A week-by-week plan from your goals, exam date and unfinished topics. Opens at Plus.",
    minTier: "plus",
    icon: Calendar,
    href: "/planner",
  },
  {
    id: "srs",
    title: "Spaced Repetition",
    description: "Flashcards from concept notes and past questions on an SM-2 schedule. Opens at Plus.",
    minTier: "plus",
    icon: Layers,
    href: "/srs",
  },
  {
    id: "mock-exams",
    title: "Mock Exams",
    description: "Timed mock papers with an OMR sheet, auto scoring and answer key. Opens at Pro.",
    minTier: "pro",
    icon: Timer,
    href: "/mock-exams",
  },
  {
    id: "analytics",
    title: "Analytics",
    description: "Accuracy by subject and topic, unit progress and weekly trends. Opens at Pro.",
    minTier: "pro",
    icon: LineChart,
    href: "/analytics",
  },
  {
    id: "streaks",
    title: "Streaks and Badges",
    description: "Your study streak, badges and the next milestone. Opens at Member.",
    minTier: "member",
    icon: Award,
    href: "/streaks",
  },

  {
    id: "community",
    title: "Study Spaces",
    description: "Subject study spaces with a link to the Ask board. Opens at Plus.",
    minTier: "plus",
    icon: Users,
    href: "/community",
  },
  {
    id: "ask",
    title: "Ask",
    description: "Private Verner tutor channel. Opens at Plus — members ask in Community instead.",
    minTier: "plus",
    icon: HelpCircle,
    href: "/ask",
  },
  {
    id: "my-notes",
    title: "My Notes",
    description: "Your own notes and annotations, kept apart from the curriculum. Opens at Member.",
    minTier: "member",
    icon: NotebookPen,
    href: "/my-notes",
  },
  {
    id: "downloads",
    title: "Offline Study",
    description: "Save units offline inside the app — notes, past questions, drills and formulas stored on your device. Owner only.",
    minTier: "owner",
    icon: Download,
    href: "/downloads",
  },
  {
    id: "billing",
    title: "Billing",
    description: "Spark balance and transaction history; online payments are coming soon. Opens at Member.",
    minTier: "member",
    icon: Receipt,
    href: "/billing",
  },
  {
    id: "referrals",
    title: "Referrals",
    description: "Invite friends with your referral code and earn 100 sparks each. Opens to every signed-in tier.",
    minTier: "member",
    icon: Gift,
    href: "/referrals",
  },

  // ── Owner rung ──
  {
    id: "owner-console",
    title: "Owner Console & Control",
    description: "Users, tiers, grants, content control and platform settings.",
    minTier: "owner",
    icon: Crown,
    href: "/owner",
  },
];

/** Section ids, for typed lookups. */
export type SectionId = (typeof SECTIONS)[number]["id"];

/** Look one section up by id. */
export function sectionById(id: string): PlatformSection | undefined {
  return SECTIONS.find((s) => s.id === id);
}

/** Whether this viewer's rung opens the section (owner reaches everything). */
export function isSectionUnlocked(
  user: AiSparkUserLike | null | undefined,
  section: PlatformSection,
): boolean {
  return hasLevel(user, section.minTier);
}

/**
 * RUNTIME MINIMUMS (plan.md §8 P4 / §9: "Owner console can grant/adjust every
 * tier and change section minimums"). The registry above holds the CODE
 * defaults; the owner console can move any section's rung at runtime. The
 * override map comes from GET /api/config (settings key
 * `section_min_tier.<id>`) and is applied on top of the defaults here — so the
 * rails, the /plans matrix and every gate always agree with what is enforced.
 */
export type SectionTierOverrides = Partial<Record<string, AccessLevel>>;

/** The registry with owner overrides applied. */
export function applySectionOverrides(
  overrides: SectionTierOverrides | null | undefined,
): PlatformSection[] {
  if (!overrides) return SECTIONS;
  return SECTIONS.map((section) => {
    const minTier = overrides[section.id];
    return minTier ? { ...section, minTier } : section;
  });
}

/**
 * The section a path belongs to (longest href prefix wins — e.g.
 * /knowledge/numerical-physics is the Worked Numericals row, not Knowledge
 * Hubs). Undefined for routes outside the registry (credits, bookmarks, …).
 */
export function sectionForPath(
  pathname: string,
  overrides?: SectionTierOverrides | null,
): PlatformSection | undefined {
  let match: PlatformSection | undefined;
  for (const section of SECTIONS) {
    if (pathname === section.href || pathname.startsWith(`${section.href}/`)) {
      if (!match || section.href.length > match.href.length) match = section;
    }
  }
  const minTier = match && overrides?.[match.id];
  return match && minTier ? { ...match, minTier } : match;
}

/**
 * Sections to SHOW this viewer. Locked sections stay visible (dimmed cards
 * drive upgrades — plan.md §4), except operator-only surfaces which are hidden
 * entirely below the owner rung.
 */
/** The live opening plan for a route, or the nav fallback when no section owns it. */
export function minTierForHref(
  href: string,
  fallback: AccessLevel,
  overrides?: SectionTierOverrides | null,
): AccessLevel {
  const path = href.split("?")[0] || "/";
  return sectionForPath(path, overrides)?.minTier ?? fallback;
}

export function sectionsFor(
  user: AiSparkUserLike | null | undefined,
  overrides?: SectionTierOverrides | null,
): {
  section: PlatformSection;
  unlocked: boolean;
}[] {
  return applySectionOverrides(overrides)
    .filter((s) => s.id !== "owner-console" || isSectionUnlocked(user, s))
    .map((section) => ({ section, unlocked: isSectionUnlocked(user, section) }));
}
