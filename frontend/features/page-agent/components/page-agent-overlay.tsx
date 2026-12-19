"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowUp,
  Check,
  Globe,
  Loader2,
  RotateCw,
  Sparkles,
  X,
} from "lucide-react";
import { useSession } from "@/features/auth/hooks/use-session";
import { hasLevel } from "@/lib/core/access-level";
import { InteractiveMarkdown } from "@/components/content/interactive-markdown";
import { ThinkingDots } from "@/features/ai/components/thinking-dots";
import {
  useStudyWidget,
  getStudyWidgetInfo,
  StudyWidgetSelector,
} from "@/features/ai/study-widgets";
import { ClassificationTree } from "./classification-tree";
import { VoiceMicButton } from "@/components/ai/voice-mic-button";
import { useVoiceInput } from "@/lib/hooks/use-voice-input";
import { streamChat } from "@/lib/api/ai";
import type { AIChatMessage } from "@/types/api";
import { fetchPageAgent, errorStatus } from "../api";
import {
  clearPageAgentFrameForRoute,
  getPageAgentFrame,
  pageAgentSignature,
  resolvePageAgentContext,
  subscribePageAgentFrame,
  PAGE_AGENT_TEMPLATE_BADGE,
  type PageAgentContext,
  type PageAgentFrameOverride,
} from "../context";
import type {
  PageAgentChatTurn,
  PageAgentFact,
  PageAgentQuestion,
  PageAgentResponse,
  PageAgentSource,
} from "../types";

/**
 * Web Page Agent overlay — the floating context-aware agent the Android app
 * ships (`PageAgentOverlay.kt`), ported to the website's existing design
 * tokens. No theme controls (the website already owns theming): the pill and
 * panel use only the site's `bg-card`/`border-border`/`primary` utilities.
 *
 * Behaviour mirrors Android's `PageAgentViewModel`:
 * - opening fetches a merged briefing for the active page only;
 * - a route/frame change while open resets and refetches immediately;
 * - questions are interactive (pick to reveal, reveal toggle, ask follow-up);
 * - follow-ups run through `/api/ai/page-agent` with conversation history,
 *   falling back to the live `/api/ai` stream before the first token lands.
 */

interface FollowUpEntry {
  userPrompt: string;
  loading: boolean;
  streaming: boolean;
  headline: string;
  theory: string;
  summary: string;
  facts: PageAgentFact[];
  questions: PageAgentQuestion[];
  sources: PageAgentSource[];
  webSearchUsed: boolean;
  error: string | null;
}

const FACTS_HEADINGS: Record<PageAgentContext["template"], string> = {
  mcq: "Exam Traps & Quick Facts",
  periodic_table: "Periodic Trends & Element Data",
  study_notes: "Live Knowledge & Key Facts",
  formulas: "Core Formulas, Units & Cases",
  lab: "Principle, Apparatus & Precautions",
  general: "Live Knowledge & Key Facts",
};

function errorText(error: unknown, fallback: string): string {
  return error instanceof Error && error.message.trim() && error.message !== "Unauthorized"
    ? error.message
    : fallback;
}

/** Port of Android's `agentTreeMarkdown`: root title, THEORY first, then the
 * classification tree (summary branches + one branch per fact). */
export function agentTreeMarkdown(
  title: string,
  summary: string,
  factsHeading: string,
  facts: PageAgentFact[],
  theory = "",
): string {
  const lines: string[] = [`# ${title.replace(/\n/g, " ").trim()}`];
  if (theory.trim()) {
    lines.push("", "## Theory", "");
    for (const line of theory.split("\n")) {
      const lead = line.trimStart();
      lines.push(lead.startsWith("# ") ? `#${lead}` : line);
    }
  }
  if (summary.trim()) {
    lines.push("");
    for (const line of summary.split("\n")) {
      const lead = line.trimStart();
      lines.push(lead.startsWith("# ") ? `#${lead}` : line);
    }
  }
  if (facts.length > 0) {
    lines.push("", `## ${factsHeading}`, "");
    for (const fact of facts) {
      lines.push(`### ${fact.label.replace(/\n/g, " ").trim() || "Note"}`);
      if (fact.detail.trim()) lines.push(fact.detail.trim());
      lines.push("");
    }
  }
  return lines.join("\n");
}

function buildStreamPrompt(context: PageAgentContext, question: string): string {
  const ioeAllowed = [context.route, context.pageTitle, context.subject, context.topic, context.frameSummary]
    .filter(Boolean)
    .join(" ")
    .toLowerCase()
    .includes("ioe");
  const scopeLine = ioeAllowed
    ? "Scope: education only — NEB Class 11/12, CEE, and IOE (this is an IOE portal/related page). Show only education info/facts in that scope; never other boards/exams or non-education content."
    : "Scope: education only — NEB Class 11/12 and CEE. Show only education info/facts in that scope; IOE only on IOE portal/related pages, never other boards/exams or non-education content. If the question is outside NEB/CEE education scope, say so in one line and redirect to the closest in-scope study help instead of inventing facts.";
  const parts = [`I am studying the page "${context.pageTitle}"`];
  if (context.subject) parts.push(` (subject: ${context.subject})`);
  if (context.topic) parts.push(`, topic: ${context.topic}`);
  if (context.frameSummary) parts.push(`. On screen: ${context.frameSummary.slice(0, 300)}`);
  parts.push(
    `.\n\nQuestion: ${question}`,
    `\n\n${scopeLine}\n\nFormat the answer with THEORY FIRST, then a classification tree (like the app's tutor): begin with one '# ' line naming the topic, ` +
      "then a '## Theory' section teaching the root first (what it IS, the law/definition it rests on, then each idea it needs in the order it builds: mechanism, formula with units, conditions, exceptions, exam traps), " +
      "then '##' main classification branches and '###', '####', '#####' nested sub-branches where needed. Under every branch write short, " +
      "information-dense bullet notes (one idea each: definitions, formulas with units, examples, exceptions, exam traps). " +
      "Always write mathematical expressions, symbols, chemical equations, and formulas using valid LaTeX delimiters: $...$ inline and $$...$$ for display equations so KaTeX renders them cleanly. " +
      "Prefer more detail in compact bullets over long paragraphs. Never put the tree before the theory.",
  );
  return parts.join("");
}

function mergeBy<T>(existing: T[], incoming: T[], keyOf: (item: T) => string): T[] {
  const seen = new Set(existing.map(keyOf));
  return [...existing, ...incoming.filter((item) => {
    const key = keyOf(item);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  })];
}

function AgentBadge({ text, web = false }: { text: string; web?: boolean }) {
  return (
    <span
      className={
        web
          ? "inline-flex items-center gap-1 rounded-full border border-border bg-muted px-2 py-0.5 text-[10px] font-semibold text-muted-foreground"
          : "inline-flex items-center gap-1 rounded-full border border-primary/30 bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary"
      }
    >
      {web && <Globe className="h-3 w-3" aria-hidden />}
      {text}
    </span>
  );
}

function KnowledgeTree({
  title,
  theory = "",
  summary,
  factsHeading,
  facts,
  streaming = false,
}: {
  title: string;
  theory?: string;
  summary: string;
  factsHeading: string;
  facts: PageAgentFact[];
  streaming?: boolean;
}) {
  const usable = facts.filter((fact) => fact.label.trim() || fact.detail.trim());
  if (!theory.trim() && !summary.trim() && usable.length === 0) return null;
  const shortTitle = title.replace(/\n/g, " ").trim().slice(0, 80);
  const content =
    theory.trim() || usable.length > 0
      ? agentTreeMarkdown(shortTitle, summary, factsHeading, usable, theory)
      : summary;
  return <ClassificationTree markdown={content} streaming={streaming} />;
}

function QuestionsSection({
  questions,
  selected,
  revealed,
  onSelect,
  onToggleReveal,
  onAskFollowUp,
}: {
  questions: PageAgentQuestion[];
  selected: Record<number, number>;
  revealed: number[];
  onSelect: (questionIndex: number, optionIndex: number) => void;
  onToggleReveal: (questionIndex: number) => void;
  onAskFollowUp: (question: string) => void;
}) {
  if (questions.length === 0) return null;
  return (
    <div className="space-y-2">
      <p className="text-xs font-bold text-foreground">Questions, Answers &amp; Explanations</p>
      {questions.map((question, index) => {
        const options = question.options ?? [];
        const isMcq = options.length >= 2;
        const chosen = selected[index];
        const isRevealed = chosen !== undefined || revealed.includes(index);
        const correctIndex = question.correctIndex ?? 0;
        return (
          <article
            key={`${question.question}-${index}`}
            className="space-y-2 rounded-xl border border-border bg-background p-2.5"
          >
            <InteractiveMarkdown
              content={`Q${index + 1}. ${question.question}`}
              className="chat-reading [&_p]:my-0 [&_p]:text-xs [&_p]:font-semibold"
            />
            {isMcq && (
              <div className="space-y-1.5">
                {options.map((option, optionIndex) => {
                  const isSelected = chosen === optionIndex;
                  const isRight = optionIndex === correctIndex;
                  return (
                    <button
                      key={`${option}-${optionIndex}`}
                      type="button"
                      disabled={isRevealed}
                      onClick={() => onSelect(index, optionIndex)}
                      className={
                        isRevealed && isRight
                          ? "flex w-full items-start gap-2 rounded-lg border border-emerald-500 bg-emerald-500/10 px-2.5 py-1.5 text-left text-xs"
                          : isRevealed && isSelected
                            ? "flex w-full items-start gap-2 rounded-lg border border-destructive/60 bg-destructive/10 px-2.5 py-1.5 text-left text-xs"
                            : "flex w-full items-start gap-2 rounded-lg border border-border bg-background px-2.5 py-1.5 text-left text-xs transition hover:border-primary/50 disabled:cursor-default"
                      }
                    >
                      <span className="font-bold">{String.fromCharCode(65 + optionIndex)}.</span>
                      <span className="min-w-0 flex-1">{option}</span>
                      {isRevealed && isRight && <Check className="h-3.5 w-3.5 shrink-0 text-emerald-600" aria-hidden />}
                      {isRevealed && isSelected && !isRight && <X className="h-3.5 w-3.5 shrink-0 text-destructive" aria-hidden />}
                    </button>
                  );
                })}
              </div>
            )}
            {isRevealed && (question.answer.trim() || question.explanation.trim()) && (
              <div className="space-y-1 rounded-lg border border-border bg-muted/60 p-2">
                {question.answer.trim() && (
                  <p className="text-xs font-bold text-foreground">Answer: {question.answer}</p>
                )}
                {question.explanation.trim() && (
                  <InteractiveMarkdown
                    content={question.explanation}
                    className="chat-reading [&_p]:my-0 [&_p]:text-xs"
                  />
                )}
              </div>
            )}
            <div className="flex items-center justify-between gap-2">
              {!isRevealed ? (
                <button
                  type="button"
                  onClick={() => onToggleReveal(index)}
                  className="rounded-md px-2 py-1 text-xs font-semibold text-primary hover:bg-primary/10"
                >
                  {isMcq ? "Reveal Answer" : "Show Answer & Explanation"}
                </button>
              ) : (
                <span />
              )}
              <button
                type="button"
                onClick={() => onAskFollowUp(question.question)}
                className="rounded-md px-2 py-1 text-xs font-semibold text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                Ask follow-up
              </button>
            </div>
          </article>
        );
      })}
    </div>
  );
}

function SourcesSection({ sources }: { sources: PageAgentSource[] }) {
  if (sources.length === 0) return null;
  return (
    <div className="space-y-1.5">
      <p className="text-xs font-bold text-muted-foreground">Web Sources</p>
      {sources.map((source, index) => {
        const label = [source.displayLink, source.title].filter(Boolean).join(" · ");
        const clickable = source.url.startsWith("http");
        const row = (
          <>
            <Globe className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden />
            <span className="min-w-0 truncate">{label}</span>
          </>
        );
        return clickable ? (
          <a
            key={`${source.url}-${index}`}
            href={source.url}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2 rounded-lg bg-muted/60 px-2.5 py-1.5 text-xs text-muted-foreground hover:text-foreground"
          >
            {row}
          </a>
        ) : (
          <p
            key={`${source.url}-${index}`}
            className="flex items-center gap-2 rounded-lg bg-muted/60 px-2.5 py-1.5 text-xs text-muted-foreground"
          >
            {row}
          </p>
        );
      })}
    </div>
  );
}

export function PageAgentOverlay() {
  const pathname = usePathname();
  const { user, isLoading: sessionLoading } = useSession();
  const [open, setOpen] = useState(false);
  const [frame, setFrame] = useState<PageAgentFrameOverride | null>(() => getPageAgentFrame());
  const [documentTitle, setDocumentTitle] = useState<string | null>(null);

  const [loading, setLoading] = useState(false);
  const [streamingBriefing, setStreamingBriefing] = useState(false);
  const [streamPhase, setStreamPhase] = useState<string | null>(null);
  const [asking, setAsking] = useState(false);
  const [headline, setHeadline] = useState("");
  const [theory, setTheory] = useState("");
  const [summary, setSummary] = useState("");
  const [facts, setFacts] = useState<PageAgentFact[]>([]);
  const [questions, setQuestions] = useState<PageAgentQuestion[]>([]);
  const [sources, setSources] = useState<PageAgentSource[]>([]);
  const [webSearchUsed, setWebSearchUsed] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // The user id a 401 gate was raised for; a different signed-in user clears it.
  const [loginGateUserId, setLoginGateUserId] = useState<string | null>(null);
  const [selectedOptions, setSelectedOptions] = useState<Record<number, number>>({});
  const [revealedAnswers, setRevealedAnswers] = useState<number[]>([]);
  const [followUps, setFollowUps] = useState<FollowUpEntry[]>([]);
  const [followUpSelected, setFollowUpSelected] = useState<Record<string, number>>({});
  const [followUpRevealed, setFollowUpRevealed] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [inputNotice, setInputNotice] = useState<string | null>(null);
  const [studyWidget, setStudyWidget] = useStudyWidget();
  const studyWidgetRef = useRef(studyWidget);

  const context: PageAgentContext = useMemo(
    () => resolvePageAgentContext({ pathname, documentTitle, frameOverride: frame }),
    [pathname, documentTitle, frame],
  );
  const signature = pageAgentSignature(context);

  const signatureRef = useRef(signature);
  const contextRef = useRef(context);
  const openRef = useRef(open);
  const batchRef = useRef(1);
  const fetchedSignatureRef = useRef<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const bodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    signatureRef.current = signature;
    contextRef.current = context;
    studyWidgetRef.current = studyWidget;
  }, [signature, context, studyWidget]);
  useEffect(() => {
    openRef.current = open;
  }, [open]);

  const userIdRef = useRef<string | null>(null);
  const signedInRef = useRef(Boolean(user));
  useEffect(() => {
    userIdRef.current = user?.id ?? null;
    signedInRef.current = Boolean(user);
  }, [user]);

  const gateLogin = useCallback(() => {
    setLoginGateUserId(userIdRef.current ?? "__guest__");
  }, []);

  const needsLogin =
    !sessionLoading &&
    (!user || (loginGateUserId !== null && loginGateUserId === (user?.id ?? "__guest__")));

  // Document title settles after paint; route changes also clear frame state.
  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      setDocumentTitle(typeof document !== "undefined" ? document.title : null);
    });
    if (pathname) clearPageAgentFrameForRoute(pathname);
    return () => cancelAnimationFrame(raf);
  }, [pathname]);

  useEffect(() => subscribePageAgentFrame(setFrame), []);

  useEffect(() => {
    if (followUps.length === 0) return;
    const body = bodyRef.current;
    if (body) body.scrollTop = body.scrollHeight;
  }, [followUps]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(
    () => () => {
      abortRef.current?.abort();
    },
    [],
  );

  const streamInto = useCallback(
    async (
      prompt: string,
      history: PageAgentChatTurn[],
      onPaint: (accumulated: string, done: boolean) => void,
      options?: { signal?: AbortSignal; onPhase?: (label: string) => void },
    ): Promise<boolean> => {
      const ctx = contextRef.current;
      const messages: AIChatMessage[] = [
        { role: "developer", content: getStudyWidgetInfo(studyWidgetRef.current).instruction },
        ...history.map((turn) => ({ role: turn.role, content: turn.content })),
        { role: "user", content: buildStreamPrompt(ctx, prompt) },
      ];
      let accumulated = "";
      let activeSignal = options?.signal;
      if (!activeSignal) {
        const controller = new AbortController();
        abortRef.current = controller;
        activeSignal = controller.signal;
      }
      try {
        for await (const chunk of streamChat(messages, undefined, {
          isGuest: !signedInRef.current,
          subject: ctx.subject,
          signal: activeSignal,
        })) {
          if (typeof chunk === "string" && chunk) {
            accumulated += chunk;
            onPaint(accumulated, false);
          } else if (chunk && typeof chunk === "object" && "phase" in chunk && chunk.label) {
            options?.onPhase?.(chunk.label);
          } else if (chunk && typeof chunk === "object" && "continuing" in chunk && chunk.label) {
            options?.onPhase?.(chunk.label);
          }
        }
        if (!accumulated.trim()) return false;
        onPaint(accumulated, true);
        return true;
      } catch (streamError) {
        if (activeSignal.aborted) throw streamError;
        if (accumulated.trim()) {
          onPaint(accumulated, true);
          return true;
        }
        if (errorStatus(streamError) === 401) {
          setLoginGateUserId(userIdRef.current ?? "__guest__");
          return true;
        }
        return false;
      }
    },
    [],
  );

  const applyResponse = useCallback((response: PageAgentResponse, reset: boolean) => {
    if (reset) {
      setHeadline(response.headline);
      setTheory(response.theory ?? "");
      setSummary(response.summary);
      setFacts(response.keyFacts ?? []);
      setQuestions(response.questions ?? []);
      setSources(response.sources ?? []);
      setSelectedOptions({});
      setRevealedAnswers([]);
    } else {
      setFacts((prev) => mergeBy(prev, response.keyFacts ?? [], (f) => f.label.trim().toLowerCase()));
      setQuestions((prev) => mergeBy(prev, response.questions ?? [], (q) => q.question.trim().toLowerCase()));
      setSources((prev) => mergeBy(prev, response.sources ?? [], (s) => s.url));
      setTheory((prev) => prev || (response.theory ?? ""));
      setSummary((prev) => prev || response.summary);
    }
    setWebSearchUsed((prev) => prev || response.webSearchUsed);
    batchRef.current = response.batch || (reset ? 1 : batchRef.current + 1);
    setError(null);
  }, []);

  const fetchBriefing = useCallback(
    async (reset: boolean, userQuery?: string) => {
      const ctx = contextRef.current;
      const targetSignature = signatureRef.current;
      if (!user && !reset) return;
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      const targetBatch = reset ? 1 : batchRef.current + 1;
      setLoading(true);
      setError(null);

      // On initial/reset briefing, stream the Theory + Classification Tree live immediately
      // while fetching structured MCQs/sources in parallel.
      if (reset) {
        let streamedAny = false;
        setStreamingBriefing(true);
        setStreamPhase(null);
        const streamPromise = streamInto(
          userQuery?.trim() ||
            "Explain this page with Theory first, then a detailed Classification Tree with formulas and exam takeaways.",
          [],
          (accumulated, _done) => {
            if (signatureRef.current !== targetSignature) return;
            streamedAny = true;
            setStreamPhase(null);
            setHeadline(ctx.pageTitle);
            setSummary(accumulated);
            setError(null);
            batchRef.current = targetBatch;
            fetchedSignatureRef.current = targetSignature;
          },
          {
            signal: controller.signal,
            onPhase: (label) => {
              if (signatureRef.current !== targetSignature) return;
              setStreamPhase(label);
            },
          },
        )
          .catch(() => false)
          .finally(() => {
            if (signatureRef.current === targetSignature) {
              setStreamingBriefing(false);
              setStreamPhase(null);
            }
          });

        const structuredPromise = fetchPageAgent(
          {
            route: ctx.route,
            template: ctx.template,
            pageTitle: ctx.pageTitle,
            subject: ctx.subject,
            topic: ctx.topic,
            frameSummary: ctx.frameSummary,
            userQuery,
            batch: targetBatch,
            excludePrompts: [],
          },
          controller.signal,
        ).then((response) => {
          if (signatureRef.current !== targetSignature || controller.signal.aborted) return;
          fetchedSignatureRef.current = targetSignature;
          if (streamedAny) {
            setFacts((prev) => mergeBy(prev, response.keyFacts ?? [], (f) => f.label.trim().toLowerCase()));
            setQuestions((prev) => mergeBy(prev, response.questions ?? [], (q) => q.question.trim().toLowerCase()));
            setSources((prev) => mergeBy(prev, response.sources ?? [], (s) => s.url));
            setWebSearchUsed((prev) => prev || response.webSearchUsed);
          } else {
            applyResponse(response, true);
          }
        }).catch((fetchError) => {
          if (controller.signal.aborted || signatureRef.current !== targetSignature) return;
          if (errorStatus(fetchError) === 401) {
            setLoginGateUserId(userIdRef.current ?? "__guest__");
            setError(null);
          }
        });

        await Promise.allSettled([streamPromise, structuredPromise]);
        if (signatureRef.current === targetSignature) setLoading(false);
        return;
      }

      try {
        const response = await fetchPageAgent(
          {
            route: ctx.route,
            template: ctx.template,
            pageTitle: ctx.pageTitle,
            subject: ctx.subject,
            topic: ctx.topic,
            frameSummary: ctx.frameSummary,
            userQuery,
            batch: targetBatch,
            excludePrompts: questions.slice(-15).map((q) => q.question).filter(Boolean),
          },
          controller.signal,
        );
        if (signatureRef.current !== targetSignature || controller.signal.aborted) return;
        fetchedSignatureRef.current = targetSignature;
        applyResponse(response, false);
      } catch (fetchError) {
        if (controller.signal.aborted || signatureRef.current !== targetSignature) return;
        const status = errorStatus(fetchError);
        if (status === 401) {
          setLoginGateUserId(userIdRef.current ?? "__guest__");
          setError(null);
        } else {
          setError(errorText(fetchError, "Could not reach the AI Page Agent. Tap Retry."));
        }
      } finally {
        if (signatureRef.current === targetSignature) setLoading(false);
      }
    },
    [applyResponse, questions, streamInto, user],
  );

  // Context change: reset, and refetch immediately while open (Android parity).
  const previousSignatureRef = useRef(signature);
  useEffect(() => {
    if (previousSignatureRef.current === signature) return;
    previousSignatureRef.current = signature;
    abortRef.current?.abort();
    batchRef.current = 1;
    fetchedSignatureRef.current = null;
    setHeadline("");
    setTheory("");
    setSummary("");
    setFacts([]);
    setQuestions([]);
    setSources([]);
    setWebSearchUsed(false);
    setSelectedOptions({});
    setRevealedAnswers([]);
    setFollowUps([]);
    setFollowUpSelected({});
    setFollowUpRevealed([]);
    setError(null);
    setAsking(false);
    setLoading(false);
    setStreamingBriefing(false);
    setStreamPhase(null);
    if (openRef.current && user) {
      void fetchBriefing(true);
    }
    // fetchBriefing identity changes with questions/user; signature drives this reset.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signature]);

  // Signing in while the panel is open fetches the current page (Android parity).
  useEffect(() => {
    if (user && openRef.current && fetchedSignatureRef.current !== signatureRef.current) {
      void fetchBriefing(true);
    }
  }, [fetchBriefing, user]);

  const historyForFollowUp = useCallback((): PageAgentChatTurn[] => {
    const turns: PageAgentChatTurn[] = [];
    if (theory.trim() || summary.trim()) {
      const digest = `${theory ? `${theory}\n` : ""}${summary}${questions.length ? `\nGenerated questions covered: ${questions.slice(0, 4).map((q) => q.question).join("; ")}` : ""}`.slice(0, 950);
      turns.push({ role: "assistant", content: digest });
    }
    for (const entry of followUps) {
      if (entry.loading || entry.error) continue;
      turns.push({ role: "user", content: entry.userPrompt.slice(0, 500) });
      const assistantText = `${entry.theory ? `${entry.theory}\n` : ""}${entry.summary || entry.facts.map((f) => `${f.label}: ${f.detail}`).join("; ")}`.slice(0, 950);
      if (assistantText.trim()) turns.push({ role: "assistant", content: assistantText });
    }
    return turns.slice(-10);
  }, [theory, summary, questions, followUps]);

  const askFollowUp = useCallback(
    async (raw: string) => {
      const prompt = raw.trim();
      if (!prompt || asking) return;
      if (!user) {
        setLoginGateUserId(userIdRef.current ?? "__guest__");
        return;
      }
      const ctx = contextRef.current;
      const targetSignature = signatureRef.current;
      const history = historyForFollowUp();
      const entryIndex = followUps.length;
      setQuery("");
      setInputNotice(null);
      setAsking(true);
      setFollowUps((prev) => [
        ...prev,
        {
          userPrompt: prompt,
          loading: true,
          streaming: false,
          headline: "",
          theory: "",
          summary: "",
          facts: [],
          questions: [],
          sources: [],
          webSearchUsed: false,
          error: null,
        },
      ]);

      const patchEntry = (patch: Partial<FollowUpEntry>) => {
        if (signatureRef.current !== targetSignature) return;
        setFollowUps((prev) =>
          prev.map((entry, i) => (i === entryIndex ? { ...entry, ...patch } : entry)),
        );
      };

      try {
        const streamed = await streamInto(
          prompt,
          history,
          (accumulated, done) => {
            patchEntry({ loading: false, streaming: !done, headline: prompt, summary: accumulated });
          },
        );
        if (!streamed && signatureRef.current === targetSignature) {
          const response = await fetchPageAgent({
            route: ctx.route,
            template: ctx.template,
            pageTitle: ctx.pageTitle,
            subject: ctx.subject,
            topic: ctx.topic,
            frameSummary: ctx.frameSummary,
            userQuery: prompt,
            batch: batchRef.current,
            excludePrompts: questions.slice(-15).map((q) => q.question).filter(Boolean),
            history,
          });
          if (signatureRef.current !== targetSignature) return;
          patchEntry({
            loading: false,
            streaming: false,
            headline: response.headline || prompt,
            theory: response.theory ?? "",
            summary: response.summary,
            facts: response.keyFacts ?? [],
            questions: response.questions ?? [],
            sources: response.sources ?? [],
            webSearchUsed: response.webSearchUsed,
          });
        }
      } catch (followUpError) {
        if (signatureRef.current !== targetSignature) return;
        if (errorStatus(followUpError) === 401) {
          setLoginGateUserId(userIdRef.current ?? "__guest__");
          setFollowUps((prev) => prev.filter((_, i) => i !== entryIndex));
          return;
        }
        patchEntry({
          loading: false,
          streaming: false,
          error: errorText(followUpError, "Could not get follow-up reply. Try again."),
        });
      } finally {
        if (signatureRef.current === targetSignature) setAsking(false);
      }
    },
    [asking, followUps.length, historyForFollowUp, questions, streamInto, user],
  );

  const openPanel = useCallback(() => {
    setOpen(true);
    if (user && fetchedSignatureRef.current !== signatureRef.current) {
      void fetchBriefing(true);
    }
  }, [fetchBriefing, user]);

  const {
    supported: voiceSupported,
    listening: voiceListening,
    interim: voiceInterim,
    transcript: voiceTranscript,
    start: voiceStart,
    stop: voiceStop,
    clear: voiceClear,
  } = useVoiceInput({
    onError: (message) => setInputNotice(message),
  });

  useEffect(() => {
    if (!voiceTranscript) return;
    const text = voiceTranscript;
    voiceClear();
    queueMicrotask(() => {
      setQuery((prev) => (prev.trim() ? `${prev.trim()} ${text}` : text));
    });
  }, [voiceTranscript, voiceClear]);

  const selectOption = (questionIndex: number, optionIndex: number) => {
    setSelectedOptions((prev) => {
      if (prev[questionIndex] !== undefined) return prev;
      return { ...prev, [questionIndex]: optionIndex };
    });
    setRevealedAnswers((prev) =>
      prev.includes(questionIndex) ? prev : [...prev, questionIndex],
    );
  };

  const toggleReveal = (questionIndex: number) => {
    setRevealedAnswers((prev) =>
      prev.includes(questionIndex)
        ? prev.filter((i) => i !== questionIndex)
        : [...prev, questionIndex],
    );
  };

  const selectFollowUpOption = (followUpIndex: number, questionIndex: number, optionIndex: number) => {
    const key = `${followUpIndex}:${questionIndex}`;
    setFollowUpSelected((prev) => (prev[key] !== undefined ? prev : { ...prev, [key]: optionIndex }));
    setFollowUpRevealed((prev) => (prev.includes(key) ? prev : [...prev, key]));
  };

  const toggleFollowUpReveal = (followUpIndex: number, questionIndex: number) => {
    const key = `${followUpIndex}:${questionIndex}`;
    setFollowUpRevealed((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key],
    );
  };

  if (sessionLoading) return null;
  if (pathname === "/chat" || pathname?.startsWith("/chat/")) return null;
  // Agent mode is Pro-and-Owner only; lower tiers keep the AI tools.
  if (!hasLevel(user, "pro")) return null;

  const displayHeadline = headline.trim() || context.pageTitle;
  const subtitle = [context.subject, context.topic, context.frameSummary && context.frameSummary.length <= 42 ? context.frameSummary : undefined]
    .filter(Boolean)
    .join(" · ");

  return (
    <div className="fixed right-3 bottom-[calc(12.5rem+env(safe-area-inset-bottom,0px))] z-[70] flex flex-col items-end gap-2 sm:right-4 md:bottom-[calc(9rem+env(safe-area-inset-bottom,0px))]">
      {open ? (
        <section
          role="dialog"
          aria-label="AI Page Agent"
          className="flex h-[min(34rem,calc(100dvh-13.5rem))] w-[min(calc(100vw-1.5rem),26rem)] flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xl md:h-[min(36rem,calc(100dvh-10rem))]"
        >
          <header className="shrink-0 border-b border-border bg-muted/40 px-3.5 py-2.5">
            <div className="flex items-start gap-2">
              <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-foreground" title={displayHeadline}>
                  {displayHeadline}
                </p>
                {subtitle && <p className="truncate text-[11px] text-muted-foreground">{subtitle}</p>}
              </div>
              <button
                type="button"
                onClick={() => void fetchBriefing(true)}
                disabled={loading || asking || needsLogin}
                aria-label="Refresh for current page"
                title="Refresh for current page"
                className="rounded-lg p-1.5 text-muted-foreground transition hover:bg-muted hover:text-foreground disabled:opacity-40"
              >
                <RotateCw className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close Agent"
                title="Close Agent"
                className="rounded-lg p-1.5 text-muted-foreground transition hover:bg-muted hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              <AgentBadge text={PAGE_AGENT_TEMPLATE_BADGE[context.template]} />
              {webSearchUsed && <AgentBadge text="Live Web" web />}
            </div>
          </header>

          <div ref={bodyRef} className="min-h-0 flex-1 space-y-3 overflow-y-auto px-3.5 py-3">
            {needsLogin ? (
              <div className="rounded-xl border border-border bg-muted/50 p-4">
                <p className="text-sm font-bold text-foreground">Please login</p>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  Sign in to use the Page Agent on this page.
                </p>
                <Link
                  href="/login"
                  onClick={() => setOpen(false)}
                  className="mt-3 inline-flex min-h-9 items-center rounded-xl bg-primary px-4 text-sm font-bold text-primary-foreground transition hover:opacity-90"
                >
                  Sign in
                </Link>
              </div>
            ) : loading && facts.length === 0 && questions.length === 0 && !summary && !theory ? (
              <p className="flex items-center gap-2 py-6 text-xs text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin text-primary" aria-hidden />
                {streamPhase || <>Loading insights for &ldquo;{context.pageTitle}&rdquo;&hellip;</>}
              </p>
            ) : error && facts.length === 0 && questions.length === 0 && !summary && !theory ? (
              <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-3">
                <p className="text-xs leading-relaxed text-destructive">{error}</p>
                <button
                  type="button"
                  onClick={() => void fetchBriefing(true)}
                  className="mt-2 inline-flex min-h-8 items-center rounded-lg bg-primary px-3 text-xs font-bold text-primary-foreground transition hover:opacity-90"
                >
                  Retry
                </button>
              </div>
            ) : (
              <>
                {error && <p className="text-[11px] text-destructive">{error}</p>}
                <KnowledgeTree
                  title={displayHeadline}
                  theory={theory}
                  summary={summary}
                  factsHeading={FACTS_HEADINGS[context.template]}
                  facts={facts}
                  streaming={streamingBriefing}
                />
                <QuestionsSection
                  questions={questions}
                  selected={selectedOptions}
                  revealed={revealedAnswers}
                  onSelect={selectOption}
                  onToggleReveal={toggleReveal}
                  onAskFollowUp={(question) =>
                    void askFollowUp(`Explain and expand with deeper steps & related questions on: ${question}`)
                  }
                />
                <SourcesSection sources={sources} />
                {followUps.length > 0 && (
                  <>
                    <hr className="border-border" />
                    <p className="text-xs font-bold text-primary">Follow-Up</p>
                    {followUps.map((entry, followUpIndex) => (
                      <div key={followUpIndex} className="space-y-2">
                        <div className="flex justify-end">
                          <p className="max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-br-md bg-primary px-3 py-2 text-xs leading-relaxed text-primary-foreground">
                            {entry.userPrompt}
                          </p>
                        </div>
                        <div className="space-y-2 rounded-xl border border-border bg-background p-2.5">
                          <p className="flex items-center gap-1.5 text-[11px] font-bold text-foreground">
                            <Sparkles className="h-3.5 w-3.5" aria-hidden />
                            Agent
                            {entry.webSearchUsed && <AgentBadge text="Live Web" web />}
                          </p>
                          {entry.loading ? (
                            <div className="flex items-center gap-2.5 py-1 text-xs text-muted-foreground">
                              <ThinkingDots />
                              <span>Thinking&hellip;</span>
                            </div>
                          ) : entry.error ? (
                            <p className="text-xs text-destructive">{entry.error}</p>
                          ) : (
                            <>
                              <KnowledgeTree
                                title={entry.headline || entry.userPrompt}
                                theory={entry.theory}
                                summary={entry.summary}
                                factsHeading="Key Takeaways"
                                facts={entry.facts}
                                streaming={entry.streaming}
                              />
                              {entry.streaming && !entry.summary && (
                                <p className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                                  <Loader2 className="h-3 w-3 animate-spin" aria-hidden /> Streaming&hellip;
                                </p>
                              )}
                              <QuestionsSection
                                questions={entry.questions}
                                selected={Object.fromEntries(
                                  entry.questions.flatMap((_, qIndex) => {
                                    const value = followUpSelected[`${followUpIndex}:${qIndex}`];
                                    return value === undefined ? [] : [[qIndex, value] as const];
                                  }),
                                )}
                                revealed={entry.questions.flatMap((_, qIndex) =>
                                  followUpRevealed.includes(`${followUpIndex}:${qIndex}`) ? [qIndex] : [],
                                )}
                                onSelect={(qIndex, optIndex) =>
                                  selectFollowUpOption(followUpIndex, qIndex, optIndex)
                                }
                                onToggleReveal={(qIndex) => toggleFollowUpReveal(followUpIndex, qIndex)}
                                onAskFollowUp={(question) => void askFollowUp(question)}
                              />
                              <SourcesSection sources={entry.sources} />
                            </>
                          )}
                        </div>
                      </div>
                    ))}
                  </>
                )}
              </>
            )}
          </div>

          <form
            className="shrink-0 border-t border-border px-3 py-2.5"
            onSubmit={(event) => {
              event.preventDefault();
              void askFollowUp(query);
            }}
          >
            {inputNotice && <p className="pb-1.5 text-[11px] text-destructive">{inputNotice}</p>}
            <StudyWidgetSelector
              value={studyWidget}
              onChange={setStudyWidget}
              compact
            />
            <div className="flex items-end gap-1.5">
              <label htmlFor="page-agent-query" className="sr-only">
                Ask a follow-up
              </label>
              <textarea
                id="page-agent-query"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey) {
                    event.preventDefault();
                    void askFollowUp(query);
                  }
                }}
                rows={1}
                placeholder="Ask a follow-up…"
                disabled={needsLogin || asking}
                className="max-h-24 min-h-10 flex-1 resize-none rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none transition focus:border-primary/50 focus:ring-2 focus:ring-primary/15 disabled:opacity-60"
              />
              <VoiceMicButton
                supported={voiceSupported}
                listening={voiceListening}
                interim={voiceInterim}
                onStart={voiceStart}
                onStop={voiceStop}
                disabled={needsLogin || loading || asking}
              />
              <button
                type="submit"
                disabled={needsLogin || loading || asking || !query.trim()}
                aria-label="Send"
                title="Send"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {asking ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <ArrowUp className="h-4 w-4" aria-hidden />}
              </button>
            </div>
          </form>
        </section>
      ) : (
        <button
          type="button"
          onClick={openPanel}
          aria-label="Open Agent"
          className="flex items-center gap-2 rounded-full border border-border bg-primary py-2.5 pr-4 pl-3.5 text-sm font-bold text-primary-foreground shadow-lg transition hover:opacity-90"
        >
          <Sparkles className="h-4 w-4" aria-hidden />
          Agent
          <span className="h-1.5 w-1.5 rounded-full bg-primary-foreground/90" aria-hidden />
        </button>
      )}
    </div>
  );
}
