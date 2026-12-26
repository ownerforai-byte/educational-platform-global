import Link from "next/link";
import { getNebSubjectPlan, NEB_CLASS_11_SUBJECTS } from "@/lib/core/neb-class-11";
import { SYLLABUS, getUnitTopicEntries } from "@/lib/core/syllabus";
import { NebClass11TopicIndex, type NebSubjectIndexData } from "@/components/content/neb-class-11-topic-index";
import { BookOpen, ChevronRight, GraduationCap, Lightbulb } from "lucide-react";

export const metadata = {
  title: "Class 11 Topic Hub — NEB Priority Notes | 6 Subjects",
  description:
    "Every topic of every unit of NEB Class 11 Physics, Chemistry, Mathematics, Biology, English and Nepali in NEB priority order, with exam-pattern notes, legend & key facts and PYQ-style practice.",
};

export const dynamic = "force-static";

export default async function Class11TopicsPage() {
  const c11 = SYLLABUS.find((c) => c.slug === "class-11-notes");
  const subjects: NebSubjectIndexData[] = [];

  for (const slug of NEB_CLASS_11_SUBJECTS) {
    const plan = await getNebSubjectPlan(slug);
    const subj = c11?.subjects.find((s) => s.slug === slug);
    if (!plan || !subj) continue;
    const scoreBySlug = new Map(plan.priorityOrder.map((e) => [`${e.unitId}/${e.topicSlug}`, e]));
    subjects.push({
      slug,
      name: subj.name,
      paperPattern: plan.paperPattern,
      cognitiveDistribution: plan.cognitiveDistribution,
      totalUnits: plan.totalUnits,
      totalTopics: plan.totalTopics,
      priorityByTier: plan.priorityByTier,
      priorityOrder: plan.priorityOrder,
      syllabusOrder: subj.units.flatMap((unit, unitIndex) =>
        getUnitTopicEntries(unit).map((entry, topicIndex) => ({
          unitIndex,
          unitId: unit.id,
          unitTitle: unit.title,
          topicIndex,
          topicSlug: entry.slug,
          topicTitle: entry.title,
          priorityScore: scoreBySlug.get(`${unit.id}/${entry.slug}`)?.priorityScore ?? 50,
          askingPattern: scoreBySlug.get(`${unit.id}/${entry.slug}`)?.questionNumbers ?? "",
        })),
      ),
    });
  }

  const totalTopics = subjects.reduce((n, s) => n + s.totalTopics, 0);
  const totalUnits = subjects.reduce((n, s) => n + s.totalUnits, 0);

  return (
    <div className="mx-auto max-w-6xl space-y-8 py-8 md:py-12 px-4">
      <nav className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <Link href="/class-11" className="hover:text-foreground">Class 11</Link>
        <ChevronRight className="h-3 w-3" />
        <span className="font-medium text-foreground">Topic Hub</span>
      </nav>

      <header className="rounded-3xl border border-border/70 bg-gradient-to-br from-primary/10 via-card to-card p-7 shadow-sm">
        <div className="inline-flex items-center gap-2 rounded-full bg-primary/15 px-3 py-1 text-xs font-bold text-primary">
          <GraduationCap className="h-4 w-4" /> NEB Grade 11 · CDC Specification Grid 2077
        </div>
        <h1 className="mt-3 text-3xl md:text-4xl font-extrabold tracking-tight">
          Class 11 Topic Hub
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground">
          Every topic of every unit across all six subjects in one NEB-formatted library. Topics open in
          <strong className="text-foreground"> NEB priority order for the selected subject</strong>, with
          concept notes, legend &amp; key facts, exam shortcuts, time-saving notes, PYQ-style practice and a
          1-mark answer blueprint. Switch to official syllabus order anytime.
        </p>
        <div className="mt-4 flex flex-wrap gap-4 text-xs font-semibold text-muted-foreground">
          <span className="inline-flex items-center gap-1.5"><BookOpen className="h-4 w-4 text-primary" /> {subjects.length} subjects · {totalUnits} units</span>
          <span className="inline-flex items-center gap-1.5"><Lightbulb className="h-4 w-4 text-amber-500" /> {totalTopics} canonical topic notes</span>
        </div>
      </header>

      <NebClass11TopicIndex subjects={subjects} />
    </div>
  );
}
