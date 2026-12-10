/**
 * Builds the native note library asset.
 *
 *   node content-tools/native-note-library.mjs     (npm run native:notes)
 *
 * Source of truth: `content/notes/theory/<class>/<subject>/<slug>.json` — the
 * same files the website's note pages read. Bundling them (560 KB for 26 notes)
 * makes the library readable with no network at all, which is the whole point of
 * a native note surface.
 *
 * Deliberately NOT bundled: `content/notes/concepts/**` is ~106 MB across 1 477
 * real files. Those stay server-backed; only their *index* is written here, so
 * search and facet counts still work offline without shipping the corpus.
 */
import { readFileSync, readdirSync, statSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

const root = process.cwd();
const theoryRoot = resolve(root, "content/notes/theory");
const conceptsRoot = resolve(root, "content/notes/concepts");
const out = resolve(root, "android-native/app/src/main/assets/info/note-library.json");

const titleCase = (slug) =>
  slug
    .replace(/[-_]/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .trim();

const asList = (value) => (Array.isArray(value) ? value.filter((v) => v != null) : []);
const asText = (value) => (typeof value === "string" ? value.trim() : "");

/**
 * Every field the note detail screen can render, kept in a stable order, with
 * the website tab it belongs to.
 *
 * The website's topic page lists six content tabs — Notes, Concepts, Formula,
 * Examples, PYQs, Mindmap. Each one is backed by these source fields, so the app
 * filters real content instead of showing empty placeholders.
 */
const SECTIONS = [
  ["notes", "Notes", "Notes"],
  ["keyPoints", "Key points", "Concepts"],
  ["importantConcepts", "Important concepts", "Concepts"],
  ["importantStatements", "Important statements", "Concepts"],
  ["universalFacts", "Universal facts", "Concepts"],
  ["confusion", "Common confusion", "Concepts"],
  ["formulas", "Formulas", "Formula"],
  ["examples", "Examples", "Examples"],
  ["practice", "Practice", "PYQs"],
  ["practiceQuestions", "Practice questions", "PYQs"],
  ["mcqs", "MCQs", "PYQs"],
  ["exercises", "Exercises", "PYQs"],
  ["mindmap", "Mindmap", "Mindmap"],
  ["examNotes", "Exam notes", "Notes"],
  ["examShortTricks", "Short tricks", "Notes"],
  ["specialNotes", "Special notes", "Notes"],
  ["importantNotes", "Important notes", "Notes"],
  ["importantTasks", "Important tasks", "Notes"],
  ["bounds", "Scope", "Notes"],
];

function walkTheory(dir) {
  const found = [];
  const walk = (current) => {
    for (const entry of readdirSync(current)) {
      const full = join(current, entry);
      if (statSync(full).isDirectory()) walk(full);
      else if (entry.endsWith(".json")) found.push(full);
    }
  };
  if (!statSync(theoryRoot, { throwIfNoEntry: false })?.isDirectory()) return found;
  walk(dir);
  return found;
}

const notes = [];
for (const file of walkTheory(theoryRoot)) {
  let data;
  try {
    data = JSON.parse(readFileSync(file, "utf-8"));
  } catch {
    continue; // a malformed note must not fail the whole asset
  }
  const rel = file.slice(theoryRoot.length + 1).replace(/\\/g, "/");
  const parts = rel.split("/");
  const cls = parts[0] ?? "";
  const subject = parts[1] ?? "";
  const slug = (parts[parts.length - 1] ?? "").replace(/\.json$/, "");

  const sections = SECTIONS.map(([key, heading, tab]) => ({
    key,
    heading,
    tab,
    items: asList(data[key]).map((v) => (typeof v === "string" ? v : JSON.stringify(v))),
  })).filter((s) => s.items.length > 0);

  // Upgraded note slots. All optional: a note without them still renders.
  const tables = asList(data.tables)
    .map((t) => ({
      caption: asText(t.caption),
      headers: asList(t.headers).map(String),
      rows: asList(t.rows).map((row) => asList(row).map(String)),
    }))
    .filter((t) => t.headers.length > 0 && t.rows.length > 0);

  const diagrams = asList(data.diagrams)
    .map((d) => ({
      caption: asText(d.caption),
      imageUrl: asText(d.imageUrl) || null,
      searchQuery: asText(d.searchQuery),
    }))
    .filter((d) => d.caption || d.imageUrl || d.searchQuery);

  const flows = asList(data.flows)
    .map((f) => ({
      label: asText(f.label) || "Reasoning",
      steps: asList(f.steps).map(String).filter((s) => s.trim()),
    }))
    .filter((f) => f.steps.length > 0);

  if (sections.length === 0 && !asText(data.summary) && tables.length === 0) continue;

  notes.push({
    id: `${cls}/${subject}/${slug}`,
    cls,
    subject,
    slug,
    title: asText(data.title) || titleCase(slug),
    summary: asText(data.summary),
    sections,
    // Which website content tabs this note can actually fill.
    tabs: [...new Set(sections.map((s) => s.tab))],
    tables,
    diagrams,
    flows,
    itemCount: sections.reduce((n, s) => n + s.items.length, 0),
  });
}

notes.sort((a, b) => a.cls.localeCompare(b.cls) || a.subject.localeCompare(b.subject) || a.title.localeCompare(b.title));

// Index-only concept entries (no bodies) so search covers the whole corpus.
const concepts = [];
if (statSync(conceptsRoot, { throwIfNoEntry: false })?.isDirectory()) {
  const stack = [conceptsRoot];
  while (stack.length) {
    const dir = stack.pop();
    for (const entry of readdirSync(dir)) {
      const full = join(dir, entry);
      if (statSync(full).isDirectory()) {
        stack.push(full);
        continue;
      }
      if (!entry.endsWith(".json") || entry.startsWith("_")) continue;
      if (statSync(full).size < 2048) continue; // placeholders carry no content
      let data;
      try {
        data = JSON.parse(readFileSync(full, "utf-8"));
      } catch {
        continue;
      }
      const rel = full.slice(conceptsRoot.length + 1).replace(/\\/g, "/");
      const parts = rel.split("/");
      concepts.push({
        id: `concept:${rel}`,
        cls: parts[0] ?? "",
        subject: parts[1] ?? "",
        title: asText(data.title) || asText(data.topicTitle) || titleCase(entry.replace(/\.json$/, "")),
      });
    }
  }
}

const payload = {
  generatedAt: new Date().toISOString().slice(0, 10),
  notes,
  concepts,
};

mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, JSON.stringify(payload, null, 1));

console.log(`${notes.length} theory notes (bundled) →`, out);
console.log(`${concepts.length} concept notes indexed (not bundled)`);
