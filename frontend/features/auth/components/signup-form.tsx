"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Mail, Lock, Eye, EyeOff, User, Check, Gift } from "lucide-react";
import { AuthField } from "./auth-field";
import { AuthFeedback } from "./auth-feedback";
import { AuthSubmitButton } from "./auth-submit-button";
import { PasswordStrength } from "./password-strength";
import { ReferralField } from "./referral-field";
import { signupAction } from "../actions";
import { useAuth } from "@/providers/auth-provider";
import { SocialAuthButtons } from "./social-auth-buttons";
import { VerifyingStatus } from "./verifying-status";
import { tierHomePathFor } from "@/lib/core/access-level";
import { readReferralParam } from "@/lib/api/referrals";
import { AUTH_TRY_AGAIN } from "../public-messages";
import { useAuthFormError } from "../use-auth-form-error";

const PERKS = ["Save progress across subjects", "Bookmark notes & labs", "Verner quiz credits"];

export function SignupForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, refresh } = useAuth();
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  // Referral code: pre-filled from a shared invite link (`?ref=<code>`), and
  // editable so a friend can type a code they were given verbally. The server
  // is authoritative — an unknown or self code simply credits nothing.
  const [referralCode, setReferralCode] = useState(() => readReferralParam(searchParams.get("ref")));
  const [referralOpen, setReferralOpen] = useState(() => Boolean(readReferralParam(searchParams.get("ref"))));
  // Same as the login form: a failed social consent lands back here with the
  // provider flag so the user sees a hint instead of a blank form.
  const { error, setError, clearError } = useAuthFormError(
    searchParams.get("google_error") ? AUTH_TRY_AGAIN : "",
  );
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorDetail, setErrorDetail] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();
    setMessage("");
    setLoading(true);

    try {
      const result = await signupAction({ fullName, username, email, password, referralCode });

      if (result.ok && result.user) {
        await refresh();
        if (result.referral?.applied) {
          // Both sides were credited. Land on the tier home; the sparks are
          // already in the wallet and shown there.
          router.push(`${tierHomePathFor(result.user)}?referral=applied`);
          return;
        }
        router.push(tierHomePathFor(result.user));
      } else if (result.ok && result.message) {
        setMessage(result.message);
      } else {
        setError(result.ok ? AUTH_TRY_AGAIN : result.error);
        setErrorDetail(null);
      }
    } catch (err) {
      setError(AUTH_TRY_AGAIN);
      setErrorDetail(null);
    } finally {
      setLoading(false);
    }
  };

  // Same rule as LoginForm: never let a slow session probe hide the signup
  // form (and its Google button). Only a KNOWN signed-in viewer is bounced.
  if (user) {
    return <VerifyingStatus compact label="Opening your study home" />;
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" aria-busy={loading}>
      <AuthField
        id="fullName"
        name="fullName"
        label="Full name"
        placeholder="Full Name"
        activePlaceholder="Enter Full Name"
        value={fullName}
        onChange={setFullName}
        icon={<User className="h-5 w-5" />}
        autoComplete="name"
      />

      <AuthField
        id="username"
        name="username"
        label="Username"
        placeholder="@username (e.g. ravikisan01)"
        activePlaceholder="Enter Username"
        value={username}
        onChange={setUsername}
        icon={<span className="text-base font-semibold leading-none" aria-hidden="true">@</span>}
        autoComplete="username"
      />

      <AuthField
        id="email"
        name="email"
        label="Email Address"
        placeholder="Email Address"
        activePlaceholder="Enter Email Address"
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
        placeholder="Password"
        activePlaceholder="Enter Password"
        type={showPassword ? "text" : "password"}
        value={password}
        onChange={setPassword}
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
        required
      />

      <PasswordStrength password={password} />

      {referralOpen ? (
        <div className="space-y-1.5">
          <div className="flex items-center justify-end">
            <button
              type="button"
              onClick={() => setReferralOpen(false)}
              className="rounded text-xs font-semibold text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D2223D]"
            >
              Hide referral code
            </button>
          </div>
          <ReferralField value={referralCode} onChange={setReferralCode} mode="signup" />
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setReferralOpen(true)}
          className="flex items-center gap-1.5 rounded text-xs font-semibold text-[#D2223D] underline-offset-4 transition-colors hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D2223D]"
        >
          <Gift className="h-3.5 w-3.5" />
          {referralCode.trim()
            ? `Referral code added (${referralCode.trim()}) · Edit`
            : "Have a referral code?"}
        </button>
      )}

      <ul className="flex flex-wrap gap-x-4 gap-y-1 pt-0.5">
        {PERKS.map((perk) => (
          <li key={perk} className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <Check className="h-3 w-3 text-emerald-500" />
            {perk}
          </li>
        ))}
      </ul>

      <AuthFeedback message={error} details={errorDetail} />
      <AuthFeedback message={message} tone="success" />

      <AuthSubmitButton loading={loading} loadingText="Creating account…">
        Create Account
      </AuthSubmitButton>

      <div className="flex items-center gap-3 py-1">
        <div className="h-px flex-1 bg-border/80" />
        <span className="text-xs font-medium text-muted-foreground">Or sign up with</span>
        <div className="h-px flex-1 bg-border/80" />
      </div>

      <SocialAuthButtons
        mode="signup"
        referralCode={referralCode}
        disabled={loading}
        onError={(msg, detail) => {
          setError(msg);
          setErrorDetail(detail ?? null);
        }}
      />

      <p className="pt-4 text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link href="/login" transitionTypes={["auth-back"]} className="rounded font-bold text-[#D2223D] underline-offset-4 transition-colors hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D2223D]">
          Sign In
        </Link>
      </p>
    </form>
  );
}
