import { createHash } from "node:crypto";
import type { Request, Response } from "express";
import { supabaseAdmin } from "../db/supabase";
import { getProfileAccessRow } from "../db/repositories/user.repository.js";
import { getGuestDeviceId, issueGuestDeviceCookie } from "./guestQuota";

/**
 * One account per device until owner approval (policy 2026-11-19):
 * A device may hold at most one signup that is still PENDING or already ACTIVE.
 * REJECTED releases the binding so the guest can try again with a new account.
 *
 * Device id = HttpOnly `neb-gid` cookie (guestQuota). Bindings live in
 * `guest_chat_usage` under a non-expiring day so quota cleanup never drops them.
 */

export const DEVICE_SIGNUP_LIMIT_MESSAGE =
  "Only one account can be created from this device.";

/** Header sent by Web and Android clients with a stable per-device identifier. */
export const DEVICE_ID_HEADER = "x-rn-device-id";

const DEVICE_HEADER_RE = /^[a-zA-Z0-9._:-]{8,128}$/;

/** Far-future day: survives the guest_chat_usage `day < today` cleanup. */
const PERMANENT_DAY = "9999-12-31";

/** Day-independent, non-reversible device key (raw device id never stored). */
function deviceHash(deviceId: string): string {
  return createHash("sha256").update(`signup-dev:${deviceId}`).digest("hex").slice(0, 32);
}

function bindingPrefix(deviceId: string): string {
  return `signupdev:${deviceHash(deviceId)}:`;
}

function bindingKey(deviceId: string, userId: string): string {
  return `${bindingPrefix(deviceId)}${userId}`;
}

function referralBindingPrefix(deviceId: string): string {
  return `refdev:${deviceHash(deviceId)}:`;
}

function referralBindingKey(deviceId: string, userId: string): string {
  return `${referralBindingPrefix(deviceId)}${userId}`;
}

/**
 * Extract device identifiers for this request from `X-Rn-Device-Id` and the
 * HttpOnly `neb-gid` cookie. When `res` is supplied and neither exists, a
 * fresh `neb-gid` cookie is minted so subsequent calls share the identity.
 */
export function getRequestDeviceIds(
  req: Request,
  res?: Response,
): { primary: string | null; all: string[] } {
  const rawHeader = typeof req.get === "function"
    ? req.get(DEVICE_ID_HEADER)
    : typeof req.headers?.[DEVICE_ID_HEADER] === "string"
      ? (req.headers[DEVICE_ID_HEADER] as string)
      : undefined;
  const trimmedHeader = rawHeader?.trim() ?? "";
  const headerId = DEVICE_HEADER_RE.test(trimmedHeader) ? trimmedHeader : null;
  let cookieId = getGuestDeviceId(req);
  if (!headerId && !cookieId && res) {
    cookieId = issueGuestDeviceCookie(res);
  }
  const all = [...new Set([headerId, cookieId].filter((v): v is string => Boolean(v)))];
  return {
    primary: headerId ?? cookieId ?? null,
    all,
  };
}

// ── In-memory fallback (used when guest_chat_usage is unavailable) ──────────
const memBindings = new Map<string, Set<string>>();
const memReferralBindings = new Map<string, Set<string>>();

/** Read the user ids bound to this device (DB first, in-memory mirror). */
async function boundUserIds(deviceId: string): Promise<string[]> {
  const prefix = bindingPrefix(deviceId);
  try {
    const { data, error } = await supabaseAdmin
      .from("guest_chat_usage")
      .select("client_key")
      .like("client_key", `${prefix}%`);
    if (error) {
      console.warn("[device-signup] DB read failed, using in-memory bindings:", error.message);
      return [...(memBindings.get(deviceHash(deviceId)) ?? [])];
    }
    const ids = (data ?? [])
      .map((row) => (typeof row.client_key === "string" ? row.client_key.slice(prefix.length) : ""))
      .filter((id) => id.length > 0);
    return [...new Set(ids)];
  } catch (err) {
    console.warn("[device-signup] DB read threw, using in-memory bindings:", err instanceof Error ? err.message : err);
    return [...(memBindings.get(deviceHash(deviceId)) ?? [])];
  }
}

export interface DeviceSignupCheck {
  /** True when the device already holds an unapproved or approved account. */
  limited: boolean;
  /** The device identity (existing cookie or freshly minted). */
  deviceId: string;
}

/**
 * Decide whether this device may create ANOTHER account. `exceptUserId`
 * excludes an account from the check (OAuth re-check must not block itself).
 */
export async function checkDeviceSignupLimit(
  req: Request,
  res: Response,
  exceptUserId?: string,
): Promise<DeviceSignupCheck> {
  const deviceId = getGuestDeviceId(req) ?? issueGuestDeviceCookie(res);
  const userIds = (await boundUserIds(deviceId)).filter((id) => id !== exceptUserId);
  if (userIds.length === 0) return { limited: false, deviceId };

  try {
    const rows = await Promise.all(userIds.map((id) => getProfileAccessRow(id)));
    const limited = rows.some((row) => {
      const status = row?.access_status ?? "PENDING";
      return status === "PENDING" || status === "ACTIVE";
    });
    return { limited, deviceId };
  } catch (err) {
    console.warn("[device-signup] status read threw, allowing signup:", err instanceof Error ? err.message : err);
    return { limited: false, deviceId };
  }
}

/**
 * Record that this device created this account. Best-effort: the account
 * already exists, so a storage failure must not fail the signup response —
 * the in-memory mirror still enforces the limit on this instance.
 */
export async function bindDeviceToAccount(deviceId: string, userId: string): Promise<void> {
  const key = bindingKey(deviceId, userId);
  try {
    const { error } = await supabaseAdmin
      .from("guest_chat_usage")
      .upsert(
        { client_key: key, day: PERMANENT_DAY, count: 1 },
        { onConflict: "client_key", ignoreDuplicates: true },
      );
    if (error) {
      console.warn("[device-signup] bind write failed, using in-memory binding:", error.message);
      rememberMem(deviceId, userId);
    }
  } catch (err) {
    console.warn("[device-signup] bind write threw, using in-memory binding:", err instanceof Error ? err.message : err);
    rememberMem(deviceId, userId);
  }
}

/**
 * Record that this device viewed/generated a referral code for `userId`.
 * Stored under `refdev:` so it never triggers the `signupdev:` one-account
 * signup restriction on shared devices.
 */
export async function bindReferralDevice(deviceId: string, userId: string): Promise<void> {
  const normalized = deviceId.trim();
  if (!normalized || !userId) return;
  const key = referralBindingKey(normalized, userId);
  rememberReferralMem(normalized, userId);
  try {
    const { error } = await supabaseAdmin
      .from("guest_chat_usage")
      .upsert(
        { client_key: key, day: PERMANENT_DAY, count: 1 },
        { onConflict: "client_key", ignoreDuplicates: true },
      );
    if (error) {
      console.warn("[referral-device] bind write failed, using in-memory binding:", error.message);
    }
  } catch (err) {
    console.warn("[referral-device] bind write threw, using in-memory binding:", err instanceof Error ? err.message : err);
  }
}

async function boundReferralUserIds(deviceId: string): Promise<string[]> {
  const prefix = referralBindingPrefix(deviceId);
  const memIds = [...(memReferralBindings.get(deviceHash(deviceId)) ?? [])];
  try {
    const { data, error } = await supabaseAdmin
      .from("guest_chat_usage")
      .select("client_key")
      .like("client_key", `${prefix}%`);
    if (error) {
      console.warn("[referral-device] DB read failed, using in-memory bindings:", error.message);
      return memIds;
    }
    const dbIds = (data ?? [])
      .map((row) => (typeof row.client_key === "string" ? row.client_key.slice(prefix.length) : ""))
      .filter((id) => id.length > 0);
    return [...new Set([...dbIds, ...memIds])];
  } catch (err) {
    console.warn("[referral-device] DB read threw, using in-memory bindings:", err instanceof Error ? err.message : err);
    return memIds;
  }
}

/**
 * Returns true if ANY of the candidate device ids is already bound to
 * `referrerUserId` via either `refdev:` (referral screen) or `signupdev:`
 * (account creation). Stops referral farming even if the embedded 8-char
 * device suffix is manually stripped from the code.
 */
export async function isAnyDeviceLinkedToReferrer(
  deviceIds: string[],
  referrerUserId: string,
): Promise<boolean> {
  if (!referrerUserId) return false;
  const uniqueIds = [...new Set(deviceIds.map((id) => id.trim()).filter(Boolean))];
  for (const id of uniqueIds) {
    const [signupIds, refIds] = await Promise.all([
      boundUserIds(id),
      boundReferralUserIds(id),
    ]);
    if (signupIds.includes(referrerUserId) || refIds.includes(referrerUserId)) {
      return true;
    }
  }
  return false;
}

function rememberMem(deviceId: string, userId: string): void {
  const hash = deviceHash(deviceId);
  const set = memBindings.get(hash) ?? new Set<string>();
  set.add(userId);
  memBindings.set(hash, set);
}

function rememberReferralMem(deviceId: string, userId: string): void {
  const hash = deviceHash(deviceId);
  const set = memReferralBindings.get(hash) ?? new Set<string>();
  set.add(userId);
  memReferralBindings.set(hash, set);
}

/** Test hook: drop the in-memory mirror between cases. */
export function resetDeviceSignupMemory(): void {
  memBindings.clear();
  memReferralBindings.clear();
}