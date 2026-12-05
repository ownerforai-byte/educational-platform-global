"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import type { SessionUser } from "@/features/auth/types";
import { ensureSession, logout as apiLogout, refreshSession } from "@/lib/api/auth";
import { clearFcmRegistrationCache } from "@/lib/fcm/register-token";
import { clearStoredToken, getStoredToken } from "@/lib/api-client";
import {
  clearCachedSession,
  isTokenExpiringSoon,
  readCachedSession,
  writeCachedSession,
} from "@/lib/auth/session-store";
import {
  isAndroidNativeShell,
  isNativeAccountSignedIn,
  readNativeBridgeUser,
  requestNativeFreshToken,
} from "@/lib/native-android";

/**
 * Auth state shared across the app.
 * - `user`       – the validated session user (null when logged out)
 * - `isLoading`  – true until the first session resolution finishes; already
 *                  false when a cached session is present, so a signed-in
 *                  reload never flashes the signed-out UI
 * - `refresh`    – force a re-fetch (call after login, signup, logout)
 * - `logoutUser` – clear local state *and* call the backend logout endpoint
 *
 * Auto-detection model (2026-09-29): the app must know "signed in / not" by
 * itself, with no extra password prompt. Three rules make that hold:
 *   1. Hydrate from the persisted session immediately (session-store).
 *   2. Revalidate through `ensureSession()`, which silently renews an expired
 *      access token with the 30-day refresh cookie before giving up.
 *   3. Only a definite refusal (401/403) signs the user out. An unreachable
 *      backend (cold start), offline mode or a 5xx keeps the cached
 *      session — a network blip is not a logout.
 */
export interface AuthContextValue {
  user: SessionUser | null;
  isLoading: boolean;
  refresh: () => void;
  logoutUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  isLoading: true,
  refresh: () => {},
  logoutUser: async () => {},
});

export function useAuth(): AuthContextValue {
  return useContext(AuthContext);
}

/** Renew the access token this long before it expires. */
const RENEW_SKEW_MS = 5 * 60 * 1000;
/** Safety net: also check the token's age this often while the app is open. */
const RENEW_CHECK_INTERVAL_MS = 10 * 60 * 1000;
/**
 * Never hit /api/auth/refresh more than once per this window. Tokens without a
 * readable `exp` are treated as "renew now", and without this floor that would
 * re-refresh on every re-render.
 */
const MIN_RENEW_GAP_MS = 30 * 1000;
/**
 * Hard ceiling on the first session probe. `ensureSession()` has no request
 * timeout of its own, so a hung cold start could leave `isLoading`
 * true forever and blank out every auth screen (including Google sign-in).
 * The probe still runs to completion; this only stops it gating the UI.
 */
const SESSION_PROBE_MAX_MS = 6 * 1000;

function sameSessionUser(a: SessionUser | null, b: SessionUser | null): boolean {
  if (a === b) return true;
  if (!a || !b) return false;
  return (
    a.id === b.id &&
    a.email === b.email &&
    a.fullName === b.fullName &&
    a.role === b.role &&
    a.plan === b.plan &&
    a.premiumStatus === b.premiumStatus &&
    a.credits === b.credits &&
    a.creditsLimit === b.creditsLimit
  );
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  // Read once, lazily — prefer the native Android bridge's identity when
  // running inside the WebView so a newly created or switched app account is
  // recognised immediately before /api/auth/me completes.
  const [initialUser] = useState<SessionUser | null>(() => {
    const cached = readCachedSession()?.user ?? null;
    const nativeUser = readNativeBridgeUser();
    if (nativeUser && cached?.id !== nativeUser.id) return nativeUser;
    return cached ?? nativeUser;
  });

  const [user, setUser] = useState<SessionUser | null>(initialUser);
  // A cached or native-bridge session is already trustworthy enough to render —
  // the background revalidation below validates it against /api/auth/me.
  const [isLoading, setIsLoading] = useState(initialUser === null);
  const [tick, setTick] = useState(0);
  const mounted = useRef(true);
  const userRef = useRef<SessionUser | null>(user);
  userRef.current = user;
  /** Epoch ms of the last silent renewal attempt (throttle, see MIN_RENEW_GAP_MS). */
  const lastRenewAt = useRef(0);

  useEffect(() => {
    mounted.current = true;
    // Never let a stalled /api/auth/me hold the whole app in "loading".
    const ceiling = window.setTimeout(() => {
      if (mounted.current) setIsLoading(false);
    }, SESSION_PROBE_MAX_MS);
    return () => {
      window.clearTimeout(ceiling);
      mounted.current = false;
    };
  }, []);

  /**
   * Loads the session. Definite refusals clear state; transport failures keep
   * whatever we already had.
   */
  const load = useCallback(async () => {
    try {
      const next = await ensureSession();
      if (!mounted.current) return;
      if (!next && isAndroidNativeShell() && isNativeAccountSignedIn()) {
        const nativeUser = readNativeBridgeUser();
        if (nativeUser) {
          writeCachedSession(nativeUser, getStoredToken());
          setUser((prev) => (sameSessionUser(prev, nativeUser) ? prev : nativeUser));
          void requestNativeFreshToken();
          return;
        }
      }
      setUser((prev) => (sameSessionUser(prev, next ?? null) ? prev : (next ?? null)));
      if (!next) clearCachedSession();
    } catch {
      // Backend unreachable / cold start / offline. Trust the cache and let the
      // next focus or interval tick try again.
      if (mounted.current && !readCachedSession()) {
        const nativeUser = readNativeBridgeUser();
        setUser(nativeUser ?? null);
      }
    } finally {
      if (mounted.current) setIsLoading(false);
    }
  }, []);

  // Initial load, and every manual `refresh()`.
  useEffect(() => {
    void load();
  }, [load, tick]);

  // Inside the Android WebView, re-validate whenever the native bridge finishes
  // syncing the Firebase cookie or refreshes the token.
  useEffect(() => {
    if (!isAndroidNativeShell()) return;
    const syncNativeSession = () => {
      void load();
    };
    window.addEventListener("rn-native-ready", syncNativeSession);
    window.addEventListener("rn-native-token", syncNativeSession);
    return () => {
      window.removeEventListener("rn-native-ready", syncNativeSession);
      window.removeEventListener("rn-native-token", syncNativeSession);
    };
  }, [load]);

  const isAuthenticated = Boolean(user);

  /**
   * Silent renewal loop. Runs when the app opens, when the tab regains focus
   * (the common case: a student returns hours later with an expired access
   * token) and on a slow interval as a safety net.
   */
  useEffect(() => {
    if (!isAuthenticated) return;
    let stopped = false;

    const renewIfNeeded = async () => {
      if (stopped) return;
      if (Date.now() - lastRenewAt.current < MIN_RENEW_GAP_MS) return;
      if (!isTokenExpiringSoon(getStoredToken(), RENEW_SKEW_MS)) return;
      lastRenewAt.current = Date.now();
      try {
        await refreshSession();
        if (!stopped) await load();
      } catch {
        // Keep the cached session: the token may still be accepted, and the
        // next request revalidates anyway.
      }
    };

    void renewIfNeeded();
    const timer = window.setInterval(() => void renewIfNeeded(), RENEW_CHECK_INTERVAL_MS);
    const onFocus = () => void renewIfNeeded();
    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") void renewIfNeeded();
    };
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      stopped = true;
      window.clearInterval(timer);
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [isAuthenticated, load]);

  const refresh = useCallback(() => {
    setIsLoading((current) => (userRef.current ? current : true));
    setTick((t) => t + 1);
  }, []);

  const logoutUser = useCallback(async () => {
    // INSTANT LOGOUT (owner request: "when I clicked logout it must work now,
    // like I am a customer — not an owner or a paid user").
    //
    // Flip the UI to signed-out BEFORE any network I/O: in this same click
    // the owner console, premium surfaces, spark gates and unlock windows all
    // disable access. The backend revoke then runs in the background — `logout()`
    // re-clears the local credentials itself, so even a failed attempt never
    // leaves this client signed in.
    clearStoredToken();
    clearCachedSession();
    clearFcmRegistrationCache();
    setUser(null);
    setIsLoading(false);
    void apiLogout().catch(() => {
      // Best-effort revoke: local state is already signed out. apiLogout
      // sends the POST with keepalive, so it usually lands even if the user
      // navigates away immediately after clicking.
    });
  }, []);

  return (
    <AuthContext.Provider value={{ user, isLoading, refresh, logoutUser }}>
      {children}
    </AuthContext.Provider>
  );
}
