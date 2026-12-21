"use client";

import { Clock, Pause, Play, X } from "lucide-react";

export function formatQuizClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function QuizHeaderBar({
  title,
  remainingSec,
  totalSec,
  paused = false,
  onClose,
  onTogglePause,
}: {
  title: string;
  remainingSec: number;
  totalSec: number;
  paused?: boolean;
  onClose: () => void;
  onTogglePause?: () => void;
}) {
  const urgent =
    remainingSec > 0 &&
    (remainingSec <= 59 || (totalSec > 0 && remainingSec / totalSec < 0.15));
  const fraction = totalSec > 0 ? Math.max(0, Math.min(1, remainingSec / totalSec)) : 1;
  const radius = 8;
  const circ = 2 * Math.PI * radius;

  return (
    <div className="rn-quiz-hero-bg rounded-t-2xl px-3 py-3 text-white shadow-sm">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close quiz"
          className="rn-tactile-btn inline-flex h-10 w-10 items-center justify-center rounded-full hover:bg-white/15"
        >
          <X className="h-5 w-5" />
        </button>
        <h2 className="flex-1 truncate text-center text-base font-bold">{title}</h2>
        {onTogglePause ? (
          <button
            type="button"
            onClick={onTogglePause}
            aria-label={paused ? "Resume quiz" : "Pause quiz"}
            className="rn-tactile-btn inline-flex h-10 w-10 items-center justify-center rounded-full hover:bg-white/15"
          >
            {paused ? <Play className="h-5 w-5" /> : <Pause className="h-5 w-5" />}
          </button>
        ) : (
          <div className="w-10" />
        )}
      </div>

      {totalSec > 0 && (
        <div className="mt-2 flex justify-end px-1">
          <div
            className={`inline-flex items-center gap-2 rounded-full border border-white/30 px-3 py-1 text-sm font-extrabold type-numerical ${
              urgent ? "bg-[#e53935]" : "bg-white/20"
            }`}
          >
            <Clock className="h-4 w-4" />
            <span>{formatQuizClock(remainingSec)}</span>
            <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
              <circle
                cx="10"
                cy="10"
                r={radius}
                fill="none"
                stroke="rgba(255,255,255,0.28)"
                strokeWidth="2.5"
              />
              <circle
                cx="10"
                cy="10"
                r={radius}
                fill="none"
                stroke="#ffffff"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeDasharray={circ}
                strokeDashoffset={circ * (1 - fraction)}
                transform="rotate(-90 10 10)"
              />
            </svg>
          </div>
        </div>
      )}
    </div>
  );
}
