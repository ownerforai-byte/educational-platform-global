import { Request, Response, NextFunction } from "express";
import { verifyAccessToken } from "../auth/token-verify.js";
import {
  verifyFirebaseIdToken,
  firebaseSessionEmail,
} from "../auth/firebase-admin-auth.js";
import { getUserByToken } from "../auth/supabase.js";
import {
  getProfileAccessRow,
  getProfileFullName,
  getProfilePlanRow,
} from "../db/repositories/user.repository.js";
import { runAsPostHogUser } from "../lib/posthog.js";
import {
  USER_ROLES,
  normalizeRole,
  type UserRole,
  type SessionUser,
} from "../auth/types";

/** Request augmented with the validated session user after requireAuth. */
export type AuthedRequest = Request & { user: SessionUser };

/**
 * HttpOnly session cookie carrying the current ID token (Supabase JWT or Firebase).
 * Name kept for same-origin proxy / client compatibility during migration.
 */
export const SESSION_COOKIE = "sb-access-token";
/** Alias documented for Firebase cutover — same cookie value. */
export const FIREBASE_SESSION_COOKIE = SESSION_COOKIE;

/**
 * Non-httpOnly tier hint cookie (`guest|member|plus|pro|owner`) set whenever a
 * session is issued, so the page can route a signed-in visitor straight to
 * their tier home without waiting for the profile fetch. Display hint only:
 * every real gate still enforces the tier from the server-verified session.
 */
export const TIER_COOKIE = "rn-tier";

/** Same ladder as the frontend `aiSparkTierFor` (frontend/features/ai/ai-spark-tiers.ts). */
export function tierForUser(u: {
  email?: string | null;
  role?: string | null;
  plan?: string | null;
  premiumStatus?: boolean | null;
}): "member" | "plus" | "pro" | "owner" {
  const role = (u.role ?? "").toLowerCase();
  const plan = (u.plan ?? "").toLowerCase();
  if (role === "owner") return "owner";
  if (role === "pro" || plan === "pro" || u.premiumStatus === true) return "pro";
  if (role === "plus" || plan === "plus" || plan === "plus_20") return "plus";
  return "member";
}

type TierCookieResponse = { cookie: (name: string, value: string, options: Record<string, unknown>) => unknown; clearCookie: (name: string, options: Record<string, unknown>) => unknown };

/** Set the readable tier hint next to the httpOnly session cookie. */
export function setTierCookie(res: TierCookieResponse, user: Parameters<typeof tierForUser>[0]): void {
  res.cookie(TIER_COOKIE, tierForUser(user), {
    httpOnly: false,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 30 * 24 * 60 * 60 * 1000,
  });
}

export function clearTierCookie(res: TierCookieResponse): void {
  res.clearCookie(TIER_COOKIE, { path: "/" });
}

/**
 * Structured auth operation for logging.
 */
type AuthOperation = "token_verified" | "token_invalid" | "token_expired" | "token_revoked" | "auth_failed";

/**
 * Auth attempt context for structured logging.
 */
interface AuthLogContext {
  operation: AuthOperation;
  tokenType: "firebase" | "supabase" | "unknown";
  errorCode?: string;
  userId?: string;
  durationMs: number;
  requestId?: string;
}

/**
 * Mask token for safe logging: show first 10 and last 4 chars.
 */
function maskToken(token: string): string {
  if (token.length <= 20) return "***";
  return `${token.slice(0, 10)}...${token.slice(-4)}`;
}

const USER_ROLE_SET = new Set<string>(USER_ROLES);

function isUserRole(value: unknown): value is UserRole {
  return typeof value === "string" && USER_ROLE_SET.has(value.toUpperCase());
}

/**
 * Log auth attempts with structured context. Masks token and sensitive data.
 */
function logAuthAttempt(context: AuthLogContext): void {
  const { operation, tokenType, errorCode, userId, durationMs, requestId } = context;
  const level = operation === "token_verified" ? "info" : "warn";
  const logFn = level === "info" ? console.info : console.warn;
  
  const maskedUserId = userId ? userId.slice(0, 8) : "unknown";
  const errorMsg = errorCode ? ` error=${errorCode}` : "";
  const requestIdStr = requestId ? ` req=${requestId}` : "";
  
  logFn(
    `[Auth] operation=${operation} tokenType=${tokenType} userId=${maskedUserId}${errorMsg} durationMs=${durationMs}${requestIdStr}`,
  );
}

/**
 * Extract the bearer/cookie token from an incoming request.
 * Preference order: `Authorization: Bearer <token>` header, then the
 * `sb-access-token` cookie (set by the backend on login/signup/refresh).
 */
export function extractToken(req: Request): string | undefined {
  const header = req.headers.authorization;
  if (header?.startsWith("Bearer ")) {
    return header.slice(7).trim() || undefined;
  }
  return req.cookies?.[SESSION_COOKIE] as string | undefined;
}

/**
 * Verify a token against Firebase ID token verification, with structured logging.
 * Returns { identity, tokenType } on success, or null on failure.
 */
async function verifyFirebaseToken(
  token: string,
  context: { requestId?: string; startMs: number },
): Promise<{ identity: { id: string; email: string | null; fullName: string | null; providerIds: string[] }; tokenType: "firebase" } | null> {
  try {
    const firebaseUser = await verifyFirebaseIdToken(token, { checkRevoked: true });
    if (!firebaseUser) {
      logAuthAttempt({
        operation: "token_invalid",
        tokenType: "firebase",
        durationMs: Date.now() - context.startMs,
        requestId: context.requestId,
      });
      return null;
    }
    
    // Require email or phone
    if (!firebaseUser.email && !firebaseUser.phoneNumber) {
      logAuthAttempt({
        operation: "token_invalid",
        tokenType: "firebase",
        errorCode: "missing_identity",
        durationMs: Date.now() - context.startMs,
        requestId: context.requestId,
      });
      return null;
    }
    
    // Require email verified if email is present
    if (firebaseUser.email && !firebaseUser.emailVerified) {
      logAuthAttempt({
        operation: "token_invalid",
        tokenType: "firebase",
        errorCode: "email_unverified",
        durationMs: Date.now() - context.startMs,
        requestId: context.requestId,
      });
      return null;
    }
    
    logAuthAttempt({
      operation: "token_verified",
      tokenType: "firebase",
      userId: firebaseUser.uid,
      durationMs: Date.now() - context.startMs,
      requestId: context.requestId,
    });
    
    return {
      identity: {
        id: firebaseUser.uid,
        email: firebaseSessionEmail(firebaseUser),
        fullName: firebaseUser.displayName,
        providerIds: firebaseUser.providerIds,
      },
      tokenType: "firebase",
    };
  } catch (err) {
    const errorCode = err instanceof Error ? err.message.split(" ")[0] : "unknown";
    logAuthAttempt({
      operation: "token_invalid",
      tokenType: "firebase",
      errorCode,
      durationMs: Date.now() - context.startMs,
      requestId: context.requestId,
    });
    return null;
  }
}

/**
 * Verify a token against Supabase JWT, with structured logging.
 * Returns { identity, tokenType } on success, or null on failure.
 */
async function verifySupabaseToken(
  token: string,
  context: { requestId?: string; startMs: number },
): Promise<{ identity: { id: string; email: string | null; fullName: string | null; providerIds: string[] }; tokenType: "supabase" } | null> {
  try {
    const supabaseUser = await getUserByToken(token);
    if (!supabaseUser) {
      logAuthAttempt({
        operation: "token_invalid",
        tokenType: "supabase",
        durationMs: Date.now() - context.startMs,
        requestId: context.requestId,
      });
      return null;
    }
    
    // Require email confirmed
    if (supabaseUser.email && !supabaseUser.email_confirmed_at) {
      logAuthAttempt({
        operation: "token_invalid",
        tokenType: "supabase",
        errorCode: "email_unverified",
        durationMs: Date.now() - context.startMs,
        requestId: context.requestId,
      });
      return null;
    }
    
    const providers =
      (supabaseUser.identities ?? [])
        .map((identity) => identity?.provider)
        .filter((p): p is string => typeof p === "string") ?? [];
    const primary = supabaseUser.app_metadata?.provider;
    const providerIds =
      typeof primary === "string" ? [...new Set([primary, ...providers])] : providers;
    
    logAuthAttempt({
      operation: "token_verified",
      tokenType: "supabase",
      userId: supabaseUser.id,
      durationMs: Date.now() - context.startMs,
      requestId: context.requestId,
    });
    
    return {
      identity: {
        id: supabaseUser.id,
        email: supabaseUser.email ?? null,
        fullName:
          (typeof supabaseUser.user_metadata?.full_name === "string"
            ? supabaseUser.user_metadata.full_name
            : null) ?? null,
        providerIds,
      },
      tokenType: "supabase",
    };
  } catch (err) {
    const errorCode = err instanceof Error ? err.message.split(" ")[0] : "unknown";
    logAuthAttempt({
      operation: "token_invalid",
      tokenType: "supabase",
      errorCode,
      durationMs: Date.now() - context.startMs,
      requestId: context.requestId,
    });
    return null;
  }
}

export async function loadProfileAccess(userId: string): Promise<{
  role: UserRole | null;
  accessStatus: string | null;
}> {
  try {
    const profile = await getProfileAccessRow(userId);
    if (!profile) {
      return { role: null, accessStatus: null };
    }
    return {
      role: normalizeRole(profile.role),
      accessStatus: typeof profile.access_status === "string" ? profile.access_status : null,
    };
  } catch (err) {
    console.warn(
      `[Auth] Unable to load profile for user ${userId}:`,
      err instanceof Error ? err.message : err,
    );
    return { role: null, accessStatus: null };
  }
}

export async function loadProfileRole(userId: string): Promise<UserRole | null> {
  return (await loadProfileAccess(userId)).role;
}

/**
 * Load the display name from the user's `profiles` row (best-effort).
 * Returns null when the profile is missing or has no name set.
 */
export async function loadProfileFullName(userId: string): Promise<string | null> {
  try {
    return await getProfileFullName(userId);
  } catch {
    return null;
  }
}

/**
 * Load the membership plan tier (migration 008) for the AI-spark allowance.
 * Tolerant of an un-migrated `profiles` table: when the `plan` column does
 * not exist yet, the legacy `premium_status` PRO flag maps to the pro tier.
 */
export async function loadProfilePlan(
  userId: string,
): Promise<{ plan: "member" | "plus" | "pro" | null; premiumStatus: boolean | null }> {
  try {
    const profile = await getProfilePlanRow(userId);
    if (!profile) {
      return { plan: null, premiumStatus: null };
    }
    if (profile.planColumnMissing) {
      const premium = profile.premium_status === true;
      return { plan: premium ? "pro" : null, premiumStatus: premium };
    }
    const raw = typeof profile.plan === "string" ? profile.plan.toLowerCase() : "";
    const plan: "member" | "plus" | "pro" =
      raw === "pro" ? "pro" : raw === "plus" || raw === "plus_20" ? "plus" : "member";
    return { plan, premiumStatus: profile.premium_status === true };
  } catch {
    return { plan: null, premiumStatus: null };
  }
}

/**
 * Configured operator account. Always owner. Additional operators become owners only
 * when this address (or another owner) grants `role: "owner"` live in DB.
 */
export const OWNER_EMAIL = "ravikisan1814@gmail.com";

export const OWNER_EMAILS = new Set<string>([OWNER_EMAIL]);

export function isOwnerEmail(email?: string | null): boolean {
  if (!email) return false;
  return OWNER_EMAILS.has(email.trim().toLowerCase());
}

/**
 * Owner console / owner APIs: root email OR a live `role: "owner"` grant.
 */
export function isOwnerAccount(
  user?: { email?: string | null; role?: UserRole | string | null } | null,
): boolean {
  if (!user) return false;
  return isOwnerEmail(user.email) || normalizeRole(user.role) === "owner";
}

/**
 * Account access: only a REJECTED account — an owner decision on that one
 * specific account — is denied. The approval gate is retired (owner decision):
 * every account is active, and a legacy PENDING row from the gate's era is
 * treated as active too.
 */
export function isApprovedAccount(accessStatus: unknown): boolean {
  return accessStatus !== "REJECTED";
}

export function buildSessionUser(
  id: string,
  email: string,
  role: UserRole | null,
  fullName: string | null = null,
  plan: "member" | "plus" | "pro" | null = null,
  premiumStatus: boolean | null = null,
): SessionUser {
  // ONE effective rung: the owner allowlist wins, otherwise the higher of the
  // stored role and the plan/premium flag. Folding plan into role here means
  // an owner-console role grant and the AI-spark quota always agree — there is
  // no second tier vocabulary downstream.
  let effectiveRole: UserRole;
  if (isOwnerEmail(email)) {
    effectiveRole = "owner";
  } else {
    const roleTier = normalizeRole(role) ?? "member";
    const planTier: UserRole =
      plan === "pro" || premiumStatus === true ? "pro" : plan === "plus" ? "plus" : "member";
    effectiveRole =
      USER_ROLES[Math.max(USER_ROLES.indexOf(roleTier), USER_ROLES.indexOf(planTier))];
  }
  return { id, email, fullName, role: effectiveRole, plan, premiumStatus };
}

/**
 * Union type for verification results (Firebase or Supabase).
 */
type VerificationResult = 
  | { identity: { id: string; email: string | null; fullName: string | null; providerIds: string[] }; tokenType: "firebase" }
  | { identity: { id: string; email: string | null; fullName: string | null; providerIds: string[] }; tokenType: "supabase" };

/**
 * Validate the request token and resolve an approved session user (with role).
 * Attempts Firebase verification first, then falls back to Supabase JWT.
 * Returns null for invalid sessions or unapproved non-owner accounts.
 */
export async function getUserFromRequest(
  req: Request,
  { allowUnapproved = false }: { allowUnapproved?: boolean } = {},
): Promise<SessionUser | null> {
  const token = extractToken(req);
  if (!token) return null;

  const startMs = Date.now();
  const requestId = req.headers["x-request-id"] as string | undefined;
  const context = { requestId, startMs };

  try {
    // Fallback chain: try Firebase first, then Supabase
    let result: VerificationResult | null = null;
    
    result = await verifyFirebaseToken(token, context);
    
    if (!result) {
      // Firebase verification failed; try Supabase as fallback
      result = await verifySupabaseToken(token, context);
    }
    
    if (!result) {
      // Both failed
      return null;
    }

    const { identity } = result;
    const [profileAccess, profileName, planInfo] = await Promise.all([
      loadProfileAccess(identity.id),
      loadProfileFullName(identity.id),
      loadProfilePlan(identity.id),
    ]);
    if (!allowUnapproved && !isApprovedAccount(profileAccess.accessStatus)) {
      return null;
    }
    return buildSessionUser(
      identity.id,
      identity.email ?? "",
      profileAccess.role,
      profileName ?? identity.fullName,
      planInfo.plan,
      planInfo.premiumStatus,
    );
  } catch (err) {
    console.error("[Auth] Unexpected error during getUserFromRequest:", err);
    logAuthAttempt({
      operation: "auth_failed",
      tokenType: "unknown",
      errorCode: err instanceof Error ? err.message : "unknown",
      durationMs: Date.now() - startMs,
      requestId,
    });
    return null;
  }
}

/**
 * Express middleware: require a valid authenticated user.
 * Attaches the user to `req.user` and 401s otherwise.
 */
export async function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  res.set("Cache-Control", "private, no-store");
  try {
    const user = await getUserFromRequest(req);
    if (!user) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }
    (req as AuthedRequest).user = user;
    runAsPostHogUser(user.id, () => next());
  } catch (err) {
    console.error("[Auth] requireAuth caught exception:", err);
    res.status(401).json({ error: "Unauthorized" });
  }
}

/**
 * Express middleware factory: require that the authenticated user holds one
 * of the given roles. Always pairs with `requireAuth` so `req.user` exists.
 *
 *   router.post("/x", requireAuth, requireRole("pro", "owner"), handler)
 */
export function requireRole(...roles: UserRole[]) {
  const allowed = new Set(roles.map((r) => r.toUpperCase()));
  return function roleGuard(req: Request, res: Response, next: NextFunction): void {
    const user = (req as AuthedRequest).user;
    if (!user) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }
    // normalizeRole first: legacy role values grade as their mapped rung
    // (the single legacy map in auth/types.ts), never as a hard reject.
    const role = normalizeRole(user.role);
    if (!role || !allowed.has(role.toUpperCase())) {
      res.status(403).json({ error: "Forbidden", requiredRoles: roles });
      return;
    }
    next();
  };
}

/**
 * Express middleware factory: require a minimum rung of the tier ladder —
 * the API side of the section registry's `minTier` (plan.md §8 P4,
 * "tier-scoped APIs"). Pairs with `requireAuth`; roles arrive normalized
 * (loadProfileRole), so legacy rows are graded on their normalized rung.
 *
 *   router.get("/x", requireAuth, requireTier("plus"), handler)
 */
export function requireTier(minTier: UserRole) {
  return requireRole(...USER_ROLES.slice(USER_ROLES.indexOf(minTier)));
}

const ACCESS_RUNG: Record<"member" | "plus" | "pro" | "owner", number> = {
  member: 1,
  plus: 2,
  pro: 3,
  owner: 4,
};

/**
 * Express middleware factory: require a minimum rung of the ACCESS ladder as
 * resolved by `tierForUser` (role + plan + premium flag) — the same rung the
 * tier cookie and the spark allowance use. Unlike `requireTier`, a Pro plan
 * whose role is still "member" passes. Pairs with `requireAuth`.
 *
 *   router.post("/x", requireAuth, requireAccessTier("pro"), handler)
 */
export function requireAccessTier(minTier: "member" | "plus" | "pro" | "owner") {
  return function accessTierGuard(req: Request, res: Response, next: NextFunction): void {
    const user = (req as AuthedRequest).user;
    if (!user) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }
    if (ACCESS_RUNG[tierForUser(user)] < ACCESS_RUNG[minTier]) {
      res.status(403).json({ error: "Forbidden", requiredTier: minTier });
      return;
    }
    next();
  };
}

/** Convenience: require pro or owner (used by admin endpoints). */
export const requireAdmin = requireRole("pro", "owner");

/** Convenience: require owner only. */
export const requireOwner = requireRole("owner");

/**
 * Express middleware: require an owner account (root email or live owner grant).
 * Pairs with `requireAuth` so `req.user` exists.
 */
export function requireOwnerEmail(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const user = (req as AuthedRequest).user;
  if (!user) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  if (!isOwnerAccount(user)) {
    res.status(403).json({ error: "Forbidden — owner accounts only" });
    return;
  }
  next();
}

/**
 * Whether a role qualifies for unconditional premium access.
 * owner/pro are always privileged; a `premiumStatus` flag grants it too.
 */
export function hasFullAccess(
  role: string | null | undefined,
  premiumStatus?: boolean | null,
): boolean {
  if (role === "owner" || role === "pro") return true;
  return premiumStatus === true;
}
