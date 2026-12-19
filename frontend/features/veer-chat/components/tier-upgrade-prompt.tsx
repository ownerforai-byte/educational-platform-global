"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { Lock, ArrowRight } from "lucide-react";
import { useSession } from "@/features/auth/hooks/use-session";
import { accessLevelFor, hasLevel } from "@/lib/core/access-level";
import { Card } from "@/components/ui/card";

const EMPTY_SUB = () => () => {};

/**
 * Tier Upgrade Prompt Component
 *
 * Displayed to Member tier users who attempt to access Veer Chat.
 * Points them at the free public Community guide instead of pricing:
 * members never see plan/pricing surfaces (owner request 2026-12-09).
 *
 * Shows only for Member tier; Plus, Pro, and Owner see nothing.
 */
export function TierUpgradePrompt() {
  const { user, isLoading } = useSession();
  const mounted = useSyncExternalStore(EMPTY_SUB, () => true, () => false);

  // Hydration safety
  if (!mounted || isLoading) {
    return null;
  }

  // Only show for Member tier
  if (!user || hasLevel(user, "plus")) {
    return null;
  }

  const level = accessLevelFor(user);
  if (level !== "member") {
    return null;
  }

  return (
    <div className="flex items-center justify-center min-h-screen p-4">
      <Card className="w-full max-w-md border-2 border-primary/20 bg-gradient-to-br from-primary/5 via-background to-primary/5 shadow-lg">
        <div className="p-6 sm:p-8">
          {/* Icon and Header */}
          <div className="flex flex-col items-center gap-4 mb-6">
            <div className="rounded-full bg-primary/10 p-4">
              <Lock className="h-8 w-8 text-primary" />
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-center text-foreground">
              Veer Chat opens on a higher plan
            </h2>
          </div>

          {/* Description */}
          <div className="mb-8 space-y-3">
            <p className="text-center text-foreground/80 leading-relaxed">
              Private Veer chat is not part of the Member plan.
            </p>
            <div className="rounded-lg bg-secondary/50 p-4 border border-secondary/80">
              <p className="text-sm text-foreground/70 leading-relaxed">
                You can still ask questions on the Community board and read Veer&apos;s public answers there.
              </p>
            </div>
          </div>

          {/* CTA Button */}
          <Link
            href="/ai/community"
            className="flex w-full items-center justify-center gap-2.5 rounded-xl bg-primary px-6 py-3 font-semibold text-primary-foreground transition-all hover:opacity-90 hover:shadow-lg active:scale-95"
          >
            Go to Community
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </Card>
    </div>
  );
}


