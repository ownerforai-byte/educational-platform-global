"use client";

/**
 * Floating revision notice shown every time the app opens: study material is
 * for REVISION and a teacher should be consulted first.
 *
 * State lives in React state (not storage), so a fresh page load / app open
 * shows it again. Auto-appears shortly after mount, dismissible, and offers
 * the full disclaimer page.
 */
import { useEffect, useState } from "react";
import Link from "next/link";
import { Info, X } from "lucide-react";
import { useSession } from "@/features/auth/hooks/use-session";
import { hasLevel } from "@/lib/core/access-level";

const AUTO_SHOW_MS = 900;

export function RevisionNoticePopup() {
  const { user, isLoading } = useSession();
  const [visible, setVisible] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  // Member and above only (Member, Plus, Pro, Owner) - guests never see it.
  const allowed = !isLoading && hasLevel(user, "member");
  useEffect(() => {
    if (!allowed) return;
    const id = window.setTimeout(() => setVisible(true), AUTO_SHOW_MS);
    return () => window.clearTimeout(id);
  }, [allowed]);

  if (!allowed || !visible || dismissed) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-x-0 bottom-[calc(5rem+env(safe-area-inset-bottom,0px))] z-[70] mx-auto max-w-md px-4 motion-safe:animate-[auth-rise_0.35s_ease-out] lg:bottom-6"
    >
      <div className="rounded-2xl border border-primary/35 bg-card p-3.5 shadow-xl">
        <div className="flex items-start gap-2.5">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold text-foreground">A note before you study</p>
            <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
              This is for revision — consult your teacher first.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setDismissed(true)}
            aria-label="Dismiss notice"
            className="rounded-full p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <X className="h-3.5 w-3.5" aria-hidden />
          </button>
        </div>
        <div className="mt-2 flex items-center justify-end gap-1">
          <Link
            href="/official-sources"
            onClick={() => setDismissed(true)}
            className="rounded-lg px-3 py-1.5 text-xs font-semibold text-primary hover:bg-primary/10"
          >
            Full disclaimer
          </Link>
          <button
            type="button"
            onClick={() => setDismissed(true)}
            className="rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground hover:opacity-90"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
}
