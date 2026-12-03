/**
 * NEB Curriculum Structure Types for Classes 6–10
 * 
 * Official Nepal Education Board Curriculum Framework (2076 BS)
 * Source: NEB published curriculum guides and CDC textbooks
 * 
 * This file provides TypeScript type definitions that can be used to
 * structure the NEB curriculum data for classes 6, 7, 8, 9, and 10.
 */

// ============================================================================
// UNIT STRUCTURE
// ============================================================================

export interface CurriculumTopic {
  /** Display title or description of the topic */
  title: string;
  /** Optional URL-safe slug for the topic */
  slug?: string;
  /** Number of teaching hours (if available) */
  hours?: number;
}

export interface CurriculumUnit {
  /** URL-safe slug for the unit (e.g., "biomolecules-and-cell-biology") */
  unitSlug: string;
  
  /** Official unit title from NEB curriculum */
  unitTitle: string;
  
  /** Teaching hours allocated to this unit */
  hours: number;
  
  /** Number of topics in this unit */
  topicCount: number;
  
  /** List of topic titles/descriptions (official NEB curriculum order) */
  sampleTopics: string[];
  
  /** Optional: Description or notes about the unit */
  description?: string;
  
  /** Optional: Whether this is a compulsory or optional unit */
  isCompulsory?: boolean;
  
  /** Optional: NEB curriculum year this unit was introduced */
  introducedIn?: number;
}

// ============================================================================
// SUBJECT STRUCTURE
// ============================================================================

export interface Subject {
  /** URL-safe slug for the subject (e.g., "biology-9", "english-10") */
  subjectSlug: string;
  
  /** Official subject name */
  subjectName: string;
  
  /** Teaching hours for the subject annually */
  hours: number;
  
  /** Whether subject is compulsory (required) or optional */
  isCompulsory: boolean;
  
  /** Description of the subject */
  description: string;
  
  /** Array of units in this subject, in official NEB curriculum order */
  units: CurriculumUnit[];
}

// ============================================================================
// CLASS/GRADE STRUCTURE
// ============================================================================

export interface ClassCurriculum {
  /** URL-safe slug for the class (e.g., "class-6", "class-10") */
  classSlug: string;
  
  /** Display name (e.g., "Class 6", "Class 10") */
  className: string;
  
  /** Numeric class level (6, 7, 8, 9, or 10) */
  classNumeral: number;
  
  /** NEB Bikram Sambat year this class curriculum was first introduced */
  introducedIn: number;
  
  /** Total teaching hours for the class annually */
  totalHours: number;
  
  /** Whether this is Secondary School Certificate (SSC) level */
  isSSC?: boolean;
  
  /** If SSC, which level (1 for Class 9 SSC I, 2 for Class 10 SSC II) */
  sscLevel?: 1 | 2;
  
  /** Description of the class level */
  description: string;
  
  /** Array of compulsory subjects, in official order */
  subjects: Subject[];
}

// ============================================================================
// FULL CURRICULUM STRUCTURE
// ============================================================================

export interface NEBCurriculum {
  /** Metadata about the curriculum */
  metadata: {
    source: string;
    framework: string;
    implementation: string;
    lastUpdated: string;
    description: string;
    note?: string;
  };
  
  /** Array of class curricula (Class 6–10) */
  classes: ClassCurriculum[];
}

// ============================================================================
// OPTIONAL: Flattened/Indexed Structures for Faster Access
// ============================================================================

/**
 * Flattened index for quick lookups: subject slug → subject data
 * Example: "nepali-9" → {subjectSlug: "nepali-9", ...}
 */
export type SubjectIndex = Record<string, Subject>;

/**
 * Flattened index for quick lookups: class slug → class data
 * Example: "class-10" → {classSlug: "class-10", ...}
 */
export type ClassIndex = Record<string, ClassCurriculum>;

/**
 * Unit finder: given a class slug and subject slug, return the subject data
 * Example: ("class-10", "mathematics-10") → Subject data with all units
 */
export type UnitFinder = (
  classSlug: string,
  subjectSlug: string
) => Subject | undefined;

// ============================================================================
// HELPER: Creating Indexes from Curriculum Data
// ============================================================================

export function createSubjectIndex(curriculum: NEBCurriculum): SubjectIndex {
  const index: SubjectIndex = {};
  curriculum.classes.forEach((classData) => {
    classData.subjects.forEach((subject) => {
      index[subject.subjectSlug] = subject;
    });
  });
  return index;
}

export function createClassIndex(curriculum: NEBCurriculum): ClassIndex {
  const index: ClassIndex = {};
  curriculum.classes.forEach((classData) => {
    index[classData.classSlug] = classData;
  });
  return index;
}

export function createUnitFinder(curriculum: NEBCurriculum): UnitFinder {
  return (classSlug, subjectSlug) => {
    const classData = curriculum.classes.find(
      (c) => c.classSlug === classSlug
    );
    if (!classData) return undefined;
    return classData.subjects.find((s) => s.subjectSlug === subjectSlug);
  };
}

// ============================================================================
// SCHEMA: Validation Helpers (optional Zod or other schema validation)
// ============================================================================

/**
 * Example of how to validate data matches the structure:
 * You can use Zod, io-ts, or similar libraries to validate at runtime.
 * 
 * Example with Zod:
 * 
 * import { z } from 'zod';
 * 
 * const UnitSchema = z.object({
 *   unitSlug: z.string(),
 *   unitTitle: z.string(),
 *   hours: z.number().min(0),
 *   topicCount: z.number().min(1),
 *   sampleTopics: z.array(z.string()),
 * });
 * 
 * const SubjectSchema = z.object({
 *   subjectSlug: z.string(),
 *   subjectName: z.string(),
 *   hours: z.number().min(0),
 *   isCompulsory: z.boolean(),
 *   description: z.string(),
 *   units: z.array(UnitSchema),
 * });
 * 
 * const ClassCurriculumSchema = z.object({
 *   classSlug: z.string(),
 *   className: z.string(),
 *   classNumeral: z.number().min(6).max(10),
 *   introducedIn: z.number().min(2075),
 *   totalHours: z.number().min(1000),
 *   isSSC: z.boolean().optional(),
 *   sscLevel: z.union([z.literal(1), z.literal(2)]).optional(),
 *   description: z.string(),
 *   subjects: z.array(SubjectSchema),
 * });
 * 
 * const NEBCurriculumSchema = z.object({
 *   metadata: z.object({
 *     source: z.string(),
 *     framework: z.string(),
 *     implementation: z.string(),
 *     lastUpdated: z.string(),
 *     description: z.string(),
 *     note: z.string().optional(),
 *   }),
 *   classes: z.array(ClassCurriculumSchema),
 * });
 */

// ============================================================================
// USAGE EXAMPLES
// ============================================================================

/**
 * Example 1: Access Class 10 Mathematics curriculum
 * 
 * ```typescript
 * import curriculumData from './NEB_CURRICULUM_STRUCTURE.json';
 * const curriculum: NEBCurriculum = curriculumData;
 * 
 * const class10 = curriculum.classes.find(c => c.classSlug === 'class-10');
 * const mathSubject = class10?.subjects.find(s => s.subjectSlug === 'mathematics-10');
 * const trigonometryUnit = mathSubject?.units.find(
 *   u => u.unitSlug === 'trigonometric-ratios-identities'
 * );
 * 
 * console.log(trigonometryUnit?.sampleTopics);
 * ```
 */

/**
 * Example 2: List all subjects for Class 9
 * 
 * ```typescript
 * const class9 = curriculum.classes.find(c => c.classSlug === 'class-9');
 * const subjects = class9?.subjects.map(s => ({
 *   name: s.subjectName,
 *   slug: s.subjectSlug,
 *   hours: s.hours,
 *   compulsory: s.isCompulsory,
 * }));
 * ```
 */

/**
 * Example 3: Get all units in a subject
 * 
 * ```typescript
 * const nep9 = curriculum.classes
 *   .find(c => c.classSlug === 'class-9')
 *   ?.subjects.find(s => s.subjectSlug === 'nepali-9');
 * 
 * const units = nep9?.units.map(u => ({
 *   title: u.unitTitle,
 *   hours: u.hours,
 *   topicCount: u.topicCount,
 * }));
 * ```
 */

// ============================================================================
// CLASS/SUBJECT SLUG REGISTRY
// ============================================================================

/**
 * Official subject slugs by class (for easy reference and validation)
 */
export const NEBSubjectSlugs = {
  "class-6": [
    "nepali-6",
    "english-6",
    "mathematics-6",
    "science-6",
    "social-studies-6",
  ],
  "class-7": [
    "nepali-7",
    "english-7",
    "mathematics-7",
    "science-7",
    "social-studies-7",
  ],
  "class-8": [
    "nepali-8",
    "english-8",
    "mathematics-8",
    "science-8",
    "social-studies-8",
  ],
  "class-9": [
    "nepali-9",
    "english-9",
    "mathematics-9",
    "science-9",
    "social-studies-9",
  ],
  "class-10": [
    "nepali-10",
    "english-10",
    "mathematics-10",
    "science-10",
    "social-studies-10",
  ],
} as const;

export type ClassSlug = keyof typeof NEBSubjectSlugs;
export type SubjectSlug = typeof NEBSubjectSlugs[ClassSlug][number];

// ============================================================================
// UNIT SLUG REGISTRY (Sample for quick reference)
// ============================================================================

/**
 * Example unit slugs (for validation and documentation)
 * Note: This is not exhaustive; refer to the full JSON for complete list
 */
export const NEBUnitSlugs = {
  "mathematics-10": [
    "sets-functions",
    "arithmetic-geometric-sequences",
    "trigonometric-ratios-identities",
    "trigonometric-functions-equations",
    "coordinate-geometry-10",
    "lines-angles-2d",
    "circles-10",
    "statistics-10",
    "probability-10",
    "vectors-10",
  ],
  "science-9": [
    "matter-9",
    "acids-bases-salts-9",
    "metals-nonmetals-9",
    "carbon-compounds",
    "classification-elements",
    "motion-9",
    "heat-9",
    "light-9",
    "sound-9",
    "electricity-9",
    "magnetism-9",
    "current-electricity",
    "cell-9",
    "reproduction-9",
    "respiration-circulation-9",
    "nervous-system",
  ],
  // ... add more as needed
} as const;

// ============================================================================
// EXPORT ALL TYPES
// ============================================================================

export type {
  CurriculumTopic,
  CurriculumUnit,
  Subject,
  ClassCurriculum,
  NEBCurriculum,
  SubjectIndex,
  ClassIndex,
  UnitFinder,
};
