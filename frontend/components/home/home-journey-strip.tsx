"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  CircleDashed,
  Compass,
  PlayCircle,
  Zap,
  Trophy,
} from "lucide-react";

import { getProgress } from "@/lib/api/progress";
import { entryStatus, summarizeJourney, topicHref } from "@/lib/progress/catalog";
import type { JourneySummary } from "@/lib/progress/catalog";
import type { ProgressEntry } from "@/types/api";

type JourneyState =
  | { kind: "loading" }
  | { kind: "guest" }
  | { kind: "unavailable" }
  | { kind: "ready"; summary: JourneySummary; recent: ProgressEntry[] };

function pickRecent(entries: ProgressEntry[]): ProgressEntry[] {
  return entries
    .filter((entry) => entryStatus(entry) !== "not_started" && entry.lastViewedAt)
    .sort((a, b) => String(b.lastViewedAt).localeCompare(String(a.lastViewedAt)))
    .slice(0, 3);
}

function Skeleton() {
  return (
    <section
      aria-label="Your learning journey"
      aria-busy="true"
      className="border-b-4 border-primary/30 py-12"
    >
      <div className="mx-auto max-w-7xl px-4">
        <div className="h-40 animate-pulse border-4 border-dashed border-border/50 bg-muted/40" />
      </div>
    </section>
  );
}

export function HomeJourneyStrip() {
  const [state, setState] = useState<JourneyState>({ kind: "loading" });

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const entries = await getProgress();
        if (cancelled) return;
        setState({
          kind: "ready",
          summary: summarizeJourney(entries),
          recent: pickRecent(entries),
        });
      } catch (error) {
        if (cancelled) return;
        const failure = error as { status?: number; code?: string } | null;
        const isGuest =
          failure?.status === 401 || failure?.code === "UNAUTHORIZED";
        setState(isGuest ? { kind: "guest" } : { kind: "unavailable" });
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  if (state.kind === "unavailable") return null;
  if (state.kind === "loading") return <Skeleton />;

  return (
    <section
      aria-label="Your learning journey"
      className="border-b-4 border-primary/40 bg-gradient-to-br from-background via-primary/5 to-background py-12"
    >
      <div className="mx-auto max-w-7xl px-4">
        {state.kind === "guest" ? (
          /* ── GUEST LANDING ─────────────────────────────────────────── */
          <div className="border-4 border-primary bg-primary/8 p-8 shadow-lg md:p-12">
            <div className="grid gap-8 md:grid-cols-2 md:gap-12">
              {/* Left: Bold intro */}
              <div className="flex flex-col justify-center">
                <h1 className="mb-4 text-4xl font-black leading-tight text-foreground md:text-5xl">
                  Learn. <br />
                  <span className="text-primary">Track.</span> <br />
                  <span className="text-primary">Master.</span>
                </h1>
                <p className="mb-6 max-w-md text-base font-semibold leading-relaxed text-foreground/80">
                  Pick a topic. Watch yourself progress. Your learning, your pace,
                  your way. No tracking needed—just open and learn.
                </p>

                {/* CTA Buttons */}
                <div className="flex flex-wrap gap-3">
                  <Link
                    href="/login?next=/"
                    className="inline-flex items-center gap-2 bg-primary px-6 py-3 font-black text-primary-foreground transition-all hover:bg-primary/90 hover:shadow-lg active:translate-y-0.5"
                  >
                    <Zap className="h-5 w-5" />
                    GET STARTED NOW
                  </Link>
                  <Link
                    href="/progress"
                    className="inline-flex items-center gap-2 border-4 border-primary bg-background px-6 py-3 font-black text-primary transition-all hover:bg-primary/10 active:translate-y-0.5"
                  >
                    <Compass className="h-5 w-5" />
                    HOW IT WORKS
                  </Link>
                </div>
              </div>

              {/* Right: Big icon + features */}
              <div className="flex flex-col items-center justify-center gap-6">
                <div className="flex h-32 w-32 items-center justify-center border-4 border-primary/40 bg-primary/15">
                  <Compass className="h-16 w-16 text-primary" />
                </div>
                <div className="space-y-3 text-sm font-bold text-foreground/70">
                  <p className="flex items-center gap-2">
                    <span className="block h-2 w-2 bg-primary" /> Instant tracking
                  </p>
                  <p className="flex items-center gap-2">
                    <span className="block h-2 w-2 bg-primary" /> Progress per account
                  </p>
                  <p className="flex items-center gap-2">
                    <span className="block h-2 w-2 bg-primary" /> Never un-completes
                  </p>
                </div>
              </div>
            </div>
          </div>
        ) : state.summary.completed === 0 &&
          state.summary.inProgress === 0 ? (
          /* ── SIGNED IN, NOTHING YET ────────────────────────────── */
          <div className="border-4 border-dashed border-muted-foreground/30 bg-muted/20 p-8 text-center md:p-12">
            <div className="mb-4 inline-flex h-16 w-16 items-center justify-center bg-muted text-muted-foreground">
              <CircleDashed className="h-8 w-8" />
            </div>
            <h2 className="mb-2 text-2xl font-black text-foreground">
              Ready to begin?
            </h2>
            <p className="mx-auto mb-6 max-w-md text-base font-semibold text-foreground/70">
              Open any Class 11 or 12 topic and start learning. Your progress
              tracker activates instantly.
            </p>
            <Link
              href="/progress"
              className="inline-flex items-center gap-2 border-4 border-primary bg-primary px-5 py-2.5 font-black text-primary-foreground hover:bg-primary/90 active:translate-y-0.5"
            >
              EXPLORE TOPICS
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          /* ── RETURNING STUDENT ──────────────────────────────────── */
          <div className="border-4 border-primary bg-primary/8 p-8 md:p-10">
            {/* Top: Stats Row */}
            <div className="mb-8 grid grid-cols-3 gap-4 md:gap-6">
              <div className="border-2 border-primary/40 bg-background p-4 text-center md:p-6">
                <div className="mb-1 text-3xl font-black text-primary md:text-4xl">
                  {state.summary.percent}%
                </div>
                <div className="text-xs font-bold text-foreground/60 uppercase tracking-wide">
                  Complete
                </div>
              </div>
              <div className="border-2 border-emerald-500/40 bg-background p-4 text-center md:p-6">
                <div className="mb-1 flex items-center justify-center gap-1.5">
                  <CheckCircle2 className="h-6 w-6 text-emerald-500 md:h-8 md:w-8" />
                  <span className="text-3xl font-black text-emerald-500 md:text-4xl">
                    {state.summary.completed}
                  </span>
                </div>
                <div className="text-xs font-bold text-foreground/60 uppercase tracking-wide">
                  Done
                </div>
              </div>
              <div className="border-2 border-sky-500/40 bg-background p-4 text-center md:p-6">
                <div className="mb-1 flex items-center justify-center gap-1.5">
                  <PlayCircle className="h-6 w-6 text-sky-500 md:h-8 md:w-8" />
                  <span className="text-3xl font-black text-sky-500 md:text-4xl">
                    {state.summary.inProgress}
                  </span>
                </div>
                <div className="text-xs font-bold text-foreground/60 uppercase tracking-wide">
                  Active
                </div>
              </div>
            </div>

            {/* Progress bar */}
            <div className="mb-8">
              <div className="mb-2 flex items-center justify-between">
                <h2 className="text-lg font-black text-foreground">
                  Your Journey
                </h2>
                <span className="text-xs font-bold uppercase tracking-wider text-primary">
                  {state.summary.completed} of {state.summary.total} topics
                </span>
              </div>
              <div
                role="progressbar"
                aria-label="Topics completed"
                aria-valuenow={state.summary.percent}
                aria-valuemin={0}
                aria-valuemax={100}
                className="h-3 w-full border-2 border-primary/40 bg-background"
              >
                <div
                  className="h-full bg-primary transition-all duration-500"
                  style={{ width: `${state.summary.percent}%` }}
                />
              </div>
            </div>

            {/* Recent topics */}
            {state.recent.length > 0 && (
              <div className="mb-8">
                <h3 className="mb-3 font-black text-foreground uppercase tracking-wider">
                  Resume Learning
                </h3>
                <div className="space-y-2">
                  {state.recent.map((entry) => (
                    <Link
                      key={entry.id}
                      href={topicHref(entry)}
                      title={`Continue ${entry.topic?.title ?? entry.topicSlug}`}
                      className="block border-2 border-primary/40 bg-background px-4 py-3 font-bold text-foreground transition-all hover:border-primary hover:bg-primary/10 active:translate-x-1"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span className="truncate">
                          → {entry.topic?.title ?? entry.topicSlug}
                        </span>
                        <ArrowRight className="h-4 w-4 shrink-0 text-primary" />
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* CTA */}
            <Link
              href="/progress"
              className="block border-4 border-primary bg-primary px-6 py-4 text-center font-black text-primary-foreground transition-all hover:bg-primary/90 hover:shadow-lg active:translate-y-1"
            >
              <div className="flex items-center justify-center gap-2">
                <Trophy className="h-5 w-5" />
                VIEW ALL PROGRESS
                <ArrowRight className="h-5 w-5" />
              </div>
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
