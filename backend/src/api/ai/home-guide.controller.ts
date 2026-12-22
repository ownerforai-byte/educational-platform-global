import { Router, Request, Response } from "express";
import { z } from "zod";
import {
  PLATFORM_GUIDE_CREATOR_REPLY,
  isPlatformGuideCreatorQuestion,
} from "../../ai/prompts/platform-guide.js";
import {
  HOME_GUIDE_SYSTEM_PROMPT,
  sanitizeHomeGuideReply,
} from "../../ai/prompts/home-guide.js";
import { rateLimit } from "../../middleware/rateLimit.js";
import { flushAiEvents, llmFetch } from "../../lib/ai-observability.js";

const router = Router();

const historyTurnSchema = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string().trim().min(1).max(800),
});

const bodySchema = z.object({
  message: z.string().trim().min(1).max(500),
  audience: z.enum(["public", "member"]).optional(),
  history: z.array(historyTurnSchema).max(6).optional(),
});

function readNvidiaKey(): string | undefined {
  const raw = process.env.NVIDIA_API_KEY?.trim() || process.env.NIM_API_KEY?.trim();
  return raw && raw.length > 0 ? raw : undefined;
}

function getNimBaseUrl(): string {
  return (process.env.NVIDIA_API_URL || "https://integrate.api.nvidia.com/v1").replace(/\/+$/, "");
}

function getNimModels(): string[] {
  const candidates = [
    process.env.NVIDIA_HOME_GUIDE_MODEL?.trim(),
    process.env.NVIDIA_MODEL?.trim(),
    "nvidia/nemotron-3.5-lightning-30b-a3b",
    process.env.NVIDIA_MODEL_2?.trim(),
    "google/gemma-3-12b-it",
    process.env.NVIDIA_MODEL_3?.trim(),
    "nvidia/nemotron-3.5-bolt-e4b",
  ].filter((m): m is string => Boolean(m && m.length > 0));
  return Array.from(new Set(candidates));
}

/**
 * POST /api/ai/home-guide
 * Public & Member Home Platform Guide assistant — powered by NVIDIA NIM,
 * requires no auth, and consumes zero sparks.
 */
router.post("/", rateLimit, async (req: Request, res: Response) => {
  const parsed = bodySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "message is required" });
    return;
  }

  const { message, audience, history = [] } = parsed.data;

  if (isPlatformGuideCreatorQuestion(message)) {
    res.json({ reply: PLATFORM_GUIDE_CREATOR_REPLY });
    return;
  }

  const apiKey = readNvidiaKey();
  if (!apiKey) {
    res.status(503).json({
      error: "Guide unavailable",
      message: "The platform guide is briefly offline. Browse Settings or Help to explore.",
    });
    return;
  }

  const baseUrl = getNimBaseUrl();
  const models = getNimModels();
  const timeoutMs = Number(process.env.NVIDIA_HOME_GUIDE_TIMEOUT_MS || 20_000);
  const audienceLine =
    audience === "member"
      ? "VISITOR CONTEXT: Signed-in member exploring the platform."
      : "VISITOR CONTEXT: Public visitor exploring the platform before signing up.";

  const messages = [
    { role: "system", content: HOME_GUIDE_SYSTEM_PROMPT },
    ...history.map((turn) => ({ role: turn.role, content: turn.content })),
    { role: "user", content: `${audienceLine}\n\nQUESTION:\n${message}` },
  ];

  for (const model of models) {
    try {
      const payload: Record<string, unknown> = {
        model,
        messages,
        max_tokens: 320,
        temperature: 0.35,
      };
      if (/nemotron|qwen/i.test(model)) {
        payload.chat_template_kwargs = { enable_thinking: false };
      }

      const upstream = await llmFetch("nvidia", `${baseUrl}/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(timeoutMs),
      });

      if (!upstream.ok) {
        const detail = await upstream.text().catch(() => "");
        console.warn(`[home-guide] NVIDIA NIM (${model}) HTTP ${upstream.status}: ${detail.slice(0, 160)}`);
        continue;
      }

      const data = (await upstream.json()) as {
        choices?: Array<{ message?: { content?: string | null } }>;
      };
      const raw = data?.choices?.[0]?.message?.content?.trim() ?? "";
      if (!raw) {
        console.warn(`[home-guide] NVIDIA NIM (${model}) returned empty content`);
        continue;
      }

      await flushAiEvents();
      res.json({
        reply: sanitizeHomeGuideReply(raw),
      });
      return;
    } catch (err) {
      console.warn(
        `[home-guide] NVIDIA NIM (${model}) failed:`,
        err instanceof Error ? err.message : err,
      );
    }
  }

  await flushAiEvents();
  res.status(502).json({
    error: "Guide unavailable",
    message: "I could not reach the guide right now. Please try again in a moment.",
  });
});

export default router;
