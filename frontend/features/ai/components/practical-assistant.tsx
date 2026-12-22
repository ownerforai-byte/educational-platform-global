"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Atom,
  BookOpen,
  Check,
  Copy,
  Dna,
  FlaskConical,
  History,
  Languages,
  Plus,
  Send,
  Square,
  Sigma,
  Sparkles,
  Wand2,
} from "lucide-react";
import { MathMarkdown } from "@/components/content/math-markdown";
import { StepCards } from "@/components/chat/step-cards";
import { splitStepBlocks } from "@/lib/content/steps-blocks";
import {
  enhancePrompt,
  getChatHistory,
  getChatSessions,
  streamChat,
  type ChatSession,
} from "@/lib/api/ai";
import { recordAccountChatTurn } from "@/features/ai/account-chat";
import type { AIChatMessage } from "@/types/api";
import {
  readGuestCount,
  writeGuestCount,
  GUEST_DAILY_LIMIT,
} from "@/lib/ai/guest-quota";
import { useSession } from "@/features/auth/hooks/use-session";
import { PLATFORM_SYSTEM_PROMPT } from "@/lib/ai/prompts";
import { recordAiSparkUse } from "@/components/ai/ai-spark-badge";
import { AiToolShell } from "@/components/ai/ai-tool-shell";
import { PracticalExperiment } from "@/lib/practical-syllabus";
import { SubjectSlug } from "@/types/content";
import { useReplyType, getReplyTypeInfo, FloatingReplyTypeChips } from "@/features/ai/reply-types";
import {
  useStudyWidget,
  getStudyWidgetInfo,
  formatObjectiveSpacing,
  StudyWidgetSelector,
} from "@/features/ai/study-widgets";

/**
 * PRACTICAL ASSISTANT — per-experiment Verner AI tutor.
 *
 * Every practical experiment gets its own private chat history so students can
 * ask questions about that specific experiment without mixing with subject or
 * general Veer conversations:
 *
 *   · server histories are namespaced `pract:<subject>:<experiment>:<id>`
 *   · signed-out threads mirror to their own localStorage key per experiment
 *
 * This gives students individual, saveable conversation history for each
 * experiment they study — just like the subject classrooms do, but scoped to
 * one experiment at a time.
 */

const SUBJECT_ICONS = {
  atom: Atom,
  book: BookOpen,
  dna: Dna,
  flask: FlaskConical,
  languages: Languages,
  sigma: Sigma,
} satisfies Record<string, typeof Atom>;

type PracticalSubject = {
  slug: string;
  name: string;
};

function parseStoredThread(raw: string | null): AIChatMessage[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const out: AIChatMessage[] = [];
    for (const item of parsed) {
      if (!item || typeof item !== "object") continue;
      const role = (item as { role?: unknown }).role;
      const content = (item as { content?: unknown }).content;
      if ((role === "user" || role === "assistant") && typeof content === "string") {
        out.push({ role, content });
      }
    }
    return out;
  } catch {
    return [];
  }
}

function practicalSessionPrefix(subject: string, experiment: string): string {
  return `pract:${subject}:${experiment}:`;
}

function newPracticalSession(subject: string, experiment: string): string {
  return `${practicalSessionPrefix(subject, experiment)}t-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

function practicalThreadKey(subject: string, experiment: string): string {
  return `neb_practical_thread_${subject}_${experiment}`;
}

function practicalSessionKey(subject: string, experiment: string): string {
  return `neb_practical_session_${subject}_${experiment}`;
}

interface PracticalAssistantProps {
  experiment: PracticalExperiment;
  subjectSlug: string;
  subjectName: string;
}

export function PracticalAssistant({
  experiment,
  subjectSlug,
  subjectName,
}: PracticalAssistantProps) {
  const { user, isLoading } = useSession();
  const isLoggedIn = !!user;
  const Icon = (SUBJECT_ICONS as Record<string, typeof Atom>)[subjectSlug] || SUBJECT_ICONS.atom;

  const [messages, setMessages] = useState<AIChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const [streaming, setStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [enhancing, setEnhancing] = useState(false);
  const [guestCount, setGuestCount] = useState(0);

  // ── Private history for THIS experiment only ─────────────────────────
  const [sessionName, setSessionName] = useState<string>(() =>
    newPracticalSession(subjectSlug, experiment.title.slice(0, 40)),
  );
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [restored, setRestored] = useState(false);
  const [replyType, setReplyType] = useReplyType();
  const [studyWidget, setStudyWidget] = useStudyWidget();

  const sessionRef = useRef(sessionName);
  useEffect(() => {
    sessionRef.current = sessionName;
  }, [sessionName]);
  const streamRef = useRef<HTMLDivElement>(null);
  const historyLoadedRef = useRef(false);

  const messageSegments = useMemo(
    () =>
      messages.map((m) =>
        m.role === "assistant" ? splitStepBlocks(m.content) : null,
      ),
    [messages],
  );

  const refreshSessions = useCallback(async () => {
    if (!isLoggedIn) return;
    try {
      const prefix = practicalSessionPrefix(subjectSlug, experiment.title.slice(0, 40));
      const { sessions: list } = await getChatSessions(prefix);
      setSessions(list);
    } catch {
      /* sidebar simply stays empty */
    }
  }, [subjectSlug, experiment.title, isLoggedIn]);

  // Restore: guests read their own device thread; signed-in users read only
  // this experiment's saved conversations.
  useEffect(() => {
    if (isLoading || restored) return;
    let cancelled = false;
    void Promise.resolve().then(() => {
      if (cancelled) return;
      if (!isLoggedIn) {
        setGuestCount(readGuestCount());
        const key = practicalThreadKey(subjectSlug, experiment.title.slice(0, 40));
        try {
          const restoredMessages = parseStoredThread(localStorage.getItem(key));
          if (restoredMessages.length) setMessages(restoredMessages);
        } catch {
          /* storage blocked — start fresh */
        }
        setRestored(true);
        return;
      }
      if (historyLoadedRef.current) return;
      historyLoadedRef.current = true;
      setRestored(true);
      try {
        const active =
          localStorage.getItem(practicalSessionKey(subjectSlug, experiment.title.slice(0, 40))) ||
          newPracticalSession(subjectSlug, experiment.title.slice(0, 40));
        setSessionName(active);
        sessionRef.current = active;
        void getChatHistory(active, 200)
          .then(({ messages: restoredMsgs }) => {
            if (!cancelled && restoredMsgs.length) {
              setMessages(restoredMsgs.map((m) => ({ role: m.role, content: m.content })));
            }
          })
          .catch(() => {});
        void refreshSessions();
      } catch {
        /* storage blocked — the session still works for this visit */
      }
    });
    return () => {
      cancelled = true;
    };
  }, [isLoggedIn, isLoading, subjectSlug, experiment.title, refreshSessions, restored]);

  // Signed-out mirror: keep the thread on this device, per experiment.
  useEffect(() => {
    if (isLoggedIn || !restored) return;
    try {
      const key = practicalThreadKey(subjectSlug, experiment.title.slice(0, 40));
      if (messages.length === 0) {
        localStorage.removeItem(key);
      } else {
        localStorage.setItem(key, JSON.stringify(messages));
      }
    } catch {
      /* storage blocked */
    }
  }, [isLoggedIn, messages, restored, subjectSlug, experiment.title]);

  const startNewChat = () => {
    const id = newPracticalSession(subjectSlug, experiment.title.slice(0, 40));
    setSessionName(id);
    sessionRef.current = id;
    try {
      localStorage.setItem(
        practicalSessionKey(subjectSlug, experiment.title.slice(0, 40)),
        id,
      );
    } catch {
      /* storage blocked — the session still works for this visit */
    }
    setMessages([]);
    setError(null);
    setHistoryOpen(false);
  };

  const openSession = (name: string) => {
    setSessionName(name);
    sessionRef.current = name;
    try {
      localStorage.setItem(
        practicalSessionKey(subjectSlug, experiment.title.slice(0, 40)),
        name,
      );
    } catch {
      /* storage blocked */
    }
    setHistoryOpen(false);
    setError(null);
    void getChatHistory(name, 200)
      .then(({ messages: restored }) =>
        setMessages(restored.map((m) => ({ role: m.role, content: m.content }))),
      )
      .catch(() => {});
  };

  const handleEnhance = async () => {
    const text = input.trim();
    if (!text || enhancing) return;
    setEnhancing(true);
    try {
      const { prompt } = await enhancePrompt(text);
      setInput(prompt);
    } catch {
      /* keep the original question */
    } finally {
      setEnhancing(false);
    }
  };

  const handleSend = async (text?: string) => {
    const content = (text ?? input).trim();
    if (!content || sending) return;
    if (!isLoggedIn && guestCount >= GUEST_DAILY_LIMIT) {
      setError(
        "You've used all your free practical messages for today. Sign in to keep asking and save your history.",
      );
      return;
    }

    const targetSession = sessionRef.current;
    const userMsg: AIChatMessage = { role: "user", content };
    const outbound = [...messages, userMsg];
    setMessages(outbound);
    setInput("");
    setSending(true);
    setError(null);
    const controller = new AbortController();
    abortRef.current = controller;

    let liveAcc = "";
    let sawToken = false;
    let liveRemaining: number | null = null;
    let lastPaint = 0;
    const paintLive = (force: boolean) => {
      const now = Date.now();
      if (!force && now - lastPaint < 40) return;
      lastPaint = now;
      setMessages((prev) => {
        const next = [...prev];
        const last = next[next.length - 1];
        if (last?.role === "assistant") {
          next[next.length - 1] = { role: "assistant", content: liveAcc };
        }
        return next;
      });
    };

    try {
      const experimentContext = `
You are Veer, the NEB Practical Lab Tutor on Ravikisan's Veer platform. The student is studying this specific experiment right now:

**Experiment:** ${experiment.title}
**Aim:** ${experiment.aim}

Answer the student's question in the context of this experiment. Reference the aim, apparatus, procedure, observations, calculations, or precautions when relevant. Be precise about experimental technique, measurements, safety, and NEB marking expectations. Show working steps clearly. If the student asks something outside this experiment, briefly answer then steer back to what matters for their practical record.
`.trim();

      const payload: AIChatMessage[] = [
        { role: "system", content: `${PLATFORM_SYSTEM_PROMPT}\n\n${experimentContext}` },
        {
          role: "developer",
          content: `${getReplyTypeInfo(replyType).instruction}\n\n${getStudyWidgetInfo(studyWidget).instruction}`,
        },
        ...outbound,
      ];

      for await (const chunk of streamChat(payload, undefined, {
        session: targetSession,
        isGuest: !isLoggedIn,
        signal: controller.signal,
      })) {
        if (typeof chunk === "string") {
          if (!sawToken) {
            sawToken = true;
            liveAcc = chunk;
            setStreaming(true);
            setMessages((prev) => [...prev, { role: "assistant", content: chunk }]);
          } else {
            liveAcc += chunk;
            paintLive(false);
          }
        } else if (
          typeof chunk === "object" &&
          chunk !== null &&
          "remaining" in chunk &&
          typeof chunk.remaining === "number"
        ) {
          liveRemaining = chunk.remaining;
        }
      }

      if (!liveAcc.trim()) {
        throw new Error("No reply received. Please try again.");
      }
      paintLive(true);
      setStreaming(false);

      if (isLoggedIn) {
        try {
          const saved = await recordAccountChatTurn(targetSession, [
            { role: "user", content },
            { role: "assistant", content: liveAcc },
          ]);
          if (!saved.ok) setError("Your answer could not be saved to history.");
          else void refreshSessions();
        } catch {
          setError("Your answer could not be saved to history.");
        }
      } else {
        const used =
          liveRemaining !== null
            ? Math.min(GUEST_DAILY_LIMIT, Math.max(0, GUEST_DAILY_LIMIT - liveRemaining))
            : Math.min(GUEST_DAILY_LIMIT, guestCount + 1);
        writeGuestCount(used);
        setGuestCount(used);
      }
      recordAiSparkUse();
    } catch (err: unknown) {
      if (controller.signal.aborted) {
        if (sawToken) {
          paintLive(true);
        } else {
          setMessages((prev) => (prev[prev.length - 1]?.role === "user" ? prev.slice(0, -1) : prev));
          setInput(content);
        }
        return;
      }
      const msg =
        err instanceof Error && err.message
          ? err.message
          : `Couldn't reach the practical tutor. Please try again.`;
      setError(msg);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "I hit a connection difficulty — please try again, or rephrase the question.",
        },
      ]);
    } finally {
      if (abortRef.current === controller) abortRef.current = null;
      setSending(false);
      setStreaming(false);
    }
  };

  const handleCopy = async (index: number, content: string) => {
    try {
      await navigator.clipboard.writeText(content);
    } catch {
      /* clipboard unavailable */
    }
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const shortTitle = experiment.title.length > 50
    ? experiment.title.slice(0, 50) + "…"
    : experiment.title;

  const starters = [
    { label: "Procedure", text: `Walk me through the step-by-step procedure for "${shortTitle}" and explain why each step matters.` },
    { label: "Observation", text: `What should I observe during this experiment? What are the key readings to record in my practical file?` },
    { label: "Calculation", text: `Show me how to calculate the final result for "${shortTitle}" with units and significant figures.` },
    { label: "Precautions", text: `What are the most common errors students make in this experiment and how to avoid them?` },
  ];

  return (
    <AiToolShell
      icon={Icon}
      title={`${subjectName} Practical`}
      description={`Ask Veer about "${shortTitle}" — your personal practical lab tutor`}
      accent="border-primary/30 bg-primary/5 text-primary"
      current={`/practical/${subjectSlug}`}
    >
    <div className="flex min-h-0 w-full flex-col gap-4">
      {/* ── Action bar ──────────────────────────────────────────── */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-primary/30 bg-primary/5 p-3 sm:p-4">
        <p className="flex min-w-0 items-center gap-1.5 text-[11px] text-muted-foreground">
          <Sparkles className="h-3 w-3 shrink-0 text-primary" aria-hidden="true" />
          Your questions about this experiment — saved separately from your other chats.
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setHistoryOpen((v) => !v)}
            aria-expanded={historyOpen}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border-2 border-border/80 bg-background px-3 text-[11px] font-semibold text-foreground transition hover:border-primary/50"
          >
            <History className="h-3.5 w-3.5" />
            History
          </button>
          <button
            type="button"
            onClick={startNewChat}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-primary px-3 text-[11px] font-semibold text-primary-foreground transition hover:opacity-90"
          >
            <Plus className="h-3.5 w-3.5" />
            New chat
          </button>
        </div>
      </div>

      {/* ── Private history drawer (this experiment only) ─────── */}
      {isLoggedIn && historyOpen && (
        <div className="rounded-2xl border-2 border-border/80 bg-card p-4">
          <p className="text-[11px] font-semibold text-muted-foreground">
            Saved conversations for this experiment
          </p>
          {sessions.length === 0 ? (
            <p className="mt-2 text-[11px] text-muted-foreground">
              Nothing saved yet — your conversations appear here automatically.
            </p>
          ) : (
            <div className="mt-2 max-h-56 space-y-1 overflow-y-auto">
              {sessions.map((s) => (
                <button
                  key={s.session}
                  type="button"
                  onClick={() => openSession(s.session)}
                  className={`block w-full rounded-xl border px-3 py-2 text-left text-[11px] transition ${
                    s.session === sessionName
                      ? "border-primary/50 bg-primary/5"
                      : "border-border/60 hover:border-primary/40"
                  }`}
                >
                  <span className="block truncate font-semibold">
                    {s.preview || "Untitled conversation"}
                  </span>
                  <span className="mt-0.5 block text-[10px] text-muted-foreground">
                    {s.messages} message{s.messages === 1 ? "" : "s"}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── Starters (empty thread) ───────────────────────────── */}
      {messages.length === 0 && (
        <div className="flex flex-wrap gap-2">
          {starters.map((starter) => (
            <button
              key={starter.label}
              type="button"
              onClick={() => handleSend(starter.text)}
              disabled={sending || (!isLoggedIn && guestCount >= GUEST_DAILY_LIMIT)}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-2xl border border-primary/30 bg-primary/5 px-4 py-2 text-left text-[11px] font-semibold text-foreground transition hover:opacity-80 disabled:opacity-50"
            >
              <span className="text-[10px] font-bold uppercase text-primary">
                {starter.label}
              </span>
              <span className="max-w-[260px] truncate">{starter.text}</span>
            </button>
          ))}
        </div>
      )}

      {/* ── Thread ─────────────────────────────────────────────── */}
      <div ref={streamRef} className="min-w-0 space-y-4">
        {messages.map((message, index) => (
          <div
            key={index}
            className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={
                message.role === "user"
                  ? "max-w-[85%] min-w-0 rounded-2xl bg-primary px-4 py-3 text-[13px] text-primary-foreground [overflow-wrap:anywhere]"
                  : "min-w-0 w-full"
              }
            >
              {message.role === "assistant" ? (
                <article aria-label="Practical briefing" className="overflow-hidden rounded-xl border border-border/90 bg-card shadow-[0_1px_0_hsl(var(--border)/0.6)]">
                  <header className="flex items-center justify-between gap-2 border-b border-border/80 bg-muted/40 px-3.5 py-2">
                    <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
                      Practical briefing
                    </p>
                    <p className="text-[8px] font-semibold uppercase tracking-[0.16em] text-muted-foreground/80">
                      Organised for learning
                    </p>
                  </header>
                  <div className="space-y-2 px-4 py-4 sm:px-5">
                    {(messageSegments[index] ?? []).map((segment, segIndex) =>
                      segment.kind === "steps" ? (
                        <StepCards key={segIndex} steps={segment.steps} />
                      ) : (
                        <MathMarkdown
                          key={segIndex}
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
                    {!streaming && (
                      <button
                        type="button"
                        onClick={() => handleCopy(index, message.content)}
                        className="mt-1 inline-flex items-center gap-1 text-[10px] font-semibold text-muted-foreground transition hover:text-foreground"
                      >
                        {copiedIndex === index ? (
                          <>
                            <Check className="h-3 w-3" /> Copied
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" /> Copy
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </article>
              ) : (
                <p className="whitespace-pre-wrap">{message.content}</p>
              )}
            </div>
          </div>
        ))}

        {sending && !streaming && (
          <p className="text-[11px] italic text-muted-foreground">
            Practical tutor is thinking…
          </p>
        )}
      </div>

      {/* ── Error banner ───────────────────────────────────────── */}
      {error && (
        <p
          role="alert"
          className="rounded-2xl border border-destructive/40 bg-destructive/10 px-4 py-2.5 text-[11px] font-semibold text-destructive"
        >
          {error}
        </p>
      )}

      {/* ── Composer ───────────────────────────────────────────── */}
      {/* FLOATING REPLY TYPES: rise while typing, fade when the draft empties. */}
      <StudyWidgetSelector
        value={studyWidget}
        onChange={setStudyWidget}
      />
      <FloatingReplyTypeChips
        visible={input.trim().length > 0 && !sending}
        value={replyType}
        onChange={setReplyType}
      />
      <div className="rounded-2xl border-2 border-border/80 bg-card p-3">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              void handleSend();
            }
          }}
          rows={2}
          placeholder="Ask about this experiment…"
          className="w-full resize-none rounded-xl border-2 border-border/80 bg-background px-3 py-2 text-[13px] text-foreground placeholder:text-muted-foreground/60 focus:border-primary focus:outline-none"
        />
        <div className="mt-2 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleEnhance}
            disabled={enhancing || !input.trim()}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border-2 border-border/80 px-3 text-[11px] font-semibold text-muted-foreground transition hover:border-primary/50 hover:text-foreground disabled:opacity-50"
          >
            <Wand2 className="h-3.5 w-3.5" />
            {enhancing ? "Enhancing…" : "Enhance"}
          </button>
          {sending ? (
            <button
              type="button"
              onClick={() => abortRef.current?.abort()}
              aria-label="Stop reply"
              className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-destructive px-5 text-[11px] font-bold text-destructive-foreground transition hover:opacity-90"
            >
              <Square className="h-3.5 w-3.5 fill-current" />
              Stop
            </button>
          ) : (
            <button
              type="button"
              onClick={() => void handleSend()}
              disabled={!input.trim()}
              className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-primary px-5 text-[11px] font-bold text-white transition disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" />
              Ask
            </button>
          )}
        </div>
        {!isLoggedIn && (
          <p className="mt-2 text-[10px] text-muted-foreground">
            Free messages left today:{" "}
            {Math.max(0, GUEST_DAILY_LIMIT - guestCount)} — sign in for unlimited questions and your own saved history.
          </p>
        )}
      </div>
    </div>
    </AiToolShell>
  );
}
