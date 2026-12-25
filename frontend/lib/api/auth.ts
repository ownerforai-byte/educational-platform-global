import {
  firebaseEmailLogin,
  firebaseEmailSignup,
  firebaseRefreshIdToken,
  firebaseCurrentUserToken,
  firebaseClientLogout,
  firebaseClientConfirmPasswordReset,
  isFirebaseAuthEnabled,
  FirebaseMfaRequiredError,
} from "@/lib/firebase/client-auth";
import { clearStoredToken, getStoredToken, apiFetch, refreshSessionShared, setStoredToken } from "../api-client";
import { clearTierCookie } from "../auth/tier-cookie";
import { isNativeAccountSignedIn, requestNativeFreshToken } from "@/lib/native-android";
import {
  clearCachedSession,
  writeCachedSession,
} from "../auth/session-store";
import type {
  AuthLoginRequest,
  AuthLoginResponse,
  AuthLogoutResponse,
  AuthMeResponse,
  AuthRefreshResponse,
  AuthSignupRequest,
  AuthSignupResponse,
  SessionUser,
} from "../../types/api";

/**
 * Authenticate a user with email and password.
 */
export async function login(
  data: AuthLoginRequest
): Promise<AuthLoginResponse> {
  let idToken: string | undefined;
  if (isFirebaseAuthEnabled()) {
    try {
      idToken = await firebaseEmailLogin(data.email, data.password);
    } catch (err) {
      if (err instanceof FirebaseMfaRequiredError) throw err;
      throw err;
    }
  }
  const payload = idToken ? { idToken } : data;
  const res = await apiFetch<AuthLoginResponse>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  if (res?.accessToken) {
    setStoredToken(res.accessToken);
  }
  // Persist the validated user + expiry so a reload starts out signed in.
  if (res?.user) {
    writeCachedSession(res.user, res.accessToken ?? null);
  }
  return res;
}

export type FirebaseIdTokenLoginResult = AuthLoginResponse & {
  code?: string;
};

/** Exchange a Firebase ID token (phone, Google redirect, etc.) for an app session. */
export async function loginWithFirebaseIdToken(idToken: string): Promise<FirebaseIdTokenLoginResult> {
  const res = await apiFetch<FirebaseIdTokenLoginResult>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ idToken }),
  });
  if (res?.accessToken) setStoredToken(res.accessToken);
  if (res?.user) writeCachedSession(res.user, res.accessToken ?? null);
  return res;
}

export type FirebaseIdTokenSignupResult = AuthSignupResponse & {
  code?: string;
};

/** Register after phone (or other Firebase) verification — uses existing idToken + profile name. */
export async function signupWithFirebaseIdToken(
  idToken: string,
  fullName?: string | null,
): Promise<FirebaseIdTokenSignupResult> {
  const res = await apiFetch<FirebaseIdTokenSignupResult>("/api/auth/signup", {
    method: "POST",
    body: JSON.stringify({ idToken, fullName: fullName?.trim() || undefined }),
  });
  if (res?.accessToken) setStoredToken(res.accessToken);
  if (res?.user) writeCachedSession(res.user, res.accessToken ?? null);
  return res;
}

/**
 * Register a new user account. May resolve with 202 (user needs email
 * confirmation) — the response shape carries `needsEmailConfirmation`.
 */
export async function signup(
  data: AuthSignupRequest
): Promise<AuthSignupResponse> {
  let payload: Record<string, unknown> = { ...data };
  if (isFirebaseAuthEnabled()) {
    try {
      const idToken = await firebaseEmailSignup(data.email, data.password, data.fullName);
      payload = {
        idToken,
        fullName: data.fullName,
        username: data.username,
        referralCode: data.referralCode,
      };
    } catch (clientErr) {
      console.warn("[auth] client Firebase signup failed, attempting server-side registration:", clientErr);
      payload = { ...data };
    }
  }
  const res = await apiFetch<AuthSignupResponse>("/api/auth/signup", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  if (res?.accessToken) {
    setStoredToken(res.accessToken);
  }
  if (res?.user) {
    writeCachedSession(res.user, res.accessToken ?? null);
  }
  return res;
}

/**
 * Refresh the current session (revalidates the active token).
 *
 * Routed through the app-wide single-flight refresh: a burst of concurrent
 * 401s (this call, the apiFetch retry, the AuthProvider renewal) collapses
 * into ONE POST /api/auth/refresh instead of one per caller.
 */
export async function refreshSession(): Promise<AuthRefreshResponse> {
  const idToken = isFirebaseAuthEnabled() ? await firebaseRefreshIdToken() : null;
  let r = await refreshSessionShared(idToken ? { idToken } : undefined);
  // The session cookie expired, but this device signed in before: the
  // Firebase SDK (or the native bridge inside the app) can still hold the
  // account, so mint a fresh token and retry once instead of showing login.
  // Calls the endpoint directly because the shared refresh is on cooldown.
  if (!r.ok && r.code === "DEVICE_ACCOUNT_REMEMBERED") {
    const fallbackToken = isFirebaseAuthEnabled()
      ? await firebaseCurrentUserToken()
      : (await requestNativeFreshToken()) ? getStoredToken() : null;
    if (fallbackToken) {
      r = await apiFetch<{ user?: unknown; accessToken?: string }>("/api/auth/refresh", {
        method: "POST",
        body: JSON.stringify({ idToken: fallbackToken }),
      })
        .then((body) => ({ ok: true, user: body.user, accessToken: body.accessToken }))
        .catch(() => ({ ok: false as const }));
    }
  }
  if (!r.ok) {
    throw Object.assign(new Error("Session refresh failed"), {
      status: 401,
      code: "UNAUTHORIZED",
    });
  }
  const accessToken = r.accessToken ?? getStoredToken();
  if (r.accessToken) {
    setStoredToken(r.accessToken);
  }
  if (r.user) {
    writeCachedSession(r.user as SessionUser, accessToken);
  }
  return { user: r.user as SessionUser, accessToken: accessToken ?? undefined };
}

/**
 * Log out the current user.
 */
export async function logout(): Promise<AuthLogoutResponse> {
  clearStoredToken();
  clearCachedSession();
  clearTierCookie();
  if (isFirebaseAuthEnabled()) {
    try {
      await firebaseClientLogout();
    } catch {
      // Local sign-out still runs; backend revoke is best-effort below.
    }
  }
  return apiFetch<AuthLogoutResponse>("/api/auth/logout", {
    method: "POST",
    // The logout click is almost always followed by a navigation (or a tab
    // close): keepalive lets the revoke + cookie-clear survive it even though
    // the caller no longer waits on this request.
    keepalive: true,
  });
}

/**
 * Get the current authenticated session.
 */
export async function getSession(): Promise<AuthMeResponse> {
  return apiFetch<AuthMeResponse>("/api/auth/me");
}

/**
 * Get the current authenticated user profile.
 */
export async function getCurrentUser(): Promise<SessionUser | null> {
  const res = await getSession();
  return res.user;
}

/**
 * Resolve the current session, silently renewing a expired access token first.
 *
 * Why this exists: the access token lives ~1 hour while the refresh cookie lives
 * 30 days, so a returning visitor is almost always holding an expired access
 * token. `api-client` never refreshes `auth/*` paths, so a bare `/api/auth/me`
 * answered 401 and the app treated a perfectly renewable session as a logout —
 * the "I have to sign in again after a while" report. Here a rejected access
 * token is renewed through the refresh cookie and the new session is returned.
 *
 * Throws on transport failures (offline, cold start, 5xx) so callers can keep
 * the cached session instead of mistaking an unreachable backend for a logout.
 * Returns null only when the backend explicitly refuses the session.
 */
export async function ensureSession(): Promise<SessionUser | null> {
  const adopt = (user: SessionUser | null | undefined, token?: string | null): SessionUser | null => {
    if (!user) return null;
    writeCachedSession(user, token ?? getStoredToken());
    return user;
  };

  try {
    const me = await getSession();
    // 200 with `user: null` is a definitive "not signed in", unless the native
    // Android host still holds an active account whose cookie needs renewal.
    if (!me?.user) {
      if (isNativeAccountSignedIn() && (await requestNativeFreshToken())) {
        const retry = await getSession().catch(() => null);
        if (retry?.user) return adopt(retry.user);
      }
      clearStoredToken();
      clearCachedSession();
      return null;
    }
    return adopt(me.user);
  } catch (err) {
    const status = (err as { status?: number }).status;
    // Anything that is not an auth refusal is the network's problem, not ours:
    // let the provider fall back to the cached session.
    if (status !== 401 && status !== 403) throw err;
    if (isNativeAccountSignedIn()) {
      try {
        if (await requestNativeFreshToken()) {
          const retry = await getSession();
          if (retry?.user) return adopt(retry.user);
        }
      } catch {
        // Fall through to standard refreshSession / sign-out.
      }
    }
    try {
      const renewed = await refreshSession();
      const user = adopt(renewed?.user, renewed?.accessToken ?? getStoredToken());
      if (user) return user;
    } catch {
      // Refresh refused (expired/revoked) → fall through to signed out.
    }
    clearStoredToken();
    clearCachedSession();
    return null;
  }
}

/**
 * Request a password-reset email.
 * Owner direction (2026-12-05): the link is sent only to existing accounts;
 * unknown addresses answer 404 "There is no registered account with this
 * email". Always goes through the backend so the answer is identical in
 * Firebase and Supabase modes (the Firebase client SDK does not reliably
 * reveal whether an account exists).
 */
export async function forgotPassword(
  email: string
): Promise<{ sent: boolean }> {
  return apiFetch<{ sent: boolean }>("/api/auth/forgot-password", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
}

/**
 * Finish a password reset. The recovery link lands on /reset-password with a
 * Supabase PKCE `code` or Firebase `oobCode`; ordinary session tokens are not
 * accepted as recovery proof.
 */
export async function resetPassword(data: {
  password: string;
  code?: string;
  oobCode?: string;
}): Promise<{ success: boolean }> {
  const oob = data.oobCode;
  if (isFirebaseAuthEnabled() && oob) {
    await firebaseClientConfirmPasswordReset(oob, data.password);
    return { success: true };
  }
  return apiFetch<{ success: boolean }>("/api/auth/reset-password", {
    method: "POST",
    body: JSON.stringify({ password: data.password, code: data.code }),
  });
}

/**
 * Website → app handoff: mint a short-lived, single-use code for `path` so the
 * native app can open it directly (verified links carry this for plus / pro /
 * owner accounts). Returns the `rn://app/open?code=…` deep link.
 */
export async function mintWebAppHandoff(path: string): Promise<{
  code: string;
  deepLink: string;
  path: string;
  tier: string;
  expiresInSec: number;
}> {
  return apiFetch("/api/auth/web-app-bridge-token", {
    method: "POST",
    body: JSON.stringify({ path }),
  });
}
