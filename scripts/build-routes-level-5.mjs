#!/usr/bin/env node

/**
 * LEVEL 5: Build Routes & Pages
 * Creates Next.js dynamic route pages for class/subject/unit structure
 */

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.join(__dirname, "..");

console.log("════════════════════════════════════════════════════════════════");
console.log("LEVEL 5: BUILD ROUTES & PAGES");
console.log("════════════════════════════════════════════════════════════════");
console.log("");

const appDir = path.join(repoRoot, "frontend", "app", "(app)");

// Template for class overview page
const classPageTemplate = (classNum) => `'use client';

import Link from 'next/link';
import { getSyllabusByClass } from '@/lib/core/syllabus';
import { ChevronRight, BookOpen } from 'lucide-react';

export default function ClassPage() {
  const syllabus = getSyllabusByClass('class-${classNum}-notes');
  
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
            href={\`/class-${classNum}-notes/\${subject.slug}\`}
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
`;

// Template for subject overview page
const subjectPageTemplate = `'use client';

import Link from 'next/link';
import { getSubjectSyllabus } from '@/lib/core/syllabus';
import { useParams } from 'next/navigation';
import { ChevronRight, Layers } from 'lucide-react';

export default function SubjectPage() {
  const params = useParams();
  const classNum = params['class-num'];
  const subjectSlug = params.subject;

  const subject = getSubjectSyllabus(\`class-\${classNum}-notes\`, subjectSlug);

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
        <Link href={\`/class-\${classNum}-notes\`} className="text-blue-600 hover:underline mb-4 block">
          ← Back to Class {classNum}
        </Link>
        <h1 className="text-4xl font-bold mb-2">{subject.name}</h1>
        <p className="text-gray-600">{subject.description}</p>
      </div>

      <div className="grid gap-4">
        {subject.units.map((unit) => (
          <Link
            key={unit.id}
            href={\`/class-\${classNum}-notes/\${subjectSlug}/\${unit.id}\`}
            className="p-4 border rounded-lg hover:bg-gray-50 transition-colors flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <Layers className="w-5 h-5 text-green-600" />
              <div>
                <p className="font-semibold">{unit.title}</p>
                <p className="text-sm text-gray-600">
                  {unit.topics.length} topics {unit.hours && \`· \${unit.hours} hours\`}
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
`;

// Template for unit overview page
const unitPageTemplate = `'use client';

import Link from 'next/link';
import { getSubjectSyllabus, getUnitSyllabus } from '@/lib/core/syllabus';
import { useParams } from 'next/navigation';
import { FileText } from 'lucide-react';

export default function UnitPage() {
  const params = useParams();
  const classNum = params['class-num'];
  const subjectSlug = params.subject;
  const unitId = params.unit;

  const subject = getSubjectSyllabus(\`class-\${classNum}-notes\`, subjectSlug);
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
        <Link href={\`/class-\${classNum}-notes/\${subjectSlug}\`} className="text-blue-600 hover:underline mb-4 block">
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
`;

// Create class pages for classes 6-10
const classes = [6, 7, 8, 9, 10];

console.log("Creating route directories and pages...");
console.log("");

classes.forEach((classNum) => {
  const classDir = path.join(appDir, `class-${classNum}-notes`);
  
  // Create class page
  if (!fs.existsSync(classDir)) {
    fs.mkdirSync(classDir, { recursive: true });
  }
  
  const pageFile = path.join(classDir, "page.tsx");
  if (!fs.existsSync(pageFile)) {
    fs.writeFileSync(pageFile, classPageTemplate(classNum));
    console.log(`✓ Created class-${classNum}-notes/page.tsx`);
  }

  // Create [subject] dynamic route
  const subjectDir = path.join(classDir, "[subject]");
  if (!fs.existsSync(subjectDir)) {
    fs.mkdirSync(subjectDir, { recursive: true });
  }

  const subjectPageFile = path.join(subjectDir, "page.tsx");
  if (!fs.existsSync(subjectPageFile)) {
    fs.writeFileSync(subjectPageFile, subjectPageTemplate);
    console.log(`✓ Created class-${classNum}-notes/[subject]/page.tsx`);
  }

  // Create [unit] dynamic route
  const unitDir = path.join(subjectDir, "[unit]");
  if (!fs.existsSync(unitDir)) {
    fs.mkdirSync(unitDir, { recursive: true });
  }

  const unitPageFile = path.join(unitDir, "page.tsx");
  if (!fs.existsSync(unitPageFile)) {
    fs.writeFileSync(unitPageFile, unitPageTemplate);
    console.log(`✓ Created class-${classNum}-notes/[subject]/[unit]/page.tsx`);
  }
});

console.log("");
console.log("════════════════════════════════════════════════════════════════");
console.log("✅ LEVEL 5 ROUTES CREATED");
console.log("════════════════════════════════════════════════════════════════");
console.log("");
console.log("Next: Generate topic pages (LEVEL 6)");
