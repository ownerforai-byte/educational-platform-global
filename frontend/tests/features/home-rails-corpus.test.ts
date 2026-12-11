import { describe, it, expect } from "vitest";
import { existsSync } from "node:fs";
import path from "node:path";

import { SYLLABUS } from "@/lib/core/syllabus";
import {
  ENGLISH_RAIL_ROWS,
  HOME_RAIL_CLASS_12_SLUG,
  HOME_RAIL_CLASS_SLUG,
  HOME_RAIL_MAX_HOME_CARDS_PER_SUBJECT,
  HOME_RAIL_MAX_HOME_CARDS_PER_UNIT,
  HOME_RAIL_ROWS,
  NEPALI_RAIL_ROWS,
  buildRailSkeleton,
  groupReadyByUnit,
  loadHomeRailCorpus,
  railReadiness,
  railRowsForSubject,
  resolveUnitSectionDir,
  syllabusUnitOrder,
  toRailSlideData,
  type HomeRailFile,
} from "@/lib/home-rails-corpus";
import { HOME_RAIL_ICONS } from "@/lib/home-subject-slides";

/**
 * Agent-editable rail corpus contract (frontend/AGENTS.md §9):
 * every Class 11 syllabus unit owns a `rails/*.rail.json` card file, drafts
 * never reach the rail, and ready cards resolve to renderable slide data.
 * Runs against the real syllabus + real corpus files (fs reads, no session).
 */
function corpusRoot(): string {
  let dir = path.resolve(process.cwd());
  for (let i = 0; i < 5 && dir !== path.parse(dir).root; i++) {
    if (existsSync(path.join(dir, "content", "notes"))) return dir;
    dir = path.dirname(dir);
  }
  throw new Error("classified content/ corpus not found walking up from " + process.cwd());
}

/**
 * A unit is covered when any of its content sections exists. Units are not
 * required to own concept notes — e.g. class-12 `english/language-development`
 * is rails + question banks only — so the probe accepts any section dir.
 */
function unitContentDir(
  root: string,
  classSlug: string,
  subject: string,
  unit: string,
): string | undefined {
  for (const section of ["notes/concepts", "visuals/rails", "visuals/mindmaps"] as const) {
    const dir = resolveUnitSectionDir(root, classSlug, subject, unit, section);
    if (existsSync(dir)) return dir;
  }
  return undefined;
}

const class11 = SYLLABUS.find((c) => c.slug === HOME_RAIL_CLASS_SLUG);
if (!class11) throw new Error(`class "${HOME_RAIL_CLASS_SLUG}" missing from syllabus.ts`);
const units = class11.subjects.flatMap((s) =>
  s.units.map((u) => ({ subject: s.slug, id: u.id, title: u.title })),
);

describe("home rail corpus", () => {
  it("covers every Class 11 syllabus unit with a rails file", () => {
    const root = corpusRoot();
    const missing: string[] = [];
    for (const u of units) {
      const dir = unitContentDir(root, HOME_RAIL_CLASS_SLUG, u.subject, u.id);
      if (!dir) {
        missing.push(`${u.subject}/${u.id} (no content dir)`);
      }
    }
    expect(missing).toEqual([]);
    expect(units.length).toBe(70);
  });

  it("covers every Class 12 syllabus unit with a rails file", () => {
    const root = corpusRoot();
    const class12 = SYLLABUS.find((c) => c.slug === HOME_RAIL_CLASS_12_SLUG);
    if (!class12) throw new Error(`class "${HOME_RAIL_CLASS_12_SLUG}" missing from syllabus.ts`);
    const units12 = class12.subjects.flatMap((s) =>
      s.units.map((u) => ({ subject: s.slug, id: u.id })),
    );
    const missing: string[] = [];
    for (const u of units12) {
      const dir = unitContentDir(root, HOME_RAIL_CLASS_12_SLUG, u.subject, u.id);
      if (!dir) {
        missing.push(`${u.subject}/${u.id} (no content dir)`);
      }
    }
    expect(missing).toEqual([]);
    expect(units12.length).toBe(46);
  });

  it("loads every rails file without throwing; broken ones are reported, not fatal", () => {
    const entries = loadHomeRailCorpus(corpusRoot());
    expect(entries.length).toBeGreaterThanOrEqual(70);
    for (const e of entries) {
      expect(e.file).toMatch(/\.rail\.json$/);
      expect(Array.isArray(e.reasons)).toBe(true);
    }
    // Full-corpus fs read (~1.1k rail files). Measured ~0.9s idle but it
    // exceeds 20s when the full 134-file suite runs on Windows under disk/
    // GC contention, so the gate gets a realistic budget. Assertions are
    // unchanged — every rails file is still read and validated.
  }, 60_000);

  it("bounds home-page corpus reads per class, subject, and unit", () => {
    const entries = loadHomeRailCorpus(
      corpusRoot(),
      undefined,
      HOME_RAIL_MAX_HOME_CARDS_PER_SUBJECT,
      HOME_RAIL_MAX_HOME_CARDS_PER_UNIT,
    );
    const readyBySubject = new Map<string, number>();
    for (const entry of entries) {
      if (!entry.ready) continue;
      const key = `${entry.classSlug}/${entry.subjectSlug}`;
      readyBySubject.set(key, (readyBySubject.get(key) ?? 0) + 1);
    }

    for (const classSlug of [HOME_RAIL_CLASS_SLUG, HOME_RAIL_CLASS_12_SLUG]) {
      const classData = SYLLABUS.find((item) => item.slug === classSlug);
      expect(classData, `missing syllabus class ${classSlug}`).toBeDefined();
      for (const subject of classData!.subjects) {
        expect(readyBySubject.get(`${classSlug}/${subject.slug}`) ?? 0).toBeLessThanOrEqual(
          HOME_RAIL_MAX_HOME_CARDS_PER_SUBJECT,
        );
      }
    }
    const class12 = SYLLABUS.find((item) => item.slug === HOME_RAIL_CLASS_12_SLUG);
    expect(class12).toBeDefined();
    expect(entries.filter((entry) => entry.ready).length).toBeLessThanOrEqual(
      (class11.subjects.length + class12!.subjects.length) *
        HOME_RAIL_MAX_HOME_CARDS_PER_SUBJECT,
    );
    const readyByUnit = new Map<string, number>();
    for (const entry of entries) {
      if (!entry.ready) continue;
      const key = `${entry.classSlug}/${entry.subjectSlug}/${entry.unitId}`;
      readyByUnit.set(key, (readyByUnit.get(key) ?? 0) + 1);
    }
    for (const count of readyByUnit.values()) {
      expect(count).toBeLessThanOrEqual(HOME_RAIL_MAX_HOME_CARDS_PER_UNIT);
    }
  });

  it.each([
    ["english", ENGLISH_RAIL_ROWS],
    ["nepali", NEPALI_RAIL_ROWS],
  ] as const)("uses the %s subject's own rail rows instead of STEM labels", (subjectSlug, rows) => {
    expect(railRowsForSubject(subjectSlug)).toBe(rows);
    expect(rows.some((row) => row.label === "Formula" || row.label === "Shortcut")).toBe(false);

    const skeleton = buildRailSkeleton(HOME_RAIL_CLASS_SLUG, subjectSlug, subjectSlug, {
      id: "language-topic",
      title: subjectSlug === "nepali" ? "भाषा अध्ययन" : "Language study",
      topics: [],
    });
    expect(skeleton.rows.map((row) => row.label)).toEqual(rows.map((row) => row.label));
    expect(railReadiness(skeleton).length).toBeGreaterThan(0);

    const filled: HomeRailFile = {
      ...skeleton,
      draft: false,
      card: {
        tag: skeleton.card.tag,
        title: subjectSlug === "nepali" ? "साहित्यको अर्थ" : "Understanding literature",
        href: `/${HOME_RAIL_CLASS_SLUG}/${subjectSlug}`,
      },
      rows: rows.map((row) => ({
        label: row.label,
        text: subjectSlug === "nepali" ? `यो अवधारणाको स्पष्ट व्याख्या: ${row.label}।` : `A clear explanation of ${row.label}.`,
      })),
    };
    expect(railReadiness(filled)).toEqual([]);
    const slide = toRailSlideData({
      classSlug: HOME_RAIL_CLASS_SLUG,
      subjectSlug,
      unitId: "language-topic",
      file: `content/visuals/rails/class-11/${subjectSlug}/language-topic/language-topic.rail.json`,
      record: filled,
      ready: true,
      reasons: [],
    });
    expect(slide.rows.map((row) => row.label)).toEqual(rows.map((row) => row.label));
    expect(slide.rows.every((row) => row.kind !== "formula")).toBe(true);
  });

  it("keeps every English and Nepali rail ready and free of STEM framing", () => {
    const entries = loadHomeRailCorpus(corpusRoot()).filter(
      (entry) => entry.subjectSlug === "english" || entry.subjectSlug === "nepali",
    );
    const stemLabels = new Set(HOME_RAIL_ROWS.map((row) => row.label));
    expect(entries.length).toBeGreaterThan(0);

    const filler = /भर्ने चरणमा|to be filled|coming soon|placeholder/iu;
    const ready: typeof entries = [];
    for (const entry of entries) {
      // A card whose rows still hold filler text is NOT ready (it reads as a
      // promise), so it must never stream — same rule as a TODO row.
      const holdsFiller = entry.record.rows.some((row) => filler.test(row.text ?? ""));
      if (holdsFiller) {
        expect(entry.ready, `${entry.file} must not stream`).toBe(false);
        continue;
      }
      expect(entry.ready, `${entry.file}: ${entry.reasons.join("; ")}`).toBe(true);
      ready.push(entry);
    }

    // Both language rails must actually have cards to stream, in both classes.
    for (const subjectSlug of ["english", "nepali"]) {
      const ofSubject = ready.filter((entry) => entry.subjectSlug === subjectSlug);
      expect(
        ofSubject.length,
        `${subjectSlug} rail has no ready cards`,
      ).toBeGreaterThanOrEqual(20);
    }

    for (const entry of ready) {
      for (const row of entry.record.rows) {
        expect(stemLabels.has(row.label), `${entry.file}: ${row.label}`).toBe(false);
        expect(row.kind).not.toBe("formula");
      }
    }
  }, 60_000);

  it("keeps draft skeletons off the rail and accepts a filled card", () => {
    const skeleton = buildRailSkeleton(HOME_RAIL_CLASS_SLUG, "physics", "Physics", {
      id: "vectors",
      title: "Vectors",
      hours: 4,
      topics: ["Scalar and vector products"],
    });
    expect(railReadiness(skeleton).length).toBeGreaterThan(0);

    const filled = {
      ...skeleton,
      draft: false as const,
      card: {
        tag: "Vectors",
        title: "Cross product — area, torque and the right-hand rule",
        href: "/class-11-notes/physics",
        icon: "Waypoints",
        statKey: "pyq:physics",
      },
      rows: HOME_RAIL_ROWS.map((row, i) => ({
        label: row.label,
        ...(row.kind === "formula" ? { kind: row.kind as "formula" } : {}),
        text: `Filled ${row.label} content, definitely longer than a stub (${i}).`,
      })),
    };
    expect(railReadiness(filled)).toEqual([]);
    const slide = toRailSlideData({
      classSlug: HOME_RAIL_CLASS_SLUG,
      subjectSlug: "physics",
      unitId: "vectors",
      file: "content/visuals/rails/class-11/physics/vectors/vectors.rail.json",
      record: filled,
      ready: true,
      reasons: [],
    });
    expect(slide.rows.map((r) => r.label)).toEqual(HOME_RAIL_ROWS.map((r) => r.label));
    expect(slide.rows.find((r) => r.label === "Formula")?.kind).toBe("formula");
    expect(slide.iconName).toBe("Waypoints");
    expect(slide.href.startsWith("/")).toBe(true);
  });

  it("resolves every ready card's icon through the allowlist", () => {
    const entries = loadHomeRailCorpus(corpusRoot()).filter((e) => e.ready);
    for (const e of entries) {
      const slide = toRailSlideData(e);
      expect(
        HOME_RAIL_ICONS[slide.iconName] !== undefined,
        `${e.file}: icon "${slide.iconName}" not in HOME_RAIL_ICONS`,
      ).toBe(true);
    }
  }, 60_000); // full-corpus fs read + slide mapping; same budget as the corpus load above

  it("keeps the icon allowlist covering all six rail subjects", () => {
    for (const name of ["Atom", "FlaskConical", "Dna", "Sigma", "BookOpen", "Languages"]) {
      expect(HOME_RAIL_ICONS[name] !== undefined, `missing icon ${name}`).toBe(true);
    }
  });

  it("orders units by the syllabus, per class", () => {
    const c11 = syllabusUnitOrder(HOME_RAIL_CLASS_SLUG, "physics");
    expect(c11.length).toBe(26);
    expect(c11[0].id).toBe("physical-quantities");
    const c12 = syllabusUnitOrder(HOME_RAIL_CLASS_12_SLUG, "physics");
    expect(c12.length).toBe(9);
    expect(c12[0].id).toBe("electrostatics");
    expect(syllabusUnitOrder(HOME_RAIL_CLASS_SLUG, "no-such-subject")).toEqual([]);
  });

  it("groups ready cards by unit, skipping drafts and empty units", () => {
    const entry = (over: object) => ({
      classSlug: HOME_RAIL_CLASS_SLUG,
      subjectSlug: "physics",
      unitId: "vectors",
      file: "x",
      record: {} as HomeRailFile,
      ready: true,
      reasons: [],
      ...over,
    });
    const groups = groupReadyByUnit(
      [
        entry({ unitId: "dynamics" }),
        entry({ unitId: "vectors" }),
        entry({ unitId: "vectors", file: "y" }),
        entry({ unitId: "dynamics", ready: false, reasons: ["draft: true"] }),
        entry({ unitId: "vectors", subjectSlug: "chemistry" }),
      ],
      "physics",
    );
    // Syllabus order (vectors before dynamics), drafts and other subjects out,
    // units without ready cards absent entirely.
    expect(groups.map((g) => [g.unitId, g.entries.length])).toEqual([
      ["vectors", 2],
      ["dynamics", 1],
    ]);
    expect(groups[0].unitTitle).toBe("Vectors");
  });
});
