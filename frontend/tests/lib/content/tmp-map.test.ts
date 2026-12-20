import { tmpdir } from "node:os";
import { collectOrphans } from "./orphan-audit";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "vitest";

const ROOT = path.join(process.cwd(), "..", "content");
/** legacy dir -> canonical syllabus unit id, or null when retired (no single home) */
const MAP: Record<string, string | null> = {
  // class-12 nepali: legitimate unit id, broken only by the wrong alias -> keep
  "class-12/nepali/bhasha-tatha-vyakaran": "bhasha-tatha-vyakaran",
  // class-11 english legacy dirs
  "class-11/english/grammar": "language-and-grammar",
  "class-11/english/writing": "writing-and-composition",
  "class-11/english/vocabulary": "language-and-grammar",
  // class-11 mathematics
  "class-11/mathematics/limits-and-continuity": "calculus",
  // class-11 physics umbrella / old curriculum dirs -> retired
  "class-11/physics/mechanics": null,
  "class-11/physics/optics": null,
  "class-11/physics/thermodynamics": null,
  // class-11 chemistry
  "class-11/chemistry/applied-chemistry": null,
  "class-11/chemistry/fundamental-principles-organic": "fundamental-principles-of-organic-chemistry",
  "class-11/chemistry/classification-of-elements": "classification-of-elements-and-periodic-table",
  "class-11/chemistry/modern-manufactures": "modern-chemical-manufactures",
  "class-11/chemistry/oxidation-reduction": "oxidation-and-reduction",
  // class-11 biology old-curriculum units -> retired (these live in class-12 now)
  "class-11/biology/heredity-and-evolution": null,
  "class-11/biology/human-health-and-diseases": null,
  "class-11/biology/biotechnology-applications": null,
  "class-11/biology/biotechnology-principles": null,
  "class-11/biology/environmental-issues": null,
  // class-11 nepali
  "class-11/nepali/lekhan-koushal": "lekhan-ra-rachana",
  "class-11/nepali/sanskriti-tatha-samaj": "katha-natak-ra-sanskriti",
  // class-12 biology
  "class-12/biology/heredity-evolution": "heredity-and-evolution",
  "class-12/biology/human-health-diseases": "human-health-and-diseases",
  "class-12/biology/organisms-environment-12": "organisms-and-environment",
  "class-12/biology/biodiversity-conservation-12": "biodiversity-and-conservation",
  "class-12/biology/biotech-applications": "biotechnology-applications",
  "class-12/biology/biotech-principles": "biotechnology-principles",
  "class-12/biology/environmental-issues-12": "environmental-issues",
  "class-12/biology/food-production": "strategies-for-food-production",
  "class-12/biology/microbes-welfare": "microbes-in-human-welfare",
  // class-12 chemistry
  "class-12/chemistry/electrochemistry": "electro-chemistry",
  "class-12/chemistry/hydrocarbons-12": "hydrocarbons",
  "class-12/chemistry/alcohols-phenols-ethers-12": "alcohols-phenols-ethers",
  "class-12/chemistry/aldehydes-ketones-acids-12": "aldehydes-ketones-carboxylic-acids",
  "class-12/chemistry/biomolecules-12": "biomolecules",
  "class-12/chemistry/chemistry-element-12": "chemistry-of-non-metals",
  "class-12/chemistry/chemistry-everyday-life-12": "chemistry-in-everyday-life",
  "class-12/chemistry/organic-fundamentals-12": "general-and-organic-fundamentals",
  "class-12/chemistry/amines-12": "amines",
  // class-12 mathematics
  "class-12/mathematics/probability-12": "probability",
  // class-12 physics
  "class-12/physics/modern-physics-12": "modern-physics",
  "class-12/physics/emi": "electromagnetic-induction",
  "class-12/physics/magnetism": "magnetism-and-magnetic-effect",
  "class-12/physics/wave-optics-12": "wave-optics",
  "class-12/physics/ray-optics-12": "ray-optics",
};

describe("orphan mapping simulation", () => {
  it("checks target unit validity, name conflicts and duplicate content", () => {
    const output = path.join(tmpdir(), "neb");
    fs.mkdirSync(output, { recursive: true });
    const { orphans, syllabus } = collectOrphans();
    const rows = orphans.map((o) => {
      const group = o.dir.split("/").slice(0, 2).join("/");
      const legacy = o.dir.split("/")[2];
      const target = MAP[o.dir];
      const status: string[] = [];
      if (target === undefined) status.push("UNMAPPED");
      else if (target === null) status.push("retire");
      else {
        if (!syllabus[group]?.includes(target)) status.push("BAD-TARGET");
        // conflicts: files in the legacy dir that also exist (same basename) in target dir
        const targetBase = o.files[0].replace(`/${legacy}/`, `/${target}/`);
        const targetDir = path.dirname(targetBase);
        const existing = fs.existsSync(path.join(ROOT, targetDir)) ? fs.readdirSync(path.join(ROOT, targetDir)) : [];
        let clash = 0;
        for (const f of o.files) {
          const base = f.split("/").pop()!;
          if (existing.includes(base)) clash++;
        }
        if (clash) status.push(`clash:${clash}/${o.files.length}`);
        // duplicate titles in target dir?
        const legacyTitles = o.files.map((f) => {
          try {
            return JSON.parse(fs.readFileSync(path.join(ROOT, f), "utf8")).title;
          } catch {
            return null;
          }
        });
        const targetTitles = new Set<string>();
        if (fs.existsSync(path.join(ROOT, targetDir))) {
          for (const f of fs.readdirSync(path.join(ROOT, targetDir))) {
            if (!f.endsWith(".json")) continue;
            try {
              targetTitles.add(JSON.parse(fs.readFileSync(path.join(ROOT, targetDir, f), "utf8")).title);
            } catch {}
          }
        }
        const titleClash = legacyTitles.filter((t) => t && targetTitles.has(t)).length;
        if (titleClash) status.push(`titleClash:${titleClash}`);
        status.push(`→ ${target} n=${o.files.length}`);
      }
      return `${o.dir.padEnd(48)} ${status.join(" | ")}`;
    });
    fs.writeFileSync(path.join(output, "orphan-map-plan.txt"), rows.join("\n"));
  }, 60_000);
});
