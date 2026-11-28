"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Mail, Lock, Eye, EyeOff, Clock3 } from "lucide-react";
import { AuthField } from "./auth-field";
import { AuthFeedback } from "./auth-feedback";
import { AuthSubmitButton } from "./auth-submit-button";
import { loginAction } from "../actions";
import { FirebaseMfaRequiredError } from "@/lib/firebase/client-auth";
import { loginWithFirebaseIdToken } from "@/lib/api/auth";
import { MfaSmsPanel } from "./mfa-sms-panel";
import type { MultiFactorResolver } from "firebase/auth";
import { useAuth } from "@/providers/auth-provider";
import { SocialAuthButtons } from "./social-auth-buttons";
import { VerifyingStatus } from "./verifying-status";
import {
  isAccessApprovalRequired,
} from "@/lib/core/access-approval";
import { tierHomePathFor } from "@/lib/core/access-level";
import {
  APPROVAL_DISPATCH_ROUTE,
  DENIED_ROUTE,
  WAITING_ROUTE,
  clearPendingSignup,
  hasPendingSignup,
  rememberAccessOutcome,
  rememberPendingSignup,
} from "../pending-signup-identity";
import { useAuthFormError } from "../use-auth-form-error";
import { AUTH_INVALID_CREDENTIALS, authFailureDetail, authFailureMessage } from "../public-messages";

export function LoginForm() {
  const router = useRouter();
  const { user, refresh } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const { error, setError, clearError } = useAuthFormError();
  const [loading, setLoading] = useState(false);
  const [showApprovalStatus, setShowApprovalStatus] = useState(false);
  const [mfaResolver, setMfaResolver] = useState<MultiFactorResolver | null>(null);
  const [errorDetail, setErrorDetail] = useState<string | null>(null);

  const reportError = (err: unknown) => {
    setError(authFailureMessage(err, "login"));
    setErrorDetail(authFailureDetail(err));
  };

  useEffect(() => {
    setShowApprovalStatus(isAccessApprovalRequired() && hasPendingSignup());
  }, []);

  const finishSession = async (
    result: Awaited<ReturnType<typeof loginAction>>,
  ) => {
    if (result.code === "PENDING_APPROVAL") {
      // The backend's verdict is authoritative — an approval queue that is
      // switched off in this deployment's env must not turn a PENDING account
      // into a member-home landing (or a session refresh). The waiting screen
      // still applies the flag itself for deployments without the queue.
      rememberPendingSignup();
      router.push(WAITING_ROUTE);
      return;
    } else if (result.ok) {
      // Signed-in approved session owns the device — drop signup markers.
      clearPendingSignup();
      refresh();
      router.push(tierHomePathFor(result.user));
    } else if (result.code === "ACCOUNT_REJECTED") {
      rememberAccessOutcome("REJECTED");
      router.replace(DENIED_ROUTE);
    } else {
      setError(result.error);
      setErrorDetail(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();
    setMfaResolver(null);
    setLoading(true);

  try {
    const result = await loginAction({ email, password });
    await finishSession(result);
  } catch (err) {
    if (err instanceof FirebaseMfaRequiredError) {
      setMfaResolver(err.resolver);
    } else {
      reportError(err);
    }
  } finally {
    setLoading(false);
  }
  };

  const handleMfaIdToken = async (idToken: string) => {
    setLoading(true);
    clearError();
    try {
      const res = await loginWithFirebaseIdToken(idToken);
      if (res.code === "PENDING_APPROVAL") {
        // Backend verdict is authoritative — see finishSession above.
        rememberPendingSignup();
        router.push(WAITING_ROUTE);
        return;
      }
      if (res.code === "ACCOUNT_REJECTED") {
        rememberAccessOutcome("REJECTED");
        router.replace(DENIED_ROUTE);
        return;
      }
      if (res.user) {
        clearPendingSignup();
        await refresh();
        router.push(tierHomePathFor(res.user));
        return;
      }
      setError(AUTH_INVALID_CREDENTIALS);
    } catch (err) {
      const e = err as Error & { code?: string };
      if (e.code === "PENDING_APPROVAL") {
        // Backend verdict is authoritative — see finishSession above.
        rememberPendingSignup();
        router.push(WAITING_ROUTE);
      } else if (e.code === "ACCOUNT_REJECTED") {
        rememberAccessOutcome("REJECTED");
        router.replace(DENIED_ROUTE);
      } else {
        reportError(err);
      }
    } finally {
      setLoading(false);
      setMfaResolver(null);
    }
  };

  // A slow or hanging /api/auth/me (cold start, offline, proxy timeout)
  // used to hide this ENTIRE form behind "Checking your session" — which also
  // hid "Continue with Google", making OAuth look blocked even though Supabase
  // was healthy. Render the form immediately; only a KNOWN signed-in session
  // shows the redirect placeholder. LoggedInRedirect still bounces that user
  // once the session resolves.
  if (user) {
    return <VerifyingStatus compact label="Opening your plan welcome" />;
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5" aria-busy={loading}>
      <AuthField
        id="email"
        name="email"
        label="Email Address"
        placeholder="you@example.com"
        activePlaceholder="you@example.com"
        type="email"
        value={email}
        onChange={setEmail}
        icon={<Mail className="h-5 w-5" />}
        autoComplete="email"
        required
      />

      <AuthField
        id="password"
        name="password"
        label="Password"
        placeholder="Enter your password"
        activePlaceholder="Enter your password"
        type={showPassword ? "text" : "password"}
        value={password}
        onChange={setPassword}
        icon={<Lock className="h-5 w-5" />}
        trailing={
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="-mr-2 flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D2223D]"
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
          </button>
        }
        autoComplete="current-password"
        required
      />

      <div className="flex justify-end">
        <Link
          href="/forgot-password"
          transitionTypes={["auth-forward"]}
          className="rounded text-sm font-bold text-[#D2223D] underline-offset-4 transition-colors hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D2223D]"
        >
          Forgot Password?
        </Link>
      </div>

      <AuthFeedback message={error} details={errorDetail} />

      {mfaResolver ? (
        <div className="animate-pop-in">
          <MfaSmsPanel
            resolver={mfaResolver}
            disabled={loading}
            onCancel={() => setMfaResolver(null)}
            onIdToken={handleMfaIdToken}
            onError={(msg, detail) => {
              setError(msg);
              setErrorDetail(detail ?? null);
            }}
          />
        </div>
      ) : null}

      <AuthSubmitButton loading={loading} loadingText="Signing in…">
        Sign In
      </AuthSubmitButton>

      <div className="flex items-center gap-3 pt-1">
        <div className="h-px flex-1 bg-border/80" />
        <span className="text-xs font-medium text-muted-foreground">Or continue with</span>
        <div className="h-px flex-1 bg-border/80" />
      </div>

      <SocialAuthButtons
        mode="login"
        disabled={loading}
        onError={(msg, detail) => {
          setError(msg);
          setErrorDetail(detail ?? null);
        }}
      />

      <p className="pt-4 text-center text-sm text-muted-foreground">
        Don&apos;t have an account?{" "}
        <Link
          href="/signup"
          transitionTypes={["auth-forward"]}
          className="rounded font-bold text-[#D2223D] underline-offset-4 transition-colors hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D2223D]"
        >
          Sign Up
        </Link>
      </p>

      {showApprovalStatus ? (
        <Link
          href={APPROVAL_DISPATCH_ROUTE}
          data-testid="login-approval-status-link"
          className="flex items-center justify-center gap-1.5 pt-1 text-xs font-semibold text-muted-foreground transition-colors hover:text-primary"
        >
          <Clock3 className="h-3.5 w-3.5" aria-hidden="true" />
          Check account status
        </Link>
      ) : null}
    </form>
  );
}