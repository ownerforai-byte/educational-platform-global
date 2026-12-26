"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { NebPriorityEntry } from "@/lib/core/neb-class-11";

function nebTopicHref(subject: string, unitId: string, topicSlug: string): string {
  return `/topics/class-11/${encodeURIComponent(subject)}/${encodeURIComponent(unitId)}/${encodeURIComponent(topicSlug)}`;
}
import { ArrowRight, ListOrdered, Search, Sparkles, Target } from "lucide-react";

export interface NebSubjectIndexData {
  slug: string;
  name: string;
  paperPattern: string;
  cognitiveDistribution: string;
  totalUnits: number;
  totalTopics: number;
  priorityByTier: { high: number; medium: number; low: number };
  priorityOrder: NebPriorityEntry[];
  /** Official syllabus order (unit index, topic index, topic title/slug). */
  syllabusOrder: {
    unitIndex: number;
    unitId: string;
    unitTitle: string;
    topicIndex: number;
    topicSlug: string;
    topicTitle: string;
    priorityScore: number;
    askingPattern: string;
  }[];
}

const TIER_BADGE: Record<string, string> = {
  high: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300",
  medium: "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300",
  low: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
};

export function NebClass11TopicIndex({ subjects }: { subjects: NebSubjectIndexData[] }) {
  const [active, setActive] = useState(subjects[0]?.slug ?? "physics");
  const [order, setOrder] = useState<"neb" | "syllabus">("neb");
  const [tier, setTier] = useState<"all" | "high" | "medium" | "low">("all");
  const [query, setQuery] = useState("");

  const subject = subjects.find((s) => s.slug === active) ?? subjects[0];
  const rows = useMemo(() => {
    if (!subject) return [];
    const q = query.trim().toLowerCase();
    if (order === "neb") {
      return subject.priorityOrder
        .filter((e) => tier === "all" || e.tier === tier)
        .filter((e) => !q || e.topicTitle.toLowerCase().includes(q) || e.unitTitle.toLowerCase().includes(q))
        .map((e) => ({
          key: `${e.unitId}/${e.topicSlug}`,
          rank: e.rank,
          unitId: e.unitId,
          unitTitle: e.unitTitle,
          topicSlug: e.topicSlug,
          topicTitle: e.topicTitle,
          score: e.priorityScore,
          tier: e.tier,
          askingPattern: e.questionNumbers,
        }));
    }
    const scoreBySlug = new Map(subject.priorityOrder.map((e) => [`${e.unitId}/${e.topicSlug}`, e]));
    return subject.syllabusOrder
      .filter((e) => {
        const p = scoreBySlug.get(`${e.unitId}/${e.topicSlug}`);
        return (tier === "all" || p?.tier === tier) &&
          (!q || e.topicTitle.toLowerCase().includes(q) || e.unitTitle.toLowerCase().includes(q));
      })
      .map((e) => {
        const p = scoreBySlug.get(`${e.unitId}/${e.topicSlug}`);
        return {
          key: `${e.unitId}/${e.topicSlug}`,
          rank: p?.rank,
          unitId: e.unitId,
          unitTitle: e.unitTitle,
          topicSlug: e.topicSlug,
          topicTitle: e.topicTitle,
          score: e.priorityScore,
          tier: p?.tier ?? "low",
          askingPattern: e.askingPattern,
        };
      });
  }, [subject, order, tier, query]);

  if (!subject) return null;

  return (
    <div className="space-y-6">
      {/* Subject selector */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Class 11 subjects">
        {subjects.map((s) => (
          <button
            key={s.slug}
            type="button"
            role="tab"
            aria-selected={s.slug === active}
            onClick={() => { setActive(s.slug); setQuery(""); }}
            className={`rounded-xl border px-4 py-2 text-sm font-semibold transition ${
              s.slug === active
                ? "border-primary bg-primary text-primary-foreground shadow-sm"
                : "border-border bg-card text-foreground hover:border-primary/50"
            }`}
          >
            {s.name}
            <span className={`ml-2 text-[11px] ${s.slug === active ? "opacity-80" : "text-muted-foreground"}`}>
              {s.totalTopics}
            </span>
          </button>
        ))}
      </div>

      {/* Subject NEB paper card */}
      <div className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <h2 className="text-lg font-bold">{subject.name} — NEB Grade 11 Paper</h2>
            <p className="text-xs text-muted-foreground">{subject.paperPattern}</p>
            <p className="text-xs text-muted-foreground">{subject.cognitiveDistribution}</p>
          </div>
          <div className="flex flex-wrap gap-2 text-xs font-semibold">
            <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300">
              {subject.priorityByTier.high} high
            </span>
            <span className="rounded-full bg-amber-100 px-2.5 py-1 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
              {subject.priorityByTier.medium} medium
            </span>
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
              {subject.priorityByTier.low} low
            </span>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 rounded-xl border border-border bg-card p-1 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setOrder("neb")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 ${order === "neb" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}
          >
            <Sparkles className="h-3.5 w-3.5" /> NEB priority order
          </button>
          <button
            type="button"
            onClick={() => setOrder("syllabus")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 ${order === "syllabus" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}
          >
            <ListOrdered className="h-3.5 w-3.5" /> Official syllabus order
          </button>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search topics or units…"
              className="w-56 rounded-lg border border-border bg-card py-1.5 pl-8 pr-3 text-xs outline-none focus:border-primary"
            />
          </label>
          <select
            value={tier}
            onChange={(e) => setTier(e.target.value as typeof tier)}
            aria-label="Filter by NEB priority tier"
            className="rounded-lg border border-border bg-card px-2.5 py-1.5 text-xs"
          >
            <option value="all">All priorities</option>
            <option value="high">High only</option>
            <option value="medium">Medium only</option>
            <option value="low">Low only</option>
          </select>
        </div>
      </div>

      {/* Topic list */}
      <p className="text-xs text-muted-foreground">
        Showing {rows.length} of {subject.totalTopics} topics ·{" "}
        {order === "neb" ? "sorted by NEB priority within this subject" : "sorted in official CDC syllabus order"}
      </p>
      <div className="overflow-hidden rounded-2xl border border-border/70 bg-card">
        <ul className="divide-y divide-border/60">
          {rows.map((row) => (
            <li key={row.key}>
              <Link
                href={nebTopicHref(subject.slug, row.unitId, row.topicSlug)}
                className="group flex flex-wrap items-center gap-3 px-4 py-3 transition hover:bg-muted/40"
              >
                <span className="w-9 shrink-0 text-right font-mono text-xs font-bold text-muted-foreground">
                  {row.rank ? `#${row.rank}` : "—"}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-foreground group-hover:text-primary">
                    {row.topicTitle}
                  </span>
                  <span className="block text-xs text-muted-foreground">
                    {row.unitTitle} · <Target className="inline h-3 w-3" /> {row.askingPattern}
                  </span>
                </span>
                <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${TIER_BADGE[row.tier] ?? ""}`}>
                  {row.tier}
                </span>
                <span className="w-12 text-right font-mono text-xs font-semibold text-muted-foreground">
                  {row.score}
                </span>
                <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground group-hover:text-primary" />
              </Link>
            </li>
          ))}
          {rows.length === 0 && (
            <li className="px-4 py-8 text-center text-sm text-muted-foreground">
              No topics match this filter.
            </li>
          )}
        </ul>
      </div>
    </div>
  );
}
