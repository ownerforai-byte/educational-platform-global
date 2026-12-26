import { Router, Request, Response } from "express";
import { serverError, ERROR_ID_HEADER } from "../../middleware/error-handler";
import { createAIService, type AIChatMessage } from "../../ai/service";
import { studyModeFor } from "../../ai/study-mode";
import { requireAuth, type AuthedRequest } from "../../middleware/auth";
import { consumeUserSlot, rollbackUserSlot, readUserSlot } from "../../utils/guestQuota";
import { refundCredits, spendCredits } from "../../services/credit.service.js";
import {
  AI_SPARK_LIMITS,
  aiSparkIsMetered,
  aiSparkLimitFor,
  aiSparkTierFor,
  type AiSparkTier,
} from "../../utils/aiSpark";
import { requireVeerChatTier } from "../../middleware/aiSparkGate";
// (Owner policy 2026-10-13, tightened 2026-10-26: this route is signed-in
// only and metered by AI sparks — member 3 / plus 25 / pro 50 per UTC day,
// owner unlimited. Guests have no Verner access at all: the /api/ai/guest
// route is closed and answers 403, so only approved members can chat.)
import { logServerError, newErrorId } from "../../middleware/error-handler";
import {
  answerTierRules,
  appendConsoleRules,
  buildProfessorContext,
  DIAGRAM_HUB_RULES,
  withProfessorContext,
} from "../../ai/prompts";
import { DIAGRAM_HUB_PROVIDER } from "../../ai/config";
import {
  completeAnswer,
  deepConceptResearchWithSources,
  formatResearchPaperReferences,
  originalResearchPaperLink,
  relatedHistory,
  shouldUpgradeAcademic,
  upgradeMessages,
} from "../../ai/complete-answer";
import type { WebSearchResult } from "../../ai/search-engine";
import { imageInstruction, sanitizeChatImages } from "../../ai/image-input";
import { withFigureToolInstruction, resolveFiguresInText } from "../../ai/image-gen";
import { isDiagramRequest } from "../../ai/figure-conditions";
import { fetchDiagramLinks, formatGraphLinksBlock, type DiagramLink } from "../../ai/diagram-search";
import {
  buildDiagramKnowledge,
  formatDiagramKnowledgeBlock,
} from "../../ai/media/diagram-knowledge";
import { buildLearnerContextPrompt } from "../../services/learner-context.service.js";
import { detectRoughInput, ROUGH_REDFLAG_REPLY } from "../../ai/profanity-guard";
import { buildCitations, formatCitations, type AnswerCitation } from "../../ai/citations";
import { openSseChannel, streamAnswerToStudent, type SseChannel, type StreamState } from "./stream.controller";
import { captureEvent } from "../../lib/posthog.js";
import { setAiConversation } from "../../lib/ai-observability.js";

const router = Router();

const SUBJECTIVE_WIDGET_INSTRUCTION = `STUDY WIDGET MODE: THEORY (COMPLETE SUBJECT LEARNING).
Teach this topic thoroughly like a structured NEB textbook chapter:
1. ## Core Concept & Definition — precise academic definition and physical/chemical/biological meaning.
2. ## Principle & Derivation / Mechanism — complete step-by-step reasoning, laws, or reaction/biological mechanism.
3. ## Mathematical Formulation & Units — display $$LaTeX$$ equations with SI units and variable meanings.
4. ## Worked Example — one complete NEB exam-style solved example showing Given -> Formula -> Calculation -> Final Answer.
5. ## Exam Focus & Summary — key takeaways and common mistakes to avoid.`;

/**
 * Silently keep Member-tier chats (including accounts using earned referral
 * sparks) in Subjective mode without surfacing plan/tier errors. Understanding
 * and Objective instructions are rewritten to Subjective for `member`.
 */
export function enforceStudyWidgetForTier(
  messages: AIChatMessage[],
  tier: AiSparkTier,
): AIChatMessage[] {
  if (tier !== "member") return messages;
  const restrictedMarker = /STUDY WIDGET MODE:\s*(?:UNDERSTANDING|OBJECTIVE)/i;
  const widgetStart = /STUDY WIDGET MODE:[\s\S]*$/i;
  return messages.map((msg) => {
    if (
      (msg.role !== "system" && msg.role !== "developer") ||
      typeof msg.content !== "string" ||
      !restrictedMarker.test(msg.content)
    ) {
      return msg;
    }
    return {
      ...msg,
      content: msg.content.replace(widgetStart, SUBJECTIVE_WIDGET_INSTRUCTION),
    };
  });
}

// Lazy init: create service on first request so dotenv has already loaded
// env vars (AGNES_API_KEY, etc.).
let _service: ReturnType<typeof createAIService> | null = null;
function getService() {
  if (!_service) _service = createAIService();
  return _service;
}

// Provider details are never exposed through the chat interfaces (owner
// request 2026-10-27: "remove the provider details from this project
// entirely" — the student-facing surfaces identify as Verner only; which lane
// answered is internal plumbing, resolved server-side via getWorkLaneProvider).

/**
 * GET /api/ai/spark — today's AI-spark usage for the signed-in member.
 * Powers the chat-top badge and the profile "Plan & AI spark" card.
 * `limit: null` means unlimited (owner); guests draw from the separate guest
 * pool (3/day) and are not signed in, so they have no row here.
 */
router.get("/spark", requireAuth, async (req: Request, res: Response) => {
  try {
    const user = (req as AuthedRequest).user;
    const tier = aiSparkTierFor(user);
    const limit = aiSparkLimitFor(tier);
    const used = aiSparkIsMetered(tier) ? await readUserSlot(user.id) : 0;
    res.json({
      tier,
      limit,
      used,
      remaining: limit === null ? null : Math.max(limit - used, 0),
    });
  } catch (err) {
    serverError(res, err);
  }
});

/**
 * GET /api/ai/status — configuration probe for the status dot shown on every
 * Verner surface (AiStatusDot polls it every 60s). Reports whether at least one
 * AI provider is wired up — never which one, and never live provider health.
 * No auth: the probe runs before sign-in so guests see an honest dot too.
 */
router.get("/status", (req: Request, res: Response) => {
  try {
    const configured = getService().getProviders().length > 0;
    res.json({ configured, online: configured });
  } catch (err) {
    // A failed probe must read as "not configured", not a 500 the dot cannot
    // interpret — the frontend treats any non-ok response as offline.
    logServerError(err, newErrorId(), "ai-status-probe");
    res.json({ configured: false, online: false });
  }
});

router.post("/", requireAuth, requireVeerChatTier(), async (req: Request, res: Response) => {
  // Verner chat costs no CONTENT sparks (owner policy 2026-10-12). It is,
  // however, metered by AI sparks per tier since 2026-10-13 — see the gate
  // below. streamState survives to know whether the student saw anything.
  const streamState: StreamState = { streamedAny: false };
  let channel: SseChannel | null = null;
  try {
    const body = req.body;
    let messages: AIChatMessage[] = Array.isArray(body?.messages) ? body.messages : [];
    const provider: string = typeof body?.provider === "string" ? body.provider : "";
    const stream: boolean = body?.stream === true;
    // Optional dedicated console id ("nepali" | "grammar"); unknown ids are
    // ignored by appendConsoleRules.
    const consoleId: string = typeof body?.console === "string" ? body.console : "";
    // Diagram Hub marker: the client names the WORK, never a provider. The
    // server resolves it to the dedicated free Gemini lane below.
    const task: string = typeof body?.task === "string" ? body.task.trim().toLowerCase() : "";
    const isDiagram = task === "diagram";
    // School subject picked in the Diagram Hub. It scopes the per-question
    // knowledge derivation; every other chat surface ignores it.
    const diagramSubject: string =
      typeof body?.subject === "string" ? body.subject.trim().slice(0, 40) : "";

    if (!messages.length) {
      res.status(400).json({ error: "messages array is required" });
      return;
    }

    // ── Rough-input guard (owner law 2026-10-31) ──
    // A rude / profane message is answered VERBATIM with the owner-routing
    // line, before the AI-spark gate and before the slow research step: abuse
    // is free, deterministic, and byte-for-byte the owner's text (not an LLM
    // improvise). The prompt-layer ROUGH_INPUT_RULE (in prompts.ts) is the
    // near-miss backstop for anything this keyword guard does not catch.
    const roughGuard = detectRoughInput(
      [...messages].reverse().find((m) => m.role === "user")?.content ?? "",
    );
    if (roughGuard.hit) {
      console.info(
        `[AI] rough input (${roughGuard.kind}, "${roughGuard.match}") → owner redirect`,
      );
      streamState.streamedAny = true; // the student saw the line; no spark was charged
      if (stream) {
        const ch = openSseChannel(res);
        ch.send({ content: ROUGH_REDFLAG_REPLY });
        ch.send({ done: true, continued: false, continuations: 0 });
        ch.end();
      } else {
        res.json({ response: ROUGH_REDFLAG_REPLY });
      }
      return;
    }

    // Photo input (camera / gallery): validated and capped, attached to the
    // latest user turn. Invalid or oversized photos are dropped (counted in
    // the response) rather than failing the whole request.
    const { images, rejected: rejectedImages } = sanitizeChatImages(body?.images);
    if (images.length) {
      const lastUserIdx = messages.map((m) => m.role).lastIndexOf("user");
      if (lastUserIdx >= 0) {
        messages[lastUserIdx] = { ...messages[lastUserIdx], images };
      }
    }

    // ── AI-spark gate (owner policy 2026-10-13) ──
    // "restrict the ai spark to 1 for public 7 for member and unlimited for
    // owner … create for plus and pro member also like 25 and 50".
    // Owners are never counted. Everyone else draws one spark per message
    // from the day-keyed CAS pool — a refresh, reload or redeploy cannot
    // refill it; only UTC midnight does.
    const user = (req as AuthedRequest).user;
    const tier = aiSparkTierFor(user);
    let sparkRemaining: number | null = null;
    if (aiSparkIsMetered(tier)) {
      const limit = AI_SPARK_LIMITS[tier];
      let usedWalletSpark = false;
      if (limit > 0) {
        const slot = await consumeUserSlot(user.id, limit);
        if (slot.status === "unavailable") {
          res.status(503).json({
            error: "Verner is temporarily unavailable. Please try again in a moment.",
          });
          return;
        }
        if (slot.status === "limited") {
          const left = await spendCredits(user.id, 1, "Verner AI chat spark");
          if (left === null) {
            await captureEvent({
              event: "ai_spark_limit_reached",
              properties: { tier, daily_limit: limit },
            });
            res.status(402).json({
              error: "Daily AI sparks used",
              remaining: 0,
              limit,
              message: `You've used all ${limit} AI sparks for today — they reset at 12:00 AM UTC, or refer a friend to get 100 sparks for Verner AI and content.`,
            });
            return;
          }
          usedWalletSpark = true;
          sparkRemaining = left;
        } else {
          sparkRemaining = slot.remaining;
        }
      } else {
        const left = await spendCredits(user.id, 1, "Verner AI chat spark");
        if (left === null) {
          await captureEvent({
            event: "ai_spark_limit_reached",
            properties: { tier, daily_limit: limit },
          });
          res.status(402).json({
            error: "No AI sparks available",
            remaining: 0,
            limit,
            message: "Refer a friend to get 100 sparks for Verner AI and content, or upgrade to Plus.",
          });
          return;
        }
        usedWalletSpark = true;
        sparkRemaining = left;
      }
      // The student was never answered → give the spark back (best-effort).
      // A streamed request only "delivered" if any character actually
      // reached the browser; a plain request delivered on a <400 status.
      // CodeRabbit: `finish` never fires when the client aborts the fetch
      // (Stop button), which used to burn a spark with no answer at all.
      // `close` covers that path; the guard settles the refund exactly once.
      let sparkSettled = false;
      const settleSpark = () => {
        if (sparkSettled) return;
        sparkSettled = true;
        const delivered = stream
          ? streamState.streamedAny
          : res.writableEnded && res.statusCode < 400;
        if (!delivered) {
          if (usedWalletSpark) {
            refundCredits(user.id, 1, "Refund: Verner AI chat did not complete").catch(() => {});
          } else {
            rollbackUserSlot(user.id).catch(() => {});
          }
        }
      };
      res.on("finish", settleSpark);
      res.on("close", settleSpark);
    }
    setAiConversation(user.id, messages);

    // Not awaited: the request stays open long enough for the send.
    void captureEvent({
      event: "ai_chat_message_sent",
      properties: {
        tier,
        message_count: messages.length,
        image_count: images.length,
        is_stream: stream,
        is_diagram: isDiagram,
      },
    });

    // `credits` stays undefined so older clients keep parsing; the AI spark
    // travels as `aiSpark` instead. Content sparks are spent exclusively on
    // actual note/content unlocks (api/user.ts).
    const creditsLeft: number | null = null;

    const aiService = getService();

    // ── The live channel opens BEFORE the slow research step ──
    // Grounding runs multi-engine web search and takes ~15-20s. Opening the
    // SSE response here means the browser is already connected and can show
    // live status during that wait; previously the headers waited for the
    // research to finish, so the student stared at a frozen spinner and then
    // the answer appeared to land all at once.
    channel = stream ? openSseChannel(res) : null;
    channel?.send({
      phase: "searching",
      label: isDiagram
        ? "Deriving related concepts, relations & contrasts…"
        : "Researching the topic…",
    });

    // Professor mode: enforce plain-text style + inject live web results
    // for the student's latest question (Google CSE, timeout-protected).
    const lastUser = [...messages].reverse().find((m) => m.role === "user")?.content ?? "";
    // The recent thread (minus the current message) identifies the topic for
    // retrieval and grounding, so a follow-up gets the same depth as the
    // question that opened it instead of a from-memory answer.
    const conversationTail = messages
      .slice(-6)
      .filter((m) => m.content && m.content !== lastUser)
      .map((m) => m.content.slice(0, 600))
      .join(" \n ");
    // Owner 2026-11-10: a drawing/graph request streams IMMEDIATELY — no
    // hidden draft pass ("start writing … no thinking for long time"). The
    // figure lane draws in the background while the prose types itself out.
    const diagramRequest = !isDiagram && isDiagramRequest(lastUser);
    // A Diagram Hub turn is drawn in ONE pass: the academic upgrade rebuilds
    // the whole message list around a prose draft and would erase the drawing.
    // Preserve the selected format. The generic rewrite replaces system
    // instructions and adds a complete hidden generation before the first token.
    messages = enforceStudyWidgetForTier(messages, tier);
    const studyStream = stream && !isDiagram && !diagramRequest && !images.length
      ? studyModeFor(messages) : null;
    const isParaphraser = consoleId === "paraphraser" || body?.mode === "paraphraser";
    const upgrade = !isParaphraser && !studyStream && !isDiagram && !diagramRequest && shouldUpgradeAcademic(lastUser, conversationTail);
    // The end-of-answer graph links are the SAME real files the model draws
    // from, fetched alongside the context so they add no extra wait.
    const [contextBase, graphLinks, diagramKnowledge, learnerContext] = await Promise.all([
      buildProfessorContext(lastUser, conversationTail, tier),
      !isParaphraser && (diagramRequest || upgrade)
        ? fetchDiagramLinks(lastUser)
        : Promise.resolve([] as DiagramLink[]),
      // Owner 2026-11-12: the AGENT creates the dot knowledge for THIS
      // question on every diagram creation. It runs alongside the visual
      // research, so the extra reasoning pass adds no wall-clock wait.
      isDiagram
        ? buildDiagramKnowledge(lastUser, {
            subject: diagramSubject,
            conversationTail,
            priorDiagrams: messages.filter((m) => m.role === "assistant").length,
            // Owner 2026-11-21: "for that one prompt all models activated and do
            // their work and finally it is represented by one" — every lane
            // reasons about this diagram in parallel and glm-5.3-flash edits the
            // drafts into the ONE brief the drawing reads.
            chat: (turns) => aiService.ensembleChat(turns),
          })
        : Promise.resolve(null),
      // Token-budgeted, PII-free learner profile + nearest exam countdown.
      // Gracefully resolves to null on missing data or timeout.
      buildLearnerContextPrompt(user.id),
    ]);
    const citations: AnswerCitation[] = !isParaphraser && (diagramRequest || studyStream || upgrade) ? buildCitations(lastUser) : [];
    let supplemental = "";
    if ((upgrade || studyStream) && citations.length && process.env.RAG_VECTOR_ENABLED) {
      const lookup = import("../../ai/vector-retrieval.js")
        .then(({ tutorExcerpts }) => tutorExcerpts(lastUser, citations))
        .catch(() => "");
      supplemental = await Promise.race([lookup, new Promise<string>(resolve => {
        setTimeout(() => resolve(""), 1800).unref();
      })]);
    }
    let baseContext = [contextBase, learnerContext ?? "", supplemental].filter(Boolean).join("\n\n");
    // The brief rides BEFORE the final output contract, so rule 0 can name it
    // as the source of truth while the contract still has the last word.
    if (diagramKnowledge) {
      baseContext += `\n\n${formatDiagramKnowledgeBlock(diagramKnowledge)}`;
    }
    if (images.length) baseContext += `\n\n${imageInstruction(images.length)}`;
    // Figure tool: when enabled the model may draw one live figure at the end
    // of its answer (see image-gen.ts) — the instruction explains the fence.
    // Console rules (pure Nepali / grammar) go LAST — after the figure tool —
    // so they are the final word on language/scope.
    // A drawing request keeps the SERVER-SIDE RESEARCH (the free Gemini tier
    // has no Google Search grounding of its own) but drops every prose-shaping
    // add-on. The diagram contract rides LAST so it wins every conflict.
    const professorContext = isDiagram
      ? [baseContext, DIAGRAM_HUB_RULES].join("\n\n")
      : [
          appendConsoleRules(withFigureToolInstruction(baseContext, lastUser), consoleId),
          // Console-specific prose is untrusted with respect to the verified-tier
          // boundary; restate the server-selected limit last for every request.
          studyStream ? `Keep the selected ${studyStream} study format throughout this answer.` : "",
          answerTierRules(tier),
        ].join("\n\n");
    if (consoleId) console.info(`[AI] console=${consoleId} authed`);
    messages = withProfessorContext(messages, professorContext) as AIChatMessage[];

    // Academic answers are rebuilt in a second pass; only that pass is visible.
    let answerSuffix = "";
    // Grounding citations: name the exact note / PYQ the answer was retrieved
    // from. Computed only for academic answers (the retrieval is local + cheap,
    // and buildCitations returns [] on any corpus problem, so a missing record
    // never breaks an answer). Casual chat gets no citations.
    let verifiedPapers: WebSearchResult[] = [];
    if (diagramRequest || studyStream) {
      // Internal note links for the drawing too — the student asked for the
      // graph links "from internal note and web … at last".
      answerSuffix = `${formatCitations(citations)}${formatGraphLinksBlock(graphLinks)}`;
    }
    if (upgrade) {
      channel?.send({ phase: "drafting", label: "Preparing a first draft…" });
      const [draft, research, related] = await Promise.all([
        aiService.chat(provider, messages),
        deepConceptResearchWithSources(lastUser),
        relatedHistory(user.id, lastUser, typeof body?.session === "string" ? body.session : ""),
      ]);
      verifiedPapers = research.papers;
      const citationBlock = formatCitations(citations);
      answerSuffix = `${related}${formatResearchPaperReferences(research.papers)}${citationBlock}${formatGraphLinksBlock(graphLinks)}`;
      const language = consoleId === "nepali" ? "Write the whole answer in Nepali, preserving the original question verbatim." : "";
      const grounding = [research.context, supplemental].filter(Boolean).join("\n\n");
      messages = upgradeMessages(lastUser, draft, grounding, language, conversationTail, images, tier);
    }

    // Owner request 2026-11-08: EVERY Verner chat question ends with ONE short,
    // meaningful original-research-paper link. This is deliberately OUTSIDE the
    // `upgrade` gate — casual turns and answers with no web search available get
    // it too. It is appended last, after related history, verified paper
    // references and grounding citations.
    // No paper link / citation tail on a drawing or text paraphraser output.
    if (!isDiagram && !isParaphraser) {
      answerSuffix += originalResearchPaperLink(lastUser, verifiedPapers);
    }

    // Live streaming: the connection is already open (above); the pipeline —
    // token-level fence filtering, streamed truncation repair, figure drawing —
    // lives in ai-stream.ts so the guest route streams byte-identically.
    if (stream && channel) {
      const outcome = await streamAnswerToStudent({
        channel,
        service: aiService,
        // A diagram request is pinned to the dedicated free Gemini lane; the
        // service degrades to the shared chain when that key is unset.
        provider: isDiagram ? DIAGRAM_HUB_PROVIDER : studyStream ? "" : provider,
        objective: studyStream === "objective",
        messages,
        logLabel: "[AI stream]",
        doneExtras: { credits: creditsLeft ?? undefined },
        state: streamState,
        suffix: isDiagram ? "" : answerSuffix,
        diagram: isDiagram,
      });
      channel.end();
      return;
    }

    // A diagram request is a drawing, not an essay: no word floor, no
    // continuation passes, no second server figure pass. The hub always
    // streams; this keeps a plain POST honest too.
    if (isDiagram) {
      const drawn = await aiService.chat(DIAGRAM_HUB_PROVIDER, messages);
      res.json({
        response: drawn,
        generatedFigures: [],
        citations: [],
        credits: creditsLeft ?? undefined,
        aiSpark: { tier, limit: aiSparkLimitFor(tier), remaining: sparkRemaining },
        images: { accepted: images.length, rejected: rejectedImages },
      });
      return;
    }

    // Server-side answer completion (owner requirements 2026-09-29/30): the
    // reply is repaired for TRUNCATION first — a sentence that stops mid-clause
    // is the worst failure mode and used to ship silently — and only then
    // raised to the 150-word depth-scaled floor. Enforced in code, not prompted.
    const completed = await completeAnswer({
      chat: (turn) => aiService.chat(provider, turn),
      maxFloorRetries: upgrade ? 0 : undefined,
      finishReason: () => aiService.getLastFinishReason(),
      messages,
      tail: messages.slice(-6),
      question: lastUser,
    });
    if (completed.notes.length) {
      console.info(`[AI] reply repair: ${completed.notes.join("; ")}`);
    }
    // Figure fences -> drawn pictures (or an honest inline note on failure).
    const { text: response, figures } = await resolveFiguresInText(completed.text + answerSuffix);
    res.json({
      response,
      generatedFigures: figures.map((f) => ({ prompt: f.prompt, url: f.url, reason: f.reason })),
      citations,
      credits: creditsLeft ?? undefined,
      aiSpark: { tier, limit: aiSparkLimitFor(tier), remaining: sparkRemaining },
      replyFloor: {
        floor: completed.floor,
        words: completed.words,
        expanded: completed.expanded,
        continued: completed.continued,
        continuations: completed.continuations,
      },
      images: { accepted: images.length, rejected: rejectedImages },
    });
  } catch (err: any) {
    console.error("AI chat error:", err);
    // The AI-spark refund lives in the `finish`/`close` hooks above — a
    // failed or disconnected attempt never keeps the spark it drew.
    // The SSE channel opens before the research step, so the response may
    // already be mid-stream: send an error frame (a JSON status would throw
    // ERR_HTTP_HEADERS_SENT) and close, or the student waits on a silent
    // connection forever.
    if (res.headersSent) {
      const errorId = newErrorId();
      logServerError(err, errorId, "POST /api/ai");
      if (!res.writableEnded) {
        res.write(
          `event: error\ndata: ${JSON.stringify({ error: "AI request failed", errorId })}\n\n`,
        );
        if (!channel) res.end();
      }
      channel?.end();
      return;
    }
    // Budget-exhaustion/timeouts are a slow-provider condition, not a server
    // bug — answer with a retryable 504 + a human message instead of the
    // generic "Internal server error" (the 2026-09-26 console report).
    const message = String(err?.message ?? "");
    if (/timeout|timed out|deadline/i.test(message)) {
      const errorId = newErrorId();
      logServerError(err, errorId, "POST /api/ai");
      res.setHeader(ERROR_ID_HEADER, errorId);
      res
        .status(504)
        .json({
          error: "The AI took too long to answer. Please try again in a moment.",
          errorId,
        });
      return;
    }
    serverError(res, err);
  }
});

export default router;
