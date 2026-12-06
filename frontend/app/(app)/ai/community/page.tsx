import type { Metadata } from "next";
import { CommunityBoard } from "@/features/community/community-board";

export const metadata: Metadata = {
  title: "Community",
  description:
    "Share your questions publicly, read answers, and see what workers and other learners publicly asked. Guests can read; verified members can publish.",
};

export default function CommunityPage() {
  return <CommunityBoard view="feed" />;
}
