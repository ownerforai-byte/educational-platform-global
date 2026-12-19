import { describe, it, expect } from "vitest";
import { groupUnitsByBookOrder } from "@/features/syllabus/book-classification";
import { getSubjectNav } from "@/features/syllabus/queries";
import { getSyllabusByClass } from "@/lib/core/syllabus";

describe("groupUnitsByBookOrder", () => {
  it("groups 100% of units across all Class 11 & 12 subjects with higher-level classification and level highlights", () => {
    for (const classSlug of ["class-11-notes", "class-12-notes"]) {
      const cls = getSyllabusByClass(classSlug);
      expect(cls).toBeDefined();

      for (const subject of cls!.subjects) {
        const { units } = getSubjectNav(classSlug, subject.slug);
        const groups = groupUnitsByBookOrder(classSlug, subject.slug, units);

        expect(groups.length, `${classSlug}/${subject.slug} groups`).toBeGreaterThan(0);

        const flattened = groups.flatMap((g) => g.units);
        expect(flattened.length, `${classSlug}/${subject.slug} preserves all units`).toBe(
          units.length,
        );
        expect(flattened.map((entry) => entry.bookOrder)).toEqual(
          units.map((_, idx) => idx + 1),
        );

        const originalIds = new Set(units.map((u) => u.id));
        const groupedIds = new Set(flattened.map((entry) => entry.unit.id));
        expect(groupedIds).toEqual(originalIds);

        for (const group of groups) {
          expect(group.code.trim().length).toBeGreaterThan(0);
          expect(group.title.trim().length).toBeGreaterThan(0);
          expect(group.levelHighlight.trim().length).toBeGreaterThan(0);
        }
      }
    }
  });

  it("arranges Class 11 Physics Part I–V in CDC textbook order", () => {
    const { units } = getSubjectNav("class-11-notes", "physics");
    const groups = groupUnitsByBookOrder("class-11-notes", "physics", units);
    expect(groups.map((g) => `${g.code}: ${g.title}`)).toEqual([
      "Part I: Mechanics",
      "Part II: Heat & Thermodynamics",
      "Part III: Optics",
      "Part IV: Electricity & Magnetism",
      "Part V: Modern Physics",
    ]);
    expect(groups[0].levelHighlight).toContain("Foundation Level");
    expect(groups[4].levelHighlight).toContain("Quantum");
  });

  it("falls back cleanly to Book Order for Class 6–10 without dropping units", () => {
    const { units } = getSubjectNav("class-6-notes", "science-6");
    const groups = groupUnitsByBookOrder("class-6-notes", "science-6", units);
    expect(groups).toHaveLength(1);
    expect(groups[0].code).toBe("Book Order");
    expect(groups[0].levelHighlight.length).toBeGreaterThan(0);
    expect(groups[0].units).toHaveLength(units.length);
  });
});
