"use client";

import { useEffect, useMemo, useState } from "react";
import {
  BarChart3,
  Calendar,
  Check,
  Flame,
  GraduationCap,
  HelpCircle,
  Timer,
  Trophy,
} from "lucide-react";
import { getQuizHistory, type QuizHistoryRow } from "@/lib/api/ai-quiz-history";
import { useSession } from "@/features/auth/hooks/use-session";
import {
  subscribeWebActivity,
  type ActivityStoreData,
  type DailyActivityRecord,
} from "@/lib/firebase/activity-tracker";
import {
  readExamCountdowns,
  readLearnerProfile,
  syncAllLearnerState,
} from "@/lib/learner/learning-events";
import {
  applyForgettingCurveDecay,
  computeExamReadiness,
} from "@/lib/learner/mastery-engine";
import { useJourney } from "./use-journey";

function isoDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

/**
 * /analytics — Shows strictly the 3 requested live Firebase-backed sections:
 * 1. Study Streak
 * 2. Activity Graph (Weekly Study Time)
 * 3. Learning Overview (2×2 summary grid)
 */
export function AnalyticsView() {
  const { user } = useSession();
  const { entries } = useJourney();
  const [rows, setRows] = useState<QuizHistoryRow[]>([]);
  const [activity, setActivity] = useState<ActivityStoreData>({ days: {}, longestSessionMin: 0 });
  const [profile, setProfile] = useState(() => readLearnerProfile());
  const [countdowns, setCountdowns] = useState(() => readExamCountdowns());

  useEffect(() => {
    void syncAllLearnerState().then(() => {
      setProfile(readLearnerProfile());
      setCountdowns(readExamCountdowns());
    });
  }, []);

  useEffect(() => {
    const unsub = subscribeWebActivity(user?.id, setActivity);
    return () => unsub();
  }, [user?.id]);

  useEffect(() => {
    let cancelled = false;
    getQuizHistory(200)
      .then((r) => !cancelled && setRows(r.rows))
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const stats = useMemo(() => {
    const combined: Record<string, DailyActivityRecord> = { ...activity.days };
    for (const r of rows) {
      const date = (r.createdat ?? "").slice(0, 10);
      if (date.length === 10) {
        const prev = combined[date] ?? { date, minutes: 0, sessions: 0, quizzes: 0, quizAccuracySum: 0, flashcards: 0, chaptersCompleted: 0 };
        combined[date] = {
          ...prev,
          minutes: Math.max(prev.minutes, 10),
          sessions: Math.max(prev.sessions, 1),
          quizzes: Math.max(prev.quizzes, 1),
          quizAccuracySum: prev.quizAccuracySum > 0 ? prev.quizAccuracySum : (r.scorePct ?? 0),
        };
      }
    }
    for (const e of entries) {
      if (!e.completed) continue;
      const date = (e.completedAt ?? "").slice(0, 10);
      if (date.length === 10) {
        const prev = combined[date] ?? { date, minutes: 0, sessions: 0, quizzes: 0, quizAccuracySum: 0, flashcards: 0, chaptersCompleted: 0 };
        combined[date] = {
          ...prev,
          minutes: Math.max(prev.minutes, 5),
          sessions: Math.max(prev.sessions, 1),
          chaptersCompleted: Math.max(prev.chaptersCompleted, 1),
        };
      }
    }

    const activeSet = new Set(
      Object.entries(combined)
        .filter(([, v]) => v.minutes > 0 || v.sessions > 0 || v.quizzes > 0 || v.flashcards > 0 || v.chaptersCompleted > 0)
        .map(([k]) => k),
    );
    const today = new Date();
    const todayStr = isoDate(today);
    const cursor = new Date(today);
    if (!activeSet.has(todayStr)) cursor.setDate(cursor.getDate() - 1);
    let currentStreak = 0;
    while (activeSet.has(isoDate(cursor))) {
      currentStreak += 1;
      cursor.setDate(cursor.getDate() - 1);
    }

    const sortedDates = Array.from(activeSet).sort();
    let bestStreak = 0;
    let run = 0;
    let prevTime: number | null = null;
    for (const ds of sortedDates) {
      const t = Date.parse(`${ds}T00:00:00Z`);
      if (prevTime !== null && t - prevTime === 86_400_000) run += 1;
      else run = 1;
      if (run > bestStreak) bestStreak = run;
      prevTime = t;
    }

    let activeLast30 = 0;
    for (let i = 0; i < 30; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      if (activeSet.has(isoDate(d))) activeLast30 += 1;
    }
    const consistencyPct = Math.round((activeLast30 / 30) * 100);

    const last7 = Array.from({ length: 7 }, (_, idx) => {
      const d = new Date(today);
      d.setDate(today.getDate() - (6 - idx));
      const label = d.toLocaleDateString("en-US", { weekday: "narrow" });
      return { label, active: activeSet.has(isoDate(d)), key: isoDate(d) };
    });

    const dayIdx = (today.getDay() + 6) % 7; // Mon=0
    const monday = new Date(today);
    monday.setDate(today.getDate() - dayIdx);
    const weeklyBars = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      const label = d.toLocaleDateString("en-US", { weekday: "short" });
      const rec = combined[isoDate(d)];
      return { label, minutes: rec?.minutes ?? 0, quizzes: rec?.quizzes ?? 0, accSum: rec?.quizAccuracySum ?? 0 };
    });

    const weeklyMinutes = weeklyBars.reduce((s, b) => s + b.minutes, 0);
    const dailyAvgMin = Math.floor(weeklyMinutes / 7);
    const bestBar = weeklyBars.reduce((best, b) => (b.minutes > best.minutes ? b : best), weeklyBars[0]);
    const totalSessions = Object.values(combined).reduce((s, r) => s + r.sessions, 0);
    const totalMinutes = Object.values(combined).reduce((s, r) => s + r.minutes, 0);
    const avgSessionMin = totalSessions > 0 ? Math.floor(totalMinutes / totalSessions) : 0;
    const longestSessionMin = Math.max(
      activity.longestSessionMin,
      ...Object.values(combined).map((r) => r.minutes),
      0,
    );
    const thisWeekQuizzes = weeklyBars.reduce((s, b) => s + b.quizzes, 0);
    const thisWeekAvgAcc =
      thisWeekQuizzes > 0
        ? Math.round(weeklyBars.reduce((s, b) => s + b.accSum, 0) / thisWeekQuizzes)
        : 0;

    const completedChapters = Math.max(
      entries.filter((e) => e.completed).length,
      Object.values(combined).reduce((s, r) => s + r.chaptersCompleted, 0),
    );
    const totalChapters = 1383;
    const completionPct = Math.round((completedChapters / totalChapters) * 100);
    const maxBar = Math.max(10, ...weeklyBars.map((b) => b.minutes));

    return {
      currentStreak,
      bestStreak,
      activeDays: activeSet.size,
      consistencyPct,
      last7,
      weeklyBars,
      weeklyMinutes,
      dailyAvgMin,
      bestBar,
      totalSessions,
      avgSessionMin,
      longestSessionMin,
      thisWeekQuizzes,
      thisWeekAvgAcc,
      completedChapters,
      totalChapters,
      completionPct,
      maxBar,
    };
  }, [activity, entries, rows]);

  return (
    <div className="container max-w-3xl px-4 py-6 space-y-5">
      {/* 1. Study Streak */}
      <section className="rn-card-elevated rounded-2xl p-5 space-y-4">
        <div className="flex items-center gap-2 font-bold text-base">
          <Flame className="h-5 w-5 text-amber-600" />
          Study Streak
        </div>
        <div className="grid grid-cols-4 divide-x divide-slate-200 text-center">
          <div>
            <div className="text-2xl font-extrabold text-amber-600">{stats.currentStreak}</div>
            <div className="text-xs text-muted-foreground">Current</div>
          </div>
          <div>
            <div className="text-2xl font-extrabold text-rose-600">{stats.bestStreak}</div>
            <div className="text-xs text-muted-foreground">Best</div>
          </div>
          <div>
            <div className="text-2xl font-extrabold text-emerald-600">{stats.activeDays}</div>
            <div className="text-xs text-muted-foreground">Active Days</div>
          </div>
          <div>
            <div className="text-2xl font-extrabold text-[#095873]">{stats.consistencyPct}%</div>
            <div className="text-xs text-muted-foreground">Consistency</div>
          </div>
        </div>
        <div className="flex justify-between pt-1">
          {stats.last7.map((d) => (
            <div key={d.key} className="flex flex-col items-center gap-1.5">
              <div
                className={`h-8 w-8 rounded-full flex items-center justify-center ${
                  d.active ? "bg-amber-600 text-white" : "bg-slate-200 text-transparent"
                }`}
              >
                <Check className="h-4 w-4" />
              </div>
              <span className={`text-[11px] ${d.active ? "font-bold" : "text-muted-foreground"}`}>
                {d.label}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* 2. Activity Graph (Weekly Study Time) */}
      <section className="rn-card-elevated rounded-2xl p-5 space-y-4">
        <div>
          <div className="flex items-center gap-2 font-bold text-base">
            <BarChart3 className="h-5 w-5 text-[#095873]" />
            Weekly Study Time
          </div>
          <p className="text-xs text-muted-foreground">{stats.weeklyMinutes}m this week</p>
        </div>

        <div className="flex items-end justify-around h-40 gap-2 border-b border-slate-200 pb-2 pt-4">
          {stats.weeklyBars.map((b) => {
            const pct = b.minutes > 0 ? Math.max(8, Math.round((b.minutes / stats.maxBar) * 100)) : 0;
            return (
              <div key={b.label} className="flex flex-col items-center justify-end h-full flex-1 gap-1.5">
                <div className="w-5 flex-1 flex items-end">
                  {pct > 0 && (
                    <div
                      className="w-full rounded-t-md bg-[#095873] transition-all"
                      style={{ height: `${pct}%` }}
                      title={`${b.label}: ${b.minutes}m`}
                    />
                  )}
                </div>
                <span className={`text-xs ${b.minutes > 0 ? "font-bold text-[#095873]" : "text-muted-foreground"}`}>
                  {b.label}
                </span>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-3 text-center">
          <div>
            <div className="text-base font-bold">{stats.dailyAvgMin}m</div>
            <div className="text-xs text-muted-foreground">Daily avg</div>
          </div>
          <div>
            <div className="text-base font-bold">{stats.longestSessionMin}m</div>
            <div className="text-xs text-muted-foreground">Longest session</div>
          </div>
          <div>
            <div className="text-base font-bold">{stats.totalSessions}</div>
            <div className="text-xs text-muted-foreground">All-time sessions</div>
          </div>
        </div>
      </section>

      {/* 3. Learning Overview */}
      <section className="rn-card-elevated rounded-2xl p-5 space-y-4">
        <div>
          <div className="flex items-center gap-2 font-bold text-base">
            <GraduationCap className="h-5 w-5 text-[#095873]" />
            Learning Overview
          </div>
          <p className="text-xs text-muted-foreground">Session &amp; weekly summary</p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-[#CDE4F2] bg-[#F0F7FC] p-3 flex items-center gap-3">
            <Calendar className="h-5 w-5 text-[#095873] shrink-0" />
            <div className="min-w-0">
              <div className="text-[11px] text-slate-500">Best Day</div>
              <div className="text-sm font-extrabold text-[#095873] truncate">
                {stats.bestBar.minutes > 0 ? stats.bestBar.label : "—"}
              </div>
              <div className="text-[11px] text-slate-500">{stats.bestBar.minutes}m</div>
            </div>
          </div>
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 flex items-center gap-3">
            <Timer className="h-5 w-5 text-emerald-600 shrink-0" />
            <div className="min-w-0">
              <div className="text-[11px] text-slate-500">Avg Session</div>
              <div className="text-sm font-extrabold text-emerald-700 truncate">{stats.avgSessionMin}m</div>
              <div className="text-[11px] text-slate-500">{stats.totalSessions} sessions total</div>
            </div>
          </div>
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 flex items-center gap-3">
            <HelpCircle className="h-5 w-5 text-amber-600 shrink-0" />
            <div className="min-w-0">
              <div className="text-[11px] text-slate-500">This Week</div>
              <div className="text-sm font-extrabold text-amber-700 truncate">
                {stats.thisWeekQuizzes} {stats.thisWeekQuizzes === 1 ? "quiz" : "quizzes"}
              </div>
              <div className="text-[11px] text-slate-500">{stats.thisWeekAvgAcc}% avg</div>
            </div>
          </div>
          <div className="rounded-xl border border-sky-200 bg-sky-50 p-3 flex items-center gap-3">
            <Trophy className="h-5 w-5 text-sky-700 shrink-0" />
            <div className="min-w-0">
              <div className="text-[11px] text-slate-500">Completion</div>
              <div className="text-sm font-extrabold text-sky-800 truncate">{stats.completionPct}%</div>
              <div className="text-[11px] text-slate-500">
                {stats.completedChapters} of {stats.totalChapters} chapters
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Demonstrated Learning & Mastery (distinct from app activity above) */}
      {(() => {
        const readiness = computeExamReadiness(profile, countdowns);
        const topics = Object.values(profile.masteryByTopic).map((m) => ({
          ...m,
          effective: applyForgettingCurveDecay(m.mastery, m.lastRevisedAt),
        }));
        const bySubject = new Map<string, number[]>();
        for (const t of topics) {
          const list = bySubject.get(t.subject) ?? [];
          list.push(t.effective);
          bySubject.set(t.subject, list);
        }
        const subjects = Array.from(bySubject.entries())
          .map(([subject, vals]) => ({
            subject,
            avg: Math.round(vals.reduce((a, b) => a + b, 0) / vals.length),
          }))
          .sort((a, b) => a.avg - b.avg);
        const weakChapters = topics
          .filter((t) => t.effective < 70)
          .sort((a, b) => a.effective - b.effective)
          .slice(0, 5);
        const tax = profile.errorTaxonomy;
        const taxTotal = Math.max(
          1,
          tax.conceptual + tax.formula + tax.calculation + tax.time,
        );
        return (
          <section className="rn-card-elevated rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="flex items-center gap-2 font-bold text-base">
                  <BarChart3 className="h-5 w-5 text-[#095873]" />
                  Demonstrated Mastery
                </div>
                <p className="text-xs text-muted-foreground">
                  Quiz accuracy, SRS retention &amp; forgetting-curve adjusted mastery (separate
                  from time spent).
                </p>
              </div>
              <div className="text-right">
                <div className="text-lg font-extrabold text-[#095873]">{readiness.score}%</div>
                <div className="text-[10px] text-muted-foreground">Exam readiness</div>
              </div>
            </div>

            {subjects.length > 0 && (
              <div className="space-y-2">
                <div className="text-xs font-bold text-foreground">Subject Mastery</div>
                {subjects.map((s) => (
                  <div key={s.subject} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-medium">{s.subject}</span>
                      <span className="font-bold text-[#095873]">{s.avg}%</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full ${
                          s.avg >= 75
                            ? "bg-emerald-600"
                            : s.avg >= 50
                              ? "bg-amber-500"
                              : "bg-red-500"
                        }`}
                        style={{ width: `${s.avg}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {weakChapters.length > 0 && (
              <div className="space-y-1.5">
                <div className="text-xs font-bold text-foreground">Chapter Weaknesses</div>
                <div className="flex flex-wrap gap-1.5">
                  {weakChapters.map((c) => (
                    <span
                      key={`${c.subject}-${c.topic}`}
                      className="rounded-full border border-red-200 bg-red-50 px-2.5 py-0.5 text-[11px] font-semibold text-red-700"
                    >
                      {c.topic} · {c.effective}%
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
              {(
                [
                  ["Conceptual", tax.conceptual],
                  ["Formula", tax.formula],
                  ["Calculation", tax.calculation],
                  ["Time", tax.time],
                ] as const
              ).map(([label, count]) => (
                <div key={label} className="rounded-xl border bg-slate-50 p-2.5 text-center">
                  <div className="text-sm font-extrabold text-[#095873]">{count}</div>
                  <div className="text-[10px] text-muted-foreground">
                    {label} ({Math.round((count / taxTotal) * 100)}%)
                  </div>
                </div>
              ))}
            </div>
          </section>
        );
      })()}
    </div>
  );
}
