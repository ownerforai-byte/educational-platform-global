import type { Metadata } from "next";
import { Atom, BookOpenCheck, Dna, FlaskConical, HeartPulse, Stethoscope, Timer } from "lucide-react";
import { EntranceLandingPage } from "@/components/entrance/entrance-landing";

export const metadata: Metadata = {
  title: "CEE Medical Entrance Preparation",
  description:
    "Free CEE medical entrance preparation for Nepal: Biology, Chemistry and Physics study hubs, model questions, quizzes and analytics on the NEB Class 11-12 base.",
};

export default function CeeLandingPage() {
  return (
    <EntranceLandingPage
      exam="CEE"
      title="CEE Medical Entrance, prepared from first principles."
      eyebrow="Medical entrance · Public guide"
      intro="From cell biology to dose of confidence: build the science base, then sharpen it under time."
      description="The Common Entrance Examination for health science seats rewards breadth kept in order. This page maps the free study hubs, model questions and practice tools built on the NEB Class 11 and 12 science syllabus."
      accent={{
        chip: "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
        bar: "from-emerald-500 via-teal-500 to-sky-500",
        icon: "bg-emerald-500/5",
      }}
      tracks={[
        {
          title: "Biology Study Hub",
          description: "Syllabus, chapters, theory, mind maps and streamed resources for Biology.",
          icon: Dna,
          href: "/exams/cee/biology",
          meta: "Study hub",
        },
        {
          title: "Chemistry Study Hub",
          description: "Syllabus, chapters, theory, mind maps and streamed resources for Chemistry.",
          icon: FlaskConical,
          href: "/exams/cee/chemistry",
          meta: "Study hub",
        },
        {
          title: "Physics Study Hub",
          description: "Syllabus, chapters, theory, mind maps and streamed resources for Physics.",
          icon: Atom,
          href: "/exams/cee/physics",
          meta: "Study hub",
        },
        {
          title: "Model Questions",
          description: "Entrance-style MCQs in syllabus order for Biology, Chemistry and Physics.",
          icon: BookOpenCheck,
          href: "/exams/cee/biology/model-questions",
          meta: "MCQ bank",
        },
        {
          title: "Adaptive Veer Quiz",
          description: "Generated questions that adapt to the topics you miss.",
          icon: HeartPulse,
          href: "/ai-quiz",
          meta: "Adaptive",
        },
        {
          title: "Full CEE Track",
          description: "The complete preparation map with every live CEE resource in one view.",
          icon: Stethoscope,
          href: "/exams/cee",
          meta: "All resources",
        },
        {
          title: "Timed Mock Exams",
          description: "Check speed as well as accuracy once single-subject recall is steady.",
          icon: Timer,
          href: "/mock-exams",
          meta: "Timed",
        },
      ]}
      steps={[
        { title: "Build the science base", body: "Read Physics, Chemistry and Biology in syllabus order before mixed sets." },
        { title: "Drill recall", body: "Short quizzes on definitions, formulae and high-yield facts, without notes." },
        { title: "Test under time", body: "Move to mixed practice and mock papers when accuracy is steady." },
        { title: "Track weak units", body: "Use analytics to revisit the topics that cost the most marks." },
      ]}
      examPath="/exams/cee"
      syllabusPath="/class-12-notes"
    />
  );
}
