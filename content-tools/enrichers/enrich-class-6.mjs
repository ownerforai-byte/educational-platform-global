#!/usr/bin/env node
/**
 * enrich-class-6.mjs — Layer 3 enrichment for class-6 concept notes.
 *
 * Fills the full field set (confusion, practice, practiceQuestions, exercises,
 * formulas, universalFacts, examples, examShortTricks, importantStatements,
 * importantNotes, importantConcepts, importantTasks, specialNotes, examNotes,
 * mcs, mcqs, numericals, languageStudy) on the topic JSONs created by
 * build-class-6-content.mjs. Only EMPTY/MISSING fields are written — genuine
 * content is never overwritten. `--check` exits 1 when anything is left.
 *
 * Data lives in class6-enrich-data-<N>.mjs keyed
 * "<subject>/<unitSlug>/<topicSlug>" → field values. `mcqs` mirrors `mcs`
 * (same objects, both schema shapes accepted).
 */
import fs from "fs";
import path from "path";
import { fileURLToPath, pathToFileURL } from "url";

const CHECK = process.argv.includes("--check");
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CONCEPTS = path.resolve(__dirname, "..", "..", "content", "notes", "concepts", "class-6");

const DATA = [];
for (let i = 1; i <= 40; i++) {
  const p = path.join(__dirname, `class6-enrich-data-${i}.mjs`);
  if (!fs.existsSync(p)) break;
  const mod = await import(pathToFileURL(p).href);
  DATA.push(mod.default ?? mod.DATA ?? {});
}

function isEmpty(v) {
  if (v === undefined || v === null) return true;
  if (Array.isArray(v)) return v.length === 0;
  if (typeof v === "string") return v.trim() === "";
  return false;
}

function slugify(t) {
  return t
    .toLowerCase()
    .replace(/\([^)]*\)/g, " ")
    .replace(/[^a-z0-9\u0900-\u097F]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

// index existing topic files by <subject>/<unit>/<topicSlug>
const files = new Map();
for (const subject of fs.readdirSync(CONCEPTS)) {
  const sDir = path.join(CONCEPTS, subject);
  if (!fs.statSync(sDir).isDirectory()) continue;
  for (const unit of fs.readdirSync(sDir)) {
    const uDir = path.join(sDir, unit);
    if (!fs.statSync(uDir).isDirectory()) continue;
    for (const f of fs.readdirSync(uDir)) {
      if (!f.endsWith(".json") || f === "_placeholder.json") continue;
      const key = `${subject}/${unit}/${f.replace(/\.json$/, "").replace(/^\d+-/, "")}`;
      files.set(key, path.join(uDir, f));
    }
  }
}

let updated = 0;
let untouched = 0;
const unmatched = [];
const FIELD_ORDER = [
  "confusion", "practice", "practiceQuestions", "exercises", "formulas",
  "universalFacts", "examples", "examShortTricks", "importantStatements",
  "importantNotes", "importantConcepts", "importantTasks", "specialNotes",
  "examNotes", "mcs", "mcqs", "numericals", "languageStudy",
];

for (const data of DATA) {
  for (const [key, rec] of Object.entries(data)) {
    const file = files.get(key);
    if (!file) {
      unmatched.push(key);
      continue;
    }
    const note = JSON.parse(fs.readFileSync(file, "utf8"));
    const fields = { ...rec };
    if (fields.mcs && !fields.mcqs) fields.mcqs = fields.mcs;
    let changed = false;
    for (const field of FIELD_ORDER) {
      if (!(field in fields) || isEmpty(fields[field])) continue;
      if (!isEmpty(note[field])) continue;
      note[field] = fields[field];
      changed = true;
    }
    if (changed) {
      if (!CHECK) {
        note.generatedAt = new Date().toISOString();
        fs.writeFileSync(file, JSON.stringify(note, null, 2) + "\n");
      }
      updated++;
    } else untouched++;
  }
}

console.log(`class-6 enrich ${CHECK ? "CHECK" : "RUN"}: updated=${updated} ok=${untouched} unmatched=${unmatched.length}`);
if (unmatched.length) {
  console.log("UNMATCHED KEYS:");
  unmatched.forEach((k) => console.log("  " + k));
}
if (CHECK && (updated > 0 || unmatched.length)) {
  console.log("CHECK FAILED — work remaining");
  process.exit(1);
}
