import { notFound } from "next/navigation";
import { ChapterDetailView } from "@/features/syllabus/components/chapter-detail-view";
import { getSubjectNav, getUnit, listUnitParams } from "@/lib/queries";
import { resolveUnitIdFromChapterSlug } from "@/features/syllabus/queries";

// ISR (PHASE 4.1): static-by-nature corpus page — renders purely from the
// local syllabus/content modules, no per-request cookies, headers or API
// data — so the shell is cached 24 h and revalidated in the background.
// Prerendered for every syllabus unit. dynamicParams stays on so a DB chapter
// slug ("chemical-bonding") can be resolved to its syllabus unit at request
// time instead of 404ing before the page runs; the page itself 404s unknowns.
export const revalidate = 86_400;
export const dynamicParams = true;

export function generateStaticParams() {
  return listUnitParams("class-12-notes");
}




export default async function ChapterPage({
  params,
}: {
  params: Promise<{ subject: string; unit: string }>;
}) {
  const { subject, unit } = await params;
  const data = getUnit("class-12-notes", subject, resolveUnitIdFromChapterSlug("class-12-notes", subject, unit) ?? unit);
  if (!data) notFound();

  return (
    <div className="mx-auto max-w-5xl space-y-6 py-10">
      <h1 className="text-3xl font-bold tracking-tight">{data.title}</h1>
      <ChapterDetailView
        classSlug="class-12-notes"
        subjectSlug={subject}
        unitId={unit}
        basePath={"/class-12-notes/" + subject}
      />
    </div>
  );
}


