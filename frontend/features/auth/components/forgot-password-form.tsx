"use client";

import { useState } from "react";
import Link from "next/link";
import { Mail, Send } from "lucide-react";
import { AuthField } from "./auth-field";
import { AuthFeedback, AuthResultCard } from "./auth-feedback";
import { AuthSubmitButton } from "./auth-submit-button";
import { forgotPassword } from "@/lib/api/auth";
import { authFailureDetail, authFailureMessage } from "../public-messages";
import { useAuthFormError } from "../use-auth-form-error";

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const { error, setError, clearError } = useAuthFormError();
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [errorDetail, setErrorDetail] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();
    setLoading(true);
    try {
      await forgotPassword(email.trim());
      // The server answers identically for known and unknown addresses
      // (anti-enumeration) — show the same confirmation either way.
      setSent(true);
    } catch (err) {
      setError(authFailureMessage(err, "password"));
      setErrorDetail(authFailureDetail(err));
    } finally {
      setLoading(false);
    }
  };

  if (sent) {
    return (
      <div className="space-y-5">
        <AuthResultCard tone="success" title="Check your inbox" icon={<Send className="h-5 w-5" aria-hidden="true" />}>
          If an account exists for{" "}
          <span className="font-semibold text-foreground">{email}</span>, a
          password reset link is on its way. It can take a minute or two —
          and please check spam as well.
        </AuthResultCard>

        <Link
          href="/login"
          transitionTypes={["auth-back"]}
          className="flex h-[52px] w-full items-center justify-center rounded-full bg-[#D2223D] text-[15px] font-bold text-white shadow-lg shadow-[#D2223D]/20 transition-[background-color,transform,box-shadow] hover:bg-[#B81C33] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D2223D] focus-visible:ring-offset-2 motion-safe:hover:-translate-y-0.5"
        >
          Back to sign in
        </Link>

        <button
          type="button"
          onClick={() => {
            setSent(false);
            setEmail("");
          }}
          className="inline-flex min-h-11 w-full items-center justify-center rounded-full text-xs font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D2223D]"
        >
          Use a different email
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5" aria-busy={loading}>
      <AuthField
        id="email"
        name="email"
        label="Email Address"
        placeholder="you@example.com"
        activePlaceholder="Enter Email Address"
        type="email"
        value={email}
        onChange={setEmail}
        icon={<Mail className="h-5 w-5" />}
        autoComplete="email"
        required
      />

      <AuthFeedback message={error} details={errorDetail} />

      <AuthSubmitButton loading={loading} loadingText="Sending the link…">
        Send Reset Link
      </AuthSubmitButton>

      <Link
        href="/login"
        transitionTypes={["auth-back"]}
        className="inline-flex min-h-11 w-full items-center justify-center rounded-full text-sm font-bold text-[#D2223D] transition-colors hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D2223D]"
      >
        Back to sign in
      </Link>
    </form>
  );
}
