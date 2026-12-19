import { existsSync } from "fs";
import { readFile } from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import { Router, Request } from "express";
import { supabaseAdmin } from "../../db/supabase";
import {
  CONTENT_CACHE_TTL_MS,
  CONTENT_CDN_CACHE_CONTROL,
  contentCache,
} from "../../lib/cache.js";
import { serverError } from "../../middleware/error-handler";
import { sendError } from "../../lib/response.js";
import { mobileUnitsResponseSchema } from "../contracts/public-schemas.js";

/**
 * GET /api/mobile/units?subject=<slug>[&class=<classSlug>] — the units of one
 * subject for the native syllabus drill-down (class → subject → unit → topic
 * reader).
 *
 * REUSE (docs/api/mobile-syllabus-notes.md): the rows come from the same
 * `chapters` / `topics` tables the website content routes serve, through the
 * shared content cache. The mobile shape is compact (id/slug/title/order +
 * a topicCount badge, plus additive topics/hours — see below) and scoped to
 * a single subject so the app pulls one subtree at a time instead of the
 * whole curriculum.
 *
 * CLASS SCOPE (Wave 1 batch B fix): the `class` query parameter is optional
 * and ADDITIVE. mathematics, english and nepali exist in BOTH class tracks,
 * so a slug-only lookup cannot tell `class-11-notes/mathematics` from its
 * class-12 sibling — the website resolves these through
 * `getSubjectSyllabus(classSlug, subjectSlug)` (subject row scoped by class).
 * The param accepts either the class dir (`class-11`) or the track slug
 * (`class-11-notes`); the subject is then matched within that class. Omit it
 * and the legacy slug-only behaviour (first active match) is unchanged —
 * existing callers keep working.
 *
 * TOPICS/HOURS ENRICHMENT (native study parity audit fix #1): each unit now
 * also carries `topics: [{slug, title, order}]` plus `hours` /
 * `introducedIn` when the web syllabus source has them. Slug generation is
 * an exact port of the website's `slugifySyllabusTopic` +
 * `getUnitTopicEntries` dedupe (frontend/lib/core/syllabus.ts), because the
 * web topic route is static-params-only — any other slug 404s there.
 *
 * SOURCE OF TRUTH for topics/hours: the SAME `SYLLABUS` data the website
 * chapter pages read server-side (frontend/features/syllabus/queries.ts
 * `getUnit`/`getSubjectNav` over frontend/lib/core/syllabus.ts), joined to
 * the DB chapter by `slug === unit.id` within the resolved class+subject.
 * The backend cannot IMPORT that module (tsconfig rootDir is `src`, and the
 * backend deploy bundles — infra/docker/Dockerfile.backend and the
 * functions-api staging in firebase/functions-api/scripts/build.mjs —
 * contain no frontend/lib), so the file is read and parsed at runtime when
 * present (monorepo deployments), mirroring the line parser in
 * scripts/build-note-interfaces.mjs. When the file is absent (bundled
 * deployments) the enrichment degrades to the DB `topics` rows this route
 * already queries for `topicCount` — real titles, slugified the same way —
 * and hours/introducedIn are simply omitted. Never fabricated.
 *
 * ADDITIVE: no existing /api/* response shape is touched.
 */
const router = Router();

/** One unit of the parsed web SYLLABUS source (frontend/lib/core/syllabus.ts). */
interface SyllabusUnitSource {
  id: string;
  hours: number | null;
  introducedIn: number | null;
  topics: string[];
}

interface SyllabusClassSource {
  slug: string;
  subjects: Array<{ slug: string; units: SyllabusUnitSource[] }>;
}

/**
 * Exact port of `slugifySyllabusTopic` (frontend/lib/core/syllabus.ts):
 * lowercase → NFKD → strip combining marks → every run of characters
 * outside [a-z0-9 + Devanagari] collapses to one dash (so an apostrophe
 * becomes a dash: "Newton's" → "newton-s") → trim dashes → 96-char cap →
 * "topic" when nothing survives. Devanagari is KEPT (Nepali topic slugs).
 */
function slugifySyllabusTopic(title: string): string {
  const slug = title
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\u0900-\u097f]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 96);
  return slug || "topic";
}

/**
 * Exact port of the unit-local dedupe in `getUnitTopicEntries`
 * (frontend/lib/core/syllabus.ts): the second topic that slugifies to an
 * already-used slug gets `-2`, `-3`, … in curriculum order.
 */
function unitTopicEntries(topics: string[]): Array<{ slug: string; title: string; order: number }> {
  const used = new Set<string>();
  return topics.map((title, index) => {
    const slug = slugifySyllabusTopic(title);
    let unique = slug;
    let n = 2;
    while (used.has(unique)) {
      unique = `${slug}-${n++}`;
    }
    used.add(unique);
    return { slug: unique, title, order: index + 1 };
  });
}

function unescapeSyllabusString(raw: string): string {
  try {
    return JSON.parse(`"${raw}"`) as string;
  } catch {
    return raw;
  }
}

/**
 * Parse the web `SYLLABUS` literal out of frontend/lib/core/syllabus.ts.
 * Line-based state machine mirroring `parseSyllabus` in
 * scripts/build-note-interfaces.mjs (the repo's existing reader for this
 * exact file shape), extended with `introducedIn`. Returns null when the
 * file is missing or yields no classes — callers then use the DB fallback.
 */
function parseSyllabusSource(text: string): SyllabusClassSource[] | null {
  const stack: string[] = [];
  const data: SyllabusClassSource[] = [];
  let curClass: SyllabusClassSource | null = null;
  let curSubj: SyllabusClassSource["subjects"][number] | null = null;
  let curUnit: SyllabusUnitSource | null = null;

  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();

    if (/^subjects:\s*\[/.test(line)) { stack.push("subjects"); continue; }
    if (/^units:\s*\[/.test(line)) { stack.push("units"); continue; }
    if (/^topics:\s*\[/.test(line)) {
      const inline = line.match(/^topics:\s*\[([\s\S]*?)\]\s*,?$/);
      if (line.endsWith("[")) stack.push("topics");
      else if (inline && curUnit) {
        for (const m of inline[1].matchAll(/"((?:[^"\\]|\\.)*)"/g)) {
          curUnit.topics.push(unescapeSyllabusString(m[1]));
        }
      }
      continue;
    }

    const top = stack[stack.length - 1];

    if (top === "topics") {
      if (line === "]," || line === "]") { stack.pop(); continue; }
      const m = line.match(/^"((?:[^"\\]|\\.)*)"\s*,?$/);
      if (m && curUnit) curUnit.topics.push(unescapeSyllabusString(m[1]));
      continue;
    }

    if (line === "]," || line === "]") { if (stack.length) stack.pop(); continue; }

    if (top === "subjects" || top === undefined) {
      const s = line.match(/^slug:\s*"([^"]+)"/);
      if (s) {
        if (top === "subjects" && curClass) {
          curSubj = { slug: s[1], units: [] };
          curClass.subjects.push(curSubj);
        } else {
          curClass = { slug: s[1], subjects: [] };
          data.push(curClass);
          curSubj = null;
        }
      }
    }

    if (top === "units" && curSubj) {
      const id = line.match(/^id:\s*"([^"]+)"/);
      if (id) {
        curUnit = { id: id[1], hours: null, introducedIn: null, topics: [] };
        curSubj.units.push(curUnit);
        continue;
      }
      const h = line.match(/^hours:\s*(\d+)/);
      if (h && curUnit && curUnit.hours == null) curUnit.hours = Number(h[1]);
      const iy = line.match(/^introducedIn:\s*(\d+)/);
      if (iy && curUnit && curUnit.introducedIn == null) curUnit.introducedIn = Number(iy[1]);
    }
  }
  return data.length > 0 ? data : null;
}

function syllabusSourceCandidates(): string[] {
  const candidates = [
    path.join(process.cwd(), "frontend", "lib", "core", "syllabus.ts"),
    path.join(process.cwd(), "..", "frontend", "lib", "core", "syllabus.ts"),
    path.join(process.cwd(), "..", "..", "frontend", "lib", "core", "syllabus.ts"),
  ];
  try {
    candidates.push(
      fileURLToPath(new URL("../../../../frontend/lib/core/syllabus.ts", import.meta.url)),
    );
  } catch {
    // Non-file module URL (bundled runtime): cwd candidates only.
  }
  return candidates;
}

function syllabusTreeJsonCandidates(): string[] {
  const candidates: string[] = [];
  try {
    candidates.push(fileURLToPath(new URL("./data/syllabus-tree.json", import.meta.url)));
  } catch {
    // Non-file module URL: cwd candidates below.
  }
  candidates.push(
    path.join(process.cwd(), "lib", "dist", "api", "mobile", "data", "syllabus-tree.json"),
    path.join(process.cwd(), "backend", "dist", "api", "mobile", "data", "syllabus-tree.json"),
    path.join(process.cwd(), "backend", "src", "api", "mobile", "data", "syllabus-tree.json"),
    path.join(process.cwd(), "src", "api", "mobile", "data", "syllabus-tree.json"),
  );
  return candidates;
}

function parseSyllabusTreeJson(text: string): SyllabusClassSource[] | null {
  try {
    const raw = JSON.parse(text) as unknown;
    const list = Array.isArray(raw)
      ? raw
      : raw && typeof raw === "object" && Array.isArray((raw as { classes?: unknown }).classes)
        ? (raw as { classes: unknown[] }).classes
        : null;
    if (!list) return null;
    const classes: SyllabusClassSource[] = [];
    for (const clsEntry of list) {
      if (!clsEntry || typeof clsEntry !== "object") continue;
      const clsObj = clsEntry as Record<string, unknown>;
      const clsSlug = typeof clsObj.slug === "string" ? clsObj.slug : "";
      if (!clsSlug) continue;
      const subjectsRaw = Array.isArray(clsObj.subjects) ? clsObj.subjects : [];
      const subjects: SyllabusClassSource["subjects"] = [];
      for (const subjEntry of subjectsRaw) {
        if (!subjEntry || typeof subjEntry !== "object") continue;
        const subjObj = subjEntry as Record<string, unknown>;
        const subjSlug = typeof subjObj.slug === "string" ? subjObj.slug : "";
        if (!subjSlug) continue;
        const unitsRaw = Array.isArray(subjObj.units) ? subjObj.units : [];
        const units: SyllabusUnitSource[] = [];
        for (const unitEntry of unitsRaw) {
          if (!unitEntry || typeof unitEntry !== "object") continue;
          const uObj = unitEntry as Record<string, unknown>;
          const id = typeof uObj.id === "string" ? uObj.id : "";
          if (!id) continue;
          units.push({
            id,
            hours: typeof uObj.hours === "number" ? uObj.hours : null,
            introducedIn: typeof uObj.introducedIn === "number" ? uObj.introducedIn : null,
            topics: Array.isArray(uObj.topics)
              ? uObj.topics.filter((t): t is string => typeof t === "string")
              : [],
          });
        }
        subjects.push({ slug: subjSlug, units });
      }
      classes.push({ slug: clsSlug, subjects });
    }
    return classes.length > 0 ? classes : null;
  } catch {
    return null;
  }
}

async function loadSyllabusSource(): Promise<SyllabusClassSource[] | null> {
  try {
    for (const candidate of syllabusSourceCandidates()) {
      if (!existsSync(candidate)) continue;
      const text = await readFile(candidate, "utf-8");
      const parsed = parseSyllabusSource(text);
      if (parsed) return parsed;
    }
  } catch {
    // Fall through to bundled syllabus-tree.json snapshot.
  }
  try {
    for (const candidate of syllabusTreeJsonCandidates()) {
      if (!existsSync(candidate)) continue;
      const text = await readFile(candidate, "utf-8");
      const parsed = parseSyllabusTreeJson(text);
      if (parsed) return parsed;
    }
  } catch {
    // Unreadable source: enrichment degrades to the DB fallback below.
  }
  return null;
}

/**
 * Legacy DB chapter slugs mapped to canonical NEB `SYLLABUS` unit IDs.
 * Mirrors `LEGACY_DB_CHAPTER_SLUGS` in `frontend/features/syllabus/queries.ts`.
 */
const LEGACY_DB_CHAPTER_SLUGS: Record<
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

/**
 * Resolve one DB chapter slug to its web SYLLABUS unit. Class-scoped calls
 * look inside that class track (`class-11` → `class-11-notes`, the website's
 * `getSubjectSyllabus(classSlug, subjectSlug)`); unscoped calls scan classes
 * in curriculum order (the website's `findSubjectBySlug` first match).
 */
/** Lowercase alphanumerics only, so "Chemical Bonding" == "chemical-bonding-and-shapes-of-molecules" prefix. */
const loose = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, "");

/**
 * Match one chapter to its syllabus unit. The DB chapter slug and the syllabus
 * unit id often differ ("chemical-bonding" vs
 * "chemical-bonding-and-shapes-of-molecules", "laws-of-motion" vs
 * "dynamics"), so after exact id and explicit legacy alias matching it tries
 * a loose exact/prefix match on unitId and chapterTitle. Ambiguous (two
 * candidates) is treated as no match - never a guess.
 */
function findSyllabusUnit(
  data: SyllabusClassSource[] | null,
  classDir: string,
  subjectSlug: string,
  unitId: string,
  chapterTitle = "",
): SyllabusUnitSource | undefined {
  if (!data) return undefined;
  const byLoose = (units: SyllabusUnitSource[], candidate: string) => {
    const wanted = loose(candidate);
    if (!wanted) return undefined;
    const exactLoose = units.find((u) => loose(u.id) === wanted);
    if (exactLoose) return exactLoose;
    if (wanted.length < 4) return undefined;
    const hits = units.filter((u) => {
      const have = loose(u.id);
      return have.startsWith(wanted) || wanted.startsWith(have);
    });
    return hits.length === 1 ? hits[0] : undefined;
  };
  const inClass = (cls: SyllabusClassSource) => {
    const units = cls.subjects.find((s) => s.slug === subjectSlug)?.units ?? [];
    if (units.length === 0) return undefined;
    const exact = units.find((u) => u.id === unitId);
    if (exact) return exact;
    const trackKey = cls.slug.endsWith("-notes") ? cls.slug : `${cls.slug}-notes`;
    const aliased = LEGACY_DB_CHAPTER_SLUGS[trackKey]?.[subjectSlug]?.[unitId.toLowerCase()];
    if (aliased) {
      const aliasHit = units.find((u) => u.id === aliased);
      if (aliasHit) return aliasHit;
    }
    return byLoose(units, unitId) ?? byLoose(units, chapterTitle);
  };
  if (classDir) {
    const cls =
      data.find((c) => c.slug === `${classDir}-notes`) ?? data.find((c) => c.slug === classDir);
    return cls ? inClass(cls) : undefined;
  }
  for (const cls of data) {
    const unit = inClass(cls);
    if (unit) return unit;
  }
  return undefined;
}

router.get("/", async (req: Request, res) => {
  const subjectSlug = typeof req.query.subject === "string" ? req.query.subject.trim() : "";
  if (!subjectSlug) {
    return sendError(res, "subject query parameter is required", 400);
  }

  // Optional class scope: `class-11-notes` (track slug) or `class-11` (the
  // manifest/DB class dir) both resolve to the same class row.
  const classParam = typeof req.query.class === "string" ? req.query.class.trim() : "";
  const classDir = classParam.replace(/-notes$/, "");

  try {
    // Legacy callers (no class param) keep the unscoped cache key; class-scoped
    // calls get their own entry so the two variants never cross-contaminate.
    const cacheKey = classDir
      ? `mobile-units:v2:c:${classDir}:${subjectSlug}`
      : `mobile-units:v2:${subjectSlug}`;
    const payload = await contentCache.getOrLoad(
      cacheKey,
      CONTENT_CACHE_TTL_MS,
      async () => {
        let classId: string | null = null;
        if (classDir) {
          const { data: classRows, error: classError } = await supabaseAdmin
            .from("classes")
            .select("id, slug")
            .eq("slug", classDir)
            .eq("is_active", true)
            .limit(1);

          if (classError) throw classError;
          const klass = classRows?.[0];
          // Unknown class → the same honest 404 contract as an unknown
          // subject, with its own message so clients can tell them apart.
          if (!klass) return { notFound: "class" as const };
          classId = klass.id;
        }

        const subjectQuery = supabaseAdmin
          .from("subjects")
          .select("id, slug, name")
          .eq("slug", subjectSlug)
          .eq("is_active", true);
        // Class-scoped lookups match the subject WITHIN the class track —
        // exactly the website's getSubjectSyllabus(classSlug, subjectSlug).
        const scopedQuery = classId
          ? subjectQuery.eq("class_id", classId)
          : subjectQuery;
        const { data: subjectRows, error: subjectError } = await scopedQuery.limit(1);

        if (subjectError) throw subjectError;
        const subject = subjectRows?.[0];
        if (!subject) return { notFound: "subject" as const };

        const { data: chapters, error: chaptersError } = await supabaseAdmin
          .from("chapters")
          .select("id, slug, title")
          .eq("subject_id", subject.id)
          .eq("is_active", true)
          .order("order", { ascending: true });

        if (chaptersError) throw chaptersError;

        const { data: topics, error: topicsError } = await supabaseAdmin
          .from("topics")
          .select("id, chapter_id, title")
          .eq("is_active", true)
          .order("order", { ascending: true });

        if (topicsError) throw topicsError;

        const counts = new Map<string, number>();
        const titlesByChapter = new Map<string, string[]>();
        for (const topic of topics ?? []) {
          counts.set(topic.chapter_id, (counts.get(topic.chapter_id) ?? 0) + 1);
          const title = typeof topic.title === "string" ? topic.title.trim() : "";
          if (title) {
            const list = titlesByChapter.get(topic.chapter_id) ?? [];
            list.push(title);
            titlesByChapter.set(topic.chapter_id, list);
          }
        }

        // Web SYLLABUS source for topics/hours (see header). Parsed once per
        // content-cache window, shared across subjects; null in bundles that
        // stage no frontend/lib — those units fall back to DB topic titles.
        const syllabusSource = await contentCache.getOrLoad(
          "mobile-units:syllabus-source:v1",
          CONTENT_CACHE_TTL_MS,
          loadSyllabusSource,
        );

        const units = (chapters ?? []).map((chapter, index) => {
          const sourceUnit = findSyllabusUnit(syllabusSource, classDir, subjectSlug, chapter.slug, chapter.title);
          const topicsForUnit = sourceUnit
            ? unitTopicEntries(sourceUnit.topics)
            : unitTopicEntries(titlesByChapter.get(chapter.id) ?? []);
          return {
            id: chapter.id,
            slug: chapter.slug,
            title: chapter.title,
            order: index + 1,
            topicCount: counts.get(chapter.id) ?? 0,
            topics: topicsForUnit,
            // The canonical website unit id this chapter resolved to. The
            // website's chapter and topic routes resolve units by exact id
            // (or legacy `unit-N`), so a DB slug like "classification-elements"
            // 404s on a URL built from it even though
            // "classification-of-elements-and-periodic-table" renders. The app
            // builds embed URLs from this, never from `slug`.
            ...(sourceUnit ? { syllabusId: sourceUnit.id } : {}),
            // Same conditional-spread shape as the website's getSubjectNav:
            // the key exists only when the web source carries the value.
            ...(sourceUnit && typeof sourceUnit.hours === "number"
              ? { hours: sourceUnit.hours }
              : {}),
            ...(sourceUnit && typeof sourceUnit.introducedIn === "number"
              ? { introducedIn: sourceUnit.introducedIn }
              : {}),
          };
        });

        return {
          subject: { id: subject.id, slug: subject.slug, name: subject.name },
          units,
        };
      },
    );

    if (!payload || "notFound" in payload) {
      return sendError(
        res,
        payload && payload.notFound === "class" ? "Class not found" : "Subject not found",
        404,
      );
    }

    res.setHeader("Cache-Control", CONTENT_CDN_CACHE_CONTROL);
    const body = { ok: true as const, data: payload };
    mobileUnitsResponseSchema.parse(body);
    return res.json(body);
  } catch (err) {
    return serverError(res, err);
  }
});

export default router;
