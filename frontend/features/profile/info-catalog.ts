import type { LucideIcon } from "lucide-react";
import {
  BarChart3,
  BookOpen,
  Bookmark,
  ChartNoAxesCombined,
  Notebook,
  Receipt,
  Calendar,
  Download,
  Gift,
  NotebookPen,
  Award,
  Search,
  Settings,
  Users,
  Wallet,
  PenLine,
  MessagesSquare,
} from "lucide-react";

export const INFO_NAV = [
  { href: "/profile", label: "Overview", exact: true },
  { href: "/profile/study", label: "Study", exact: false },
  { href: "/profile/people", label: "People", exact: false },
  { href: "/profile/details", label: "Details", exact: false },
  { href: "/profile/account", label: "Account", exact: false },
] as const;

export type InfoLink = {
  href: string;
  title: string;
  detail: string;
  icon: LucideIcon;
};

export const LIBRARY_LINKS: InfoLink[] = [
  { href: "/bookmarks", title: "Bookmarks", detail: "Return to a saved page", icon: Bookmark },
  { href: "/my-notes", title: "My notes", detail: "Your notes and annotations", icon: NotebookPen },
  { href: "/journal", title: "Study journal", detail: "Review your study sessions", icon: Notebook },
  { href: "/downloads", title: "Offline study", detail: "Prepare a study pack for this device", icon: Download },
];

export const STUDY_LINKS: InfoLink[] = [
  { href: "/progress", title: "My progress", detail: "Check your progress by subject", icon: ChartNoAxesCombined },
  { href: "/schedule", title: "Schedule", detail: "Plan your study week", icon: Calendar },
  { href: "/revision", title: "Revision", detail: "Review before an exam", icon: BookOpen },
  { href: "/subjects", title: "Curriculum", detail: "Subjects, notes and the syllabus", icon: BookOpen },
  { href: "/streaks", title: "Streaks and badges", detail: "What you have already earned", icon: Award },
  { href: "/analytics", title: "Analytics", detail: "See how your results change over time", icon: BarChart3 },
];

export const PEOPLE_LINKS: InfoLink[] = [
  { href: "/ai/community", title: "Community", detail: "Public study posts", icon: MessagesSquare },
  { href: "/community", title: "Study spaces", detail: "Subject rooms for longer threads", icon: Users },
  { href: "/users", title: "Students", detail: "Find people on the platform", icon: Search },
];

export const ACCOUNT_LINKS: InfoLink[] = [
  { href: "/profile/edit", title: "Edit profile", detail: "Name, bio, photos and links", icon: PenLine },
  { href: "/settings", title: "Settings", detail: "Preferences and app options", icon: Settings },
  { href: "/credits", title: "Wallet", detail: "Sparks and credit balance", icon: Wallet },
  { href: "/billing", title: "Billing", detail: "Review receipts and credit activity", icon: Receipt },
  { href: "/referrals", title: "Referrals", detail: "Share the app", icon: Gift },
];
