import type { Metadata } from "next";
import { PlansGuidance } from "@/components/platform/plans-guidance";

export const metadata: Metadata = {
  title: "Plans & Access | Ravikisan's Platform",
  description: "Compare platform access levels and section availability.",
};

import { TierCards } from "@/components/plans/tier-cards";
import { SectionMatrix } from "@/components/plans/section-matrix";
import { PlansPageFooter } from "@/components/plans/plans-page-footer";

// The availability matrix lives in components/plans/section-matrix.tsx — a
// client table so it reflects the current plan configuration.

export default function PlansPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-10">
      {/* ── Hero ── */}
      <div className="space-y-2 text-center">
        <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
          Plans &amp; Access
        </h1>
        <p className="mx-auto max-w-2xl text-sm text-muted-foreground">
          Each plan opens a different set of study sections. Prices shown are
          illustrative examples the owner can change — no price or automatic upgrade
          is promised. Choose the plan that fits how you study.
        </p>
        <p className="mx-auto max-w-2xl text-sm leading-relaxed text-foreground">
          Create your account and sign in to open your study home.
          Questions: email{" "}
          <a className="font-semibold text-primary hover:underline" href="mailto:ravikisan1814@gmail.com">
            ravikisan1814@gmail.com
          </a>
          .
        </p>
      </div>

      {/* ── Referral callout ── */}
      <div className="mx-auto max-w-3xl rounded-2xl border border-primary/25 bg-primary/10 px-5 py-3.5 text-center text-sm font-medium text-foreground">
        Refer a friend and get <span className="font-bold text-primary">100 sparks</span> each — available on every signed-in tier and usable directly on Verner AI tools (1 spark per message) and tier study content.
      </div>

      {/* ── Pricing & sparks, explained ── */}
      <div className="mx-auto max-w-3xl rounded-2xl border border-border bg-card p-5 sm:p-6">
        <h2 className="text-base font-bold tracking-tight text-foreground">
          Pricing &amp; sparks, explained
        </h2>
        <ul className="mt-3 grid list-disc gap-2 pl-5 text-xs leading-relaxed text-muted-foreground sm:text-sm">
          <li>The prices on the cards below are examples — the owner sets the final amount, and nothing upgrades automatically.</li>
          <li>Sparks are the platform currency: 1 spark per Verner AI message, and 1 spark unlocks a note or past-question set for a 20-minute window.</li>
          <li>Labs, visuals, and the Diagram Hub never cost sparks — they open with the right plan.</li>
          <li>Every signed-in tier can refer a friend: both of you receive 100 sparks, usable on Verner AI tools and tier study content.</li>
        </ul>
      </div>

      {/* ── Tier cards ── */}
      <TierCards stacked={true} />

      {/* ── Availability matrix ── */}
      <div className="space-y-3">
        <div>
          <h2 className="text-xl font-bold tracking-tight">What each plan opens</h2>
          <p className="text-xs text-muted-foreground">
            A ✓ means the section is included in that plan.
          </p>
        </div>
        <SectionMatrix />
      </div>

      <PlansGuidance />

      <PlansPageFooter />
    </div>
  );
}
