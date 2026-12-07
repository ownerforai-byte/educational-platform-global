import { notFound } from "next/navigation";
import { SubjectCurriculumView } from "@/features/syllabus/components/subject-curriculum-view";
import { getSubjectNav, listSubjects } from "@/lib/queries";

const CLASS_SLUG = "class-10-notes";

// Static-by-nature corpus page; prerendered for every syllabus subject.
export const revalidate = 86_400;
export const dynamicParams = false;

export function generateStaticParams() {
  return listSubjects(CLASS_SLUG).map((s) => ({ subject: s.slug }));
}

export default async function CurriculumPage({
  params,
}: {
  params: Promise<{ subject: string }>;
}) {
  const { subject } = await params;
  const { subject: data } = getSubjectNav(CLASS_SLUG, subject);
  if (!data) notFound();

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-10">
      <SubjectCurriculumView classSlug={CLASS_SLUG} subjectSlug={subject} />
    </div>
  );
}
