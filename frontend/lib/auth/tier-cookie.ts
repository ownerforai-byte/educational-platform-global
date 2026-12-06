/**
 * Reads the `rn-tier` identification cookie the API sets beside the httpOnly
 * session cookie on every sign-in (backend middleware/auth.ts). It tells a
 * signed-in visitor's access rung without waiting for a profile fetch, so the
 * site can land them on their tier home directly.
 *
 * Display hint only: every gate still enforces the tier from the verified
 * server session, so a tampered cookie can never unlock anything.
 */
export type TierCookie = "guest" | "member" | "plus" | "pro" | "owner";

const TIER_COOKIE = "rn-tier";

export function readTierCookie(): TierCookie {
  if (typeof document === "undefined") return "guest";
  const match = document.cookie.match(new RegExp(`(?:^|; )${TIER_COOKIE}=([^;]+)`));
  const value = match?.[1] as TierCookie | undefined;
  return value && ["member", "plus", "pro", "owner"].includes(value) ? value : "guest";
}

/** Clear the hint on sign-out so the next visitor never inherits a tier. */
export function clearTierCookie(): void {
  if (typeof document === "undefined") return;
  document.cookie = `${TIER_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax`;
}
