"use client";

import { Pause, Play } from "lucide-react";

export function QuizPauseOverlay({
  onResume,
  onExit,
}: {
  onResume: () => void;
  onExit: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-6 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Quiz paused"
      onClick={event => {
        if (!(event.target as Element).closest("button")) onResume();
      }}
    >
      <div className="rn-card-elevated w-full max-w-sm p-6 text-center">
        <div className="mx-auto mb-3 inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#0b6b8a]/15 text-[#0b6b8a]">
          <Pause className="h-7 w-7" />
        </div>
        <h3 className="text-xl font-bold">Quiz Paused</h3>
        <p className="mt-1.5 text-sm text-muted-foreground">
          The timer is paused. Tap anywhere to resume.
        </p>
        <button
          type="button"
          onClick={onResume}
          className="rn-tactile-btn mt-5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#0b6b8a] text-sm font-bold text-white"
        >
          <Play className="h-4 w-4" />
          Resume Quiz
        </button>
        <button
          type="button"
          onClick={onExit}
          className="mt-2 inline-flex h-10 w-full items-center justify-center rounded-xl text-sm font-semibold text-[#e53935]"
        >
          Exit Quiz
        </button>
      </div>
    </div>
  );
}
