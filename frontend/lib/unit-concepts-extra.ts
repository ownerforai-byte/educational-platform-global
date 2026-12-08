/**
 * Concept packs authored outside the main registry file.
 *
 * `visual-concept-map.tsx` spreads EXTRA_UNIT_CONCEPTS into UNIT_CONCEPTS and
 * EXTRA_UNIT_SUBJECTS into UNIT_SUBJECTS, so a pack here behaves exactly like
 * one written inline. Packs are split into their own modules per subject batch
 * to keep each file reviewable and to let separate authors work without
 * touching the same file.
 *
 * Rules for every entry (same as the inline registry):
 *  - the unit id is an exact syllabus unit id
 *  - annotations are 5 labelled chips with NEB/CEE-style exam notes
 *  - branches are 2-3, each sub-branch holding 2-3 leaves; leaf examFacts are
 *    short NEB-answer-style lines (formula + what to state)
 *  - every leaf id has a depth pack in a mindmap-depth-* module
 */

import type { UnitConcept } from "./unit-concept-kit";
import { CLASS11_PHYSICS_B, CLASS11_PHYSICS_B_SUBJECTS } from "./unit-concepts-c11-physics-b";
import { CLASS11_PHYSICS_C, CLASS11_PHYSICS_C_SUBJECTS } from "./unit-concepts-c11-physics-c";
import { CONCEPTS as C11_C2, SUBJECTS as C11_C2_SUBJECTS, DEPTH as C11_C2_DEPTH } from "./unit-concepts-c11-physics-c2";
import { CLASS11_CHEMISTRY_A, CLASS11_CHEMISTRY_A_SUBJECTS } from "./unit-concepts-c11-chemistry-a";

export const EXTRA_UNIT_CONCEPTS: Record<string, UnitConcept> = {
  ...CLASS11_PHYSICS_B,
  ...CLASS11_PHYSICS_C,
  ...C11_C2,
  ...CLASS11_CHEMISTRY_A,
};

export const EXTRA_UNIT_SUBJECTS: Record<string, string> = {
  ...CLASS11_PHYSICS_B_SUBJECTS,
  ...CLASS11_PHYSICS_C_SUBJECTS,
  ...C11_C2_SUBJECTS,
  ...CLASS11_CHEMISTRY_A_SUBJECTS,
};

export const EXTRA_UNIT_DEPTH = { ...C11_C2_DEPTH };
