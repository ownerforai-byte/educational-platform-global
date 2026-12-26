"use client";

import { useEffect, useMemo, useState } from "react";
import { RefreshCw } from "lucide-react";
import { CommunitySubnav } from "@/features/community/community-subnav";
import { Button } from "@/components/ui/button";
import {
  fetchCommunityModelSets,
  type CommunityModelSetItem,
} from "@/lib/api/community";
import { renderNoteHtml } from "@/lib/content/pipeline";
import { ensureMathDelimiters } from "@/lib/content/katex";
import { cn } from "@/lib/utils";

const SUBJECT_FILTERS = [
  { slug: "all", label: "All subjects" },
  { slug: "physics", label: "Physics" },
  { slug: "chemistry", label: "Chemistry" },
  { slug: "biology", label: "Biology" },
  { slug: "mathematics", label: "Mathematics" },
  { slug: "english", label: "English" },
  { slug: "nepali", label: "Nepali" },
] as const;

const CLASS_FILTERS = [
  { slug: "all", label: "All classes" },
  { slug: "class-11", label: "Class 11" },
  { slug: "class-12", label: "Class 12" },
] as const;

function ModelSetText({ content, className = "" }: { content: string; className?: string }) {
  const html = useMemo(() => renderNoteHtml(ensureMathDelimiters(content)), [content]);
  return <div className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}

export function CommunityModelSetsView() {
  const [kind, setKind] = useState<"cee" | "neb">("cee");
  const [subject, setSubject] = useState<string>("all");
  const [classLevel, setClassLevel] = useState<string>("all");
  const [reloadTick, setReloadTick] = useState(0);
  const [openAnswers, setOpenAnswers] = useState<Record<string, boolean>>({});
  const [state, setState] = useState<{
    loading: boolean;
    items: CommunityModelSetItem[];
    total: number;
    error: string | null;
  }>({
    loading: true,
    items: [],
    total: 0,
    error: null,
  });

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const data = await fetchCommunityModelSets({
          kind,
          subject,
          classLevel,
          limit: 100,
        });
        if (!active) return;
        setState({
          loading: false,
          items: data.items ?? [],
          total: data.total ?? 0,
          error: null,
        });
      } catch (err) {
        if (!active) return;
        setState({
          loading: false,
          items: [],
          total: 0,
          error: err instanceof Error ? err.message : "Could not load model sets.",
        });
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [kind, subject, classLevel, reloadTick]);

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-3 py-4 sm:px-6 lg:flex-row">
      <CommunitySubnav active="sets" />

      <main className="min-w-0 flex-1 space-y-4">
        <header className="overflow-hidden rounded-xl bg-[#0B6B8A] px-4 py-4 text-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-lg font-bold tracking-tight">CEE &amp; NEB Model Sets</h1>
              <p className="mt-0.5 text-xs text-white/85">
                Continuously generated Class 11 &amp; 12 entrance MCQs and solved board questions.
              </p>
            </div>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => setReloadTick((n) => n + 1)}
              className="gap-1.5 border-white/30 bg-white/15 text-white hover:bg-white/25 hover:text-white"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden />
              Refresh
            </Button>
          </div>
          <div className="mt-3 flex gap-2">
            {(["cee", "neb"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setKind(tab)}
                className={cn(
                  "rounded-full px-3.5 py-1.5 text-xs font-bold uppercase tracking-wide transition-colors",
                  kind === tab
                    ? "bg-white text-[#0B6B8A]"
                    : "bg-white/15 text-white hover:bg-white/25",
                )}
              >
                {tab === "cee" ? "CEE Sets" : "NEB Sets"}
              </button>
            ))}
          </div>
        </header>

        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {SUBJECT_FILTERS.map((opt) => (
              <button
                key={opt.slug}
                type="button"
                onClick={() => setSubject(opt.slug)}
                className={cn(
                  "rounded-full border px-3 py-1 text-xs font-semibold transition-colors",
                  subject === opt.slug
                    ? "border-[#0B6B8A] bg-[#0B6B8A] text-white"
                    : "border-border bg-card text-muted-foreground hover:text-foreground",
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {CLASS_FILTERS.map((opt) => (
              <button
                key={opt.slug}
                type="button"
                onClick={() => setClassLevel(opt.slug)}
                className={cn(
                  "rounded-full border px-2.5 py-0.5 text-[11px] font-semibold transition-colors",
                  classLevel === opt.slug
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border bg-card text-muted-foreground hover:text-foreground",
                )}
              >
                {opt.label}
              </button>
            ))}
            {!state.loading && (
              <span className="ml-auto text-xs text-muted-foreground">
                {state.total} {state.total === 1 ? "set" : "sets"}
              </span>
            )}
          </div>
        </div>

        {state.error && (
          <div
            role="alert"
            className="flex items-center justify-between gap-3 rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-700"
          >
            <span>{state.error}</span>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => setReloadTick((n) => n + 1)}
            >
              Retry
            </Button>
          </div>
        )}

        {state.loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((idx) => (
              <div key={idx} className="h-32 animate-pulse rounded-xl border border-border bg-muted/40" />
            ))}
          </div>
        ) : state.items.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
            No {kind.toUpperCase()} model sets match this filter yet. Try switching subject or class.
          </div>
        ) : (
          <div className="space-y-3">
            {state.items.map((item, idx) => {
              const revealed = Boolean(openAnswers[item.id]);
              return (
                <article
                  key={item.id}
                  className="space-y-3 rounded-xl border border-border bg-card p-4 shadow-sm"
                >
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold text-muted-foreground">
                    <span className="rounded-full bg-[#0B6B8A]/10 px-2 py-0.5 uppercase text-[#0B6B8A]">
                      {item.kind}
                    </span>
                    <span className="rounded-full bg-muted px-2 py-0.5 capitalize text-foreground">
                      {item.subject}
                    </span>
                    <span className="rounded-full bg-muted px-2 py-0.5">
                      {item.classLevel === "class-11"
                        ? "Class 11"
                        : item.classLevel === "class-12"
                          ? "Class 12"
                          : "NEB +2"}
                    </span>
                    <span className="tabular-nums">#{idx + 1}</span>
                    {item.createdAt && (
                      <span className="ml-auto text-[11px] font-normal">
                        {item.createdAt.slice(0, 10)}
                      </span>
                    )}
                  </div>

                  <ModelSetText content={item.question} className="text-sm font-medium [&_p]:my-1" />

                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        setOpenAnswers((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                      }
                    >
                      {revealed ? "Hide Answer & Explanation" : "Show Answer & Explanation"}
                    </Button>
                    {item.model && (
                      <span className="text-[11px] text-muted-foreground">{item.model}</span>
                    )}
                  </div>

                  {revealed && (
                    <div className="space-y-2 rounded-lg border border-emerald-200 bg-emerald-50/60 p-3 text-sm dark:border-emerald-900 dark:bg-emerald-950/30">
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-wide text-emerald-700 dark:text-emerald-400">
                          Answer
                        </p>
                        <ModelSetText content={item.answer} className="mt-0.5 [&_p]:my-1" />
                      </div>
                      {item.explanation && (
                        <div>
                          <p className="text-[11px] font-bold uppercase tracking-wide text-emerald-700 dark:text-emerald-400">
                            Explanation
                          </p>
                          <ModelSetText content={item.explanation} className="mt-0.5 [&_p]:my-1" />
                        </div>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
