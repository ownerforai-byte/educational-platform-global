import type { Metadata } from "next";
import { Atom, Calculator, DraftingCompass, Gauge, Sigma, SquareFunction, Timer } from "lucide-react";
import { EntranceLandingPage } from "@/components/entrance/entrance-landing";

export const metadata: Metadata = {
  title: "IOE Engineering Entrance Preparation",
  description:
    "Free IOE engineering entrance preparation for Nepal: Mathematics, Physics and English study hubs, model questions, formulae and timed practice on the NEB Class 11-12 base.",
};

export default function IoeLandingPage() {
  return (
    <EntranceLandingPage
      exam="IOE"
      title="IOE Engineering Entrance, built like a blueprint."
      eyebrow="Engineering entrance · Public guide"
      intro="Precision is a habit: master the mathematics, connect the physics, then practise against the clock."
      description="The Institute of Engineering entrance rewards clean fundamentals under pressure. This page maps the free study hubs, model questions, formula sheets and timed practice built on the NEB Class 11 and 12 curriculum."
      accent={{
        chip: "border-orange-500/30 bg-orange-500/10 text-orange-700 dark:text-orange-400",
        bar: "from-orange-500 via-amber-500 to-rose-500",
        icon: "bg-orange-500/5",
      }}
      tracks={[
        {
          title: "Mathematics Study Hub",
          description: "Syllabus, chapters, theory, mind maps and streamed resources for Mathematics.",
          icon: Sigma,
          href: "/exams/ioe/mathematics",
          meta: "Study hub",
        },
        {
          title: "Physics Study Hub",
          description: "Syllabus, chapters, theory, mind maps and streamed resources for Physics.",
          icon: Atom,
          href: "/exams/ioe/physics",
          meta: "Study hub",
        },
        {
          title: "English Study Hub",
          description: "Comprehension, grammar and vocabulary with theory and resources.",
          icon: SquareFunction,
          href: "/exams/ioe/english",
          meta: "Study hub",
        },
        {
          title: "Model Questions",
          description: "Entrance-style MCQs in syllabus order with solving tricks for each subject.",
          icon: Calculator,
          href: "/exams/ioe/mathematics/model-questions",
          meta: "MCQ bank",
        },
        {
          title: "Formula Sheets",
          description: "Unit-wise formulae for quick recall before a practice set.",
          icon: DraftingCompass,
          href: "/formulas",
          meta: "Reference",
        },
        {
          title: "Full IOE Track",
          description: "The complete preparation map with every live IOE resource in one view.",
          icon: Gauge,
          href: "/exams/ioe",
          meta: "All resources",
        },
        {
          title: "Timed Mock Exams",
          description: "Mixed-topic papers that build speed without losing accuracy.",
          icon: Timer,
          href: "/mock-exams",
          meta: "Timed",
        },
      ]}
      steps={[
        { title: "Secure the maths base", body: "Work through Class 11 and 12 mathematics units before timed numerical sets." },
        { title: "Connect physics formulae", body: "Use formula sheets alongside the chapters, not instead of them." },
        { title: "Practise mixed problems", body: "Alternate topics in one sitting so recall works under exam conditions." },
        { title: "Review the misses", body: "Log slow or wrong questions, then revisit those units in the planner." },
      ]}
      examPath="/exams/ioe"
      syllabusPath="/class-12-notes"
    />
  );
}
