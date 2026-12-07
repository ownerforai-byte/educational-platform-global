import { TheorySectionView } from "@/features/syllabus/components/theory-section-view";
import { listSubjects } from "@/lib/queries";

const CLASS_SLUG = "class-10-notes";

export const revalidate = 86_400;

export function generateStaticParams() {
  return listSubjects(CLASS_SLUG).map((s) => ({ subject: s.slug }));
}

export default async function TheoryPage({
  params,
}: {
  params: Promise<{ subject: string }>;
}) {
  const { subject } = await params;
  return <TheorySectionView classSlug={CLASS_SLUG} subjectSlug={subject} />;
}
