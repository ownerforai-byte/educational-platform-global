"use client";

import { useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, Gift } from "lucide-react";
import { AuthField } from "./auth-field";
import { previewReferral, readReferralParam, type ReferralPreview } from "@/lib/api/referrals";

/**
 * Optional referral code field for the sign-up page.
 *
 * As the visitor types, the code is checked against the server so a typo is
 * caught before the account is created. The check answers validity only — the
 * server never reveals whose code it is, and a code is a hash of an address so
 * it never exposes one either.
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
  const code = readReferralParam(value);
  const [preview, setPreview] = useState<{ code: string; result: ReferralPreview } | null>(null);
  const [checkingCode, setCheckingCode] = useState<string | null>(null);

  useEffect(() => {
    if (code.length < 6) return;

    let cancelled = false;
    // Debounced: a code is typed or pasted, not streamed, so one lookup after
    // the keystrokes settle is enough.
    const timer = setTimeout(() => {
      setCheckingCode(code);
      previewReferral(code)
        .then((result) => {
          if (!cancelled) setPreview({ code, result });
        })
        .catch(() => {
          if (!cancelled) setPreview(null);
        })
        .finally(() => {
          if (!cancelled) setCheckingCode((cur) => (cur === code ? null : cur));
        });
    }, 400);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [code]);

  const activePreview = code.length >= 6 && preview?.code === code ? preview.result : null;
  const checking = code.length >= 6 && checkingCode === code;
  const resolved = activePreview?.valid === true;
  const notFound = activePreview?.valid === false && activePreview.reason === "not_found";
  const sameDevice = activePreview?.valid === false && activePreview.reason === "same_device";

  return (
    <div className="space-y-1.5">
      <AuthField
        id="referralCode"
        name="referralCode"
        label="Referral code (optional)"
        placeholder="RN XXXX XXXX XXXX XXXX"
        activePlaceholder="Paste a code or invite link"
        value={value}
        onChange={(next) => onChange(readReferralParam(next))}
        icon={<Gift className="h-5 w-5" />}
        autoComplete="off"
        maxLength={2048}
      />

      <p className="px-1 text-xs text-muted-foreground">
        If you earn the reward, you and your inviter will see each other's email addresses.
      </p>
      {checking ? (
        <p className="px-1 text-[11px] text-muted-foreground">Checking code…</p>
      ) : resolved ? (
        <p className="flex items-start gap-1.5 px-1 text-[11px] font-semibold text-emerald-600">
          <CheckCircle2 className="mt-px h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>
            Valid referral code
            {mode === "signup" ? " — you both get 100 sparks." : " — 100 sparks each, once."}
          </span>
        </p>
      ) : sameDevice ? (
        <p className="flex items-start gap-1.5 px-1 text-[11px] text-destructive">
          <AlertCircle className="mt-px h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>This referral code was created on this device. Use it on another device to earn the reward.</span>
        </p>
      ) : notFound ? (
        <p className="flex items-start gap-1.5 px-1 text-[11px] text-destructive">
          <AlertCircle className="mt-px h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>No account uses this code. Check it with your friend.</span>
        </p>
      ) : (
        <p className="px-1 text-[11px] text-muted-foreground">
          {mode === "signup"
            ? "You and your friend each get 100 sparks when you sign up with a code."
            : "New here? A valid code gives you and your friend 100 sparks each."}
        </p>
      )}
    </div>
  );
}
