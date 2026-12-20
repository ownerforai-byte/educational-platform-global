'use client';

import Link from 'next/link';
import { getSubjectSyllabus } from '@/lib/core/syllabus';
import { useParams } from 'next/navigation';
import { ChevronRight, Layers } from 'lucide-react';

export default function SubjectPage() {
  const params = useParams<Record<string, string>>();
  // This route lives under class-10-notes, so the grade is the folder's, not a param.
  const classNum = "10";
  const subjectSlug = params.subject;

  const subject = getSubjectSyllabus(`class-${classNum}-notes`, subjectSlug);

  if (!subject) {
    return (
      <div className="p-8 text-center">
        <p className="text-red-500">Subject not found</p>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <Link href={`/class-${classNum}-notes`} className="text-blue-600 hover:underline mb-4 block">
          ← Back to Class {classNum}
        </Link>
        <h1 className="text-4xl font-bold mb-2">{subject.name}</h1>
        <p className="text-gray-600">{subject.description}</p>
      </div>

      <div className="grid gap-4">
        {subject.units.map((unit) => (
          <Link
            key={unit.id}
            href={`/class-${classNum}-notes/${subjectSlug}/chapters/${unit.id}`}
            className="p-4 border rounded-lg hover:bg-gray-50 transition-colors flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <Layers className="w-5 h-5 text-green-600" />
              <div>
                <p className="text-base font-bold">{unit.title}</p>
                <p className="text-sm text-gray-600">
                  {unit.topics.length} topics {unit.hours && `· ${unit.hours} hours`}
                </p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-400" />
          </Link>
        ))}
      </div>
    </div>
  );
}
