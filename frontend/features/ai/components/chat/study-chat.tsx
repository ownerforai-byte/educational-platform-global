"use client";

import Link from "next/link";
import { useState, useRef, useEffect, useCallback, useMemo } from "react";
import {
  Bot,
  Send,
  Square,
  Loader2,
  Sparkles,
  BookOpen,
  FlaskConical,
  MessageSquareText,
  ArrowRight,
  History,
  Wand2,
  AlertCircle,
} from "lucide-react";
import {
  chat,
  guestChat,
  streamChat,
  getChatHistory,
  clearChatHistory,
  enhancePrompt,
} from "@/lib/api/ai";
import { recordAccountChatTurn } from "@/features/ai/account-chat";
import { AiStatusDot } from "@/components/ai/ai-status-dot";
import { VoiceMicButton } from "@/components/ai/voice-mic-button";
import { useVoiceInput } from "@/lib/hooks/use-voice-input";
import { VOICE_AUTO_SEND_MS } from "@/lib/chat/silence-trigger";
import { PLATFORM_SYSTEM_PROMPT } from "@/lib/ai/prompts";
import { useReplyType, getReplyTypeInfo, FloatingReplyTypeChips } from "@/features/ai/reply-types";
import {
  useStudyWidget,
  getStudyWidgetInfo,
  formatObjectiveSpacing,
  StudyWidgetSelector,
} from "@/features/ai/study-widgets";
import { ThinkingDots } from "../thinking-dots";
import { MathMarkdown } from "@/components/content/math-markdown";
import { StepCards } from "@/components/chat/step-cards";
import { splitStepBlocks } from "@/lib/content/steps-blocks";
import type { AIChatMessage } from "@/types/api";
import { useSession } from "@/features/auth/hooks/use-session";
import { isOwnerEmail } from "@/lib/owner";

const SUGGESTIONS = [
  { icon: BookOpen, label: "Explain photosynthesis simply", text: "Explain photosynthesis simply, with why plants need it." },
  { icon: FlaskConical, label: "What is a mole in chemistry?", text: "What is a mole in chemistry? Explain it like I'm new." },
  { icon: Sparkles, label: "Make me a physics study plan", text: "Make me a short weekly study plan for Class 11 physics." },
  { icon: MessageSquareText, label: "Newton's laws with examples", text: "Explain Newton's three laws using everyday examples." },
];

/**
 * This console's OWN history session (owner 2026-10-27: "all chat interfaces
 * save their chat history to their own history"). It must never write to the
 * shared "default" session — that one belongs to the general AI studio chat,
 * and sharing it mixed this console's thread with the studio's history.
 */
const HISTORY_SESSION = "lab-study-chat";

const STUDY_THINKING_LINES = [
  "Thinking…",
  "Extracting…",
  "Contemplating…",
  "Musing…",
  "Pondering…",
  "Reflecting…",
  "Gathering the ideas in conceptual order…",
];

export function StudyChat({ compact = false }: { compact?: boolean }) {
  const { user, isLoading } = useSession();
  const isLoggedIn = !!user;
  const isProUser = !isLoading && !!user && ((user as { plan?: string }).plan === "plus" || (user as { plan?: string }).plan === "pro" || isOwnerEmail(user.email));
  const [messages, setMessages] = useState<AIChatMessage[]>([
    { role: "system", content: PLATFORM_SYSTEM_PROMPT },
  ]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [replyType, setReplyType] = useReplyType();
  const [studyWidget, setStudyWidget] = useStudyWidget();
  const abortRef = useRef<AbortController | null>(null);
  const voiceSendRef = useRef<(spoken: string) => void>(() => {});
  const {
    supported: voiceSupported,
    listening: voiceListening,
    interim: voiceInterim,
    start: voiceStart,
    stop: voiceStop,
  } = useVoiceInput({
    onError: (message) => setError(message),
    autoSendMs: VOICE_AUTO_SEND_MS,
    onComplete: (spoken) => voiceSendRef.current(spoken),
  });
  // Live server phase ("Researching the topic…", "Continuing the answer…").
  // The stream opens before the web research, so the wait is explained.
  const [streamPhase, setStreamPhase] = useState<string | null>(null);
  const [thinkIdx, setThinkIdx] = useState(0);
  const [enhancing, setEnhancing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [restoredCount, setRestoredCount] = useState<number | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const historyLoadedRef = useRef(false);

  // Rotate the thinking words while a reply is generating.
  useEffect(() => {
    if (!sending) return;
    const id = setInterval(
      () => setThinkIdx((i) => (i + 1) % STUDY_THINKING_LINES.length),
      2600,
    );
    return () => clearInterval(id);
  }, [sending]);

  // Restore the signed-in user's persisted conversation once per mount.
  useEffect(() => {
    if (!isLoggedIn || historyLoadedRef.current) return;
    historyLoadedRef.current = true;
    getChatHistory(HISTORY_SESSION, 200)
      .then(({ messages }) => {
        if (!messages.length) return;
        setMessages((prev) => [
          ...prev,
          ...messages.map((m) => ({ role: m.role, content: m.content }) as AIChatMessage),
        ]);
        setRestoredCount(messages.length);
      })
      .catch(() => {
        // History unavailable (table not migrated yet / offline) — fresh chat is fine.
      });
  }, [isLoggedIn]);

  const visibleMessages = messages.filter((m) => m.role !== "system");
  // Splitting every assistant reply on each render (composer keystrokes
  // re-render the whole thread) is a long task on long threads; memoize so
  // segments are recomputed only when the message list actually changes.
  // Filtered exactly like visibleMessages so indices stay aligned.
  const visibleSegments = useMemo(
    () =>
      messages
        .filter((m) => m.role !== "system")
        .map((m) => (m.role === "assistant" ? splitStepBlocks(m.content) : null)),
    [messages],
  );
  // The empty-state hero + suggestions show until the student sends a message.
  const hasStarted = visibleMessages.length > 0;

  const sendMessage = async (textOverride?: string) => {
    const text = (textOverride ?? input).trim();
    if (!text || sending) return;

    const userMsg: AIChatMessage = { role: "user", content: text };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setSending(true);
    setError(null);
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      let accumulated = "";
      const figs = new Map<
        number,
        { prompt: string; caption?: string; status: "pending" | "done" | "failed"; url?: string }
      >();
      const figureBlocks = (): string =>
        [...figs.values()]
          .map((f) =>
            f.status === "done" && f.url
              ? `\n\n![${f.caption || "Veer-drawn figure"}](${f.url})\n\n\n\n\n\n`
              : f.status === "pending"
                ? "\n\n*🎨 Veer is drawing a figure…*"
                : "",
          )
          .join("");
      const paint = () => {
        const full = accumulated + figureBlocks();
        setMessages((prev) => {
          const updated = [...prev];
          updated[updated.length - 1] = { role: "assistant", content: full };
          return updated;
        });
      };
      setMessages((prev) => [...prev, { role: "assistant", content: "" }]);

      // Reply-type instruction rides right after the system prompt (never
      // persisted — re-injected fresh on every send).
      const payload: AIChatMessage[] = [
        ...messages.slice(0, 1),
        {
          role: "developer",
          content: `${getReplyTypeInfo(replyType).instruction}\n\n${getStudyWidgetInfo(studyWidget).instruction}`,
        },
        ...messages.slice(1),
        userMsg,
      ];

      for await (const chunk of streamChat(payload, undefined, { isGuest: !isLoggedIn, signal: controller.signal })) {
        if (typeof chunk === "string") {
          accumulated += chunk;
          setStreamPhase(null);
        } else if ("phase" in chunk) {
          setStreamPhase(chunk.label ?? null);
          continue;
        } else if ("continuing" in chunk) {
          setStreamPhase(chunk.label ?? "Continuing the answer…");
          continue;
        } else if ("imageStart" in chunk) {
          figs.set(chunk.imageStart, { prompt: chunk.prompt, caption: chunk.caption, status: "pending" });
        } else if ("imageSuccess" in chunk) {
          const f = figs.get(chunk.imageSuccess);
          if (f) { f.status = "done"; f.url = chunk.url; }
        } else if ("imageFailed" in chunk) {
          const f = figs.get(chunk.imageFailed);
          if (f) f.status = "failed";
        }
        paint();
      }
      if (isLoggedIn) {
        recordAccountChatTurn(HISTORY_SESSION, [
          { role: "user", content: text },
          { role: "assistant", content: accumulated + figureBlocks() },
        ]).catch(() => {});
      }
    } catch (e: any) {
      if (controller.signal.aborted) {
        // Stop pressed: keep the partial answer, drop an empty bubble, and put
        // the unanswered prompt back in the composer (sendMessage cleared it).
        setMessages((prev) => {
          const last = prev[prev.length - 1];
          return last?.role === "assistant" && !last.content.trim() ? prev.slice(0, -2) : prev;
        });
        setInput(text);
        return;
      }
      const errText =
        e.message?.includes("429") || e.message?.includes("limit reached")
          ? "Message limit reached. Sign in to continue."
          :              e.status === 402 ||
              e.message?.includes("Insufficient") ||
              e.message?.includes("402") ||
              e.message?.includes("free message")
            ? "Veer chat is for signed-in members. Sign in to continue."
            : "Something went wrong. Please try again.";
      setError(errText);
    } finally {
      if (abortRef.current === controller) abortRef.current = null;
      setSending(false);
      setStreamPhase(null);
    }
  };

  voiceSendRef.current = (spoken: string) => {
    if (sending) {
      setInput((prev) => (prev.trim() ? `${prev.trim()} ${spoken}` : spoken));
      return;
    }
    void sendMessage([input.trim(), spoken].filter(Boolean).join(" "));
  };

  /** Rewrite the drafted prompt into a sharper study question before sending. */
  const handleEnhance = async () => {
    const text = input.trim();
    if (!text || sending || enhancing) return;
    setEnhancing(true);
    setError(null);
    try {
      const { prompt } = await enhancePrompt(text);
      if (prompt) setInput(prompt);
    } catch {
      setError("Could not enhance right now — your original prompt is kept.");
    } finally {
      setEnhancing(false);
      inputRef.current?.focus();
    }
  };

  const clearChat = () => {
    setMessages([{ role: "system", content: PLATFORM_SYSTEM_PROMPT }]);
    setError(null);
    setRestoredCount(null);
    if (isLoggedIn) clearChatHistory(HISTORY_SESSION).catch(() => {});
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  if (isLoading) return null;
  if (!isProUser) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center bg-card p-6 text-center">
        <AlertCircle className="mb-3 h-10 w-10 text-amber-500" />
        <h3 className="mb-1 text-lg font-bold">Pro &amp; Plus only</h3>
        <p className="mb-4 text-sm text-muted-foreground max-w-xs mx-auto">
          The AI chat widget is a Pro/Plus feature. Upgrade your plan to keep using Veer.
        </p>
        <Link href="/login" className="inline-flex items-center gap-1.5 rounded-lg border border-primary bg-primary text-primary-foreground px-4 py-2 text-sm font-semibold hover:bg-primary/90 transition-colors">
          Upgrade plan <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    );
  }

  return (
    <div className="flex h-[calc(100vh-9rem)] flex-col rounded-2xl border border-border bg-card overflow-hidden">
      {/* Header */}
      <div className="flex items-center gap-3 px-3 py-2 border-b border-border bg-muted/40 shrink-0">
        <div className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center">
          <Bot className="h-5 w-5 text-primary" />
        </div>
        <div className="flex-1 min-w-0">
          <h2 className="text-xs font-bold leading-none">Veer</h2>
          <p className="text-[10px] text-muted-foreground mt-1 flex items-center gap-1.5">
            <AiStatusDot />
            Answers + points you to notes, labs &amp; PYQs
          </p>
        </div>
        {isLoggedIn && (
          <button
            onClick={clearChat}
            disabled={sending || enhancing}
            className="h-8 w-8 rounded-lg border border-border bg-card flex items-center justify-center text-muted-foreground hover:text-foreground hover:border-primary/50 transition-colors"
            title="New chat — clears your saved history for this device session"
            aria-label="New chat (clear history)"
          >
            <History className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-5">
        {!hasStarted && (
          <div className="max-w-2xl mx-auto space-y-6 pt-6">
            <div className="text-center">
              <div className="mx-auto w-14 h-14 rounded-2xl bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center shadow-lg shadow-primary/20 mb-3">
                <Sparkles className="h-7 w-7 text-white" />
              </div>
              <h2 className="text-lg font-bold">Learn with Veer</h2>
              <p className="text-xs text-muted-foreground mt-1">
                Ask anything about Class 11 &amp; 12 science — I&apos;ll explain it and send you to the right notes.
              </p>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              {SUGGESTIONS.map((s) => {
                const Icon = s.icon;
                return (
                  <button
                    key={s.text}
                    onClick={() => sendMessage(s.text)}
                    disabled={sending}
                    className="group flex items-start gap-3 rounded-xl border border-border p-3.5 text-left hover:border-primary/50 hover:bg-primary/5 transition-all"
                  >
                    <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                      <Icon className="h-4 w-4 text-primary" />
                    </div>
                    <span className="text-xs font-medium group-hover:text-foreground">{s.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="max-w-2xl mx-auto space-y-4">
          {restoredCount !== null && restoredCount > 0 && (
            <div className="flex justify-center">
              <span className="rounded-full border border-border/60 bg-muted/40 px-3 py-1 text-[10px] font-medium text-muted-foreground">
                Restored {restoredCount} earlier message{restoredCount === 1 ? "" : "s"} from your history
              </span>
            </div>
          )}
          {visibleMessages.map((m, i) => (
            <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
              <div
                className={
                  m.role === "user"
                    ? "max-w-[85%] rounded-2xl bg-primary px-4 py-2.5 text-sm leading-relaxed text-primary-foreground"
                    : "w-full min-w-0 text-foreground"
                }
              >
                {m.role === "user" ? (
                  <p className="whitespace-pre-wrap">{m.content}</p>
                ) : (
                  <article aria-label="Study briefing" className="overflow-hidden rounded-xl border border-border/90 bg-card">
                    <header className="flex items-center justify-between gap-2 border-b border-border/80 bg-muted/40 px-3.5 py-2">
                      <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
                        Study briefing
                      </p>
                      <p className="text-[8px] font-semibold uppercase tracking-[0.16em] text-muted-foreground/80">
                        Organised for learning
                      </p>
                    </header>
                    <div className="space-y-2 px-4 py-4 sm:px-5">
                      {(visibleSegments[i] ?? []).map((segment, j) =>
                        segment.kind === "steps" ? (
                          <StepCards key={j} steps={segment.steps} />
                        ) : (
                          <MathMarkdown
                            key={j}
                            content={
                              studyWidget === "objective"
                                ? formatObjectiveSpacing(segment.text)
                                : segment.text
                            }
                            className={
                              studyWidget === "objective"
                                ? "chat-reading objective-mcq-spacing"
                                : "chat-reading"
                            }
                          />
                        ),
                      )}
                    </div>
                  </article>
                )}
              </div>
            </div>
          ))}

          {sending && (
            <div className="flex justify-start">
              <div className="bg-muted rounded-2xl px-4 py-2.5 flex items-center gap-2.5 text-xs text-muted-foreground">
                <ThinkingDots />
                <span>{streamPhase ?? STUDY_THINKING_LINES[thinkIdx]}</span>
              </div>
            </div>
          )}

          {error && (
            <div className="flex justify-center">
              <div className="text-xs text-red-500 bg-red-500/10 rounded-lg px-3 py-2">{error}</div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>
      </div>

      {/* Input */}
      <div className="border-t border-border px-4 sm:px-6 py-3 shrink-0">
        {/* FLOATING REPLY TYPES: rise while typing, fade when the draft empties. */}
        <StudyWidgetSelector
          value={studyWidget}
          onChange={setStudyWidget}
          className="max-w-2xl mx-auto"
        />
        <FloatingReplyTypeChips
          visible={input.trim().length > 0 && !sending}
          value={replyType}
          onChange={setReplyType}
          className="max-w-2xl mx-auto"
        />
        <div className="max-w-2xl mx-auto flex gap-2">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask about notes, formulas, labs, past questions…"
            disabled={sending}
            className="flex-1 h-10 rounded-xl border border-border bg-background px-3 text-xs placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 disabled:opacity-50"
          />
          <button
            onClick={handleEnhance}
            disabled={!input.trim() || sending || enhancing}
            className="h-10 w-10 rounded-xl border border-primary/40 bg-primary/10 text-primary flex items-center justify-center hover:bg-primary/20 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
            title="Enhance my prompt — rewrite it into a sharper study question"
            aria-label="Enhance prompt"
          >
            {enhancing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wand2 className="h-4 w-4" />}
          </button>
          <VoiceMicButton
            supported={voiceSupported}
            listening={voiceListening}
            interim={voiceInterim}
            onStart={voiceStart}
            onStop={voiceStop}
            disabled={sending}
          />
          {sending ? (
            <button
              onClick={() => abortRef.current?.abort()}
              className="h-10 px-3.5 rounded-xl bg-destructive text-destructive-foreground flex items-center justify-center hover:opacity-90 transition-opacity"
              aria-label="Stop reply"
              title="Stop the reply"
            >
              <Square className="h-3.5 w-3.5 fill-current" />
            </button>
          ) : (
            <button
              onClick={() => sendMessage()}
              disabled={!input.trim()}
              className="h-10 px-3.5 rounded-xl bg-primary text-primary-foreground flex items-center justify-center hover:opacity-90 disabled:opacity-50 transition-opacity"
              aria-label="Send message"
            >
              <Send className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
