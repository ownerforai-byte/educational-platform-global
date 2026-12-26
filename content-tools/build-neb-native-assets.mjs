#!/usr/bin/env node
/**
 * Builds the Android offline asset bundle for the canonical NEB Class 11 notes.
 *
 *   node content-tools/build-neb-native-assets.mjs
 *   node content-tools/build-neb-native-assets.mjs --check
 *
 * Source of truth: `content/notes/neb/class-11/**` (425 canonical topic files +
 * 6 subject priority plans). Output:
 *   android-native/app/src/main/assets/neb/class-11-index.json
 *   android-native/app/src/main/assets/neb/class-11/<subject>.json
 *
 * The index is small and holds the NEB priority order for each subject; each
 * subject shard is loaded only when the student opens that subject.
 */
import { readdir, readFile, writeFile, mkdir } from "node:fs/promises";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SRC = resolve(ROOT, "content", "notes", "neb", "class-11");
const ASSETS = resolve(ROOT, "android-native", "app", "src", "main", "assets", "neb");
const SUBJECTS = ["physics", "chemistry", "mathematics", "biology", "english", "nepali"];
const check = process.argv.includes("--check");

const index = { classSlug: "class-11-notes", subjects: [] };
const shards = new Map();

for (const subject of SUBJECTS) {
  const plan = JSON.parse(await readFile(resolve(SRC, subject, "_priority-plan.json"), "utf-8"));
  const shard = { subject, subjectName: plan.subjectName, paperPattern: plan.paperPattern, topics: [] };
  const unitDirs = (await readdir(resolve(SRC, subject), { withFileTypes: true })).filter((d) => d.isDirectory());
  for (const unitDir of unitDirs) {
    const files = (await readdir(resolve(SRC, subject, unitDir.name), { withFileTypes: true }))
      .filter((f) => f.name.endsWith(".json"));
    for (const file of files) {
      shard.topics.push(JSON.parse(await readFile(resolve(SRC, subject, unitDir.name, file.name), "utf-8")));
    }
  }
  const rankByKey = new Map(plan.priorityOrder.map((e) => [`${e.unitId}/${e.topicSlug}`, e.rank]));
  shard.topics.sort((a, b) =>
    (rankByKey.get(`${a.unitId}/${a.topicSlug}`) ?? 9999) -
    (rankByKey.get(`${b.unitId}/${b.topicSlug}`) ?? 9999));
  for (const topic of shard.topics) {
    topic.neb.priorityRankInSubject = rankByKey.get(`${topic.unitId}/${topic.topicSlug}`) ?? 0;
  }
  shards.set(subject, shard);
  index.subjects.push({
    slug: subject,
    name: plan.subjectName,
    paperPattern: plan.paperPattern,
    cognitiveDistribution: plan.cognitiveDistribution,
    remarks: plan.remarks,
    totalUnits: plan.totalUnits,
    totalTopics: plan.totalTopics,
    priorityByTier: plan.priorityByTier,
    priorityOrder: plan.priorityOrder,
    shard: `neb/class-11/${subject}.json`,
  });
}

const expected = [
  ["class-11-index.json", JSON.stringify(index)],
  ...[...shards.entries()].map(([s, data]) => [`class-11/${s}.json`, JSON.stringify(data)]),
];

if (check) {
  let mismatches = 0;
  for (const [rel, content] of expected) {
    try {
      const actual = await readFile(resolve(ASSETS, rel), "utf-8");
      if (actual !== content) { mismatches++; console.error("drift:", rel); }
    } catch { mismatches++; console.error("missing:", rel); }
  }
  if (mismatches) {
    console.error(`neb-native-assets: GATE FAIL — ${mismatches} asset(s) out of sync`);
    process.exit(1);
  }
  console.log(`neb-native-assets: GATE PASS — ${expected.length} assets in sync`);
} else {
  await mkdir(resolve(ASSETS, "class-11"), { recursive: true });
  for (const [rel, content] of expected) {
    await writeFile(resolve(ASSETS, rel), content, "utf-8");
  }
  console.log(`neb-native-assets: wrote ${expected.length} assets (${index.subjects.reduce((n, s) => n + s.totalTopics, 0)} topics)`);
}
