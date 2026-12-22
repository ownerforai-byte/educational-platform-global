"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUp, Bot, MessageCircleQuestion, RotateCcw, Sparkles, X } from "lucide-react";
import { postPlatformGuideMessage } from "@/lib/api/platform-guide";

type ChatLine = { role: "user" | "assistant"; content: string };
type View = "home" | "thread";

/** Greeting reply — shown only after the visitor asks their first question. */
const GREETING = "Hi — I'm Verner AI, and this platform's guide. Ask me anything…";

const SUGGESTIONS = [
  "What can I study here?",
  "Explain Newton's second law simply",
  "How do I solve quadratic equations?",
  "Give me a trick to balance chemical equations",
];

/**
 * Free public guide for the landing page — a compact corner widget.
 * Same fuel as the old embedded chat: postPlatformGuideMessage transcript
 * with a suggestion-first home view, typing state, error line, and
 * auto-scrolling thread. The greeting is never shown proactively — it is
 * sent as the first reply only after the visitor asks something.
 */
export function VisitorGuideWidget() {
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<View>("home");
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lines, setLines] = useState<ChatLine[]>([]);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const greetedRef = useRef(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    if (!open || view !== "thread") return;
    const el = scrollRef.current;
    if (el && typeof el.scrollTo === "function") {
      el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
    }
  }, [lines, sending, error, open, view]);

  const send = useCallback(
    async (override?: string) => {
      const text = (override ?? input).trim();
      if (!text || sending) return;
      setInput("");
      setError(null);
      setView("thread");
      // Decide the greeting OUTSIDE the state updater: StrictMode invokes
      // updaters twice, so reading/flipping the ref inside would drop it.
      const shouldGreet = !greetedRef.current;
      greetedRef.current = true;
      setLines((prev) => {
        const withUser: ChatLine[] = [...prev, { role: "user", content: text }];
        return shouldGreet
          ? [...withUser, { role: "assistant", content: GREETING }]
          : withUser;
      });
      setSending(true);
      try {
        const { reply } = await postPlatformGuideMessage(text);
        setLines((prev) => [...prev, { role: "assistant", content: reply }]);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not reach the guide. Try again.");
      } finally {
        setSending(false);
      }
    },
    [input, sending],
  );

  const startFresh = useCallback(() => {
    setLines([]);
    greetedRef.current = false;
    setError(null);
    setInput("");
    setView("home");
  }, []);

  return (
    <div className="fixed right-3 bottom-safe-panel z-[45] flex flex-col items-end gap-2 sm:right-4">
      {open && (
        <div
          id="visitor-guide-panel"
          role="dialog"
          aria-label="Verner AI public guide"
          className="flex max-h-[min(calc(100dvh-9rem),30rem)] w-[min(calc(100vw-1rem),24rem)] flex-col overflow-hidden rounded-2xl border border-dashed border-emerald-700/40 bg-card shadow-2xl shadow-emerald-950/20 dark:border-emerald-400/30"
        >
          {/* ── Header ── */}
          <header className="flex shrink-0 items-center justify-between gap-2 border-b border-dashed border-emerald-700/30 bg-gradient-to-r from-emerald-500/10 via-card to-card px-3 py-2.5 dark:border-emerald-400/30">
            <div className="flex min-w-0 items-center gap-2">
              <span
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-600 to-teal-700 text-white shadow-sm"
                aria-hidden="true"
              >
                <Bot className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="flex items-center gap-1.5 text-[13px] font-extrabold tracking-[0.06em] text-foreground">
                  Verner AI
                  <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" aria-hidden="true" />
                </p>
                <p className="truncate text-[10px] text-muted-foreground">
                  Free public guide · quick answers
                </p>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              {view === "thread" ? (
                <>
                  <button
                    type="button"
                    onClick={() => setView("home")}
                    className="min-h-8 rounded-full border border-emerald-700/30 px-2.5 text-[10px] font-bold uppercase tracking-[0.1em] text-emerald-700 transition hover:bg-emerald-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:border-emerald-400/30 dark:text-emerald-300"
                  >
                    Suggestions
                  </button>
                  <button
                    type="button"
                    onClick={startFresh}
                    aria-label="Start a fresh conversation"
                    className="flex min-h-8 w-8 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </>
              ) : null}
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close guide"
                className="flex min-h-8 w-8 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </header>

          {/* ── Body ── */}
          {view === "home" ? (
            <div className="min-h-0 flex-1 overflow-y-auto px-3 py-3">
              {lines.length > 1 && (
                <button
                  type="button"
                  onClick={() => setView("thread")}
                  className="mt-2 min-h-8 rounded-full border border-emerald-700/30 px-2.5 text-[10px] font-bold uppercase tracking-[0.1em] text-emerald-700 transition hover:bg-emerald-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:border-emerald-400/30 dark:text-emerald-300"
                >
                  Resume chat
                </button>
              )}
              <p className="mb-2 mt-4 flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-widest text-muted-foreground">
                <Sparkles className="h-3 w-3 text-amber-500" aria-hidden="true" />
                Try asking
              </p>
              <div className="flex flex-col gap-1.5">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => void send(s)}
                    className="flex min-h-11 w-full items-center justify-between gap-2 rounded-xl border border-border bg-background px-3 py-2 text-left text-xs font-semibold text-foreground transition hover:border-emerald-600/50 hover:text-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:hover:border-emerald-400/50 dark:hover:text-emerald-300"
                  >
                    {s}
                    <MessageCircleQuestion className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div
              ref={scrollRef}
              className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain bg-muted/30 px-3 py-3 text-xs leading-relaxed"
              aria-live="polite"
            >
              {lines.map((line, i) => {
                const mine = line.role === "user";
                return (
                  <div key={`${line.role}-${i}`} className={`flex gap-2 ${mine ? "justify-end" : "justify-start"}`}>
                    {!mine && (
                      <span
                        className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-600 to-teal-700 text-white shadow-sm"
                        aria-hidden="true"
                      >
                        <Bot className="h-3.5 w-3.5" />
                      </span>
                    )}
                    <p
                      className={
                        mine
                          ? "max-w-[85%] rounded-2xl rounded-br-md bg-primary px-3 py-2 font-medium text-primary-foreground shadow-sm"
                          : "max-w-[85%] rounded-2xl rounded-tl-md border border-border bg-card px-3 py-2 text-foreground shadow-sm"
                      }
                    >
                      {line.content}
                    </p>
                  </div>
                );
              })}

              {sending && (
                <div className="flex gap-2">
                  <span
                    className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-600 to-teal-700 text-white shadow-sm"
                    aria-hidden="true"
                  >
                    <Bot className="h-3.5 w-3.5" />
                  </span>
                  <span
                    className="flex items-center gap-1.5 rounded-2xl rounded-tl-md border border-border bg-card px-3 py-2.5 shadow-sm"
                    aria-label="Veer is writing"
                  >
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary" style={{ animationDelay: "0ms" }} />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary" style={{ animationDelay: "150ms" }} />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary" style={{ animationDelay: "300ms" }} />
                  </span>
                </div>
              )}

              {error && (
                <p className="rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2 text-[11px] font-medium text-destructive">
                  {error}
                </p>
              )}
            </div>
          )}

          {/* ── Composer ── */}
          <form
            className="shrink-0 border-t border-dashed border-emerald-700/30 p-2 dark:border-emerald-400/30"
            onSubmit={(e) => {
              e.preventDefault();
              void send();
            }}
          >
            <div className="relative">
              <label className="sr-only" htmlFor="visitor-guide-input">
                Message
              </label>
              <input
                id="visitor-guide-input"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask me anything"
                maxLength={500}
                disabled={sending}
                className="min-h-11 w-full rounded-full border border-border bg-background pl-3.5 pr-12 text-xs text-foreground outline-none transition focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60"
              />
              <button
                type="submit"
                aria-label="Send"
                disabled={sending || !input.trim()}
                className="absolute right-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-primary text-primary-foreground transition hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-40"
              >
                <ArrowUp className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <p className="mt-1.5 px-1 text-[9px] font-medium text-muted-foreground">
              Concept answers only — no homework essays · Enter to send
            </p>
          </form>
        </div>
      )}

      {/* ── Trigger ── */}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label="Open Verner AI guide"
        aria-expanded={open}
        aria-controls="visitor-guide-panel"
        className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-emerald-600 to-teal-700 text-white shadow-xl shadow-emerald-950/25 transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-safe:hover:scale-105"
      >
        {open ? (
          <X className="h-6 w-6" aria-hidden="true" />
        ) : (
          <span className="relative" aria-hidden="true">
            <Bot className="h-6 w-6" />
            <Sparkles className="absolute -right-1.5 -top-1 h-3 w-3 text-amber-300" />
          </span>
        )}
      </button>
    </div>
  );
}