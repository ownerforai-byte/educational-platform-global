'use client';

import Link from 'next/link';
import { getSubjectSyllabus, getUnitSyllabus } from '@/lib/core/syllabus';
import { useParams } from 'next/navigation';
import { ArrowLeft, BookOpen } from 'lucide-react';

export default function TopicPage() {
  const params = useParams<Record<string, string>>();
  // This route lives under class-10-notes, so the grade is the folder's, not a param.
  const classNum = "10";
  const subjectSlug = params.subject;
  const unitId = params.unit;
  const topicSlug = params.topicSlug;

  const subject = getSubjectSyllabus(`class-${classNum}-notes`, subjectSlug);
  const unit = subject ? getUnitSyllabus(subject, unitId) : null;
  const topic = unit ? unit.topics.find((t) => t.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '') === topicSlug) : null;

  if (!topic) {
    return (
      <div className="p-8 text-center">
        <p className="text-red-500">Topic not found</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-8">
      <div className="mb-8">
        <Link
          href={`/class-${classNum}-notes/${subjectSlug}/${unitId}`}
          className="text-blue-600 hover:underline mb-4 flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Unit
        </Link>
        
        <div className="mb-6">
          <p className="text-sm text-gray-600 mb-2">
            {subject?.name} · {unit?.title}
          </p>
          <h1 className="text-4xl font-bold">{topic}</h1>
        </div>
      </div>

      {/* Coming Soon Section */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border-2 border-dashed border-blue-200 p-8 text-center mb-8">
        <div className="flex justify-center mb-4">
          <BookOpen className="w-12 h-12 text-blue-400" />
        </div>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Coming Soon</h2>
        <p className="text-gray-600 text-lg">
          Comprehensive learning material for <span className="font-semibold">"{topic}"</span> is being prepared.
        </p>
        <p className="text-gray-500 mt-4 text-sm">
          Content will include concepts, formulas, examples, practice problems, and more.
        </p>
      </div>

      {/* Content Tabs Placeholder */}
      <div className="space-y-4">
        <h3 className="text-xl font-bold text-gray-800">Content Tabs</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {["Concepts", "Formula", "Examples", "PYQs", "Notes", "Mindmap"].map((tab) => (
            <div
              key={tab}
              className="p-4 border rounded-lg bg-gray-50 text-center cursor-pointer hover:bg-gray-100 transition-colors"
            >
              <p className="font-semibold text-gray-700">{tab}</p>
              <p className="text-xs text-gray-500 mt-1">Coming Soon</p>
            </div>
          ))}
        </div>
      </div>

      {/* Suggested Navigation */}
      <div className="mt-8 p-6 bg-blue-50 rounded-lg border border-blue-100">
        <h3 className="font-semibold text-gray-800 mb-3">📚 Explore More</h3>
        <div className="flex flex-wrap gap-2">
          <Link
            href={`/class-${classNum}-notes/${subjectSlug}`}
            className="px-4 py-2 bg-white border rounded-lg text-blue-600 hover:bg-blue-50 transition-colors text-sm"
          >
            View All Units in {subject?.name}
          </Link>
          <Link
            href={`/class-${classNum}-notes`}
            className="px-4 py-2 bg-white border rounded-lg text-blue-600 hover:bg-blue-50 transition-colors text-sm"
          >
            View All Subjects in Class {classNum}
          </Link>
        </div>
      </div>
    </div>
  );
}
