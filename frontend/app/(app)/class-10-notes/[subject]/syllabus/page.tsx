import { notFound } from "next/navigation";
import { SubjectSyllabusView } from "@/features/syllabus/components/subject-syllabus-view";
import { getSubjectNav, listSubjects } from "@/lib/queries";

const CLASS_SLUG = "class-10-notes";

// Static-by-nature corpus page; prerendered for every syllabus subject.
export const revalidate = 86_400;
export const dynamicParams = false;

export function generateStaticParams() {
  return listSubjects(CLASS_SLUG).map((s) => ({ subject: s.slug }));
}

export default async function SyllabusPage({
  params,
}: {
  params: Promise<{ subject: string }>;
}) {
  const { subject } = await params;
  const { subject: data } = getSubjectNav(CLASS_SLUG, subject);
  if (!data) notFound();

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-10">
      <h1 className="text-3xl font-bold tracking-tight">{data.name} Syllabus</h1>
      <SubjectSyllabusView
        classSlug={CLASS_SLUG}
        subjectSlug={subject}
        backHref={`/${CLASS_SLUG}/${subject}`}
      />
    </div>
  );
}
