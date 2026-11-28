import { Router, Request, Response } from "express";
import { requireAuth, type AuthedRequest } from "../../middleware/auth";
import { normalizeRole } from "../../auth/types";
import { serverError } from "../../middleware/error-handler";
import {
  getProfileById,
  listPremiumRequests,
} from "../../db/repositories/user.repository.js";
import { listCreditTransactions } from "../../db/repositories/credit.repository.js";
import { ensureDailyCredits, DAILY_CREDIT_POOL } from "../../services/credit.service.js";
import { mobileCreditsResponseSchema } from "./cluster-e-schemas.js";

/**
 * GET /api/mobile/credits — the shared spark read for the native /billing AND
 * /credits screens (Wave 3 cluster E). Both website sections call the SAME two
 * endpoints (frontend/lib/api/credits.ts → getUserCredits `/api/user/me` +
 * getUserTransactions `/api/user/credits/transactions`); this thin adapter
 * folds them into one mobile-v1 envelope so the native client makes one call.
 *
 * REUSE: identical DB reads to backend/src/api/user/profile.controller.ts
 * (`/me` + `/credits/transactions`) — ensureDailyCredits, getProfileById,
 * listPremiumRequests, listCreditTransactions. No new data source, no writes.
 *
 * ACCESS: /billing and /credits are minLevel "member"
 * (frontend/lib/core/navigation.ts) — requireAuth (any signed-in account).
 * Auth-gated per-user financial data → private, no-store.
 *
 * ADDITIVE: no existing route changes.
 */
const router = Router();

router.get("/", requireAuth, async (req: Request, res: Response) => {
  const user = (req as AuthedRequest).user;
  try {
    const ensured = await ensureDailyCredits(user.id, user.email, user.role);
    const { data: profile, error } = await getProfileById(
      user.id,
      "id, full_name, role, credits, credits_limit, premium_status, premium_approved_at",
    );
    if (error) {
      serverError(res, error, "mobile-credits");
      return;
    }
    const { data: pendingRequests } = await listPremiumRequests(user.id, 5);
    const { data: transactions, error: txError } = await listCreditTransactions(user.id, 50);
    if (txError) {
      serverError(res, txError, "mobile-credits");
      return;
    }

    const info = {
      id: user.id,
      email: user.email,
      fullName: (profile?.full_name as string | null) ?? null,
      role: normalizeRole(profile?.role as string | null) ?? user.role,
      plan: user.plan ?? (profile?.premium_status === true ? "pro" : "member"),
      credits: ensured.unlimited
        ? ((profile?.credits as number | undefined) ?? 0)
        : ((profile?.credits as number | undefined) ?? ensured.credits),
      dailyPool: ensured.unlimited ? null : DAILY_CREDIT_POOL,
      creditsLimit: (profile?.credits_limit as number | undefined) ?? 100,
      premiumStatus: (profile?.premium_status as boolean | undefined) ?? false,
      premiumApprovedAt: (profile?.premium_approved_at as string | null) ?? null,
      pendingRequests: pendingRequests ?? [],
    };

    res.setHeader("Cache-Control", "private, no-store");
    const body = { ok: true as const, data: { info, transactions: transactions ?? [] } };
    mobileCreditsResponseSchema.parse(body);
    res.json(body);
  } catch (err: unknown) {
    console.error(err);
    serverError(res, err);
  }
});

export default router;