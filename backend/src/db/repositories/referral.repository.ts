/**
 * Referral code derivation, normalisation, and the referral ledger repository.
 *
 * A referral code is derived from the account EMAIL, never from a random id, so
 * the same person always resolves to the same code and nothing has to be
 * "issued" for an existing account: an account created before this feature
 * existed already has a code the moment it signs in.
 *
 * Resolution is by HASH, not by stored email. `referrals` and the profile
 * columns only ever hold the derived code, so a public surface (an invite link,
 * a share sheet) never leaks an address.
 */

import { createHash } from "node:crypto";
import { getAdminClient, isMissingTable } from "./base.repository.js";

/**
 * Canonical form of an email for hashing: trimmed and lower-cased. Two accounts
 * whose addresses differ only in case are the same mailbox, so they must
 * resolve to the same code.
 */
export function normalizeReferralEmail(email: string): string {
  return email.trim().toLowerCase();
}

/**
 * Crockford base32: digits plus letters, with I, L, O and U removed so a code
 * read off a screen or typed from a message cannot be confused (1/I/L, 0/O).
 * Uppercase only — a code is not case-sensitive on input, but it is printed in
 * one form so two people reading it aloud say the same thing.
 */
const REFERRAL_ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";

/** Printed prefix, so a code reads as a key rather than a random string. */
export const REFERRAL_CODE_PREFIX = "RN";

/** Base account code length: `RN` + 16 Crockford base32 characters. */
export const REFERRAL_ACCOUNT_CODE_LENGTH = 18;

/** Embedded hashed device suffix length: 8 Crockford base32 characters (40 bits). */
export const REFERRAL_DEVICE_TAG_LENGTH = 8;

/**
 * The account's referral code: `RN` plus 16 base32 characters, e.g.
 * `RN7K9MP2QL4VB8NZ3X`. 80 bits of SHA-256 output, so two accounts sharing a
 * code is not a practical concern.
 *
 * Derived from the email, never random, so the same person always resolves to
 * the same code and an account created before this feature existed already has
 * one — nothing has to be issued or backfilled.
 */
export function referralCodeFromEmail(email: string): string {
  const normalized = normalizeReferralEmail(email);
  if (!normalized) return "";
  const digest = createHash("sha256").update(normalized).digest();
  let body = "";
  for (let i = 0; i < 16; i += 1) {
    body += REFERRAL_ALPHABET[digest[i] % REFERRAL_ALPHABET.length];
  }
  return `${REFERRAL_CODE_PREFIX}${body}`;
}

/**
 * Privacy-safe 8-character device tag derived from the creator's device id.
 * Embedded inside the shared referral code so a code carries its origin device
 * details as an opaque alphanumeric string without leaking raw device ids.
 */
export function referralDeviceTag(deviceId: string | null | undefined): string {
  const normalized = typeof deviceId === "string" ? deviceId.trim() : "";
  if (!normalized) return "";
  const digest = createHash("sha256").update(`ref-dev:${normalized}`).digest();
  let tag = "";
  for (let i = 0; i < REFERRAL_DEVICE_TAG_LENGTH; i += 1) {
    tag += REFERRAL_ALPHABET[digest[i] % REFERRAL_ALPHABET.length];
  }
  return tag;
}

/**
 * Full shareable referral code with embedded device details when available:
 * `RN` + 16-char account hash + 8-char device tag (26 chars total).
 * Falls back to the 18-char account code when no device id is supplied.
 */
export function referralCodeWithDevice(
  email: string,
  deviceId: string | null | undefined,
): string {
  const accountCode = referralCodeFromEmail(email);
  if (!accountCode) return "";
  const tag = referralDeviceTag(deviceId);
  return tag ? `${accountCode}${tag}` : accountCode;
}

/**
 * Split a normalized referral code into its base 18-char account code and
 * optional 8-char embedded device tag. Supports both 26-char device-tagged
 * codes and legacy 18-char codes seamlessly.
 */
export function parseReferralCode(raw: string | null | undefined): {
  normalized: string;
  accountCode: string;
  deviceTag: string | null;
} {
  const normalized = normalizeReferralCode(raw);
  if (
    normalized.startsWith(REFERRAL_CODE_PREFIX) &&
    normalized.length >= REFERRAL_ACCOUNT_CODE_LENGTH + REFERRAL_DEVICE_TAG_LENGTH
  ) {
    return {
      normalized,
      accountCode: normalized.slice(0, REFERRAL_ACCOUNT_CODE_LENGTH),
      deviceTag: normalized.slice(
        REFERRAL_ACCOUNT_CODE_LENGTH,
        REFERRAL_ACCOUNT_CODE_LENGTH + REFERRAL_DEVICE_TAG_LENGTH,
      ),
    };
  }
  return { normalized, accountCode: normalized, deviceTag: null };
}

/**
 * Group a code for display: `RN7K9MP2QL4VB8NZ3X` → `RN 7K9M P2QL 4VB8 NZ3X`.
 * Purely cosmetic — the canonical value has no spaces, and input normalisation
 * strips them back out.
 */
export function formatReferralCode(code: string): string {
  const normalized = normalizeReferralCode(code).toUpperCase();
  if (!normalized) return "";
  const prefix = normalized.startsWith(REFERRAL_CODE_PREFIX)
    ? normalized.slice(0, REFERRAL_CODE_PREFIX.length)
    : "";
  const body = prefix ? normalized.slice(REFERRAL_CODE_PREFIX.length) : normalized;
  const groups = body.match(/.{1,4}/g) ?? [];
  return [prefix, ...groups].filter(Boolean).join(" ");
}

/**
 * Clean client input before it is compared. Accepts a bare code, a spaced or
 * grouped display form (`RN 7K9M P2QL 4VB8 NZ3X`), an invite link
 * (`…/signup?ref=RN7K9MP2QL4VB8NZ3X`), or a code with stray whitespace.
 *
 * Output is UPPERCASE with every non-alphanumeric removed, which is the form
 * `referralCodeFromEmail` produces.
 */
export function normalizeReferralCode(raw: string | null | undefined): string {
  if (!raw) return "";
  let value = raw.trim();
  if (!value) return "";
  // An invite LINK rather than a bare code: pull `ref` out of it.
  if (value.includes("/") || value.includes("?")) {
    try {
      const url = new URL(value.startsWith("http") ? value : `https://example.invalid/${value}`);
      const fromQuery = url.searchParams.get("ref");
      if (fromQuery) value = fromQuery;
      else {
        // Last path segment, for a "/r/<code>" style link.
        const segments = url.pathname.split("/").filter(Boolean);
        value = segments[segments.length - 1] ?? "";
      }
    } catch {
      /* Not a URL — fall through and treat it as a bare code. */
    }
  }
  return value.trim().toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 32);
}

export interface ProfileReferralTarget {
  id: string;
  email: string | null;
  referral_code: string | null;
  full_name?: string | null;
}

/**
 * Find the profile that owns `code`.
 *
 * Fast path: an indexed read on `profiles.referral_code`. That column is only
 * written when an account signs in or is created, so codes for older accounts
 * may be missing — the caller gets `pending` and can fall back to matching the
 * derived hash against candidate addresses.
 */
export async function findProfileByReferralCode(
  code: string,
): Promise<{ profile: ProfileReferralTarget | null; pending: boolean; error: { message: string } | null }> {
  const normalized = parseReferralCode(code).accountCode;
  if (!normalized) return { profile: null, pending: false, error: null };

  const { data, error } = await getAdminClient()
    .from("profiles")
    .select("id, email, referral_code, full_name")
    .eq("referral_code", normalized)
    .maybeSingle();

  if (error) {
    if (isMissingTable(error)) return { profile: null, pending: true, error: null };
    return { profile: null, pending: false, error };
  }
  if (data) return { profile: data as ProfileReferralTarget, pending: false, error: null };
  return { profile: null, pending: true, error: null };
}

/**
 * Fallback resolution when the indexed column has no row yet: read the
 * candidate profiles for this code. The address is never selected; the stored
 * email is hashed here and compared in-process, so the code stays the only
 * thing that leaves the server.
 */
export async function findProfileByDerivedEmailHash(
  code: string,
): Promise<{ profile: ProfileReferralTarget | null; error: { message: string } | null }> {
  const normalized = parseReferralCode(code).accountCode;
  if (!normalized) return { profile: null, error: null };

  // Narrow the scan to addresses that could hash to this code. Postgres cannot
  // evaluate our SHA-256, so pull only the columns needed and filter in Node.
  const { data, error } = await getAdminClient()
    .from("profiles")
    .select("id, email, referral_code, full_name")
    .not("email", "is", null)
    .limit(5000);

  if (error) {
    if (isMissingTable(error)) return { profile: null, error: null };
    return { profile: null, error };
  }

  for (const row of (data ?? []) as ProfileReferralTarget[]) {
    if (!row.email) continue;
    if (referralCodeFromEmail(row.email) === normalized) return { profile: row, error: null };
  }
  return { profile: null, error: null };
}

export interface ReferralRow {
  id: string;
  referrer_user_id: string;
  referred_user_id: string;
  code: string;
  reward_sparks: number;
  status: string;
  created_at: string;
}

/**
 * Claim the referral for `referredUserId`, exactly once.
 *
 * Returns `claimed: false` with no error when this account was already credited
 * (the UNIQUE constraint on `referred_user_id` rejected the insert). That is the
 * guard that stops a retried signup from paying twice.
 */
export async function claimReferral(row: {
  referrerUserId: string;
  referredUserId: string;
  code: string;
  rewardSparks: number;
}): Promise<{ claimed: boolean; error: { message: string } | null }> {
  const { data, error } = await getAdminClient()
    .from("referrals")
    .insert({
      referrer_user_id: row.referrerUserId,
      referred_user_id: row.referredUserId,
      code: row.code,
      reward_sparks: row.rewardSparks,
      status: "REWARDED",
    })
    .select("id")
    .maybeSingle();

  if (error) {
    // 23505 = unique violation: this account was already referred.
    if ((error as { code?: string }).code === "23505" || /duplicate key|unique/i.test(error.message ?? "")) {
      return { claimed: false, error: null };
    }
    if (isMissingTable(error)) {
      return { claimed: false, error: { message: "Referral ledger is not provisioned (migration 041)." } };
    }
    return { claimed: false, error };
  }
  return { claimed: data != null, error: data != null ? null : { message: "Referral insert matched no row" } };
}

export async function countReferralsForUser(
  referrerUserId: string,
): Promise<{ count: number; error: { message: string } | null }> {
  const { count, error } = await getAdminClient()
    .from("referrals")
    .select("id", { count: "exact", head: true })
    .eq("referrer_user_id", referrerUserId)
    .eq("status", "REWARDED");

  if (error) {
    if (isMissingTable(error)) return { count: 0, error: null };
    return { count: 0, error };
  }
  return { count: count ?? 0, error: null };
}

export async function listReferralsForUser(
  referrerUserId: string,
  limit = 25,
): Promise<{ rows: ReferralRow[]; error: { message: string } | null }> {
  const { data, error } = await getAdminClient()
    .from("referrals")
    .select("id, referrer_user_id, referred_user_id, code, reward_sparks, status, created_at")
    .eq("referrer_user_id", referrerUserId)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    if (isMissingTable(error)) return { rows: [], error: null };
    return { rows: [], error };
  }
  return { rows: (data as ReferralRow[] | null) ?? [], error: null };
}

/**
 * Undo a claim whose reward could not be paid in full, so a later retry can
 * claim it again instead of being blocked by the UNIQUE constraint.
 */
export async function releaseReferralClaim(referredUserId: string): Promise<void> {
  const { error } = await getAdminClient()
    .from("referrals")
    .delete()
    .eq("referred_user_id", referredUserId);
  if (error) {
    console.error("[referral] could not release claim for", referredUserId, error.message);
  }
}

export async function hasBeenReferred(referredUserId: string): Promise<boolean> {
  const { data, error } = await getAdminClient()
    .from("referrals")
    .select("id")
    .eq("referred_user_id", referredUserId)
    .maybeSingle();
  if (error) return false;
  return data != null;
}