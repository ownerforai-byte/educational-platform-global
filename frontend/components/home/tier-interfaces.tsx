"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import {
  ArrowRight,
  BookOpen,
  Calculator,
  CalendarCheck,
  Check,
  Crown,
  FileQuestion,
  Flame,
  FlaskConical,
  GraduationCap,
  MessageCircle,
  NotebookPen,
  PlayCircle,
  Rocket,
  Search,
  Settings,
  Sigma,
  Sparkles,
  Target,
  TrendingUp,
  Trophy,
  User,
} from "lucide-react";
import {
  ACCESS_LABELS,
  ACCESS_RANK,
  TIER_SPARKS,
  type AccessLevel,
} from "@/lib/core/access-level";
import { applySectionOverrides } from "@/lib/sections";
import { useSectionTierOverrides } from "@/lib/hooks/use-section-tiers";
import {
  QUICK_LINKS,
  quickLinkMinTier,
  quickLinkShownForTier,
  quickLinkUnlocked,
} from "@/lib/core/navigation";
import { useSession } from "@/features/auth/hooks/use-session";
import { HomeSyllabusProgressBar } from "@/components/home/home-syllabus-progress";
import { useJourney } from "@/components/study/use-journey";
import { useStudyGoals } from "@/components/study/use-study-goals";
import { entryStatus, topicHref } from "@/lib/progress/catalog";
import { daysUntilExam } from "@/lib/study-goals";
import { useClientClock } from "@/lib/hooks/use-client-clock";
import { useStreakCount } from "@/lib/hooks/use-streak";

/**
 * THE TIER INTERFACES — hardcoded (owner direction 2026-10-23:
 * "it must instantly know the access level of user and shows that exact
 * interface for him … create those pages for all tiers and hardcode them").
 *
 * One interface per rung, in this file, mapped deterministically in
 * TIER_INTERFACE. No config, no drift: the viewer's rung picks the component.
 * Sections inside each interface are the registry rows at or below the rung.
 *
 * 2026-11-09 desk redesign: each rung is now a personal desk, not a static
 * landing — the hero greets the student by name and the pulse row under it is
 * their own streak, journey and exam countdown. The hardcoded tier split is
 * untouched: same hero copy, spotlights and gating per rung.
 */

// ── Shared shell ────────────────────────────────────────────────────────────

const TIER_ACCENT: Record<AccessLevel, string> = {
  guest: "from-slate-500/10",
  member: "from-emerald-500/10",
  plus: "from-sky-500/10",
  pro: "from-violet-500/10",
  owner: "from-amber-500/10",
};

const TIER_ICON: Record<AccessLevel, LucideIcon> = {
  guest: User,
  member: GraduationCap,
  plus: Sparkles,
  pro: Rocket,
  owner: Crown,
};

const NEXT_RUNG: Partial<Record<AccessLevel, AccessLevel>> = {
  guest: "member",
  member: "plus",
  plus: "pro",
  pro: "owner",
};

interface Spotlight {
  title: string;
  desc: string;
  href: string;
  icon: LucideIcon;
}

/** "Good evening" — the desk knows what time the student sits down. */
function greetingFor(date: Date): string {
  const hour = date.getHours();
  if (hour < 5) return "Burning the midnight oil";
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function TierHero({
  tier,
  headline,
  blurb,
}: {
  tier: AccessLevel;
  headline: string;
  blurb: string;
}) {
  const Icon = TIER_ICON[tier];
  const { user } = useSession();
  const now = useClientClock();
  const streak = useStreakCount();

  const name = user?.fullName || user?.email?.split("@")[0] || "there";
  const dateLabel = now
    ? now.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })
    : "";

  return (
    <section
      className={`relative overflow-hidden rounded-3xl border-2 border-border/80 bg-gradient-to-br ${TIER_ACCENT[tier]} via-card to-card p-6 sm:p-8`}
    >
      {/* Cover accents — the desk gets the same depth as the profile hero. */}
      <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-primary/5" />
      <div className="pointer-events-none absolute -bottom-14 right-24 h-36 w-36 rounded-full bg-primary/5" />

      <div className="relative flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-2xl space-y-2">
          <div className="flex items-center gap-2">
            <div className="rounded-2xl bg-primary/10 p-2">
              <Icon className="h-5 w-5 text-primary" />
            </div>
            <span className="rounded-full bg-primary/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-primary">
              {ACCESS_LABELS[tier]} interface
            </span>
            {streak > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full border border-orange-500/30 bg-orange-500/10 px-2.5 py-1 text-[10px] font-bold text-orange-600 dark:text-orange-400">
                <Flame className="h-3 w-3" aria-hidden="true" />
                {streak}-day streak
              </span>
            )}
          </div>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {now ? dateLabel : "\u00A0"}
          </p>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            {now ? `${greetingFor(now)}, ${name}.` : headline}
          </h1>
          <p className="text-sm font-semibold text-foreground">{headline}</p>
          <p className="text-sm leading-relaxed text-muted-foreground">{blurb}</p>
        </div>
        <div className="rounded-2xl border-2 border-border/80 bg-background/70 px-4 py-3 text-center">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
            Veer sparks
          </p>
          <p className="mt-1 text-lg font-extrabold text-primary">{TIER_SPARKS[tier]}</p>
          <p className="mt-0.5 text-[10px] text-muted-foreground">
            notes 1 spark · labs {ACCESS_LABELS[quickLinkMinTier("/lab")]}
          </p>
        </div>
      </div>
    </section>
  );
}

/**
 * The desk pulse — the viewer's own four numbers, each one a door back into
 * the work. Derived from the same stores as /dashboard and /progress, so the
 * desk can never disagree with them; degrades to honest empty states.
 */
function DeskPulse() {
  const { entries, summary, loading } = useJourney();
  const { goals, ready } = useStudyGoals();
  const streak = useStreakCount();

  const days = ready ? daysUntilExam(goals) : null;
  const next = entries.find((e) => entryStatus(e) === "in_progress");

  const tiles: Array<{
    icon: LucideIcon;
    label: string;
    value: string;
    hint: string;
    href: string;
    tone: string;
  }> = [
    {
      icon: PlayCircle,
      label: "Continue",
      value: next ? next.topic?.title || next.topicSlug || "Your last topic" : "Pick a topic",
      hint: next ? "where you left off" : "open any chapter to begin",
      href: next ? topicHref(next) : "/class-11-notes",
      tone: "text-sky-500",
    },
    {
      icon: Flame,
      label: "Study streak",
      value: streak > 0 ? `${streak} day${streak === 1 ? "" : "s"}` : "Start today",
      hint: streak > 0 ? "keep it alive" : "one topic starts it",
      href: "/streaks",
      tone: "text-orange-500",
    },
    {
      icon: Trophy,
      label: "Topics done",
      value: loading || !summary ? "…" : `${summary.completed} / ${summary.total}`,
      hint: summary ? `${summary.percent}% of the syllabus` : "from your journey",
      href: "/progress",
      tone: "text-emerald-500",
    },
    {
      icon: CalendarCheck,
      label: days !== null && days >= 0 ? "Exam countdown" : "Study target",
      value: days !== null && days >= 0 ? `${days} days` : "Set a goal",
      hint: days !== null && days >= 0 ? "to your exam date" : "plan your weeks",
      href: "/goals",
      tone: "text-violet-500",
    },
  ];

  return (
    <section aria-labelledby="desk-pulse-heading">
      <h2 id="desk-pulse-heading" className="sr-only">
        Your desk at a glance
      </h2>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {tiles.map((tile) => {
          const Icon = tile.icon;
          return (
            <Link
              key={tile.label}
              href={tile.href}
              className="group rounded-2xl border-2 border-border/80 bg-card p-4 transition hover:border-primary/50 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <div className="flex items-center gap-2">
                <Icon className={`h-4 w-4 ${tile.tone}`} aria-hidden="true" />
                <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                  {tile.label}
                </p>
              </div>
              <p className="mt-1.5 truncate text-sm font-extrabold text-foreground">{tile.value}</p>
              <p className="mt-0.5 truncate text-[10px] text-muted-foreground">{tile.hint}</p>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

function SpotlightRow({ items }: { items: Spotlight[] }) {
  return (
    <div data-testid="spotlights" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((s) => {
        const Icon = s.icon;
        return (
          <Link
            key={s.href}
            href={s.href}
            className="group flex min-h-[88px] flex-col rounded-2xl border-2 border-border/80 bg-card p-4 transition hover:border-primary/50 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <div className="flex items-center gap-2.5">
              <div className="rounded-xl bg-primary/10 p-2">
                <Icon className="h-4 w-4 text-primary" />
              </div>
              <p className="text-xs font-bold">{s.title}</p>
            </div>
            <p className="mt-2 line-clamp-2 text-[10px] leading-relaxed text-muted-foreground">{s.desc}</p>
            <p className="mt-2 text-[10px] font-semibold text-primary opacity-0 transition group-hover:opacity-100">
              Open →
            </p>
          </Link>
        );
      })}
    </div>
  );
}

/**
 * One actionable next step per rung, shown instead of muted locked chips
 * (owner request 2026-12-09: do not show "not available on this plan" rows;
 * point the student at something their plan CAN do).
 */
const NEXT_STEP_HINT: Partial<Record<AccessLevel, { text: string; href: string }>> = {
  plus: { text: "Open the exam hub and try IOE model questions", href: "/exams/ioe" },
  pro: { text: "Write today's journal entry and keep your streak", href: "/journal" },
};

/**
 * Member's locked destinations all route to Community for now (owner
 * request 2026-12-09: "just route all unavailable chips for member to
 * community now, later they will be given a better working").
 */
const MEMBER_FALLBACK_HREF = "/ai/community";

/**
 * Quick links for this interface (owner direction 2026-10-23: each tier home
 * gets "access to quick links"). Member keeps every chip, with locked ones
 * routed to Community; higher rungs render only what they open plus a hint.
 */
function QuickLinksRail({ tier }: { tier: AccessLevel }) {
  const shown = QUICK_LINKS.filter((link) => quickLinkShownForTier(tier, link.href));
  const unlocked = shown.filter((link) => quickLinkUnlocked(tier, link.href));
  const hint = shown.length > unlocked.length && tier !== "member" ? NEXT_STEP_HINT[tier] : undefined;
  return (
    <section aria-labelledby="quick-links-heading">
      <div>
        <h2 id="quick-links-heading" className="text-sm font-bold tracking-tight">
          Quick links
        </h2>
        <p className="text-[11px] text-muted-foreground">
          The fast path for your plan.
        </p>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {shown.map((link) => {
          const isUnlocked = quickLinkUnlocked(tier, link.href);
          const href = isUnlocked || tier !== "member" ? link.href : MEMBER_FALLBACK_HREF;
          if (!isUnlocked && tier !== "member") return null;
          return (
            <Link
              key={link.href}
              href={href}
              title={isUnlocked ? undefined : "Opens Community for now"}
              className={
                isUnlocked
                  ? "inline-flex min-h-10 items-center rounded-full border border-border/70 bg-card px-3.5 py-2 text-xs font-semibold transition hover:border-primary/50 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  : "inline-flex min-h-10 items-center rounded-full border border-border/60 bg-muted/40 px-3.5 py-2 text-xs font-semibold text-muted-foreground transition hover:border-primary/40 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              }
            >
              {link.label}
            </Link>
          );
        })}
        {hint && (
          <Link
            href={hint.href}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-primary/30 bg-primary/5 px-3.5 py-2 text-xs font-semibold text-primary transition hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {hint.text}
            <span aria-hidden="true">→</span>
          </Link>
        )}
      </div>
    </section>
  );
}

function OpenSectionsRail({ tier }: { tier: AccessLevel }) {
  const all = applySectionOverrides(useSectionTierOverrides());
  const open = all.filter((s) => ACCESS_RANK[s.minTier] <= ACCESS_RANK[tier]);
  const locked = all.filter((s) => ACCESS_RANK[s.minTier] > ACCESS_RANK[tier]);
  // The next rung's headline addition, named so the student knows what a
  // higher plan opens (Agent mode is Pro-and-Owner, so it is named here only).
  const nextRung = NEXT_RUNG[tier];
  const nextRungSection = locked.find((s) => s.minTier === nextRung);
  return (
    <section aria-labelledby="open-sections-heading">
      <div className="flex items-end justify-between">
        <div>
          <h2 id="open-sections-heading" className="text-sm font-bold tracking-tight">
            Open for you
          </h2>
          <p className="text-[11px] text-muted-foreground">
            Every section in your plan — {open.length} open.
          </p>
        </div>
      </div>
      <div className="mt-3 flex gap-2.5 overflow-x-auto pb-2">
        {open.map((s) => {
          const Icon = s.icon;
          return (
            <Link
              key={s.id}
              href={s.href}
              className="flex w-[190px] shrink-0 flex-col rounded-2xl border-2 border-border/80 bg-card p-3.5 transition hover:border-primary/50 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <div className="flex items-center justify-between">
                <div className="rounded-xl bg-primary/10 p-1.5">
                  <Icon className="h-3.5 w-3.5 text-primary" />
                </div>
                <Check className="h-3 w-3 text-primary" />
              </div>
              <p className="mt-2 text-[11px] font-bold leading-tight">{s.title}</p>
              <p className="mt-1 line-clamp-2 text-[9px] leading-relaxed text-muted-foreground">{s.description}</p>
              <p className="mt-1 text-[9px] font-semibold text-primary">Open →</p>
            </Link>
          );
        })}
      </div>
      {nextRungSection && nextRung && (
        <p className="mt-2 text-[11px] text-muted-foreground">
          {nextRungSection.title} opens at{" "}
          <span className="font-semibold text-foreground">{ACCESS_LABELS[nextRung]}</span> — meanwhile, keep
          practising what is open above.
        </p>
      )}
    </section>
  );
}

function NextRungTeaser({ tier }: { tier: AccessLevel }) {
  const sections = applySectionOverrides(useSectionTierOverrides());
  const next = NEXT_RUNG[tier];
  if (!next) return null;
  return (
    <section className="rounded-2xl border border-dashed border-primary/30 bg-primary/5 p-4 text-center">
      <p className="text-xs text-muted-foreground">
        Want more? The{" "}
        <span className="font-bold text-primary">{ACCESS_LABELS[next]}</span> plan opens{" "}
        {(() => { const count = sections.filter((s) => s.minTier === next).length; return `${count} more section${count === 1 ? "" : "s"}.`; })()}
      </p>
    </section>
  );
}

function TierPage({
  tier,
  headline,
  blurb,
  spotlights,
  rails,
}: {
  tier: AccessLevel;
  headline: string;
  blurb: string;
  spotlights: Spotlight[];
  rails: ReactNode;
}) {
  return (
    <div className="mx-auto w-full max-w-7xl space-y-8 px-4 py-8">
      <HomeSyllabusProgressBar />
      <TierHero tier={tier} headline={headline} blurb={blurb} />
      <DeskPulse />
      <QuickLinksRail tier={tier} />
      <SpotlightRow items={spotlights} />
      {tier === "owner" ? rails : null}
      <OpenSectionsRail tier={tier} />
      {tier === "owner" ? <NextRungTeaser tier={tier} /> : null}
    </div>
  );
}

// ── The four hardcoded interfaces ───────────────────────────────────────────

export function MemberHome({ rails: _rails }: { rails: ReactNode }) {
  return (
    <div className="mx-auto flex min-h-[60vh] w-full max-w-2xl items-center justify-center px-4 py-12">
      <section className="w-full rounded-3xl border border-border bg-card p-8 shadow-sm">
        <h1 className="text-3xl font-extrabold tracking-tight text-foreground">Welcome</h1>
        <p className="mt-2 text-sm text-muted-foreground">Will be available here soon</p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <span className="text-sm font-medium text-muted-foreground">Community</span>
          <Link
            href="/ai/community"
            className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-6 text-sm font-bold text-primary-foreground transition hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Go
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-primary/20 bg-primary/5 px-4 py-3 text-xs text-muted-foreground">
          <span>Refer a friend and get 100 sparks for Veer AI and content.</span>
          <Link
            href="/referrals"
            className="font-semibold text-primary underline-offset-4 hover:underline"
          >
            Referrals
          </Link>
        </div>
      </section>
    </div>
  );
}

export function PlusHome({ rails }: { rails: ReactNode }) {
  return (
    <TierPage
      rails={rails}
      tier="plus"
      headline="Exam-ready — Class 11 + Class 12."
      blurb="Everything a Member has, plus Class 12, past papers, labs, and Veer studio."
      spotlights={[
        { title: "Class 12 Notes", desc: "Advanced theory notes and board-exam depth.", href: "/class-12-notes", icon: GraduationCap },
        { title: "Practice & PYQ", desc: "Past-year question banks — learn from the past.", href: "/pyqs", icon: FileQuestion },
        { title: "Labs", desc: "Interactive labs and videos.", href: "/lab", icon: FlaskConical },
        { title: "Veer Studio", desc: "Math, diagrams, deep-dive, and quiz.", href: "/ai", icon: Sparkles },
      ]}
    />
  );
}

export function ProHome({ rails }: { rails: ReactNode }) {
  return (
    <TierPage
      rails={rails}
      tier="pro"
      headline="Everything, no caps."
      blurb="Journal, worked numericals, the CEE track and the board exam suite, plus every index: derivations, the PDF library, graph banks and the knowledge hubs."
      spotlights={[
        { title: "Journal", desc: "Your private study journal — one entry per day.", href: "/journal", icon: NotebookPen },
        { title: "Worked Numericals", desc: "Physics & Chemistry problem hubs, solved.", href: "/knowledge/numerical-physics", icon: Calculator },
        { title: "CEE & Board exams", desc: "CEE track and the board exam suite.", href: "/exam-countdown", icon: Target },
        { title: "Derivations & Theorems", desc: "Full step-by-step proofs with diagrams.", href: "/derivations", icon: Sigma },
      ]}
    />
  );
}

export function OwnerHome({ rails }: { rails: ReactNode }) {
  return (
    <TierPage
      rails={rails}
      tier="owner"
      headline="Everything, in one place."
      blurb="Every section is open and every spark is unlimited."
      spotlights={[
        { title: "Study overview", desc: "Everything in one place.", href: "/owner", icon: Crown },
        { title: "Account tools", desc: "Manage plans and access.", href: "/owner/users", icon: User },
        { title: "Section settings", desc: "What each plan includes.", href: "/owner/sections", icon: Settings },
      ]}
    />
  );
}
