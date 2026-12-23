import { z } from "zod";

/** GET /health and GET /api/v2/health */
export const healthResponseSchema = z.object({
  status: z.literal("ok"),
  timestamp: z.string(),
  commit: z.string().nullable(),
});

/** GET /api/ai/status and GET /api/v2/ai/status */
export const aiStatusResponseSchema = z.object({
  configured: z.boolean(),
  online: z.boolean(),
});

/** Legal URLs + support contacts every store client must link to. */
export const appRequirementsSchema = z.object({
  appName: z.string().min(1),
  website: z.string().url(),
  supportEmail: z.string().email(),
  legal: z.object({
    privacy: z.string().url(),
    terms: z.string().url(),
    cookies: z.string().url(),
    purchases: z.string().url(),
    deleteAccount: z.string().url(),
    dataSafety: z.string().url(),
  }),
  clients: z.object({
    androidPackage: z.string().min(1),
    minAndroidVersionCode: z.number().int().nonnegative(),
  }),
});

/** GET /api/mobile/home — native Android bootstrap payload. */
export const mobileHomeResponseSchema = z.object({
  ok: z.literal(true),
  data: z.object({
    apiVersion: z.literal("mobile-v1"),
    features: z.object({
      syllabus: z.boolean(),
      notes: z.boolean(),
      practice: z.boolean(),
      aiChat: z.boolean(),
      community: z.boolean(),
      pyqs: z.boolean(),
      formulas: z.boolean(),
    }),
    links: z.object({
      syllabus: z.string().startsWith("/"),
      notes: z.string().startsWith("/"),
      practice: z.string().startsWith("/"),
      ai: z.string().startsWith("/"),
      community: z.string().startsWith("/"),
      pyqs: z.string().startsWith("/"),
      formulas: z.string().startsWith("/"),
    }),
  }),
});

/** GET /api/mobile/android-version — native Android update-prompt payload.
 *  `downloadUrl` is "" (not null) when unconfigured: the client treats a
 *  blank URL as "no prompt", and the route resolves malformed env values
 *  to "" so this schema never has to reject a configured response. */
export const mobileAndroidVersionResponseSchema = z.object({
  ok: z.literal(true),
  data: z.object({
    latestVersionCode: z.number().int().nonnegative(),
    forceUpdate: z.boolean(),
    downloadUrl: z.string(),
    message: z.string().nullable(),
  }),
});

/** Shared cursor-pagination query for /api/mobile list endpoints.
 *  The 50-item server cap is applied by the mobile pagination helper
 *  (clamped, not rejected) — see backend/src/api/mobile/pagination.ts. */
export const cursorPaginationQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).default(20),
  cursor: z.string().min(1).optional(),
});

/** Shared cursor-pagination page envelope for /api/mobile list endpoints. */
export function cursorPageSchema<T extends z.ZodTypeAny>(itemSchema: T) {
  return z.object({
    items: z.array(itemSchema),
    nextCursor: z.string().nullable(),
  });
}

/** GET /api/mobile/syllabus — compact class → subject tree for the native app. */
export const mobileSyllabusSubjectSchema = z.object({
  id: z.string().min(1),
  slug: z.string().min(1),
  name: z.string().min(1),
});

export const mobileSyllabusResponseSchema = z.object({
  ok: z.literal(true),
  data: z.object({
    classes: z.array(
      z.object({
        id: z.string().min(1),
        slug: z.string().min(1),
        name: z.string().min(1),
        subjects: z.array(mobileSyllabusSubjectSchema),
      }),
    ),
  }),
});

/** GET /api/mobile/units?subject=… — units (chapters) for one subject. */
export const mobileUnitSchema = z.object({
  id: z.string().min(1),
  slug: z.string().min(1),
  title: z.string().min(1),
  order: z.number().int(),
  topicCount: z.number().int().nonnegative(),
  // Additive (native study parity fix #1): web-syllabus topics in curriculum
  // order, slugs generated with the website's slugifySyllabusTopic port.
  topics: z.array(
    z.object({
      slug: z.string().min(1),
      title: z.string(),
      order: z.number().int(),
    }),
  ),
  // Present only when the web SYLLABUS unit carries them (optional there too).
  hours: z.number().int().nonnegative().optional(),
  introducedIn: z.number().int().optional(),
  // The canonical website syllabus unit id this chapter resolved to, present
  // only when findSyllabusUnit matched one. The website's chapter and topic
  // routes resolve units by exact id or legacy `unit-N`, so a DB chapter slug
  // that is not a prefix of a syllabus id 404s there; native embed URLs must
  // be built from this id, never from `slug`.
  syllabusId: z.string().min(1).optional(),
});

export const mobileUnitsResponseSchema = z.object({
  ok: z.literal(true),
  data: z.object({
    subject: z.object({
      id: z.string().min(1),
      slug: z.string().min(1),
      name: z.string().min(1),
    }),
    units: z.array(mobileUnitSchema),
  }),
});

/** GET /api/mobile/notes — cursor-paginated r-notes catalog. */
export const mobileNoteItemSchema = z.object({
  id: z.string().min(1),
  subject: z.string(),
  chapter: z.string(),
  title: z.string(),
  noteCount: z.number().int().nonnegative(),
});

export const mobileNotesResponseSchema = z.object({
  ok: z.literal(true),
  data: cursorPageSchema(mobileNoteItemSchema),
});

/**
 * GET /api/mobile/notes/concept — one topic's classified concept file,
 * resolved by the manifest entry's own `topicSlug` (never by guessing a
 * filename), plus the first three fact-bank entrance traps (`quick3`) the
 * website synthesizes its Quick 3 self-check from. Every list is always
 * present (empty when the concept file carries no lines for it), so native
 * clients read absent fields as honest empty tabs.
 */
export const mobileTopicConceptExerciseSchema = z.object({
  question: z.string(),
  steps: z.array(z.string()),
  answer: z.string(),
});

export const mobileTopicConceptQuick3Schema = z.object({
  trap: z.string(),
  truth: z.string(),
  examRef: z.string(),
});

/**
 * One authored topic MCQ (`data.mcs[]` of the classified concept file — the
 * array the website's MCQ tab renders, `topic-vertical-notes.tsx`).
 * `answer` is kept verbatim (a letter A–H in the corpus schema, the correct
 * option's text in legacy files); the client resolves it to an index the
 * same way the web's `answerIndex` does. `explanation` is "" when the
 * authored item carries none.
 */
export const mobileTopicConceptMcsSchema = z.object({
  question: z.string(),
  options: z.array(z.string()),
  answer: z.string(),
  explanation: z.string(),
});

export const mobileTopicConceptResponseSchema = z.object({
  ok: z.literal(true),
  data: z.object({
    path: z.string().min(1),
    title: z.string(),
    topicSlug: z.string().min(1),
    unitSlug: z.string(),
    summary: z.string(),
    notes: z.array(z.string()),
    keyPoints: z.array(z.string()),
    importantConcepts: z.array(z.string()),
    importantNotes: z.array(z.string()),
    importantStatements: z.array(z.string()),
    specialNotes: z.array(z.string()),
    universalFacts: z.array(z.string()),
    confusion: z.array(z.string()),
    examShortTricks: z.array(z.string()),
    practiceQuestions: z.array(z.string()),
    exercises: z.array(mobileTopicConceptExerciseSchema),
    // The shipped corpus's authored step-by-step numerical problems
    // (`data.numericals[]`) — the website Numericals tab's "Additional
    // numerical" cards. Strings, verbatim (the corpus authors markdown/LaTeX).
    numericals: z.array(z.string()),
    // Authored formula lines (`data.formulas[]`) — the website's formula rows.
    formulas: z.array(z.string()),
    bounds: z.array(z.string()),
    examNotes: z.array(z.string()),
    related: z.array(z.string()),
    quick3: z.array(mobileTopicConceptQuick3Schema),
    // Authored topic MCQs (`mcs`), capped at the corpus schema's max (40).
    mcs: z.array(mobileTopicConceptMcsSchema).max(40),
  }),
});

/**
 * GET /api/mobile/notes/resources?class=&subject=&unit= — the documents
 * filed under ONE chapter (unit): platform docs, WebNotee exercises,
 * NepalEnotes / NoteSwift / Nepalieducate chapter PDFs — the mobile port
 * of the website's `getChapterDocs` (frontend/lib/streams/
 * chapter-resources.ts) plus the chapter-scoped stream entries its
 * Resources tab frames. Exact-chapter only (no borrowed subject
 * references); an unknown/unfiled unit is an honest empty list.
 */
export const mobileTopicResourceItemSchema = z.object({
  id: z.string().min(1),
  title: z.string(),
  url: z.string(),
  kind: z.string(),
  description: z.string(),
  source: z.string(),
  scope: z.enum(["chapter", "subject"]).default("chapter"),
});

export const mobileTopicResourcesResponseSchema = z.object({
  ok: z.literal(true),
  data: z.object({
    classSlug: z.string(),
    subjectSlug: z.string(),
    unitSlug: z.string(),
    items: z.array(mobileTopicResourceItemSchema),
  }),
});

/** GET /api/mobile/practice — cursor-paginated exam catalog. */
export const mobileExamItemSchema = z.object({
  slug: z.string().min(1),
  title: z.string().min(1),
  durationMin: z.number().int().nonnegative(),
  questionCount: z.number().int().nonnegative(),
});

export const mobilePracticeResponseSchema = z.object({
  ok: z.literal(true),
  data: cursorPageSchema(mobileExamItemSchema),
});

/** GET /api/mobile/community — cursor-paginated public post list. */
export const mobileCommunityPostSchema = z.object({
  id: z.string().min(1),
  authorId: z.string().min(1),
  title: z.string().min(1),
  body: z.string(),
  category: z.string(),
  kind: z.string(),
  createdAt: z.string().min(1),
  updatedAt: z.string().min(1),
});

export const mobileCommunityResponseSchema = z.object({
  ok: z.literal(true),
  data: cursorPageSchema(mobileCommunityPostSchema),
});

/** GET /api/mobile/pyqs — cursor-paginated PYQ catalog (plus tier, like /pyqs). */
export const mobilePyqItemSchema = z.object({
  id: z.string().min(1),
  class: z.string().min(1),
  subject: z.string().min(1),
  unit: z.string().nullable(),
  year: z.number().int().nullable(),
  title: z.string().min(1),
  questionCount: z.number().int().nonnegative(),
});

export const mobilePyqsResponseSchema = z.object({
  ok: z.literal(true),
  data: cursorPageSchema(mobilePyqItemSchema),
});

/** GET /api/mobile/pyqs/file — one PYQ entry's question lines. */
export const mobilePyqFileResponseSchema = z.object({
  ok: z.literal(true),
  data: z.object({
    path: z.string().min(1),
    title: z.string(),
    questions: z.array(z.string()),
  }),
});

/** GET /api/mobile/formulas — cursor-paginated formula-sheet catalog (plus tier). */
export const mobileFormulaItemSchema = z.object({
  id: z.string().min(1),
  class: z.string().min(1),
  subject: z.string().min(1),
  unit: z.string().nullable(),
  title: z.string().min(1),
  formulaCount: z.number().int().nonnegative(),
});

export const mobileFormulasResponseSchema = z.object({
  ok: z.literal(true),
  data: cursorPageSchema(mobileFormulaItemSchema),
});

/** GET /api/mobile/formulas/file — one formula sheet's formula lines. */
export const mobileFormulaFileResponseSchema = z.object({
  ok: z.literal(true),
  data: z.object({
    path: z.string().min(1),
    title: z.string(),
    formulas: z.array(z.string()),
  }),
});

/** GET /api/mobile/subject-bank — full website-equivalent subject study bank. */
export const paperGridSchema = z.object({
  totalMarks: z.number().optional(),
  source: z.string().optional(),
  units: z.array(z.object({
    unit: z.string(), verified: z.boolean().default(false),
    marks: z.number().optional(), marksEstimate: z.number().optional(),
    concepts: z.array(z.string()).default([]),
    cognitive: z.record(z.string(), z.number()).optional(),
    questionTypes: z.record(z.string(), z.number()).optional(),
  })),
});

export const mobileSubjectBankResponseSchema = z.object({
  ok: z.literal(true),
  data: z.object({
    grid: paperGridSchema.optional(),
    theory: z.array(
      z.object({
        title: z.string(),
        notes: z.array(z.string()),
        detail: z.string().optional(),
      }),
    ),
    pyqs: z.array(
      z.object({
        year: z.number().int(),
        title: z.string(),
        examSource: z.string(),
        units: z.array(z.string()),
        questions: z.array(
          z.object({
            question: z.string(),
            unit: z.string().optional(),
            group: z.string().optional(),
            rubric: z.array(z.string()).optional(),
            marks: z.string().optional(),
            solution: z.string().optional(),
          }),
        ),
      }),
    ),
    drills: z.array(
      z.object({
        id: z.string().min(1),
        question: z.string(),
        solution: z.string().optional(),
        concept: z.string().optional(),
        unit: z.string(),
        marks: z.string().optional(),
        kind: z.enum(["concept", "practical"]),
      }),
    ),
  }),
});

/** GET /api/v2/meta */
export const apiV2MetaSchema = z.object({
  apiVersion: z.literal(2),
  stable: z.boolean(),
  legacyBase: z.literal("/api"),
  deprecated: z.array(z.string()),
  requirements: appRequirementsSchema,
});