/**
 * Builds the native note library assets.
 *
 *   node content-tools/native-note-library.mjs          (npm run native:notes)
 *   node content-tools/native-note-library.mjs --check  (drift gate)
 *
 * Source of truth: `content/notes/concepts/**` — the same per-topic records the
 * website's topic pages render — plus `content/notes/theory/**` for the 26
 * unit-level guides.
 *
 * WHY SHARDED
 * The whole corpus is 106 MB on disk but only ~21 MB of renderable text. One
 * asset of that size would be parsed on every cold start and would blow the
 * per-file asset budget, so the library is written as one file per
 * class+subject (0.02–3.6 MB raw, 0.02–0.89 MB gzip) plus a small `index.json`
 * that carries the class → subject → unit → topic tree. The app reads the index
 * first and a shard only when the student opens that subject.
 *
 * WHAT IS NOT SHIPPED
 * Nothing here is authored. Every string is copied from the note record; the
 * only generated values are (a) comparison tables built from the note's own
 * fields and (b) a diagram *search query* per note, which the app resolves to a
 * real licensed image at runtime. No fact is invented and no image is hotlinked.
 */
import { readFileSync, readdirSync, statSync, writeFileSync, mkdirSync, rmSync, existsSync } from "node:fs";
import { dirname, join, resolve, relative } from "node:path";
import { createHash } from "node:crypto";

const root = process.cwd();
const conceptsRoot = resolve(root, "content/notes/concepts");
const theoryRoot = resolve(root, "content/notes/theory");
const assetsRoot = resolve(root, "android-native/app/src/main/assets/notes");

const check = process.argv.includes("--check");

/* ───────────────────────────── helpers ───────────────────────────── */

const titleCase = (slug) =>
  slug.replace(/[-_]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()).trim();

const asList = (v) => (Array.isArray(v) ? v.filter((x) => x != null && x !== "") : []);
const asText = (v) => (typeof v === "string" ? v.trim() : "");

/** Flatten a field that may be a string, list of strings, or list of objects. */
function toLines(value) {
  if (value == null) return [];
  if (typeof value === "string") return value.trim() ? [value.trim()] : [];
  if (Array.isArray(value)) {
    return value
      .map((item) => (typeof item === "string" ? item.trim() : JSON.stringify(item)))
      .filter((s) => s.length > 0);
  }
  if (typeof value === "object") return [JSON.stringify(value)];
  return [];
}

function walk(dir) {
  const found = [];
  const walkOne = (current) => {
    for (const entry of readdirSync(current)) {
      const full = join(current, entry);
      if (statSync(full).isDirectory()) walkOne(full);
      else if (entry.endsWith(".json")) found.push(full);
    }
  };
  if (!statSync(dir, { throwIfNoEntry: false })?.isDirectory()) return found;
  walkOne(dir);
  return found;
}

/* ────────────────── code-built tables (app-only value) ────────────────── */

/**
 * A "At a glance" two-column table from `keyPoints`.
 *
 * Only built when there are enough points to be worth a table, and each row is
 * the point's own lead ("Label: detail") split at the first colon. A point
 * without a colon becomes a full-width row rather than an invented label.
 */
function glanceTable(keyPoints) {
  if (keyPoints.length < 4) return null;
  const rows = keyPoints.slice(0, 8).map((point) => {
    const at = point.indexOf(":");
    if (at > 0 && at < 60) {
      return [point.slice(0, at).trim(), point.slice(at + 1).trim()];
    }
    return [point];
  });
  return { caption: "At a glance", headers: ["Point", "Detail"], rows };
}

/**
 * "Formula sheet": every `formulas` entry as formula → what it says.
 *
 * Splits on the first colon, which is how the corpus writes them
 * ("Instantaneous velocity: $v = dx/dt$").
 */
function formulaTable(formulas) {
  if (formulas.length < 3) return null;
  const rows = formulas
    .map((line) => {
      const at = line.indexOf(":");
      if (at <= 0 || at > 80) return null;
      return [line.slice(0, at).trim(), line.slice(at + 1).trim()];
    })
    .filter(Boolean);
  if (rows.length < 3) return null;
  return { caption: "Formula sheet", headers: ["Quantity / name", "Formula"], rows };
}

/**
 * "Common confusions": the corpus writes these as
 * `❌ wrong claim ✅ correction`. Rows are built only from entries that actually
 * contain both halves; anything else is left out rather than mangled.
 */
function confusionTable(confusion) {
  const rows = [];
  for (const line of confusion) {
    const wrong = line.split("❌")[1]?.split("✅")[0];
    const right = line.split("✅")[1];
    if (!wrong || !right) continue;
    const clean = (s) => s.replace(/["""'']/g, "").replace(/\s+/g, " ").trim();
    rows.push([clean(wrong), clean(right)]);
  }
  if (rows.length < 2) return null;
  return { caption: "Common confusions", headers: ["Instead of thinking", "Correct idea"], rows };
}

/** "Bounds & limits": where each formula stops holding. */
function boundsTable(bounds) {
  if (bounds.length < 2) return null;
  return {
    caption: "Bounds & limits",
    headers: ["Case", "Where it stops holding"],
    rows: bounds.slice(0, 8).map((b) => {
      const at = b.indexOf(":");
      return at > 0 && at < 60 ? [b.slice(0, at).trim(), b.slice(at + 1).trim()] : [b];
    }),
  };
}

/* ─────────────────────── website tab taxonomy ─────────────────────── */
/*
 * The website's topic page (components/content/content-tabs.tsx) ships these
 * tabs. The app must use the SAME labels — it previously invented its own
 * (Notes/Concepts/Formula/Examples/PYQs/Mindmap), which is why nothing lined up.
 * App-only extras (Diagrams, Tables) are appended after the website set.
 */
const TAB_NOTES = "Notes";
const TAB_MCQ = "MCQs";
const TAB_NUMERICALS = "Numericals";
const TAB_EXAM_TIPS = "Exam Tips";
const TAB_BOUNDS = "Bounds & Limits";
const TAB_TABLES = "Tables";
const TAB_DIAGRAMS = "Diagrams";
const TAB_MINDMAP = "Mindmap";

/** Build the section list for one concept note, in website tab order. */
function sectionsFor(d) {
  const sections = [];
  const push = (key, heading, tab, items) => {
    if (items.length) sections.push({ key, heading, tab, items });
  };

  push("notes", "Notes", TAB_NOTES, toLines(d.notes));
  push("summary", "Summary", TAB_NOTES, toLines(d.summary));
  push("keyPoints", "Key points", TAB_NOTES, toLines(d.keyPoints));
  push("importantConcepts", "Important concepts", TAB_NOTES, toLines(d.importantConcepts));
  push("importantStatements", "Important statements", TAB_NOTES, toLines(d.importantStatements));
  push("universalFacts", "Universal facts", TAB_NOTES, toLines(d.universalFacts));
  push("examNotes", "Exam notes", TAB_EXAM_TIPS, toLines(d.examNotes));
  push("examShortTricks", "Short tricks", TAB_EXAM_TIPS, toLines(d.examShortTricks));
  push("specialNotes", "Special notes", TAB_EXAM_TIPS, toLines(d.specialNotes));
  push("importantNotes", "Important notes", TAB_EXAM_TIPS, toLines(d.importantNotes));
  push("importantTasks", "Important tasks", TAB_EXAM_TIPS, toLines(d.importantTasks));
  push("confusion", "Common confusions", TAB_BOUNDS, toLines(d.confusion));
  push("bounds", "Bounds & limits", TAB_BOUNDS, toLines(d.bounds));
  push("specificConditions", "Specific conditions", TAB_BOUNDS, toLines(d.specificConditions));
  push("numericals", "Numericals", TAB_NUMERICALS, toLines(d.numericals));
  push("examples", "Worked examples", TAB_NUMERICALS, toLines(d.examples));
  push("practice", "Practice", TAB_NUMERICALS, toLines(d.practice));
  push("practiceQuestions", "Practice questions", TAB_NUMERICALS, toLines(d.practiceQuestions));

  return sections;
}

/** MCQs as answerable records (question + options + answer key). */
function mcqsFor(d) {
  const raw = asList(d.mcqs).length ? asList(d.mcqs) : asList(d.mcs);
  return raw
    .map((q) => ({
      question: asText(q?.question),
      options: asList(q?.options).map(String),
      answer: asText(q?.answer),
    }))
    .filter((q) => q.question && q.options.length >= 2);
}

/** Worked exercises keep their steps — the website shows question → steps → answer. */
function exercisesFor(d) {
  return asList(d.exercises)
    .map((e) => ({
      question: asText(e?.question),
      steps: asList(e?.steps).map(String),
      answer: asText(e?.answer),
    }))
    .filter((e) => e.question);
}

/** The mindmap record, flattened to the shape the app draws. */
function mindmapFor(d) {
  const m = d.mindmap;
  if (!m || typeof m !== "object") return null;
  const branches = asList(m.branches).map((b) => ({
    topic: asText(b?.topic),
    subtopics: asList(b?.subtopics).map((s) => ({
      name: asText(s?.name),
      points: asList(s?.points).map(String),
    })),
  }));
  if (!branches.length) return null;
  return { central: asText(m.centralConcept), branches };
}

/** A Google/Wikimedia diagram query for a note — resolved at runtime, not embedded. */
function diagramFor(title, subject, cls) {
  const year = /^class-(\d+)/.exec(cls)?.[1] ?? "";
  return {
    caption: `Diagram for ${title}`,
    imageUrl: null,
    searchQuery: `${title} diagram class ${year} ${subject} NEB`.replace(/\s+/g, " ").trim(),
  };
}

/**
 * Read authored diagram slots from the concept file's `diagrams` field.
 * Each entry must have at least a `searchQuery` or `imageUrl`.
 * Falls back to the auto-generated single slot only when none are authored.
 */
function diagramsFor(d, title, subject, cls) {
  const authored = asList(d.diagrams)
    .map((item) => ({
      caption: asText(item?.caption) || `Diagram for ${title}`,
      imageUrl: item?.imageUrl ?? null,
      searchQuery: asText(item?.searchQuery) || "",
    }))
    .filter((item) => item.searchQuery.trim().length > 0 || item.imageUrl);
  if (authored.length > 0) return authored;
  return [diagramFor(title, subject, cls)];
}

/* ───────────────────────────── build ───────────────────────────── */

const shards = new Map(); // "class-11/physics" -> { class, subject, notes: [] }
const index = new Map(); // class -> { label, subjects: Map }

for (const file of walk(conceptsRoot)) {
  let d;
  try {
    d = JSON.parse(readFileSync(file, "utf-8"));
  } catch {
    continue; // a malformed note must not fail the whole asset
  }

  const rel = relative(conceptsRoot, file).replace(/\\/g, "/");
  const parts = rel.split("/");
  if (parts.length < 4) continue;
  const cls = parts[0];
  const subject = parts[1];
  const unitSlug = parts[2];
  const fileSlug = parts[parts.length - 1].replace(/\.json$/, "");

  const title = asText(d.title) || asText(d.topicTitle) || titleCase(fileSlug);
  const topicSlug = asText(d.topicSlug) || fileSlug;

  const keyPoints = toLines(d.keyPoints);
  const formulas = toLines(d.formulas);
  const confusion = toLines(d.confusion);
  const bounds = toLines(d.bounds);

  const tables = [
    glanceTable(keyPoints),
    formulaTable(formulas),
    confusionTable(confusion),
    boundsTable(bounds),
  ].filter(Boolean);

  const sections = sectionsFor(d);
  const mcqs = mcqsFor(d);
  const exercises = exercisesFor(d);
  const mindmap = mindmapFor(d);

  if (!sections.length && !tables.length && !mcqs.length && !exercises.length) continue;

  // Which website tabs this note can actually fill.
  const filled = new Set(sections.map((s) => s.tab));
  if (tables.length) filled.add(TAB_TABLES);
  if (mcqs.length) filled.add(TAB_MCQ);
  if (exercises.length) filled.add(TAB_NUMERICALS);
  if (mindmap) filled.add(TAB_MINDMAP);
  filled.add(TAB_DIAGRAMS); // every note gets a query-resolved diagram slot

  const note = {
    id: `${cls}/${subject}/${unitSlug}/${fileSlug}`,
    unitSlug,
    unitTitle: asText(d.unitTitle) || titleCase(unitSlug),
    topicSlug,
    title,
    summary: asText(d.summary),
    tabs: [
      TAB_NOTES,
      TAB_MCQ,
      TAB_NUMERICALS,
      TAB_EXAM_TIPS,
      TAB_BOUNDS,
      TAB_TABLES,
      TAB_DIAGRAMS,
      TAB_MINDMAP,
    ],
    filledTabs: [...filled],
    sections,
    tables,
    diagrams: diagramsFor(d, title, subject, cls),
    mcqs,
    exercises,
    mindmap,
    itemCount:
      sections.reduce((n, s) => n + s.items.length, 0) +
      mcqs.length +
      exercises.length +
      tables.reduce((n, t) => n + t.rows.length, 0),
  };

  const key = `${cls}/${subject}`;
  if (!shards.has(key)) shards.set(key, { class: cls, subject, notes: [] });
  shards.get(key).notes.push(note);

  if (!index.has(cls)) index.set(cls, { subjects: new Map() });
  const clsEntry = index.get(cls);
  if (!clsEntry.subjects.has(subject)) clsEntry.subjects.set(subject, { units: new Map(), count: 0 });
  const subjEntry = clsEntry.subjects.get(subject);
  subjEntry.count += 1;
  if (!subjEntry.units.has(unitSlug)) {
    subjEntry.units.set(unitSlug, { slug: unitSlug, title: note.unitTitle, count: 0, topics: [] });
  }
  const unitEntry = subjEntry.units.get(unitSlug);
  unitEntry.count += 1;
  // Topic titles live in the index too, so the library can search every note in
  // the app without opening a single shard. The slug MUST be the file slug,
  // because that is what `note.id` carries — using the record's `topicSlug` left
  // 1 468 notes unopenable from the browse tree (the id lookup missed).
  unitEntry.topics.push({ slug: fileSlug, title, topicSlug });
}

/* Unit guides: the 26 class-11 theory notes, one per unit. Attached to the unit
 * they name so a student opening "Kinematics" sees its unit guide above the
 * per-topic notes. */
const unitGuides = new Map(); // "class-11/physics" -> Map(unitSlug -> guide)
for (const file of walk(theoryRoot)) {
  let d;
  try {
    d = JSON.parse(readFileSync(file, "utf-8"));
  } catch {
    continue;
  }
  const rel = relative(theoryRoot, file).replace(/\\/g, "/");
  const parts = rel.split("/");
  if (parts.length < 3) continue;
  const cls = parts[0];
  const subject = parts[1];
  const slug = parts[parts.length - 1].replace(/\.json$/, "");

  const sections = [
    ["notes", "Notes", TAB_NOTES, toLines(d.notes)],
    ["confusion", "Common confusions", TAB_BOUNDS, toLines(d.confusion)],
    ["examNotes", "Exam notes", TAB_EXAM_TIPS, toLines(d.examNotes)],
  ]
    .map(([key, heading, tab, items]) => ({ key, heading, tab, items }))
    .filter((s) => s.items.length);
  if (!sections.length) continue;

  const guide = {
    id: `${cls}/${subject}/${slug}`,
    slug,
    title: asText(d.title) || titleCase(slug),
    summary: asText(d.summary),
    sections,
    tables: asList(d.tables)
      .map((t) => ({
        caption: asText(t.caption),
        headers: asList(t.headers).map(String),
        rows: asList(t.rows).map((r) => asList(r).map(String)),
      }))
      .filter((t) => t.headers.length && t.rows.length),
    flows: asList(d.flows)
      .map((f) => ({
        label: asText(f.label) || "Reasoning",
        steps: asList(f.steps).map(String).filter(Boolean),
      }))
      .filter((f) => f.steps.length),
    diagrams: asList(d.diagrams)
      .map((x) => ({
        caption: asText(x.caption),
        imageUrl: asText(x.imageUrl) || null,
        searchQuery: asText(x.searchQuery),
      }))
      .filter((x) => x.caption || x.searchQuery),
  };

  const key = `${cls}/${subject}`;
  if (!unitGuides.has(key)) unitGuides.set(key, new Map());
  unitGuides.get(key).set(slug, guide);
}

/* ───────────────────────────── write ───────────────────────────── */

const output = new Map(); // relative path -> JSON text

for (const [key, shard] of [...shards.entries()].sort()) {
  const guides = unitGuides.get(key);
  const payload = {
    class: shard.class,
    subject: shard.subject,
    notes: shard.notes.sort((a, b) => a.id.localeCompare(b.id)),
    unitGuides: guides ? [...guides.values()].sort((a, b) => a.slug.localeCompare(b.slug)) : [],
  };
  output.set(`${key}.json`, JSON.stringify(payload));
}

const indexPayload = {
  // No timestamp on purpose: the drift gate byte-compares this file, so a clock
  // value would report drift on every run that changed nothing.
  classes: [...index.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([cls, entry]) => ({
      slug: cls,
      label: titleCase(cls),
      noteCount: [...entry.subjects.values()].reduce((n, s) => n + s.count, 0),
      subjects: [...entry.subjects.entries()]
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([subject, s]) => ({
          slug: subject,
          label: titleCase(subject),
          shard: `notes/${cls}/${subject}.json`,
          noteCount: s.count,
          units: [...s.units.values()]
            .sort((a, b) => a.slug.localeCompare(b.slug))
            .map((u) => ({
              slug: u.slug,
              title: u.title,
              count: u.count,
              topics: u.topics.sort((a, b) => a.slug.localeCompare(b.slug)),
            })),
        })),
    })),
};
output.set("index.json", JSON.stringify(indexPayload));

/* ───────────────────────────── gate ───────────────────────────── */

const digest = createHash("sha256");
for (const [rel, text] of [...output.entries()].sort()) digest.update(rel).update(text);
const signature = digest.digest("hex");
output.set(".signature", signature);

if (check) {
  const problems = [];
  for (const [rel, text] of output) {
    if (rel === ".signature") continue;
    const target = join(assetsRoot, rel);
    if (!existsSync(target)) problems.push(`missing ${rel}`);
    else if (readFileSync(target, "utf-8") !== text) problems.push(`stale ${rel}`);
  }
  // A file in the tree that the generator no longer writes is also drift.
  for (const file of walk(assetsRoot)) {
    const rel = relative(assetsRoot, file).replace(/\\/g, "/");
    if (!output.has(rel)) problems.push(`orphan ${rel}`);
  }
  if (problems.length) {
    console.error(`DRIFT: ${problems.length} asset(s) out of date.`);
    for (const p of problems.slice(0, 20)) console.error("  " + p);
    console.error("Run: node content-tools/native-note-library.mjs");
    process.exit(1);
  }
  const noteCount = [...shards.values()].reduce((n, s) => n + s.notes.length, 0);
  console.log(`native notes in sync (${noteCount} notes, ${shards.size} shards).`);
  process.exit(0);
}

rmSync(assetsRoot, { recursive: true, force: true });
mkdirSync(assetsRoot, { recursive: true });
let totalBytes = 0;
for (const [rel, text] of output) {
  if (rel === ".signature") continue;
  const target = join(assetsRoot, rel);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, text, "utf-8");
  totalBytes += Buffer.byteLength(text);
}
const noteCount = [...shards.values()].reduce((n, s) => n + s.notes.length, 0);
const guideCount = [...unitGuides.values()].reduce((n, m) => n + m.size, 0);
console.log(
  `native notes written: ${noteCount} notes + ${guideCount} unit guides, ` +
    `${shards.size} shards, ${(totalBytes / 1e6).toFixed(2)} MB at ${relative(root, assetsRoot)}`,
);
