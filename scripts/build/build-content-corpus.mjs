#!/usr/bin/env node
/**
 * build-content-corpus — regenerate the classified corpus manifest
 * (`frontend/public/data/content/manifest.json`) from the source tree
 * (`content/notes/concepts/<class>/<subject>/<unit>/*.json`).
 *
 * Why this exists (2026-11-08): the topic workspace's supplementary branch and
 * the server "coming soon" decider both read this manifest, but NOTHING in the
 * pipeline wrote it — it was assembled by hand / one-off tooling and went
 * stale. Measured impact: 20 authored class-12 English notes
 * (`language-development/01-unit-1-critical-thinking.json` …) were on disk and
 * invisible, because their entries had never been added; stale entries also
 * pointed at files that no longer existed (a renamed Nepali typo slug). Every
 * run of `content:build` now has this companion so the corpus cannot drift
 * from the source tree again.
 *
 * Behaviour:
 *   • every source note JSON under `notes/concepts` (any depth) is upserted
 *     as { path, data } — the entry shape the readers already expect (path is
 *     repo-relative to `content/`);
 *   • `notes/concepts` entries whose files are GONE are pruned (stale
 *     copies cannot resurrect renamed/removed content);
 *   • a refresh that would DROP an authored teaching line the manifest already
 *     ships is refused. See `lostTeachingLines` below — the source tree must
 *     stay the complete copy of the knowledge, not a smaller one;
 *   • every other section of the manifest (other content families, index
 *     files) is left exactly as it is.
 *
 * Usage:  node scripts/build-content-corpus.mjs [--check] [--allow-note-loss]
 *   --check            report drift and exit 1 instead of writing (CI guard).
 *   --allow-note-loss  explicitly accept a deliberate deletion of authored
 *                      lines; the paths and lines removed are printed.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const SRC = path.join(ROOT, "content");
const MANIFEST = path.join(ROOT, "frontend", "public", "data", "content", "manifest.json");
const CHECK_ONLY = process.argv.includes("--check");
const ALLOW_NOTE_LOSS = process.argv.includes("--allow-note-loss");

/**
 * Fields that carry authored teaching lines. Identity keys (title, slugs,
 * visualType, …) are deliberately absent: they describe the note, they do not
 * teach it, and they legitimately change when a topic is renamed.
 *
 * The 2026-11-08 refresh replaced each manifest `data` wholesale from disk and
 * silently dropped 5 authored `notes` lines from
 * `class-11/mathematics/analytic-geometry/02-angle-bisector-worked-example.json`
 * (10 -> 5). Those lines existed only in the shipped manifest — the source tree
 * kept them in a sibling `--2` file — so the topic page lost a worked example
 * and the content ledger saw the entry regress from `authored` to `template`.
 * Losing knowledge during a "sync" is a regression, not a refresh: fail loudly
 * and make the author restore the lines AT SOURCE instead.
 */
const TEACHING_FIELDS = [
  "notes",
  "keyPoints",
  "importantNotes",
  "importantStatements",
  "examShortTricks",
  "importantConcepts",
  "universalFacts",
  "blocks",
  "languageStudy",
];

const lineKey = (line) => (typeof line === "string" ? line : JSON.stringify(line));

function objectTeachingLines(value, prefix = "") {
  if (typeof value === "string") return value.trim() ? [[prefix, value]] : [];
  if (Array.isArray(value)) {
    return value.flatMap((item, index) => objectTeachingLines(item, `${prefix}[${index}]`));
  }
  if (!value || typeof value !== "object") return [];
  return Object.entries(value).flatMap(([key, item]) =>
    objectTeachingLines(item, prefix ? `${prefix}.${key}` : key),
  );
}

/** Teaching lines the manifest ships that the source file no longer contains. */
function lostTeachingLines(existingData, sourceData) {
  const lost = [];
  for (const field of TEACHING_FIELDS) {
    const before = existingData?.[field];
    const after = sourceData?.[field];
    if (Array.isArray(before)) {
      const afterLines = Array.isArray(after) ? after : [];
      const present = new Set(afterLines.map(lineKey));
      for (const line of before) {
        if (!present.has(lineKey(line))) lost.push({ field, line });
      }
      continue;
    }
    if (!before || typeof before !== "object") continue;
    const present = new Map(objectTeachingLines(after).map(([path, line]) => [path, line]));
    for (const [path, line] of objectTeachingLines(before)) {
      if (present.get(path) !== line) lost.push({ field: `${field}.${path}`, line });
    }
  }
  return lost;
}

/** Every source note file under content/notes/concepts, as corpus paths. */
function collectSourceFiles() {
  const base = path.join(SRC, "notes", "concepts");
  const found = new Map(); // corpus path -> absolute file
  if (!fs.existsSync(base)) return found;

  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const abs = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(abs);
      } else if (entry.isFile() && entry.name.endsWith(".json")) {
        const rel = path.relative(SRC, abs).split(path.sep).join("/");
        found.set(rel, abs);
      }
    }
  };
  walk(base);
  return found;
}

/**
 * Every source file under content/visuals/mindmaps, as corpus paths.
 *
 * WHY: the manifest carries mindmap entries too (780 of them) but this script
 * only ever refreshed `notes/concepts/**`, so a mindmap edit on disk —
 * including the 65 `root` trees added by
 * scripts/build/backfill-mindmap-roots.mjs on 2026-12-20 — never reached the
 * manifest, and the mobile mindmap catalog kept serving stale entries.
 * Mindmap `notes` lines stay guarded by the teaching-line loss gate.
 */
function collectMindmapFiles() {
  const base = path.join(SRC, "visuals", "mindmaps");
  const found = new Map();
  if (!fs.existsSync(base)) return found;

  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const abs = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(abs);
      } else if (entry.isFile() && entry.name.endsWith(".json") && !entry.name.startsWith("_")) {
        const rel = path.relative(SRC, abs).split(path.sep).join("/");
        found.set(rel, abs);
      }
    }
  };
  walk(base);
  return found;
}

function main() {
  const sourceFiles = collectSourceFiles();
  const manifest = fs.existsSync(MANIFEST)
    ? JSON.parse(fs.readFileSync(MANIFEST, "utf-8"))
    : [];
  if (!Array.isArray(manifest)) {
    console.error("content/manifest.json is not an array — refusing to touch it.");
    process.exit(1);
  }

  const existing = new Map(manifest.map((item, index) => [item.path, index]));
  const next = [];
  const kept = new Set();
  let unchanged = 0;
  let refreshed = 0;
  const contentLosses = [];

  // 1. Retain existing entries in their current order; refresh the
  //    notes/concepts ones from disk, prune the ones whose file is gone.
  //    Mindmap entries are refreshed from disk too (collectMindmapFiles):
  //    the pre-built `root` trees the native canvas renders live there.
  let pruned = 0;
  let deduped = 0;
  const mindmapFiles = collectMindmapFiles();
  for (const item of manifest) {
    const isCorpus = typeof item.path === "string" && item.path.startsWith("notes/concepts/");
    const isMindmap = typeof item.path === "string" && item.path.startsWith("visuals/mindmaps/");
    if (!isCorpus && !isMindmap) {
      next.push(item);
      continue;
    }
    // A manifest is an index — one path, one entry. The shipped file carried
    // notes/concepts/class-11/physics/work-energy-and-power/02-power.json twice.
    if (kept.has(item.path)) {
      deduped += 1;
      continue;
    }
    const familyFiles = isCorpus ? sourceFiles : mindmapFiles;
    const file = familyFiles.get(item.path);
    if (!file) {
      // Prune only corpus entries; a mindmap whose file moved is not silently
      // dropped — the append step below adds whatever is on disk.
      if (isCorpus) {
        pruned += 1;
        continue;
      }
      next.push(item);
      continue;
    }
    const data = JSON.parse(fs.readFileSync(file, "utf-8"));
    if (JSON.stringify(item.data) === JSON.stringify(data)) {
      unchanged += 1;
    } else {
      refreshed += 1;
    }
    const lost = lostTeachingLines(item.data, data);
    if (lost.length) contentLosses.push({ path: item.path, lost });
    next.push({ ...item, data });
    kept.add(item.path);
  }

  // 2. Append corpus files the manifest has never seen (the stale-manifest bug).
  //    Mindmaps are refreshed above but were never APPENDED, so maps authored
  //    later (the three class-11/12 English maps) stayed invisible.
  const added = [];
  for (const [rel, abs] of [...sourceFiles.entries()].sort(([a], [b]) => a.localeCompare(b))) {
    if (kept.has(rel) || existing.has(rel)) continue;
    added.push({ path: rel, data: JSON.parse(fs.readFileSync(abs, "utf-8")) });
  }
  for (const [rel, abs] of [...mindmapFiles.entries()].sort(([a], [b]) => a.localeCompare(b))) {
    if (kept.has(rel) || existing.has(rel)) continue;
    added.push({ path: rel, data: JSON.parse(fs.readFileSync(abs, "utf-8")) });
  }
  next.push(...added);

  if (contentLosses.length && !ALLOW_NOTE_LOSS) {
    console.error(
      `content corpus: REFUSING to sync — ${contentLosses.length} shipped note(s) would lose authored teaching lines.`,
    );
    for (const { path: p, lost } of contentLosses.slice(0, 20)) {
      console.error(`  × ${p}`);
      for (const { field, line } of lost.slice(0, 6)) {
        console.error(`      ${field}: ${String(line).slice(0, 110)}`);
      }
      if (lost.length > 6) console.error(`      …and ${lost.length - 6} more line(s)`);
    }
    if (contentLosses.length > 20) {
      console.error(`  …and ${contentLosses.length - 20} more note(s)`);
    }
    console.error(
      "Restore the lines in content/notes/concepts/** (the source tree is the authority), " +
        "or pass --allow-note-loss to record a deliberate deletion.",
    );
    process.exit(1);
  }
  if (contentLosses.length && ALLOW_NOTE_LOSS) {
    const lines = contentLosses.reduce((n, c) => n + c.lost.length, 0);
    console.warn(
      `content corpus: --allow-note-loss accepted ${lines} removed teaching line(s) across ${contentLosses.length} note(s).`,
    );
  }

  console.log(
    `content corpus: ${sourceFiles.size} source files · ${added.length} added · ${refreshed} refreshed · ${unchanged} unchanged · ${pruned} stale pruned · ${deduped} duplicate entries dropped · ${next.length} entries total`,
  );

  if (CHECK_ONLY) {
    const drift = added.length + refreshed + pruned + deduped;
    if (drift > 0) {
      console.error(`DRIFT: the corpus manifest is out of date (${drift} changes pending).`);
      process.exit(1);
    }
    console.log("corpus manifest in sync.");
    return;
  }

  const body = `${JSON.stringify(next, null, 2).replace(/\n/g, "\r\n")}\r\n`;
  fs.writeFileSync(MANIFEST, body, "utf-8");
  console.log(`wrote ${path.relative(ROOT, MANIFEST)}`);
}

main();
