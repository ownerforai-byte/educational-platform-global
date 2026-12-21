"use client";

export type QuizStepStatus = "unanswered" | "correct" | "wrong" | "answered";

export function QuizProgressStepper({
  currentIndex,
  total,
  statuses,
  bookmarkedIndices,
  onSelect,
}: {
  currentIndex: number;
  total: number;
  statuses: QuizStepStatus[];
  bookmarkedIndices?: Set<number>;
  onSelect: (index: number) => void;
}) {
  const safeTotal = Math.max(1, total);
  const pct = Math.min(100, Math.round(((currentIndex + 1) / safeTotal) * 100));

  return (
    <div className="border-x border-b border-border bg-card px-4 py-3">
      <div className="mb-1.5 flex items-center justify-between text-xs font-bold">
        <span>
          Question {currentIndex + 1} of {safeTotal}
        </span>
        <span className="type-numerical text-[#0b6b8a] dark:text-cyan-400">{pct}%</span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
        <div
          className="h-full rounded-full transition-all duration-300"
          style={{
            width: `${pct}%`,
            background: "linear-gradient(90deg, #0b6b8a 0%, #16a34a 100%)",
          }}
        />
      </div>
      <div className="mt-3 flex items-center gap-2 overflow-x-auto pb-1">
        {Array.from({ length: safeTotal }).map((_, idx) => {
          const status = statuses[idx] ?? "unanswered";
          const active = idx === currentIndex;
          const bookmarked = bookmarkedIndices?.has(idx) ?? false;
          const colorCls = active
            ? "h-9 w-9 bg-[#095873] text-white shadow-sm"
            : status === "correct"
              ? "h-8 w-8 bg-[#16a34a] text-white"
              : status === "wrong"
                ? "h-8 w-8 bg-[#e53935] text-white"
                : status === "answered"
                  ? "h-8 w-8 bg-[#0b6b8a]/25 text-[#095873] dark:text-cyan-200"
                  : "h-8 w-8 bg-muted text-muted-foreground";

          return (
            <button
              key={idx}
              type="button"
              onClick={() => onSelect(idx)}
              aria-label={`Question ${idx + 1} of ${safeTotal}, ${active ? "current" : status}`}
              className={`rn-tactile-btn relative inline-flex shrink-0 items-center justify-center rounded-full text-xs font-bold type-numerical ${colorCls}`}
            >
              {idx + 1}
              {bookmarked && (
                <span
                  aria-hidden="true"
                  className="absolute right-0 top-0 h-2 w-2 rounded-full bg-[#f59e0b]"
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
