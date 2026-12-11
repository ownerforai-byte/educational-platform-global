/**
 * Generates the native rails catalog
 * (`android-native/.../ui/screens/rails/RailsCatalog.kt`) from the authored
 * corpus. The app cannot list a content directory at runtime, so this manifest
 * is the port of `content/visuals/rails/**` — the corpus is the source of
 * truth and this file is regenerated from it.
 *
 *   node content-tools/native-rails-catalog.mjs           # write the catalog
 *   node content-tools/native-rails-catalog.mjs --check   # fail if out of date
 *
 * Two lists come out of it:
 *
 *  - `pathsBySubject` — EVERY rail file, ordered like a student reads them:
 *    class 11 before class 12, subjects in website order, units in OFFICIAL
 *    SYLLABUS order (`frontend/lib/core/syllabus.ts` — the ordering source of
 *    truth), a unit's canonical card before its extra topic cards.
 *
 *  - `homePathsBySubject` — the Home shortlist: at most
 *    `MAX_HOME_CARDS_PER_SUBJECT` READY cards per subject, at most ONE per
 *    unit, so a rail shows many units instead of repeating a single unit. A
 *    card that carries a conceptual figure wins its unit, six cards come from
 *    class 11 and the rest from class 12. Readiness mirrors `RailReadiness.kt`
 *    and `railReadiness` in `frontend/lib/home-rails-corpus.ts` exactly, so a
 *    half-authored card never reaches the shortlist.
 *
 * The generator never reads a rail body beyond `draft`, `card` and the rows'
 * labels/text/figure presence — it does not copy SVG payloads into the
 * manifest.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const OUT = path.join(
  ROOT,
  "android-native/app/src/main/java/com/ravikisan/platform/compose/ui/screens/rails/RailsCatalog.kt",
);

const CHECK = process.argv.includes("--check");

/* ── the rail subjects, in website order (`HOME_SUBJECT_RAILS`) ──────────── */
const SUBJECTS = ["physics", "chemistry", "biology", "mathematics", "english", "nepali"];
/** Class dirs in the order the rails read, with their syllabus class slug. */
const CLASSES = [
  { dir: "class-11", syllabus: "class-11-notes" },
  { dir: "class-12", syllabus: "class-12-notes" },
];

/** Home shortlist cap — must match `RailSubjects.MAX_HOME_CARDS_PER_SUBJECT`. */
const MAX_HOME_CARDS_PER_SUBJECT = 8;
/** Class split of the shortlist: 6 units from class 11, then 2 from class 12. */
const HOME_CLASS_QUOTA = { "class-11": 6, "class-12": 2 };

const RAIL_SUFFIX = ".rail.json";
const TODO_MARKER = "TODO";

/** Canonical row labels per subject (mirror of `RailReadiness.rowsForSubject`). */
const STEM_ROWS = [
  "Concept",
  "Formula",
  "Conditions",
  "Special cases",
  "Solved",
  "Limitation",
  "Derivation",
  "Shortcut",
  "Board question",
];
const ENGLISH_ROWS = [
  "Overview",
  "Key idea",
  "Context and distinctions",
  "Forms and features",
  "Worked example",
  "Interpretation notes",
  "Step-by-step analysis",
  "Writing guidance",
  "Practice question",
];
const NEPALI_ROWS = [
  "पाठको सार",
  "मूल विचार",
  "प्रसङ्ग र भिन्नता",
  "साहित्यिक रूप र विशेषता",
  "हल गरिएको उदाहरण",
  "व्याख्यात्मक टिप्पणी",
  "क्रमबद्ध विश्लेषण",
  "लेखन मार्गदर्शन",
  "अभ्यास प्रश्न",
];

const rowsForSubject = (subject) =>
  subject === "english" ? ENGLISH_ROWS : subject === "nepali" ? NEPALI_ROWS : STEM_ROWS;

const isTodo = (text) =>
  typeof text !== "string" || text.trim().length === 0 || text.trimStart().startsWith(TODO_MARKER);

/**
 * Filler text a seeding pass left behind ("… भर्ने चरणमा", "to be filled").
 * Matched as substrings — the marker sits mid-sentence — and a row holding one
 * is unwritten exactly like a TODO row. Mirrors RAIL_SCAFFOLD_MARKERS in
 * frontend/lib/home-rails-corpus.ts and SCAFFOLD_MARKERS in RailReadiness.kt.
 */
const SCAFFOLD_MARKERS = ["भर्ने चरणमा", "to be filled", "coming soon", "placeholder"];

const isScaffold = (text) => {
  if (typeof text !== "string") return false;
  const lower = text.toLowerCase();
  return SCAFFOLD_MARKERS.some((marker) => lower.includes(marker.toLowerCase()));
};

/** A row is usable only when it is written AND free of filler. */
const isWritten = (text) => !isTodo(text) && !isScaffold(text);

/**
 * Syllabus unit order per class/subject. Read from the TypeScript source (the
 * repo's ordering authority) without needing a build step: every unit block
 * under a subject has `id: "<slug>"`, in curriculum order.
 */
function syllabusUnitOrder() {
  const file = path.join(ROOT, "frontend/lib/core/syllabus.ts");
  const src = fs.readFileSync(file, "utf8");
  const out = new Map(); // `${classDir}/${subject}` -> [unitId]
  let currentClass = null;
  let currentSubject = null;
  for (const line of src.split(/\r?\n/)) {
    const classMatch = /\bslug:\s*"(class-\d+-notes)"/.exec(line);
    if (classMatch && !currentSubject) {
      currentClass = classMatch[1];
      out.set(`${currentClass}/*`, []);
      continue;
    }
    const subjectMatch = /^\s{8}slug:\s*"([a-z0-9-]+)",\s*$/.exec(line);
    if (subjectMatch && currentClass) {
      currentSubject = subjectMatch[1];
      out.set(`${currentClass}/${currentSubject}`, []);
      continue;
    }
    const unitMatch = /^\s{12}id:\s*"([a-z0-9-]+)",\s*$/.exec(line);
    if (unitMatch && currentClass && currentSubject) {
      out.get(`${currentClass}/${currentSubject}`).push(unitMatch[1]);
      continue;
    }
    if (/^\s{6}\],?\s*$/.test(line) || /^\s{4}\},?\s*$/.test(line)) {
      // Closing a subject's units array, or the subject object itself.
      if (/^\s{4}\},?\s*$/.test(line)) currentSubject = null;
      if (/^\s{2}\},?\s*$/.test(line)) currentClass = null;
    }
  }
  return out;
}

/** Readiness reasons for one parsed card (mirror of `RailReadiness.reasons`). */
function readinessReasons(record, subject) {
  const reasons = [];
  if (record.draft === true) reasons.push("draft");
  const rows = Array.isArray(record.rows) ? record.rows : [];
  for (const want of rowsForSubject(subject)) {
    const row = rows.find((r) => r && r.label === want);
    if (!row) reasons.push(`missing:${want}`);
    else if (isTodo(row.text)) reasons.push(`todo:${want}`);
    else if (isScaffold(row.text)) reasons.push(`filler:${want}`);
  }
  if (isTodo(record.card?.title)) reasons.push("todo:title");
  if (isTodo(record.card?.tag)) reasons.push("todo:tag");
  return reasons;
}

/** How many conceptual figures a card carries (its "diagram weight"). */
const figureCount = (record) =>
  (Array.isArray(record.rows) ? record.rows : []).filter(
    (r) => r && r.figure && typeof r.figure.svg === "string" && r.figure.svg.trim(),
  ).length;

/** Cards of one unit dir, canonical `<unit>.rail.json` first, then by name. */
function unitFiles(dir, unitDir) {
  const full = path.join(dir, unitDir);
  if (!fs.existsSync(full)) return [];
  const canonical = `${unitDir}${RAIL_SUFFIX}`;
  return fs
    .readdirSync(full)
    .filter((f) => f.endsWith(RAIL_SUFFIX))
    .sort((a, b) => {
      if (a === canonical) return -1;
      if (b === canonical) return 1;
      return a.localeCompare(b);
    });
}

const order = syllabusUnitOrder();

/** A unit's winning card for the Home shortlist, or null when none is ready. */
function bestReadyCard(classDir, subject, unitDir) {
  const dir = path.join(ROOT, "content/visuals/rails", classDir, subject, unitDir);
  let best = null;
  for (const name of unitFiles(path.join(ROOT, "content/visuals/rails", classDir, subject), unitDir)) {
    let record;
    try {
      record = JSON.parse(fs.readFileSync(path.join(dir, name), "utf8"));
    } catch {
      continue; // unparseable file never blocks the rest of the unit
    }
    if (readinessReasons(record, subject).length > 0) continue;
    const figs = figureCount(record);
    const rows = Array.isArray(record.rows) ? record.rows.length : 0;
    const score = figs * 100 + Math.min(rows, 24);
    if (!best || score > best.score) best = { name, score, figs };
  }
  return best;
}

/* ── build both manifests ─────────────────────────────────────────────────── */

const pathsBySubject = new Map(SUBJECTS.map((s) => [s, []]));
const homePathsBySubject = new Map(SUBJECTS.map((s) => [s, []]));
const stats = { files: 0, ready: 0 };

for (const { dir: classDir, syllabus } of CLASSES) {
  const units = order.get(`${syllabus}/*`) ?? [];
  for (const subject of SUBJECTS) {
    const unitIds = order.get(`${syllabus}/${subject}`) ?? [];
    // Syllabus order first; then any on-disk unit the syllabus does not name
    // (defensive: a new corpus dir must never vanish from the manifest).
    const base = path.join(ROOT, "content/visuals/rails", classDir, subject);
    const onDisk = fs.existsSync(base)
      ? fs.readdirSync(base, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name)
      : [];
    const seen = new Set();
    const ordered = [];
    for (const id of [...unitIds, ...onDisk.sort()]) {
      if (seen.has(id)) continue;
      seen.add(id);
      ordered.push(id);
    }
    void units;

    for (const unitDir of ordered) {
      const files = unitFiles(base, unitDir);
      for (const name of files) {
        const rel = `visuals/rails/${classDir}/${subject}/${unitDir}/${name}`;
        pathsBySubject.get(subject).push(rel);
        stats.files += 1;
      }
      const winner = bestReadyCard(classDir, subject, unitDir);
      if (winner) {
        stats.ready += 1;
        homePathsBySubject
          .get(subject)
          .push({ rel: `visuals/rails/${classDir}/${subject}/${unitDir}/${winner.name}`, classDir });
      }
    }
  }
}

/* Home shortlist: class quota first (0 figure cards do not qualify), then pad. */
for (const subject of SUBJECTS) {
  const candidates = homePathsBySubject.get(subject);
  const picked = [];
  for (const classDir of ["class-11", "class-12"]) {
    const quota = HOME_CLASS_QUOTA[classDir] ?? 0;
    const ofClass = candidates.filter((c) => c.classDir === classDir);
    picked.push(...ofClass.slice(0, quota));
  }
  if (picked.length < MAX_HOME_CARDS_PER_SUBJECT) {
    for (const candidate of candidates) {
      if (picked.length >= MAX_HOME_CARDS_PER_SUBJECT) break;
      if (!picked.includes(candidate)) picked.push(candidate);
    }
  }
  homePathsBySubject.set(subject, picked.slice(0, MAX_HOME_CARDS_PER_SUBJECT).map((c) => c.rel));
}

/* ── emit the Kotlin source ───────────────────────────────────────────────── */

const perSubjectCounts = SUBJECTS.map((s) => `${s} ${pathsBySubject.get(s).length}`).join(", ");
const perSubjectHome = SUBJECTS.map((s) => `${s} ${homePathsBySubject.get(s).length}`).join(", ");

const listBlock = (paths, indent = "            ") =>
  paths.map((p) => `${indent}"${p}",`).join("\n");

const kotlin = `package com.ravikisan.platform.compose.ui.screens.rails

/**
 * Static manifest of home-rail card paths, GENERATED from the authored corpus
 * under content/visuals/rails by \`content-tools/native-rails-catalog.mjs\`.
 * Do not hand-edit — regenerate it when rail files are added, renamed or
 * removed:
 *
 *     node content-tools/native-rails-catalog.mjs
 *
 * The app cannot list a content directory at runtime, so this manifest is the
 * path list the rails repository fetches through
 * SyllabusRepository.loadContentFile ("visuals/rails/..." is served by
 * GET /api/ravikishan-notes).
 *
 *  - pathsBySubject: EVERY rail file, in the order a student reads it —
 *    class 11 before class 12, subjects in website order, units in official
 *    syllabus order (frontend/lib/core/syllabus.ts), a unit's canonical card
 *    before its extra topic cards.
 *  - homePathsBySubject: the Home shortlist — up to
 *    RailSubjects.MAX_HOME_CARDS_PER_SUBJECT ready cards per subject, at most
 *    ONE per unit, so a rail walks through many units instead of repeating
 *    one. The card carrying the most conceptual figures wins its unit, six
 *    cards come from class 11 and two from class 12, and readiness follows
 *    RailReadiness at generation time as well as at runtime.
 *
 * Coverage: ${stats.files} rail files (${perSubjectCounts});
 * home shortlist ${perSubjectHome}.
 */
object RailsCatalog {

    val pathsBySubject: Map<String, List<String>> = mapOf(
${SUBJECTS.map((subject) => `        "${subject}" to listOf(\n${listBlock(pathsBySubject.get(subject))}\n        ),`).join("\n")}
    )

    val homePathsBySubject: Map<String, List<String>> = mapOf(
${SUBJECTS.map((subject) => {
  const paths = homePathsBySubject.get(subject);
  return paths.length
    ? `        "${subject}" to listOf(\n${listBlock(paths)}\n        ),`
    : `        "${subject}" to emptyList(),`;
}).join("\n")}
    )

    /** Every rail file of one subject (empty for an unknown subject). */
    fun pathsFor(subjectSlug: String): List<String> = pathsBySubject[subjectSlug].orEmpty()

    /** The Home shortlist of one subject (at most the per-subject cap). */
    fun homePathsFor(subjectSlug: String): List<String> = homePathsBySubject[subjectSlug].orEmpty()

    /** Total rail files carried by the manifest. */
    val totalPaths: Int = pathsBySubject.values.sumOf { it.size }
}
`;

if (CHECK) {
  const current = fs.existsSync(OUT) ? fs.readFileSync(OUT, "utf8") : "";
  if (current !== kotlin) {
    console.error(
      "RailsCatalog.kt is out of date — run: node content-tools/native-rails-catalog.mjs",
    );
    process.exit(1);
  }
  console.log("RailsCatalog.kt is up to date.");
} else {
  fs.writeFileSync(OUT, kotlin);
  console.log(
    `Wrote ${path.relative(ROOT, OUT)} — ${stats.files} files, ` +
      `${stats.ready} ready cards, home: ${perSubjectHome}`,
  );
}
