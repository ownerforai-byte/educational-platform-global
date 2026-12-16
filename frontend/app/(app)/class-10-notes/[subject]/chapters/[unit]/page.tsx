import { notFound } from "next/navigation";
import { ChapterDetailView } from "@/features/syllabus/components/chapter-detail-view";
import { getUnit, listUnitParams } from "@/lib/queries";
import { resolveUnitIdFromChapterSlug } from "@/features/syllabus/queries";

const CLASS_SLUG = "class-10-notes";

// Static-by-nature corpus page: rendered from local syllabus/content modules.
// Prerendered for every syllabus unit; unknown slugs are a plain 404.
export const revalidate = 86_400;
export const dynamicParams = true;

export function generateStaticParams() {
  return listUnitParams(CLASS_SLUG);
}

export default async function ChapterPage({
  params,
}: {
  params: Promise<{ subject: string; unit: string }>;
}) {
  const { subject, unit } = await params;
  const unitId = resolveUnitIdFromChapterSlug(CLASS_SLUG, subject, unit) ?? unit;
  const data = getUnit(CLASS_SLUG, subject, unitId);
  if (!data) notFound();

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-10">
      <h1 className="text-3xl font-bold tracking-tight">{data.title}</h1>
      <ChapterDetailView
        classSlug={CLASS_SLUG}
        subjectSlug={subject}
        unitId={unitId}
        basePath={`/${CLASS_SLUG}/${subject}`}
      />
    </div>
  );
}
