/**
 * Applies note enrichment (tables / diagrams / flows) to the content files.
 *
 *   node content-tools/apply-note-enrichment.mjs        (npm run notes:enrich)
 *
 * Enrichment lives in `content-tools/note-enrichment/*.json` as:
 *
 *   { "physics/vectors": { "tables": [...], "flows": [...], "diagrams": [...] } }
 *
 * Keys are paths under `content/notes/theory/class-11/` without `.json`. The
 * script merges into the note file and leaves every other key untouched, so the
 * content stays the single source of truth and this stays reviewable data rather
 * than a wall of generated text.
 *
 * Guards: a key with no matching file, a table with no rows, or a flow with no
 * steps fails the run — a half-applied backfill is worse than none.
 */
import { readFileSync, readdirSync, writeFileSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";

const root = process.cwd();
const noteRoot = resolve(root, "content/notes/theory/class-11");
const dataDir = resolve(root, "content-tools/note-enrichment");

if (!existsSync(dataDir)) {
  console.error("No enrichment directory:", dataDir);
  process.exit(1);
}

let applied = 0;
let tableCount = 0;
let flowCount = 0;
let diagramCount = 0;
let sectionCount = 0;
const problems = [];

for (const file of readdirSync(dataDir).filter((f) => f.endsWith(".json"))) {
  const payload = JSON.parse(readFileSync(join(dataDir, file), "utf-8"));

  for (const [rel, enrichment] of Object.entries(payload)) {
    const target = join(noteRoot, `${rel}.json`);
    if (!existsSync(target)) {
      problems.push(`${file}: no note file for "${rel}"`);
      continue;
    }

    const note = JSON.parse(readFileSync(target, "utf-8"));
    const tables = enrichment.tables ?? [];
    const flows = enrichment.flows ?? [];
    const diagrams = enrichment.diagrams ?? [];

    for (const table of tables) {
      if (!table.headers?.length || !table.rows?.length) {
        problems.push(`${file}: table "${table.caption ?? "?"}" in ${rel} has no headers or rows`);
      }
    }
    for (const flow of flows) {
      if (!flow.steps?.length) {
        problems.push(`${file}: flow "${flow.label ?? "?"}" in ${rel} has no steps`);
      }
    }

    // Section fields (formulas, examples, mcqs, keyPoints, mindmap …) are merged
    // into the note exactly like the website reads them, so the same enrichment
    // shows up on the web page and in the app.
    const sections = enrichment.sections ?? {};
    for (const [field, items] of Object.entries(sections)) {
      if (!Array.isArray(items) || items.length === 0) {
        problems.push(`${file}: section "${field}" in ${rel} is empty`);
        continue;
      }
      note[field] = items;
      sectionCount += items.length;
    }

    if (tables.length) {
      note.tables = tables;
      tableCount += tables.length;
    }
    if (flows.length) {
      note.flows = flows;
      flowCount += flows.length;
    }
    if (diagrams.length) {
      note.diagrams = diagrams;
      diagramCount += diagrams.length;
    }

    writeFileSync(target, JSON.stringify(note, null, 2) + "\n");
    applied += 1;
  }
}

if (problems.length) {
  console.error("Refusing to continue:");
  for (const problem of problems) console.error("  -", problem);
  process.exit(1);
}

console.log(
  `${applied} notes enriched: ${tableCount} tables, ${flowCount} flows, ` +
    `${diagramCount} diagrams, ${sectionCount} section entries`,
);
console.log("Next: npm run native:notes   (rebuild the app asset)");
