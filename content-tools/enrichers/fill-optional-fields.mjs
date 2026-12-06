#!/usr/bin/env node
/**
 * Replace template/stub items and fill empty arrays in the OPTIONAL
 * knowledge fields (formulas, keyPoints, importantConcepts, examples,
 * examShortTricks, universalFacts, importantStatements) of class-11/12
 * concept notes with REAL, topic-specific authored content.
 *
 * Data lives in optional-fill-data-*.mjs, keyed by the file path relative
 * to content/notes/concepts/ (near-duplicate files share one record via
 * ALIASES). A field is touched only when it is empty/missing or contains
 * template items; genuine content is never overwritten.
 *
 * Run:   node content-tools/enrichers/fill-optional-fields.mjs
 * Check: node content-tools/enrichers/fill-optional-fields.mjs --check
 */

import { readFileSync, writeFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "..", "..", "content", "notes", "concepts");
const CHECK = process.argv.includes("--check");

const parts = [];
for (let i = 1; i <= 60; i++) {
  try {
    const m = await import(`./optional-fill-data-${i}.mjs`);
    parts.push(m.RECORDS, m.ALIASES ?? {});
  } catch { /* part absent — stop */ break; }
}

const RECORDS = {};
const ALIASES = {};
for (let i = 0; i < parts.length; i += 2) {
  for (const [k, v] of Object.entries(parts[i])) RECORDS[k] = { ...(RECORDS[k] ?? {}), ...v };
  for (const [alias, target] of Object.entries(parts[i + 1])) ALIASES[alias] = target;
}

const FIELDS = ["formulas", "keyPoints", "importantConcepts", "examples", "examShortTricks", "universalFacts", "importantStatements"];

const TEMPLATE =
  /^((Key )?(Formula|Point|Concept|Fact|Example|Statement|Trick|Insight|Tip) ?\d*\s*:?\s*(Mathematical expression|Application formula|Derivation result|Important relation|Alternative form|Standard form|Essential theorem|Essential formula|Important condition|Common applications?|Connection to other|Key insight|Core definition|Real-world application|Practical demonstration|Diagram-based question|Numerical application|Solved example|Quick method|Elimination technique|Common mistake|Time-saving|Shortcut|Step-by-step|Related|Interesting|A typical|Typical|Historical|Practical|Conceptual|Key concept|Definition|Essential|Important|Common example|Overview|Summary|Understanding|Application|Demonstration|Question)|Trick \d+\s*$|Key concept \d+ for |(Formula|Point|Fact|Example|Concept|Statement|Trick) \d+\s*$)/i;

const hasTemplate = (arr) => arr.some((i) => TEMPLATE.test(String(typeof i === "object" ? JSON.stringify(i) : i).trim()));

let updated = 0;
const missing = [];

const walk = (dir) => {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) { walk(p); continue; }
    if (!e.name.endsWith(".json")) continue;
    const rel = relative(ROOT, p).split(sep).join("/");
    const base = rel.replace(/\.json$/, "");
    const key = RECORDS[base] ? base : (ALIASES[base] ?? null);
    if (!key) continue; // not a task file
    const record = RECORDS[key];
    const json = JSON.parse(readFileSync(p, "utf8"));

    let changed = false;
    const actions = [];
    for (const field of FIELDS) {
      if (!Array.isArray(record[field]) || record[field].length === 0) continue;
      const cur = json[field];
      if (Array.isArray(cur) && cur.length > 0 && !hasTemplate(cur)) continue; // genuine — keep
      json[field] = record[field].map((i) => (typeof i === "object" ? { ...i } : i));
      changed = true;
      actions.push(field);
    }

    if (changed) {
      updated++;
      if (!CHECK) writeFileSync(p, JSON.stringify(json, null, 2) + "\n");
      else console.log(`[check] ${rel}: ${actions.join(",")}`);
    }
  }
};
walk(ROOT);

// report task files never matched (wrong path in data)
for (const key of Object.keys(RECORDS)) {
  const target = ALIASES[key] ?? key;
  const p = join(ROOT, target + ".json");
  try { statSync(p); } catch { missing.push(key); }
}

console.log(`\n${CHECK ? "[check] would update" : "updated"} ${updated} file(s)`);
if (missing.length) console.log(`unmatched record keys:\n  ${missing.join("\n  ")}`);
if (CHECK && missing.length) process.exit(1);
