"use client";

import {
  CheckCircle2,
  Clock,
  Coins,
  Gauge,
  GraduationCap,
  TrendingUp,
  Wrench,
  XCircle,
} from "lucide-react";
import { formatQuizClock } from "./quiz-header-bar";

export function QuizResultsModal({
  quizTitle,
  correct,
  total,
  elapsedSec,
  difficulty = "intermediate",
  onFixMistakes,
  onReviewAnswers,
  onNewQuiz,
}: {
  quizTitle: string;
  correct: number;
  total: number;
  elapsedSec: number;
  difficulty?: string;
  onFixMistakes?: () => void;
  onReviewAnswers: () => void;
  onNewQuiz: () => void;
}) {
  const safeTotal = Math.max(0, total);
  const safeCorrect = Math.max(0, Math.min(safeTotal, correct));
  const wrong = Math.max(0, safeTotal - safeCorrect);
  const pct = safeTotal > 0 ? Math.round((safeCorrect / safeTotal) * 100) : 0;
  const ptsPerQ = difficulty.toLowerCase() === "hard" ? 10 : 5;
  const pointsEarned = safeCorrect * ptsPerQ;
  const maxPoints = safeTotal * ptsPerQ;
  const avgSec = safeTotal > 0 ? (Math.max(0, elapsedSec) / safeTotal).toFixed(1) : "0.0";
  const diffLabel =
    difficulty.toLowerCase() === "easy"
      ? "Easy"
      : difficulty.toLowerCase() === "hard"
        ? "Hard"
        : "Intermediate";

  const tierColor = pct >= 80 ? "#16a34a" : pct >= 50 ? "#f59e0b" : "#ef4444";
  const headline =
    pct >= 80 ? "Mastered!" : pct >= 50 ? "Good Progress!" : "Keep Learning!";

  const radius = 56;
  const circ = 2 * Math.PI * radius;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={headline}
    >
      <div className="flex w-full max-w-sm flex-col gap-3">
        <div className="rn-glass-modal overflow-hidden rounded-[26px]">
          {/* Dynamic hero banner */}
          <div
            className="flex flex-col items-center gap-2 px-5 py-6 text-center text-white"
            style={{ backgroundColor: tierColor }}
          >
            <div className="inline-flex h-16 w-16 items-center justify-center rounded-full border-2 border-white bg-white/15">
              <GraduationCap className="h-8 w-8" />
            </div>
            <h2 className="text-2xl font-extrabold">{headline}</h2>
            <p className="text-sm text-white/90">{quizTitle}</p>
          </div>

          {/* Score Donut */}
          <div className="flex justify-center pt-5">
            <div className="relative h-36 w-36">
              <svg viewBox="0 0 132 132" className="h-full w-full">
                <circle
                  cx="66"
                  cy="66"
                  r={radius}
                  fill="none"
                  stroke="rgba(148,163,184,0.28)"
                  strokeWidth="11"
                />
                <circle
                  cx="66"
                  cy="66"
                  r={radius}
                  fill="none"
                  stroke={tierColor}
                  strokeWidth="11"
                  strokeLinecap="round"
                  strokeDasharray={circ}
                  strokeDashoffset={circ * (1 - pct / 100)}
                  transform="rotate(-90 66 66)"
                  style={{ transition: "stroke-dashoffset 600ms ease" }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="type-numerical text-3xl font-extrabold" style={{ color: tierColor }}>
                  {pct}%
                </span>
                <span className="type-numerical text-[11px] font-semibold text-muted-foreground">
                  {safeCorrect} / {safeTotal} correct
                </span>
              </div>
            </div>
          </div>

          {/* 3-stat row */}
          <div className="grid grid-cols-3 gap-2 px-5 py-4 text-center">
            <div>
              <CheckCircle2 className="mx-auto h-5 w-5 text-[#16a34a]" />
              <div className="type-numerical mt-1 text-base font-extrabold text-[#16a34a]">
                {safeCorrect}
              </div>
              <div className="text-[11px] text-muted-foreground">Correct</div>
            </div>
            <div>
              <XCircle className="mx-auto h-5 w-5 text-[#e53935]" />
              <div className="type-numerical mt-1 text-base font-extrabold text-[#e53935]">
                {wrong}
              </div>
              <div className="text-[11px] text-muted-foreground">Wrong</div>
            </div>
            <div>
              <Clock className="mx-auto h-5 w-5 text-[#f59e0b]" />
              <div className="type-numerical mt-1 text-base font-extrabold text-[#d97706]">
                {formatQuizClock(elapsedSec)}
              </div>
              <div className="text-[11px] text-muted-foreground">Time</div>
            </div>
          </div>

          {/* Nested 2x2 Detailed Analytics */}
          <div className="mx-4 mb-3 rounded-2xl border border-border bg-card p-3.5">
            <h3 className="mb-3 text-sm font-extrabold">Detailed Analytics</h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex items-center gap-2">
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-950/40">
                  <Clock className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <div className="type-numerical whitespace-nowrap text-xs font-extrabold text-amber-600">
                    {formatQuizClock(elapsedSec)}
                  </div>
                  <div className="whitespace-nowrap text-[11px] text-muted-foreground">Time Taken</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-950/40">
                  <Coins className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <div className="type-numerical whitespace-nowrap text-xs font-extrabold text-amber-600">
                    {pointsEarned}/{maxPoints}
                  </div>
                  <div className="whitespace-nowrap text-[11px] text-muted-foreground">Points Earned</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-950/40">
                  <TrendingUp className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <div className="whitespace-nowrap text-xs font-extrabold text-amber-600">
                    {diffLabel}
                  </div>
                  <div className="whitespace-nowrap text-[11px] text-muted-foreground">Difficulty</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40">
                  <Gauge className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <div className="type-numerical whitespace-nowrap text-xs font-extrabold text-emerald-600">
                    {avgSec}s
                  </div>
                  <div className="whitespace-nowrap text-[11px] text-muted-foreground">Avg. Time/Q</div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between px-5 pb-4 text-xs font-semibold">
            <button
              type="button"
              onClick={onReviewAnswers}
              className="text-[#0b6b8a] hover:underline dark:text-cyan-400"
            >
              Review Answers
            </button>
            <button
              type="button"
              onClick={onNewQuiz}
              className="text-muted-foreground hover:underline"
            >
              New Quiz
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={wrong > 0 && onFixMistakes ? onFixMistakes : onReviewAnswers}
          className="rn-tactile-btn inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#0b6b8a] text-sm font-bold text-white shadow-lg"
        >
          {wrong > 0 && onFixMistakes ? (
            <>
              <Wrench className="h-4 w-4" />
              Fix {wrong} mistakes
            </>
          ) : (
            <>
              <CheckCircle2 className="h-4 w-4" />
              Review All Answers
            </>
          )}
        </button>
      </div>
    </div>
  );
}
