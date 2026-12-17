/**
 * Builds the native app's search index asset from the bundled note corpus.
 *
 *   node content-tools/native-search-index.mjs          (npm run native:search-index)
 *   node content-tools/native-search-index.mjs --check  (drift gate)
 *
 * Source: android-native/app/src/main/assets/notes (index.json + shards),
 * written by native-note-library.mjs. Output:
 *   android-native/app/src/main/assets/search/index.json
 *
 * WHY: the app used to build its search index at runtime by walking the
 * syllabus API and fetching every note over the network - hundreds of calls,
 * so search sat on "Loading curriculum index…" for a long time. The notes all
 * ship in the APK, so the index is computed once here and loaded as one asset.
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

const root = process.cwd();
const notesRoot = resolve(root, "android-native/app/src/main/assets/notes");
const outFile = resolve(root, "android-native/app/src/main/assets/search/index.json");
const check = process.argv.includes("--check");

const KINDS = ["UNIT", "CHAPTER", "TOPIC", "CONCEPT", "EXAMPLE", "PRACTICAL", "NOTE"];
const H1 = /<h1[^>]*>([\s\S]*?)<\/h1>/gi;
const TAG = /<[^>]+>/g;

const index = JSON.parse(readFileSync(join(notesRoot, "index.json"), "utf8"));
const entries = [];
const seen = new Set();
const push = (kind, unitId, className, subjectName, unitTitle, matchText, snippet) => {
  const key = `${kind}|${unitId}|${matchText}`;
  if (!matchText?.trim() || seen.has(key)) return;
  seen.add(key);
  entries.push({ kind, unitId, className, subjectName, unitTitle, matchText: matchText.trim(), snippet });
};

for (const klass of index.classes) {
  for (const subject of klass.subjects) {
    const shard = JSON.parse(readFileSync(join(notesRoot, subject.shard.replace(/^notes\//, "")), "utf8"));
    for (const unit of subject.units) {
      const unitId = `${klass.slug}:${subject.slug}:${unit.slug}`;
      const unitNotes = shard.notes.filter((note) => note.unitSlug === unit.slug);
      push("UNIT", unitId, klass.label, subject.label, unit.title, unit.title,
        `${klass.label} · ${subject.label} · ${unitNotes.length} notes`);
      for (const note of unitNotes) {
        push("CHAPTER", unitId, klass.label, subject.label, unit.title, note.title,
          `Chapter · ${subject.label} · ${klass.label}`);
        const text = (note.sections ?? []).flatMap((section) => [section.heading, ...section.items]).join("\n");
        const headings = new Set();
        for (const match of text.matchAll(H1)) {
          const heading = match[1].replace(TAG, "").trim();
          if (heading) headings.add(heading);
        }
        // The note's own section headings are the finest classification.
        for (const section of note.sections ?? []) {
          if (section.heading) headings.add(section.heading.trim());
        }
        for (const heading of headings) {
          const lower = heading.toLowerCase();
          const kind = lower.includes("example") || lower.includes("solved")
            ? "EXAMPLE"
            : lower.includes("practical") || lower.includes("activity") || lower.includes("experiment")
              ? "PRACTICAL"
              : lower.includes("concept")
                ? "CONCEPT"
                : "TOPIC";
          push(kind, unitId, klass.label, subject.label, unit.title, heading, `${unit.title} · ${note.title}`);
        }
      }
    }
  }
}

const payload = JSON.stringify({ version: 1, entries });
if (check) {
  if (!existsSync(outFile) || readFileSync(outFile, "utf8") !== payload) {
    console.error("native-search-index: index.json is stale - run npm run native:search-index");
    process.exit(1);
  }
  console.log("native-search-index: up to date");
} else {
  mkdirSync(dirname(outFile), { recursive: true });
  writeFileSync(outFile, payload);
  const byKind = {};
  for (const entry of entries) byKind[entry.kind] = (byKind[entry.kind] ?? 0) + 1;
  console.log(`native-search-index: wrote ${entries.length} entries (${Object.entries(byKind).map(([k, n]) => `${k} ${n}`).join(", ")})`);
}
