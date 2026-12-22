import { Request, Response, NextFunction } from "express";
import { verifyAccessToken } from "../auth/token-verify.js";
import { getProfileGateRow } from "../db/repositories/user.repository.js";
import { runAsPostHogUser } from "../lib/posthog.js";
import { extractToken, hasFullAccess, isApprovedAccount, type AuthedRequest } from "./auth";
import {
  ensureDailyCredits,
  spendCredits,
  refundCredits,
} from "../services/credit.service.js";

// ── Feature cost table (CONTENT sparks only) ────────────────────────────────
// Veer / AI Studio routes meter AI sparks separately (middleware/aiSparkGate.ts
// + api/ai.ts). This table is for legacy requireCredit() hooks on non-AI
// features — aiChat stays at 0 so nothing here ever bills chat.
const PREMIUM_FEATURES = {
  lab: { cost: 0, requiresPremium: false },
  aiChat: { cost: 0, requiresPremium: false },
  bookmarks: { cost: 0, requiresPremium: false },
  progress: { cost: 0, requiresPremium: false },
  premiumLab: { cost: 0, requiresPremium: false },
};

export type FeatureKey = keyof typeof PREMIUM_FEATURES;

interface ResolvedCreditUser {
  userId: string;
  email: string | undefined;
  role: string | null;
  premiumStatus: boolean;
}

/**
 * Resolve the authenticated user and profile flags, reusing `req.user` when
 * `requireAuth` has already run on this request so we do not hit Supabase Auth
 * and `profiles` a second time.
 */
async function resolveCreditUser(req: Request): Promise<ResolvedCreditUser | null> {
  const existing = (req as Partial<AuthedRequest>).user;
  if (existing?.id) {
    return {
      userId: existing.id,
      email: existing.email || undefined,
      role: existing.role ? existing.role.toUpperCase() : null,
      premiumStatus: existing.premiumStatus === true,
    };
  }

  const token = extractToken(req);
  if (!token) return null;

  const authUser = await verifyAccessToken(token);
  if (!authUser) return null;

  const userId = authUser.id;
  const profile = await getProfileGateRow(userId);

  if (!isApprovedAccount(profile?.access_status)) {
    return null;
  }

  return {
    userId,
    email: authUser.email ?? undefined,
    role: (profile?.role as string | undefined)?.toUpperCase() ?? null,
    premiumStatus: profile?.premium_status ?? false,
  };
}

/**
 * Express middleware: authenticate + check credits/premium for a feature.
 * Always pair with `requireAuth` first (so req.user is present) OR this
 * middleware performs its own lightweight auth.
 *
 * 401 — unauthenticated
 * 402 — insufficient credits / premium required
 * 200 — pass
 */
export function requireCredit(
  feature: FeatureKey,
  cost: number = 0,
): (req: Request, res: Response, next: NextFunction) => Promise<void> {
  return async (req, res, next) => {
    try {
      const resolved = await resolveCreditUser(req);
      if (!resolved) {
        res.status(401).json({ error: "Unauthorized" });
        return;
      }

      const { userId, email, role, premiumStatus } = resolved;

      // BILL-EVERYONE: PRO is unlimited and free; everyone else — owners
      // included — pays from the same daily spark pool. The owner ON/OFF
      // coin switch was removed 2026-11-06.
      if (premiumStatus === true) {
        runAsPostHogUser(userId, () => next());
        return;
      }

      const featureConfig = PREMIUM_FEATURES[feature];
      const actualCost = cost > 0 ? cost : (featureConfig?.cost ?? 0);

      // Free feature, no premium gate → nothing to bill or check. Skip the
      // extra queries (this middleware guards bookmarks/progress/etc too).
      if (actualCost === 0 && !featureConfig?.requiresPremium) {
        runAsPostHogUser(userId, () => next());
        return;
      }

      if (featureConfig?.requiresPremium && !premiumStatus) {
        res.status(402).json({
          error: "Premium required",
          message: "This feature requires premium access. Please contact the owner to upgrade.",
        });
        return;
      }

      // Fresh daily pool first (lazy midnight reset), then an ATOMIC spend —
      // the old read-then-write deduction lost concurrent updates and could
      // spend a balance the user no longer had.
      const ensured = await ensureDailyCredits(userId, email, role, premiumStatus);
      if (ensured.unlimited) {
        runAsPostHogUser(userId, () => next());
        return;
      }
      if (ensured.credits < actualCost) {
        res.status(402).json({
          error: "Insufficient credits",
          required: actualCost,
          current: ensured.credits,
          message: "You've used all of today's credits. The pool resets at 12:00 AM — or contact the owner to add credits.",
        });
        return;
      }

      const remaining = await spendCredits(userId, actualCost, `Used for ${feature} feature`);
      if (remaining === null) {
        res.status(402).json({
          error: "Insufficient credits",
          required: actualCost,
          current: ensured.credits,
          message: "You've used all of today's credits. The pool resets at 12:00 AM — or contact the owner to add credits.",
        });
        return;
      }

      // Charged upfront — but if the feature then fails server-side, the
      // student never received it: refund automatically on any 5xx.
      res.on("finish", () => {
        if (res.statusCode >= 500) {
          refundCredits(userId, actualCost, `Refund: ${feature} failed (HTTP ${res.statusCode})`).catch(
            (refundErr) => {
              console.error(
                `[CreditRefund] CRITICAL: Failed to refund ${actualCost} credits to user ${userId} after ${feature} failed (HTTP ${res.statusCode}):`,
                refundErr,
              );
            },
          );
        }
      });

      runAsPostHogUser(userId, () => next());
    } catch (err) {
      console.error("Credit check error:", err);
      res.status(500).json({ error: "Internal server error" });
    }
  };
}

/**
 * Express middleware: require premium access (or privileged role).
 * 401 — unauthenticated
 * 402 — not premium / not privileged
 * 200 — pass
 */
export async function requirePremium(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const resolved = await resolveCreditUser(req);
    if (!resolved) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const { userId, role, premiumStatus } = resolved;

    if (!hasFullAccess(role, premiumStatus)) {
      res.status(402).json({
        error: "Premium required",
        message: "This feature requires premium access. Please contact the owner to upgrade.",
      });
      return;
    }

    runAsPostHogUser(userId, () => next());
  } catch (err) {
    console.error("Premium check error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
}
