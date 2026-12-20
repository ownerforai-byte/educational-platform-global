import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, test } from "vitest";

interface CatalogEntry {
  id: string;
  class: string;
  subject: string;
  subjectName: string;
  unit: string;
  unitOrder: number;
  unitTitle: string;
  title: string;
  formulaCount: number;
  formulas: string[];
}

const CATALOG_PATH = path.resolve(
  __dirname,
  "..",
  "..",
  "src",
  "api",
  "mobile",
  "data",
  "formulas-catalog.json",
);

const ALL_SUBJECTS = [
  "physics",
  "chemistry",
  "biology",
  "mathematics",
  "english",
  "nepali",
];

describe("bundled mobile formulas-catalog.json", () => {
  const catalog = JSON.parse(readFileSync(CATALOG_PATH, "utf-8")) as CatalogEntry[];

  test("covers both class-11 and class-12 across all 6 subjects", () => {
    expect(catalog.length).toBeGreaterThan(100);
    for (const cls of ["class-11", "class-12"]) {
      const subjects = new Set(catalog.filter((e) => e.class === cls).map((e) => e.subject));
      for (const subject of ALL_SUBJECTS) {
        expect(subjects.has(subject), `${cls} missing ${subject}`).toBe(true);
      }
    }
  });

  test("every unit entry has valid formulaCount, non-empty formulas, and stays under formulas/", () => {
    for (const entry of catalog) {
      expect(entry.id.startsWith("formulas/"), entry.id).toBe(true);
      expect(entry.id.endsWith(".json"), entry.id).toBe(true);
      expect(entry.formulaCount, entry.id).toBeGreaterThan(0);
      expect(Array.isArray(entry.formulas), entry.id).toBe(true);
      const nonHeaderCount = entry.formulas.filter((line) => !line.startsWith("### ")).length;
      expect(nonHeaderCount, entry.id).toBe(entry.formulaCount);
    }
  });

  test("orders units strictly by official syllabus unitOrder within each class and subject", () => {
    const groups = new Map<string, CatalogEntry[]>();
    for (const entry of catalog) {
      const key = `${entry.class}:${entry.subject}`;
      const list = groups.get(key) ?? [];
      list.push(entry);
      groups.set(key, list);
    }
    for (const [key, list] of groups.entries()) {
      for (let i = 1; i < list.length; i += 1) {
        expect(
          list[i].unitOrder >= list[i - 1].unitOrder,
          `${key} out of order at ${list[i].unit}`,
        ).toBe(true);
      }
    }
  });
});
