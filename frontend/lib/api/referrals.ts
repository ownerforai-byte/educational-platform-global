import { apiFetch } from "../api-client";

/**
 * The signed-in account's referral surface (`GET /api/user/referrals`).
 *
 * The `code` is derived from the account's email on the server — it is a hash,
 * never the address — so every account has one, including accounts created
 * before referrals existed.
 */
export interface ReferralEntry {
  id: string;
  createdAt: string;
  reward: number;
  status: string;
}

export interface MyReferrals {
  code: string;
  /** Display form, e.g. `RN 7K9M P2QL 4VB8 NZ3X`. */
  codeDisplay: string;
  inviteLink: string;
  /** Sparks each side earns per credited friend. */
  rewardPerReferral: number;
  /** Sparks this account has earned from referrals. */
  totalEarned: number;
  totalReferrals: number;
  referrals: ReferralEntry[];
}

export async function getMyReferrals(): Promise<MyReferrals> {
  return apiFetch<MyReferrals>("/api/user/referrals");
}

export interface ReferralReward {
  id: string;
  role: "sender" | "receiver";
  senderEmail: string;
  receiverEmail: string;
  reward: number;
}

export function getReferralRewards(signal: AbortSignal) {
  return apiFetch<{ rewards: ReferralReward[] }>("/api/user/referrals/rewards", {
    signal,
    cache: "no-store",
  });
}

/** What a code resolves to, before anything is applied. */
export interface ReferralPreview {
  valid: boolean;
  code?: string;
  rewardPerReferral?: number;
  reason?: string;
}

/**
 * Check that a code belongs to a real account, without applying it.
 *
 * Public on purpose: a signed-out visitor is exactly who needs it. It answers
 * validity only — the server never returns the inviter's email, name or id.
 */
export async function previewReferral(code: string): Promise<ReferralPreview> {
  const normalized = readReferralParam(code);
  if (!normalized) return { valid: false, reason: "no_code" };
  return apiFetch<ReferralPreview>(`/api/referrals/preview?code=${encodeURIComponent(normalized)}`);
}

/**
 * Canonical form of a code: uppercase, alphanumerics only. Mirrors the server's
 * `normalizeReferralCode`, so what the form shows is what the server compares.
 */
export function readReferralParam(value: string | null | undefined): string {
  if (!value) return "";
  let code = value.trim();
  if (/[/?]/.test(code)) {
    try {
      const url = new URL(code, "https://example.invalid");
      code = url.searchParams.get("ref") || url.pathname.split("/").filter(Boolean).pop() || "";
    } catch {
      return "";
    }
  }
  return code.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 32);
}

/** Group a code for display: `RN7K9MP2QL4VB8NZ3X` → `RN 7K9M P2QL 4VB8 NZ3X`. */
export function formatReferralCode(code: string): string {
  const normalized = readReferralParam(code);
  if (!normalized) return "";
  const prefix = normalized.startsWith("RN") ? "RN" : "";
  const body = prefix ? normalized.slice(2) : normalized;
  const groups = body.match(/.{1,4}/g) ?? [];
  return [prefix, ...groups].filter(Boolean).join(" ");
}
