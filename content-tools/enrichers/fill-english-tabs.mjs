#!/usr/bin/env node
/**
 * Complete the content tabs for English concept notes — class 11 and
 * class 12 (content/notes/concepts/class-{11,12}/english/**).
 *
 * Same semantics as the mathematics/chemistry fillers:
 *   1. MISSING/EMPTY TABS  — authored content inserted for any tab field the
 *      file lacks or holds as an empty array.
 *   2. PLACEHOLDER JUNK    — generator stubs ("Note 1: …", "Field A/B/C/D"
 *      MCQs, "Practice writing …") replaced positionally with authored
 *      items; genuine content is never touched.
 *
 * Run:   node content-tools/enrichers/fill-english-tabs.mjs
 * Check: node content-tools/enrichers/fill-english-tabs.mjs --check
 */

import { readFileSync, writeFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { TOPICS as E11_GENRES } from "./english-fill-data-1.mjs";
import { TOPICS as E11_SKILLS } from "./english-fill-data-2.mjs";
import { TOPICS as E11_LIT, MAP as MAP11 } from "./english-fill-data-3.mjs";
import { TOPICS as E12_A, MAP as MAP12 } from "./english12-fill-data-1.mjs";
import { TOPICS as E12_B } from "./english12-fill-data-2.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const CONCEPTS = join(HERE, "..", "..", "content", "notes", "concepts");
const CHECK = process.argv.includes("--check");

function mergeParts(...parts) {
  const out = {};
  for (const part of parts) {
    for (const [key, record] of Object.entries(part)) {
      out[key] = { ...(out[key] ?? {}), ...record };
    }
  }
  return out;
}
const TOPICS = {
  "class-11": mergeParts(E11_GENRES, E11_SKILLS, E11_LIT),
  "class-12": mergeParts(E11_GENRES, E11_SKILLS, E12_A, E12_B),
};
// a few class-12 units deliberately reuse class-11 theme records
for (const k of ["u11-critical-thinking-unit", "u11-humour-and-satire", "u11-fantasy", "u11-war-and-peace"]) {
  TOPICS["class-12"][k] = TOPICS["class-11"][k];
}
const MAPS = { "class-11": MAP11, "class-12": MAP12 };

const FIELDS = [
  "confusion",
  "exercises",
  "examNotes",
  "mcs",
  "mcqs",
  "practice",
  "practiceQuestions",
  "specialNotes",
  "importantTasks",
  "importantNotes",
  "numericals",
];
const PURGE_ONLY = new Set(["confusion", "practice"]);

const JUNK_STRING =
  /^(Exam note|Note \d|Task \d|Question about|Specialized insight|Focus on numerical|Use\s+\S.*— pick reasonable|❌ treat "|Practice (identifying|solving|applying|writing))/;
const JUNK_MCQ_OPTION = /^(Field|Condition|Unit|True statement) [A-D]$/;

function isJunkItem(item) {
  if (typeof item === "object" && item !== null) {
    const options = item.options ?? [];
    return (
      (options.length > 0 && options.every((o) => JUNK_MCQ_OPTION.test(o))) ||
      /^(Question about|For \S+, which)/.test(item.question ?? "")
    );
  }
  return JUNK_STRING.test(String(item).trim());
}

function mergeField(current, authored) {
  if (!authored || authored.length === 0) return { items: current, note: "no-authored" };
  if (!Array.isArray(current) || current.length === 0) {
    return { items: authored.map((x) => (typeof x === "object" ? { ...x } : x)), note: "added" };
  }
  const junkCount = current.filter(isJunkItem).length;
  if (junkCount === 0) return { items: current, note: "clean" };
  if (junkCount === current.length) {
    return {
      items: authored.map((x) => (typeof x === "object" ? { ...x } : x)),
      note: `replaced-all-junk(${junkCount})`,
    };
  }
  const out = [];
  let a = 0;
  for (const it of current) {
    if (!isJunkItem(it)) out.push(it);
    else if (a < authored.length) out.push(typeof authored[a] === "object" ? { ...authored[a++] } : authored[a++]);
  }
  return { items: out, note: `swapped-junk(${junkCount})` };
}

let touched = 0;
const unmapped = [];

for (const cls of ["class-11", "class-12"]) {
  const ROOT = join(CONCEPTS, cls, "english");
  const topics = TOPICS[cls];
  const map = MAPS[cls];
  for (const unit of readdirSync(ROOT).filter((d) => statSync(join(ROOT, d)).isDirectory())) {
    for (const file of readdirSync(join(ROOT, unit)).filter((f) => f.endsWith(".json"))) {
      const rel = `${unit}/${file}`;
      const path = join(ROOT, unit, file);
      const json = JSON.parse(readFileSync(path, "utf8"));

      const topicKey = map[rel];
      if (!topicKey) {
        const needsWork = FIELDS.some(
          (k) => !Array.isArray(json[k]) || json[k].length === 0 || json[k].some(isJunkItem),
        );
        if (needsWork) unmapped.push(`${cls}/${rel}`);
        continue;
      }
      const record = topics[topicKey];
      if (!record) {
        unmapped.push(`${cls}/${rel} → unknown topic "${topicKey}"`);
        continue;
      }

      let changed = false;
      for (const field of FIELDS) {
        // the MCQ tab is authored once (as `mcs`) and served to both fields —
        // the chemistry corpus established this pattern
        const authored = field === "mcqs" ? (record.mcqs ?? record.mcs) : record[field];
        const before = Array.isArray(json[field]) ? json[field] : undefined;

        if (!authored && PURGE_ONLY.has(field) && Array.isArray(before)) {
          const cleaned = before.filter((it) => !isJunkItem(it));
          if (cleaned.length !== before.length) {
            json[field] = cleaned;
            changed = true;
          }
          continue;
        }

        const { items, note } = mergeField(before, authored);
        if (note === "clean" || note === "no-authored") continue;
        json[field] = items;
        changed = true;
      }

      if (changed) {
        touched++;
        if (!CHECK) writeFileSync(path, JSON.stringify(json, null, 2) + "\n");
      }
    }
  }
}

console.log(`${CHECK ? "[check] would update" : "updated"} ${touched} file(s)`);
if (unmapped.length) {
  console.log(`unmapped files needing work:\n  ${unmapped.join("\n  ")}`);
  if (CHECK) process.exit(1);
}
