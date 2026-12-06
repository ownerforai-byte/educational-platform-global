#!/usr/bin/env node
/**
 * Chemistry label/task enrichment — replaces structural leftovers in biology
 * concept notes with fully described, context-related conceptual content:
 *
 *   C  -> replaces importantConcepts when it contains label-only items
 *   T  -> replaces importantTasks when it contains bare/generic imperatives
 *   KP -> replaces keyPoints when it contains bullet-label items
 *   SWAP -> positional junk→replacement swaps in other fields
 *
 * Data: chem-enrich-data-*.mjs (RECORDS keyed by file path without .json,
 * ALIASES mapping near-duplicate files to canonical records).
 *
 * Run:   node content-tools/enrichers/fill-bio-labels.mjs
 * Check: node content-tools/enrichers/fill-bio-labels.mjs --check
 */

import { readFileSync, writeFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "..", "..", "content", "notes", "concepts");
const CHECK = process.argv.includes("--check");

const RECORDS = {};
const ALIASES = {};
for (let i = 1; i <= 12; i++) {
  try {
    const m = await import(`./chem-enrich-data-${i}.mjs`);
    for (const [k, v] of Object.entries(m.RECORDS ?? {})) {
      const prev = RECORDS[k] ?? {};
      const merged = { ...prev, ...v };
      if (prev.SWAP || v.SWAP) merged.SWAP = { ...prev.SWAP, ...v.SWAP }; // deep-merge field maps
      RECORDS[k] = merged;
    }
    for (const [alias, target] of Object.entries(m.ALIASES ?? {})) ALIASES[alias] = target;
  } catch { break; }
}

// flagging: label-only / bare-imperative / bullet / placeholder content
const GENERIC =
  /^((Definition|Overview|Explanation|Description|Summary|Introduction|Details?|Important (points?|aspects?)|Notes?|Facts?|Key (aspects?|points?|features?|concepts?)|Characteristics?|Roles?|Functions?|Importance|Significance|Structure|Process(es)?|Types?|Examples?|Applications?|Features?|Components?|Stages?|Steps?|Causes?|Effects?|Benefits?|Advantages?|Disadvantages?|Meaning|Concept) (of|about|for|related to) )/i;
const GENERIC_TASK =
  /^(Write the table\.?|Add one trap\.?|Write the contrast( in| as)? two columns\.?|Attach one named example\.?|State the contrast\.?|Name a use or a limit\.?)$/i;
const shallow = (s) => s.trim().length < 35;
const bullet = (s) => /^•/.test(s.trim());
const placeholder = (s) => /^Example of [A-Z]|^Example of \w+ (in|:)/.test(s.trim());

const isFlagged = (item, field) => {
  const s = String(typeof item === "object" ? JSON.stringify(item) : item).trim();
  // the generic-phrase regex targets label-only template stubs; an item that
  // continues into a full elaboration (140+ chars with real content) is not a stub
  const genericStub = GENERIC.test(s) && s.length < 140;
  if (field === "importantTasks") return shallow(s) || GENERIC_TASK.test(s) || genericStub;
  if (field === "keyPoints") return bullet(s) || shallow(s) || genericStub;
  if (field === "practice" || field === "practiceQuestions") return GENERIC_TASK.test(s) || placeholder(s) || s.trim().length < 20;
  if (field === "examples") return placeholder(s) || (GENERIC.test(s) && s.length < 140) || shallow(s);
  return shallow(s) || genericStub || placeholder(s);
};

let updated = 0;
const unresolved = [];

const walk = (dir) => {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) { walk(p); continue; }
    if (!e.name.endsWith(".json") || e.name === "_placeholder.json") continue;
    const rel = relative(ROOT, p).split(sep).join("/");
    if (!rel.startsWith("class-11/chemistry") && !rel.startsWith("class-12/chemistry")) continue;
    const base = rel.replace(/\.json$/, "");
    const rec = RECORDS[base] ?? (ALIASES[base] ? RECORDS[ALIASES[base]] : null);
    if (!rec) continue;

    const json = JSON.parse(readFileSync(p, "utf8"));
    let changed = false;
    const actions = [];

    for (const [field, replacement] of [["importantConcepts", rec.C], ["importantTasks", rec.T], ["keyPoints", rec.KP]]) {
      if (!Array.isArray(replacement) || replacement.length === 0) continue;
      const cur = json[field];
      if (!Array.isArray(cur) || cur.length === 0) continue;
      if (!cur.some((i) => isFlagged(i, field))) continue;
      json[field] = replacement.map((x) => (typeof x === "object" ? { ...x } : x));
      changed = true;
      actions.push(field);
    }

    if (rec.SWAP) {
      for (const [field, map] of Object.entries(rec.SWAP)) {
        const cur = json[field];
        if (!Array.isArray(cur)) continue;
        let touched = false;
        const next = cur.map((item) => {
          const s = String(item).trim();
          if (map[s] !== undefined) { touched = true; return map[s]; }
          return item;
        });
        if (touched) { json[field] = next; changed = true; actions.push(field + "(swap)"); }
      }
    }

    if (changed) {
      updated++;
      if (!CHECK) writeFileSync(p, JSON.stringify(json, null, 2) + "\n");
      else console.log(`[check] ${rel}: ${actions.join(",")}`);
    }
  }
};
walk(ROOT);

// report records that never matched a file
for (const key of Object.keys(RECORDS)) {
  const p = join(ROOT, key + ".json");
  try { statSync(p); } catch { unresolved.push(key); }
}

console.log(`\n${CHECK ? "[check] would update" : "updated"} ${updated} file(s)`);
if (unresolved.length) console.log(`unmatched record keys:\n  ${unresolved.join("\n  ")}`);
if (CHECK && unresolved.length) process.exit(1);
