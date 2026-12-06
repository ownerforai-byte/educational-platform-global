#!/usr/bin/env node
/**
 * Fill empty/missing `mcqs` arrays from the file's own authored `mcs` bank,
 * for the subjects whose earlier fillers authored `mcs` only (class-11 and
 * class-12 mathematics, class-12 chemistry). Mirrors the corpus precedent:
 * in the chemistry corpus, mcqs and mcs are identical in 125 of 165 files.
 * Only touches files where mcqs is empty/missing and mcs has genuine items.
 *
 * Run:   node content-tools/enrichers/fill-mcqs-from-mcs.mjs
 * Check: node content-tools/enrichers/fill-mcqs-from-mcs.mjs --check
 */

import { readFileSync, writeFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "..", "..", "content", "notes", "concepts");
const CHECK = process.argv.includes("--check");

const TARGETS = [
  "class-11/mathematics",
  "class-12/mathematics",
  "class-12/chemistry",
];

const JUNK_MCQ_QUESTION = /^(Question about|For \S+, which)/;
const isGenuineMcq = (item) =>
  typeof item === "object" &&
  item !== null &&
  Array.isArray(item.options) &&
  item.options.length >= 2 &&
  !JUNK_MCQ_QUESTION.test(item.question ?? "");

let filled = 0;
const skipped = [];

for (const target of TARGETS) {
  const root = join(ROOT, target);
  const walk = (dir) => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const p = join(dir, e.name);
      if (e.isDirectory()) { walk(p); continue; }
      if (!e.name.endsWith(".json")) continue;
      const rel = p.slice(ROOT.length + 1);
      const json = JSON.parse(readFileSync(p, "utf8"));
      const mcqsEmpty = !Array.isArray(json.mcqs) || json.mcqs.length === 0;
      const mcsOk = Array.isArray(json.mcs) && json.mcs.some(isGenuineMcq);
      if (!mcqsEmpty || !mcsOk) continue;
      const genuine = json.mcs.filter(isGenuineMcq).map((m) => ({ ...m }));
      if (genuine.length === 0) continue;
      json.mcqs = genuine;
      filled++;
      console.log(`filled ${rel}: mcqs(${genuine.length})`);
      if (!CHECK) writeFileSync(p, JSON.stringify(json, null, 2) + "\n");
    }
  };
  walk(root);
}

console.log(`\n${CHECK ? "[check] would fill" : "filled"} ${filled} file(s)`);
if (CHECK && filled === 0) process.exit(0);
