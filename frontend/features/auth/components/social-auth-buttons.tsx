"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { apiFetch, setStoredToken } from "@/lib/api-client";
import { publicUrl } from "@/lib/site-url";
import { firebaseGoogleSignIn, isFirebaseAuthEnabled } from "@/lib/firebase/client-auth";
import { writeCachedSession } from "@/lib/auth/session-store";
import { useAuth } from "@/providers/auth-provider";
import { tierHomePathFor } from "@/lib/core/access-level";
import { authFailureDetail, authFailureMessage } from "../public-messages";
import type { OAuthSessionResponse } from "@/types/api";

export function GoogleIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09C6.22 6.86 8.87 4.75 12 4.75z"
      />
    </svg>
  );
}

interface SocialAuthButtonsProps {
  mode?: "login" | "signup";
  referralCode?: string;
  disabled?: boolean;
  onError?: (error: string, detail?: string | null) => void;
}

/** Must exceed a backend cold start; proxy allows up to ~55s per hop. */
const CSRF_TIMEOUT_MS = 35_000;

/**
 * The CSRF handshake talks to the backend, which can be cold. A bare
 * fetch with no timeout left the Google button spinning forever with no
 * feedback, which reads as "OAuth is blocked". Bound each attempt and retry
 * once so a cold start recovers on its own.
 */
export async function requestOAuthCsrf(): Promise<string> {
  let lastError: unknown;
  for (let attempt = 0; attempt < 2; attempt += 1) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), CSRF_TIMEOUT_MS);
    try {
      const csrf = await apiFetch<{ csrfToken: string }>("/api/auth/oauth/csrf", {
        method: "POST",
        signal: controller.signal,
      });
      if (!/^[a-f0-9]{64}$/.test(csrf?.csrfToken ?? "")) {
        throw new Error("Invalid sign-in verification token.");
      }
      return csrf.csrfToken;
    } catch (err) {
      lastError = err;
    } finally {
      clearTimeout(timer);
    }
  }
  throw lastError instanceof Error ? lastError : new Error("timeout");
}

export function SocialAuthButtons({
  mode = "login",
  referralCode,
  disabled = false,
  onError,
}: SocialAuthButtonsProps) {
  const [socialLoading, setSocialLoading] = useState(false);
  const router = useRouter();
  const { refresh } = useAuth();

  const handleGoogleSignIn = async () => {
    setSocialLoading(true);
    onError?.("");
    let redirected = false;
    const cleanedReferral = referralCode?.trim() || "";

    try {
      // Start CSRF handshake immediately, WITHOUT awaiting before signInWithPopup:
      // awaiting a network fetch (especially a 4-5s backend cold start) consumes the
      // browser's transient user-activation gesture, causing Chrome/Safari to block
      // the Google popup and force a cross-origin redirect.
      const csrfPromise = requestOAuthCsrf();

      // In browser with active user gesture: try signInWithPopup first.
      // Popups avoid cross-origin redirect storage partitioning (Chrome/Safari third-party cookie restrictions).
      let idToken: string | null = null;
      if (isFirebaseAuthEnabled()) {
        try {
          idToken = await firebaseGoogleSignIn("popup");
        } catch (popupErr: unknown) {
          const err = popupErr as { code?: string };
          if (err?.code === "auth/popup-closed-by-user" || err?.code === "auth/cancelled-popup-request") {
            void csrfPromise.catch(() => {});
            sessionStorage.removeItem("neb_oauth_csrf");
            sessionStorage.removeItem("neb_oauth_referral");
            setSocialLoading(false);
            return;
          }
          // If popup is blocked by browser or environment doesn't support it, fall back to redirect
          if (
            err?.code === "auth/popup-blocked" ||
            err?.code === "auth/operation-not-supported-in-this-environment" ||
            err?.code === "auth/web-storage-unsupported" ||
            err?.code === "auth/internal-error"
          ) {
            const csrfToken = await csrfPromise;
            sessionStorage.setItem("neb_oauth_csrf", csrfToken);
            if (cleanedReferral) sessionStorage.setItem("neb_oauth_referral", cleanedReferral);
            else sessionStorage.removeItem("neb_oauth_referral");
            window.location.assign(publicUrl("/auth/callback?firebase_start=1"));
            redirected = true;
            return;
          }
          void csrfPromise.catch(() => {});
          throw popupErr;
        }
      }

      const csrfToken = await csrfPromise.catch(() => requestOAuthCsrf());
      sessionStorage.setItem("neb_oauth_csrf", csrfToken);

      if (!idToken) {
        // Fallback to the canonical redirect round-trip through the app callback.
        if (cleanedReferral) sessionStorage.setItem("neb_oauth_referral", cleanedReferral);
        else sessionStorage.removeItem("neb_oauth_referral");
        window.location.assign(publicUrl("/auth/callback?firebase_start=1"));
        redirected = true;
        return;
      }

      // Exchange ID token directly with backend session endpoint
      const response = await apiFetch<OAuthSessionResponse>("/api/auth/oauth/session", {
        method: "POST",
        headers: { "X-CSRF-Token": csrfToken },
        body: JSON.stringify({
          accessToken: idToken,
          state: csrfToken,
          ...(cleanedReferral ? { referralCode: cleanedReferral } : {}),
        }),
      });
      sessionStorage.removeItem("neb_oauth_csrf");
      sessionStorage.removeItem("neb_oauth_referral");

      if (!response.accessToken) {
        throw new Error("The server did not issue an application session.");
      }
      setStoredToken(response.accessToken);
      writeCachedSession(response.user, response.accessToken);
      refresh();
      router.replace(tierHomePathFor(response.user));
      redirected = true;
    } catch (oauthError) {
      sessionStorage.removeItem("neb_oauth_csrf");
      sessionStorage.removeItem("neb_oauth_referral");
      onError?.(authFailureMessage(oauthError, "oauth"), authFailureDetail(oauthError));
    } finally {
      if (!redirected) setSocialLoading(false);
    }
  };

  const actionText = mode === "signup" ? "Sign up" : "Continue";

  return (
    <Button
      type="button"
      variant="outline"
      aria-label={`${actionText} with Google`}
      title={`${actionText} with Google`}
      aria-busy={socialLoading}
      className="auth-social-button group h-[52px] w-full gap-2.5 rounded-full border-border bg-background text-sm font-bold shadow-sm hover:bg-muted/50"
      onClick={handleGoogleSignIn}
      disabled={disabled || socialLoading}
    >
      {socialLoading ? (
        <>
          <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" aria-hidden="true" />
          <span className="auth-submit-label">Connecting securely…</span>
        </>
      ) : (
        <>
          <GoogleIcon className="h-5 w-5" />
          <span className="auth-submit-label">{actionText} with Google</span>
        </>
      )}
    </Button>
  );
}
