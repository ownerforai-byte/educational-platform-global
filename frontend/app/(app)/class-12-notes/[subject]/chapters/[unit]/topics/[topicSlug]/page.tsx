import { notFound } from "next/navigation";
import { TopicDetailView } from "@/features/syllabus/components/topic-detail-view";
import { getUnitTopic, listTopicParams } from "@/lib/queries";
import { resolveUnitIdFromChapterSlug } from "@/features/syllabus/queries";



const CLASS_SLUG = "class-12-notes";

// ISR (PHASE 4.1): static-by-nature corpus page — renders purely from the
// local syllabus/content modules, no per-request cookies, headers or API
// data — so the shell is cached 24 h and revalidated in the background.
// Prerendered for every syllabus topic; unknown slugs are a plain 404.
export const revalidate = 86_400;
export const dynamicParams = true;

export function generateStaticParams() {
  return listTopicParams(CLASS_SLUG);
}


export default async function TopicPage({
  params,
}: {
  params: Promise<{ subject: string; unit: string; topicSlug: string }>;
}) {
  const { subject, unit, topicSlug } = await params;
  // The unit segment may be a DB chapter slug; resolve it to the syllabus unit id first.
  const unitId = resolveUnitIdFromChapterSlug(CLASS_SLUG, subject, unit) ?? unit;
  if (!getUnitTopic(CLASS_SLUG, subject, unitId, topicSlug)) notFound();

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 px-1 py-6 sm:py-8 md:py-10">
      <TopicDetailView
        classSlug={CLASS_SLUG}
        subjectSlug={subject}
        unitId={unit}
        topicSlug={topicSlug}
      />
    </div>
  );
}


