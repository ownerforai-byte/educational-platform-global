#!/usr/bin/env node
/**
 * build-supplemental-index — index the SIX supplemental content families into
 * `frontend/public/data/content/manifest.json`, the file every reader actually
 * loads.
 *
 * Why this exists: `build-content-corpus.mjs` owns `notes/concepts/**` only.
 * The families below ship their own JSON on disk and were assembled into the
 * manifest by hand, so everything authored after that one-off pass was
 * invisible — measured 2026-11-xx: 365 files on disk with no manifest entry
 * (229 of them the new class-11/12 Physics theory, guides, formula sheets,
 * problem sets, worked examples and graph specs), including `notes/theory/**`,
 * which the Theory tab builds its blocks from (`frontend/features/pyqs/
 * pyq-bank.ts`).
 *
 * Managed families (paths are relative to `content/`):
 *   notes/theory/**          → Theory tab blocks + supplemental "theory"
 *   notes/guides/**          → quick-revision guides
 *   formulas/**              → formula sheets
 *   practice/problem-sets/** → problem sets
 *   practice/examples/**     → worked examples
 *   practice/questions/**    → PYQ year banks (pyq-bank manifest fallback)
 *   practice/solutions/**    → textbook exercise solutions (mobile subject bank)
 *   practice/practicals/**   → practical question sets
 *   drills/**                → concept drills (pyq-bank drills list)
 *   practicals/**            → lab practicals (pyq-bank drills list, kind practical)
 *   visuals/graphs/**        → graph specs
 *
 * Behaviour:
 *   • every managed file on disk with no manifest entry is APPENDED as
 *     { path, data } (path is relative to `content/`, the shape readers expect);
 *   • managed entries whose file is GONE are pruned (a deleted source cannot
 *     keep serving a stale copy — e.g. the retired `heat-temperature.json` /
 *     `work-energy-power.json` theory twins);
 *   • existing managed entries are NOT rewritten from disk by default, because
 *     184 of them are ahead of their source files and several carry authored
 *     teaching lines that exist only in the shipped manifest. `--refresh` opts
 *     in and then honours the same lost-teaching-line guard the corpus script
 *     uses (see `lostTeachingLines`), so a "sync" can never silently drop
 *     knowledge;
 *   • `notes/concepts/**` and every other section of the manifest are left
 *     exactly as they are — `build-content-corpus.mjs` owns those.
 *
 * Usage:  node scripts/build/build-supplemental-index.mjs [--check] [--refresh[=substr]] [--allow-note-loss]
 *   --check            report drift and exit 1 instead of writing (CI guard).
 *   --refresh          re-read existing managed entries from disk too.
 *   --refresh=substr   only re-read entries whose path contains `substr`
 *                      (e.g. `--refresh=class-11/physics` after a repair pass).
 *   --allow-note-loss  accept a deliberate deletion of authored lines.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const SRC = path.join(ROOT, "content");
const MANIFEST = path.join(ROOT, "frontend", "public", "data", "content", "manifest.json");
const SYLLABUS = path.join(ROOT, "frontend", "lib", "core", "syllabus.ts");
const CHECK_ONLY = process.argv.includes("--check");
const refreshArg = process.argv.find((a) => a === "--refresh" || a.startsWith("--refresh="));
const REFRESH = Boolean(refreshArg);
const REFRESH_FILTER = refreshArg?.includes("=") ? refreshArg.slice("--refresh=".length) : "";
const ALLOW_NOTE_LOSS = process.argv.includes("--allow-note-loss");

/** Families this script owns. Keep in sync with the readers' prefix checks. */
const FAMILIES = [
  "notes/theory",
  "notes/guides",
  "formulas",
  "practice/problem-sets",
  "practice/examples",
  "practice/questions",
  "practice/solutions",
  "practice/practicals",
  "drills",
  "practicals",
  "resources/plans",
  "visuals/graphs",
];

/** Same contract as build-content-corpus.mjs: fields that carry teaching lines. */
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
    const present = new Map(objectTeachingLines(after).map(([p, line]) => [p, line]));
    for (const [p, line] of objectTeachingLines(before)) {
      if (present.get(p) !== line) lost.push({ field: `${field}.${p}`, line });
    }
  }
  return lost;
}

const isManaged = (p) => typeof p === "string" && FAMILIES.some((f) => p.startsWith(`${f}/`));
const isTheory = (p) => typeof p === "string" && p.startsWith("notes/theory/");

/** Every managed JSON file on disk: corpus path (relative to content/) -> absolute file. */
function collectManagedFiles() {
  const found = new Map();
  const walk = (rel) => {
    const abs = path.join(SRC, rel);
    if (!fs.existsSync(abs)) return;
    for (const entry of fs.readdirSync(abs, { withFileTypes: true })) {
      const childRel = `${rel}/${entry.name}`;
      if (entry.isDirectory()) walk(childRel);
      else if (entry.isFile() && entry.name.endsWith(".json")) {
        found.set(childRel, path.join(abs, entry.name));
      }
    }
  };
  for (const family of FAMILIES) walk(family);
  return found;
}

/**
 * `class-11/physics` -> Map(unitId -> curriculum index), parsed from the
 * syllabus registry (the ordering source of truth). Used only to APPEND
 * theory files in chapter order instead of alphabetically — a class-12
 * student should meet Electrostatics before Alternating Current. Falls back to
 * path order for any file the registry does not know.
 */
function syllabusUnitOrder() {
  const order = new Map();
  if (!fs.existsSync(SYLLABUS)) return order;
  const lines = fs.readFileSync(SYLLABUS, "utf-8").split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const head = /notesUrl:\s*"\/(class-\d+)-notes\/([a-z0-9-]+)"/.exec(lines[i]);
    if (!head) continue;
    const ids = [];
    for (let j = i + 1; j < lines.length; j++) {
      if (/^ {8}\],\s*$/.test(lines[j])) break; // end of this subject's `units: [`
      const id = /^ {12}id:\s*"([^"]+)"/.exec(lines[j]);
      if (id && !ids.includes(id[1])) ids.push(id[1]);
    }
    if (ids.length) order.set(`${head[1]}/${head[2]}`, new Map(ids.map((id, k) => [id, k])));
  }
  return order;
}

/** Appended theory files come first, in syllabus chapter order; the rest by path. */
function sortKey(rel, order) {
  const theory = /^notes\/theory\/(class-\d+)\/([a-z0-9-]+)\/([^/]+)\.json$/.exec(rel);
  if (!theory) return `1|${rel}`;
  const index = order.get(`${theory[1]}/${theory[2]}`)?.get(theory[3]);
  const rank = String(index ?? 9999).padStart(4, "0");
  return `0|${theory[1]}|${theory[2]}|${rank}|${rel}`;
}

/**
 * Write the ~38 MB manifest as tmp + rename, with retries. On Windows a
 * concurrent reader (an AV scan, a dev server loading the manifest, another
 * authoring session) makes `open` fail with a transient UNKNOWN/EBUSY error;
 * a half-written manifest would break every reader, so never write in place.
 */
function writeManifest(body) {
  const tmp = `${MANIFEST}.tmp`;
  const sleep = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
  let lastError;
  for (let attempt = 1; attempt <= 6; attempt++) {
    try {
      fs.writeFileSync(tmp, body, "utf-8");
      fs.renameSync(tmp, MANIFEST);
      return;
    } catch (err) {
      lastError = err;
      console.warn(`  manifest write attempt ${attempt} failed (${err.code ?? err.message}) — retrying…`);
      sleep(500 * attempt);
    }
  }
  try {
    fs.rmSync(tmp, { force: true });
  } catch {
    /* best effort */
  }
  throw lastError;
}

function main() {
  const files = collectManagedFiles();
  const manifest = fs.existsSync(MANIFEST) ? JSON.parse(fs.readFileSync(MANIFEST, "utf-8")) : [];
  if (!Array.isArray(manifest)) {
    console.error("content/manifest.json is not an array — refusing to touch it.");
    process.exit(1);
  }
  const eol = fs.existsSync(MANIFEST) && fs.readFileSync(MANIFEST, "utf-8").includes("\r\n") ? "\r\n" : "\n";

  const existing = new Set(manifest.map((item) => item.path));
  const order = syllabusUnitOrder();
  const unreadable = [];
  const next = [];
  const kept = new Set();
  const seenPaths = new Set();
  let unchanged = 0;
  let refreshed = 0;
  let pruned = 0;
  let deduped = 0;
  const contentLosses = [];

  // `notes/theory/**` entries are emitted as one block, in syllabus chapter
  // order: the Theory tab renders its cards in manifest order
  // (`frontend/features/pyqs/pyq-bank.ts`), so a class-11 Physics reader must
  // meet Physical Quantities before Dynamics — not the alphabetical order the
  // hand-assembled manifest happened to have.
  const keptTheory = [];
  let theorySlot = -1;

  // 1. Existing entries keep their order. Non-managed sections are untouched;
  //    managed ones are pruned when their file is gone, refreshed only on request.
  for (const item of manifest) {
    if (typeof item.path === "string" && seenPaths.has(item.path)) {
      // The shipped manifest carried one path twice
      // (notes/concepts/class-11/physics/work-energy-and-power/02-power.json).
      // A manifest is an index: one path, one entry.
      deduped += 1;
      continue;
    }
    if (typeof item.path === "string") seenPaths.add(item.path);
    if (!isManaged(item.path)) {
      next.push(item);
      continue;
    }
    const file = files.get(item.path);
    if (!file) {
      pruned += 1;
      continue;
    }
    kept.add(item.path);
    let entry = item;
    const wantRefresh = REFRESH && (!REFRESH_FILTER || item.path.includes(REFRESH_FILTER));
    if (!wantRefresh) {
      unchanged += 1;
    } else {
      const data = JSON.parse(fs.readFileSync(file, "utf-8"));
      if (JSON.stringify(item.data) === JSON.stringify(data)) {
        unchanged += 1;
      } else {
        refreshed += 1;
        const lost = lostTeachingLines(item.data, data);
        if (lost.length) contentLosses.push({ path: item.path, lost });
      }
      entry = { ...item, data };
    }
    if (isTheory(item.path)) {
      if (theorySlot < 0) theorySlot = next.length;
      keptTheory.push(entry);
    } else {
      next.push(entry);
    }
  }

  // 2. Append managed files the manifest has never seen.
  const added = [];
  const addedTheory = [];
  for (const rel of [...files.keys()].sort((a, b) => sortKey(a, order).localeCompare(sortKey(b, order)))) {
    if (kept.has(rel) || existing.has(rel)) continue;
    // A file with broken JSON cannot be served — skip it, never crash the build.
    try {
      const entry = { path: rel, data: JSON.parse(fs.readFileSync(files.get(rel), "utf-8")) };
      added.push(entry);
      if (isTheory(rel)) addedTheory.push(entry);
    } catch (err) {
      unreadable.push({ path: rel, reason: err.message });
    }
  }
  next.push(...added.filter((entry) => !isTheory(entry.path)));

  // 3. Splice the whole theory block back in at the slot the first theory entry
  //    occupied, sorted by (class, subject, syllabus unit order, path).
  const theoryBlock = [...keptTheory, ...addedTheory].sort((a, b) =>
    sortKey(a.path, order).localeCompare(sortKey(b.path, order)),
  );
  if (theoryBlock.length) {
    next.splice(theorySlot < 0 ? next.length : theorySlot, 0, ...theoryBlock);
  }

  if (contentLosses.length && !ALLOW_NOTE_LOSS) {
    console.error(
      `supplemental index: REFUSING to refresh — ${contentLosses.length} shipped file(s) would lose authored teaching lines.`,
    );
    for (const { path: p, lost } of contentLosses.slice(0, 20)) {
      console.error(`  × ${p}`);
      for (const { field, line } of lost.slice(0, 6)) {
        console.error(`      ${field}: ${String(line).slice(0, 110)}`);
      }
      if (lost.length > 6) console.error(`      …and ${lost.length - 6} more line(s)`);
    }
    if (contentLosses.length > 20) console.error(`  …and ${contentLosses.length - 20} more file(s)`);
    console.error(
      "Restore the lines at source under content/ (the source tree is the authority), " +
        "or pass --allow-note-loss to record a deliberate deletion.",
    );
    process.exit(1);
  }
  if (contentLosses.length && ALLOW_NOTE_LOSS) {
    const lines = contentLosses.reduce((n, c) => n + c.lost.length, 0);
    console.warn(
      `supplemental index: --allow-note-loss accepted ${lines} removed teaching line(s) across ${contentLosses.length} file(s).`,
    );
  }

  if (unreadable.length) {
    console.warn(`supplemental index: ${unreadable.length} file(s) not indexed — broken JSON:`);
    for (const { path: p, reason } of unreadable.slice(0, 20)) console.warn(`  ! ${p} — ${reason}`);
  }

  console.log(
    `supplemental index: ${files.size} managed files · ${added.length} added · ${refreshed} refreshed · ` +
      `${unchanged} unchanged · ${pruned} stale pruned · ${deduped} duplicate entries dropped · ` +
      `${unreadable.length} unreadable · ${next.length} entries total`,
  );

  if (CHECK_ONLY) {
    const drift = added.length + refreshed + pruned + deduped;
    if (drift > 0) {
      console.error(`DRIFT: the content manifest is missing/stale for ${drift} supplemental file(s).`);
      process.exit(1);
    }
    console.log("supplemental index in sync.");
    return;
  }

  const body = `${JSON.stringify(next, null, 2).split("\n").join(eol)}${eol}`;
  writeManifest(body);
  console.log(`wrote ${path.relative(ROOT, MANIFEST)}`);
}

main();
