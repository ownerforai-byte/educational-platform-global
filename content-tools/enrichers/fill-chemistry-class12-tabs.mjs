#!/usr/bin/env node
/**
 * Complete the content tabs for Class 12 Chemistry concept notes
 * (content/notes/concepts/class-12/chemistry/**).
 *
 * Two problems fixed:
 *   1. MISSING TABS  — every file lacked `exercises`; many lacked examNotes,
 *      mcs, specialNotes, importantTasks, numericals, confusion. Authored
 *      content is inserted for any of those fields the file does not have.
 *   2. PLACEHOLDER JUNK — generator stubs ("Note 1: Pay attention…",
 *      "Field A/B/C/D" MCQs, "Use F = qvB sinθ — pick reasonable values…")
 *      occupy real fields. Junk items are replaced with authored items
 *      positionally; genuine authored items are never touched.
 *
 * Junk detection is conservative: a string item matching a known generator
 * stub pattern, or an MCQ whose options are all placeholder tokens.
 *
 * Run:   node content-tools/enrichers/fill-chemistry-class12-tabs.mjs
 * Check: node content-tools/enrichers/fill-chemistry-class12-tabs.mjs --check
 */

import { readFileSync, writeFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { TOPICS as T1 } from "./chemistry12-fill-data-1.mjs";
import { TOPICS as T2 } from "./chemistry12-fill-data-2.mjs";
import { TOPICS as T3, MAP } from "./chemistry12-fill-data-3.mjs";
import { TOPICS as T4 } from "./chemistry12-fill-data-4.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "..", "..", "content", "notes", "concepts", "class-12", "chemistry");
const CHECK = process.argv.includes("--check");

// merge topic records; later files extend earlier ones field-by-field
const TOPICS = {};
for (const part of [T1, T2, T3, T4]) {
  for (const [key, record] of Object.entries(part)) {
    TOPICS[key] = { ...(TOPICS[key] ?? {}), ...record };
  }
}

const FIELDS = [
  "confusion",
  "exercises",
  "examNotes",
  "mcs",
  "practice",
  "practiceQuestions",
  "specialNotes",
  "importantTasks",
  "importantNotes",
  "numericals",
];

/** Fields purged of junk even when no authored content exists (dropping a
 *  stub is strictly better than showing it; verified these never empty a
 *  tab: confusion/practice junk coexists with real items). */
const PURGE_ONLY = new Set(["confusion", "practice"]);

// generator-stub patterns measured from the live corpus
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
  // current: array (possibly missing) | authored: array of items
  if (!authored || authored.length === 0) return { items: current, note: "no-authored" };
  if (!Array.isArray(current) || current.length === 0) {
    return { items: authored.map((x) => (typeof x === "object" ? { ...x } : x)), note: "added" };
  }
  const junk = current.filter(isJunkItem);
  if (junk.length === 0) return { items: current, note: "clean" };
  const real = current.filter((it) => !isJunkItem(it));
  if (junk.length === current.length) {
    // all junk → replace wholesale
    return {
      items: authored.map((x) => (typeof x === "object" ? { ...x } : x)),
      note: `replaced-all-junk(${junk.length})`,
    };
  }
  // mixed: swap junk items for authored ones, keep genuine content
  const out = [];
  let a = 0;
  for (const it of current) {
    if (!isJunkItem(it)) out.push(it);
    else if (a < authored.length) out.push(typeof authored[a] === "object" ? { ...authored[a++] } : authored[a++]);
  }
  return { items: out, note: `swapped-junk(${junk.length})` };
}

let touched = 0;
const unmapped = [];
const notes = [];

for (const unit of readdirSync(ROOT).filter((d) => statSync(join(ROOT, d)).isDirectory())) {
  for (const file of readdirSync(join(ROOT, unit)).filter((f) => f.endsWith(".json"))) {
    const rel = `${unit}/${file}`;
    const path = join(ROOT, unit, file);
    const json = JSON.parse(readFileSync(path, "utf8"));

    const topicKey = MAP[rel];
    if (!topicKey) {
      unmapped.push(rel);
      continue;
    }
    const record = TOPICS[topicKey];
    if (!record) {
      unmapped.push(`${rel} → unknown topic "${topicKey}"`);
      continue;
    }

    let changed = false;
    const applied = [];
    for (const field of FIELDS) {
      const authored = record[field];
      const before = Array.isArray(json[field]) ? json[field] : undefined;

      // purge-only fields: strip stubs even without authored replacement
      if (!authored && PURGE_ONLY.has(field) && Array.isArray(before)) {
        const cleaned = before.filter((it) => !isJunkItem(it));
        if (cleaned.length !== before.length) {
          json[field] = cleaned;
          changed = true;
          applied.push(`${field}:purged(${before.length - cleaned.length})`);
        }
        continue;
      }

      const { items, note } = mergeField(before, authored);
      if (note === "clean" || note === "no-authored") continue;
      json[field] = items;
      changed = true;
      applied.push(`${field}:${note}`);
    }

    if (changed) {
      touched++;
      notes.push(`${rel}: ${applied.join(", ")}`);
      if (!CHECK) writeFileSync(path, JSON.stringify(json, null, 2) + "\n");
    }
  }
}

console.log(
  `${CHECK ? "[check] would update" : "updated"} ${touched} file(s)`,
);
if (unmapped.length) console.log(`unmapped files:\n  ${unmapped.join("\n  ")}`);
if (process.argv.includes("-v")) console.log(notes.join("\n"));
if (CHECK && unmapped.length) process.exit(1);
