/**
 * LIVE ANSWER STREAMING — the one place every chat surface streams from.
 *
 * Owner requirement (2026-10-01): "the AI must reply like Claude/ChatGPT —
 * it keeps typing and finishes the whole answer, never one complete block at
 * once." Three things make that true, and all three live here:
 *
 *   1. HEADERS FIRST. The SSE response opens (and a heartbeat starts) before
 *      the slow pre-work (web research for grounding), so the browser is
 *      connected and the UI can show live status instead of staring at a
 *      pending fetch for 15+ seconds and then receiving a burst.
 *   2. TOKEN-LEVEL DELTAS. FigureStreamFilter forwards every delta that cannot
 *      start a figure fence immediately, so prose types itself out.
 *   3. CONTINUATION. A cut answer (finish_reason=length) is repaired by
 *      streaming a continuation onto the same bubble, so "complete knowledge"
 *      keeps arriving past the model's single-response limit.
 *
 * The route keeps ownership of billing (credits / guest slot) and rolls the
 * charge back only when `state.streamedAny` is still false — a partial answer
 * the student actually watched arrive is the service being paid for.
 */
import type { Response } from "express";
import type { AIService, AIChatMessage } from "../../ai/service";
import {
  FigureStreamFilter,
  drawReplyFigure,
  type FigureSpec,
  type ReplyFigureResult,
} from "../../ai/image-gen";
import {
  MAX_CONTINUATIONS,
  continuationRequest,
  describeVerdict,
  detectTruncation,
  joinContinued,
} from "../../ai/truncation";
import {
  floorWordsForQuestion,
  wordCount,
  REPLY_FLOOR_WORDS,
} from "../../ai/syllabus-anchor";
import { logServerError, newErrorId } from "../../middleware/error-handler";

/** Keep hosting platforms (Vercel, Cloud Functions) from closing a quiet stream. */
const HEARTBEAT_MS = 15_000;

/** A live SSE channel: `send` writes one JSON event, `end` closes cleanly. */
export interface SseChannel {
  send(obj: unknown): void;
  end(): void;
}

/**
 * Open the SSE response immediately — headers, no body yet — and keep it alive
 * with comment heartbeats until `end()`. Safe to call once per response.
 */
export function openSseChannel(res: Response): SseChannel {
  res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");
  if (typeof res.flushHeaders === "function") res.flushHeaders();

  const write = (payload: string) => {
    if (res.writableEnded) return;
    res.write(payload);
    // express-compression-style flush when a proxy adds it; harmless otherwise.
    const flushable = res as unknown as { flush?: () => void };
    if (typeof flushable.flush === "function") flushable.flush();
  };

  const heartbeat = setInterval(() => write(": ping\n\n"), HEARTBEAT_MS);

  return {
    send: (obj: unknown) => write(`data: ${JSON.stringify(obj)}\n\n`),
    end: () => {
      clearInterval(heartbeat);
      if (!res.writableEnded) res.end();
    },
  };
}

/** Mutable per-request state the route reads after the stream settles. */
export interface StreamState {
  /** True as soon as ANY character or image placeholder reached the student. */
  streamedAny: boolean;
}

export type StreamOutcome =
  | { status: "done" }
  | { status: "failed"; errorId: string };

export interface StreamAnswerArgs {
  channel: SseChannel;
  service: AIService;
  /** "" = run the ordered provider chain (agnes → internal). */
  provider: string;
  messages: AIChatMessage[];
  /** Log prefix, e.g. "[AI stream]" / "[AI guest stream]". */
  logLabel: string;
  /** Extra fields merged into the terminal `done` event (credits/remaining). */
  doneExtras: Record<string, unknown>;
  state: StreamState;
  /** Verified, user-scoped history links appended after the answer. */
  suffix?: string;
  /** Diagram Hub: one SVG + at most four bullets, no prose floor, no server figures. */
  diagram?: boolean;
  /** Completed objective sets don't need a prose expansion pass. */
  objective?: boolean;
}

/**
 * Stream the provider's answer to the student, draw any requested figures, and
 * repair a truncated reply with streamed continuations. Never throws for a
 * provider failure: the student gets a generic `event: error` frame (with a
 * correlation id) and the caller decides what to refund.
 */
export async function streamAnswerToStudent(
  args: StreamAnswerArgs,
): Promise<StreamOutcome> {
  const { channel, service, provider, messages, logLabel, doneExtras, state, diagram } = args;

  // Visible progress from the very first moment the answer work begins.
  channel.send({
    phase: "writing",
    label: diagram ? "Drawing the diagram…" : "Writing the answer…",
  });

  const figFilter = new FigureStreamFilter();
  const pendingFigures: Array<{
    id: number;
    prompt: string;
    drawn: Promise<ReplyFigureResult>;
  }> = [];
  let figureSeq = 0;
  let acc = "";
  let continued = 0;

  const emitFigures = (specs: FigureSpec[]) => {
    // The Diagram Hub's SVG IS the answer; never launch a second server draw.
    if (diagram) return;
    for (const spec of specs) {
      figureSeq += 1;
      // Start the Gemini round-trip the MOMENT the fence closes, so the draw
      // overlaps the rest of the answer instead of waiting for it to end
      // (owner 2026-10-27: "make their reply a bit fast").
      const drawn = drawReplyFigure(spec.prompt).catch(
        (err): ReplyFigureResult => ({
          reason: err instanceof Error ? err.message : "figure draw failed",
        }),
      );
      pendingFigures.push({ id: figureSeq, prompt: spec.prompt, drawn });
      channel.send({ imageStart: figureSeq, prompt: spec.prompt, caption: spec.caption });
    }
  };

  /**
   * Push one provider delta through the fence filter into SSE events and
   * return the text that reached the student — the caller owns accumulation so
   * a continuation round can be appended to `acc` exactly once.
   */
  const forward = (delta: string): string => {
    const { chunks, figureStarts } = figFilter.push(delta);
    emitFigures(figureStarts);
    let out = "";
    for (const chunk of chunks) {
      out += chunk;
      state.streamedAny = true;
      channel.send({ content: chunk });
    }
    return out;
  };

  /** End of the provider stream: emit the held tail + any dangling figure. */
  const flushTail = (): string => {
    const { tail, figureStarts } = figFilter.flush();
    emitFigures(figureStarts);
    if (tail) {
      state.streamedAny = true;
      channel.send({ content: tail });
    }
    return tail;
  };

  try {
    for await (const delta of service.chatStream(provider, messages)) {
      acc += forward(delta);
    }
    acc += flushTail();

    // Truncation repair, streamed: the continuation is appended to the SAME
    // bubble chunk-by-chunk, so a long "complete knowledge" answer keeps
    // arriving instead of stopping mid-sentence at the model's token limit.
    for (let i = 0; i < MAX_CONTINUATIONS; i += 1) {
      const verdict = detectTruncation(acc, service.getLastFinishReason());
      if (!verdict.truncated) break;
      console.info(`${logLabel} reply repair: ${describeVerdict(verdict)}`);
      channel.send({ continuing: continued + 1, label: "Continuing the answer…" });
      try {
        let nextAcc = "";
        const continuationMessages: AIChatMessage[] = [
          ...messages.slice(-6),
          { role: "assistant", content: acc },
          { role: "user", content: continuationRequest(verdict.detail) },
        ];
        for await (const delta of service.chatStream(provider, continuationMessages)) {
          nextAcc += forward(delta);
        }
        nextAcc += flushTail();
        if (nextAcc.trim()) {
          acc = joinContinued(acc, nextAcc);
          continued += 1;
          continue;
        }
      } catch (contErr) {
        console.warn(`${logLabel} continuation ${i + 1} failed:`, contErr);
      }
      break;
    }

    // Length floor enforcement, streamed: ensure the answer satisfies the hardcoded
    // 250-word minimum per topic. If the provider stopped early (e.g. 100-word brief reply),
    // stream continuation passes with dimensional depth to hit at least 250 words.
    const lastUserMsg =
      [...messages].reverse().find((m) => m.role === "user")?.content ?? "";
    const floor = Math.max(REPLY_FLOOR_WORDS, floorWordsForQuestion(lastUserMsg));

    // A diagram is one SVG + at most four bullets: the academic word floor
    // must never expand it into an essay.
    for (let fRound = 0; !diagram && !args.objective && fRound < 2 && wordCount(acc) < floor; fRound++) {
      const currentWords = wordCount(acc);
      console.info(
        `${logLabel} floor expansion pass ${fRound + 1}: ${currentWords}/${floor} words`,
      );
      channel.send({
        continuing: continued + 1,
        label: "Expanding core mechanisms and details…",
      });

      const floorPrompt = `Your reply has ${currentWords} words, which is below the mandatory ${floor}-word minimum floor for this topic.
Continue writing immediately from where you stopped. Do NOT repeat or restart.
Elaborate deeply on:
- Core ideas, discoverers, and exact dates/timeline.
- How and why this works with complete causal mechanisms and equations ($inline$ and $$display$$ LaTeX).
- Key factors, dependencies, and variables influencing it.
- Defining features and architectural structure.
- Inherent properties and qualitative/quantitative behaviors.
- Concrete real-world applications and exam takeaways.
Continue with the remaining required substance to reach at least ${floor} words for this topic:`;

      try {
        let floorAcc = "";
        const continuationMessages: AIChatMessage[] = [
          ...messages.slice(-6),
          { role: "assistant", content: acc },
          { role: "user", content: floorPrompt },
        ];
        for await (const delta of service.chatStream(provider, continuationMessages)) {
          floorAcc += forward(delta);
        }
        floorAcc += flushTail();
        if (floorAcc.trim()) {
          acc = joinContinued(acc, floorAcc);
          continued += 1;
        } else {
          break;
        }
      } catch (fErr) {
        console.warn(`${logLabel} floor continuation ${fRound + 1} failed:`, fErr);
        break;
      }
    }

    // Draw the figure(s) the model requested. Gemini-first (owner 2026-10-25:
    // reply diagrams "go in the responsibility of gemini no matter which type
    // is it") — the vector figure rides the event as `svg` and the client
    // renders it as an interactive ```svg block; the Agnes raster chain is the
    // fallback. A failed draw reaches the client as imageFailed; no browser
    // runtime is involved.
    // Each figure's draw already started when its fence closed, so the
    // Gemini round-trips overlap the answer itself; here we only collect the
    // results and emit each event the moment its figure lands. The client
    // swaps its placeholder per id, so arrival order between figures is free.
    await Promise.all(
      pendingFigures.map(async (fig) => {
        const t0 = Date.now();
        const result = await fig.drawn;
        const ok = !!(result.url || result.svg);
        console.info(
          ok
            ? `[image-gen] stream fig ${fig.id} ready in ${Date.now() - t0}ms`
            : `[image-gen] stream fig ${fig.id} failed: ${result.reason}`,
        );
        channel.send({
          [ok ? "imageSuccess" : "imageFailed"]: fig.id,
          url: result.url,
          svg: result.svg,
          caption: result.caption,
          reason: ok ? undefined : result.reason,
        });
      }),
    );

    if (args.suffix) {
      state.streamedAny = true;
      channel.send({ content: args.suffix });
    }
    channel.send({
      done: true,
      continued: continued > 0,
      continuations: continued,
      ...doneExtras,
    });
    return { status: "done" };
  } catch (err) {
    // Headers are long gone — the raw provider error must not reach the
    // client. Log it under a correlation id and send only that id.
    const errorId = newErrorId();
    logServerError(err, errorId, `${logLabel.replace(/[[\]]/g, "")} stream`);
    channel.send({ error: "AI request failed", errorId });
    return { status: "failed", errorId };
  }
}
