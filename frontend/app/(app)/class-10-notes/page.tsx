'use client';

import Link from 'next/link';
import { getSyllabusByClass } from '@/lib/core/syllabus';
import { ChevronRight, BookOpen } from 'lucide-react';

export default function ClassPage() {
  const syllabus = getSyllabusByClass('class-10-notes');
  
  if (!syllabus) {
    return (
      <div className="p-8 text-center">
        <p className="text-red-500">Class not found</p>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">{syllabus.name}</h1>
        <p className="text-gray-600">{syllabus.description}</p>
      </div>

      <div className="grid gap-4">
        {syllabus.subjects.map((subject) => (
          <Link
            key={subject.slug}
            href={`/class-10-notes/${subject.slug}`}
            className="p-4 border rounded-lg hover:bg-gray-50 transition-colors flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <BookOpen className="w-5 h-5 text-blue-600" />
              <div>
                <p className="font-semibold">{subject.name}</p>
                <p className="text-sm text-gray-600">{subject.units.length} units</p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-400" />
          </Link>
        ))}
      </div>
    </div>
  );
}
