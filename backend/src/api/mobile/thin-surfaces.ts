import { requireAuth, requireAccessTier } from "../../middleware/auth.js";
import { Router, type Request, type Response } from "express";

/**
 * Wave 2 thin surface endpoints — announcements, changelog, notice,
 * exam-countdown, feedback categories, platform status, referrals info,
 * site-index sections, and curriculum levels.
 *
 * All are static-data or one-query endpoints with no backend state.
 * Shape: { ok: true, data: ... } matching the mobile-v1 envelope.
 */
const router = Router();

// ── Announcements ───────────────────────────────────────────────────────────
const ANNOUNCEMENTS = [
  {
    date: "Nov 2026",
    tag: "Feature",
    title: "AI answer citations now live",
    body: "Verner AI chat answers for academic questions now cite the source note or past-year question they were grounded in.",
  },
  {
    date: "Nov 2026",
    tag: "Content",
    title: "Class 12 Physics Unit 5 notes expanded",
    body: "AC circuits topic now includes the full derivation set and three new PYQs with worked solutions.",
  },
  {
    date: "Oct 2026",
    tag: "Feature",
    title: "Spaced repetition sync",
    body: "SRS deck progress now syncs across devices for signed-in Plus and Pro members.",
  },
  {
    date: "Oct 2026",
    tag: "Content",
    title: "Chemistry model question bank updated",
    body: "Concept drills for Class 11 Chemistry Units 1–3 now available in the quiz bank.",
  },
];

router.get("/announcements", (_req: Request, res: Response) => {
  res.setHeader("Cache-Control", "public, max-age=300");
  res.json({ ok: true, data: { items: ANNOUNCEMENTS } });
});

// ── Changelog ───────────────────────────────────────────────────────────────
const CHANGES = [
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
      "Chapter Post tab: every chapter gets a fresh Verner-written 75-mark NEB-style model set every day at 2 a.m. (Nepal time) — MCQs, short answers and long answers with a full solved answer key and labelled diagrams (at least five per set; Biology written answers carry at least two) on one printable A4 paper. Each set stays inside that chapter's topics and avoids repeating earlier questions. Owner accounts only; sets are saved privately and never published.",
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
      "Biology 3D lab – cell organelles interactive model.",
    ],
  },
  {
    version: "2.1.0",
    date: "Sep 2026",
    type: "feature",
    entries: [
      "Weekly planner generates a study schedule from your goals and exam date.",
      "Community study spaces: one per class + subject, with discussion threads.",
    ],
  },
  {
    version: "2.0.0",
    date: "Sep 2026",
    type: "feature",
    entries: [
      "Tiered access launched (Free, Plus, Pro). AI tools require Plus or higher.",
      "Full native Android app released (Compose, offline-first).",
      "Community feed launched with class-aware study spaces.",
    ],
  },
];

router.get("/changelog", requireAuth, requireAccessTier("plus"), (_req: Request, res: Response) => {
  res.setHeader("Cache-Control", "private, no-store");
  res.json({ ok: true, data: { items: CHANGES } });
});

// ── Notice ──────────────────────────────────────────────────────────────────
const NOTICES = [
  {
    title: "NEB Class 12 exam dates confirmed",
    body: "The official NEB examination schedule for Class 12 Science has been published. Physics on Jestha 10, Chemistry on Jestha 12, Biology on Jestha 14.",
    date: "Oct 2026",
    source: "NEB Official Gazette",
    sourceUrl: "https://www.neb.gov.np",
  },
  {
    title: "CEE Medical entrance moved to Shrawan 1",
    body: "The Common Entrance Examination for MBBS/BDS admission has been rescheduled from Ashadh 25 to Shrawan 1 by the Medical Education Commission.",
    date: "Oct 2026",
    source: "MEC Directive",
    sourceUrl: "https://mec.gov.np",
  },
];

router.get("/notice", (_req: Request, res: Response) => {
  res.setHeader("Cache-Control", "public, max-age=300");
  res.json({ ok: true, data: { items: NOTICES } });
});

// ── Exam Countdown ──────────────────────────────────────────────────────────
const EXAM_CALENDAR: Record<string, { name: string; ad: string; bs: string }> = {
  physics:     { name: "Physics",     ad: "2027-05-25", bs: "2084-02-11" },
  chemistry:   { name: "Chemistry",   ad: "2027-05-27", bs: "2084-02-13" },
  biology:     { name: "Biology",     ad: "2027-05-29", bs: "2084-02-15" },
  mathematics: { name: "Mathematics", ad: "2027-05-31", bs: "2084-02-17" },
  english:     { name: "English",     ad: "2027-06-02", bs: "2084-02-19" },
  nepali:      { name: "Nepali",      ad: "2027-06-04", bs: "2084-02-21" },
};

router.get("/exam-countdown", (_req: Request, res: Response) => {
  const now = Date.now();
  const subjects = Object.entries(EXAM_CALENDAR).map(([slug, s]) => {
    const examMs = new Date(s.ad).getTime();
    const daysLeft = Math.max(0, Math.ceil((examMs - now) / 86400000));
    return { slug, name: s.name, examDateAd: s.ad, examDateBs: s.bs, daysLeft };
  });
  res.setHeader("Cache-Control", "public, max-age=3600");
  res.json({ ok: true, data: { subjects } });
});

// ── Feedback categories ─────────────────────────────────────────────────────
const FEEDBACK_CATEGORIES = [
  { icon: "📋", title: "Content correction", description: "Report a wrong answer, typo, outdated fact, or a broken note link." },
  { icon: "💡", title: "Suggest a topic", description: "Request a new note, PYQ, lab, or visual. Tell us the subject and unit." },
  { icon: "🐛", title: "Report a bug", description: "Something broken or not loading? Include your device and steps to reproduce." },
  { icon: "⭐", title: "Feature request", description: "Suggest a new feature or improvement." },
];

router.get("/feedback", (_req: Request, res: Response) => {
  res.setHeader("Cache-Control", "public, max-age=3600");
  res.json({ ok: true, data: { categories: FEEDBACK_CATEGORIES, contactUrl: "https://harindrasah.com.np/contact" } });
});

// ── Platform Status ─────────────────────────────────────────────────────────
router.get("/status", (_req: Request, res: Response) => {
  res.setHeader("Cache-Control", "no-store");
  res.json({
    ok: true,
    data: {
      status: "ok",
      timestamp: new Date().toISOString(),
      commit: process.env.COMMIT_SHA ?? process.env.K_REVISION ?? null,
      services: { api: "operational", ai: "operational", content: "operational" },
    },
  });
});

// ── Referrals ──────────────────────────────────────────────────────────────
// Moved to ./referrals.ts: the previous hardcoded "coming soon" payload is
// replaced by the account's real code, invite link and credited referrals.
// Mounted in ./index.ts as /api/mobile/referrals.

// ── Site Index ──────────────────────────────────────────────────────────────
router.get("/site-index", (_req: Request, res: Response) => {
  res.setHeader("Cache-Control", "public, max-age=3600");
  res.json({
    ok: true,
    data: {
      sections: [
        { name: "Study", items: [
          { title: "Syllabus", href: "/syllabus" }, { title: "Notes", href: "/notes" },
          { title: "PYQs", href: "/pyqs" }, { title: "Formulas", href: "/formulas" },
          { title: "Derivations", href: "/derivations" }, { title: "Theorems", href: "/theorems" },
          { title: "Practical", href: "/practical" },
        ]},
        { name: "Practice & AI", items: [
          { title: "Practice", href: "/practice" }, { title: "AI Tutor", href: "/ask" },
          { title: "Mock Exams", href: "/mock-exams" }, { title: "Quiz Bank", href: "/quiz" },
        ]},
        { name: "Knowledge", items: [
          { title: "Loksewa GK", href: "/loksewa" }, { title: "World Knowledge", href: "/world-knowledge" },
          { title: "Labs", href: "/lab" }, { title: "Periodic Table", href: "/periodic-table" },
        ]},
        { name: "Account", items: [
          { title: "Dashboard", href: "/dashboard" }, { title: "Profile", href: "/profile" },
          { title: "Settings", href: "/settings" }, { title: "Referrals", href: "/referrals" },
          { title: "Billing", href: "/billing" },
        ]},
      ],
    },
  });
});

// ── Curriculum Levels ───────────────────────────────────────────────────────
router.get("/levels", (_req: Request, res: Response) => {
  res.setHeader("Cache-Control", "public, max-age=3600");
  res.json({
    ok: true,
    data: {
      levels: [
        { slug: "class-11-notes", name: "Class 11", description: "NEB Class 11 Science curriculum.", subjectCount: 6 },
        { slug: "class-12-notes", name: "Class 12", description: "NEB Class 12 Science curriculum.", subjectCount: 6 },
        { slug: "entrance-cee", name: "CEE Medical", description: "Common Entrance Exam for MBBS/BDS.", subjectCount: 4 },
        { slug: "entrance-ioe", name: "IOE Engineering", description: "Institute of Engineering entrance.", subjectCount: 4 },
        { slug: "loksewa", name: "Loksewa", description: "Public service commission exam prep.", subjectCount: 3 },
      ],
    },
  });
});

export default router;
