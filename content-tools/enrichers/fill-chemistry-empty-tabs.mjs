#!/usr/bin/env node
/**
 * Fill every present-but-empty content-tab array in the Class 11 Chemistry
 * concept notes (content/notes/concepts/class-11/chemistry/**).
 *
 * Authored, topic-specific content lives in chemistry-fill-data-1..5.mjs as
 * topic records mapped to files by chemistry-fill-data-5.mjs MAP. The filler
 * writes ONLY fields that are currently empty arrays — existing content is
 * never touched. Fields present in a topic record but not empty in the file
 * are ignored, so one topic record can safely serve several near-duplicate
 * files.
 *
 * Filled fields (the empty tabs the learner sees):
 *   confusion, exercises, examNotes, mcs, practice, practiceQuestions,
 *   specialNotes, importantTasks, numericals
 *
 * Run:   node content-tools/enrichers/fill-chemistry-empty-tabs.mjs
 * Check: node content-tools/enrichers/fill-chemistry-empty-tabs.mjs --check
 */

import { readFileSync, writeFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { TOPICS as T1 } from "./chemistry-fill-data-1.mjs";
import { TOPICS as T2 } from "./chemistry-fill-data-2.mjs";
import { TOPICS as T3 } from "./chemistry-fill-data-3.mjs";
import { TOPICS as T4 } from "./chemistry-fill-data-4.mjs";
import { TOPICS as T5, MAP } from "./chemistry-fill-data-5.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "..", "..", "content", "notes", "concepts", "class-11", "chemistry");
const CHECK = process.argv.includes("--check");

// merge topic records; later files extend earlier ones field-by-field
const TOPICS = {};
for (const part of [T1, T2, T3, T4, T5]) {
  for (const [key, record] of Object.entries(part)) {
    TOPICS[key] = { ...(TOPICS[key] ?? {}), ...record };
  }
}

const FILLABLE = [
  "confusion",
  "exercises",
  "examNotes",
  "mcs",
  "practice",
  "practiceQuestions",
  "specialNotes",
  "importantTasks",
  "numericals",
];

let filled = 0;
const skipped = [];
const missingTopic = [];

for (const unit of readdirSync(ROOT).filter((d) => statSync(join(ROOT, d)).isDirectory())) {
  for (const file of readdirSync(join(ROOT, unit)).filter((f) => f.endsWith(".json"))) {
    const rel = `${unit}/${file}`;
    const path = join(ROOT, unit, file);
    const json = JSON.parse(readFileSync(path, "utf8"));

    const topicKey = MAP[rel];
    if (!topicKey) {
      // only report if this file actually still has an empty fillable array
      const empties = FILLABLE.filter((k) => Array.isArray(json[k]) && json[k].length === 0);
      if (empties.length) missingTopic.push(`${rel} (${empties.join(",")})`);
      continue;
    }
    const record = TOPICS[topicKey];
    if (!record) {
      missingTopic.push(`${rel} → unknown topic "${topicKey}"`);
      continue;
    }

    let changed = false;
    const filledNow = [];
    for (const field of FILLABLE) {
      const content = record[field];
      if (!Array.isArray(json[field]) || json[field].length !== 0) continue;
      if (!Array.isArray(content) || content.length === 0) continue;
      json[field] = content.map((item) =>
        typeof item === "object" ? { ...item } : item,
      );
      changed = true;
      filledNow.push(`${field}(${content.length})`);
    }

    if (changed) {
      filled++;
      console.log(`filled ${rel}: ${filledNow.join(", ")}`);
      if (!CHECK) {
        writeFileSync(path, JSON.stringify(json, null, 2) + "\n");
      }
    } else {
      const empties = FILLABLE.filter((k) => Array.isArray(json[k]) && json[k].length === 0);
      if (empties.length) skipped.push(`${rel} still empty: ${empties.join(",")}`);
    }
  }
}

console.log(`\n${CHECK ? "[check] would fill" : "filled"} ${filled} file(s)`);
if (skipped.length) console.log(`unfilled:\n  ${skipped.join("\n  ")}`);
if (missingTopic.length) console.log(`unmapped files with empty tabs:\n  ${missingTopic.join("\n  ")}`);
if (CHECK && (skipped.length || missingTopic.length)) process.exit(1);
