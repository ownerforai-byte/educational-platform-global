"use client";

import { useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, Gift } from "lucide-react";
import { AuthField } from "./auth-field";
import { previewReferral, readReferralParam, type ReferralPreview } from "@/lib/api/referrals";

/**
 * Optional referral code field for the sign-up and sign-in pages.
 *
 * As the visitor types, the code is resolved against the server and the field
 * says whose code it is — "Aarav Sharma · aa•••@example.com" — so nobody
 * applies a code they cannot account for. The address is masked server-side;
 * this component never receives a full address.
 *
 * The server is authoritative: this is a preview only. Applying happens on
 * submit, and an unknown or self code credits nothing.
 */
export function ReferralField({
  value,
  onChange,
  mode,
}: {
  value: string;
  onChange: (value: string) => void;
  mode: "signup" | "login";
}) {
  const [preview, setPreview] = useState<ReferralPreview | null>(null);
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    const code = readReferralParam(value);
    if (code.length < 6) {
      setPreview(null);
      setChecking(false);
      return;
    }

    let cancelled = false;
    setChecking(true);
    // Debounced: a code is typed or pasted, not streamed, so one lookup after
    // the keystrokes settle is enough.
    const timer = setTimeout(() => {
      previewReferral(code)
        .then((result) => {
          if (!cancelled) setPreview(result);
        })
        .catch(() => {
          if (!cancelled) setPreview(null);
        })
        .finally(() => {
          if (!cancelled) setChecking(false);
        });
    }, 400);

    return () => {
      cancelled = true;
      clearTimeout(timer);
      setChecking(false);
    };
  }, [value]);

  const resolved = preview?.valid === true;
  const notFound = preview?.valid === false && preview.reason === "not_found";

  return (
    <div className="space-y-1.5">
      <AuthField
        id="referralCode"
        name="referralCode"
        label="Referral code (optional)"
        placeholder="RN XXXX XXXX XXXX XXXX"
        activePlaceholder="Enter your friend's code"
        value={value}
        onChange={(next) => onChange(readReferralParam(next))}
        icon={<Gift className="h-5 w-5" />}
        autoComplete="off"
        maxLength={32}
      />

      {checking ? (
        <p className="px-1 text-[11px] text-muted-foreground">Checking code…</p>
      ) : resolved ? (
        <p className="flex items-start gap-1.5 px-1 text-[11px] font-semibold text-emerald-600">
          <CheckCircle2 className="mt-px h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>
            {preview.inviterName ? `${preview.inviterName} · ` : ""}
            {preview.inviterEmail}
            {mode === "signup" ? " — you both get 500 sparks." : " — 500 sparks each, once."}
          </span>
        </p>
      ) : notFound ? (
        <p className="flex items-start gap-1.5 px-1 text-[11px] text-destructive">
          <AlertCircle className="mt-px h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>No account uses this code. Check it with your friend.</span>
        </p>
      ) : (
        <p className="px-1 text-[11px] text-muted-foreground">
          {mode === "signup"
            ? "You and your friend each get 500 sparks when you sign up with a code."
            : "New here? A valid code gives you and your friend 500 sparks each."}
        </p>
      )}
    </div>
  );
}
