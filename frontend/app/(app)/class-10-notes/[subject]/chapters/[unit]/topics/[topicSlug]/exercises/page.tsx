import { notFound } from "next/navigation";
import { TopicExercisesView } from "@/features/syllabus/components/topic-exercises-view";
import { getUnitTopic, listTopicParams } from "@/lib/queries";

const CLASS_SLUG = "class-10-notes";

// Static-by-nature corpus page: rendered from local syllabus/content modules.
// Prerendered for every syllabus topic; unknown slugs are a plain 404.
export const revalidate = 86_400;
export const dynamicParams = false;

export function generateStaticParams() {
  return listTopicParams(CLASS_SLUG);
}

export default async function TopicExercisesPage({
  params,
}: {
  params: Promise<{ subject: string; unit: string; topicSlug: string }>;
}) {
  const { subject, unit, topicSlug } = await params;
  if (!getUnitTopic(CLASS_SLUG, subject, unit, topicSlug)) notFound();

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-10">
      <TopicExercisesView
        classSlug={CLASS_SLUG}
        subjectSlug={subject}
        unitId={unit}
        topicSlug={topicSlug}
      />
    </div>
  );
}
