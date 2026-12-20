"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { ArrowRight, ClipboardX } from "lucide-react";
import { listPracticeAttempts, type PracticeAttempt } from "@/features/practice/history";
import { buildMistakeEntries } from "@/features/practice/mistakes";
import { LIVE_STATS_EVENT } from "@/lib/hooks/use-live-stats";

const NO_ATTEMPTS: PracticeAttempt[] = [];

function useAttempts(): PracticeAttempt[] {
  return useSyncExternalStore(
    (notify) => {
      window.addEventListener(LIVE_STATS_EVENT, notify);
      return () => window.removeEventListener(LIVE_STATS_EVENT, notify);
    },
    listPracticeAttempts,
    () => NO_ATTEMPTS,
  );
}

export default function MistakeBankPage() {
  const entries = buildMistakeEntries(useAttempts());

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6 px-3 py-6 sm:px-4 sm:py-8">
      <header>
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-primary">Practice</p>
        <h1 className="mt-1 flex items-center gap-2 text-2xl font-black tracking-tight sm:text-3xl">
          <ClipboardX className="h-6 w-6 text-primary" aria-hidden="true" />
          Mistake bank
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Every question you answered wrong in a practice set on this device, with the correct answer and
          its explanation. Newest first; repeated questions appear once.
        </p>
      </header>

      {entries.length === 0 ? (
        <section className="rounded-2xl border border-border bg-card p-8 text-center">
          <h2 className="text-base font-bold">No mistakes recorded yet</h2>
          <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
            Finish a practice set: every wrong answer lands here with the correct answer and explanation.
          </p>
          <Link
            href="/practice"
            className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-sm font-bold text-primary-foreground"
          >
            Start practising
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </section>
      ) : (
        <>
          <p className="text-sm font-bold">{entries.length} to revisit</p>
          <ol className="space-y-2">
            {entries.map((entry) => (
              <li key={entry.prompt}>
                <article className="rounded-2xl border border-border bg-card px-4 py-3">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                    {[entry.subjectLabel, entry.topic].filter(Boolean).join(" · ")}
                  </p>
                  <h2 className="mt-1 text-sm font-bold leading-snug">{entry.prompt}</h2>
                  <p className="mt-2 text-sm text-destructive">
                    {entry.chosen ? `Your answer: ${entry.chosen}` : "You did not answer this question"}
                  </p>
                  <p className="text-sm font-medium text-primary">Correct answer: {entry.answer}</p>
                  {entry.explanation ? (
                    <p className="mt-1 text-sm text-muted-foreground">{entry.explanation}</p>
                  ) : null}
                </article>
              </li>
            ))}
          </ol>
        </>
      )}

      <Link
        href="/practice/history"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-foreground"
      >
        Practice history
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    </div>
  );
}
