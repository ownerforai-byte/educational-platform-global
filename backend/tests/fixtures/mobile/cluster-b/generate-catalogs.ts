/**
 * Cluster B catalog snapshot generator (Wave 3, manifest corpus family).
 *
 * The website's practical / graph / derivation / resource surfaces are authored
 * as static TypeScript registries under frontend/lib + frontend/features. The
 * mobile API serves the SAME records — this script snapshots them verbatim
 * into backend/src/api/mobile/data/*.json (the mobile analogue of the generated
 * content manifest). No logic is duplicated: extraction/grouping lives in the
 * route modules; the data here is a byte-faithful copy of the web registries.
 *
 * REGENERATE (from the repo root, after any web registry change):
 *   cd frontend && npx tsx ../backend/tests/fixtures/mobile/cluster-b/generate-catalogs.ts
 *
 * Run with cwd=frontend so the `@/` tsconfig paths resolve.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import ts from "typescript";
import { fileURLToPath } from "node:url";
import { PRACTICAL_SYLLABUS } from "@/lib/practical-syllabus";
import { DERIVATIONS_AND_THEOREMS } from "@/lib/derivations-data";
import { ALL_GRAPHS, GRAPH_SUBJECTS, getGraphDetail } from "@/features/graphs";
import { DOCS, MAT_DIR, SUBJECT_ORDER } from "@/lib/streams/docs-catalog";
import { WEBNOTEE_DOCS } from "@/lib/streams/webnotee-catalog";
import {
  PHYSICS_XI_SOLUTION_UNITS,
  PHYSICS_XI_SOLUTIONS_BASE,
  PHYSICS_XI_SOLUTION_TOTALS,
} from "@/lib/streams/physics-xi-solutions";
import { SYLLABUS } from "@/lib/core/syllabus";
import { PRO_SECTIONS } from "@/features/knowledge/pro";
import { ALL_WRITING_TYPES } from "@/features/knowledge/writing";
import { getLegendIndex } from "@/lib/legend";
import { getTheoremIndex } from "@/features/theorems/theorems";
import {
  PHYSICS_XI_CHAPTERS,
  PHYSICS_XI_WORKBOOK_BASE,
  PHYSICS_XI_WORKBOOK_TOTALS,
  PHYSICS_XI_QUESTIONS_PER_SHEET,
} from "@/lib/streams/physics-xi-chapters";
import {
  PHYSICS_XI_ACADEMIC,
  PHYSICS_XI_CONTENT_AREAS,
  PHYSICS_XI_SYLLABUS_TOPIC_COUNT,
} from "@/lib/streams/physics-xi-academic";
import {
  MATHEMATICS_XI_BASE,
  MATHEMATICS_XI_SOLUTIONS,
  MATHEMATICS_XI_UNITS,
  MATHEMATICS_XI_TOTALS,
} from "@/lib/streams/mathematics-xi-solutions";
import {
  MATH_XI_CHAPTERS,
  MATH_XI_PAPERS,
  MATH_XI_PAPER_GROUPS,
  MATH_XI_PAPER_MARKS,
  MATH_XI_WORKBOOK_BASE,
  MATH_XI_REVISION_PAPERS,
  MATH_XI_WORKBOOK_TOTALS,
  MATH_XI_QUESTIONS_PER_SHEET,
  MATH_XI_HARD_PER_SHEET,
  MATH_XI_LONG_PER_SHEET,
  MATH_XI_CONCEPT_PER_SHEET,
  MATH_XI_REVISION_MINUTES,
} from "@/lib/streams/mathematics-xi-chapters";

const here = dirname(fileURLToPath(import.meta.url));
const out = resolve(here, "..", "..", "..", "..", "src", "api", "mobile", "data");
mkdirSync(out, { recursive: true });

function literalConst(file: string, name: string): unknown {
  const source = ts.createSourceFile(file, readFileSync(resolve(file), "utf8"), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  let initializer: string | undefined;
  source.forEachChild((node) => {
    if (!ts.isVariableStatement(node)) return;
    for (const declaration of node.declarationList.declarations) {
      if (ts.isIdentifier(declaration.name) && declaration.name.text === name && declaration.initializer) {
        initializer = declaration.initializer.getText(source);
      }
    }
  });
  if (!initializer) throw new Error(`Missing literal ${name} in ${file}`);
  const output = ts.transpileModule(`(${initializer})`, {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.None },
  }).outputText;
  return Function(`"use strict"; return ${output}`)();
}

function emit(name: string, value: unknown): void {
  const json = JSON.stringify(value);
  const target = resolve(out, name);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, json);
  console.log(`${name}: ${(json.length / 1024).toFixed(1)} kB`);
}

emit("practical-syllabus.json", PRACTICAL_SYLLABUS);
emit("derivations-data.json", DERIVATIONS_AND_THEOREMS);
emit(
  "graphs.json",
  {
    subjects: GRAPH_SUBJECTS,
    graphs: ALL_GRAPHS.map((g) => ({ ...g, detail: getGraphDetail(g) })),
  },
);
emit("docs-catalog.json", {
  docs: DOCS,
  matDir: MAT_DIR,
  subjectOrder: SUBJECT_ORDER,
  webnotee: WEBNOTEE_DOCS,
  physicsXi: {
    base: PHYSICS_XI_SOLUTIONS_BASE,
    units: PHYSICS_XI_SOLUTION_UNITS,
    totals: PHYSICS_XI_SOLUTION_TOTALS,
  },
});
// Compact syllabus tree (class → subject → unit → topics) — the ordering
// source the theorem/derivation registry and legend unit titles consume.
emit(
  "syllabus-tree.json",
  SYLLABUS.map((cls) => ({
    slug: cls.slug,
    name: cls.name,
    subjects: cls.subjects.map((s) => ({
      slug: s.slug,
      name: s.name,
      description: s.description,
      units: s.units.map((u) => ({ id: u.id, title: u.title, topics: u.topics, hours: u.hours })),
    })),
  })),
);
emit("resources-xi.json", {
  physicsXi: {
    chapters: PHYSICS_XI_CHAPTERS,
    workbookBase: PHYSICS_XI_WORKBOOK_BASE,
    workbookTotals: PHYSICS_XI_WORKBOOK_TOTALS,
    questionsPerSheet: PHYSICS_XI_QUESTIONS_PER_SHEET,
    academic: PHYSICS_XI_ACADEMIC,
    contentAreas: PHYSICS_XI_CONTENT_AREAS,
    syllabusTopicCount: PHYSICS_XI_SYLLABUS_TOPIC_COUNT,
  },
  mathematicsXi: {
    base: MATHEMATICS_XI_BASE,
    solutions: MATHEMATICS_XI_SOLUTIONS,
    units: MATHEMATICS_XI_UNITS,
    totals: MATHEMATICS_XI_TOTALS,
    chapters: MATH_XI_CHAPTERS,
    papers: MATH_XI_PAPERS,
    paperGroups: MATH_XI_PAPER_GROUPS,
    paperMarks: MATH_XI_PAPER_MARKS,
    workbookBase: MATH_XI_WORKBOOK_BASE,
    revisionPapers: MATH_XI_REVISION_PAPERS,
    workbookTotals: MATH_XI_WORKBOOK_TOTALS,
    questionsPerSheet: MATH_XI_QUESTIONS_PER_SHEET,
    hardPerSheet: MATH_XI_HARD_PER_SHEET,
    longPerSheet: MATH_XI_LONG_PER_SHEET,
    conceptPerSheet: MATH_XI_CONCEPT_PER_SHEET,
    revisionMinutes: MATH_XI_REVISION_MINUTES,
  },
});
emit("knowledge-bank.json", {
  sections: PRO_SECTIONS,
  writing: ALL_WRITING_TYPES,
  legacy: {
    numericalPhysics: { topics: literalConst("app/(app)/knowledge/numerical-physics/page.tsx", "TOPICS") },
    numericalChemistry: { topics: literalConst("app/(app)/knowledge/numerical-chemistry/page.tsx", "TOPICS") },
    grammar: {
      topics: literalConst("app/(app)/knowledge/grammar/page.tsx", "TOPICS"),
      examples: literalConst("app/(app)/knowledge/grammar/page.tsx", "EXAMPLES"),
    },
    byakaran: { topics: literalConst("app/(app)/knowledge/byakaran/page.tsx", "TOPICS") },
    biologyDiagrams: { units: literalConst("app/(app)/knowledge/biology-diagrams/page.tsx", "DIAGRAMS") },
    analyticalGeometry: { pdfUrl: literalConst("app/(app)/knowledge/analytical-geometry/page.tsx", "PDF_URL") },
  },
  fallbackLessons: literalConst("app/(app)/lessons/page.tsx", "FALLBACK_LESSONS"),
});
emit("theorem-index.json", await getTheoremIndex());
const legendSubjects = await getLegendIndex();
emit("legend-index.json", legendSubjects.map((subject) => ({
  classSlug: subject.classSlug,
  subjectSlug: subject.subjectSlug,
  subjectName: subject.subjectName,
  description: subject.description,
  totalTopics: subject.totalTopics,
  totalFacts: subject.totalFacts,
  units: subject.units.map((unit) => ({
    unitId: unit.unitId,
    unitTitle: unit.unitTitle,
    catalog: `legend-${subject.classSlug}-${subject.subjectSlug}-${unit.unitId}`,
    hours: unit.hours,
    syllabusTopics: unit.syllabusTopics,
    topics: unit.topics.map((topic) => ({
      classSlug: topic.classSlug,
      subjectSlug: topic.subjectSlug,
      unitId: topic.unitId,
      topicSlug: topic.topicSlug,
      topicTitle: topic.topicTitle,
      contentCount: topic.contentCount,
    })),
  })),
})));
const legendUnits: Array<{ catalog: string; file: string; title: string }> = [];
for (const subject of legendSubjects) {
  for (const unit of subject.units) {
    const catalog = `legend-${subject.classSlug}-${subject.subjectSlug}-${unit.unitId}`;
    const file = `legend-units/${catalog}.json`;
    emit(file, {
      classSlug: subject.classSlug,
      subjectSlug: subject.subjectSlug,
      subjectName: subject.subjectName,
      unitId: unit.unitId,
      unitTitle: unit.unitTitle,
      topics: unit.topics,
    });
    legendUnits.push({ catalog, file, title: `${subject.subjectName} · ${unit.unitTitle}` });
  }
}
emit("legend-units.json", legendUnits);

// ── Chapter resources snapshot ────────────────────────────────────────────────
// The mobile API classifies each chapter's documents by parsing
// frontend/lib/streams/chapter-resources.ts at RUNTIME, which fails in the
// deployed bundle (the file is not staged). Snapshot the same classification
// here, from the real functions, so the deployed server just reads the JSON.
{
  const { SYLLABUS } = await import("@/lib/core/syllabus");
  const { getChapterDocs, getChapterStreamPdfs } = await import("@/lib/streams/chapter-resources");
  const chapters: Record<string, unknown> = {};
  for (const klass of SYLLABUS) {
    for (const subject of klass.subjects) {
      for (const unit of subject.units) {
        const docs = getChapterDocs(klass.slug, subject.slug, unit.id);
        const streams = getChapterStreamPdfs(klass.slug, subject.slug, unit.id);
        if (docs.length === 0 && streams.length === 0) continue;
        chapters[`${klass.slug}/${subject.slug}/${unit.id}`] = { docs, streams };
      }
    }
  }
  emit("chapter-resources.json", chapters);
}
console.log("done");