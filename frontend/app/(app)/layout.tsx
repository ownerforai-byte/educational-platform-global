import { AppShell } from "@/components/layout/app-shell";
import { Suspense } from "react";
import { RequireAccount } from "@/features/auth/components/require-account";
import { RouteErrorBoundary } from "@/components/perf/route-error-boundary";
import { GlobalErrorBanner } from "@/components/common/global-error-banner";
import { TopicNotesPrefetcher } from "@/components/perf/topic-notes-prefetcher";
import { ReferralWelcome } from "@/features/credits/referral-welcome";
import { SparkGate } from "@/features/credits/spark-gate";
import { PreferenceEffects } from "@/components/study/preference-effects";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center bg-background"><div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" /></div>}>
      <PreferenceEffects />
      <GlobalErrorBanner />
      <AppShell>
        <RequireAccount>
          <ReferralWelcome />
          <SparkGate>
            <RouteErrorBoundary>
              <TopicNotesPrefetcher />
              {children}
            </RouteErrorBoundary>
          </SparkGate>
        </RequireAccount>
      </AppShell>
    </Suspense>
  );
}