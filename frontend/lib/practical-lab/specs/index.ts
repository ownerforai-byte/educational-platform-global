/**
 * Registry of the per-experiment interactive practical labs.
 *
 * Every experiment on `/practical/<subject>/<experimentSlug>` looks its lab up
 * here by the same slug `experimentSlug()` produces from
 * `@/lib/practical-syllabus`. `scripts/ci/practical-lab-coverage.mjs` fails the
 * build gate if a routed experiment has no spec, so adding a new experiment
 * means adding its lab in the same commit.
 */

import type { PracticalLabSpec } from "../types";
import { PHYSICS_CLASS11_LABS } from "./physics-class11";
import { PHYSICS_CLASS12_LABS } from "./physics-class12";
import { CHEMISTRY_CLASS11_LABS_A } from "./chemistry-class11-a";
import { CHEMISTRY_CLASS11_LABS_B } from "./chemistry-class11-b";
import { CHEMISTRY_CLASS12_LABS } from "./chemistry-class12";
import { BIOLOGY_CLASS11_LABS } from "./biology-class11";
import { BIOLOGY_CLASS12_LABS_A } from "./biology-class12-a";
import { BIOLOGY_CLASS12_LABS_B } from "./biology-class12-b";
import { BIOLOGY_CLASS11_LABS_C } from "./biology-class11-c";
import { PHYSICS_CLASS11_LABS_B } from "./physics-class11-b";
import { CHEMISTRY_CLASS11_LABS_C } from "./chemistry-class11-c";

export const PRACTICAL_LABS: PracticalLabSpec[] = [
  ...PHYSICS_CLASS11_LABS,
  ...PHYSICS_CLASS12_LABS,
  ...CHEMISTRY_CLASS11_LABS_A,
  ...CHEMISTRY_CLASS11_LABS_B,
  ...CHEMISTRY_CLASS12_LABS,
  ...BIOLOGY_CLASS11_LABS,
  ...BIOLOGY_CLASS12_LABS_A,
  ...BIOLOGY_CLASS12_LABS_B,
  ...BIOLOGY_CLASS11_LABS_C,
  ...PHYSICS_CLASS11_LABS_B,
  ...CHEMISTRY_CLASS11_LABS_C,
];

const BY_SLUG = new Map(PRACTICAL_LABS.map((spec) => [spec.slug, spec]));

/** The interactive lab for one experiment slug, or null if it has none yet. */
export function getPracticalLab(slug: string): PracticalLabSpec | null {
  return BY_SLUG.get(slug) ?? null;
}

/** How many experiments currently have an interactive lab. */
export function practicalLabCount(): number {
  return PRACTICAL_LABS.length;
}
