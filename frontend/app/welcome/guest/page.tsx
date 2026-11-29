import type { Metadata } from "next";
import { UniversalWelcome } from "@/components/home/tier-welcome-interfaces";
import { TierWelcomeGate } from "@/components/home/tier-home-gate";

export const metadata: Metadata = {
  title: "Welcome | NEB Study Platform",
  description: "Explore public study features, plans, community, and the free Veer guide.",
};

export default function GuestWelcomePage() {
  return (
    <TierWelcomeGate tier="guest">
      <UniversalWelcome />
    </TierWelcomeGate>
  );
}
