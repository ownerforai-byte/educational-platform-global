"use client";

import { useState } from "react";
import { Loader2, RefreshCw, WifiOff } from "lucide-react";
import type { NebPriorityEntry, NebTopicFile } from "@/lib/core/neb-class-11";
import { NebClass11Doc } from "@/components/content/neb-class-11-doc";
import { useNebChapter } from "@/lib/notes-repository";

export function NebClass11DocLoader({
  subject,
  unitId,
  topicSlug,
  previous,
  next,
}: {
  subject: string;
  unitId: string;
  topicSlug: string;
  previous?: NebPriorityEntry;
  next?: NebPriorityEntry;
}) {
  const [retryKey, setRetryKey] = useState(0);
  const { chapter, loading, offlineUncached, error } = useNebChapter(subject, unitId, retryKey);

  if (loading) {
    return (
      <div className="flex min-h-[240px] flex-col items-center justify-center gap-3 rounded-2xl border border-border/60 bg-card p-8 text-sm text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin text-primary" />
        <span>Loading NEB Class 11 study sheet...</span>
      </div>
    );
  }

  if (offlineUncached) {
    return (
      <div
        role="status"
        className="mx-auto max-w-xl rounded-2xl border border-amber-500/40 bg-amber-500/10 p-6 text-center space-y-3"
      >
        <WifiOff className="mx-auto h-7 w-7 text-amber-600 dark:text-amber-400" />
        <h2 className="text-base font-bold text-foreground">Chapter not available offline</h2>
        <p className="text-xs leading-relaxed text-muted-foreground">
          You&apos;re offline and this NEB Class 11 chapter hasn&apos;t been saved on your device yet.
          Connect to the internet once to open it — after that, it stays available offline.
        </p>
        <button
          type="button"
          onClick={() => setRetryKey((k) => k + 1)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-2 text-xs font-semibold text-primary-foreground hover:opacity-90"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Retry
        </button>
      </div>
    );
  }

  const rawTopic = chapter?.topics?.find((t) => {
    const slug = typeof t.topicSlug === "string" ? t.topicSlug : "";
    return slug === topicSlug;
  });

  if (!rawTopic) {
    return (
      <div
        role="status"
        className="mx-auto max-w-xl rounded-2xl border border-border/70 bg-card p-6 text-center space-y-3"
      >
        <h2 className="text-base font-bold text-foreground">Study sheet unavailable</h2>
        <p className="text-xs leading-relaxed text-muted-foreground">
          {error?.message || "Could not load this NEB Class 11 topic right now."}
        </p>
        <button
          type="button"
          onClick={() => setRetryKey((k) => k + 1)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-2 text-xs font-semibold text-primary-foreground hover:opacity-90"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Retry
        </button>
      </div>
    );
  }

  return (
    <NebClass11Doc
      data={rawTopic as unknown as NebTopicFile}
      previous={previous}
      next={next}
    />
  );
}
