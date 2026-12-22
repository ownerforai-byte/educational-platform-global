import { Request, Response, NextFunction } from "express";
import type { AuthedRequest } from "./auth";
import { getClientIp } from "../utils/clientIp";
import {
  configureRateLimitStore,
  failClosedOnStoreError,
  getRateLimitStore,
  resetRateLimitStoreForTests,
} from "./rateLimitStore";

configureRateLimitStore();

/**
 * Positive-number env parsing. `Number("abc")` is NaN, and a NaN limit
 * silently disables the limiter (`count > NaN` is always false), so anything
 * unusable falls back to the built-in default instead of failing open.
 */
function positiveNumber(raw: string | undefined, fallback: number): number {
  const value = Number(raw);
  return Number.isFinite(value) && value > 0 ? value : fallback;
}

const WINDOW_MS = positiveNumber(process.env.RATE_LIMIT_WINDOW_MS, 60_000);
// Global default per IP per window. Raised from 20 (2026-09-25): a normal
// curriculum page load fires a dozen parallel content calls and was tripping
// the old cap in real use.
const MAX_REQUESTS = positiveNumber(process.env.RATE_LIMIT_MAX_REQUESTS, 60);
// Strict tier for credential endpoints: brute-force protection. Override with
// AUTH_RATE_LIMIT_MAX_REQUESTS if needed.
//
// Lowered 10 → 5 (2026-09-25 security pass): the pre-deploy checklist asks for
// at most 5 login attempts per minute per IP.
const AUTH_MAX_REQUESTS = positiveNumber(process.env.AUTH_RATE_LIMIT_MAX_REQUESTS, 5);
// OAuth needs its own bucket. One Google sign-in costs a CSRF POST + a session
// POST (and a retry on a cold backend), so sharing the 5/min password bucket
// rate-limited legitimate social logins after two or three attempts. These
// endpoints are not password brute-force vectors: the session exchange is
// validated against a Supabase access token.
const OAUTH_MAX_REQUESTS = positiveNumber(process.env.OAUTH_RATE_LIMIT_MAX_REQUESTS, 20);
// Password reset gets its own, much longer window: the checklist asks for 3
// attempts per hour per IP (email-bombing + reset-token guessing).
const PASSWORD_RESET_MAX_REQUESTS = positiveNumber(
  process.env.PASSWORD_RESET_RATE_LIMIT_MAX_REQUESTS,
  3,
);
const PASSWORD_RESET_WINDOW_MS = positiveNumber(
  process.env.PASSWORD_RESET_RATE_LIMIT_WINDOW_MS,
  60 * 60 * 1000,
);

// Image generation burns the platform image key per drawing and is open to
// EVERY signed-in user (owner request 2026-10-04) — its own modest tier keeps
// one account/IP from draining the key while a normal study session still
// draws freely (one figure-mode drawing = the vector pass + a raster retry).
const AI_IMAGE_MAX_REQUESTS = positiveNumber(
  process.env.AI_IMAGE_RATE_LIMIT_MAX_REQUESTS,
  12,
);
// Shared per-account daily budget for every paid community/curation reply.
const COMMUNITY_AI_REPLY_MAX_REQUESTS = positiveNumber(
  process.env.COMMUNITY_AI_REPLY_MAX_REQUESTS,
  6,
);
const COMMUNITY_AI_REPLY_WINDOW_MS = positiveNumber(
  process.env.COMMUNITY_AI_REPLY_WINDOW_MS,
  24 * 60 * 60 * 1000,
);

type Tier = "support" | "auth" | "oauth" | "password-reset" | "guest-ai" | "ai-image" | "community-ai-reply" | "default" | "default-unlimited";

/** Which tier does this request fall into? */
function tierFor(originalUrl: string | undefined): Tier {
  const url = originalUrl ?? "";
  // Social sign-in handshake: its own bucket, checked BEFORE the credential
  // tier so a CSRF/session call never burns a password-attempt slot.
  if (
    url.startsWith("/api/auth/oauth/csrf") ||
    url.startsWith("/api/auth/oauth/session")
  ) {
    return "oauth";
  }
  // Password reset first: its own long window (3/hour).
  if (url.startsWith("/api/auth/reset-password") || url.startsWith("/api/auth/forgot-password")) {
    return "password-reset";
  }
  // Credential endpoints: strictest (brute-force protection). signup belongs
  // here too — mass account creation is the same abuse class as credential
  // stuffing, and it used to sit on the 60/min default tier.
  if (
    url.startsWith("/api/auth/login") ||
    url.startsWith("/api/auth/refresh") ||
    url.startsWith("/api/auth/signup")
  ) {
    return "auth";
  }
  // Guest AI is anonymous and burns paid credits: standard cap. Authenticated
  // AI stays unlimited by design (2026-09-20) — enforced upstream at the
  // provider gateway. Use originalUrl (not req.path) so the check works both
  // at the app level and when this middleware is reused inside a router.
  if (url.startsWith("/api/ai/guest")) return "guest-ai";
  if (url.startsWith("/api/ai/platform-guide")) return "guest-ai";
  // Matched on the exact path so the cheap image-history CRUD below it is
  // not charged against the drawing budget. The Google image search joins
  // this tier: it burns the free CSE quota (100/day) instead of a generation.
  const pathOnly = (url.split("?")[0] ?? "").replace(/\/+$/, "");
  if (
    pathOnly === "/api/ai/image" ||
    pathOnly === "/api/ai/figure" ||
    pathOnly === "/api/ai/image-search"
  ) {
    return "ai-image";
  }
  // /api/ai/* now uses the same per-IP tier as everything else (was
  // "default-unlimited" / max: Infinity). This caps AI-spam and provider
  // cost drain while keeping the free-tier provider chain intact upstream.
  if (url.startsWith("/api/ai")) return "default";
  return "default";
}

interface TierLimit {
  max: number;
  windowMs: number;
}

const TIERS: Record<Tier, TierLimit> = {
  // Support mail is a real outbound email: bound it per ACCOUNT (not per IP)
  // so a shared school network cannot mute legitimate deletion requests.
  support: { max: 5, windowMs: 60 * 60 * 1000 },
  auth: { max: AUTH_MAX_REQUESTS, windowMs: WINDOW_MS },
  oauth: { max: OAUTH_MAX_REQUESTS, windowMs: WINDOW_MS },
  "password-reset": { max: PASSWORD_RESET_MAX_REQUESTS, windowMs: PASSWORD_RESET_WINDOW_MS },
  "guest-ai": { max: MAX_REQUESTS, windowMs: WINDOW_MS },
  "ai-image": { max: AI_IMAGE_MAX_REQUESTS, windowMs: WINDOW_MS },
  "community-ai-reply": { max: COMMUNITY_AI_REPLY_MAX_REQUESTS, windowMs: COMMUNITY_AI_REPLY_WINDOW_MS },
  default: { max: MAX_REQUESTS, windowMs: WINDOW_MS },
  "default-unlimited": { max: Infinity, windowMs: WINDOW_MS },
};

export function rateLimit(req: Request, res: Response, next: NextFunction) {
  if (
    req.originalUrl.startsWith("/api/auth/oauth/csrf") ||
    req.originalUrl.startsWith("/api/auth/oauth/session")
  ) {
    res.setHeader("Cache-Control", "no-store");
  }
  void applyLimit(req, res, next, tierFor(req.originalUrl), getClientIp(req));
}

/**
 * Account-scoped budget for support mail. Mount ONLY after `requireAuth`, so
 * `req.user` is trusted server state — never a client-supplied id.
 */
export function supportRequestLimit(req: Request, res: Response, next: NextFunction) {
  // Guests may send support too (no sign-in wall on the contact form):
  // a signed-in account is keyed by its id, a guest by its IP.
  const user = (req as AuthedRequest).user;
  const identity = user?.id ?? `ip:${req.ip ?? "unknown"}`;
  void applyLimit(req, res, next, "support", identity);
}

/**
 * Per-account budget for one-click Veer replies. Mount after `requireAuth`.
 * Idempotency (one reply per post) is enforced in the route; this only bounds generation spam.
 */
export function communityAiReplyLimit(req: Request, res: Response, next: NextFunction) {
  const user = (req as AuthedRequest).user;
  if (!user) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  void applyLimit(req, res, next, "community-ai-reply", user.id);
}

/**
 * Same budget as the Ask AI button. Paid callers fail closed on store errors:
 * an unavailable counter must never become an unlimited provider budget.
 */
export async function reserveCommunityAiReply(userId: string): Promise<boolean> {
  const limit = TIERS["community-ai-reply"];
  if (!Number.isFinite(limit.max)) return true;
  try {
    const entry = await getRateLimitStore().hit(`community-ai-reply:${userId}`, limit.windowMs);
    return entry.count <= limit.max;
  } catch {
    return false;
  }
}

async function applyLimit(
  req: Request,
  res: Response,
  next: NextFunction,
  tier: Tier,
  identity: string,
) {
  const limit = TIERS[tier] ?? TIERS.default;

  if (!Number.isFinite(limit.max)) {
    next();
    return;
  }

  // Per-tier isolation (Greptile review 2026-09-25): one shared counter let a
  // heavy curriculum page (>10 content calls) consume the login/refresh budget
  // and 429 the user's next authentication attempt.
  const id = `${tier}:${identity}`;
  try {
    const entry = await getRateLimitStore().hit(id, limit.windowMs);
    if (entry.count > limit.max) {
      const retryAfterSec = Math.max(1, Math.ceil((entry.reset - Date.now()) / 1000));
      res.setHeader("Retry-After", String(retryAfterSec));
      res.status(429).json({ error: "Too many requests" });
      return;
    }
    next();
  } catch {
    // Store failure must not take down the API. Fail CLOSED in production when
    // a shared store is configured: a Redis outage can never silently disable
    // rate limiting.
    if (failClosedOnStoreError) {
      res.setHeader("Retry-After", "1");
      res.status(429).json({ error: "Too many requests" });
      return;
    }
    next();
  }
}

/** Test hook: clear the in-memory hit counters. */
export function resetRateLimits(): void {
  resetRateLimitStoreForTests();
  getRateLimitStore().clear();
}
