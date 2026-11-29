"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Lock, Sparkles, ArrowRight } from "lucide-react";
import { useSession } from "@/features/auth/hooks/use-session";
import { accessLevelFor, hasLevel } from "@/lib/core/access-level";
import { Card } from "@/components/ui/card";

/**
 * Tier Upgrade Prompt Component
 *
 * Displayed to Member tier users who attempt to access Veer Chat.
 * Shows a friendly upgrade prompt with a CTA button linking to /plans.
 *
 * Shows only for Member tier; Plus, Pro, and Owner see nothing.
 */
export function TierUpgradePrompt() {
  const { user, isLoading } = useSession();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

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
              Upgrade to Access Veer Chat
            </h2>
          </div>

          {/* Description */}
          <div className="mb-8 space-y-3">
            <p className="text-center text-foreground/80 leading-relaxed">
              Veer chat opens at <span className="font-semibold text-primary">Plus</span>
            </p>
            <div className="rounded-lg bg-secondary/50 p-4 border border-secondary/80">
              <p className="text-sm text-foreground/70 leading-relaxed">
                Get access to AI-powered chat, unlimited study tools, and exclusive features with a Plus plan.
              </p>
            </div>
          </div>

          {/* Features List */}
          <div className="mb-8 space-y-2">
            <div className="flex items-center gap-3 text-sm">
              <Sparkles className="h-4 w-4 text-primary flex-shrink-0" />
              <span className="text-foreground/80">25 Veer messages per day</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <Sparkles className="h-4 w-4 text-primary flex-shrink-0" />
              <span className="text-foreground/80">Access to all study materials</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <Sparkles className="h-4 w-4 text-primary flex-shrink-0" />
              <span className="text-foreground/80">Veer AI Studio and tools</span>
            </div>
          </div>

          {/* CTA Button */}
          <Link
            href="/plans"
            className="flex w-full items-center justify-center gap-2.5 rounded-xl bg-primary px-6 py-3 font-semibold text-primary-foreground transition-all hover:opacity-90 hover:shadow-lg active:scale-95"
          >
            Explore Plans
            <ArrowRight className="h-4 w-4" />
          </Link>

          {/* Secondary Info */}
          <p className="mt-6 text-center text-xs text-foreground/60">
            Upgrade now to unlock Veer Chat and more
          </p>
        </div>
      </Card>
    </div>
  );
}
