import { Router, Request, Response } from "express";
import { requireAccessTier, requireAuth } from "../../middleware/auth.js";
import { rateLimit } from "../../middleware/rateLimit.js";
import { runPageAgent, type PageAgentChatTurn } from "../../ai/page-agent.service.js";
import { serverError } from "../../middleware/error-handler.js";

const router = Router();

/** Agent mode is a Pro-and-Owner surface; lower tiers keep the AI tools. */
router.use(requireAuth, requireAccessTier("pro"));

function cleanBounded(value: unknown, maxLen: number): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  return trimmed.slice(0, maxLen);
}

router.post("/", requireAuth, rateLimit, async (req: Request, res: Response) => {
  try {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const route = cleanBounded(body.route, 200) || "/home";
    const pageTitle = cleanBounded(body.pageTitle, 200) || "Study Page";
    const template = cleanBounded(body.template, 40);
    const subject = cleanBounded(body.subject, 80);
    const topic = cleanBounded(body.topic, 180);
    const frameSummary = cleanBounded(body.frameSummary, 500);
    const userQuery = cleanBounded(body.userQuery, 500);
    const rawBatch = Number(body.batch);
    const batch = Number.isFinite(rawBatch) && rawBatch >= 1 ? Math.min(Math.trunc(rawBatch), 1000) : 1;
    const excludePrompts = Array.isArray(body.excludePrompts)
      ? body.excludePrompts
          .filter((item): item is string => typeof item === "string" && item.trim().length > 0)
          .slice(-15)
          .map((s) => s.trim().slice(0, 240))
      : [];
    const history: PageAgentChatTurn[] = Array.isArray(body.history)
      ? body.history
          .filter(
            (item): item is { role: unknown; content: unknown } =>
              Boolean(item) && typeof item === "object",
          )
          .map((item): PageAgentChatTurn | null => {
            const role = item.role === "assistant" ? "assistant" : item.role === "user" ? "user" : null;
            const content = cleanBounded(item.content, 1000);
            if (!role || !content) return null;
            return { role, content };
          })
          .filter((x): x is PageAgentChatTurn => x !== null)
          .slice(-10)
      : [];

    const result = await runPageAgent({
      route,
      template,
      pageTitle,
      subject,
      topic,
      frameSummary,
      userQuery,
      batch,
      excludePrompts,
      history,
    });

    res.status(200).json(result);
  } catch (err) {
    console.error("[page-agent] failed:", err);
    if (res.headersSent) return;
    serverError(res, "AI Page Agent is temporarily unavailable. Please try again in a moment.");
  }
});

export default router;
