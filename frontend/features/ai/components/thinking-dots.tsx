"use client";

import { cn } from "@/lib/utils";

interface ThinkingDotsProps {
  className?: string;
}

/** Smooth 3-dot wave indicator using GPU-composited CSS keyframes (`rn-thinking-dot`). */
export function ThinkingDots({ className }: ThinkingDotsProps) {
  return (
    <span className={cn("inline-flex items-center gap-1.5", className)} aria-hidden>
      <span
        className="rn-thinking-dot h-1.5 w-1.5 rounded-full bg-primary"
        style={{ animationDelay: "0ms" }}
      />
      <span
        className="rn-thinking-dot h-1.5 w-1.5 rounded-full bg-violet-500"
        style={{ animationDelay: "180ms" }}
      />
      <span
        className="rn-thinking-dot h-1.5 w-1.5 rounded-full bg-amber-500"
        style={{ animationDelay: "360ms" }}
      />
    </span>
  );
}
