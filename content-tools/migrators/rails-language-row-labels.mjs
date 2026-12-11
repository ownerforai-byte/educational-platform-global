/**
 * Migrate English / Nepali rail cards onto their own canonical row labels.
 *
 * WHY: `railReadiness` (frontend/lib/home-rails-corpus.ts and the native port
 * RailReadiness.kt) requires the canonical row set of the card's SUBJECT:
 *   STEM     Concept · Formula · Conditions · Special cases · Solved ·
 *            Limitation · Derivation · Shortcut · Board question
 *   English  Overview · Key idea · Context and distinctions · Forms and
 *            features · Worked example · Interpretation notes ·
 *            Step-by-step analysis · Writing guidance · Practice question
 *   Nepali   पाठको सार · मूल विचार · प्रसङ्ग र भिन्नता ·
 *            साहित्यिक रूप र विशेषता · हल गरिएको उदाहरण ·
 *            व्याख्यात्मक टिप्पणी · क्रमबद्ध विश्लेषण · लेखन मार्गदर्शन ·
 *            अभ्यास प्रश्न
 *
 * The corpus, however, authored every English and Nepali card with the STEM
 * labels — so no language card ever became READY and both rails streamed
 * empty on the website and in the native app. This rewrites the nine
 * canonical labels positionally (1→1 … 9→9), which keeps each label on the
 * exact row its content was written for, and drops `kind: "formula"` from
 * language rows (a language card has no equation block).
 *
 * Rows beyond the canonical nine (Hints, Classified table, MCQ drill, …) are
 * left exactly as they are.
 *
 *   node content-tools/migrators/rails-language-row-labels.mjs            # dry run
 *   node content-tools/migrators/rails-language-row-labels.mjs --write    # apply
 */
import fs from "node:fs";
import path from "node:path";

const WRITE = process.argv.includes("--write");
const ROOT = process.cwd();
const RAILS = path.join(ROOT, "content/visuals/rails");
const SUFFIX = ".rail.json";

/** STEM label → the subject's canonical label at the same position. */
const MAPS = {
  english: {
    Concept: "Overview",
    Formula: "Key idea",
    Conditions: "Context and distinctions",
    "Special cases": "Forms and features",
    Solved: "Worked example",
    Limitation: "Interpretation notes",
    Derivation: "Step-by-step analysis",
    Shortcut: "Writing guidance",
    "Board question": "Practice question",
  },
  nepali: {
    Concept: "पाठको सार",
    Formula: "मूल विचार",
    Conditions: "प्रसङ्ग र भिन्नता",
    "Special cases": "साहित्यिक रूप र विशेषता",
    Solved: "हल गरिएको उदाहरण",
    Limitation: "व्याख्यात्मक टिप्पणी",
    Derivation: "क्रमबद्ध विश्लेषण",
    Shortcut: "लेखन मार्गदर्शन",
    "Board question": "अभ्यास प्रश्न",
  },
};

const report = { files: 0, rows: 0, formulaKindsDropped: 0, skipped: 0, already: 0 };

for (const [subject, map] of Object.entries(MAPS)) {
  for (const dir of fs.readdirSync(RAILS)) {
    const classDir = path.join(RAILS, dir);
    if (!fs.statSync(classDir).isDirectory()) continue;
    const subjectDir = path.join(classDir, subject);
    if (!fs.existsSync(subjectDir)) continue;

    for (const unit of fs.readdirSync(subjectDir)) {
      const unitDir = path.join(subjectDir, unit);
      if (!fs.statSync(unitDir).isDirectory()) continue;

      for (const file of fs.readdirSync(unitDir).filter((f) => f.endsWith(SUFFIX))) {
        const abs = path.join(unitDir, file);
        let record;
        try {
          record = JSON.parse(fs.readFileSync(abs, "utf8"));
        } catch {
          report.skipped += 1;
          continue;
        }
        if (!Array.isArray(record.rows) || record.rows.length === 0) {
          report.skipped += 1;
          continue;
        }
        if (record.subjectSlug !== subject) {
          // A card filed under the wrong subject dir: leave it for a human.
          report.skipped += 1;
          continue;
        }

        let changed = 0;
        for (const row of record.rows) {
          const next = map[row.label];
          if (!next) continue;
          row.label = next;
          if (row.kind === "formula") {
            delete row.kind;
            report.formulaKindsDropped += 1;
          }
          changed += 1;
        }

        if (changed === 0) {
          report.already += 1;
          continue;
        }
        report.files += 1;
        report.rows += changed;
        if (WRITE) {
          fs.writeFileSync(abs, `${JSON.stringify(record, null, 2)}\n`);
        }
      }
    }
  }
}

console.log(
  `${WRITE ? "Migrated" : "Would migrate"} ${report.files} files ` +
    `(${report.rows} labels, ${report.formulaKindsDropped} formula kinds dropped; ` +
    `${report.already} already migrated, ${report.skipped} skipped).`,
);
if (!WRITE) console.log("Dry run — pass --write to apply.");
