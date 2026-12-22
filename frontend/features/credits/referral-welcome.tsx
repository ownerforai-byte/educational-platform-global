"use client";

import { useEffect, useRef, useState } from "react";
import { Sparkles, UsersRound } from "lucide-react";
import { useSession } from "@/features/auth/hooks/use-session";
import { getReferralRewards, type ReferralReward } from "@/lib/api/referrals";

export function ReferralWelcome() {
  const { user, isLoading } = useSession();
  return user && !isLoading
    ? <AccountWelcome key={user.id} accountId={user.id} email={user.email} />
    : null;
}

function AccountWelcome({ accountId, email }: { accountId: string; email: string }) {
  const [queue, setQueue] = useState<ReferralReward[]>([]);
  const dismissed = useRef(new Set<string>());
  const prefix = `referral-seen:${accountId}:`;

  useEffect(() => {
    const controller = new AbortController();
    let loading = false;
    async function check() {
      if (document.hidden || loading) return;
      loading = true;
      try {
        const { rewards } = await getReferralRewards(controller.signal);
        if (controller.signal.aborted) return;
        setQueue(rewards.filter((item) => {
          const own = item.role === "sender" ? item.senderEmail : item.receiverEmail;
          if (own.toLowerCase() !== email.toLowerCase() || dismissed.current.has(item.id)) return false;
          try { return !localStorage.getItem(prefix + item.id); }
          catch { return true; }
        }));
      } catch {
        // Leave startup uninterrupted and retry on resume.
      } finally {
        loading = false;
      }
    }
    void check();
    document.addEventListener("visibilitychange", check);
    window.addEventListener("online", check);
    return () => {
      controller.abort();
      document.removeEventListener("visibilitychange", check);
      window.removeEventListener("online", check);
    };
  }, [prefix, email]);

  const current = queue[0];
  if (!current) return null;
  function dismiss() {
    dismissed.current.add(current.id);
    try { localStorage.setItem(prefix + current.id, "1"); }
    catch { /* Private browsing may only allow in-memory dismissal. */ }
    setQueue((items) => items.filter((item) => item.id !== current.id));
  }
  return <RewardDialog key={current.id} item={current} dismiss={dismiss} more={queue.length > 1} />;
}

function RewardDialog({ item, dismiss, more }: { item: ReferralReward; dismiss: () => void; more: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const progress = useRef<HTMLDivElement>(null);
  const sender = item.role === "sender";

  useEffect(() => {
    const node = dialog.current!;
    node.showModal();
    if (!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      progress.current?.animate?.([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }],
        { duration: 900, easing: "ease-out" });
    }
    return () => node.close();
  }, []);

  return (
    <dialog ref={dialog} aria-labelledby="referral-title" aria-describedby="referral-claim"
      onCancel={dismiss}
      className="m-auto w-[min(24rem,92vw)] rounded-3xl border border-border bg-card p-6 text-center text-card-foreground shadow-2xl backdrop:bg-black/60 backdrop:backdrop-blur-sm">
      <div aria-hidden="true" className="mx-auto mb-4 flex w-fit items-center -space-x-2">
        <span className="rounded-full bg-primary/10 p-3 text-primary"><UsersRound /></span>
        <span className="rounded-full bg-amber-300 p-3 text-amber-950 ring-4 ring-card"><Sparkles /></span>
      </div>
      <h2 id="referral-title" className="text-2xl font-bold tracking-tight">{sender ? "Welcome back!" : "Welcome aboard!"}</h2>
      <p id="referral-claim" className="mt-3 text-sm leading-relaxed text-muted-foreground [overflow-wrap:anywhere]">
        {!sender && "You claimed an invite from "}
        <strong className="text-foreground">{sender ? item.receiverEmail : item.senderEmail}</strong>
        {sender ? " claimed your invite." : "."}
      </p>
      <p className="mt-2 text-sm text-muted-foreground [overflow-wrap:anywhere]">
        Your account <strong>{sender ? item.senderEmail : item.receiverEmail}</strong>
      </p>
      <div className="my-6">
        <p className="text-3xl font-extrabold tracking-tight">+{item.reward} Sparks each</p>
        <div aria-hidden="true" className="my-3 overflow-hidden rounded-full bg-muted">
          <div ref={progress} className="h-2 origin-left bg-amber-400" />
        </div>
        <p className="text-sm text-muted-foreground">Referral complete. Both wallets credited.</p>
      </div>
      <button type="button" onClick={dismiss}
        className="min-h-12 w-full rounded-2xl bg-primary px-4 font-semibold text-primary-foreground transition hover:opacity-90">
        {more ? "Next reward" : "Continue"}
      </button>
    </dialog>
  );
}
