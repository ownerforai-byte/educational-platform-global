import { notFound } from "next/navigation";
import { ChapterDetailView } from "@/features/syllabus/components/chapter-detail-view";
import { getUnit, listUnitParams } from "@/lib/queries";
import { resolveUnitIdFromChapterSlug } from "@/features/syllabus/queries";

const CLASS_SLUG = "class-11-notes";

// ISR (PHASE 4.1): static-by-nature corpus page — renders purely from the
// local syllabus/content modules, no per-request cookies, headers or API
// data — so the shell is cached 24 h and revalidated in the background.
// Prerendered for every syllabus unit. dynamicParams stays on so a DB chapter
// slug ("chemical-bonding", "properties-of-matter") can be resolved to its
// syllabus unit at request time instead of 404ing before the page runs; the
// page itself 404s unknowns.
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
