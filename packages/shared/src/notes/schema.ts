import { z } from "zod";

export const NotesTopicRefSchema = z.object({
  slug: z.string(),
  topicSlug: z.string(),
  title: z.string(),
});

export const ChapterManifestEntrySchema = z.object({
  id: z.string().min(1),
  grade: z.number().int().min(6).max(12),
  subject: z.string().min(1),
  chapterSlug: z.string().min(1),
  title: z.string(),
  path: z.string().min(1),
  version: z.string().min(1),
  byteSize: z.number().int().nonnegative(),
  topicCount: z.number().int().nonnegative().optional(),
  topics: z.array(NotesTopicRefSchema).optional(),
  nebPath: z.string().optional(),
  nebVersion: z.string().optional(),
  nebByteSize: z.number().int().nonnegative().optional(),
});

export const MediaIndexEntrySchema = z.object({
  path: z.string().min(1),
  version: z.string().min(1),
  byteSize: z.number().int().nonnegative(),
});

export const NebPriorityEntrySchema = z.object({
  rank: z.number().int().nonnegative(),
  subject: z.string(),
  unitId: z.string(),
  unitTitle: z.string(),
  topicSlug: z.string(),
  topicTitle: z.string(),
  priorityScore: z.number(),
  tier: z.enum(["high", "medium", "low"]).or(z.string()),
  askingPattern: z.string(),
  questionNumbers: z.string(),
});

export const NebSubjectPlanSchema = z.object({
  slug: z.string(),
  name: z.string(),
  paperPattern: z.string().default(""),
  cognitiveDistribution: z.string().default(""),
  remarks: z.string().default(""),
  totalUnits: z.number().int().nonnegative().default(0),
  totalTopics: z.number().int().nonnegative().default(0),
  priorityByTier: z
    .object({
      high: z.number().int().nonnegative(),
      medium: z.number().int().nonnegative(),
      low: z.number().int().nonnegative(),
    })
    .default({ high: 0, medium: 0, low: 0 }),
  priorityOrder: z.array(NebPriorityEntrySchema).default([]),
});

export const NotesManifestSchema = z.object({
  schemaVersion: z.number().int().positive(),
  generatedAt: z.string().min(1),
  chapters: z.array(ChapterManifestEntrySchema),
  media: z.record(z.string(), MediaIndexEntrySchema).default({}),
  nebClass11Plans: z.array(NebSubjectPlanSchema).optional(),
});

export const TopicNotePayloadSchema = z
  .object({
    id: z.string().optional(),
    slug: z.string().optional(),
    topicSlug: z.string().optional(),
    unitSlug: z.string().optional(),
    unitTitle: z.string().optional(),
    title: z.string().optional(),
    summary: z.string().optional(),
    notes: z.array(z.unknown()).optional(),
    blocks: z.array(z.unknown()).optional(),
    formulaSpecs: z.array(z.unknown()).optional(),
    keyPoints: z.array(z.string()).optional(),
    importantConcepts: z.array(z.string()).optional(),
    importantNotes: z.array(z.string()).optional(),
    importantStatements: z.array(z.string()).optional(),
    universalFacts: z.array(z.string()).optional(),
    examNotes: z.array(z.string()).optional(),
    examShortTricks: z.array(z.string()).optional(),
    specialNotes: z.array(z.string()).optional(),
    importantTasks: z.array(z.string()).optional(),
    confusion: z.array(z.string()).optional(),
    bounds: z.array(z.string()).optional(),
    specificConditions: z.array(z.string()).optional(),
    formulas: z.array(z.string()).optional(),
    numericals: z.array(z.string()).optional(),
    examples: z.array(z.string()).optional(),
    practice: z.array(z.string()).optional(),
    practiceQuestions: z.array(z.string()).optional(),
    mcqs: z.array(z.unknown()).optional(),
    exercises: z.array(z.unknown()).optional(),
    diagrams: z.array(z.unknown()).optional(),
    mindmap: z.unknown().optional(),
    languageStudy: z.record(z.string(), z.unknown()).optional(),
    itemCount: z.number().optional(),
  })
  .passthrough();

export const ChapterNotePayloadSchema = z
  .object({
    schemaVersion: z.number().int().positive(),
    id: z.string().min(1),
    grade: z.number().int().min(6).max(12),
    subject: z.string().min(1),
    chapterSlug: z.string().min(1),
    title: z.string(),
    unitGuide: z.record(z.string(), z.unknown()).optional(),
    guides: z.array(z.record(z.string(), z.unknown())).optional(),
    lessons: z
      .array(
        z.object({
          slug: z.string(),
          format: z.string(),
          content: z.string(),
        }),
      )
      .optional(),
    topics: z.array(TopicNotePayloadSchema).optional(),
  })
  .passthrough();

export const NebChapterPayloadSchema = z
  .object({
    schemaVersion: z.number().int().positive(),
    id: z.string().min(1),
    grade: z.number().int().min(6).max(12),
    subject: z.string().min(1),
    chapterSlug: z.string().min(1),
    title: z.string(),
    topics: z.array(z.record(z.string(), z.unknown())),
  })
  .passthrough();

export type NotesManifest = z.infer<typeof NotesManifestSchema>;
export type ChapterManifestEntry = z.infer<typeof ChapterManifestEntrySchema>;
export type MediaIndexEntry = z.infer<typeof MediaIndexEntrySchema>;
export type NebSubjectPlan = z.infer<typeof NebSubjectPlanSchema>;
export type NebPriorityEntry = z.infer<typeof NebPriorityEntrySchema>;
export type TopicNotePayload = z.infer<typeof TopicNotePayloadSchema>;
export type ChapterNotePayload = z.infer<typeof ChapterNotePayloadSchema>;
export type NebChapterPayload = z.infer<typeof NebChapterPayloadSchema>;

export function validateManifest(raw: unknown): NotesManifest {
  return NotesManifestSchema.parse(raw);
}

export function validateChapterPayload(raw: unknown): ChapterNotePayload {
  return ChapterNotePayloadSchema.parse(raw);
}

export function validateNebChapterPayload(raw: unknown): NebChapterPayload {
  return NebChapterPayloadSchema.parse(raw);
}
