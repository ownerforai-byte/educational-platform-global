#!/usr/bin/env node
/**
 * Fill every empty / missing / junk-stub content-tab array in the Class 11
 * Chemistry concept notes (content/notes/concepts/class-11/chemistry/**).
 *
 * Authored, topic-specific content lives in chemistry-fill-data-1..6.mjs as
 * topic records mapped to files by the MAP (fill-data-5) + MAP_EXT
 * (fill-data-6). Fields are merged with junk-aware semantics:
 *
 *   missing or empty array  -> copy the authored field
 *   all items junk          -> replace with the authored field
 *   mixed (some junk)       -> swap junk items positionally
 *   confusion/practice      -> PURGE_ONLY: junk is dropped even without a
 *                              replacement record
 *   mcqs                    -> falls back to the record's mcs bank
 *   importantNotes          -> authored when available
 *
 * Existing genuine content is never touched, so one topic record can safely
 * serve several near-duplicate files.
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
import { TOPICS as T5, MAP as M5 } from "./chemistry-fill-data-5.mjs";
import { TOPICS as T6, MAP_EXT } from "./chemistry11-fill-data-6.mjs";
import { TOPICS as T7 } from "./chemistry11-fill-data-7.mjs";
import { TOPICS as T8 } from "./chemistry11-fill-data-8.mjs";
import { TOPICS as T9 } from "./chemistry11-fill-data-9.mjs";
import { TOPICS as T10, MAP_EXT2 } from "./chemistry11-fill-data-10.mjs";
import { TOPICS as T11 } from "./chemistry11-fill-data-11.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "..", "..", "content", "notes", "concepts", "class-11", "chemistry");
const CHECK = process.argv.includes("--check");

// merge topic records; later files extend earlier ones field-by-field
const TOPICS = {};
for (const part of [T1, T2, T3, T4, T5, T6, T7, T8, T9, T10, T11]) {
  for (const [key, record] of Object.entries(part)) {
    TOPICS[key] = { ...(TOPICS[key] ?? {}), ...record };
  }
}
const MAP = { ...M5, ...MAP_EXT, ...MAP_EXT2 };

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
// these two fields are dropped when junk rather than given authored filler
const PURGE_ONLY = new Set(["confusion", "practice"]);

const JUNK_STRING =
  /^(Exam note|Note \d|Task \d(:)?|Question about|Specialized insight|Focus on numerical|Use\s+\S.*— pick reasonable|❌ treat "|Practice (identifying|solving|applying|writing))/;
const JUNK_MCQ_OPTION = /^(Field|Condition|Unit|True statement) [A-D]$|^[A-D]$/;
const JUNK_MCQ_QUESTION = /^(Question about|For \S+, which)/;

const clone = (items) => items.map((item) => (typeof item === "object" ? { ...item } : item));

function junkCount(items) {
  if (!Array.isArray(items)) return 0;
  return items.filter((item) => {
    if (typeof item === "object" && item !== null) {
      const opts = item.options ?? [];
      const junkOpts = opts.length > 0 && opts.every((o) => JUNK_MCQ_OPTION.test(o));
      return junkOpts || JUNK_MCQ_QUESTION.test(item.question ?? "");
    }
    return JUNK_STRING.test(String(item).trim());
  }).length;
}

function mergeField(json, field, record) {
  const authored = field === "mcqs" ? (record.mcqs ?? record.mcs) : record[field];
  const current = json[field];
  const isMissing = !Array.isArray(current) || current.length === 0;
  const hasAuthored = Array.isArray(authored) && authored.length > 0;

  if (isMissing) {
    if (!hasAuthored) return null;
    // missing field + authored content -> fill (PURGE_ONLY only affects junk)
    return { action: "fill", value: clone(authored) };
  }

  const junk = junkCount(current);
  if (junk === 0) return null; // genuine content — never touched

  if (junk === current.length) {
    // all junk
    if (PURGE_ONLY.has(field)) return { action: "purge", value: [] };
    if (!hasAuthored) return { action: "purge", value: [] };
    return { action: "replace", value: clone(authored) };
  }

  // mixed: swap junk items positionally with authored items where possible
  const replacement = hasAuthored ? clone(authored) : [];
  let idx = 0;
  const value = current.map((item) => {
    const isJunk =
      (typeof item === "object" && item !== null
        ? (item.options ?? []).length > 0 && (item.options ?? []).every((o) => JUNK_MCQ_OPTION.test(o)) ||
          JUNK_MCQ_QUESTION.test(item.question ?? "")
        : JUNK_STRING.test(String(item).trim()));
    if (!isJunk) return item;
    if (PURGE_ONLY.has(field)) return null; // dropped below
    return replacement.length > 0 ? replacement[idx++ % replacement.length] : item;
  });
  const purged = value.filter((v) => v !== null);
  if (purged.length === value.length && purged.every((v, i) => v === current[i])) return null;
  return { action: "swap", value: purged };
}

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
      const dirty = FIELDS.filter((k) => !Array.isArray(json[k]) || json[k].length === 0 || junkCount(json[k]) > 0);
      if (dirty.length) missingTopic.push(`${rel} (${dirty.join(",")})`);
      continue;
    }
    const record = TOPICS[topicKey];
    if (!record) {
      missingTopic.push(`${rel} → unknown topic "${topicKey}"`);
      continue;
    }

    let changed = false;
    const actions = [];
    for (const field of FIELDS) {
      const result = mergeField(json, field, record);
      if (!result) continue;
      json[field] = result.value;
      changed = true;
      actions.push(`${field}:${result.action}`);
    }

    if (changed) {
      filled++;
      console.log(`updated ${rel}: ${actions.join(", ")}`);
      if (!CHECK) {
        writeFileSync(path, JSON.stringify(json, null, 2) + "\n");
      }
    } else {
      const dirty = FIELDS.filter((k) => !Array.isArray(json[k]) || json[k].length === 0 || junkCount(json[k]) > 0);
      if (dirty.length) skipped.push(`${rel} still dirty: ${dirty.join(",")}`);
    }
  }
}

console.log(`\n${CHECK ? "[check] would update" : "updated"} ${filled} file(s)`);
if (skipped.length) console.log(`unfilled:\n  ${skipped.join("\n  ")}`);
if (missingTopic.length) console.log(`unmapped dirty files:\n  ${missingTopic.join("\n  ")}`);
if (CHECK && (skipped.length || missingTopic.length)) process.exit(1);
