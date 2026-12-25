import type { Metadata } from "next";
import { StudyPlanView } from "@/components/study/study-plan-view";

export const metadata: Metadata = {
  title: "Study Plan",
  description:
    "Adaptive daily study plans, exam readiness, ROI-ranked recommendations, and upcoming exam countdowns.",
};

export default function Page() {
  return <StudyPlanView />;
}
