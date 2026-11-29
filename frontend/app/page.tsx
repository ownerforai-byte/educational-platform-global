import type { Metadata } from "next";
import { TierHomeRouter } from "@/components/home/tier-home-router";

export const metadata: Metadata = {
  title: "Ravikisan's Platform | NEB Class 11 & 12",
  description:
    "Curriculum-aligned study resources for NEB Class 11 and 12 students in Nepal. Create an account to access the study library.",
};

/** Visitors see the public landing; signed-in viewers open their tier home. */
export default function RootPage() {
  return <TierHomeRouter />;
}
