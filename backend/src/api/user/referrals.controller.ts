import { Router, Request, Response } from "express";
import { requireAuth, type AuthedRequest } from "../../middleware/auth";
import { serverError } from "../../middleware/error-handler";
import {
  countReferralsForUser,
  findProfileByDerivedEmailHash,
  findProfileByReferralCode,
  formatReferralCode,
  listReferralsForUser,
  normalizeReferralCode,
  referralCodeFromEmail,
} from "../../db/repositories/referral.repository.js";
import { REFERRAL_REWARD_SPARKS } from "../../services/referral.service.js";
import { PUBLIC_SITE_URL } from "../../config/env.js";

/**
 * GET /api/user/referrals — the signed-in account's own referral surface.
 *
 * Returns the account's code (derived from its email, so it exists for every
 * account including ones created before the feature), the invite link, how many
 * friends have been credited, and the sparks earned.
 *
 * PRIVACY: the code is a hash of the email, never the address. The referral
 * rows are projected to `{ id, createdAt, reward }` — the referred account's id
 * and email are never returned.
 *
 * ACCESS: any signed-in account (requireAuth). Per-user data → private, no-store.
 */
const router = Router();

/**
 * GET /api/referrals/preview?code= — resolve a code to the account behind it,
 * WITHOUT applying anything.
 *
 * This is what lets the signup and sign-in pages say "this code belongs to
 * aarav@example.com" before the visitor commits. It is public on purpose (a
 * signed-out visitor is exactly who needs it) and it reveals only the inviter's
 * masked email and display name — never their id, balance or referral history.
 *
 * Masking: `aarav.sharma@example.com` → `aa•••@example.com`. Enough to
 * recognise a friend, not enough to harvest an address from a guessed code.
 */
router.get("/preview", async (req: Request, res: Response) => {
  const code = normalizeReferralCode(typeof req.query.code === "string" ? req.query.code : "");
  if (!code) {
    res.status(400).json({ valid: false, reason: "no_code" });
    return;
  }

  try {
    const direct = await findProfileByReferralCode(code);
    let profile = direct.profile;
    if (!profile && direct.pending) {
      profile = (await findProfileByDerivedEmailHash(code)).profile;
    }
    if (!profile) {
      res.setHeader("Cache-Control", "public, max-age=60");
      res.json({ valid: false, reason: "not_found", code: formatReferralCode(code) });
      return;
    }

    const email = profile.email ?? "";
    const [local, domain] = email.split("@");
    const maskedEmail = local && domain
      ? `${local.slice(0, 2)}${local.length > 2 ? "•••" : "•"}@${domain}`
      : "";

    res.setHeader("Cache-Control", "public, max-age=60");
    res.json({
      valid: true,
      code: formatReferralCode(code),
      /** Display name of the person whose code this is. */
      inviterName: (profile.full_name ?? "").trim() || null,
      /** Masked address of the inviter — never the full address. */
      inviterEmail: maskedEmail || null,
      rewardPerReferral: REFERRAL_REWARD_SPARKS,
    });
  } catch (err: unknown) {
    console.error(err);
    serverError(res, err);
  }
});

router.get("/", requireAuth, async (req: Request, res: Response) => {
  const user = (req as AuthedRequest).user;
  try {
    const code = referralCodeFromEmail(user.email);
    if (!code) {
      res.status(400).json({ error: "This account has no email address to derive a referral code from." });
      return;
    }

    const [{ count, error: countError }, { rows, error: listError }] = await Promise.all([
      countReferralsForUser(user.id),
      listReferralsForUser(user.id, 25),
    ]);
    if (countError) {
      serverError(res, countError, "user-referrals");
      return;
    }
    if (listError) {
      serverError(res, listError, "user-referrals");
      return;
    }

    res.setHeader("Cache-Control", "private, no-store");
    res.json({
      code,
      /** Display form, e.g. `RN 7K9M P2QL 4VB8 NZ3X`. */
      codeDisplay: formatReferralCode(code),
      inviteLink: `${PUBLIC_SITE_URL}/signup?ref=${code}`,
      /** The address friends see when they apply this code. */
      senderEmail: user.email,
      rewardPerReferral: REFERRAL_REWARD_SPARKS,
      /** Sparks the inviter earns per credited friend. */
      totalEarned: count * REFERRAL_REWARD_SPARKS,
      totalReferrals: count,
      referrals: rows.map((row) => ({
        id: row.id,
        createdAt: row.created_at,
        reward: row.reward_sparks,
        status: row.status,
      })),
    });
  } catch (err: unknown) {
    console.error(err);
    serverError(res, err);
  }
});

export default router;
