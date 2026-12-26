import type { Metadata } from "next";
import { CommunityModelSetsView } from "@/features/community/community-model-sets-view";

export const metadata: Metadata = {
  title: "CEE & NEB Model Sets · Community",
  description:
    "Browse continuously generated Class 11 & 12 CEE entrance MCQs and NEB solved model sets with step-by-step explanations.",
};

export default function CommunityModelSetsPage() {
  return <CommunityModelSetsView />;
}
