import { Router, Request, Response } from "express";
import { requireAuth, requireRole, type AuthedRequest } from "../../middleware/auth";
import { serverError } from "../../middleware/error-handler";
import {
  countReferralsForUser,
  indexReferralCode,
  listConfirmedRewards,
  findProfileByDerivedEmailHash,
  findProfileByReferralCode,
  formatReferralCode,
  listReferralsForUser,
  normalizeReferralCode,
  parseReferralCode,
  referralCodeWithDevice,
  referralDeviceTag,
} from "../../db/repositories/referral.repository.js";
import {
  bindReferralDevice,
  getRequestDeviceIds,
  isAnyDeviceLinkedToReferrer,
} from "../../utils/deviceSignup";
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
 * GET /api/referrals/preview?code= — check that a code belongs to a real
 * account, WITHOUT applying anything and WITHOUT revealing whose it is.
 *
 * This is what lets the sign-up page say "this code is valid" before the
 * visitor commits. It is public on purpose (a signed-out visitor is exactly who
 * needs it), and it answers only validity — no email, no name, no id. A code is
 * a hash of an address, so it never reveals one either.
 */
router.get("/preview", async (req: Request, res: Response) => {
  const parsed = parseReferralCode(typeof req.query.code === "string" ? req.query.code : "");
  const code = parsed.normalized;
  if (!code) {
    res.status(400).json({ valid: false, reason: "no_code" });
    return;
  }

  try {
    const direct = await findProfileByReferralCode(parsed.accountCode);
    let profile = direct.profile;
    if (!profile && direct.pending) {
      profile = (await findProfileByDerivedEmailHash(parsed.accountCode)).profile;
    }

    res.setHeader("Cache-Control", "private, no-store");
    if (!profile) {
      res.json({ valid: false, reason: "not_found", code: formatReferralCode(code) });
      return;
    }

    const device = getRequestDeviceIds(req);
    const sameEmbeddedDevice =
      Boolean(parsed.deviceTag) &&
      device.all.some((id) => referralDeviceTag(id) === parsed.deviceTag);
    const sameBoundDevice =
      !sameEmbeddedDevice &&
      device.all.length > 0 &&
      (await isAnyDeviceLinkedToReferrer(device.all, profile.id));
    if (sameEmbeddedDevice || sameBoundDevice) {
      res.json({ valid: false, reason: "same_device", code: formatReferralCode(code) });
      return;
    }

    res.json({
      valid: true,
      code: formatReferralCode(code),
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
    const device = getRequestDeviceIds(req, res);
    const code = referralCodeWithDevice(user.email, device.primary);
    if (!code) {
      res.status(400).json({ error: "This account has no email address to derive a referral code from." });
      return;
    }
    await indexReferralCode(user.id, user.email!);
    if (device.all.length > 0) {
      await Promise.all(device.all.map((id) => bindReferralDevice(id, user.id)));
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

// Only participants can see the two addresses. Never accept a caller-supplied user ID.
router.get("/rewards", requireAuth, async (req: Request, res: Response) => {
  res.setHeader("Cache-Control", "private, no-store");
  try {
    const rewards = await listConfirmedRewards((req as AuthedRequest).user.id);
    res.json({ rewards });
  } catch (err) {
    serverError(res, err, "referral-rewards");
  }
});

export default router;

/**
 * GET /api/user/referrals/lookup?code= — OWNER ONLY.
 *
 * The tracking tool. A code is a hash of an email, so it identifies an account
 * without exposing an address anywhere public; this is the one place that maps
 * a code back to the account that owns it, for support ("a friend gave me this
 * code, who referred them?") and for reconciling a reward.
 *
 * Deliberately NOT part of `/preview`: a signed-out visitor can check that a
 * code is valid, but only an owner can see whose it is.
 */
router.get("/lookup", requireAuth, requireRole("owner"), async (req: Request, res: Response) => {
  const code = normalizeReferralCode(typeof req.query.code === "string" ? req.query.code : "");
  if (!code) {
    res.status(400).json({ error: "Provide ?code=" });
    return;
  }

  try {
    const direct = await findProfileByReferralCode(code);
    let profile = direct.profile;
    if (!profile && direct.pending) {
      profile = (await findProfileByDerivedEmailHash(code)).profile;
    }
    if (!profile) {
      res.status(404).json({ found: false, code: formatReferralCode(code) });
      return;
    }

    const { count } = await countReferralsForUser(profile.id);
    res.setHeader("Cache-Control", "private, no-store");
    res.json({
      found: true,
      code: formatReferralCode(code),
      userId: profile.id,
      email: profile.email,
      fullName: (profile.full_name ?? "").trim() || null,
      totalReferrals: count,
      totalEarned: count * REFERRAL_REWARD_SPARKS,
    });
  } catch (err: unknown) {
    console.error(err);
    serverError(res, err);
  }
});
