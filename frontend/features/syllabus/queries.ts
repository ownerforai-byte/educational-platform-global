import {
  getSyllabusByClass,
  getSubjectSyllabus,
  getUnitTopicEntries,
  getTopicEntryBySlug,
  type SyllabusTopicEntry,
} from "@/lib/core/syllabus";
import { getExerciseTypes } from "./exercise-types";
import type { UnitVM } from "./types";
import {
  parseSubjectParams,
  parseUnitParams,
  parseTopicParams,
} from "./schema";

export function listSubjects(classSlug: string): { slug: string; name: string }[] {
  return (
    getSyllabusByClass(classSlug)?.subjects.map((s) => ({
      slug: s.slug,
      name: s.name,
    })) ?? []
  );
}

export function getSubjectNav(
  classSlug: string,
  subjectSlug: string,
): {
  subject: ReturnType<typeof getSubjectSyllabus>;
  units: UnitVM[];
} {
  // Reject a malformed subject slug before it reaches the data layer; an
  // invalid one resolves to the same "no subject, no units" the caller already
  // handles for an unknown slug.
  if (!parseSubjectParams({ subject: subjectSlug })) {
    return { subject: undefined, units: [] };
  }
  const subject = getSubjectSyllabus(classSlug, subjectSlug);
  const units: UnitVM[] = subject
    ? subject.units.map((u) => ({
        id: u.id,
        title: u.title,
        topics: u.topics,
        topicEntries: getUnitTopicEntries(u),
        ...(typeof u.hours === "number" ? { hours: u.hours } : {}),
        ...(typeof u.introducedIn === "number" ? { introducedIn: u.introducedIn } : {}),
      }))
    : [];
  return { subject, units };
}

export function getUnit(
  classSlug: string,
  subjectSlug: string,
  unitId: string,
): UnitVM | null {
  if (!parseUnitParams({ subject: subjectSlug, unit: unitId })) return null;
  const { units } = getSubjectNav(classSlug, subjectSlug);
  return units.find((u) => u.id === unitId) ?? null;
}

export function getUnitTopic(
  classSlug: string,
  subjectSlug: string,
  unitId: string,
  topicSlug: string,
): { unit: UnitVM; topic: SyllabusTopicEntry } | null {
  if (!parseTopicParams({ subject: subjectSlug, unit: unitId, topicSlug })) return null;
  const unit = getUnit(classSlug, subjectSlug, unitId);
  if (!unit) return null;
  const topic = getTopicEntryBySlug(
    { id: unit.id, title: unit.title, topics: unit.topics, hours: unit.hours },
    topicSlug,
  );
  if (!topic) return null;
  return { unit, topic };
}

/**
 * Legacy DB / CBSE-named chapter slugs that exist in the `chapters` table
 * (returned by `/api/mobile/units`) mapped to their canonical NEB syllabus unit
 * id in `frontend/lib/core/syllabus.ts`.
 */
export const LEGACY_DB_CHAPTER_SLUGS: Record<
  string,
  Record<string, Record<string, string>>
> = {
  "class-11-notes": {
    physics: {
      "physical-world": "physical-quantities",
      "laws-of-motion": "dynamics",
      "work-energy-power": "work-energy-and-power",
      "system-of-particles": "dynamics",
      "rotational-motion": "circular-motion",
      "properties-of-matter": "elasticity",
      thermodynamics: "heat-and-temperature",
      "kinetic-theory": "ideal-gas",
      "oscillations-waves": "circular-motion",
    },
    chemistry: {
      "some-basic-concepts": "foundation-and-fundamentals",
      "structure-of-atom": "atomic-structure",
      "classification-elements": "classification-of-elements-and-periodic-table",
      "chemical-bonding": "chemical-bonding-and-shapes-of-molecules",
      "thermodynamics-chem": "states-of-matter",
      equilibrium: "chemical-equilibrium",
      "redox-reactions": "oxidation-and-reduction",
      hydrogen: "chemistry-of-non-metals",
      "s-block": "chemistry-of-metals",
      "organic-chemistry-basic": "basic-concept-of-organic-chemistry",
    },
    mathematics: {
      "statistical-methods": "statistics-and-probability",
      sets: "algebra",
      "complex-numbers": "algebra",
      "quadratic-equation": "algebra",
      "permutation-combination": "algebra",
      "sequence-series": "algebra",
      "binomial-theorem": "algebra",
      "mathematical-induction": "algebra",
      "linear-inequalities": "algebra",
      "straight-lines": "analytic-geometry",
      "limits-derivatives": "calculus",
      "test-slug-with-hyphens": "algebra",
    },
    biology: {
      "the-living-world": "introduction-to-biology",
      "biological-classification": "introductory-microbiology",
      "plant-kingdom": "floral-diversity",
      "animal-kingdom": "faunal-diversity",
      "morphology-flowering-plants": "floral-diversity",
      "anatomy-flowering-plants": "floral-diversity",
      "cell-structure": "biomolecules-and-cell-biology",
      "plant-physiology": "vegetation",
    },
  },
  "class-12-notes": {
    physics: {
      capacitors: "electrostatics",
      "moving-charges-magnetism": "magnetism-and-magnetic-effect",
      "magnetism-matter": "magnetism-and-magnetic-effect",
      "em-induction": "electromagnetic-induction",
      "em-waves": "wave-optics",
      "dual-nature": "modern-physics",
      "atoms-nuclei": "modern-physics",
      semiconductors: "modern-physics",
    },
    chemistry: {
      "solid-state": "solutions",
      electrochemistry: "electro-chemistry",
      "general-strategy-organics": "general-and-organic-fundamentals",
      "haloalkanes-haloarenes": "hydrocarbons",
      "aldehydes-ketones-acids": "aldehydes-ketones-carboxylic-acids",
      polymers: "chemistry-in-everyday-life",
      "chemistry-neb": "chemistry-of-element",
    },
    mathematics: {
      "relations-functions": "limits-and-continuity",
      "inverse-trigonometric": "differentiation",
      matrices: "linear-programming",
      determinants: "linear-programming",
      "continuity-differentiability": "limits-and-continuity",
      integrals: "integration",
      "dif-equations": "differential-equations",
      "3d-geometry": "three-dimensional-geometry",
    },
    biology: {
      reproduction: "heredity-and-evolution",
      "human-reproduction": "heredity-and-evolution",
      "genetics-evolution": "heredity-and-evolution",
      "human-health-disease": "human-health-and-diseases",
      microbes: "microbes-in-human-welfare",
      biotechnology: "biotechnology-principles",
      ecology: "organisms-and-environment",
      "biology-neb": "biodiversity-and-conservation",
    },
  },
};

const STOP_WORDS = new Set([
  "and",
  "of",
  "the",
  "in",
  "to",
  "for",
  "a",
  "an",
  "with",
  "its",
  "on",
  "at",
  "by",
]);

function normalizeLooseAlnum(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9\u0900-\u097f]+/g, "");
}

function tokenizeChapterSlug(value: string): string[] {
  return value
    .toLowerCase()
    .split(/[^a-z0-9\u0900-\u097f]+/)
    .filter((token) => token.length > 0 && !STOP_WORDS.has(token));
}

function safeDecodeSegment(segment: string): string {
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
}

/**
 * Resolve a syllabus unit id from a chapter URL segment.
 *
 * The `/levels/.../chapters/[chapterSlug]` tree historically linked chapters as
 * `unit-1`, `unit-2`, ... while legacy DB rows carry shorter or CBSE-named
 * chapter slugs (e.g. `properties-of-matter`, `structure-of-atom`,
 * `chemical-bonding`) and the canonical notes tree links the real unit id
 * (e.g. `biomolecules-and-cell-biology`). Accept all deterministic forms so
 * neither web links nor native embeds 404.
 * Returns `null` for unknown slugs or classes outside the `*-notes` tracks.
 */
export function resolveUnitIdFromChapterSlug(
  classSlug: string,
  subjectSlug: string,
  chapterSlug: string,
): string | null {
  const subject = getSubjectSyllabus(classSlug, subjectSlug);
  if (!subject) return null;

  const decoded = safeDecodeSegment(chapterSlug).trim();
  if (!decoded) return null;
  const raw = decoded.toLowerCase();

  // 1. Exact unit id match (preserving Unicode case/normalization).
  const exact = subject.units.find((u) => u.id === decoded || u.id === raw);
  if (exact) return exact.id;

  // 2. Legacy positional `unit-N` route segment.
  const legacy = /^unit-(\d+)$/.exec(raw);
  if (legacy) {
    const index = Number(legacy[1]) - 1;
    return subject.units[index]?.id ?? null;
  }

  // 3. Explicit legacy DB chapter slug alias table.
  const aliased = LEGACY_DB_CHAPTER_SLUGS[classSlug]?.[subjectSlug]?.[raw];
  if (aliased && subject.units.some((u) => u.id === aliased)) {
    return aliased;
  }

  // 4. Loose alphanumeric exact or unique prefix match against id / title.
  const wanted = normalizeLooseAlnum(decoded);
  if (wanted) {
    const exactLoose = subject.units.find(
      (u) => normalizeLooseAlnum(u.id) === wanted || normalizeLooseAlnum(u.title) === wanted,
    );
    if (exactLoose) return exactLoose.id;

    if (wanted.length >= 4) {
      const prefixHits = subject.units.filter((u) => {
        const haveId = normalizeLooseAlnum(u.id);
        return haveId.startsWith(wanted) || wanted.startsWith(haveId);
      });
      if (prefixHits.length === 1) return prefixHits[0].id;
    }
  }

  // 5. Unique token-subset match across id + title (requires >= 2 content tokens).
  const tokens = tokenizeChapterSlug(decoded);
  if (tokens.length >= 2) {
    const tokenHits = subject.units.filter((u) => {
      const hay = new Set(tokenizeChapterSlug(`${u.id} ${u.title}`));
      return tokens.every((t) => hay.has(t));
    });
    if (tokenHits.length === 1) return tokenHits[0].id;
  }

  return null;
}

// PHASE 4.1: full param enumeration for generateStaticParams — the corpus is
// finite and comes entirely from the local syllabus modules, so every valid
// slug can be prerendered at build (with dynamicParams=false those routes
// have no on-demand fallback path).

export function listUnitParams(
  classSlug: string,
): { subject: string; unit: string }[] {
  return listSubjects(classSlug).flatMap((s) =>
    getSubjectNav(classSlug, s.slug).units.map((u) => ({
      subject: s.slug,
      unit: u.id,
    })),
  );
}

export function listTopicParams(
  classSlug: string,
): { subject: string; unit: string; topicSlug: string }[] {
  return listUnitParams(classSlug).flatMap(({ subject, unit }) => {
    const data = getUnit(classSlug, subject, unit);
    return data
      ? data.topicEntries.map((t) => ({ subject, unit, topicSlug: t.slug }))
      : [];
  });
}

export function listExerciseTypeParams(
  classSlug: string,
): { subject: string; unit: string; topicSlug: string; exerciseType: string }[] {
  return listTopicParams(classSlug).flatMap(({ subject, unit, topicSlug }) =>
    getExerciseTypes(subject).map((et) => ({
      subject,
      unit,
      topicSlug,
      exerciseType: et.id,
    })),
  );
}
