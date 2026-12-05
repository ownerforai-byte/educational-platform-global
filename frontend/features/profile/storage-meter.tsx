"use client";

import { Progress } from "@/components/ui/progress";
import type { StorageInfo } from "@/lib/api/profile";
import { formatBytes } from "@/lib/api/profile";

export function StorageMeter({ storage }: { storage: StorageInfo }) {
  const pct = storage.unlimited
    ? 8
    : storage.limitBytes > 0
      ? Math.min(100, Math.round((storage.usedBytes / storage.limitBytes) * 100))
      : 0;

  return (
    <section className="rounded-2xl border border-border/60 bg-muted/20 p-4 sm:p-5">
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
          Profile storage
        </span>
        <span className="text-sm font-semibold tabular-nums text-card-foreground">
          {formatBytes(storage.usedBytes)}
          {storage.unlimited ? " · unlimited" : ` / ${formatBytes(storage.limitBytes)}`}
        </span>
      </div>
      {!storage.unlimited ? (
        <Progress value={pct} className="mt-3 h-2" indicatorClassName="bg-primary" />
      ) : null}
    </section>
  );
}
