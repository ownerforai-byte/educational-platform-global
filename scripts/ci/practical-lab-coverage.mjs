#!/usr/bin/env node
/**
 * Practical-lab coverage gate.
 *
 * Every experiment routed at `/practical/<subject>/<experimentSlug>` must have
 * an interactive lab spec in `frontend/lib/practical-lab/specs/`. This script
 * compares the routed experiment slugs (derived exactly the way
 * `experimentSlug()` does) against the specs and fails when one is missing, so
 * a new practical cannot ship without its lab.
 *
 * Usage: node scripts/ci/practical-lab-coverage.mjs
 */

import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const syllabusPath = join(root, "frontend/lib/practical-syllabus.ts");
const specsDir = join(root, "frontend/lib/practical-lab/specs");

const slugify = (title) =>
  title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const syllabus = readFileSync(syllabusPath, "utf8");
const routed = [];
for (const line of syllabus.split("\n")) {
  const match = line.match(/^ {12}title: "(.+)",$/);
  if (match) routed.push({ title: match[1], slug: slugify(match[1]) });
}

const specSlugs = new Map();
for (const file of readdirSync(specsDir)) {
  if (!file.endsWith(".ts") || file === "index.ts") continue;
  const source = readFileSync(join(specsDir, file), "utf8");
  for (const match of source.matchAll(/^ {4}slug: "(.+)",$/gm)) {
    specSlugs.set(match[1], file);
  }
}

const routedSlugs = new Set(routed.map((entry) => entry.slug));
const missing = routed.filter((entry) => !specSlugs.has(entry.slug));
const orphaned = [...specSlugs.keys()].filter((slug) => !routedSlugs.has(slug));

console.log(
  `practical-lab coverage: ${routed.length - missing.length}/${routed.length} routed experiments have a lab spec`,
);

if (orphaned.length) {
  console.error(
    `\n✖ ${orphaned.length} lab spec(s) match no routed experiment:\n  ${orphaned.join("\n  ")}`,
  );
}
if (missing.length) {
  console.error(
    `\n✖ ${missing.length} routed experiment(s) have no interactive lab:\n  ${missing
      .map((entry) => `${entry.slug}  (${entry.title})`)
      .join("\n  ")}`,
  );
}

process.exit(missing.length || orphaned.length ? 1 : 0);
