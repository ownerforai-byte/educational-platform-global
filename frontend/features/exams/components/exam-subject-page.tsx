import { notFound } from "next/navigation";
import { getChapterStreamPdfs, type ChapterStreamPdf } from "@/lib/chapter-resources";
import {
  getExamSubject,
  getExamTrack,
  isExamTrackId,
  type ExamTrackId,
} from "@/lib/core/exam-syllabus";
import { ExamStudyHub } from "./exam-study-hub";

/** Keep the exam Resources tab readable: one stream block per unique PDF, capped. */
const EXAM_STREAM_CAP = 8;

function collectStreamPdfs(trackId: ExamTrackId, subjectSlug: string): ChapterStreamPdf[] {
  const subject = getExamSubject(trackId, subjectSlug);
  if (!subject) return [];
  const seen = new Set<string>();
  const pdfs: ChapterStreamPdf[] = [];
  for (const unit of subject.units) {
    const classSlug = unit.syllabusClassSlug;
    const matchedSubject = unit.syllabusSubjectSlug;
    const unitId = unit.syllabusUnitId;
    if (!classSlug || !matchedSubject || !unitId) continue;
    for (const pdf of getChapterStreamPdfs(classSlug, matchedSubject, unitId)) {
      if (seen.has(pdf.src)) continue;
      seen.add(pdf.src);
      pdfs.push(pdf);
      if (pdfs.length >= EXAM_STREAM_CAP) return pdfs;
    }
  }
  return pdfs;
}

/**
 * One entrance-exam subject hub (/exams/{track}/{subject}). Shared by the CEE
 * and IOE routes so both tracks render the same tab set from
 * lib/core/exam-syllabus.ts.
 */
export function ExamSubjectPage({
  trackId,
  subjectSlug,
}: {
  trackId: string;
  subjectSlug: string;
}) {
  if (!isExamTrackId(trackId)) notFound();
  const subject = getExamSubject(trackId, subjectSlug);
  if (!subject) notFound();
  const track = getExamTrack(trackId);
  return (
    <ExamStudyHub
      track={track}
      subjectSlug={subject.slug}
      streamPdfs={collectStreamPdfs(trackId, subject.slug)}
    />
  );
}
