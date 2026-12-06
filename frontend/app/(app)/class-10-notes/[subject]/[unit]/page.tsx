'use client';

import Link from 'next/link';
import { getSubjectSyllabus, getUnitSyllabus } from '@/lib/core/syllabus';
import { useParams } from 'next/navigation';
import { FileText } from 'lucide-react';

export default function UnitPage() {
  const params = useParams<Record<string, string>>();
  // This route lives under class-10-notes, so the grade is the folder's, not a param.
  const classNum = "10";
  const subjectSlug = params.subject;
  const unitId = params.unit;

  const subject = getSubjectSyllabus(`class-${classNum}-notes`, subjectSlug);
  const unit = subject ? getUnitSyllabus(subject, unitId) : null;

  if (!unit) {
    return (
      <div className="p-8 text-center">
        <p className="text-red-500">Unit not found</p>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <Link href={`/class-${classNum}-notes/${subjectSlug}`} className="text-blue-600 hover:underline mb-4 block">
          ← Back to Subject
        </Link>
        <h1 className="text-4xl font-bold mb-4">{unit.title}</h1>
        {unit.hours && <p className="text-gray-600">Teaching Hours: {unit.hours}</p>}
      </div>

      <div className="mb-8 p-6 bg-blue-50 rounded-lg text-center">
        <p className="text-lg font-semibold">📚 Coming Soon</p>
        <p className="text-gray-600 mt-2">Detailed content for this unit will be added here soon.</p>
      </div>

      <div>
        <h2 className="text-2xl font-bold mb-4">Topics</h2>
        <div className="grid gap-2">
          {unit.topics.map((topic, idx) => (
            <div key={idx} className="p-3 border rounded-lg flex items-start gap-3">
              <FileText className="w-5 h-5 text-purple-600 mt-0.5 flex-shrink-0" />
              <p className="text-gray-700">{topic}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
