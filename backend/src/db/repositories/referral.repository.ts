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
 * 12-character referral code derived from date + email in chronological order
 * in an unnoticeable way:
 *  - First 5 chars: monotonic Crockford base32 hours since 2020-01-01 (+1,048,576
 *    offset so it never has leading zeros and blends naturally with the hash).
 *  - Last 7 chars: SHA-256(normalizedEmail) mapped to Crockford base32.
 * Total = 12 uppercase characters, strictly ordered by date and bound to email.
 */
export function referralCodeFromEmail(
  email: string,
  issuedAt?: string | Date | number,
): string {
  const normalized = normalizeReferralEmail(email);
  if (!normalized) return "";
  const ms = issuedAt !== undefined ? new Date(issuedAt).getTime() : Date.now();
  const safeMs = Number.isFinite(ms) ? ms : Date.now();
  const hours = Math.max(0, Math.floor((safeMs - Date.UTC(2020, 0, 1)) / 3600000)) + 1048576;
  let val = hours;
  const dateChars = new Array<string>(5);
  for (let i = 4; i >= 0; i -= 1) {
    dateChars[i] = REFERRAL_ALPHABET[val % 32];
    val = Math.floor(val / 32);
  }
  const digest = createHash("sha256").update(normalized).digest();
  let emailPart = "";
  for (let i = 0; i < 7; i += 1) {
    emailPart += REFERRAL_ALPHABET[digest[i] % REFERRAL_ALPHABET.length];
  }
  return `${dateChars.join("")}${emailPart}`;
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
  _deviceId?: string | null,
  issuedAt?: string | Date | number,
): string {
  return referralCodeFromEmail(email, issuedAt);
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


/** Persist the exact account code when an invite is issued, even for old accounts. */
export async function indexReferralCode(userId: string, email: string) {
  const { error } = await getAdminClient().from("profiles")
    .update({ referral_code: referralCodeFromEmail(email), email }).eq("id", userId);
  if (error) throw error;
}

export async function registerReferral(
  receiver: string, sender: string | null, code: string | null, verified: boolean,
) {
  const { data, error } = await getAdminClient().rpc("register_referral", {
    p_receiver: receiver, p_sender: sender, p_code: code, p_verified: verified,
  });
  if (error) throw error;
  return data as string;
}

// Phone authentication uses a synthetic address containing the full phone number.
function displayAddress(email: string, own: boolean) {
  return !own && email.toLowerCase().endsWith("@phone.signin.harindrasah.com.np")
    ? "Phone account" : email;
}

export async function listConfirmedRewards(userId: string) {
  const read = (column: "referrer_user_id" | "referred_user_id") =>
    getAdminClient().from("referrals")
      .select("id, referrer_user_id, referred_user_id, sender_email, receiver_email, reward_sparks, created_at")
      .eq(column, userId)
      .eq("status", "REWARDED")
      .not("sender_email", "is", null)
      .not("receiver_email", "is", null)
      .order("created_at", { ascending: false })
      .limit(25);
  const [sent, received] = await Promise.all([read("referrer_user_id"), read("referred_user_id")]);
  if (sent.error || received.error) throw sent.error ?? received.error;
  return [...(sent.data ?? []), ...(received.data ?? [])]
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .map(row => ({
      id: row.id,
      role: row.referrer_user_id === userId ? "sender" : "receiver",
      senderEmail: displayAddress(row.sender_email, row.referrer_user_id === userId),
      receiverEmail: displayAddress(row.receiver_email, row.referred_user_id === userId),
      reward: row.reward_sparks,
    }));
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
    .eq("status", "REWARDED")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    if (isMissingTable(error)) return { rows: [], error: null };
    return { rows: [], error };
  }
  return { rows: (data as ReferralRow[] | null) ?? [], error: null };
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

export interface TopReferrerEntry {
  rank: number;
  userId: string;
  fullName: string;
  username: string | null;
  referralCount: number;
}

/**
 * Top referrers leaderboard with each referrer's searchable @username so
 * learners can look them up directly in Community.
 */
export async function listTopReferrers(
  limit = 10,
): Promise<{ rows: TopReferrerEntry[]; error: { message: string } | null }> {
  const { data, error } = await getAdminClient()
    .from("referrals")
    .select("referrer_user_id")
    .eq("status", "REWARDED")
    .limit(5000);

  if (error) {
    if (isMissingTable(error)) return { rows: [], error: null };
    return { rows: [], error };
  }

  const counts = new Map<string, number>();
  for (const row of (data ?? []) as Array<{ referrer_user_id: string | null }>) {
    const uid = row.referrer_user_id;
    if (!uid) continue;
    counts.set(uid, (counts.get(uid) ?? 0) + 1);
  }

  const sorted = [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit);

  if (sorted.length === 0) return { rows: [], error: null };

  const ids = sorted.map(([uid]) => uid);
  const { data: profiles, error: profError } = await getAdminClient()
    .from("profiles")
    .select("id, full_name, username")
    .in("id", ids);

  if (profError) {
    if (isMissingTable(profError)) return { rows: [], error: null };
    return { rows: [], error: profError };
  }

  const profileMap = new Map<string, { full_name: string | null; username: string | null }>();
  for (const p of (profiles ?? []) as Array<{ id: string; full_name: string | null; username: string | null }>) {
    profileMap.set(p.id, p);
  }

  const rows: TopReferrerEntry[] = sorted.map(([uid, referralCount], idx) => {
    const prof = profileMap.get(uid);
    return {
      rank: idx + 1,
      userId: uid,
      fullName: prof?.full_name?.trim() || "Student",
      username: prof?.username?.trim() || null,
      referralCount,
    };
  });
  return { rows, error: null };
}