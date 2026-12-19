import { describe, it, expect } from "vitest";
import {
  getUnit,
  LEGACY_DB_CHAPTER_SLUGS,
  resolveUnitIdFromChapterSlug,
} from "@/features/syllabus/queries";
import { getSyllabusByClass } from "@/lib/core/syllabus";

/**
 * Exhaustive regression suite ensuring every live DB chapter slug (across Class
 * 11 & Class 12 physics, chemistry, mathematics, and biology), every canonical
 * syllabus unit id, and positional legacy `unit-N` slugs resolve deterministically
 * to a real syllabus unit without 404ing.
 */
const LIVE_DB_CHAPTERS: Array<{
  classSlug: string;
  subjectSlug: string;
  slugs: string[];
}> = [
  {
    classSlug: "class-11-notes",
    subjectSlug: "physics",
    slugs: [
      "physical-world",
      "kinematics",
      "laws-of-motion",
      "work-energy-power",
      "system-of-particles",
      "rotational-motion",
      "gravitation",
      "properties-of-matter",
      "thermodynamics",
      "kinetic-theory",
      "oscillations-waves",
    ],
  },
  {
    classSlug: "class-11-notes",
    subjectSlug: "chemistry",
    slugs: [
      "some-basic-concepts",
      "structure-of-atom",
      "classification-elements",
      "chemical-bonding",
      "thermodynamics-chem",
      "equilibrium",
      "redox-reactions",
      "hydrogen",
      "s-block",
      "organic-chemistry-basic",
      "hydrocarbons",
    ],
  },
  {
    classSlug: "class-11-notes",
    subjectSlug: "mathematics",
    slugs: [
      "statistical-methods",
      "sets",
      "complex-numbers",
      "quadratic-equation",
      "permutation-combination",
      "sequence-series",
      "binomial-theorem",
      "mathematical-induction",
      "linear-inequalities",
      "straight-lines",
      "limits-derivatives",
      "test-slug-with-hyphens",
    ],
  },
  {
    classSlug: "class-11-notes",
    subjectSlug: "biology",
    slugs: [
      "the-living-world",
      "biological-classification",
      "plant-kingdom",
      "animal-kingdom",
      "morphology-flowering-plants",
      "anatomy-flowering-plants",
      "cell-structure",
      "plant-physiology",
    ],
  },
  {
    classSlug: "class-12-notes",
    subjectSlug: "physics",
    slugs: [
      "electrostatics",
      "capacitors",
      "current-electricity",
      "moving-charges-magnetism",
      "magnetism-matter",
      "em-induction",
      "alternating-current",
      "em-waves",
      "ray-optics",
      "wave-optics",
      "dual-nature",
      "atoms-nuclei",
      "semiconductors",
    ],
  },
  {
    classSlug: "class-12-notes",
    subjectSlug: "chemistry",
    slugs: [
      "solid-state",
      "solutions",
      "electrochemistry",
      "chemical-kinetics",
      "chemistry-in-everyday-life",
      "general-strategy-organics",
      "haloalkanes-haloarenes",
      "alcohols-phenols-ethers",
      "aldehydes-ketones-acids",
      "amines",
      "biomolecules",
      "polymers",
      "chemistry-neb",
    ],
  },
  {
    classSlug: "class-12-notes",
    subjectSlug: "mathematics",
    slugs: [
      "relations-functions",
      "inverse-trigonometric",
      "matrices",
      "determinants",
      "continuity-differentiability",
      "integrals",
      "dif-equations",
      "vector-algebra",
      "3d-geometry",
      "linear-programming",
      "probability",
    ],
  },
  {
    classSlug: "class-12-notes",
    subjectSlug: "biology",
    slugs: [
      "reproduction",
      "human-reproduction",
      "genetics-evolution",
      "human-health-disease",
      "microbes",
      "biotechnology",
      "ecology",
      "biology-neb",
    ],
  },
];

describe("resolveUnitIdFromChapterSlug", () => {
  it("resolves all 87 live DB chapter slugs to real syllabus units", () => {
    let total = 0;
    for (const { classSlug, subjectSlug, slugs } of LIVE_DB_CHAPTERS) {
      for (const slug of slugs) {
        total++;
        const resolved = resolveUnitIdFromChapterSlug(classSlug, subjectSlug, slug);
        expect(resolved, `${classSlug}/${subjectSlug}/${slug}`).not.toBeNull();
        const unit = getUnit(classSlug, subjectSlug, resolved!);
        expect(unit, `getUnit(${classSlug}, ${subjectSlug}, ${resolved})`).not.toBeNull();
      }
    }
    expect(total).toBe(87);
  });

  it("validates every entry in LEGACY_DB_CHAPTER_SLUGS exists in SYLLABUS", () => {
    for (const [classSlug, subjects] of Object.entries(LEGACY_DB_CHAPTER_SLUGS)) {
      for (const [subjectSlug, aliases] of Object.entries(subjects)) {
        for (const [dbSlug, canonicalId] of Object.entries(aliases)) {
          expect(
            getUnit(classSlug, subjectSlug, canonicalId),
            `${classSlug}/${subjectSlug}: ${dbSlug} -> ${canonicalId}`,
          ).not.toBeNull();
        }
      }
    }
  });

  it("resolves every canonical unit id for Class 11 & Class 12", () => {
    for (const classSlug of ["class-11-notes", "class-12-notes"]) {
      const cls = getSyllabusByClass(classSlug);
      expect(cls).toBeDefined();
      for (const subject of cls!.subjects) {
        for (const unit of subject.units) {
          expect(resolveUnitIdFromChapterSlug(classSlug, subject.slug, unit.id)).toBe(unit.id);
        }
      }
    }
  });

  it("resolves positional unit-N, hyphen/plural variants, and rejects unknowns", () => {
    expect(resolveUnitIdFromChapterSlug("class-11-notes", "physics", "unit-1")).toBe(
      "physical-quantities",
    );
    expect(resolveUnitIdFromChapterSlug("class-11-notes", "physics", "unit-8")).toBe("elasticity");
    expect(resolveUnitIdFromChapterSlug("class-11-notes", "physics", "properties-of-matter")).toBe(
      "elasticity",
    );
    expect(resolveUnitIdFromChapterSlug("class-11-notes", "chemistry", "structure-of-atom")).toBe(
      "atomic-structure",
    );
    expect(resolveUnitIdFromChapterSlug("class-12-notes", "chemistry", "electrochemistry")).toBe(
      "electro-chemistry",
    );
    expect(resolveUnitIdFromChapterSlug("class-12-notes", "biology", "biotechnology")).toBe(
      "biotechnology-principles",
    );

    expect(resolveUnitIdFromChapterSlug("class-11-notes", "physics", "")).toBeNull();
    expect(
      resolveUnitIdFromChapterSlug("class-11-notes", "physics", "totally-unknown-unit"),
    ).toBeNull();
    expect(resolveUnitIdFromChapterSlug("class-11-notes", "astrology", "unit-1")).toBeNull();
  });
});
