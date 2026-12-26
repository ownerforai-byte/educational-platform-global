/**
 * navigation.ts — THE shared registry for sidebar and footer destinations.
 *
 * BEGINNER GUIDE: How this file works
 * ─────────────────────────────────────
 * 1. Every page on the platform is listed here exactly ONCE.
 * 2. The sidebar, mobile drawer, and footer all read FROM THIS FILE.
 *    That means you only need to add/remove/rename a link in one place.
 * 3. Each link has a `minLevel` — the lowest plan tier that can open it:
 *      "guest" = everyone (even signed-out guests)
 *      "member"  = any signed-in account
 *      "plus"    = Plus plan and above
 *      "pro"     = Pro plan and above
 *      "owner"   = owner email only
 * 4. The `icon` is just a visual; it does not affect access.
 * 5. `hideFromSidebar` keeps footer/home/learn destinations out of the long
 *    sidebar and drawer list without removing them from the shared registry.
 *
 * HOW TO ADD A NEW PAGE
 * ─────────────────────
 *   1. Add a `page.tsx` under `frontend/app/(app)/your-page/` (or `frontend/app/your-page/` for public pages).
 *   2. Add one entry to the correct array below (e.g. `curriculumItems`).
 *   3. Set the right `minLevel` (who should see it).
 *   4. Done — the sidebar, drawer and footer pick it up automatically.
 *
 * DO NOT duplicate a route. The navigation test will catch it.
 */

import type { ComponentType } from "react";
import { ACCESS_RANK, hasLevel, type AccessLevel } from "@/lib/core/access-level";
import type { AiSparkUserLike } from "@/lib/ai/ai-spark-tiers";
import {
  Home,
  BookOpen,
  Calendar,
  FlaskConical,
  Layers,
  GraduationCap,
  User,
  UserCheck,
  Bookmark,
  Users,
  Coins,
  Crown,
  ShieldCheck,
  Sparkles,
  Atom,
  Binary,
  Workflow,
  HelpCircle,
  LineChart,
  Compass,
  Globe,
  Sigma,
  Target,
  Calculator,
  Search,
  Lightbulb,
  FileText,
  Box,
  ListTree,
  Bot,
  Languages,
  History,
  Activity,
  NotebookPen,
  Download,
  Gift,
  Receipt,
  Repeat,
  Shapes,
  Grid2x2,
  LayoutDashboard,
  Settings,
  Rocket,
  Timer,
  Award,
  Bell,
  MessageSquare,
  Landmark,
  Stethoscope,
  DraftingCompass,
} from "lucide-react";

// ─── Types ───────────────────────────────────────────────────────────────────
// These describe the shape of each link and each group of links.

/** A single navigation link (one row in the sidebar or footer). */
export type NavIcon = ComponentType<{ className?: string }>;

export type NavItem = {
  href: string;       // The URL path, e.g. "/class-11-notes"
  label: string;      // The text shown in the menu
  icon: NavIcon;      // The small icon shown next to the label
  badge?: string;     // Optional small badge text (e.g. "New")
  badgeClass?: string;
  /** Only show this item to owner email addresses. */
  ownerOnly?: boolean;
  /**
   * The minimum plan tier needed to reach this page.
   * If missing, the section's default is used, then "member".
   */
  minLevel?: AccessLevel;
  /** Keep this destination in the registry/footer, but omit it from the sidebar and drawer. */
  hideFromSidebar?: boolean;
  /** When the viewer is below `minLevel`, hide this row entirely (not a muted chip). */
  hideWhenLocked?: boolean;
};

/** A collapsible group of navigation links (one section in the sidebar). */
export type NavSection = {
  id: string;         // Stable key used to save collapse state (don't change these)
  label: string;      // Section heading shown in the sidebar
  icon: NavIcon;
  ownerOnly?: boolean;
  minLevel?: AccessLevel;
  items: NavItem[];
};

/**
 * Returns the minimum tier for a single item.
 * Order of priority: item's own setting → section default → "member".
 * Used by the sidebar and footer so both agree on who sees what.
 */
export function navMinLevel(
  item: NavItem,
  section?: Pick<NavSection, "minLevel">,
): AccessLevel {
  return item.minLevel ?? section?.minLevel ?? "member";
}

export function isSidebarNavItem(item: NavItem): boolean {
  return !item.hideFromSidebar;
}

/** Sidebar/drawer: omit locked rows that opt into `hideWhenLocked`. */
export function isNavItemVisibleToViewer(
  item: NavItem,
  viewer: AiSparkUserLike | null | undefined,
  section?: Pick<NavSection, "minLevel">,
): boolean {
  const tier = navMinLevel(item, section);
  if (hasLevel(viewer, tier)) return true;
  return !item.hideWhenLocked;
}

// ─── Grouped nav visuals (Settings / Profile-style rows) ─────────────────────
/**
 * Pastel icon-chip accents for the grouped sidebar / drawer rows — a soft
 * coloured chip behind each icon, like the reference Settings & Profile lists.
 * Full literal class strings so Tailwind's scanner generates them.
 */
export const NAV_ACCENTS = [
  "bg-sky-500/10 text-sky-600 dark:text-sky-400",
  "bg-violet-500/10 text-violet-600 dark:text-violet-400",
  "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  "bg-rose-500/10 text-rose-600 dark:text-rose-400",
  "bg-blue-500/10 text-blue-600 dark:text-blue-400",
  "bg-teal-500/10 text-teal-600 dark:text-teal-400",
  "bg-fuchsia-500/10 text-fuchsia-600 dark:text-fuchsia-400",
] as const;

/** Deterministic accent for a row / section chip by index. */
export function navAccent(index: number): string {
  return NAV_ACCENTS[Math.abs(index) % NAV_ACCENTS.length];
}

/** One-line "own features" descriptor shown under each section heading. */
export const NAV_SECTION_FEATURES: Record<string, string> = {
  public: "About, help, legal and info",
  primary: "Your everyday destinations",
  curriculum: "Class notes, syllabus and past papers",
  stem: "Labs, formulas, theorems and graphs",
  tools: "AI chat, quizzes and exam prep",
  extended: "Knowledge hubs, Loksewa and world knowledge",
  account: "Profile, progress, settings and desk",
  owner: "Management console",
};

// ─── Link groups ─────────────────────────────────────────────────────────────
// Each array below is ONE section of the navigation.
// Add new pages to the most appropriate array.

/**
 * Quick Access — the top links every signed-in user sees first.
 * These are the most-used destinations: home, dashboard, planner, etc.
 */
const primaryItems: NavItem[] = [
  { href: "/home",          label: "Home",               icon: Home,          minLevel: "member"  },
  { href: "/dashboard",     label: "Dashboard",          icon: LayoutDashboard, minLevel: "member" },
  { href: "/onboarding",    label: "Set Study Goals",    icon: Rocket,        minLevel: "guest" },
  { href: "/planner",       label: "Weekly Planner",     icon: Calendar,      minLevel: "plus"    },
  { href: "/study-plan",    label: "Study Plan",         icon: Target,        minLevel: "member"  },
  { href: "/srs",           label: "Spaced Repetition",  icon: Layers,        minLevel: "plus"    },
  { href: "/mock-exams",    label: "Mock Exams",         icon: Timer,         minLevel: "pro"     },
  { href: "/analytics",     label: "Analytics",          icon: LineChart,     minLevel: "pro" },
  { href: "/streaks",       label: "Streaks and Badges", icon: Award,         minLevel: "member",  hideFromSidebar: true },
  { href: "/community",     label: "Study Spaces",       icon: Users,         minLevel: "plus"    },
  { href: "/ask",           label: "Ask Verner",           icon: HelpCircle,    minLevel: "plus", hideWhenLocked: true },
  { href: "/my-notes",      label: "My Notes",           icon: NotebookPen,   minLevel: "member",  hideFromSidebar: true },
  { href: "/downloads",     label: "Offline Study",      icon: Download,      minLevel: "owner",   hideFromSidebar: true },
  { href: "/billing",       label: "Billing",            icon: Receipt,       minLevel: "member", hideFromSidebar: true },
  { href: "/referrals",     label: "Referrals",          icon: Gift,          minLevel: "member",  hideFromSidebar: true },
  { href: "/site-index",    label: "Everything Index",   icon: ListTree,      minLevel: "pro"     },
  { href: "/levels",        label: "Curriculum Levels",  icon: Compass,       minLevel: "pro"     },
  { href: "/exams",         label: "Exam Hub",           icon: GraduationCap, minLevel: "guest", hideFromSidebar: true },
  { href: "/revision",      label: "Quick Revision",     icon: Repeat,        minLevel: "plus"    },
  { href: "/leaderboard",   label: "Leaderboard",        icon: Award,         minLevel: "plus"    },
  { href: "/goals",         label: "Study Goals",        icon: Target,        minLevel: "member"  },
  { href: "/schedule",      label: "Study Schedule",     icon: Calendar,      minLevel: "plus",    hideFromSidebar: true },
  { href: "/certificates",  label: "Certificates",       icon: Award,         minLevel: "plus"    },
  { href: "/announcements", label: "Announcements",      icon: Bell,          minLevel: "member"  },
  { href: "/feedback",      label: "Send Feedback",      icon: MessageSquare, minLevel: "member"  },
  { href: "/changelog",     label: "What's New",         icon: Sparkles,      minLevel: "plus"  },
  { href: "/status",        label: "Platform Status",    icon: Activity,      minLevel: "member"  },
];

/**
 * Curriculum & Notes — all class, subject, and syllabus pages.
 * Opens at Plus (class notes cost 1 content spark to unlock).
 */
const curriculumItems: NavItem[] = [
  // Top-level hubs
  { href: "/class-6-notes",   label: "Class 6 Hub",     icon: BookOpen,    minLevel: "plus", hideFromSidebar: true },
  { href: "/class-7-notes",   label: "Class 7 Hub",     icon: BookOpen,    minLevel: "plus", hideFromSidebar: true },
  { href: "/class-8-notes",   label: "Class 8 Hub",     icon: BookOpen,    minLevel: "plus", hideFromSidebar: true },
  { href: "/class-9-notes",   label: "Class 9 Hub",     icon: BookOpen,    minLevel: "plus", hideFromSidebar: true },
  { href: "/class-10-notes",  label: "Class 10 Hub",    icon: BookOpen,    minLevel: "plus", hideFromSidebar: true },
  { href: "/class-11-notes",  label: "Class 11 Hub",    icon: BookOpen,    minLevel: "plus", hideFromSidebar: true },
  { href: "/topics/class-11", label: "Class 11 Topics", icon: ListTree,    minLevel: "plus" },
  { href: "/class-12-notes",  label: "Class 12 Hub",    icon: BookOpen,    minLevel: "plus", hideFromSidebar: true },
  { href: "/subjects",        label: "Subjects",        icon: Layers,      minLevel: "plus", hideFromSidebar: true },
  { href: "/pyqs",            label: "Past Year Questions", icon: History,  minLevel: "plus", hideFromSidebar: true },
  { href: "/syllabus",        label: "Official Syllabus",  icon: GraduationCap, minLevel: "plus", hideFromSidebar: true },
  { href: "/syllabus/additions", label: "Syllabus by Year", icon: Calendar, minLevel: "plus" },
  { href: "/practical",       label: "Practical Manuals",  icon: FlaskConical, minLevel: "plus" },
  { href: "/legend",          label: "Legends & Key Facts",    icon: Lightbulb, minLevel: "plus" },
  { href: "/notes",           label: "Notes Archive",      icon: FileText,  minLevel: "plus" },
  { href: "/journal",         label: "Study Journal",      icon: NotebookPen, minLevel: "pro" },
  { href: "/search",          label: "Search",             icon: Search,    minLevel: "plus" },

  // Class 6 subjects
  { href: "/class-6-notes/nepali-6",           label: "Nepali (Class 6)",            icon: Languages,   minLevel: "plus", hideFromSidebar: true },
  { href: "/class-6-notes/english-6",          label: "English (Class 6)",           icon: Languages,   minLevel: "plus", hideFromSidebar: true },
  { href: "/class-6-notes/mathematics-6",      label: "Mathematics (Class 6)",       icon: Sigma,       minLevel: "plus", hideFromSidebar: true },
  { href: "/class-6-notes/science-6",          label: "Science (Class 6)",           icon: FlaskConical, minLevel: "plus", hideFromSidebar: true },
  { href: "/class-6-notes/social-studies-6",   label: "Social Studies (Class 6)",    icon: Globe,       minLevel: "plus", hideFromSidebar: true },

  // Class 7 subjects
  { href: "/class-7-notes/nepali-7",           label: "Nepali (Class 7)",            icon: Languages,   minLevel: "plus", hideFromSidebar: true },
  { href: "/class-7-notes/english-7",          label: "English (Class 7)",           icon: Languages,   minLevel: "plus", hideFromSidebar: true },
  { href: "/class-7-notes/mathematics-7",      label: "Mathematics (Class 7)",       icon: Sigma,       minLevel: "plus", hideFromSidebar: true },
  { href: "/class-7-notes/science-7",          label: "Science (Class 7)",           icon: FlaskConical, minLevel: "plus", hideFromSidebar: true },
  { href: "/class-7-notes/social-studies-7",   label: "Social Studies (Class 7)",    icon: Globe,       minLevel: "plus", hideFromSidebar: true },

  // Class 8 subjects
  { href: "/class-8-notes/nepali-8",           label: "Nepali (Class 8)",            icon: Languages,   minLevel: "plus", hideFromSidebar: true },
  { href: "/class-8-notes/english-8",          label: "English (Class 8)",           icon: Languages,   minLevel: "plus", hideFromSidebar: true },
  { href: "/class-8-notes/mathematics-8",      label: "Mathematics (Class 8)",       icon: Sigma,       minLevel: "plus", hideFromSidebar: true },
  { href: "/class-8-notes/science-8",          label: "Science (Class 8)",           icon: FlaskConical, minLevel: "plus", hideFromSidebar: true },
  { href: "/class-8-notes/social-studies-8",   label: "Social Studies (Class 8)",    icon: Globe,       minLevel: "plus", hideFromSidebar: true },

  // Class 9 subjects
  { href: "/class-9-notes/nepali-9",           label: "Nepali (Class 9)",            icon: Languages,   minLevel: "plus", hideFromSidebar: true },
  { href: "/class-9-notes/english-9",          label: "English (Class 9)",           icon: Languages,   minLevel: "plus", hideFromSidebar: true },
  { href: "/class-9-notes/mathematics-9",      label: "Mathematics (Class 9)",       icon: Sigma,       minLevel: "plus", hideFromSidebar: true },
  { href: "/class-9-notes/science-9",          label: "Science (Class 9)",           icon: FlaskConical, minLevel: "plus", hideFromSidebar: true },
  { href: "/class-9-notes/social-studies-9",   label: "Social Studies (Class 9)",    icon: Globe,       minLevel: "plus", hideFromSidebar: true },

  // Class 10 subjects
  { href: "/class-10-notes/nepali-10",         label: "Nepali (Class 10)",           icon: Languages,   minLevel: "plus", hideFromSidebar: true },
  { href: "/class-10-notes/english-10",        label: "English (Class 10)",          icon: Languages,   minLevel: "plus", hideFromSidebar: true },
  { href: "/class-10-notes/mathematics-10",    label: "Mathematics (Class 10)",      icon: Sigma,       minLevel: "plus", hideFromSidebar: true },
  { href: "/class-10-notes/science-10",        label: "Science (Class 10)",          icon: FlaskConical, minLevel: "plus", hideFromSidebar: true },
  { href: "/class-10-notes/social-studies-10", label: "Social Studies (Class 10)",   icon: Globe,       minLevel: "plus", hideFromSidebar: true },

  // Class 11 subjects — each has its own hub page and a theory sub-page
  { href: "/class-11-notes/physics",           label: "Physics (Class 11)",          icon: Atom,        minLevel: "plus", hideFromSidebar: true },
  { href: "/class-11-notes/physics/theory",    label: "Physics Theory (11)",         icon: Atom,        minLevel: "plus", hideFromSidebar: true },
  { href: "/class-11-notes/chemistry",         label: "Chemistry (Class 11)",        icon: FlaskConical, minLevel: "plus", hideFromSidebar: true },
  { href: "/class-11-notes/chemistry/theory",  label: "Chemistry Theory (11)",       icon: FlaskConical, minLevel: "plus", hideFromSidebar: true },
  { href: "/class-11-notes/biology",           label: "Biology (Class 11)",          icon: BookOpen,    minLevel: "plus", hideFromSidebar: true },
  { href: "/class-11-notes/biology/theory",    label: "Biology Theory (11)",         icon: BookOpen,    minLevel: "plus", hideFromSidebar: true },
  { href: "/class-11-notes/mathematics",       label: "Mathematics (Class 11)",      icon: Sigma,       minLevel: "plus", hideFromSidebar: true },
  { href: "/class-11-notes/mathematics/theory", label: "Mathematics Theory (11)",    icon: Sigma,       minLevel: "plus", hideFromSidebar: true },
  { href: "/class-11-notes/english",           label: "English (Class 11)",          icon: Languages,   minLevel: "plus", hideFromSidebar: true },
  { href: "/class-11-notes/english/theory",    label: "English Theory (11)",         icon: Languages,   minLevel: "plus", hideFromSidebar: true },
  { href: "/class-11-notes/nepali",            label: "Nepali (Class 11)",           icon: Languages,   minLevel: "plus", hideFromSidebar: true },
  { href: "/class-11-notes/nepali/theory",     label: "Nepali Theory (11)",          icon: Languages,   minLevel: "plus", hideFromSidebar: true },

  // Class 12 subjects — same pattern as Class 11
  { href: "/class-12-notes/physics",           label: "Physics (Class 12)",          icon: Atom,        minLevel: "plus", hideFromSidebar: true },
  { href: "/class-12-notes/physics/theory",    label: "Physics Theory (12)",         icon: Atom,        minLevel: "plus", hideFromSidebar: true },
  { href: "/class-12-notes/chemistry",         label: "Chemistry (Class 12)",        icon: FlaskConical, minLevel: "plus", hideFromSidebar: true },
  { href: "/class-12-notes/chemistry/theory",  label: "Chemistry Theory (12)",       icon: FlaskConical, minLevel: "plus", hideFromSidebar: true },
  { href: "/class-12-notes/biology",           label: "Biology (Class 12)",          icon: BookOpen,    minLevel: "plus", hideFromSidebar: true },
  { href: "/class-12-notes/biology/theory",    label: "Biology Theory (12)",         icon: BookOpen,    minLevel: "plus", hideFromSidebar: true },
  { href: "/class-12-notes/mathematics",       label: "Mathematics (Class 12)",      icon: Sigma,       minLevel: "plus", hideFromSidebar: true },
  { href: "/class-12-notes/mathematics/theory", label: "Mathematics Theory (12)",    icon: Sigma,       minLevel: "plus", hideFromSidebar: true },
  { href: "/class-12-notes/english",           label: "English (Class 12)",          icon: Languages,   minLevel: "plus", hideFromSidebar: true },
  { href: "/class-12-notes/english/theory",    label: "English Theory (12)",        icon: Languages,   minLevel: "plus", hideFromSidebar: true },
  { href: "/class-12-notes/nepali",            label: "Nepali (Class 12)",           icon: Languages,   minLevel: "plus", hideFromSidebar: true },
  { href: "/class-12-notes/nepali/theory",     label: "Nepali Theory (12)",          icon: Languages,   minLevel: "plus", hideFromSidebar: true },
];

/**
 * Labs & Reference — interactive labs, formula sheets, theorems, graphs.
 * Most open at Plus; advanced indexes open at Pro.
 */
const stemAndRigorItems: NavItem[] = [
  { href: "/lab",                  label: "Virtual 3D Labs",      icon: FlaskConical, minLevel: "plus", hideFromSidebar: true },
  { href: "/lab/3d",               label: "3D Video Hub",   icon: Box,          minLevel: "plus"  },
  { href: "/lab/bio-3d-organelles", label: "Cell Organelles 3D",  icon: Sparkles,     minLevel: "plus"  },
  { href: "/lab/theory",           label: "Lab Theory Hub",       icon: BookOpen,     minLevel: "plus"  },
  { href: "/ad-p-table",           label: "Ad P Table",           icon: Atom,         minLevel: "plus"  },
  { href: "/periodic-table",       label: "Periodic Table & CEE", icon: Atom,         minLevel: "pro", hideFromSidebar: true },
  { href: "/formulas",             label: "Formula Sheets",       icon: Sigma,        minLevel: "plus", hideFromSidebar: true },
  { href: "/theorems",             label: "Theorems & Proofs",    icon: Binary,       minLevel: "pro"   },
  { href: "/derivations",          label: "Formula Derivations",  icon: Layers,       minLevel: "pro"   },
  { href: "/graphs",               label: "Science Graph Bank",   icon: LineChart,    minLevel: "pro"   },
  { href: "/mindmap",              label: "Visual Mindmaps",      icon: Workflow,     minLevel: "plus", hideFromSidebar: true },
  { href: "/mind-studio",          label: "Diagram Studio",       icon: Shapes,       minLevel: "owner" },
  { href: "/science-graph-bank",   label: "Graph Bank (Legacy)",  icon: LineChart,    minLevel: "pro"   },
  { href: "/resources/physics-xi", label: "Physics XI Academic",  icon: BookOpen,     minLevel: "pro"   },
  { href: "/resources/mathematics-xi", label: "Mathematics XI Solutions", icon: Sigma, minLevel: "pro" },
];

/**
 * AI & Practice — Verner AI chat, quiz tools, exam prep (Plus+ only for private Verner).
 */
const toolsItems: NavItem[] = [
  { href: "/chat",         label: "Verner Study Assistant",    icon: Sparkles,   minLevel: "plus", hideWhenLocked: true },
  { href: "/chat/nepali",  label: "Nepali Assistant",        icon: Languages,  minLevel: "plus", hideWhenLocked: true },
  { href: "/chat/grammar", label: "Grammar Console",         icon: BookOpen,   minLevel: "plus", hideWhenLocked: true },
  { href: "/ai",           label: "AI Tools",                icon: Bot,        minLevel: "plus", hideFromSidebar: true, hideWhenLocked: true },
  { href: "/practice",     label: "Practice Hub",            icon: Target,     minLevel: "plus", hideFromSidebar: true, hideWhenLocked: true },
  { href: "/ai/community", label: "Community",               icon: Users,      minLevel: "guest" },
  { href: "/cee-entrance",  label: "CEE Portal",           icon: Stethoscope, minLevel: "guest", hideFromSidebar: true },
  { href: "/ioe-entrance",  label: "IOE Portal",           icon: DraftingCompass, minLevel: "guest", hideFromSidebar: true },
  { href: "/ai/math",      label: "Verner Math Solver",        icon: Sigma,      minLevel: "plus", hideWhenLocked: true },
  { href: "/ai/deep-dive", label: "Deep Concept Studio",     icon: Lightbulb,  minLevel: "plus", hideWhenLocked: true },
  { href: "/ai/diagrams",  label: "Diagram Hub",             icon: Shapes,     minLevel: "plus", hideWhenLocked: true },
  { href: "/ai/tutor",     label: "Verner Tutor Console",      icon: Bot,        minLevel: "plus", hideWhenLocked: true },
  { href: "/ai/search",    label: "Verner Curriculum Search",  icon: Search,     minLevel: "plus", hideWhenLocked: true },
  { href: "/ai/workspace", label: "AI Workspace",            icon: Bot,        minLevel: "plus", hideWhenLocked: true },
  { href: "/ai/subjects",  label: "Subject Classrooms",      icon: BookOpen,   minLevel: "plus", hideWhenLocked: true },
  // Owner-only for now (owner 2026-11-18: the four-model comparison desk).
  // `ownerOnly` keeps it out of every non-owner menu; the page and the API
  // enforce the rung themselves.
  { href: "/ai/quad",      label: "Model Quad",              icon: Grid2x2,    minLevel: "owner", ownerOnly: true, hideWhenLocked: true },
  { href: "/ai/history",   label: "AI History",              icon: History,    minLevel: "plus", hideWhenLocked: true },
  { href: "/ai-quiz",      label: "Adaptive Verner Quiz",      icon: HelpCircle, minLevel: "plus", hideFromSidebar: true, hideWhenLocked: true },
  { href: "/ai-quiz/history", label: "Quiz History",         icon: History,    minLevel: "plus", hideWhenLocked: true },
  { href: "/practice/history", label: "Practice History",    icon: History,    minLevel: "plus", hideWhenLocked: true },
  { href: "/practice/mistakes", label: "Mistake Bank",        icon: History,    minLevel: "plus", hideWhenLocked: true },
  { href: "/quiz",         label: "Practice Quiz Bank",      icon: Target,     minLevel: "plus", hideFromSidebar: true, hideWhenLocked: true },
  { href: "/exam-countdown", label: "Exam Countdown",        icon: Target,     minLevel: "pro"   },

  // Exam tracks (Plus and above)
  { href: "/exams/neb",    label: "NEB Board Exam",          icon: GraduationCap, minLevel: "plus" },
];

/**
 * More Resources — knowledge hubs, Loksewa, world knowledge, PDF library.
 * Most open at Pro.
 */
const extendedItems: NavItem[] = [
  { href: "/knowledge",                    label: "Knowledge Hub",          icon: BookOpen,    minLevel: "pro" },
  { href: "/knowledge/pro",               label: "Pro Knowledge Hub",       icon: BookOpen,    minLevel: "pro" },
  { href: "/knowledge/numerical-physics", label: "Numerical Physics",       icon: Sigma,       minLevel: "pro" },
  { href: "/knowledge/numerical-chemistry", label: "Numerical Chemistry",   icon: FlaskConical, minLevel: "pro" },
  { href: "/knowledge/biology-diagrams",  label: "Biology Diagrams",        icon: BookOpen,    minLevel: "pro" },
  { href: "/knowledge/grammar",           label: "English Grammar Hub",     icon: BookOpen,    minLevel: "pro" },
  { href: "/knowledge/writing",           label: "English Writing Hub",     icon: FileText,    minLevel: "pro" },
  { href: "/knowledge/byakaran",          label: "Nepali Byakaran",         icon: Languages,   minLevel: "pro" },
  { href: "/knowledge/analytical-geometry", label: "Analytical Geometry",   icon: Sigma,       minLevel: "pro" },
  { href: "/lessons",                     label: "Lessons Library",         icon: GraduationCap, minLevel: "pro" },
  { href: "/loksewa",                     label: "Loksewa GK",              icon: Users,       minLevel: "pro" },
  { href: "/loksewa/geography-of-nepal",  label: "Geography of Nepal",      icon: Globe,       minLevel: "pro" },
  { href: "/loksewa/history",             label: "Loksewa History",         icon: History,     minLevel: "pro" },
  { href: "/loksewa/environment",         label: "Loksewa Environment",     icon: Globe,       minLevel: "pro" },
  { href: "/world-knowledge",             label: "World Knowledge",         icon: Globe,       minLevel: "pro" },
  { href: "/world-knowledge/general-knowledge", label: "General Knowledge", icon: Globe,       minLevel: "pro" },
  { href: "/world-knowledge/current-affairs",   label: "Current Affairs",   icon: Globe,       minLevel: "pro" },
  { href: "/world-knowledge/global-topics",     label: "Global Topics",     icon: Globe,       minLevel: "pro" },
  { href: "/resources",                   label: "Resource Vault",          icon: Bookmark,    minLevel: "plus" },
  { href: "/pdfs",                        label: "PDF Library",             icon: FileText,    minLevel: "pro" },
];

/**
 * Student Desk — personal account pages (profile, progress, settings, etc.).
 * Only shown when the user is signed in.
 */
const accountItems: NavItem[] = [
  { href: "/profile",       label: "My Space",       icon: User,        minLevel: "member", hideFromSidebar: true },
  { href: "/profile/edit",  label: "Edit Profile",     icon: User,        minLevel: "member", hideFromSidebar: true },
  { href: "/users",         label: "Find Students",    icon: Users,       minLevel: "member", hideFromSidebar: true },
  { href: "/progress",      label: "My Progress",      icon: UserCheck,   minLevel: "member" },
  { href: "/bookmarks",     label: "Saved Bookmarks",  icon: Bookmark,    minLevel: "member" },
  { href: "/report-card",   label: "Report Card",      icon: FileText,    minLevel: "plus"   },
  { href: "/settings",      label: "Settings",         icon: Settings,    minLevel: "member", hideFromSidebar: true },
  { href: "/credits",       label: "Credits",          icon: Coins,       minLevel: "member", hideFromSidebar: true },
  { href: "/notifications", label: "Notifications",    icon: Bell,        minLevel: "member" },
  { href: "/achievements", label: "Achievements",     icon: Award,       minLevel: "member" },
  { href: "/notice",        label: "Notice Board",     icon: FileText,    minLevel: "member", hideFromSidebar: true },
];

/**
 * About & Info — public pages anyone can read (no account needed).
 * These also appear in the footer.
 */
const publicItems: NavItem[] = [
  { href: "/about",        label: "About",          icon: HelpCircle,  minLevel: "guest", hideFromSidebar: true },
  { href: "/what-it-has",  label: "What it has",    icon: Shapes,      minLevel: "guest", hideFromSidebar: true },
  { href: "/features",     label: "Features",       icon: Sparkles,    minLevel: "guest" },
  { href: "/how-it-works", label: "How It Works",   icon: Compass,     minLevel: "guest", hideFromSidebar: true },
  { href: "/blog",         label: "Blog",           icon: FileText,    minLevel: "guest", hideFromSidebar: true },
  { href: "/neb-updates",  label: "NEB Updates",    icon: Bell,        minLevel: "guest", hideFromSidebar: true },
  // Play "Misleading Claims" compliance: the non-affiliation proof lives here
  // and is reachable from this menu, Settings, About and the footer.
  { href: "/official-sources", label: "Official Sources", icon: Landmark,   minLevel: "guest" },
  { href: "/contact",      label: "Contact Us",     icon: MessageSquare, minLevel: "guest", hideFromSidebar: true },
  { href: "/help",         label: "Help Center",    icon: HelpCircle,  minLevel: "guest", hideFromSidebar: true },
  { href: "/sitemap-page", label: "Site Map",       icon: ListTree,    minLevel: "guest" },
  { href: "/legal/privacy", label: "Privacy Policy", icon: ShieldCheck, minLevel: "guest", hideFromSidebar: true },
  { href: "/legal/terms", label: "Terms of Service", icon: FileText, minLevel: "guest", hideFromSidebar: true },
  { href: "/legal/cookies", label: "Cookie Policy", icon: Globe, minLevel: "guest", hideFromSidebar: true },
  { href: "/legal/purchases", label: "Purchases & Refunds", icon: Receipt, minLevel: "guest", hideFromSidebar: true },
  { href: "/legal/data-safety", label: "Data Safety", icon: ShieldCheck, minLevel: "guest", hideFromSidebar: true },
  { href: "/legal/content-rating", label: "Content Rating", icon: HelpCircle, minLevel: "guest", hideFromSidebar: true },
  { href: "/legal/attribution", label: "Attribution", icon: FileText, minLevel: "guest", hideFromSidebar: true },
  { href: "/legal/takedown", label: "Takedown Requests", icon: ShieldCheck, minLevel: "guest", hideFromSidebar: true },
  { href: "/school",       label: "For Schools",    icon: GraduationCap, minLevel: "guest" },
  { href: "/teachers",     label: "For Teachers",   icon: Users,       minLevel: "guest" },
  { href: "/parents",      label: "For Parents",    icon: Users,       minLevel: "guest" },
  { href: "/plans",        label: "Plans & Pricing", icon: Coins,      minLevel: "guest", hideFromSidebar: true },
];

/**
 * Owner — management surfaces only visible to owner email addresses.
 * Hidden completely for all other users.
 */
const ownerItems: NavItem[] = [
  { href: "/owner",         label: "Owner Console",   icon: Crown        },
  { href: "/owner/users",   label: "User Management", icon: Users        },
  { href: "/controller",    label: "Controller",      icon: ShieldCheck  },
];

// ─── The master list ──────────────────────────────────────────────────────────
/**
 * NAV_SECTIONS — the complete navigation, in the order the sidebar renders it.
 *
 * This is the ONE place to add, remove or reorder nav sections.
 * The sidebar, mobile drawer, and footer ALL read from this.
 *
 * Section IDs must be stable — the sidebar saves collapse state by id.
 * Don't rename them unless you also clear localStorage keys.
 */
export const NAV_SECTIONS: NavSection[] = [
  // id "public" — About & Info pages (always visible, no login needed)
  { id: "public",     label: "About & Info",       icon: Globe,      minLevel: "guest", items: publicItems     },

  // id "primary" — Quick Access (shown as a flat list at the top of the sidebar)
  { id: "primary",    label: "Quick Access",        icon: Compass,    minLevel: "member",  items: primaryItems    },

  // id "curriculum" — Class notes, syllabus, past papers
  { id: "curriculum", label: "Curriculum & Notes",  icon: BookOpen,   minLevel: "member",  items: curriculumItems },

  // id "stem" — Labs, formulas, theorems, graphs
  { id: "stem",       label: "Labs & Reference",    icon: FlaskConical, minLevel: "guest", items: stemAndRigorItems },

  // id "tools" — AI chat, quizzes, exam prep
  { id: "tools",      label: "AI & Practice",       icon: Sparkles,   minLevel: "guest", items: toolsItems      },

  // id "extended" — Knowledge hubs, Loksewa, world knowledge
  { id: "extended",   label: "More Resources",      icon: Globe,      minLevel: "member",  items: extendedItems   },

  // id "account" — Personal account pages (only shown when signed in)
  { id: "account",    label: "Student Desk",        icon: UserCheck,  minLevel: "member",  items: accountItems    },

  // id "owner" — Owner management console (only shown to owner emails)
  { id: "owner",      label: "Owner",               icon: Crown,      ownerOnly: true,     items: ownerItems      },
];

/** Flat array of every URL in the nav, in sidebar render order. Used by tests. */
export const NAV_HREFS: string[] = NAV_SECTIONS.flatMap((section) =>
  section.items.map((item) => item.href),
);

// ─── Quick links ──────────────────────────────────────────────────────────────
/**
 * QUICK_LINKS — the compact fast-path strip shown on mobile and tier home pages.
 *
 * These are the 8 most-used destinations. They appear as pill buttons.
 * Each one respects the tier ladder: links below the viewer's rung are muted.
 */
export const QUICK_LINKS = [
  { href: "/home",           label: "Home"     },
  { href: "/class-11-notes", label: "Class 11" },
  { href: "/class-12-notes", label: "Class 12" },
  { href: "/subjects",       label: "Subjects" },
  { href: "/lab",            label: "Labs"     },
  { href: "/quiz",           label: "Quiz"     },
  { href: "/chat",           label: "AI"       },
  { href: "/ai/math",        label: "Math"     },
] as const;

/**
 * APP_TABS — the app frame: the five thumb destinations on a phone (bottom
 * tab bar) and the same five icons in the tablet rail.
 *
 * Hrefs must already exist in NAV_SECTIONS (the navigation test enforces it),
 * so mobile, tablet and desktop can never disagree about where a tab lands.
 * The rung of each tab is read from the registry via quickLinkMinTier.
 */
export const APP_TABS = [
  { href: "/home",     label: "Home",     short: "Home",     icon: Home },
  { href: "/subjects", label: "Learn",    short: "Learn",    icon: BookOpen },
  { href: "/ai",      label: "AI Tools",  short: "AI Tools", icon: Bot     },
  { href: "/ai/community", label: "Community", short: "Community", icon: Users },
  { href: "/profile",  label: "My Space",       short: "My Space",       icon: User   },
] as const;

/**
 * Returns the minimum plan tier needed for a quick link.
 * Looks up the href in NAV_SECTIONS so quick links and the sidebar
 * always agree on who can reach a destination.
 */
export function quickLinkMinTier(href: string): AccessLevel {
  for (const section of NAV_SECTIONS) {
    const item = section.items.find((i) => i.href === href);
    if (item) return navMinLevel(item, section);
  }
  return "member";
}

/** Returns true when a viewer at `level` can open the given quick link. */
export function quickLinkUnlocked(level: AccessLevel, href: string): boolean {
  return ACCESS_RANK[level] >= ACCESS_RANK[quickLinkMinTier(href)];
}

export function navItemForHref(href: string): NavItem | undefined {
  for (const section of NAV_SECTIONS) {
    const found = section.items.find((item) => item.href === href);
    if (found) return found;
  }
  return undefined;
}

/** Quick-link strip: hide (not mute) Plus-only Verner doors for Members. */
export function quickLinkShownForTier(tier: AccessLevel, href: string): boolean {
  if (quickLinkUnlocked(tier, href)) return true;
  return !navItemForHref(href)?.hideWhenLocked;
}
