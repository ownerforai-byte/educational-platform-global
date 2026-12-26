/**
 * NEB Class 11 Topic Hub — canonical data access layer.
 *
 * Reads the 425 canonical NEB note files generated from the official syllabus
 * (`SYLLABUS` in lib/core/syllabus.ts), the existing concept JSON corpus and
 * the note archives. Those files live at
 * `content/notes/neb/class-11/<subject>/<unit>/<topicSlug>.json` with a
 * subject-level `_priority-plan.json` beside them.
 *
 * Server-only (node:fs). Priority ordering comes ONLY from those plans; the
 * official syllabus order in lib/core/syllabus.ts is never modified.
 */

import { readFile } from "node:fs/promises";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { SYLLABUS, getUnitTopicEntries, type SyllabusUnit } from "@/lib/core/syllabus";

const __filename = fileURLToPath(import.meta.url);
const PROJECT_ROOT = resolve(dirname(__filename), "..", "..", "..");
const NEB_ROOT = resolve(PROJECT_ROOT, "content", "notes", "neb", "class-11");

export interface NebLegendFact {
  type: "fact" | "formula" | "definition" | "tip" | "confusion" | "clarification";
  content: string;
}

export interface NebAnswerBlueprint {
  oneMarkPoints: string[];
  saq5Marks: string[];
  laq8Marks: string[];
  mcqCheck: { question: string; options: string[]; answer: string; explanation?: string };
  timeBudget: string;
  markingRule: string;
}

export interface NebTopicFile {
  schemaVersion: number;
  format: string;
  classSlug: string;
  subject: string;
  unitId: string;
  unitTitle: string;
  topicSlug: string;
  topicTitle: string;
  syllabusOrder: number;
  neb: {
    priorityScore: number;
    priorityTier: "high" | "medium" | "low";
    priorityRankInSubject: number;
    unitHours: number | null;
    estimatedUnitMarks: number;
    verifiedOfficialGridMarks: boolean;
    contentArea: string;
    contentAreaMarks: number;
    relevance: number;
    pyqEvidenceScore: number;
    askingPattern: string;
    questionNumbers: string;
    cognitiveLevels: string;
    paperPattern: string;
    cognitiveDistribution: string;
    markingRemarks: string;
  };
  wiredSources: {
    conceptFiles: string[];
    noteArchives: string[];
    canonicalTopicHref: string;
    legendHref: string;
    exercisesHref: string;
  };
  notes: string[];
  summary: string[];
  specificConditions: string[];
  importantStatements: string[];
  legend: {
    keyFacts: NebLegendFact[];
    formulas: NebLegendFact[];
    definitions: NebLegendFact[];
    confusions: { misconception: string; clarification: string }[];
  };
  examShortcuts: string[];
  timeSavers: string[];
  pyqPractice: {
    type: "short-answer" | "mcq";
    content?: string;
    question?: string;
    options?: string[];
    answer?: string;
    explanation?: string;
    group: string;
  }[];
  nebAnswerBlueprint: NebAnswerBlueprint;
  highDefinition?: {
    context: string;
    coreConcept: string;
    conceptualExplanation: { stage: string; content: string }[];
    learningSequence: string[];
    coverageAreas: Record<string, string[]>;
    summary: string;
  } | null;
  classification?: Record<string, unknown> | null;
  conceptualOrder?: Record<string, unknown> | null;
  comprehension?: {
    bloomLevel: string;
    conceptualQuestions: string[];
    selfCheckChecklist: string[];
    masteryCriteria: string;
  } | null;
  tables?: { title: string; kind: string; headers: string[]; rows: string[][] }[];
  graphs?: { title: string; type: string; xAxis: string; yAxis: string; relation: string; shapeDescription: string; examUse: string; schematic: boolean }[];
  hdDiagrams?: { title: string; type: string; caption: string; nodes: string[]; schematic: boolean }[];
  mindmap?: { centralConcept: string; branches: { topic: string; details: string[] }[] } | null;
  nebStudyPrompt: { mcq: string; saq: string; laq: string };
  improvements: {
    wiredConceptFilesMerged: number;
    wiredArchiveFiles: number;
    authoredNotesMerged: number;
    filledSlots: string[];
    replaces: string[];
    hdTables?: number;
    hdGraphs?: number;
    hdDiagrams?: number;
    hdMindmap?: boolean;
  };
  emptySlots: string[];
}

export interface NebPriorityEntry {
  rank: number;
  subject: string;
  unitId: string;
  unitTitle: string;
  topicSlug: string;
  topicTitle: string;
  priorityScore: number;
  tier: "high" | "medium" | "low";
  askingPattern: string;
  questionNumbers: string;
}

export interface NebSubjectPlan {
  classSlug: string;
  subject: string;
  subjectName: string;
  paperPattern: string;
  cognitiveDistribution: string;
  remarks: string;
  provenance: string;
  totalTopics: number;
  totalUnits: number;
  priorityByTier: { high: number; medium: number; low: number };
  contentAreas: { name: string; marks: number; hours: number; units: string[] }[];
  priorityOrder: NebPriorityEntry[];
}

export interface NebIndexEntry {
  subject: string;
  unitId: string;
  unitTitle: string;
  topicSlug: string;
  topicTitle: string;
  priorityScore: number;
  askingPattern: string;
  questionNumbers: string;
  nebFile: string;
  emptySlots: string[];
  wiredConceptCount: number;
  wiredArchiveCount: number;
}

export const NEB_CLASS_11_SUBJECTS = [
  "physics",
  "chemistry",
  "mathematics",
  "biology",
  "english",
  "nepali",
] as const;

export function nebTopicHref(subject: string, unitId: string, topicSlug: string): string {
  return `/topics/class-11/${encodeURIComponent(subject)}/${encodeURIComponent(unitId)}/${encodeURIComponent(topicSlug)}`;
}

/** Guard against path traversal from route params. */
function safeSegment(segment: string): string {
  if (!segment || segment.includes("/") || segment.includes("\\") || segment.includes("..")) {
    throw new Error("Invalid NEB topic segment");
  }
  return segment;
}

const planCache = new Map<string, NebSubjectPlan>();
const topicCache = new Map<string, NebTopicFile>();
let indexCache: { summary: Record<string, unknown>; topics: NebIndexEntry[] } | undefined;

export async function getNebSubjectPlan(subject: string): Promise<NebSubjectPlan | undefined> {
  const key = safeSegment(subject);
  if (planCache.has(key)) return planCache.get(key);
  try {
    const raw = await readFile(resolve(NEB_ROOT, key, "_priority-plan.json"), "utf-8");
    const plan = JSON.parse(raw) as NebSubjectPlan;
    for (const entry of plan.priorityOrder) {
      entry.rank = entry.rank || 0;
    }
    planCache.set(key, plan);
    return plan;
  } catch {
    return undefined;
  }
}

export async function getNebTopic(
  subject: string,
  unitId: string,
  topicSlug: string,
): Promise<NebTopicFile | undefined> {
  const key = `${safeSegment(subject)}/${safeSegment(unitId)}/${safeSegment(topicSlug)}`;
  if (topicCache.has(key)) return topicCache.get(key);
  try {
    const raw = await readFile(resolve(NEB_ROOT, ...key.split("/")) + ".json", "utf-8");
    const data = JSON.parse(raw) as NebTopicFile;
    const plan = await getNebSubjectPlan(subject);
    const rank = plan?.priorityOrder.find(
      (e) => e.unitId === unitId && e.topicSlug === topicSlug,
    )?.rank;
    if (rank) data.neb.priorityRankInSubject = rank;
    topicCache.set(key, data);
    return data;
  } catch {
    return undefined;
  }
}

export async function getNebClass11Index(): Promise<{
  summary: Record<string, unknown>;
  topics: NebIndexEntry[];
}> {
  if (indexCache) return indexCache;
  const raw = await readFile(
    resolve(PROJECT_ROOT, "frontend", "public", "data", "content", "neb-class-11-index.json"),
    "utf-8",
  );
  indexCache = JSON.parse(raw) as { summary: Record<string, unknown>; topics: NebIndexEntry[] };
  return indexCache;
}

/** Previous / next topic in NEB priority order within the same subject. */
export async function getNebPriorityNeighbors(
  subject: string,
  unitId: string,
  topicSlug: string,
): Promise<{ previous?: NebPriorityEntry; next?: NebPriorityEntry }> {
  const plan = await getNebSubjectPlan(subject);
  if (!plan) return {};
  const idx = plan.priorityOrder.findIndex((e) => e.unitId === unitId && e.topicSlug === topicSlug);
  if (idx < 0) return {};
  return {
    previous: idx > 0 ? plan.priorityOrder[idx - 1] : undefined,
    next: idx < plan.priorityOrder.length - 1 ? plan.priorityOrder[idx + 1] : undefined,
  };
}

/** Builds static params for every Class 11 syllabus topic from the official registry. */
export function listNebClass11TopicParams(): {
  subject: string;
  unit: string;
  topicSlug: string;
}[] {
  const params: { subject: string; unit: string; topicSlug: string }[] = [];
  const c11 = SYLLABUS.find((c) => c.slug === "class-11-notes");
  for (const subject of c11?.subjects ?? []) {
    for (const unit of subject.units) {
      for (const entry of getUnitTopicEntries(unit)) {
        params.push({ subject: subject.slug, unit: unit.id, topicSlug: entry.slug });
      }
    }
  }
  return params;
}

export type { SyllabusUnit };
