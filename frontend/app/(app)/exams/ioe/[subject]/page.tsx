import type { Metadata } from "next";
import { ExamSubjectPage } from "@/features/exams/components/exam-subject-page";
import { getExamSubject, getExamTrack } from "@/lib/core/exam-syllabus";

const TRACK_ID = "ioe" as const;

export function generateStaticParams() {
  return getExamTrack(TRACK_ID).subjects.map((subject) => ({ subject: subject.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ subject: string }>;
}): Promise<Metadata> {
  const { subject } = await params;
  const found = getExamSubject(TRACK_ID, subject);
  const name = found?.name ?? subject;
  return {
    title: `${name} — IOE Study Hub`,
    description: `IOE engineering-entrance ${name} study hub: syllabus units, chapters, theory, mind maps and streamed resources.`,
  };
}

export default async function IoeSubjectPage({
  params,
}: {
  params: Promise<{ subject: string }>;
}) {
  const { subject } = await params;
  return <ExamSubjectPage trackId={TRACK_ID} subjectSlug={subject} />;
}
