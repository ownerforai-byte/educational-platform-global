"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Lock, Eye, EyeOff, AlertTriangle, CheckCircle2 } from "lucide-react";
import { AuthField } from "./auth-field";
import { AuthFeedback, AuthResultCard } from "./auth-feedback";
import { AuthSubmitButton } from "./auth-submit-button";
import { PasswordStrength } from "./password-strength";
import { resetPassword } from "@/lib/api/auth";
import { AUTH_TRY_AGAIN, authFailureDetail, authFailureMessage } from "../public-messages";
import { useAuthFormError } from "../use-auth-form-error";

type Proof = { code?: string; oobCode?: string } | null;

/**
 * Landing page for provider recovery links. Supabase PKCE supplies `code`;
 * Firebase supplies `oobCode`. Ordinary access/ID tokens are deliberately not
 * accepted as password-reset proof.
 */
export function ResetPasswordForm() {
  const [proof, setProof] = useState<Proof>(undefined as unknown as Proof);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const { error, setError, clearError } = useAuthFormError();
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [errorDetail, setErrorDetail] = useState<string | null>(null);

  const clearResolvedMismatch = (nextPassword: string, nextConfirm: string) => {
    if (
      error === "Passwords do not match." &&
      (!nextConfirm || nextPassword === nextConfirm)
    ) {
      clearError();
      setErrorDetail(null);
    }
  };

  // The proof lives in the URL (query + hash), so it can only be read after
  // mount — the first client paint must match the server render.
  useEffect(() => {
    const search = new URLSearchParams(window.location.search);
    const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    const oobCode = search.get("oobCode") || hash.get("oobCode") || undefined;
    const code = oobCode || search.get("code") || hash.get("code") || undefined;
    setProof(code ? { code, ...(oobCode ? { oobCode } : {}) } : null);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();

    if (password.length < 8 || password.length > 72 || password !== confirm) {
      setError(AUTH_TRY_AGAIN);
      setErrorDetail(null);
      return;
    }
    if (!proof) return;

    setLoading(true);
    try {
      await resetPassword({ password, ...proof });
      setDone(true);
    } catch (err) {
      setError(authFailureMessage(err, "password"));
      setErrorDetail(authFailureDetail(err));
    } finally {
      setLoading(false);
    }
  };

  if (done) {
    return (
      <div className="space-y-5">
        <AuthResultCard tone="success" title="Password updated" icon={<CheckCircle2 className="h-5 w-5" aria-hidden="true" />}>
          Your new password is live. Sign in with it whenever you're ready.
        </AuthResultCard>
        <Link
          href="/login"
          transitionTypes={["auth-back"]}
          className="flex h-[52px] w-full items-center justify-center rounded-full bg-[#D2223D] text-[15px] font-bold text-white shadow-lg shadow-[#D2223D]/20 transition-[background-color,transform,box-shadow] hover:bg-[#B81C33] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D2223D] focus-visible:ring-offset-2 motion-safe:hover:-translate-y-0.5"
        >
          Sign in now
        </Link>
      </div>
    );
  }

  // Still reading the URL on the first paint — render the form (empty) so
  // server and client HTML match; the invalid state lands right after.
  if (proof === null) {
    return (
      <div className="space-y-5">
        <AuthResultCard tone="warning" title="This reset link is missing or expired" icon={<AlertTriangle className="h-5 w-5" aria-hidden="true" />}>
          Recovery links are single-use and short-lived. Ask for a fresh one
          and open it right away.
        </AuthResultCard>
        <Link
          href="/forgot-password"
          transitionTypes={["auth-forward"]}
          className="flex h-[52px] w-full items-center justify-center rounded-full bg-[#D2223D] text-[15px] font-bold text-white shadow-lg shadow-[#D2223D]/20 transition-[background-color,transform,box-shadow] hover:bg-[#B81C33] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D2223D] focus-visible:ring-offset-2 motion-safe:hover:-translate-y-0.5"
        >
          Request a new link
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5" aria-busy={loading}>
      <AuthField
        id="new-password"
        name="password"
        label="New password"
        placeholder="New password"
        activePlaceholder="At least 8 characters"
        type={showPassword ? "text" : "password"}
        value={password}
        onChange={(value) => {
          setPassword(value);
          clearResolvedMismatch(value, confirm);
        }}
        icon={<Lock className="h-5 w-5" />}
        trailing={
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="-mr-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D2223D]"
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
          </button>
        }
        autoComplete="new-password"
        minLength={8}
        maxLength={72}
        required
      />

      <PasswordStrength password={password} />

      <AuthField
        id="confirm-password"
        name="confirmPassword"
        label="Confirm new password"
        placeholder="Confirm new password"
        activePlaceholder="Repeat the new password"
        type={showPassword ? "text" : "password"}
        value={confirm}
        onChange={(value) => {
          setConfirm(value);
          clearResolvedMismatch(password, value);
        }}
        onBlur={() => {
          if (confirm && password !== confirm) {
            setError("Passwords do not match.");
          } else {
            clearResolvedMismatch(password, confirm);
          }
        }}
        error={confirm && password !== confirm ? "Passwords do not match" : undefined}
        icon={<Lock className="h-5 w-5" />}
        autoComplete="new-password"
        minLength={8}
        maxLength={72}
        required
      />

      <AuthFeedback message={error} details={errorDetail} />

      <AuthSubmitButton loading={loading} loadingText="Updating…" disabled={proof === undefined}>
        Update Password
      </AuthSubmitButton>

      <Link
        href="/forgot-password"
        transitionTypes={["auth-forward"]}
        className="inline-flex min-h-11 w-full items-center justify-center rounded-full text-sm font-bold text-[#D2223D] transition-colors hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D2223D]"
      >
        Request a new link instead
      </Link>
    </form>
  );
}
