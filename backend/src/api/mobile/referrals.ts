import { Router, Request, Response } from "express";
import { requireAuth, type AuthedRequest } from "../../middleware/auth";
import { serverError } from "../../middleware/error-handler";
import {
  countReferralsForUser,
  formatReferralCode,
  listReferralsForUser,
  referralCodeFromEmail,
} from "../../db/repositories/referral.repository.js";
import { REFERRAL_REWARD_SPARKS } from "../../services/referral.service.js";
import { PUBLIC_SITE_URL } from "../../config/env.js";

/**
 * GET /api/mobile/referrals — the native /referrals screen.
 *
 * REPLACES the previous hardcoded "coming soon" payload: the same real data the
 * website's /referrals page reads (`/api/user/referrals`), in the mobile-v1
 * envelope so the native client makes one call.
 *
 * ACCESS: /referrals is minLevel "plus" on the website, but the CODE itself is
 * harmless and every account has one — requireAuth keeps it available to any
 * signed-in account so a member can still invite friends. Per-user data →
 * private, no-store.
 *
 * ADDITIVE: no existing route shape changes.
 */
const router = Router();

router.get("/", requireAuth, async (req: Request, res: Response) => {
  const user = (req as AuthedRequest).user;
  try {
    const code = referralCodeFromEmail(user.email);
    if (!code) {
      res.status(400).json({
        ok: false,
        error: { code: "NO_EMAIL", message: "This account has no email address to derive a referral code from." },
      });
      return;
    }

    const [{ count, error: countError }, { rows, error: listError }] = await Promise.all([
      countReferralsForUser(user.id),
      listReferralsForUser(user.id, 25),
    ]);
    if (countError) {
      serverError(res, countError, "mobile-referrals");
      return;
    }
    if (listError) {
      serverError(res, listError, "mobile-referrals");
      return;
    }

    res.setHeader("Cache-Control", "private, no-store");
    res.json({
      ok: true as const,
      data: {
        title: "Referrals",
        description: "Invite a friend to Verner. When they join with your code, you both get sparks.",
        enabled: true,
        code,
        codeDisplay: formatReferralCode(code),
        inviteLink: `${PUBLIC_SITE_URL}/signup?ref=${code}`,
        /** The address friends see when they apply this code. */
        senderEmail: user.email,
        rewardPerReferral: REFERRAL_REWARD_SPARKS,
        rewardDescription: `You and your friend each get ${REFERRAL_REWARD_SPARKS} sparks when they sign up with your code.`,
        totalReferrals: count,
        totalEarned: count * REFERRAL_REWARD_SPARKS,
        referrals: rows.map((row) => ({
          id: row.id,
          createdAt: row.created_at,
          reward: row.reward_sparks,
          status: row.status,
        })),
      },
    });
  } catch (err: unknown) {
    console.error(err);
    serverError(res, err);
  }
});

export default router;
