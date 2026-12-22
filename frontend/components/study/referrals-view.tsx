"use client";

import { useEffect, useState } from "react";
import { Check, Copy, Gift, Link2, Loader2, Share2, Sparkles, Users } from "lucide-react";
import { getMyReferrals, type MyReferrals } from "@/lib/api/referrals";
import { publicUrl } from "@/lib/site-url";

/**
 * /referrals — the signed-in account's invite surface.
 *
 * Shows the account's own referral code (derived server-side from its email, so
 * every account has one), a copyable invite link, and the friends already
 * credited. Applying the code at signup or sign-in credits BOTH sides 500
 * sparks, once per account.
 */
export function ReferralsView() {
  const [data, setData] = useState<MyReferrals | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<"code" | "link" | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    let cancelled = false;
    void getMyReferrals()
      .then((res) => {
        if (cancelled) return;
        setData({
          ...res,
          inviteLink: res.inviteLink || publicUrl(`/signup?ref=${encodeURIComponent(res.code)}`),
        });
        setError(null);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : "Could not load your referral code.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [reloadTick]);

  const load = () => {
    setLoading(true);
    setError(null);
    setReloadTick((n) => n + 1);
  };

  const copy = async (value: string, which: "code" | "link") => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(which);
      setTimeout(() => setCopied(null), 2000);
    } catch {
      /* Clipboard blocked — the value stays selectable on screen. */
    }
  };

  const share = async () => {
    if (!data) return;
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: "Join Verner",
          text: `Use my code ${data.code} and we both get ${data.rewardPerReferral} sparks.`,
          url: data.inviteLink,
        });
        return;
      } catch {
        /* Share sheet dismissed — fall through to copying the link. */
      }
    }
    void copy(data.inviteLink, "link");
  };

  return (
    <div className="container max-w-3xl space-y-5 py-8">
      <header className="space-y-1">
        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
          <Gift className="h-6 w-6" /> Referrals
        </h1>
        <p className="text-sm text-muted-foreground">
          Refer a friend and get{" "}
          <span className="font-semibold text-foreground">
            {data ? data.rewardPerReferral : 100} sparks
          </span>{" "}
          each for Verner AI and tier content.
        </p>
      </header>

      {loading ? (
        <div className="flex items-center gap-2 rounded-2xl border border-border/80 bg-card p-6 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading your referral code…
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-destructive/40 bg-destructive/5 p-6">
          <p className="text-sm font-semibold text-destructive">Could not load your referral code</p>
          <p className="mt-1 text-sm text-muted-foreground">{error}</p>
          <button
            type="button"
            onClick={() => void load()}
            className="mt-3 inline-flex min-h-11 items-center rounded-2xl border-2 border-border/80 px-4 py-2 text-sm font-semibold transition hover:border-primary/50"
          >
            Try again
          </button>
        </div>
      ) : data ? (
        <>
          <section className="rounded-2xl border border-border/80 bg-card p-5">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
              Your referral code
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              When someone earns a reward with your code, you will both see each other's email addresses.
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <code className="rounded-xl bg-muted px-3 py-2 font-mono text-lg font-bold tracking-[0.2em] text-foreground">
                {data.codeDisplay || data.code}
              </code>
              <button
                type="button"
                onClick={() => void copy(data.code, "code")}
                className="inline-flex min-h-11 items-center gap-2 rounded-2xl border-2 border-border/80 px-4 py-2 text-sm font-semibold transition hover:border-primary/50"
              >
                {copied === "code" ? (
                  <Check className="h-4 w-4 text-emerald-500" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
                {copied === "code" ? "Copied" : "Copy code"}
              </button>
            </div>

            <p className="mt-4 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
              Your invite link
            </p>
            <p className="mt-1 break-all rounded-xl bg-muted/60 px-3 py-2 font-mono text-xs text-muted-foreground">
              {data.inviteLink}
            </p>

            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => void copy(data.inviteLink, "link")}
                className="inline-flex min-h-11 items-center gap-2 rounded-2xl border-2 border-border/80 bg-card px-4 py-2.5 text-sm font-semibold text-foreground transition hover:border-primary/50"
              >
                {copied === "link" ? (
                  <Check className="h-4 w-4 text-emerald-500" />
                ) : (
                  <Link2 className="h-4 w-4" />
                )}
                {copied === "link" ? "Link copied!" : "Copy invite link"}
              </button>
              <button
                type="button"
                onClick={() => void share()}
                className="inline-flex min-h-11 items-center gap-2 rounded-2xl bg-[#D2223D] px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
              >
                <Share2 className="h-4 w-4" /> Share
              </button>
            </div>
          </section>

          <section className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-border/80 bg-card p-5">
              <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                <Users className="h-3.5 w-3.5" /> Friends joined
              </div>
              <p className="mt-1 text-3xl font-bold tabular-nums">{data.totalReferrals}</p>
            </div>
            <div className="rounded-2xl border border-border/80 bg-card p-5">
              <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                <Sparkles className="h-3.5 w-3.5" /> Sparks earned
              </div>
              <p className="mt-1 text-3xl font-bold tabular-nums">{data.totalEarned}</p>
            </div>
          </section>

          <section className="rounded-2xl border border-border/80 bg-card p-5">
            <h2 className="text-sm font-semibold">Your referrals</h2>
            {data.referrals.length === 0 ? (
              <p className="mt-2 text-sm text-muted-foreground">
                No one has joined with your code yet. Share your link and the first{" "}
                {data.rewardPerReferral} sparks are yours.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-border/70">
                {data.referrals.map((entry) => (
                  <li key={entry.id} className="flex items-center justify-between py-2.5 text-sm">
                    <span className="text-muted-foreground">
                      {new Date(entry.createdAt).toLocaleDateString(undefined, {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </span>
                    <span className="font-semibold text-emerald-600">+{entry.reward} sparks</span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <p className="text-xs text-muted-foreground">
            One reward per account. A code only pays when it belongs to a real, different account —
            your own code does not credit you.
          </p>
        </>
      ) : null}
    </div>
  );
}
