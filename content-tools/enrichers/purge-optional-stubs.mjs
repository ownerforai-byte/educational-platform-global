#!/usr/bin/env node
/**
 * Remove generator-stub items from the OPTIONAL knowledge fields
 * (formulas, keyPoints, importantConcepts, examples, examShortTricks,
 * universalFacts) of class-11 and class-12 concept notes.
 *
 * These fields were never part of the 11 core tabs; many files carry
 * template text like "Key Formula 2: Mathematical expression of <topic>"
 * or "Key concept 1 for <topic>" that has no learner value. Numbered items
 * with REAL content ("Statement 1: Rutherford's...", "Trick 1: Period
 * number = ...") are KEPT — only template patterns are removed.
 *
 * When a field's array becomes empty after purging (or was already empty),
 * the field is deleted entirely so no empty arrays remain.
 *
 * Run:   node content-tools/enrichers/purge-optional-stubs.mjs
 * Check: node content-tools/enrichers/purge-optional-stubs.mjs --check
 */

import { readFileSync, writeFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "..", "..", "content", "notes", "concepts");
const CHECK = process.argv.includes("--check");

const FIELDS = ["formulas", "keyPoints", "importantConcepts", "examples", "examShortTricks", "universalFacts"];

// template text whose "content" is just the topic title substituted in
const STUB_PATTERNS = [
  /^(Key Formula|Formula)\s*\d*\s*:?\s*(Mathematical expression|Application formula|Derivation result|Important relation|Alternative form|Standard form)/i,
  /^Key Point\s*\d*\s*:?\s*(Essential theorem|Essential formula|Important condition|Common applications|Connection to other|Key insight|Core definition)/i,
  /^Key concept\s*\d+\s+for\s+/i,
  /^Example\s*\d*\s*:?\s*(Real-world application|Practical demonstration|Diagram-based question|Numerical application|Solved example)\b/i,
  /^Trick\s*\d+\s*$/, // bare "Trick 1" with no content
];

const isStub = (item) => {
  const s = (typeof item === "object" && item !== null ? JSON.stringify(item) : String(item)).trim();
  return STUB_PATTERNS.some((re) => re.test(s));
};

let touched = 0;
let removed = 0;
const perField = {};

for (const cls of ["class-11", "class-12"]) {
  const classDir = join(ROOT, cls);
  const walk = (dir) => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const p = join(dir, e.name);
      if (e.isDirectory()) { walk(p); continue; }
      if (!e.name.endsWith(".json")) continue;
      const rel = p.slice(ROOT.length + 1);
      const json = JSON.parse(readFileSync(p, "utf8"));

      let changed = false;
      for (const field of FIELDS) {
        const v = json[field];
        if (!Array.isArray(v)) continue;
        if (v.length === 0) {
          delete json[field]; // no empty arrays anywhere
          changed = true;
          perField[field] = (perField[field] ?? 0) + 1;
          continue;
        }
        const kept = v.filter((item) => !isStub(item));
        if (kept.length !== v.length) {
          removed += v.length - kept.length;
          perField[field] = (perField[field] ?? 0) + (v.length - kept.length);
          if (kept.length === 0) delete json[field];
          else json[field] = kept;
          changed = true;
        }
      }

      if (changed) {
        touched++;
        if (!CHECK) writeFileSync(p, JSON.stringify(json, null, 2) + "\n");
        else console.log(`[check] would clean ${rel}`);
      }
    }
  };
  walk(classDir);
}

console.log(`\n${CHECK ? "[check] would clean" : "cleaned"} ${touched} file(s), removed ${removed} stub item(s)`);
for (const [f, n] of Object.entries(perField).sort((a, b) => b[1] - a[1])) console.log(`  ${f}: ${n}`);
