import { queueSignIn, deliverSignIn } from "../../services/sign-in-mail.js";
import { Request, Response, Router } from "express";
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { isProductionEnv, PUBLIC_SITE_URL } from "../../config/env";
import { getFirestore } from "../../storage/firebase-admin.js";
import { createAuthClient, supabaseAdmin } from "../../db/supabase";
import {
  getProfileById,
  updateProfileFields,
  upsertProfileFields,
} from "../../db/repositories/user.repository.js";
import { ensureDailyCredits } from "../../services/credit.service.js";
import { registerReferral } from "../../db/repositories/referral.repository.js";
import { applyReferral } from "../../services/referral.service.js";
import {
  DEVICE_SIGNUP_LIMIT_MESSAGE,
  bindDeviceToAccount,
  checkDeviceSignupLimit,
  getRequestDeviceIds,
} from "../../utils/deviceSignup";
import {
  clearStatusCookie,
  createStatusToken,
  readStatusTokenFromRequest,
  setStatusCookie,
  verifyStatusToken,
} from "../../utils/statusToken";
import { useFirebaseAuth } from "../../auth/auth-mode.js";
import {
  firebaseCreateUser,
  firebaseDeleteUser,
  firebaseSendPasswordResetEmail,
  firebaseSendEmailVerificationEmail,
  firebaseUserExistsByEmail,
  isFirebaseAuthReady,
  revokeFirebaseSessions,
  firebaseSessionEmail,
  verifyFirebaseIdToken,
} from "../../auth/firebase-admin-auth.js";
import { requireAuth, type AuthedRequest } from "../../middleware/auth";
import { verifyAccessToken } from "../../auth/token-verify.js";
import { captureEvent, identifyPostHogUser } from "../../lib/posthog.js";
import {
  signInWithPassword,
  signUp,
  signOut,
  AuthProviderError,
} from "../../auth/supabase";
import { alignNonOwnerToMemberBaseline, ensureAuthProfile } from "../../services/auth-profile.js";
import {
  sendConditionalNotification,
  sendNotification,
} from "../../notifications/notification.service.js";
import {
  SESSION_COOKIE,
  extractToken,
  getUserFromRequest,
  loadProfileRole,
  loadProfileAccess,
  loadProfilePlan,
  buildSessionUser,
  isOwnerEmail,
  isApprovedAccount,
  tierForUser,
} from "../../middleware/auth";
import { isOriginAllowed } from "../../middleware/cors";
import { normalizeRole, type SessionUser } from "../../auth/types";
import type {
  LoginResponse,
  SignupResponse,
  LogoutResponse,
  MeResponse,
  RefreshResponse,
  ExtendedSessionUser,
} from "../../auth/types";

// ── Cookie helpers ─────────────────────────────────────────────────────────

// Secure flag evaluated per-call (isProductionEnv, not raw NODE_ENV): some
// platform runtimes do not set NODE_ENV, and cross-site OAuth redirects
// require the Secure flag in production.
const cookieOptions = () => ({
  httpOnly: true,
  sameSite: "lax" as const,
  secure: isProductionEnv(),
  path: "/",
});

// CSRF tokens use SameSite=None; Secure in production HTTPS so they survive
// cross-origin OAuth redirects from Google back to the app, while falling back
// to SameSite=Lax over local HTTP dev/test servers where Secure cookies are dropped.
const csrfCookieOptions = () => {
  const prod = isProductionEnv();
  return {
    httpOnly: true,
    sameSite: prod ? ("none" as const) : ("lax" as const),
    secure: prod,
    path: "/",
  };
};

function clearOAuthCsrfCookie(res: Response): void {
  res.clearCookie(OAUTH_CSRF_COOKIE, csrfCookieOptions());
  res.clearCookie(OAUTH_CSRF_COOKIE, cookieOptions());
}

function resolveOAuthRequestOrigin(req: Request): string | null {
  const origin = req.get("origin")?.trim();
  if (origin) return origin;
  const referer = req.get("referer")?.trim();
  if (!referer) return null;
  try {
    return new URL(referer).origin;
  } catch {
    return null;
  }
}

function readAllCookiesNamed(req: Request, name: string): string[] {
  const values: string[] = [];
  const rawHeader = req.headers.cookie;
  if (typeof rawHeader === "string" && rawHeader.length > 0) {
    for (const part of rawHeader.split(";")) {
      const eqIdx = part.indexOf("=");
      if (eqIdx <= 0) continue;
      const key = part.slice(0, eqIdx).trim();
      if (key !== name) continue;
      try {
        values.push(decodeURIComponent(part.slice(eqIdx + 1).trim()));
      } catch {
        values.push(part.slice(eqIdx + 1).trim());
      }
    }
  }
  const parsed = req.cookies?.[name];
  if (typeof parsed === "string" && parsed.length > 0 && !values.includes(parsed)) {
    values.push(parsed);
  }
  return values;
}

function setSessionCookie(res: Response, token: string, expiresInSec?: number): void {
  const maxAge =
    typeof expiresInSec === "number" && Number.isFinite(expiresInSec) && expiresInSec > 0
      ? expiresInSec
      : 3600;
  res.cookie(SESSION_COOKIE, token, { ...cookieOptions(), maxAge: maxAge * 1000 });
  clearStatusCookie(res);
}

/** The refresh token lives 30 days so users stay signed in past the 1h access token. */
const REFRESH_COOKIE = "sb-refresh-token";
const REFRESH_COOKIE_MAX_AGE_SEC = 60 * 60 * 24 * 30;
const OAUTH_CSRF_COOKIE = "oauth-csrf-token";

/**
 * Referral code carried from a shared invite link (`?ref=<code>`) to the signup
 * call. Set by `frontend/middleware.ts`; read here as a fallback when the form
 * does not post the code explicitly.
 */
const REFERRAL_COOKIE = "rn_ref";

/** Social providers the app accepts for OAuth sessions — mirrors the login-form buttons. */
const ALLOWED_OAUTH_PROVIDERS = new Set(["google"]);

function setRefreshCookie(res: Response, token: string): void {
  res.cookie(REFRESH_COOKIE, token, {
    ...cookieOptions(),
    maxAge: REFRESH_COOKIE_MAX_AGE_SEC * 1000,
  });
}

/**
 * Firebase path: the SDK keeps the credential, but a WebView with cleared
 * storage (or private mode) loses it, and then the 1-hour session cookie
 * expiry used to sign the device out. Remember which account this device
 * signed in as (uid only, HttpOnly) so /refresh can renew the session from
 * the Firebase SDK or the native bridge instead of asking for login again.
 */
const DEVICE_ACCOUNT_COOKIE = "rn-acct";
const DEVICE_ACCOUNT_MAX_AGE_SEC = REFRESH_COOKIE_MAX_AGE_SEC;

function setDeviceAccountCookie(res: Response, uid: string): void {
  res.cookie(DEVICE_ACCOUNT_COOKIE, uid, {
    ...cookieOptions(),
    maxAge: DEVICE_ACCOUNT_MAX_AGE_SEC * 1000,
  });
}

function clearDeviceAccountCookie(res: Response): void {
  res.clearCookie(DEVICE_ACCOUNT_COOKIE, cookieOptions());
}

function clearSessionCookie(res: Response): void {
  res.clearCookie(SESSION_COOKIE, cookieOptions());
  res.clearCookie(REFRESH_COOKIE, cookieOptions());
}

// ── Validation schemas ─────────────────────────────────────────────────────

const loginSchema = z
  .object({
    email: z.string().email().optional(),
    password: z.string().min(1).optional(),
    idToken: z.string().min(1).max(8192).optional(),
    referralCode: z.string().trim().max(2048).optional(),
  })
  .refine((body) => Boolean(body.idToken?.trim()) || Boolean(body.email && body.password), {
    message: "Invalid email or password format",
  });

const signupSchema = z
  .object({
    fullName: z.string().trim().min(2).max(80).optional(),
    username: z.string().trim().min(2).max(40).optional(),
    email: z.string().email().optional(),
    password: z.string().min(8).max(72).optional(),
    idToken: z.string().min(1).max(8192).optional(),
    // Referral code or invite link captured on the signup form, or carried in
    // the `rn_ref` cookie from a shared invite link. Optional: a signup without
    // one is a normal signup.
    referralCode: z.string().trim().max(2048).optional(),
  })
  .refine(
    (body) => Boolean(body.idToken?.trim()) || Boolean(body.email && body.password),
    { message: "Invalid signup details" },
  );

const refreshSchema = z.object({
  idToken: z.string().min(1).max(8192).optional(),
});

const oauthSessionSchema = z.object({
  accessToken: z.string().min(1).max(8192),
  refreshToken: z.string().min(1).max(8192).optional(),
  state: z.string().regex(/^[a-f0-9]{64}$/),
  referralCode: z.string().trim().max(2048).optional(),
});

const APP_BRIDGE_COLLECTION = "app_bridge_codes";
const APP_BRIDGE_TTL_MS = 90_000;
const appBridgeMemoryStore = new Map<
  string,
  {
    uid: string;
    email: string;
    token: string;
    next: string;
    expiresAt: number;
    used: boolean;
  }
>();

type WebAppBridgeRecord = {
  uid: string;
  email: string;
  path: string;
  direction: "w2a";
  expiresAt: number;
  used: boolean;
  tier: string;
};

const WEB_APP_BRIDGE_COLLECTION = "web_app_bridge_codes";
const WEB_APP_BRIDGE_TTL_MS = 5 * 60_000;
const WEB_APP_BRIDGE_PREFIX = "VN1";
const webAppBridgeMemoryStore = new Map<string, WebAppBridgeRecord>();

function webAppBridgeSecret(): string {
  return (
    process.env.BRIDGE_SECRET ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.FIREBASE_PRIVATE_KEY ||
    "rn-web-app-bridge-dev"
  );
}

function webAppBridgeMac(direction: string, expiresAt: number, nonce: string, path: string): string {
  return createHmac("sha256", webAppBridgeSecret())
    .update(`${WEB_APP_BRIDGE_PREFIX}.${direction}.${expiresAt}.${nonce}.${path}`)
    .digest("hex")
    .slice(0, 24);
}

function mintWebAppBridgeCode(path: string): { code: string; expiresAt: number } {
  const expiresAt = Date.now() + WEB_APP_BRIDGE_TTL_MS;
  const nonce = randomBytes(8).toString("hex");
  const mac = webAppBridgeMac("w2a", expiresAt, nonce, path);
  return { code: `${WEB_APP_BRIDGE_PREFIX}.w2a.${expiresAt.toString(36)}.${nonce}.${mac}`, expiresAt };
}

/** "VN1.w2a.<exp36>.<nonce>.<mac>" → parts, or null when it is not one. */
function parseWebAppBridgeCode(
  raw: unknown,
): { direction: string; expiresAt: number; nonce: string; mac: string } | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (trimmed.length > 160) return null;
  const parts = trimmed.split(".");
  if (parts.length !== 5 || parts[0] !== WEB_APP_BRIDGE_PREFIX) return null;
  const expiresAt = Number.parseInt(parts[2], 36);
  if (!Number.isFinite(expiresAt) || !/^[a-f0-9]{16}$/.test(parts[3]) || !/^[a-f0-9]{24}$/.test(parts[4])) {
    return null;
  }
  return { direction: parts[1], expiresAt, nonce: parts[3], mac: parts[4] };
}

/** Constant-time check that `mac` matches this direction/expiry/nonce/path. */
function webAppBridgeMacValid(
  parsed: { direction: string; expiresAt: number; nonce: string; mac: string },
  path: string,
): boolean {
  const expected = Buffer.from(webAppBridgeMac(parsed.direction, parsed.expiresAt, parsed.nonce, path));
  const given = Buffer.from(parsed.mac);
  return expected.length === given.length && timingSafeEqual(expected, given);
}

export function sanitizeBridgeNextPath(raw: unknown): string {
  if (typeof raw !== "string") return "/home";
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 512) return "/home";
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.includes("\\")) {
    return "/home";
  }
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed) || trimmed.includes("://")) {
    return "/home";
  }
  return trimmed;
}

// ── Helpers ─────────────────────────────────────────────────────────────────

type AccessStatus = "PENDING" | "ACTIVE" | "REJECTED";

function memberSignupProfileFields(fullName?: string | null): Record<string, unknown> {
  return {
    access_status: "ACTIVE",
    role: "member",
    plan: "member",
    premium_status: false,
    ...(fullName?.trim() ? { full_name: fullName.trim() } : {}),
  };
}

/**
 * Live access state — Firestore `profiles` merged with the legacy Supabase row.
 * The approval gate is retired: only a REJECTED account (an owner decision on
 * that one account) is denied; everything else, including a legacy PENDING
 * row from the gate's era, is active.
 */
async function readAccessStatus(userId: string): Promise<AccessStatus> {
  const { accessStatus } = await loadProfileAccess(userId);
  const raw = typeof accessStatus === "string" ? accessStatus.trim().toUpperCase() : "";
  return raw === "REJECTED" ? "REJECTED" : "ACTIVE";
}

/**
 * 403 for a REJECTED account (or a non-ACTIVE session on /me|/refresh) —
 * never issues or renews session cookies. The signed status credential is
 * issued only as an HttpOnly cookie for the denied-account screen.
 */
function accessDenied(res: Response, _status: AccessStatus, userId?: string): void {
  res.setHeader("Cache-Control", "private, no-store");
  if (userId) setStatusCookie(res, createStatusToken(userId));
  res.status(403).json({
    error: "Account denied",
    code: "ACCOUNT_REJECTED",
    message: "This account was denied. You can create a new account, or leave a message to ravikisan1814@gmail.com.",
  });
}

async function resolveSessionUser(userId: string, email: string): Promise<SessionUser> {
  const role = await loadProfileRole(userId);
  return buildSessionUser(userId, email, role);
}

async function buildExtendedUser(
  userId: string,
  email: string,
  role: string | null,
  fullName?: string | null,
): Promise<ExtendedSessionUser> {
  // Persist the display name on signup/first login (the profiles trigger only
  // copies it from raw_user_meta_data; refresh flows may not have it).
  if (typeof fullName === "string" && fullName.trim().length > 0) {
    await updateProfileFields(userId, { full_name: fullName.trim() });
  }

  // Live plan + role folded the same way requireAuth / spark / section gates do —
  // otherwise /me could leave a Plus/Pro plan account stuck as Member in the UI.
  const planInfo = await loadProfilePlan(userId);
  const session = buildSessionUser(
    userId,
    email,
    normalizeRole(role),
    fullName ?? null,
    planInfo.plan,
    planInfo.premiumStatus,
  );
  const isOwner = session.role === "owner";

  // Lazy midnight reset (owner policy): a session fetched after 12:00 AM
  // reports today's daily pool, not yesterday's spent balance.
  await ensureDailyCredits(userId, email, session.role, session.premiumStatus === true);

  const { data: profile } = await getProfileById(
    userId,
    "full_name, credits, credits_limit, premium_status, premium_approved_at",
  );

  const persistedName =
    typeof profile?.full_name === "string" && profile.full_name.trim()
      ? profile.full_name.trim()
      : null;

  return {
    id: session.id,
    email: session.email,
    fullName: fullName ?? persistedName ?? session.fullName,
    role: session.role,
    plan: session.plan ?? planInfo.plan,
    credits: isOwner ? 999999 : ((profile?.credits as number | undefined) ?? 0),
    creditsLimit: isOwner ? 999999 : ((profile?.credits_limit as number | undefined) ?? 100),
    premiumStatus: isOwner
      ? true
      : (planInfo.premiumStatus ?? (profile?.premium_status as boolean | undefined) ?? false),
    premiumApprovedAt: isOwner
      ? ((profile?.premium_approved_at as string | null) ?? new Date().toISOString())
      : ((profile?.premium_approved_at as string | null) ?? null),
  };
}

// ── Routes ─────────────────────────────────────────────────────────────────

const router = Router();

router.use((_req, res, next) => {
  res.set("Cache-Control", "private, no-store");
  next();
});

/**
 * POST /api/auth/login
 * Body: { email, password }
 * 200 → { user: ExtendedSessionUser, accessToken }
 * 400 → invalid payload
 * 401 → bad credentials
 */
/**
 * Referral code for this request: the explicit body value wins, otherwise the
 * `rn_ref` cookie a shared invite link planted before the visitor signed up.
 */
function readReferralInput(req: Request, bodyCode?: string | null): string {
  const fromBody = (bodyCode ?? "").trim();
  if (fromBody) return fromBody;
  const fromCookie = req.cookies?.[REFERRAL_COOKIE];
  return typeof fromCookie === "string" ? fromCookie.trim() : "";
}

/**
 * Apply a referral and report it on the response without ever failing the auth
 * call. Returns the extra fields to merge into the JSON body.
 */
async function applyReferralForResponse(
  userId: string,
  email: string | null,
  code: string,
  deviceIds: string[] = [],
  deferUntilVerified = false,
): Promise<{ referral?: { applied: boolean; reward: number; status: string } }> {
  if (!code) return {};
  const outcome = await applyReferral({ userId, email, code, deviceIds, deferUntilVerified });
  if (outcome.status === "rewarded") {
    return { referral: { applied: true, reward: outcome.reward, status: outcome.status } };
  }
  if (outcome.status === "failed") {
    console.error("[auth] referral not applied for", userId, outcome.message);
  }
  return { referral: { applied: false, reward: 0, status: outcome.status } };
}

// A login may finish a reservation, but it cannot supply or change the inviter.
async function finishVerifiedReferral(userId: string) {
  try {
    await registerReferral(userId, null, null, true);
  } catch {
    console.warn("[auth] Could not complete a pending referral. Will retry on next login.");
  }
}

async function recordSignIn(id: string, email: string | null | undefined, token: string) {
  if (process.env.NODE_ENV === "test") return;
  try {
    await queueSignIn(id, email, token);
  } catch {
    console.warn("Unable to queue sign-in notification");
  }
}

router.post("/sign-in-report", async (req: Request, res: Response) => {
  const key = process.env.COMMUNITY_BOT_CRON_KEY?.trim();
  if (!key || req.get("x-community-bot-cron-key") !== key) return res.sendStatus(401);
  const id = req.body?.id;
  if (typeof id !== "string" || !/^[a-f0-9]{64}$/.test(id)) return res.sendStatus(400);
  try {
    await deliverSignIn(id);
    return res.sendStatus(204);
  } catch { return res.sendStatus(503); }
});

router.post("/oauth/csrf", (req: Request, res: Response) => {
  const origin = resolveOAuthRequestOrigin(req);
  if (!origin || !isOriginAllowed(origin)) {
    res.setHeader("Cache-Control", "no-store");
    res.status(403).json({ error: "OAuth sign-in is not allowed from this origin" });
    return;
  }

  const csrfToken = randomBytes(32).toString("hex");
  res.cookie(OAUTH_CSRF_COOKIE, csrfToken, {
    ...csrfCookieOptions(),
    maxAge: 10 * 60 * 1000,
  });
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Vary", "Origin");
  res.json({ csrfToken });
});

router.post("/oauth/session", async (req: Request, res: Response) => {
  const parsed = oauthSessionSchema.safeParse(req.body);
  res.setHeader("Cache-Control", "no-store");
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid OAuth session" });
    return;
  }
  const origin = resolveOAuthRequestOrigin(req);
  if (!origin || !isOriginAllowed(origin)) {
    res.status(403).json({ error: "OAuth session exchange is not allowed from this origin" });
    return;
  }
  const csrfToken = req.get("x-csrf-token");
  const cookieTokens = readAllCookiesNamed(req, OAUTH_CSRF_COOKIE);
  // Check all oauth-csrf-token cookies (survives duplicate host/domain cookies).
  // In Firebase Auth mode, verifyAccessToken below also cryptographically verifies
  // the RS256 Google ID token while Origin + CORS-preflighted X-CSRF-Token bind the
  // exchange to our allowed first-party origin even if an older tab overwrote the cookie.
  const hasValidCsrfFormat = Boolean(csrfToken) && /^[a-f0-9]{64}$/.test(csrfToken ?? "");
  const anyCookieMatches =
    hasValidCsrfFormat &&
    cookieTokens.some(
      (token) =>
        /^[a-f0-9]{64}$/.test(token) &&
        timingSafeEqual(Buffer.from(csrfToken ?? "", "hex"), Buffer.from(token, "hex")),
    );
  const cookieMatches =
    cookieTokens.length === 0 || anyCookieMatches || useFirebaseAuth();
  const csrfMatches =
    hasValidCsrfFormat &&
    parsed.data.state === csrfToken &&
    cookieMatches;
  if (!csrfMatches) {
    res.status(403).json({ error: "OAuth session exchange could not be verified" });
    return;
  }
  try {
    if (useFirebaseAuth() && !isFirebaseAuthReady()) {
      res.status(503).json({
        error: "Firebase Admin is not configured on the API",
        code: "FIREBASE_ADMIN_NOT_CONFIGURED",
      });
      return;
    }
    const identity = await verifyAccessToken(parsed.data.accessToken);
    if (!identity?.email) {
      clearOAuthCsrfCookie(res);
      res.status(401).json({ error: "OAuth authentication could not be verified" });
      return;
    }
    const hasAllowedProvider =
      identity.providerIds.some((p) => p === "google" || p === "google.com") ||
      (!useFirebaseAuth() && identity.providerIds.some((p) => ALLOWED_OAUTH_PROVIDERS.has(p)));
    if (parsed.data.state !== csrfToken || !hasAllowedProvider) {
      clearOAuthCsrfCookie(res);
      res.status(401).json({ error: "OAuth authentication could not be verified" });
      return;
    }

    const { created } = await ensureAuthProfile(identity.id, {
      email: identity.email,
      fullName: identity.fullName,
    });

    const accessStatus = await readAccessStatus(identity.id);
    if (accessStatus === "REJECTED") {
      clearOAuthCsrfCookie(res);
      accessDenied(res, accessStatus, identity.id);
      return;
    }

    await alignNonOwnerToMemberBaseline(identity.id, identity.email);
    const role = await loadProfileRole(identity.id);
    const referral = created
      ? await applyReferralForResponse(
          identity.id,
          identity.email,
          readReferralInput(req, parsed.data.referralCode),
          getRequestDeviceIds(req, res).all,
        )
      : {};
    if (!created) await finishVerifiedReferral(identity.id);
    const user = await buildExtendedUser(
      identity.id,
      identity.email,
      role,
      identity.fullName,
    );
    setSessionCookie(res, parsed.data.accessToken, DEVICE_ACCOUNT_MAX_AGE_SEC);
    if (useFirebaseAuth()) {
      setDeviceAccountCookie(res, identity.id);
    } else if (parsed.data.refreshToken) {
      setRefreshCookie(res, parsed.data.refreshToken);
    }
    clearOAuthCsrfCookie(res);
    if (process.env.NODE_ENV !== "test") {
      void sendNotification(identity.id, {
        kind: "login_success",
        category: "account",
        title: "Successfully logged in",
        body: "Welcome back to Ravikisan's Platform. Your study space is ready.",
        deepLink: "/home",
        actionLabel: "Open Home",
      }).catch(() => { });
      void sendConditionalNotification("plan_upgrade", {
        userId: identity.id,
        email: identity.email,
        metadata: { plan: user.plan, role: user.role },
      }).catch(() => { });
    }
    await identifyPostHogUser(user);
    await captureEvent({
      distinctId: identity.id,
      event: created ? "user_signed_up" : "user_logged_in",
      properties: { method: "oauth" },
    });
    await recordSignIn(identity.id, identity.email, parsed.data.accessToken);
    res.json({ user, accessToken: parsed.data.accessToken, ...referral });
  } catch (err) {
    console.error("[auth] OAuth session validation failed:", err);
    res.status(500).json({ error: "Could not complete sign-in" });
  }
});

router.post("/login", async (req: Request, res: Response) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid email or password format" });
    return;
  }

  if (useFirebaseAuth()) {
    const idToken = parsed.data.idToken?.trim();
    if (!idToken) {
      res.status(400).json({
        error: "Sign in with the Firebase client SDK and send idToken",
        code: "FIREBASE_CLIENT_AUTH",
      });
      return;
    }
    if (!isFirebaseAuthReady()) {
      res.status(503).json({
        error: "Firebase Admin is not configured on the API",
        code: "FIREBASE_ADMIN_NOT_CONFIGURED",
      });
      return;
    }
    const verified = await verifyFirebaseIdToken(idToken, { checkRevoked: true });
    const accountEmail = verified ? firebaseSessionEmail(verified) : null;
    if (!verified || !accountEmail) {
      res.status(401).json({
        error: "Invalid email or password",
        code: "FIREBASE_TOKEN_REJECTED",
      });
      return;
    }
    if (verified.email && !verified.emailVerified && !verified.providerIds.includes("google.com")) {
      const base = (
        process.env.FRONTEND_URL ||
        process.env.NEXT_PUBLIC_SITE_URL ||
        "http://localhost:5173"
      ).replace(/\/+$/, "");
      await firebaseSendEmailVerificationEmail(verified.email, `${base}/login`);
      res.status(403).json({
        error: "Email confirmation required",
        code: "EMAIL_CONFIRMATION_REQUIRED",
        message: "Confirm your email address before signing in. Check your inbox for the verification link.",
      });
      return;
    }
    const { created } = await ensureAuthProfile(verified.uid, { email: accountEmail, fullName: verified.displayName });
    const accessStatus = await readAccessStatus(verified.uid);
    if (accessStatus === "REJECTED") {
      accessDenied(res, accessStatus, verified.uid);
      return;
    }
    await alignNonOwnerToMemberBaseline(verified.uid, accountEmail);
    const user = await resolveSessionUser(verified.uid, accountEmail);
    const referral =
      created && verified.providerIds.includes("google.com")
        ? await applyReferralForResponse(
            verified.uid,
            accountEmail,
            readReferralInput(req, parsed.data.referralCode),
            getRequestDeviceIds(req, res).all,
          )
        : {};
    if (!created) await finishVerifiedReferral(verified.uid);
    const extended = await buildExtendedUser(user.id, user.email, user.role, verified.displayName);
    // 30 days like the refresh cookie: the signed-in device should not be
    // asked to log in again just because an hour passed.
    setSessionCookie(res, idToken, DEVICE_ACCOUNT_MAX_AGE_SEC);
    setDeviceAccountCookie(res, verified.uid);
    if (process.env.NODE_ENV !== "test") {
      void sendNotification(verified.uid, {
        kind: "login_success",
        category: "account",
        title: "Successfully logged in",
        body: "Welcome back to Ravikisan's Platform. Your study space is ready.",
        deepLink: "/home",
        actionLabel: "Open Home",
      }).catch(() => { });
      void sendConditionalNotification("plan_upgrade", {
        userId: verified.uid,
        email: accountEmail,
        metadata: { plan: extended.plan, role: extended.role },
      }).catch(() => { });
    }
    const body: LoginResponse = { user: extended, accessToken: idToken };
    await identifyPostHogUser(extended);
    await captureEvent({
      distinctId: verified.uid,
      event: created ? "user_signed_up" : "user_logged_in",
      properties: { method: verified.providerIds.includes("google.com") ? "google" : "password" },
    });
    await recordSignIn(verified.uid, verified.email, idToken);
    res.json({ ...body, ...referral });
    return;
  }

  const email = parsed.data.email!;
  const password = parsed.data.password!;
  const { data, error } = await signInWithPassword(email, password);

  if (error || !data.user || !data.session) {
    res.status(401).json({ error: "Invalid email or password" });
    return;
  }
  if (data.user.email && !data.user.email_confirmed_at) {
    res.status(403).json({
      error: "Email confirmation required",
      code: "EMAIL_CONFIRMATION_REQUIRED",
      message: "Confirm your email address before signing in. Check your inbox for the verification link.",
    });
    return;
  }

  // Credentials are valid, but access may not be: a REJECTED account never
  // receives a session (no cookies are set on this path).
  const accessStatus = await readAccessStatus(data.user.id);
  if (accessStatus === "REJECTED") {
    accessDenied(res, accessStatus, data.user.id);
    return;
  }

  await alignNonOwnerToMemberBaseline(data.user.id, data.user.email ?? email);
  const user = await resolveSessionUser(data.user.id, data.user.email ?? email);
  await finishVerifiedReferral(user.id);
  const extended = await buildExtendedUser(user.id, user.email, user.role);

  setSessionCookie(res, data.session.access_token, data.session.expires_in);
  if (data.session.refresh_token) setRefreshCookie(res, data.session.refresh_token);

  await identifyPostHogUser(extended);
  await captureEvent({
    distinctId: data.user.id,
    event: "user_logged_in",
    properties: { method: "password" },
  });
  await recordSignIn(data.user.id, data.user.email, data.session.access_token);
  const body: LoginResponse = { user: extended, accessToken: data.session.access_token };
  // Referrals are applied at account creation only — never at sign-in.
  res.json(body);
});



/**
 * POST /api/auth/signup
 * Body: { email, password, fullName? }
 * 200 → { user, accessToken, message? }
 * 202 → user created but needs email confirmation
 */
router.post("/signup", async (req: Request, res: Response) => {
  const parsed = signupSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid signup details" });
    return;
  }

  if (useFirebaseAuth()) {
    const idToken = parsed.data.idToken?.trim();
    let uid: string;
    let email: string;
    let fullName = parsed.data.fullName ?? null;
    let accessToken = idToken ?? "";
    let needsEmailVerification = false;

    if (idToken) {
      if (!isFirebaseAuthReady()) {
        res.status(503).json({
          error: "Firebase Admin is not configured on the API",
          code: "FIREBASE_ADMIN_NOT_CONFIGURED",
        });
        return;
      }
      const verified = await verifyFirebaseIdToken(idToken, { checkRevoked: true });
      const accountEmail = verified ? firebaseSessionEmail(verified) : null;
      if (!verified || !accountEmail) {
        res.status(401).json({ error: "Invalid signup session", code: "FIREBASE_TOKEN_REJECTED" });
        return;
      }
      uid = verified.uid;
      email = accountEmail;
      fullName = fullName ?? verified.displayName;
      needsEmailVerification = Boolean(verified.email && !verified.emailVerified);
    } else if (parsed.data.email && parsed.data.password) {
      if (!isFirebaseAuthReady()) {
        res.status(503).json({
          error: "Firebase Admin is not configured on the API",
          code: "FIREBASE_ADMIN_NOT_CONFIGURED",
        });
        return;
      }
      const created = await firebaseCreateUser({
        email: parsed.data.email,
        password: parsed.data.password,
        displayName: fullName,
      });
      if (!created) {
        res.status(400).json({ error: "Could not create account. Email may already be in use." });
        return;
      }
      uid = created.uid;
      email = created.email;
      needsEmailVerification = true;
    } else {
      res.status(400).json({ error: "Invalid signup details" });
      return;
    }

    const ownerSignup = isOwnerEmail(email);
    let deviceId: string | null = null;
    if (!ownerSignup) {
      const device = await checkDeviceSignupLimit(req, res);
      if (device.limited) {
        res.status(403).json({ error: DEVICE_SIGNUP_LIMIT_MESSAGE, code: "DEVICE_SIGNUP_LIMIT" });
        return;
      }
      deviceId = device.deviceId;
    }

    const { created } = await ensureAuthProfile(uid, { email, fullName, isSignup: true });
    if (deviceId) await bindDeviceToAccount(deviceId, uid);
    if (created) {
      await captureEvent({
        distinctId: uid,
        event: "user_signed_up",
        properties: {
          method: idToken ? "firebase_token" : "password",
          needs_email_verification: needsEmailVerification,
        },
      });
    }

    const rawUsername = (parsed.data.username ?? "")
      .trim()
      .replace(/^@+/, "")
      .toLowerCase()
      .replace(/[^a-z0-9._]/g, "");
    const cleanUsername = rawUsername.length >= 2 ? rawUsername.slice(0, 32) : undefined;

    const { error: profileErr } = await updateProfileFields(
      uid,
      ownerSignup
        ? {
            access_status: "ACTIVE",
            role: "owner",
            plan: "pro",
            premium_status: true,
            full_name: fullName,
            ...(cleanUsername ? { username: cleanUsername } : {}),
          }
        : {
            ...memberSignupProfileFields(fullName),
            ...(cleanUsername ? { username: cleanUsername } : {}),
          },
    );
    if (profileErr) console.error("[auth] signup profile tier write failed:", profileErr.message);

    const signupCode = created ? readReferralInput(req, parsed.data.referralCode) : "";
    const referralDeviceIds = [
      ...getRequestDeviceIds(req, res).all,
      ...(deviceId ? [deviceId] : []),
    ];
    if (needsEmailVerification) {
      await applyReferralForResponse(uid, email, signupCode, referralDeviceIds, true);
      const base = (
        process.env.FRONTEND_URL ||
        process.env.NEXT_PUBLIC_SITE_URL ||
        "http://localhost:5173"
      ).replace(/\/+$/, "");
      const sent = await firebaseSendEmailVerificationEmail(email, `${base}/login`);
      res.status(202).json({
        code: "EMAIL_CONFIRMATION_REQUIRED",
        user: null,
        accessToken: null,
        message: sent
          ? "Check your email to confirm your account before logging in."
          : "Confirm your email before signing in. If the email does not arrive, try signing in to resend it.",
      } satisfies SignupResponse & { code: string });
      return;
    }

    const accessStatus = await readAccessStatus(uid);
    if (accessStatus === "REJECTED") {
      accessDenied(res, accessStatus, uid);
      return;
    }

    await alignNonOwnerToMemberBaseline(uid, email);
    const user = await resolveSessionUser(uid, email);
    const referral = await applyReferralForResponse(uid, email, signupCode, referralDeviceIds);
    const extended = await buildExtendedUser(user.id, user.email, user.role, fullName);
    if (!accessToken) {
      res.status(400).json({ error: "Missing idToken for signup session" });
      return;
    }
    setSessionCookie(res, accessToken);
    if (process.env.NODE_ENV !== "test") {
      void sendNotification(uid, {
        kind: "welcome",
        category: "account",
        title: "Welcome to Ravikisan's Platform!",
        body: "Your account is ready. Explore NEB notes, PYQs, labs, and Verner AI.",
        deepLink: "/home",
        actionLabel: "Start Learning",
      }).catch(() => { });
    }
    await identifyPostHogUser(extended);
    await recordSignIn(uid, user.email, accessToken);
    res.json({ user: extended, accessToken, ...referral } satisfies SignupResponse);
    return;
  }

  // One account per device without approval (owner 2026-11-09).
  // Operator accounts bypass the device gate — direct login.
  const ownerSignup = isOwnerEmail(parsed.data.email);
  let deviceId: string | null = null;
  if (!ownerSignup) {
    const device = await checkDeviceSignupLimit(req, res);
    if (device.limited) {
      res.status(403).json({ error: DEVICE_SIGNUP_LIMIT_MESSAGE, code: "DEVICE_SIGNUP_LIMIT" });
      return;
    }
    deviceId = device.deviceId;
  }

  try {
    const result = await signUp({
      email: parsed.data.email!,
      password: parsed.data.password!,
      fullName: parsed.data.fullName,
    });

    if (result.error) {
      res.status(400).json({ error: "Something went wrong. Please try again." });
      return;
    }

    if (result.user && deviceId) {
      await bindDeviceToAccount(deviceId, result.user.id);
    }

    if (result.user) {
      await captureEvent({
        distinctId: result.user.id,
        event: "user_signed_up",
        properties: {
          method: "password",
          needs_email_verification: Boolean(result.needsEmailConfirmation),
        },
      });
    }

    // Enforce email-verified signup: Supabase returns `needsEmailConfirmation`
    // when the user must confirm their email before the session can be used.
    // The unconfirmed account gets no session; the client flips to the
    // email-confirmation screen. This prevents unverified/phantom accounts
    // from being created against the platform.
    if (result.user && result.needsEmailConfirmation) {
      await applyReferralForResponse(
        result.user.id, result.user.email ?? null, readReferralInput(req, parsed.data.referralCode),
        [...getRequestDeviceIds(req, res).all, ...(deviceId ? [deviceId] : [])], true,
      );
      const { error: profileErr } = await updateProfileFields(
        result.user.id,
        { ...memberSignupProfileFields(parsed.data.fullName), email: result.user.email ?? parsed.data.email },
      );
      if (profileErr) console.error("[auth] signup profile tier write failed:", profileErr.message);

      res.status(202).json({
        code: "EMAIL_CONFIRMATION_REQUIRED" as const,
        user: null,
        accessToken: null,
        message: "Check your email to confirm your account before logging in.",
      } satisfies SignupResponse & { code: string });
      return;
    }

    // Force the live profile tier on every signup. The profiles.role column
    // must accept ladder text (member/plus/pro/owner); a leftover user_role
    // enum made these writes fail silently and left STUDENT/OWNER defaults
    // that graded as owner. Non-owner tier is member ACTIVE (approval gate retired).
    if (result.user) {
      const { error: profileErr } = await updateProfileFields(
        result.user.id,
        ownerSignup
          ? { access_status: "ACTIVE", role: "owner", plan: "pro", premium_status: true }
          : { ...memberSignupProfileFields(parsed.data.fullName), email: result.user.email ?? parsed.data.email },
      );
      if (profileErr) {
        console.error("[auth] signup profile tier write failed:", profileErr.message);
      }
    }

    if (result.needsEmailConfirmation || !result.user || !result.session) {
      const body: SignupResponse = {
        user: null,
        accessToken: null,
        message: "Check your email to confirm your account before logging in.",
      };
      res.status(202).json(body);
      return;
    }

    // ── Account created: the session starts immediately (approval gate retired).
    // Only a REJECTED account is denied.
    const accessStatus = await readAccessStatus(result.user.id);
    if (accessStatus === "REJECTED") {
      accessDenied(res, accessStatus, result.user.id);
      return;
    }

    await alignNonOwnerToMemberBaseline(result.user.id, result.user.email);
    const user = await resolveSessionUser(result.user.id, result.user.email);

    setSessionCookie(res, result.session.access_token, result.session.expires_in);
    if (result.session.refresh_token) setRefreshCookie(res, result.session.refresh_token);

    // Referral reward: both sides get sparks when the code resolves to a real,
    // different account on another device. Never fails the signup.
    const referralDeviceIds = [
      ...getRequestDeviceIds(req, res).all,
      ...(deviceId ? [deviceId] : []),
    ];
    const referral = await applyReferralForResponse(
      result.user.id,
      result.user.email ?? null,
      readReferralInput(req, parsed.data.referralCode),
      referralDeviceIds,
    );
    const extended = await buildExtendedUser(
      user.id,
      user.email,
      user.role,
      parsed.data.fullName ?? null,
    );

    await identifyPostHogUser(extended);
    await recordSignIn(result.user.id, result.user.email, result.session.access_token);
    const body: SignupResponse = { user: extended, accessToken: result.session.access_token, ...referral };
    res.json(body);
  } catch (err) {
    if (err instanceof AuthProviderError) {
      const tooMany = err.code === "over_email_send_rate_limit" || err.status === 429;
      res.status(err.status === 429 ? 429 : err.status || 400).json({
        error: tooMany
          ? "Too many signup attempts right now — please wait a minute and try again."
          : err.message,
        code: err.code ?? undefined,
      });
      return;
    }
    throw err;
  }
});

/**
 * POST /api/auth/refresh
 * Preferred path: rotate the session using the long-lived `sb-refresh-token`
 * cookie (set at login/signup). Supabase returns a fresh access token, so
 * users stay signed in past the 1-hour access-token expiry instead of being
 * hard-logged-out (the 2026-09-25 "still auth failing" report).
 *
 * Legacy fallback: no refresh cookie → re-validate the still-valid access
 * token and re-set it (keeps older clients working).
 *
 * 200 → { user, accessToken }
 * 401 → no valid session to refresh
 */
router.post("/refresh", async (req: Request, res: Response) => {
  if (useFirebaseAuth()) {
    const parsed = refreshSchema.safeParse(req.body ?? {});
    const idToken = parsed.success ? parsed.data.idToken?.trim() : undefined;
    const token = idToken || extractToken(req);
    if (!token) {
      // The session cookie expired but this device has signed in before: the
      // client can renew the Firebase SDK token (or the native bridge hands a
      // fresh one over), so say so instead of ending at the login form.
      const rememberedAccount = typeof req.cookies?.[DEVICE_ACCOUNT_COOKIE] === "string";
      res.status(401).json({
        error: "No session to refresh",
        ...(rememberedAccount ? { code: "DEVICE_ACCOUNT_REMEMBERED" } : {}),
      });
      return;
    }
    if (!isFirebaseAuthReady()) {
      res.status(503).json({
        error: "Firebase Admin is not configured on the API",
        code: "FIREBASE_ADMIN_NOT_CONFIGURED",
      });
      return;
    }
    const user = await getUserFromRequest(
      { headers: { authorization: `Bearer ${token}` } } as unknown as Request,
      { allowUnapproved: true },
    );
    if (!user) {
      res.status(401).json({ error: "Invalid or expired session" });
      return;
    }
    const accessStatus = await readAccessStatus(user.id);
    if (accessStatus !== "ACTIVE") {
      clearSessionCookie(res);
      accessDenied(res, accessStatus, user.id);
      return;
    }
    const extended = await buildExtendedUser(user.id, user.email, user.role);
    setSessionCookie(res, token, DEVICE_ACCOUNT_MAX_AGE_SEC);
    setDeviceAccountCookie(res, user.id);
    const body: RefreshResponse = { user: extended, accessToken: token };
    res.json(body);
    return;
  }

  const refreshToken =
    (req.cookies?.[REFRESH_COOKIE] as string | undefined) || undefined;

  if (refreshToken) {
    // Throwaway client: refreshSession stores the new user session on the
    // client, which would downgrade the shared supabaseAdmin client's later
    // data writes to the user's RLS rights (silent 0-row updates).
    const { data, error } = await createAuthClient().auth.refreshSession({ refresh_token: refreshToken });
    const session = data?.session;

    if (!error && session?.access_token) {
      const user = await getUserFromRequest({
        headers: { authorization: `Bearer ${session.access_token}` },
      } as unknown as Request, { allowUnapproved: true });
      if (user) {
        // A revoked (PENDING/REJECTED) account must not renew its session.
        const accessStatus = await readAccessStatus(user.id);
        if (accessStatus !== "ACTIVE") {
          clearSessionCookie(res);
          accessDenied(res, accessStatus, user.id);
          return;
        }
        const extended = await buildExtendedUser(user.id, user.email, user.role);
        setSessionCookie(res, session.access_token, session.expires_in);
        // Supabase rotates refresh tokens on use — persist the new one.
        if (session.refresh_token) setRefreshCookie(res, session.refresh_token);

        const body: RefreshResponse = { user: extended, accessToken: session.access_token };
        res.json(body);
        return;
      }
    }
    res.status(401).json({ error: "Invalid or expired session" });
    return;
  }

  // ── Legacy fallback: access token still valid → re-set it ──
  const token = extractToken(req);
  if (!token) {
    res.status(401).json({ error: "No session to refresh" });
    return;
  }

  const user = await getUserFromRequest(req, { allowUnapproved: true });
  if (!user) {
    res.status(401).json({ error: "Invalid or expired session" });
    return;
  }

  // Legacy branch: same approval gate as the refresh-token path.
  const legacyAccess = await readAccessStatus(user.id);
  if (legacyAccess !== "ACTIVE") {
    clearSessionCookie(res);
    accessDenied(res, legacyAccess, user.id);
    return;
  }

  const extended = await buildExtendedUser(user.id, user.email, user.role);
  setSessionCookie(res, token);

  const body: RefreshResponse = { user: extended, accessToken: token };
  res.json(body);
});

/**
 * POST /api/auth/logout
 * Clears the session cookie and best-effort invalidates the token.
 * 200 → { ok: true }
 */
router.post("/logout", async (req: Request, res: Response) => {
  const sessionUser = await getUserFromRequest(req, { allowUnapproved: true });
  if (sessionUser?.id) {
    const { deleteFcmTokenDoc } = await import("../../storage/firebase-store.js");
    await deleteFcmTokenDoc(sessionUser.id);
  }
  const token = extractToken(req);
  if (token) {
    if (useFirebaseAuth()) {
      // Session revocation is best-effort: skipped when Firebase Admin is not
      // configured (verifyFirebaseIdToken returns null) — logout still succeeds.
      const verified = await verifyFirebaseIdToken(token);
      if (verified) await revokeFirebaseSessions(verified.uid);
    } else {
      await signOut(token);
    }
  }
  clearSessionCookie(res);
  clearDeviceAccountCookie(res);
  if (sessionUser?.id) {
    await captureEvent({ distinctId: sessionUser.id, event: "user_logged_out" });
  }
  const body: LogoutResponse = { ok: true };
  res.json(body);
});

/**
 * POST /api/auth/account-status
 * Poll endpoint for the post-signup status screen — works WITHOUT a session.
 * The signed credential is read only from the HttpOnly cookie (or the native
 * x-status-token header), never from a URL. `bump` increments the visible tally.
 */
router.post("/account-status", async (req: Request, res: Response) => {
  res.setHeader("Cache-Control", "private, no-store");
  const parsed = z.object({ bump: z.boolean().optional() }).safeParse(req.body ?? {});
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid status request" });
    return;
  }
  const userId = verifyStatusToken(readStatusTokenFromRequest(req));
  if (!userId) {
    clearStatusCookie(res);
    res.status(401).json({ error: "Invalid or expired status token" });
    return;
  }

  const { data: profile } = await getProfileById(
    userId,
    "access_status, full_name, status_check_count, email",
  );

  if (!profile) {
    clearStatusCookie(res);
    res.status(404).json({ error: "Account not found" });
    return;
  }

  const prev =
    typeof profile.status_check_count === "number" && Number.isFinite(profile.status_check_count)
      ? (profile.status_check_count as number)
      : 0;
  let checkCount = prev;
  if (parsed.data.bump) {
    checkCount = prev + 1;
    const { error: bumpErr } = await updateProfileFields(userId, {
      status_check_count: checkCount,
    });
    if (bumpErr) {
      console.error("[auth] status_check_count bump failed:", bumpErr.message);
      checkCount = prev;
    }
  }

  const accessStatus = await readAccessStatus(userId);
  res.json({
    accessStatus,
    fullName: (profile.full_name as string | null) ?? null,
    checkCount,
  });
});

/**
 * GET /api/auth/me
 * 200 → { user: ExtendedSessionUser | null }
 * 401 → no valid session
 */
router.get("/me", async (req: Request, res: Response) => {
  if (useFirebaseAuth() && !isFirebaseAuthReady()) {
    res.status(503).json({
      error: "Firebase Admin is not configured on the API",
      code: "FIREBASE_ADMIN_NOT_CONFIGURED",
    });
    return;
  }
  const user = await getUserFromRequest(req, { allowUnapproved: true });

  if (!user) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  // Live approval gate: an account revoked mid-session loses its profile
  // immediately (the client clears state on this 403).
  const accessStatus = await readAccessStatus(user.id);
  if (accessStatus !== "ACTIVE") {
    clearSessionCookie(res);
    accessDenied(res, accessStatus, user.id);
    return;
  }

  const extended = await buildExtendedUser(user.id, user.email, user.role);
  const body: MeResponse = { user: extended };
  res.json(body);
});

// ── Password recovery (owner feature 2026-09-28) ─────────────────────────────

const forgotPasswordSchema = z.object({ email: z.string().trim().email() });

/**
 * POST /api/auth/forgot-password — { email }
 * 200 always (anti-enumeration): Supabase emails the recovery link when the
 * account exists; the response is identical when it does not. Rate-limited
 * by middleware (password-reset tier, 3/hour).
 */
router.post("/forgot-password", async (req: Request, res: Response) => {
  const parsed = forgotPasswordSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Enter a valid email address" });
    return;
  }

  const email = parsed.data.email.trim().toLowerCase();
  const base = (
    process.env.FRONTEND_URL ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    "http://localhost:5173"
  ).replace(/\/+$/, "");
  const redirectTo = `${base}/reset-password`;

  // Existence gate: true / false / null (lookup failed → do not accuse).
  let exists: boolean | null = null;
  try {
    if (useFirebaseAuth()) {
      exists = await firebaseUserExistsByEmail(email);
    } else {
      const { data: profile, error: profileError } = await supabaseAdmin
        .from("profiles")
        .select("id")
        .ilike("email", email)
        .limit(1);
      if (!profileError) exists = (profile ?? []).length > 0;
    }
  } catch (err: unknown) {
    console.warn("[auth] account lookup failed:", err instanceof Error ? err.message : err);
  }
  if (exists === false) {
    res.status(404).json({ error: "There is no registered account with this email" });
    return;
  }

  let delivered = false;
  try {
    if (useFirebaseAuth()) {
      delivered = await firebaseSendPasswordResetEmail(email, redirectTo);
      if (!delivered) {
        console.warn("[auth] Firebase resetPasswordForEmail failed");
      }
    } else {
      const { error } = await supabaseAdmin.auth.resetPasswordForEmail(email, {
        redirectTo,
      });
      delivered = !error;
      if (error) {
        console.warn("[auth] resetPasswordForEmail failed:", error.message);
      }
    }
  } catch (err: unknown) {
    console.warn(
      "[auth] resetPasswordForEmail error:",
      err instanceof Error ? err.message : err,
    );
  }

  if (!delivered) {
    res.status(503).json({
      error: "The reset email could not be sent right now. Please try again in a few minutes.",
    });
    return;
  }

  res.json({ sent: true });
});

/**
 * POST /api/auth/reset-password — { password, code }
 * Only a purpose-bound Supabase PKCE recovery code is accepted. Ordinary
 * access/ID tokens are session credentials, not proof of email ownership.
 * Firebase recovery is completed by its client SDK with `oobCode`.
 */
router.post("/reset-password", async (req: Request, res: Response) => {
  const body = (req.body ?? {}) as { password?: unknown; code?: unknown };
  const password = typeof body.password === "string" ? body.password : "";
  const code = typeof body.code === "string" && body.code ? body.code : null;

  if (password.length < 8 || password.length > 72) {
    res.status(400).json({ error: "Password must be between 8 and 72 characters" });
    return;
  }
  if (!code || code.length > 8192 || useFirebaseAuth()) {
    res
      .status(400)
      .json({ error: "This reset link is missing or malformed. Please request a new one." });
    return;
  }

  try {
    const { data, error } = await createAuthClient().auth.exchangeCodeForSession(code);
    if (error || !data?.user) {
      console.warn("[auth] exchangeCodeForSession failed:", error?.message ?? "no user");
      res
        .status(400)
        .json({ error: "This reset link is invalid or has expired. Please request a new one." });
      return;
    }

    const { error: updateError } = await supabaseAdmin.auth.admin.updateUserById(data.user.id, {
      password,
    });
    if (updateError) {
      console.error("[auth] password reset failed for user", data.user.id);
      res.status(400).json({
        error:
          "Could not update the password. The link may have expired — please request a new one.",
      });
      return;
    }

    console.info(`[auth] password reset completed for user ${data.user.id}`);
    res.json({ success: true });
  } catch (err: any) {
    console.error("[auth] reset-password error:", err?.message ?? err);
    res.status(500).json({ error: "Internal server error" });
  }
});

/**
 * POST /api/auth/app-bridge-token
 * Authenticated native-app callers mint a short-lived (90s), single-use handoff
 * code bound to their real Firebase/session credential so opening a website page
 * externally or in WebView lands at `next` logged in with zero login/paywall.
 */
router.post("/app-bridge-token", async (req: Request, res: Response) => {
  const token = extractToken(req);
  if (!token) {
    res.status(401).json({ error: "Authentication required" });
    return;
  }
  const identity = await verifyAccessToken(token);
  if (!identity?.id || !identity.email) {
    res.status(401).json({ error: "Invalid session" });
    return;
  }

  const next = sanitizeBridgeNextPath((req.body as { next?: unknown } | undefined)?.next);
  const code = randomBytes(32).toString("hex");
  const expiresAt = Date.now() + APP_BRIDGE_TTL_MS;
  const record = {
    uid: identity.id,
    email: identity.email,
    token,
    next,
    expiresAt,
    used: false,
  };

  try {
    const db = getFirestore();
    if (db) {
      await db.collection(APP_BRIDGE_COLLECTION).doc(code).set(record);
    } else {
      appBridgeMemoryStore.set(code, record);
    }
  } catch (err) {
    console.warn("[auth] app-bridge Firestore write failed, using memory store:", err);
    appBridgeMemoryStore.set(code, record);
  }

  // Opportunistic cleanup of expired in-memory entries.
  const now = Date.now();
  for (const [k, v] of appBridgeMemoryStore.entries()) {
    if (v.used || v.expiresAt <= now) appBridgeMemoryStore.delete(k);
  }

  const bridgeUrl = `${PUBLIC_SITE_URL}/api/auth/app-bridge?code=${encodeURIComponent(code)}&next=${encodeURIComponent(next)}`;
  res.json({
    code,
    bridgeUrl,
    expiresInSec: Math.floor(APP_BRIDGE_TTL_MS / 1000),
  });
});

/**
 * GET /api/auth/app-bridge?code=...&next=...
 * Consumes a single-use bridge code, sets the real same-origin session cookie,
 * and 302-redirects straight to `next`.
 */
router.get("/app-bridge", async (req: Request, res: Response) => {
  const code = typeof req.query.code === "string" ? req.query.code.trim() : "";
  const queryNext = sanitizeBridgeNextPath(req.query.next);
  res.setHeader("Cache-Control", "private, no-store");

  if (!/^[a-f0-9]{64}$/.test(code)) {
    res.redirect(302, queryNext);
    return;
  }

  type AppBridgeRecord = {
    uid: string;
    email: string;
    token: string;
    next: string;
    expiresAt: number;
    used: boolean;
  };

  let record: AppBridgeRecord | null = null;

  const mem = appBridgeMemoryStore.get(code);
  if (mem) {
    appBridgeMemoryStore.delete(code);
    record = mem;
  } else {
    try {
      const db = getFirestore();
      if (db) {
        const ref = db.collection(APP_BRIDGE_COLLECTION).doc(code);
        record = await db.runTransaction(async (tx) => {
          const snap = await tx.get(ref);
          if (!snap.exists) return null;
          const data = snap.data() as unknown as AppBridgeRecord | undefined;
          if (!data || data.used) return null;
          tx.set(ref, { used: true, token: "" }, { merge: true });
          return data;
        });
      }
    } catch (err) {
      console.warn("[auth] app-bridge Firestore read failed:", err);
    }
  }

  const targetNext = record?.next ? sanitizeBridgeNextPath(record.next) : queryNext;
  if (!record || record.used || record.expiresAt <= Date.now()) {
    res.redirect(302, targetNext);
    return;
  }

  const verified = await verifyAccessToken(record.token).catch(() => null);
  if (!verified || verified.id !== record.uid) {
    res.redirect(302, targetNext);
    return;
  }

  setSessionCookie(res, record.token);
  res.redirect(302, targetNext);
});

/**
 * POST /api/auth/web-app-bridge-token  { path }
 * Website → app sender. An authenticated website user mints a short-lived
 * single-use code for the native app receiver. Returns the `rn://app/open?code=…` deep link.
 */
router.post("/web-app-bridge-token", async (req: Request, res: Response) => {
  const token = extractToken(req);
  if (!token) {
    res.status(401).json({ error: "Authentication required" });
    return;
  }
  const identity = await verifyAccessToken(token);
  if (!identity?.id || !identity.email) {
    res.status(401).json({ error: "Invalid session" });
    return;
  }

  const path = sanitizeBridgeNextPath((req.body as { path?: unknown } | undefined)?.path);
  const role = await loadProfileRole(identity.id);
  const plan = await loadProfilePlan(identity.id);
  const tier = tierForUser({ role, plan: plan.plan, premiumStatus: plan.premiumStatus });
  const { code, expiresAt } = mintWebAppBridgeCode(path);
  const record: WebAppBridgeRecord = {
    uid: identity.id,
    email: identity.email,
    path,
    direction: "w2a",
    expiresAt,
    used: false,
    tier,
  };

  try {
    const db = getFirestore();
    if (db) {
      await db.collection(WEB_APP_BRIDGE_COLLECTION).doc(code).set(record);
    } else {
      webAppBridgeMemoryStore.set(code, record);
    }
  } catch (err) {
    console.warn("[auth] web-app-bridge Firestore write failed, using memory store:", err);
    webAppBridgeMemoryStore.set(code, record);
  }

  const now = Date.now();
  for (const [k, v] of webAppBridgeMemoryStore.entries()) {
    if (v.used || v.expiresAt <= now) webAppBridgeMemoryStore.delete(k);
  }

  res.json({
    code,
    deepLink: `rn://app/open?code=${encodeURIComponent(code)}`,
    path,
    tier,
    expiresInSec: Math.floor(WEB_APP_BRIDGE_TTL_MS / 1000),
  });
});

/**
 * POST /api/auth/web-app-bridge-code  { code }
 * App receiver. Consumes a single-use web→app code (verified by its signed
 * MAC, then burned) and returns the path plus the account's real tier.
 */
router.post("/web-app-bridge-code", async (req: Request, res: Response) => {
  res.setHeader("Cache-Control", "private, no-store");
  const raw = (req.body as { code?: unknown } | undefined)?.code;
  const parsed = parseWebAppBridgeCode(raw);

  const fail = (reason: string) => res.status(410).json({ ok: false, reason });

  if (!parsed || parsed.direction !== "w2a") return fail("malformed");
  if (parsed.expiresAt <= Date.now()) return fail("expired");

  const code = (raw as string).trim();
  let record: WebAppBridgeRecord | null = null;
  const mem = webAppBridgeMemoryStore.get(code);
  if (mem) {
    webAppBridgeMemoryStore.delete(code);
    record = mem;
  } else {
    try {
      const db = getFirestore();
      if (db) {
        const ref = db.collection(WEB_APP_BRIDGE_COLLECTION).doc(code);
        record = await db.runTransaction(async (tx) => {
          const snap = await tx.get(ref);
          if (!snap.exists) return null;
          const data = snap.data() as unknown as WebAppBridgeRecord | undefined;
          if (!data || data.used) return null;
          tx.set(ref, { used: true }, { merge: true });
          return data;
        });
      }
    } catch (err) {
      console.warn("[auth] web-app-bridge Firestore read failed:", err);
    }
  }

  if (!record || record.used) return fail("unknown");
  if (record.expiresAt <= Date.now()) return fail("expired");
  if (!webAppBridgeMacValid(parsed, record.path)) return fail("invalid");

  res.json({ ok: true, path: record.path, tier: record.tier, uid: record.uid });
});

router.delete("/account", requireAuth, async (req: Request, res: Response) => {
  res.setHeader("Cache-Control", "private, no-store");
  const authed = req as AuthedRequest;
  const userId = authed.user?.id;
  const email = authed.user?.email ?? null;
  if (!userId) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }
  if (isOwnerEmail(email)) {
    res.status(403).json({ error: "Owner account cannot be self-deleted." });
    return;
  }

  try {
    if (useFirebaseAuth()) {
      await revokeFirebaseSessions(userId).catch(() => undefined);
      const deleted = await firebaseDeleteUser(userId);
      if (!deleted) {
        res.status(500).json({ error: "Failed to delete authentication account" });
        return;
      }
    } else {
      const { error: authError } = await supabaseAdmin.auth.admin.deleteUser(userId);
      if (authError) {
        res.status(500).json({ error: "Failed to delete authentication account" });
        return;
      }
    }

    await supabaseAdmin.from("profiles").delete().eq("id", userId);
    res.clearCookie("rn_session");
    clearStatusCookie(res);
    res.json({
      ok: true,
      message: "Your account and saved data have been permanently deleted.",
    });
  } catch (err) {
    console.error("[auth] delete /account failed:", err);
    res.status(500).json({ error: "Failed to delete account" });
  }
});

export default router;



