import { z } from "zod";
import { MdList, MdString, ShortString, Slug } from "./atoms";

export const LanguageStudyKindSchema = z.enum([
  "literature",
  "language",
  "grammar",
  "writing",
]);

export const LanguageQuestionSchema = z
  .object({
    kind: z.enum(["written", "mcq"]),
    question: MdString,
    options: z.array(MdString).min(2).max(8).optional(),
    answer: MdString,
    explanation: MdString.optional(),
    marks: z.number().int().min(1).max(50).optional(),
  })
  .strict()
  .refine(
    (question) =>
      question.kind !== "mcq" ||
      (question.options !== undefined &&
        /^[A-H]$/.test(question.answer) &&
        question.answer.charCodeAt(0) - 64 <= question.options.length),
    {
      message: "MCQ questions need options and an answer letter within range",
      path: ["answer"],
    },
  );

export const LanguageExerciseSetSchema = z
  .object({
    id: Slug,
    title: ShortString,
    devanagari: ShortString.optional(),
    description: MdString.optional(),
    questions: z.array(LanguageQuestionSchema).min(1).max(50),
  })
  .strict();

export const LanguageStudySchema = z
  .object({
    kind: LanguageStudyKindSchema,
    forms: z.array(ShortString).min(1).max(12),
    overview: MdString,
    dictionary: z
      .array(
        z
          .object({
            term: ShortString,
            meaning: MdString,
            example: MdString.optional(),
          })
          .strict(),
      )
      .max(50),
    analysis: z
      .array(
        z
          .object({
            heading: ShortString,
            explanation: MdString,
            evidence: MdString.optional(),
            examples: MdList.optional(),
          })
          .strict(),
      )
      .max(30),
    workedExamples: z
      .array(
        z
          .object({
            title: ShortString,
            steps: MdList,
            takeaway: MdString,
          })
          .strict(),
      )
      .max(20),
    source: z
      .object({
        title: ShortString,
        kind: z.enum(["textbook", "authoring", "reference"]),
        pages: z.array(ShortString).max(50).optional(),
      })
      .strict()
      .optional(),
    exercises: z
      .record(Slug, LanguageExerciseSetSchema)
      .refine((sets) => Object.keys(sets).length <= 20, {
        message: "a language study can contain at most 20 exercise sets",
      }),
  })
  .strict();

export type LanguageStudy = z.infer<typeof LanguageStudySchema>;
export type LanguageExerciseSet = z.infer<typeof LanguageExerciseSetSchema>;
export type LanguageQuestion = z.infer<typeof LanguageQuestionSchema>;
