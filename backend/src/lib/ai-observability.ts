/**
 * PostHog AI Observability by manual capture.
 *
 * The app calls its model providers over plain `fetch`, so `llmFetch` sends the
 * request unchanged and reads a copy of the response to record one
 * `$ai_generation` (or `$ai_embedding`) event.
 *
 * Privacy mode: only metadata is captured (provider, model, tokens, latency,
 * trace ids). Prompt and completion text is never sent to PostHog.
 * Nothing is recorded outside `runAiTurn` (dev scripts) or without PostHog.
 * The distinct id comes from the PostHog request context.
 */
import { AsyncLocalStorage } from "node:async_hooks";
import { createHash, randomUUID } from "node:crypto";
import { captureEvent, getPostHog } from "./posthog.js";

interface AiTurn {
  traceId: string;
  sessionId: string | null;
  pending: Promise<unknown>[];
}

interface LlmFetchOptions {
  /** Needed when the model is in the URL rather than the request body. */
  model?: string;
  kind?: "generation" | "embedding";
}

const turns = new AsyncLocalStorage<AiTurn>();
const SESSION_ID_RE = /^[A-Za-z0-9\-_~.@()!':|]{1,200}$/;

/** Group every model call made inside `fn` into one trace. */
export function runAiTurn<T>(fn: () => T, sessionId?: string): T {
  const session = sessionId && SESSION_ID_RE.test(sessionId) ? sessionId : null;
  return turns.run({ traceId: randomUUID(), sessionId: session, pending: [] }, fn);
}

/**
 * Group the turns of one chat thread. The client sends no conversation id, so
 * it is derived from the user and the thread's opening message.
 */
export function setAiConversation(
  userId: string,
  messages: ReadonlyArray<{ role: string; content: unknown }>,
): void {
  const turn = turns.getStore();
  const opening = messages.find((m) => m.role === "user")?.content;
  if (!turn || typeof opening !== "string" || !opening) return;
  const digest = createHash("sha256").update(`${userId}\n${opening}`).digest("hex");
  turn.sessionId = `chat-${digest.slice(0, 32)}`;
}

/**
 * Wait, briefly, for this turn's events to be sent (the API can run
 * serverless). Never rejects.
 */
export async function flushAiEvents(): Promise<void> {
  const turn = turns.getStore();
  if (!turn?.pending.length) return;
  let timer: NodeJS.Timeout | undefined;
  await Promise.race([
    Promise.allSettled(turn.pending.splice(0)),
    new Promise<void>((resolve) => {
      timer = setTimeout(resolve, 2500);
    }),
  ]);
  clearTimeout(timer);
}

export async function llmFetch(
  provider: string,
  url: string,
  init: RequestInit,
  options: LlmFetchOptions = {},
): Promise<Response> {
  const turn = turns.getStore();
  if (!turn || !getPostHog()) return fetch(url, init);

  const startedAt = Date.now();
  const record = (result: Record<string, unknown>) => {
    turn.pending.push(
      captureGeneration(turn, provider, url, init, options, startedAt, result).catch(() => {}),
    );
  };

  let res: Response;
  try {
    res = await fetch(url, init);
  } catch (err) {
    record({ $ai_is_error: true, $ai_error: errorText(err) });
    throw err;
  }

  try {
    const copy = res.clone();
    const request = parseJson(init.body);
    const isStream = request?.stream === true || url.includes(":streamGenerateContent");
    if (res.ok && isStream) {
      // Read alongside the caller so tokens are not delayed.
      turn.pending.push(
        readStream(copy, startedAt)
          .then((result) => captureGeneration(turn, provider, url, init, options, startedAt, result))
          .catch(() => {}),
      );
    } else {
      const text = await copy.text();
      record(
        res.ok
          ? { $ai_http_status: res.status, ...readResponse(parseJson(text)) }
          : { $ai_http_status: res.status, $ai_is_error: true, $ai_error: text.slice(0, 500) },
      );
    }
  } catch (err) {
    // The caller reads the same body and handles the same failure.
    record({ $ai_http_status: res.status, $ai_is_error: true, $ai_error: errorText(err) });
  }
  return res;
}

async function captureGeneration(
  turn: AiTurn,
  provider: string,
  url: string,
  init: RequestInit,
  options: LlmFetchOptions,
  startedAt: number,
  result: Record<string, unknown>,
): Promise<void> {
  const request = parseJson(init.body);
  const isEmbedding = options.kind === "embedding";
  const isStream = request?.stream === true || url.includes(":streamGenerateContent");
  await captureEvent({
    event: isEmbedding ? "$ai_embedding" : "$ai_generation",
    properties: {
      $ai_trace_id: turn.traceId,
      $ai_session_id: turn.sessionId,
      $ai_span_id: randomUUID(),
      $ai_provider: provider,
      $ai_model: options.model ?? request?.model,
      $ai_base_url: new URL(url).origin,
      $ai_latency: (Date.now() - startedAt) / 1000,
      $ai_stream: isStream,
      $ai_temperature: request?.temperature ?? request?.generationConfig?.temperature,
      $ai_max_tokens: request?.max_tokens ?? request?.generationConfig?.maxOutputTokens,
      ...result,
    },
  });
}

function usageProperties(data: any): Record<string, unknown> {
  const usage = data?.usage ?? data?.x_groq?.usage;
  const gemini = data?.usageMetadata;
  const input = usage?.prompt_tokens ?? usage?.total_tokens ?? gemini?.promptTokenCount;
  const output =
    usage?.completion_tokens ??
    (gemini
      ? (gemini.candidatesTokenCount ?? 0) + (gemini.thoughtsTokenCount ?? 0)
      : undefined);
  return {
    ...(input !== undefined ? { $ai_input_tokens: input } : {}),
    ...(output !== undefined ? { $ai_output_tokens: output } : {}),
  };
}

function geminiText(data: any): string {
  const parts = data?.candidates?.[0]?.content?.parts;
  return Array.isArray(parts) ? parts.map((p: any) => p?.text ?? "").join("") : "";
}

function outputProperties(stopReason: unknown): Record<string, unknown> {
  return stopReason ? { $ai_stop_reason: stopReason } : {};
}

function readResponse(data: any): Record<string, unknown> {
  const choice = data?.choices?.[0];
  return {
    ...usageProperties(data),
    ...outputProperties(choice?.finish_reason ?? data?.candidates?.[0]?.finishReason),
  };
}

async function readStream(res: Response, startedAt: number): Promise<Record<string, unknown>> {
  let buffer = "";
  let stopReason: unknown;
  let usage: Record<string, unknown> = {};
  let firstTokenAt: number | undefined;
  let failure: Record<string, unknown> = {};

  const readLine = (line: string) => {
    const trimmed = line.trim();
    if (!trimmed.startsWith("data:")) return;
    const event = parseJson(trimmed.slice(5).trim());
    if (!event) return;
    const choice = event.choices?.[0];
    const delta = choice?.delta?.content ?? geminiText(event);
    if (typeof delta === "string" && delta) firstTokenAt ??= Date.now();
    stopReason = choice?.finish_reason ?? event.candidates?.[0]?.finishReason ?? stopReason;
    usage = { ...usage, ...usageProperties(event) };
  };

  try {
    const decoder = new TextDecoder();
    const reader = res.body!.getReader();
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() ?? "";
      lines.forEach(readLine);
    }
    readLine(buffer);
  } catch (err) {
    failure = { $ai_is_error: true, $ai_error: errorText(err) };
  }

  return {
    $ai_http_status: res.status,
    ...usage,
    ...outputProperties(stopReason),
    ...(firstTokenAt ? { $ai_time_to_first_token: (firstTokenAt - startedAt) / 1000 } : {}),
    ...failure,
  };
}

function parseJson(value: unknown): any {
  if (typeof value !== "string") return undefined;
  try {
    return JSON.parse(value);
  } catch {
    return undefined;
  }
}

function errorText(err: unknown): string {
  const message = err instanceof Error ? err.message : String(err);
  return message.replace(/key=[^&\s]+/g, "key=[redacted]").slice(0, 500);
}
