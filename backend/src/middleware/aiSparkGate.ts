import { Request, Response, NextFunction } from "express";
import { consumeUserSlot, rollbackUserSlot } from "../utils/guestQuota";
import { readCreditsBalance } from "../db/repositories/credit.repository.js";
import { refundCredits, spendCredits } from "../services/credit.service.js";
import {
  AI_SPARK_LIMITS,
  aiSparkIsMetered,
  aiSparkTierFor,
  type AiSparkTier,
} from "../utils/aiSpark";
import { getUserFromRequest, type AuthedRequest } from "./auth";
import { runAsPostHogUser } from "../lib/posthog.js";

/**
 * Minimum wallet spark balance required to unlock AI tools and non-owner tier
 * contents. Strictly above the default DAILY_CREDIT_POOL (4), so normal
 * starter balances stay Member-gated while referral rewards (100 sparks)
 * unlock Verner AI and Plus/Pro content immediately.
 */
export const SPARK_ACCESS_MIN_BALANCE = 5;

export async function hasWalletSparksForAccess(userId: string): Promise<boolean> {
  try {
    const balance = await readCreditsBalance(userId);
    return balance >= SPARK_ACCESS_MIN_BALANCE;
  } catch {
    return false;
  }
}

/**
 * Verner AI spark gate — one AI spark per successful request for signed-in
 * users. When a tier's daily AI spark pool is 0 (Member with earned referral
 * sparks) or exhausted, falls back to spending 1 earned wallet spark from
 * `profiles.credits` (refunded automatically if the request fails/aborts).
 */
export function requireAiSpark(): (
  req: Request,
  res: Response,
  next: NextFunction,
) => Promise<void> {
  return async (req, res, next) => {
    const user = (req as AuthedRequest).user;
    if (!user) {
      next();
      return;
    }

    const tier = aiSparkTierFor(user);
    if (!aiSparkIsMetered(tier)) {
      next();
      return;
    }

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
        const left = await spendCredits(user.id, 1, "Verner AI tool spark");
        if (left === null) {
          res.status(402).json({
            error: "Daily AI sparks used",
            remaining: 0,
            limit,
            message: `You've used all ${limit} AI sparks for today — they reset at 12:00 AM UTC, or refer a friend to get 100 sparks for Verner AI and content.`,
          });
          return;
        }
        usedWalletSpark = true;
      }
    } else {
      const left = await spendCredits(user.id, 1, "Verner AI tool spark");
      if (left === null) {
        res.status(402).json({
          error: "No AI sparks available",
          remaining: 0,
          limit,
          message: "Refer a friend to get 100 sparks for Verner AI and content, or upgrade to Plus.",
        });
        return;
      }
      usedWalletSpark = true;
    }

    // `finish` never fires when the client aborts (Stop button / disconnect),
    // which used to burn a spark with no answer. `close` covers that path;
    // the guard settles the refund exactly once.
    let sparkSettled = false;
    const settleSpark = () => {
      if (sparkSettled) return;
      sparkSettled = true;
      if (res.statusCode >= 400 || !res.writableEnded || res.locals?.generationFailed) {
        if (usedWalletSpark) {
          refundCredits(user.id, 1, "Refund: Verner AI tool request did not complete").catch(() => {});
        } else {
          rollbackUserSlot(user.id).catch(() => {});
        }
      }
    };
    res.on("finish", settleSpark);
    res.on("close", settleSpark);

    next();
  };
}

const STUDIO_TIERS = new Set<AiSparkTier>(["plus", "pro", "owner"]);
const VEER_CHAT_TIERS = STUDIO_TIERS;

const veerChatDenied = (res: Response) => {
  res.status(403).json({
    error: "Verner chat opens at Plus",
    message:
      "Members can use Community and bot answers on posts. Private Verner Study, Nepali, and Grammar chats open on the Plus plan — or refer a friend to get 100 sparks for Verner AI and content.",
  });
};

/** After `requireAuth` — blocks Member tier unless they hold earned referral sparks. */
export function requireVeerChatTier() {
  return async (req: Request, res: Response, next: NextFunction) => {
    const user = (req as AuthedRequest).user;
    if (!user) {
      veerChatDenied(res);
      return;
    }
    if (VEER_CHAT_TIERS.has(aiSparkTierFor(user))) {
      next();
      return;
    }
    if (await hasWalletSparksForAccess(user.id)) {
      next();
      return;
    }
    veerChatDenied(res);
  };
}

/**
 * Math, diagrams, deep-dive, search, and quiz are Plus and above, or unlocked
 * with earned referral sparks (`profiles.credits >= SPARK_ACCESS_MIN_BALANCE`).
 */
export function requirePlusAiStudio(): (
  req: Request,
  res: Response,
  next: NextFunction,
) => Promise<void> {
  return async (req, res, next) => {
    const user = await getUserFromRequest(req);
    if (!user) {
      res.status(403).json({
        error: "Verner studio opens at Plus",
        message:
          "Math, diagrams, deep-dive, and quiz open on the Plus plan — or refer a friend to get 100 sparks for Verner AI and content.",
      });
      return;
    }
    if (!STUDIO_TIERS.has(aiSparkTierFor(user)) && !(await hasWalletSparksForAccess(user.id))) {
      res.status(403).json({
        error: "Verner studio opens at Plus",
        message:
          "Math, diagrams, deep-dive, and quiz open on the Plus plan — or refer a friend to get 100 sparks for Verner AI and content.",
      });
      return;
    }
    (req as AuthedRequest).user = user;
    runAsPostHogUser(user.id, () => next());
  };
}

/** Run AI spark metering only when the session is signed in. */
export function aiSparkGateIfAuthed(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  if ((req as AuthedRequest).user) {
    void requireAiSpark()(req, res, next);
    return;
  }
  next();
}
