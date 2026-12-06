"use client";

/**
 * Universal clock block for the header: the exact time at the visitor's place
 * (their browser time zone) with a zone label, ticking once a minute. Uses the
 * minute-bucketed `useClientClock` so hydration is deterministic and only one
 * interval runs per mounted clock.
 *
 * The zone label comes from Intl with the resolved time zone, so it is correct
 * anywhere in the world ("14:05 NPT", "08:20 GMT+1").
 */
import { useClientClock } from "@/lib/hooks/use-client-clock";

function zoneLabel(date: Date): string {
  try {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
    if (zone === "UTC") return "UTC";
    // Asia/Kathmandu -> Kathmandu; keep it short and upper-case.
    const tail = zone.split("/").pop() || zone;
    if (tail === "Kathmandu") return "NPT";
    return tail.replace(/_/g, " ").slice(0, 10).toUpperCase();
  } catch {
    return "UTC";
  }
}

export function HeaderClock({ className = "" }: { className?: string }) {
  const now = useClientClock();
  // Server / first paint: render nothing rather than a wrong time.
  if (!now) return null;
  const time = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
  const label = zoneLabel(now);
  return (
    <div
      className={`hidden sm:flex flex-col items-center justify-center rounded-lg bg-muted/60 px-2 py-0.5 leading-tight ${className}`}
      title={`Local time${label ? ` (${label})` : ""}`}
      aria-label={`Local time ${time} ${label}`}
    >
      <span className="text-[11px] font-bold text-foreground tabular-nums">{time}</span>
      <span className="text-[9px] font-medium uppercase tracking-wide text-muted-foreground">{label}</span>
    </div>
  );
}
