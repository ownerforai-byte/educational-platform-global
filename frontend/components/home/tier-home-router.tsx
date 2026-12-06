"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { HomePublic } from "@/components/home/home-public";
import { useSession } from "@/features/auth/hooks/use-session";
import { accessLevelFor, TIER_HOME_PATHS } from "@/lib/core/access-level";
import { readTierCookie } from "@/lib/auth/tier-cookie";

function TierSplash() {
  return (
    <div role="status" aria-label="Opening your study home" className="flex min-h-[60vh] items-center justify-center">
      <div className="h-9 w-9 animate-spin rounded-full border-2 border-primary border-t-transparent" />
    </div>
  );
}

export function TierHomeRouter({ redirectGuest = false }: { redirectGuest?: boolean }) {
  const router = useRouter();
  const { user, isLoading } = useSession();
  const tier = accessLevelFor(user);

  useEffect(() => {
    if (isLoading) {
      // The rn-tier cookie (set beside the session cookie on every sign-in)
      // tells us the likely destination before the profile fetch resolves, so
      // the tier home is prefetched and opens without a second round-trip.
      // Never used for the redirect itself: a stale cookie must not bounce a
      // signed-out visitor into a gated page.
      const hinted = readTierCookie();
      if (hinted !== "guest") router.prefetch(TIER_HOME_PATHS[hinted]);
      return;
    }
    if (tier === "guest") {
      if (redirectGuest) router.replace("/");
      return;
    }
    router.replace(TIER_HOME_PATHS[tier]);
  }, [isLoading, redirectGuest, router, tier]);

  if (tier !== "guest" || redirectGuest) return <TierSplash />;
  return <HomePublic />;
}
