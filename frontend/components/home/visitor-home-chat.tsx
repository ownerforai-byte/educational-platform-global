"use client";

import { useState } from "react";
import { Bot, Send, UserRound } from "lucide-react";
import { postPlatformGuideMessage } from "@/lib/api/platform-guide";

type ChatLine = { role: "user" | "assistant"; content: string };

export function VisitorHomeChat() {
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lines, setLines] = useState<ChatLine[]>([]);

  async function send(overrideText?: string) {
    const text = (overrideText ?? input).trim();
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

  const hasActivity = lines.length > 0 || sending || Boolean(error);

  return (
    <section
      aria-label="Chat with AI"
      className="mx-auto w-full max-w-xl overflow-hidden rounded-xl border border-border bg-card text-left shadow-sm"
    >
      <div className="flex items-center justify-between border-b border-border bg-muted/30 px-4 py-3">
        <div>
          <h2 className="text-sm font-bold text-foreground">Chat with AI</h2>
          <p className="text-xs text-muted-foreground">Quick answers · free · text only</p>
        </div>
        <span className="rounded-md border border-border bg-background px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
          Veer Guide
        </span>
      </div>

      {hasActivity && (
        <div className="max-h-80 space-y-3 overflow-y-auto border-b border-border bg-background px-4 py-4 text-sm leading-relaxed">
          {lines.map((line, i) => {
            const mine = line.role === "user";
            return (
              <article
                key={`${line.role}-${i}`}
                className={`flex items-start gap-2.5 ${mine ? "flex-row-reverse" : "flex-row"}`}
              >
                <span
                  className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                    mine ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"
                  }`}
                  aria-hidden="true"
                >
                  {mine ? <UserRound className="h-3.5 w-3.5" /> : <Bot className="h-3.5 w-3.5" />}
                </span>
                <div className={`max-w-[85%] ${mine ? "items-end" : "items-start"} flex flex-col gap-1`}>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                    {mine ? "You" : "Veer AI"}
                  </span>
                  <p
                    className={
                      mine
                        ? "rounded-xl rounded-tr-sm bg-primary px-3.5 py-2 text-primary-foreground"
                        : "rounded-xl rounded-tl-sm border border-border bg-muted/40 px-3.5 py-2 text-foreground"
                    }
                  >
                    {line.content}
                  </p>
                </div>
              </article>
            );
          })}
          {sending && (
            <article className="flex items-start gap-2.5">
              <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-muted text-foreground" aria-hidden="true">
                <Bot className="h-3.5 w-3.5" />
              </span>
              <div className="flex flex-col gap-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Veer AI</span>
                <p className="rounded-xl rounded-tl-sm border border-border bg-muted/40 px-3.5 py-2 text-muted-foreground">
                  Writing a reply…
                </p>
              </div>
            </article>
          )}
          {error && <p className="text-xs font-medium text-destructive">{error}</p>}
        </div>
      )}

      <form
        className="flex items-center gap-2 bg-card p-3"
        onSubmit={(e) => {
          e.preventDefault();
          void send();
        }}
      >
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
          className="min-h-11 flex-1 rounded-lg border border-border bg-background px-3.5 text-sm text-foreground outline-none transition-colors focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring"
        />
        <button
          type="submit"
          disabled={sending || !input.trim()}
          className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-bold text-primary-foreground transition hover:bg-primary/90 disabled:opacity-50"
        >
          <Send className="h-4 w-4" aria-hidden="true" />
          Send
        </button>
      </form>
    </section>
  );
}
