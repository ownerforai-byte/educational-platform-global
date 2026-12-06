#!/usr/bin/env node
/**
 * build-class-6-content.mjs — Class 6 content builder (layers 1 & 2).
 *
 * Layer 1 (units): every `notes/_placeholder.json` gets its `topics` synced to
 *   the canonical syllabus list and its `notes` replaced with a real unit
 *   overview (authored in class6-data-units-*.mjs).
 * Layer 2 (chapters/topics): one concept JSON per syllabus topic
 *   `NN-<topic-slug>.json`, seeded with title/unitSlug/topicSlug/topicTitle,
 *   relevance, real overview notes, keyPoints and summary (authored in
 *   class6-data-topics-*.mjs). Existing genuine content is never overwritten —
 *   only missing fields are filled, so the run is idempotent (`--check` exits 0
 *   when nothing is left to do).
 *
 * Layer 3 (full 19-field enrichment per topic) is authored separately in
 * later class6-enrich passes and applied by the standard enrichers.
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

import { UNITS1 } from "./class6-data-units-1.mjs";
import { UNITS2 } from "./class6-data-units-2.mjs";
import { UNITS3 } from "./class6-data-units-3.mjs";
import { TOPICS1 } from "./class6-data-topics-1.mjs";
import { TOPICS2 } from "./class6-data-topics-2.mjs";
import { TOPICS3 } from "./class6-data-topics-3.mjs";
import { TOPICS4 } from "./class6-data-topics-4.mjs";
import { TOPICS5 } from "./class6-data-topics-5.mjs";
import { TOPICS6 } from "./class6-data-topics-6.mjs";
import { CANON_TOPICS } from "./class6-data-topics-canonical.mjs";

const UNITS = { ...UNITS1, ...UNITS2, ...UNITS3 };
const TOPICS = { ...TOPICS1, ...TOPICS2, ...TOPICS3, ...TOPICS4, ...TOPICS5, ...TOPICS6 };

const CHECK = process.argv.includes("--check");
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..", "..");
const CONCEPTS = path.join(ROOT, "content", "notes", "concepts", "class-6");

export function slugifyTopic(t) {
  return t
    .toLowerCase()
    .replace(/\([^)]*\)/g, " ")
    .replace(/[^a-z0-9\u0900-\u097F]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

let unitUpdates = 0;
let unitSkips = 0;
let topicCreates = 0;
let topicUpdates = 0;
let topicSkips = 0;
const missing = [];

for (const [subject, units] of Object.entries(UNITS)) {
  const topicData = TOPICS[subject] || {};
  for (const [unitSlug, unit] of Object.entries(units)) {
    const unitDir = path.join(CONCEPTS, subject, unitSlug);
    const canon = (CANON_TOPICS[subject] && CANON_TOPICS[subject][unitSlug]) || [];
    const authored = topicData[unitSlug] || [];
    // topic list for the unit shell: authored titles when available, canonical otherwise
    const topics = (authored.length ? authored.map((r) => r.t) : canon);
    if (topics.length === 0) missing.push(`${subject}/${unitSlug}: no topic data`);

    // ── Layer 1: unit overview ──
    const phPath = path.join(unitDir, "notes", "_placeholder.json");
    if (!fs.existsSync(phPath)) {
      missing.push(`${subject}/${unitSlug}: placeholder missing`);
    } else {
      const ph = JSON.parse(fs.readFileSync(phPath, "utf8"));
      const isStub = !ph.notes || /Placeholder - content to be added/i.test(ph.notes);
      const topicsStale = JSON.stringify(ph.topics) !== JSON.stringify(topics);
      if (isStub || topicsStale) {
        if (!CHECK) {
          ph.topics = topics;
          ph.notes = unit.overview;
          ph.generatedAt = new Date().toISOString();
          fs.writeFileSync(phPath, JSON.stringify(ph, null, 2) + "\n");
        }
        unitUpdates++;
      } else unitSkips++;
    }

    // ── Layer 2: chapter/topic concept files ──
    (topicData[unitSlug] || []).forEach((rec, i) => {
      const slug = slugifyTopic(rec.t);
      const file = path.join(unitDir, `${String(i + 1).padStart(2, "0")}-${slug}.json`);
      if (fs.existsSync(file)) {
        // fill only fields that are missing; never overwrite genuine content
        const cur = JSON.parse(fs.readFileSync(file, "utf8"));
        const seeds = {
          title: rec.t,
          unitSlug,
          topicSlug: slug,
          topicTitle: rec.t,
          relevance: rec.r ?? 75,
          notes: rec.n,
          keyPoints: rec.k ?? [],
          summary: rec.s ?? "",
        };
        let changed = false;
        for (const [k, v] of Object.entries(seeds)) {
          if (cur[k] === undefined) {
            cur[k] = v;
            changed = true;
          }
        }
        if (changed) {
          if (!CHECK) {
            cur.generatedAt = new Date().toISOString();
            fs.writeFileSync(file, JSON.stringify(cur, null, 2) + "\n");
          }
          topicUpdates++;
        } else topicSkips++;
        return;
      }
      const note = {
        title: rec.t,
        unitSlug,
        topicSlug: slug,
        topicTitle: rec.t,
        relevance: rec.r ?? 75,
        notes: rec.n,
        keyPoints: rec.k ?? [],
        summary: rec.s ?? "",
        generatedAt: new Date().toISOString(),
      };
      if (!CHECK) {
        fs.mkdirSync(unitDir, { recursive: true });
        fs.writeFileSync(file, JSON.stringify(note, null, 2) + "\n");
      }
      topicCreates++;
    });
  }
}

console.log(
  `class-6 ${CHECK ? "CHECK" : "BUILD"}: units updated=${unitUpdates} ok=${unitSkips} | topics created=${topicCreates} updated=${topicUpdates} ok=${topicSkips}`
);
if (missing.length) {
  console.log("MISSING:");
  missing.forEach((m) => console.log("  " + m));
}
if (CHECK && (unitUpdates > 0 || topicCreates > 0 || topicUpdates > 0 || missing.length)) {
  console.log("CHECK FAILED — work remaining");
  process.exit(1);
}
