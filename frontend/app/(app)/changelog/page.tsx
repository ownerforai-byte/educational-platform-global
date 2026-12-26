import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { SparkGate } from "@/features/credits/spark-gate";

export const metadata: Metadata = {
  title: "Changelog",
  description: "What's new — feature updates in reverse chronological order.",
};

type Change = {
  version: string;
  date: string;
  type: "feature" | "content" | "fix" | "security";
  entries: string[];
};

const CHANGES: Change[] = [
  {
    version: "2.12.2",
    date: "Dec 26, 2026",
    type: "content",
    entries: [
      "New Class 11 Topic Hub lists every topic of all six subjects in NEB priority order, with an option to view official syllabus order.",
      "Each Class 11 topic now opens a complete NEB study sheet with a 1-mark answer blueprint, key facts, exam shortcuts, time-saving notes and practice questions with answers.",
      "Existing Class 11 notes and legends are merged into one consistent format so nothing is left blank.",
    ],
  },
  {
    version: "2.12.1",
    date: "Dec 21, 2026",
    type: "fix",
    entries: [
      "Android uses larger controls and clearer labels in the header and bottom navigation.",
      "Back now closes searches, chats and ticket details before leaving their section.",
      "Settings search filters more sections, Reduce motion persists, and Rate this app opens Google Play.",
    ],
  },
  {
    version: "2.12.0",
    date: "Dec 21, 2026",
    type: "feature",
    entries: [
      "On Android, exchange friend codes and accept requests in Community.",
      "Send private study messages and revision challenges to friends.",
      "Open Help & Support to submit tickets and follow replies in the app.",
    ],
  },
  {
    version: "2.11.0",
    date: "Dec 20, 2026",
    type: "feature",
    entries: [
      "Find practice, revision and exams together in Learn.",
      "Open My Space for personal study tools, people and account settings.",
      "Legends & Key Facts and Formula Sheets now have distinct names.",
    ],
  },
  {
    version: "2.10.0",
    date: "Dec 2026",
    type: "content",
    entries: [
      "Class 11 and Class 12 Physics now carry complete chapter-wise study material for every unit: theory notes, quick-revision guides, formula sheets, problem sets, step-by-step worked examples and graph cards.",
      "Each Physics unit page now shows its revision guide, formula sheet, problem sets, worked examples and graphs beside the chapter, and the Theory tab lists chapters in textbook order.",
    ],
  },
  {
    version: "2.9.0",
    date: "Dec 2026",
    type: "feature",
    entries: [
      "Referrals are now open to every signed-in tier — refer a friend to get 100 sparks each, usable directly on Verner AI tools and tier study content.",
    ],
  },
  {
    version: "2.8.0",
    date: "Dec 2026",
    type: "feature",
    entries: [
      "Native app: the bottom tabs now simply work — Learn opens in syllabus order with offline packs from any unit, every AI Tools entry opens natively, Home links land on real screens, Info shows your real streak and mastery, and the tab bar stays one tap away everywhere (except sign-in).",
    ],
  },
  {
    version: "2.7.0",
    date: "Dec 2026",
    type: "feature",
    entries: [
      "Native app: a guided first look before you sign in — three quick pages introducing the study library, Verner AI help and studying together, shown once on a new device.",
    ],
  },
  {
    version: "2.6.0",
    date: "Dec 2026",
    type: "feature",
    entries: [
      "Chapter Post tab: every chapter gets a fresh Veer-written 75-mark NEB-style model set every day at 2 a.m. (Nepal time) — MCQs, short answers and long answers with a full solved answer key and labelled diagrams (at least five per set; Biology written answers carry at least two) on one printable A4 paper. Each set stays inside that chapter's topics and avoids repeating earlier questions. Owner accounts only; sets are saved privately and never published.",
    ],
  },
  {
    version: "2.5.0",
    date: "Dec 2026",
    type: "feature",
    entries: [
      "Native app: classes 6–10 notes now open in the Android app with their subjects, units and topic outlines.",
      "Native app: six continuously scrolling subject rails on Home, with pause/play and swipe-to-browse.",
      "Native app: a refreshed look with the website's motion, hover and background effects.",
      "Native app: a smarter welcome flow after sign-in, with tier-aware tips and a one-time upgrade nudge.",
      "Native app: bookmarks, the PDF library, the mind-map hub and the deep-dive AI tool gained real filters, paging and document attachments.",
      "Community study spaces with threads, replies and membership are being brought to the native app.",
    ],
  },
  {
    version: "2.4.1",
    date: "Dec 2026",
    type: "fix",
    entries: [
      "Classes 6–10 subject and topic pages now open correctly on the website.",
      "Password reset: the link is sent only to registered accounts; other addresses say there is no account with that email.",
      "Profile page layout on phones: badges, stats and action buttons no longer overlap.",
      "The AI spark meter is hidden from screens; your daily allowance still applies.",
    ],
  },
  {
    version: "2.4.0",
    date: "Nov 2026",
    type: "feature",
    entries: [
      "AI answer citations: Verner AI chat now cites the source note or PYQ behind each academic answer.",
      "Repo hygiene: untracked large build binaries and dead routes removed from the repository.",
    ],
  },
  {
    version: "2.3.0",
    date: "Oct 2026",
    type: "feature",
    entries: [
      "Spaced repetition sync across devices for Plus and Pro members.",
      "Performance cache layer for GET API routes with stale-while-revalidate.",
      "HSTS security headers added to the frontend origin.",
    ],
  },
  {
    version: "2.2.0",
    date: "Oct 2026",
    type: "content",
    entries: [
      "Class 12 Physics AC circuits derivations and PYQs expanded.",
      "Chemistry concept drills for Units 1–3 added to the quiz bank.",
      "Biology 3D lab — cell organelles interactive model.",
    ],
  },
  {
    version: "2.1.0",
    date: "Sep 2026",
    type: "feature",
    entries: [
      "Weekly planner generates a study schedule from your goals and exam date.",
      "Community study spaces: one per class + subject, with discussion threads.",
      "Dead-end ratchet: a CI gate that prevents any new stub page from merging.",
    ],
  },
  {
    version: "2.0.0",
    date: "Sep 2026",
    type: "feature",
    entries: [
      "Tier system migrated: Member, Plus, Pro, Owner replace the old free/premium split.",
      "Section availability is now consistent across the platform.",
      "AI spark quota: daily message limits per tier, with a credits wallet for overage.",
    ],
  },
];

const TYPE_STYLES: Record<Change["type"], string> = {
  feature: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  content: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
  fix: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  security: "bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400",
};

export default function ChangelogPage() {
  return (
    <SparkGate
      minLevel="plus"
      membershipOnly
      title="Changelog"
      description="Every platform update, new feature and content addition, in reverse chronological order. Available to Plus members and above."
    >
    <div className="mx-auto max-w-3xl space-y-8 py-10 px-4">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Changelog</h1>
        <p className="mt-2 text-muted-foreground">
          Every platform update, new feature and content addition in reverse
          chronological order.
        </p>
      </div>

      <div className="space-y-6">
        {CHANGES.map((c) => (
          <section
            key={c.version}
            className="rounded-2xl border border-border bg-card p-5 shadow-sm"
          >
            <div className="flex items-center gap-3">
              <span className="font-mono text-sm font-semibold text-foreground">
                v{c.version}
              </span>
              <span className="text-sm text-muted-foreground">{c.date}</span>
              <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${TYPE_STYLES[c.type]}`}>
                {c.type}
              </span>
            </div>
            <ul className="mt-3 space-y-2">
              {c.entries.map((e, i) => (
                <li key={i} className="flex gap-2 text-sm text-foreground">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary/50" />
                  {e}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <Link
        href="/home"
        className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Home
      </Link>
    </div>
    </SparkGate>
  );
}
