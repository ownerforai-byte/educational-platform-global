/**
 * Referral reward rules.
 *
 * One reward, paid to BOTH sides, exactly once per new account:
 *   referrer +100 content sparks, new account +100 content sparks.
 *
 * The ledger row is claimed BEFORE either balance moves. A retried signup, a
 * double-tapped form, or a refresh of the confirmation screen all hit the same
 * UNIQUE(referred_user_id) row and the second attempt returns `already_claimed`
 * without touching a balance.
 *
 * A code must resolve to a REAL, DIFFERENT account. A self-referral (same email
 * hashed to the same code) is refused, and an unknown or invented code is
 * refused — nothing is credited for a code that matches nobody.
 */

import {
  registerReferral,
  findProfileByDerivedEmailHash,
  findProfileByReferralCode,
  normalizeReferralCode,
  normalizeReferralEmail,
  parseReferralCode,
  referralCodeFromEmail,
  referralCodeWithDevice,
  referralDeviceTag,
} from "../db/repositories/referral.repository.js";
import { isAnyDeviceLinkedToReferrer } from "../utils/deviceSignup";

/** Sparks granted to each side of a claimed referral. */
export const REFERRAL_REWARD_SPARKS = 100;

export type ReferralOutcome =
  | { status: "pending" }
  /** Applied and both balances credited. */
  | { status: "rewarded"; referrerUserId: string; reward: number }
  /** Code was valid but this account was already credited. No balance moved. */
  | { status: "already_claimed"; referrerUserId: string | null }
  /** Code resolves to the same account being credited. */
  | { status: "self_referral" }
  /** Code was created on the same device attempting to redeem it. */
  | { status: "same_device" }
  /** Code was syntactically fine but matches no account. */
  | { status: "not_found" }
  /** No usable code was supplied. */
  | { status: "no_code" }
  /** Ledger or database problem. */
  | { status: "failed"; message: string };

export interface ApplyReferralInput {
  /** The account being credited (the new signup). */
  userId: string;
  /** The account's own email, used to refuse a self-referral. */
  email: string | null;
  /** Raw code or invite link from the signup form. */
  code: string;
  /** Device identifiers reported by the redeeming request (header + cookie). */
  deviceIds?: string[];
  deferUntilVerified?: boolean;
}

/**
 * Resolve a code to the profile that owns it, using the indexed column first and
 * the derived hash as a fallback for accounts that have not signed in since the
 * feature shipped.
 */
async function resolveReferrer(
  code: string,
): Promise<{ profile: { id: string } | null; failure: ReferralOutcome | null }> {
  const direct = await findProfileByReferralCode(code);
  if (direct.error) return { profile: null, failure: { status: "failed", message: direct.error.message } };
  if (direct.profile) return { profile: direct.profile, failure: null };

  if (direct.pending) {
    const derived = await findProfileByDerivedEmailHash(code);
    if (derived.error) return { profile: null, failure: { status: "failed", message: derived.error.message } };
    if (derived.profile) return { profile: derived.profile, failure: null };
  }
  return { profile: null, failure: null };
}

/**
 * Apply a referral code to a newly created account and grant both sides.
 *
 * Never throws: a referral problem must not fail a signup. The outcome is
 * returned so the caller can report it, and the account keeps working either
 * way.
 */
export async function applyReferral(input: ApplyReferralInput): Promise<ReferralOutcome> {
  const parsed = parseReferralCode(input.code);
  const code = parsed.normalized;
  if (!code) return { status: "no_code" };

  try {
    const resolved = await resolveReferrer(parsed.accountCode);
    if (resolved.failure) return resolved.failure;
    if (!resolved.profile) return { status: "not_found" };

    const referrerUserId = resolved.profile.id;
    if (referrerUserId === input.userId) return { status: "self_referral" };

    // A different account row can still be the same mailbox (a duplicate email
    // identity). Refuse crediting the same person through a second row.
    const ownCode = input.email ? referralCodeFromEmail(normalizeReferralEmail(input.email)) : "";
    if (ownCode && ownCode === parsed.accountCode) return { status: "self_referral" };

    // Cross-device rule: a referral code only pays out when redeemed from a
    // different device than the one that created/viewed the code.
    const candidateDeviceIds = [
      ...new Set((input.deviceIds ?? []).map((id) => id.trim()).filter(Boolean)),
    ];
    if (
      parsed.deviceTag &&
      candidateDeviceIds.some((id) => referralDeviceTag(id) === parsed.deviceTag)
    ) {
      return { status: "same_device" };
    }
    if (
      candidateDeviceIds.length > 0 &&
      (await isAnyDeviceLinkedToReferrer(candidateDeviceIds, referrerUserId))
    ) {
      return { status: "same_device" };
    }

    const status = await registerReferral(input.userId, referrerUserId, code, !input.deferUntilVerified);
    if (status === "already_claimed") return { status, referrerUserId };
    if (status === "pending") return { status };
    if (status !== "rewarded") return { status: "failed", message: "Referral payment was not confirmed." };
    return { status: "rewarded", referrerUserId, reward: REFERRAL_REWARD_SPARKS };
  } catch (err) {
    console.error("[referral] apply failed:", err);
    return { status: "failed", message: "Referral could not be applied." };
  }
}

export {
  normalizeReferralCode,
  parseReferralCode,
  referralCodeFromEmail,
  referralCodeWithDevice,
  referralDeviceTag,
  normalizeReferralEmail,
};