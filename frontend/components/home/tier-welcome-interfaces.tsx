"use client";

import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Crown,
  ShieldCheck,
  Users,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { HomePublic } from "@/components/home/home-public";
import {
  ACCESS_LABELS,
  ACCESS_RANK,
  ACCESS_TAGLINES,
  TIER_HOME_PATHS,
  TIER_SPARKS,
  type AccessLevel,
} from "@/lib/core/access-level";
import { applySectionOverrides } from "@/lib/sections";
import { useSectionTierOverrides } from "@/lib/hooks/use-section-tiers";

type UserTier = Exclude<AccessLevel, "guest">;

const TIER_HEADLINE: Record<UserTier, string> = {
  member: "Community and study questions are open.",
  plus: "Class 11 + Class 12, exam-ready.",
  pro: "Everything, no caps.",
  owner: "Everything, plus the controls.",
};

const TIER_BLURB: Record<UserTier, string> = {
  member:
    "Post on Community, read bot answers, and track progress. Private Veer Study, Nepali, and Grammar chats open on Plus. Refer a friend and get 100 sparks for Veer AI and content.",
  plus:
    "Search, the Student Desk, Class 11 notes, formula sheets, practice sets, the notice board, labs, and Veer studio are open, along with Class 12 and past papers.",
  pro:
    "The journal, worked numericals, the CEE track and the board exam suite are open, with every index: derivations, the PDF library, graph banks and the knowledge hubs.",
  owner: "Everything is open, with unlimited Veer sparks.",
};

const TIER_CTA: Record<UserTier, string> = {
  member: "Go to my study desk",
  plus: "Go to my Plus home",
  pro: "Go to my Pro home",
  owner: "Go to the Owner console",
};

const TIER_ICONS: Record<UserTier, LucideIcon> = {
  member: Users,
  plus: Zap,
  pro: Crown,
  owner: ShieldCheck,
};

const TIER_STAT: Record<UserTier, { value: string; label: string }> = {
  member: { value: "24/7", label: "Community answers" },
  plus: { value: "11 + 12", label: "Both classes" },
  pro: { value: "Full", label: "Every index" },
  owner: { value: "Full", label: "Every control" },
};

function TierWelcome({ tier }: { tier: UserTier }) {
  const open = applySectionOverrides(useSectionTierOverrides()).filter(
    (section) => ACCESS_RANK[section.minTier] <= ACCESS_RANK[tier],
  );
  const TierIcon = TIER_ICONS[tier];
  const stat = TIER_STAT[tier];

  return (
    <div className="relative flex min-h-[80vh] items-center justify-center overflow-hidden px-4 py-10">
      <div className="pointer-events-none absolute -top-24 left-1/2 h-72 w-[32rem] -translate-x-1/2 rounded-full bg-primary/15 blur-[110px]" />
      <div className="pointer-events-none absolute bottom-0 right-0 h-64 w-64 rounded-full bg-violet-500/15 blur-[100px]" />
      <div className="relative w-full max-w-2xl space-y-6 motion-safe:animate-fade-in">
        <div className="relative overflow-hidden rounded-3xl border-2 border-border/80 bg-gradient-to-br from-primary/[0.08] via-card to-card p-6 shadow-lg shadow-primary/5 sm:p-8">
          <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-primary/10 blur-3xl" />
          <div className="relative flex items-start gap-4">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-primary/70 text-primary-foreground shadow-lg shadow-primary/25" aria-hidden="true">
              <TierIcon className="h-7 w-7" strokeWidth={1.8} />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-primary">Welcome · {ACCESS_LABELS[tier]} plan</p>
              <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight sm:text-3xl">{TIER_HEADLINE[tier]}</h1>
            </div>
          </div>
          <p className="relative mt-4 text-sm leading-relaxed text-muted-foreground">{TIER_BLURB[tier]}</p>
          <p className="relative mt-3 text-xs text-muted-foreground">
            {ACCESS_TAGLINES[tier]} · Veer sparks <span className="font-semibold text-foreground">{TIER_SPARKS[tier]}</span>
          </p>
          <dl className="relative mt-6 grid grid-cols-3 gap-3">
            {[
              { value: String(open.length), label: "Sections open" },
              { value: TIER_SPARKS[tier], label: "Veer sparks" },
              { value: stat.value, label: stat.label },
            ].map((item) => (
              <div key={item.label} className="flex flex-col-reverse items-center rounded-2xl border border-border/60 bg-background/70 px-2 py-3 text-center">
                <dt className="mt-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">{item.label}</dt>
                <dd className="text-lg font-extrabold tracking-tight text-foreground">{item.value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="rounded-2xl border-2 border-border/80 bg-muted/20 p-4 sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs font-semibold text-muted-foreground">What&apos;s open in your plan</p>
            <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-bold text-primary">{open.length} open</span>
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {open.slice(0, 10).map((section) => (
              <span key={section.id} className="inline-flex items-center gap-1 rounded-full border border-border/60 bg-background px-2.5 py-1 text-[11px] font-medium text-foreground">
                <CheckCircle2 className="h-3 w-3 text-primary" aria-hidden="true" />
                {section.title}
              </span>
            ))}
            {open.length > 10 && <span className="rounded-full px-2.5 py-1 text-[11px] font-medium text-muted-foreground">+{open.length - 10} more</span>}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link href={TIER_HOME_PATHS[tier]} className="group inline-flex items-center gap-2 rounded-full bg-primary px-8 py-4 text-sm font-bold text-primary-foreground shadow-lg shadow-primary/25 transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            {TIER_CTA[tier]}
            <ArrowRight className="h-4 w-4 transition-transform motion-safe:group-hover:translate-x-0.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}

export function UniversalWelcome() {
  return <HomePublic />;
}

export function MemberWelcome() {
  return <TierWelcome tier="member" />;
}

export function PlusWelcome() {
  return <TierWelcome tier="plus" />;
}

export function ProWelcome() {
  return <TierWelcome tier="pro" />;
}

export function OwnerWelcome() {
  return <TierWelcome tier="owner" />;
}
