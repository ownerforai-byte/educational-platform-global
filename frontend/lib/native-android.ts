"use client";

import type { SessionUser } from "@/features/auth/types";

declare global {
  interface Window {
    __RN_NATIVE_ANDROID__?: boolean;
    __RN_NATIVE_UID__?: string | null;
    RnNative?: {
      isNativeAndroid?: () => boolean;
      refreshFcmRegistration?: () => void;
      areNotificationsEnabled?: () => boolean;
      openNotificationSettings?: () => void;
    };
    RnNativeAuth?: {
      isSignedIn?: () => boolean;
      getNativeUserId?: () => string;
      getNativeUserJson?: () => string;
      requestFreshToken?: () => void;
    };
  }
}

const NATIVE_UA = /RavikisanAndroid\//i;

/**
 * True when running inside the Play Store native shell (WebView).
 *
 * The APK appends {@code RavikisanAndroid/<version>} to the user agent on every
 * request, so the first client paint can detect native before
 * {@code __RN_NATIVE_ANDROID__} is injected (that flag is set only after
 * {@code onPageFinished}, which used to make the site render full browser chrome
 * until a manual reload).
 */
export function isAndroidNativeShell(): boolean {
  if (typeof window === "undefined") return false;
  if (window.__RN_NATIVE_ANDROID__ === true) return true;
  if (typeof navigator !== "undefined" && NATIVE_UA.test(navigator.userAgent)) {
    return true;
  }
  try {
    return window.RnNative?.isNativeAndroid?.() === true;
  } catch {
    return false;
  }
}

export function isNativeAccountSignedIn(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.RnNativeAuth?.isSignedIn?.() === true;
  } catch {
    return false;
  }
}

export function readNativeBridgeUser(): SessionUser | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.RnNativeAuth?.getNativeUserJson?.();
    if (!raw || typeof raw !== "string") return null;
    const parsed = JSON.parse(raw) as Partial<SessionUser>;
    if (
      typeof parsed?.id !== "string" ||
      parsed.id.length === 0 ||
      typeof parsed?.email !== "string"
    ) {
      return null;
    }
    return {
      id: parsed.id,
      email: parsed.email,
      fullName: typeof parsed.fullName === "string" ? parsed.fullName : null,
      role: (parsed.role as SessionUser["role"]) ?? "member",
      plan: parsed.plan ?? "member",
      credits: typeof parsed.credits === "number" ? parsed.credits : undefined,
      creditsLimit: typeof parsed.creditsLimit === "number" ? parsed.creditsLimit : undefined,
      premiumStatus: typeof parsed.premiumStatus === "boolean" ? parsed.premiumStatus : undefined,
    };
  } catch {
    return null;
  }
}

let nativeRefreshFlight: Promise<boolean> | null = null;

/**
 * Asks the native Android host to force-refresh its Firebase ID token and
 * rewrite the session cookie without ever exposing the raw JWT to JavaScript.
 */
export function requestNativeFreshToken(timeoutMs = 6000): Promise<boolean> {
  if (typeof window === "undefined") return Promise.resolve(false);
  const bridge = window.RnNativeAuth;
  if (!bridge || typeof bridge.requestFreshToken !== "function") {
    return Promise.resolve(false);
  }
  if (nativeRefreshFlight) return nativeRefreshFlight;

  nativeRefreshFlight = new Promise<boolean>((resolve) => {
    let settled = false;
    const finish = (ok: boolean) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      window.removeEventListener("rn-native-token", onToken);
      resolve(ok);
    };
    const onToken = (event: Event) => {
      const detail = (event as CustomEvent<{ ok?: boolean }>).detail;
      finish(Boolean(detail?.ok));
    };
    const timer = window.setTimeout(() => finish(false), timeoutMs);
    window.addEventListener("rn-native-token", onToken);
    try {
      bridge.requestFreshToken?.();
    } catch {
      finish(false);
    }
  }).finally(() => {
    nativeRefreshFlight = null;
  });

  return nativeRefreshFlight;
}
