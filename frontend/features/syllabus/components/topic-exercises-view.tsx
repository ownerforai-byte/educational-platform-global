import Link from "next/link";
import { ChevronRight, NotebookPen } from "lucide-react";
import { EmptyState } from "@/components/content/empty-state";
import { getUnitTopic } from "@/lib/queries";
import { loadTopicLanguageStudy } from "@/lib/content/language-study-loader";
import { exerciseTypeLabel, getExerciseTypes } from "@/features/syllabus/exercise-types";

/**
 * Exercise scaffold for a single syllabus topic — e.g. the अभ्यास set at the
 * end of each Nepali lesson. The page exists for every unit/topic right away
 * (the Nepali tree is complete from day one); the exercise sets and worked
 * solutions are added here later.
 */
export async function TopicExercisesView({
  classSlug,
  subjectSlug,
  unitId,
  topicSlug,
}: {
  classSlug: string;
  subjectSlug: string;
  unitId: string;
  topicSlug: string;
}) {
  const data = getUnitTopic(classSlug, subjectSlug, unitId, topicSlug);
  const basePath = `/${classSlug}/${subjectSlug}`;

  if (!data) {
    return (
      <EmptyState
        title="Topic not found"
        description="This topic is not listed in the official syllabus for this unit."
      />
    );
  }

  const { unit, topic } = data;
  const nepali = subjectSlug === "nepali";
  const topicHref = `${basePath}/chapters/${unit.id}/topics/${topic.slug}`;
  const exercisesHref = `${topicHref}/exercises`;
  const exerciseTypes = getExerciseTypes(subjectSlug);
  const study = await loadTopicLanguageStudy(classSlug, subjectSlug, unit.id, topic.slug);
  const availableSets = exerciseTypes.filter((type) => study?.exercises[type.id]);
  const questionCount = availableSets.reduce(
    (total, type) => total + (study?.exercises[type.id]?.questions.length ?? 0),
    0,
  );

  return (
    <div className="space-y-8">
      {/* Breadcrumbs & title */}
      <div className="space-y-2">
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Link href={basePath} className="hover:text-foreground">
            {nepali ? "विषय" : "Subject"}
          </Link>
          <ChevronRight className="h-3 w-3" />
          <Link
            href={`${basePath}/chapters/${unit.id}`}
            className="hover:text-foreground"
          >
            {unit.title}
          </Link>
          <ChevronRight className="h-3 w-3" />
          <Link href={topicHref} className="hover:text-foreground">
            {topic.title}
          </Link>
          <ChevronRight className="h-3 w-3" />
          <span className="font-semibold text-foreground">
            {nepali ? "अभ्यास" : "Exercises"}
          </span>
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight text-foreground">
          {nepali ? `अभ्यास — ${topic.title}` : `Exercises — ${topic.title}`}
        </h1>
        {subjectSlug === "nepali" && (
          <p className="text-lg font-semibold text-muted-foreground">अभ्यास</p>
        )}
      </div>

      {/* All exercise types of this topic — each type has its own page. */}
      {exerciseTypes.length > 0 && (
        <section className="space-y-4">
          <div>
            <h2 className="text-xl font-extrabold tracking-tight text-foreground">
              {nepali ? "अभ्यासका भागहरू" : "Exercise types"}
            </h2>
            <p className="text-sm text-muted-foreground">
              {questionCount > 0
                ? nepali
                  ? `उत्तर र व्याख्यासहित ${questionCount} प्रश्न। सुरु गर्न एउटा सेट छान्नुहोस्।`
                  : `${questionCount} questions with worked answers. Choose a set to begin.`
                : nepali
                  ? "हरेक अभ्यास प्रकारको आफ्नै पृष्ठ छ। तलबाट एउटा छान्नुहोस्।"
                  : "Every exercise type has its own page. Choose one below."}
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {exerciseTypes.map((type) => (
              <Link
                key={type.id}
                href={`${exercisesHref}/${type.id}`}
                className="group rounded-2xl border border-border/60 bg-card/40 p-4 transition-colors hover:border-primary/50 hover:bg-primary/5"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="font-bold text-foreground group-hover:text-primary">
                    {nepali ? exerciseTypeLabel(type) : type.title}
                  </h3>
                  {!nepali && type.devanagari && (
                    <span className="text-sm font-semibold text-primary">
                      {exerciseTypeLabel(type)}
                    </span>
                  )}
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                  {type.description}
                </p>
                <p className="mt-3 text-xs font-bold text-foreground">
                  {study?.exercises[type.id]
                    ? nepali
                      ? `${study.exercises[type.id].questions.length} प्रश्न`
                      : `${study.exercises[type.id].questions.length} questions`
                    : nepali
                      ? "अभ्यास तयार हुँदैछ"
                      : "Preparing exercises"}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {availableSets.length === 0 && (
        <EmptyState
          icon={<NotebookPen className="h-6 w-6" />}
          title={subjectSlug === "nepali" ? "अभ्यास सामग्री तयार हुँदैछ" : "Exercises are being prepared"}
          description={
            nepali
              ? exerciseTypes.length > 0
                ? "अभ्यास सेट र व्याख्यासहित उत्तर तयार हुँदैछन्। माथिका हरेक अभ्यास प्रकारको पृष्ठ तयार छ।"
                : "यस विषयका अभ्यास सेट र व्याख्यासहित उत्तर तयार हुँदैछन्।"
              : exerciseTypes.length > 0
                ? "The practice sets and worked solutions are being prepared. Each exercise type above has its own page ready."
                : "The practice sets and worked solutions for this topic are being prepared."
          }
          action={{
            label: nepali ? "पाठमा फर्कनुहोस्" : "Back to Topic Notes",
            href: topicHref,
          }}
        >
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              href={`${basePath}/chapters/${unit.id}`}
              className="text-xs font-semibold text-muted-foreground hover:text-foreground hover:underline"
            >
              ← {nepali ? `यस एकाइका सबै विषय: ${unit.title}` : `All topics in ${unit.title}`}
            </Link>
            <span className="text-muted-foreground/40">&bull;</span>
            <Link
              href={`/legend/${classSlug}/${subjectSlug}/${unit.id}/${topic.slug}`}
              className="text-xs font-semibold text-primary hover:underline"
            >
              {nepali ? "अवधारणा, उत्पत्ति र तथ्य" : "Concepts, Legends & Facts"}
            </Link>
            <span className="text-muted-foreground/40">&bull;</span>
            <Link
              href="/pyqs"
              className="text-xs font-semibold text-primary hover:underline"
            >
              {nepali ? "PYQ बैंकमा अभ्यास →" : "Practice drills in the PYQ Bank →"}
            </Link>
          </div>
        </EmptyState>
      )}
    </div>
  );
}
