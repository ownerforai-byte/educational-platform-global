import { Router, Request, Response } from "express";
import { requireAuth, type AuthedRequest } from "../../middleware/auth.js";
import { serverError } from "../../middleware/error-handler.js";
import {
  countReferralsForUser,
  indexReferralCode,
  formatReferralCode,
  listReferralsForUser,
  listTopReferrers,
  referralCodeWithDevice,
} from "../../db/repositories/referral.repository.js";
import { bindReferralDevice, getRequestDeviceIds } from "../../utils/deviceSignup.js";
import { REFERRAL_REWARD_SPARKS } from "../../services/referral.service.js";
import { PUBLIC_SITE_URL } from "../../config/env.js";

/**
 * GET /api/mobile/referrals — the native /referrals screen.
 *
 * REPLACES the previous hardcoded "coming soon" payload: the same real data the
 * website's /referrals page reads (`/api/user/referrals`), in the mobile-v1
 * envelope so the native client makes one call.
 *
 * ACCESS: open to every signed-in tier (Member, Plus, Pro, Owner) —
 * requireAuth keeps the account's own code private and no-store while letting
 * any signed-in student invite friends.
 *
 * ADDITIVE: no existing route shape changes.
 */
const router = Router();

router.get("/", requireAuth, async (req: Request, res: Response) => {
  const user = (req as AuthedRequest).user;
  try {
    const device = getRequestDeviceIds(req, res);
    const code = referralCodeWithDevice(user.email, device.primary);
    if (!code) {
      res.status(400).json({
        ok: false,
        error: { code: "NO_EMAIL", message: "This account has no email address to derive a referral code from." },
      });
      return;
    }
    await indexReferralCode(user.id, user.email!);
    if (device.all.length > 0) {
      await Promise.all(device.all.map((id) => bindReferralDevice(id, user.id)));
    }

    const [{ count, error: countError }, { rows, error: listError }, { rows: topReferrers }] = await Promise.all([
      countReferralsForUser(user.id),
      listReferralsForUser(user.id, 25),
      listTopReferrers(10),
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
        description: "Refer a friend and get 100 sparks each for Verner AI and tier content.",
        enabled: true,
        code,
        codeDisplay: formatReferralCode(code),
        inviteLink: `${PUBLIC_SITE_URL}/signup?ref=${code}`,
        rewardPerReferral: REFERRAL_REWARD_SPARKS,
        rewardDescription: `You and your friend each get ${REFERRAL_REWARD_SPARKS} sparks for Verner AI and tier content when they sign up with your code.`,
        totalReferrals: count,
        totalEarned: count * REFERRAL_REWARD_SPARKS,
        referrals: rows.map((row) => ({
          id: row.id,
          createdAt: row.created_at,
          reward: row.reward_sparks,
          status: row.status,
        })),
        topReferrers,
      },
    });
  } catch (err: unknown) {
    console.error(err);
    serverError(res, err);
  }
});

export default router;
