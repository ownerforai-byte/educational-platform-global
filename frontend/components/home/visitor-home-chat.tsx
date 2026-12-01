"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUp, Bot, Sparkles } from "lucide-react";
import { postPlatformGuideMessage } from "@/lib/api/platform-guide";

type ChatLine = { role: "user" | "assistant"; content: string };

const OPENING =
  "Hi — I'm Veer AI. Ask me anything — I'll keep it short and simple.";

const SUGGESTIONS = [
  "What can I study here?",
  "How do the plans work?",
  "Explain Newton's second law simply",
  "What are Veer sparks?",
];

/**
 * Visitor chat on the public landing page — free, text-only Veer guide.
 * Redesigned: console-style header with live status, quick-question chips,
 * auto-scroll transcript, typing indicator, and a pill composer.
 */
export function VisitorHomeChat() {
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lines, setLines] = useState<ChatLine[]>([
    { role: "assistant", content: OPENING },
  ]);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (el && typeof el.scrollTo === "function") el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [lines, sending, error]);

  async function send(rawText?: string) {
    const text = (rawText ?? input).trim();
    if (!text || sending) return;
    setInput("");
    setError(null);
    setLines((prev) => [...prev, { role: "user", content: text }]);
    setSending(true);
    try {
      const { reply } = await postPlatformGuideMessage(text);
      setLines((prev) => [...prev, { role: "assistant", content: reply }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not reach the chat. Try again.");
    } finally {
      setSending(false);
    }
  }

  return (
    <section
      aria-label="Chat with AI"
      className="mx-auto flex w-full max-w-xl flex-col overflow-hidden rounded-3xl border border-border bg-card text-left shadow-xl shadow-black/5"
    >
      {/* ── Console header ── */}
      <div className="relative overflow-hidden border-b border-border bg-gradient-to-br from-emerald-600 via-emerald-600 to-teal-700 px-5 py-4 text-white">
        <div className="flex items-center gap-3">
          <span className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/25" aria-hidden="true">
            <Bot className="h-6 w-6" />
            <span className="absolute -bottom-0.5 -right-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-white">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
            </span>
          </span>
          <div className="min-w-0">
            <h2 className="flex items-center gap-2 text-base font-extrabold leading-tight">
              Veer
              <span className="rounded-full bg-white/20 px-2 py-0.5 text-[9px] font-bold uppercase tracking-widest text-white/90">
                Live
              </span>
            </h2>
            <p className="truncate text-xs font-medium text-white/80">
              Quick answers · free · text only
            </p>
          </div>
        </div>
      </div>

      {/* ── Transcript ── */}
      <div
        ref={scrollRef}
        className="min-h-64 max-h-96 space-y-4 overflow-y-auto bg-muted/30 px-4 py-4 text-sm leading-relaxed [background-image:radial-gradient(circle,hsl(var(--border))_1px,transparent_1px)] [background-size:18px_18px]"
        aria-live="polite"
      >
        {lines.map((line, i) => {
          const mine = line.role === "user";
          return (
            <div key={`${line.role}-${i}`} className={`flex gap-2.5 ${mine ? "justify-end" : "justify-start"}`}>
              {!mine && (
                <span
                  className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-600 to-teal-700 text-white shadow-sm"
                  aria-hidden="true"
                >
                  <Bot className="h-4 w-4" />
                </span>
              )}
              <p
                className={
                  mine
                    ? "max-w-[85%] rounded-2xl rounded-br-md bg-primary px-3.5 py-2.5 font-medium text-primary-foreground shadow-sm"
                    : "max-w-[85%] rounded-2xl rounded-tl-md border border-border bg-card px-3.5 py-2.5 text-foreground shadow-sm"
                }
              >
                {line.content}
              </p>
            </div>
          );
        })}

        {sending && (
          <div className="flex gap-2.5">
            <span
              className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-600 to-teal-700 text-white shadow-sm"
              aria-hidden="true"
            >
              <Bot className="h-4 w-4" />
            </span>
            <span className="flex items-center gap-1.5 rounded-2xl rounded-tl-md border border-border bg-card px-4 py-3 shadow-sm" aria-label="Veer is writing">
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary" style={{ animationDelay: "0ms" }} />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary" style={{ animationDelay: "150ms" }} />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary" style={{ animationDelay: "300ms" }} />
            </span>
          </div>
        )}

        {error && (
          <p className="rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive">
            {error}
          </p>
        )}

        {/* Quick questions — shown until the visitor sends a message */}
        {lines.length <= 1 && !sending && (
          <div className="pt-1">
            <p className="mb-2 flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-widest text-muted-foreground">
              <Sparkles className="h-3 w-3 text-amber-500" aria-hidden="true" />
              Try asking
            </p>
            <div className="flex flex-wrap gap-2">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => void send(s)}
                  className="min-h-9 rounded-full border border-border bg-card px-3.5 text-xs font-semibold text-foreground transition hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ── Composer ── */}
      <form
        className="border-t border-border bg-card p-3"
        onSubmit={(e) => {
          e.preventDefault();
          void send();
        }}
      >
        <div className="relative">
          <label className="sr-only" htmlFor="visitor-home-chat">
            Message
          </label>
          <input
            id="visitor-home-chat"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask me anything"
            maxLength={500}
            disabled={sending}
            className="min-h-12 w-full rounded-full border border-border bg-background pl-4 pr-14 text-sm text-foreground outline-none transition focus-visible:ring-2 focus-visible:ring-ring"
          />
          <button
            type="submit"
            aria-label="Send"
            disabled={sending || !input.trim()}
            className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-primary text-primary-foreground transition hover:bg-primary/90 disabled:opacity-40"
          >
            <ArrowUp className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <p className="mt-2 px-1 text-[10px] font-medium text-muted-foreground">
          Concept answers only — no homework essays · Enter to send
        </p>
      </form>
    </section>
  );
}
