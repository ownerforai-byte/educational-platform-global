#!/usr/bin/env node
/**
 * Export Verner study notes (Class 6–12) into small, content-hashed per-chapter
 * JSON files + compressed WebP media for Cloudflare R2 + CDN delivery.
 *
 *   node scripts/export-notes.mjs
 *   node scripts/export-notes.mjs --out dist-notes
 *
 * Outputs:
 *   dist-notes/notes/class-{grade}/{subject}/{chapter-slug}.v-{hash}.json
 *   dist-notes/media/class-{grade}/{subject}/{name}.v-{hash}.webp
 *   dist-notes/manifest.json
 *
 * Sources read (read-only):
 *   - content/notes/concepts/class-{6..12}/{subject}/{unit}/*.json
 *   - content/notes/theory/class-{6..12}/{subject}/*.json
 *   - content/notes/guides/class-{6..12}/{subject}/{unit}/*.json
 *   - content/notes/lessons/**
 *   - content/notes/neb/class-11/{subject}/{unit}/*.json + _priority-plan.json
 *   - content/visuals/figures/biology/*.jpg (source plates moved out of public/)
 *
 * Zero base64 images are allowed in exported JSONs. All images are converted to
 * compressed WebP (max width 1200px, quality 75). Prints a summary of raw,
 * gzip, and brotli sizes, file counts, largest chapter, and warns on any
 * chapter JSON > 100 KB.
 */

import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { createHash } from "node:crypto";
import { basename, dirname, extname, join, relative, resolve } from "node:path";
import { brotliCompressSync, gzipSync, constants as zlibConstants } from "node:zlib";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const sharp = require("sharp");

const ROOT = resolve(process.cwd());
const outIdx = process.argv.indexOf("--out");
const OUT_DIR = resolve(ROOT, outIdx >= 0 && process.argv[outIdx + 1] ? process.argv[outIdx + 1] : "dist-notes");

const CONCEPTS_ROOT = resolve(ROOT, "content/notes/concepts");
const THEORY_ROOT = resolve(ROOT, "content/notes/theory");
const GUIDES_ROOT = resolve(ROOT, "content/notes/guides");
const LESSONS_ROOT = resolve(ROOT, "content/notes/lessons");
const NEB_CLASS_11_ROOT = resolve(ROOT, "content/notes/neb/class-11");
const FIGURES_BIO_ROOT = resolve(ROOT, "content/visuals/figures/biology");
const PUBLIC_ROOT = resolve(ROOT, "frontend/public");

const SCHEMA_VERSION = 1;
const WARN_CHAPTER_BYTES = 100 * 1024; // 100 KB
const MAX_MEDIA_WIDTH = 1200;
const WEBP_QUALITY = 75;

const GRADES = [6, 7, 8, 9, 10, 11, 12];
const DATA_URI_RE = /data:image\/(png|jpe?g|gif|webp|bmp);base64,([A-Za-z0-9+/=\s]+)/gi;
const LOCAL_IMG_RE = /^\/?(?:docs\/figures|images|media|materials|resources)\/[^\s"'()]+\.(?:png|jpe?g|gif|webp|bmp)$/i;

/* ─────────────────────────────── helpers ─────────────────────────────── */

function sha8(buf) {
  return createHash("sha256").update(buf).digest("hex").slice(0, 8);
}

function slugify(value) {
  return String(value ?? "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\u0900-\u097f]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80) || "item";
}

function titleCase(slug) {
  return String(slug ?? "")
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .trim();
}

function parseGrade(classDir) {
  const m = /^class-(\d+)(?:-notes)?$/i.exec(classDir);
  if (!m) return null;
  const g = Number(m[1]);
  return GRADES.includes(g) ? g : null;
}

function walkFiles(dir, exts) {
  const results = [];
  if (!existsSync(dir)) return results;
  const visit = (cur) => {
    for (const entry of readdirSync(cur, { withFileTypes: true })) {
      const full = join(cur, entry.name);
      if (entry.isDirectory()) visit(full);
      else if (!exts || exts.includes(extname(entry.name).toLowerCase())) results.push(full);
    }
  };
  visit(dir);
  return results.sort();
}

function readJsonSafe(file) {
  try {
    return JSON.parse(readFileSync(file, "utf-8"));
  } catch {
    return null;
  }
}

function asText(v) {
  return typeof v === "string" ? v.trim() : "";
}

function asList(v) {
  return Array.isArray(v) ? v.filter((x) => x != null && x !== "") : [];
}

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

function compactObject(obj) {
  const out = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v === undefined || v === null) continue;
    if (typeof v === "string" && v === "") continue;
    if (Array.isArray(v) && v.length === 0) continue;
    out[k] = v;
  }
  return out;
}

function formatBytes(bytes) {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  if (bytes >= 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${bytes} B`;
}

/* ───────────────────── structured native-compatible fields ───────────────────── */

const TAB_NOTES = "Notes";
const TAB_MCQ = "MCQs";
const TAB_NUMERICALS = "Numericals";
const TAB_EXAM_TIPS = "Exam Tips";
const TAB_BOUNDS = "Bounds & Limits";
const TAB_TABLES = "Tables";
const TAB_DIAGRAMS = "Diagrams";
const TAB_MINDMAP = "Mindmap";

function glanceTable(keyPoints) {
  if (keyPoints.length < 4) return null;
  const rows = keyPoints.slice(0, 8).map((point) => {
    const at = point.indexOf(":");
    if (at > 0 && at < 60) return [point.slice(0, at).trim(), point.slice(at + 1).trim()];
    return [point];
  });
  return { caption: "At a glance", headers: ["Point", "Detail"], rows };
}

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

function normalizeMcqs(d) {
  const raw = asList(d.mcqs).length ? asList(d.mcqs) : asList(d.mcs);
  return raw
    .map((q) => ({
      question: asText(q?.question),
      options: asList(q?.options).map(String),
      answer: asText(q?.answer),
      ...(asText(q?.explanation) ? { explanation: asText(q.explanation) } : {}),
    }))
    .filter((q) => q.question && q.options.length >= 2);
}

function normalizeExercises(d) {
  return asList(d.exercises)
    .map((e) => ({
      question: asText(e?.question),
      steps: asList(e?.steps).map(String),
      answer: asText(e?.answer),
    }))
    .filter((e) => e.question);
}

function normalizeMindmap(d) {
  const m = d.mindmap;
  if (!m || typeof m !== "object") return undefined;
  const branches = asList(m.branches).map((b) => ({
    topic: asText(b?.topic),
    subtopics: asList(b?.subtopics).map((s) => ({
      name: asText(s?.name),
      points: asList(s?.points).map(String),
    })),
  }));
  if (!branches.length) return undefined;
  return { central: asText(m.centralConcept), branches };
}

function normalizeDiagrams(d, title, subject, grade) {
  const authored = asList(d.diagrams)
    .map((item) => ({
      caption: asText(item?.caption) || `Diagram for ${title}`,
      imageUrl: item?.imageUrl ? String(item.imageUrl) : null,
      searchQuery: asText(item?.searchQuery) || "",
    }))
    .filter((item) => item.searchQuery.trim().length > 0 || item.imageUrl);
  if (authored.length > 0) return authored;
  return [
    {
      caption: `Diagram for ${title}`,
      imageUrl: null,
      searchQuery: `${title} diagram class ${grade} ${subject} NEB`.replace(/\s+/g, " ").trim(),
    },
  ];
}

/* ─────────────────────────── media pipeline ─────────────────────────── */

const mediaManifest = {}; // legacyOrKey -> { path, version, byteSize }
const writtenMedia = new Map(); // relPath -> byteSize
const convertedByKey = new Map(); // sourceKey -> relPath
let inlineImagesExtracted = 0;

async function convertBufferToWebp(inputBuf, grade, subject, rawName) {
  const safeName = slugify(rawName.replace(/\.[^.]+$/, "")) || "image";
  const webpBuf = await sharp(inputBuf)
    .rotate()
    .resize({ width: MAX_MEDIA_WIDTH, withoutEnlargement: true })
    .webp({ quality: WEBP_QUALITY })
    .toBuffer();
  const hash = sha8(webpBuf);
  const relPath = `media/class-${grade}/${subject}/${safeName}.v-${hash}.webp`;
  if (!writtenMedia.has(relPath)) {
    const absPath = join(OUT_DIR, relPath);
    mkdirSync(dirname(absPath), { recursive: true });
    writeFileSync(absPath, webpBuf);
    writtenMedia.set(relPath, webpBuf.byteLength);
  }
  return { relPath, hash, byteSize: webpBuf.byteLength };
}

async function resolveLocalImage(ref, grade, subject) {
  const norm = ref.replace(/\\/g, "/");
  if (convertedByKey.has(norm)) return convertedByKey.get(norm);

  const clean = norm.replace(/^\/+/, "");
  const candidates = [
    join(PUBLIC_ROOT, clean),
    clean.startsWith("docs/figures/biology/")
      ? join(FIGURES_BIO_ROOT, basename(clean))
      : null,
    join(ROOT, "content", clean),
  ].filter(Boolean);

  for (const candidate of candidates) {
    if (existsSync(candidate) && statSync(candidate).isFile()) {
      const buf = readFileSync(candidate);
      const { relPath, hash, byteSize } = await convertBufferToWebp(
        buf,
        grade,
        subject,
        basename(candidate),
      );
      convertedByKey.set(norm, relPath);
      const manifestKey = norm.startsWith("/") ? norm : `/${norm}`;
      mediaManifest[manifestKey] = { path: relPath, version: hash, byteSize };
      return relPath;
    }
  }
  return ref;
}

async function rewriteMediaInValue(value, grade, subject, nameHint, counter = { i: 0 }) {
  if (typeof value === "string") {
    let out = value;
    if (out.includes("data:image/")) {
      const matches = [...out.matchAll(DATA_URI_RE)];
      for (const m of matches) {
        const b64 = m[2].replace(/\s+/g, "");
        const rawBuf = Buffer.from(b64, "base64");
        counter.i += 1;
        const { relPath, hash, byteSize } = await convertBufferToWebp(
          rawBuf,
          grade,
          subject,
          `${nameHint}-${counter.i}`,
        );
        mediaManifest[relPath] = { path: relPath, version: hash, byteSize };
        out = out.replace(m[0], relPath);
        inlineImagesExtracted += 1;
      }
    }
    if (LOCAL_IMG_RE.test(out.trim())) {
      const rewritten = await resolveLocalImage(out.trim(), grade, subject);
      return rewritten;
    }
    return out;
  }
  if (Array.isArray(value)) {
    const arr = [];
    for (const item of value) {
      arr.push(await rewriteMediaInValue(item, grade, subject, nameHint, counter));
    }
    return arr;
  }
  if (value && typeof value === "object") {
    const next = {};
    for (const [k, v] of Object.entries(value)) {
      next[k] = await rewriteMediaInValue(v, grade, subject, nameHint, counter);
    }
    return next;
  }
  return value;
}

async function exportBiologySourcePlates() {
  if (!existsSync(FIGURES_BIO_ROOT)) return;
  const files = walkFiles(FIGURES_BIO_ROOT, [".jpg", ".jpeg", ".png", ".webp", ".gif"]);
  for (const file of files) {
    const base = basename(file);
    const buf = readFileSync(file);
    const { relPath, hash, byteSize } = await convertBufferToWebp(buf, 11, "biology", base);
    const legacyKey = `/docs/figures/biology/${base}`;
    mediaManifest[legacyKey] = { path: relPath, version: hash, byteSize };
    convertedByKey.set(legacyKey, relPath);
  }
}

/* ─────────────────────────── chapter aggregation ─────────────────────────── */

const chapters = new Map(); // chapterId ("class-11/physics/kinematics") -> chapter object

function getOrCreateChapter(grade, subject, chapterSlug, title) {
  const id = `class-${grade}/${subject}/${chapterSlug}`;
  let ch = chapters.get(id);
  if (!ch) {
    ch = {
      id,
      grade,
      subject,
      chapterSlug,
      title: title || titleCase(chapterSlug),
      unitGuide: undefined,
      guides: [],
      lessons: [],
      topics: [],
      nebTopics: new Map(), // topicSlug -> neb payload
    };
    chapters.set(id, ch);
  } else if (title && (!ch.title || ch.title === titleCase(chapterSlug))) {
    ch.title = title;
  }
  return ch;
}

function loadConceptNotes() {
  const files = walkFiles(CONCEPTS_ROOT, [".json"]);
  let count = 0;
  for (const file of files) {
    const base = basename(file);
    if (base.startsWith("_")) continue;
    const rel = relative(CONCEPTS_ROOT, file).split("\\").join("/");
    const parts = rel.split("/");
    if (parts.length < 4) continue;
    const grade = parseGrade(parts[0]);
    if (!grade) continue;
    const subject = slugify(parts[1]);
    const chapterSlug = slugify(parts[2]);
    const fileSlug = base.replace(/\.json$/i, "");

    const d = readJsonSafe(file);
    if (!d || typeof d !== "object") continue;

    const unitTitle = asText(d.unitTitle) || titleCase(chapterSlug);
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
    const mcqs = normalizeMcqs(d);
    const exercises = normalizeExercises(d);
    const mindmap = normalizeMindmap(d);

    const hasRenderable =
      sections.length > 0 ||
      tables.length > 0 ||
      mcqs.length > 0 ||
      exercises.length > 0 ||
      Boolean(d.blocks) ||
      Boolean(d.languageStudy) ||
      Boolean(d.notes);
    if (!hasRenderable) continue;

    const filled = new Set(sections.map((s) => s.tab));
    if (tables.length) filled.add(TAB_TABLES);
    if (mcqs.length) filled.add(TAB_MCQ);
    if (exercises.length) filled.add(TAB_NUMERICALS);
    if (mindmap) filled.add(TAB_MINDMAP);
    filled.add(TAB_DIAGRAMS);

    const ch = getOrCreateChapter(grade, subject, chapterSlug, unitTitle);
    const topic = compactObject({
      id: `class-${grade}/${subject}/${chapterSlug}/${fileSlug}`,
      slug: fileSlug,
      topicSlug,
      unitSlug: chapterSlug,
      unitTitle,
      title,
      summary: asText(d.summary),
      notes: Array.isArray(d.notes) ? d.notes : undefined,
      blocks: Array.isArray(d.blocks) && d.blocks.length ? d.blocks : undefined,
      formulaSpecs: Array.isArray(d.formulaSpecs) && d.formulaSpecs.length ? d.formulaSpecs : undefined,
      keyPoints: keyPoints.length ? keyPoints : undefined,
      importantConcepts: toLines(d.importantConcepts),
      importantNotes: toLines(d.importantNotes),
      importantStatements: toLines(d.importantStatements),
      universalFacts: toLines(d.universalFacts),
      examNotes: toLines(d.examNotes),
      examShortTricks: toLines(d.examShortTricks),
      specialNotes: toLines(d.specialNotes),
      importantTasks: toLines(d.importantTasks),
      confusion: confusion.length ? confusion : undefined,
      bounds: bounds.length ? bounds : undefined,
      specificConditions: toLines(d.specificConditions),
      formulas: formulas.length ? formulas : undefined,
      numericals: toLines(d.numericals),
      examples: toLines(d.examples),
      practice: toLines(d.practice),
      practiceQuestions: toLines(d.practiceQuestions),
      languageStudy: d.languageStudy && typeof d.languageStudy === "object" ? d.languageStudy : undefined,
      diagrams: normalizeDiagrams(d, title, subject, grade),
      mcqs,
      exercises,
      mindmap,
      itemCount:
        sections.reduce((n, s) => n + s.items.length, 0) +
        mcqs.length +
        exercises.length +
        tables.reduce((n, t) => n + t.rows.length, 0),
    });

    ch.topics.push(topic);
    count += 1;
  }
  return count;
}

function loadTheoryGuides() {
  const files = walkFiles(THEORY_ROOT, [".json"]);
  let count = 0;
  for (const file of files) {
    const rel = relative(THEORY_ROOT, file).split("\\").join("/");
    const parts = rel.split("/");
    if (parts.length < 3) continue;
    const grade = parseGrade(parts[0]);
    if (!grade) continue;
    const subject = slugify(parts[1]);
    const chapterSlug = slugify(basename(file, ".json"));
    const d = readJsonSafe(file);
    if (!d || typeof d !== "object") continue;

    const sections = [
      ["notes", "Notes", TAB_NOTES, toLines(d.notes)],
      ["confusion", "Common confusions", TAB_BOUNDS, toLines(d.confusion)],
      ["examNotes", "Exam notes", TAB_EXAM_TIPS, toLines(d.examNotes)],
    ]
      .map(([key, heading, tab, items]) => ({ key, heading, tab, items }))
      .filter((s) => s.items.length);
    if (!sections.length) continue;

    const ch = getOrCreateChapter(grade, subject, chapterSlug, asText(d.title) || titleCase(chapterSlug));
    ch.unitGuide = compactObject({
      id: `class-${grade}/${subject}/${chapterSlug}`,
      slug: chapterSlug,
      title: asText(d.title) || titleCase(chapterSlug),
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
    });
    count += 1;
  }
  return count;
}

function loadRevisionGuides() {
  const files = walkFiles(GUIDES_ROOT, [".json"]);
  let count = 0;
  for (const file of files) {
    const rel = relative(GUIDES_ROOT, file).split("\\").join("/");
    const parts = rel.split("/");
    if (parts.length < 4) continue;
    const grade = parseGrade(parts[0]);
    if (!grade) continue;
    const subject = slugify(parts[1]);
    const chapterSlug = slugify(parts[2]);
    const d = readJsonSafe(file);
    if (!d || typeof d !== "object") continue;

    const ch = getOrCreateChapter(grade, subject, chapterSlug, asText(d.unitTitle) || titleCase(chapterSlug));
    ch.guides.push(
      compactObject({
        slug: basename(file, ".json"),
        title: asText(d.title) || titleCase(basename(file, ".json")),
        summary: asText(d.summary),
        notes: toLines(d.notes),
        keyPoints: toLines(d.keyPoints),
      }),
    );
    count += 1;
  }
  return count;
}

function loadLessons() {
  const files = walkFiles(LESSONS_ROOT, [".md", ".html"]);
  let count = 0;
  for (const file of files) {
    const rel = relative(LESSONS_ROOT, file).split("\\").join("/");
    const parts = rel.split("/");
    if (parts.length < 2) continue;
    const subject = slugify(parts[0]);
    const ext = extname(file).toLowerCase();
    const chapterSlug = slugify(basename(file, ext));
    const body = readFileSync(file, "utf-8").trim();
    if (!body) continue;
    // Lessons under content/notes/lessons/<subject>/<unit>.* belong to Class 11 NEB
    const ch = getOrCreateChapter(11, subject, chapterSlug, titleCase(chapterSlug));
    ch.lessons.push({
      slug: basename(file, ext),
      format: ext === ".md" ? "markdown" : "html",
      content: body,
    });
    count += 1;
  }
  return count;
}

function loadNebClass11() {
  const nebClass11Plans = [];
  if (!existsSync(NEB_CLASS_11_ROOT)) return { nebClass11Plans, topicCount: 0 };

  let topicCount = 0;
  const subjects = readdirSync(NEB_CLASS_11_ROOT, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort();

  for (const subject of subjects) {
    const subjectDir = join(NEB_CLASS_11_ROOT, subject);
    const plan = readJsonSafe(join(subjectDir, "_priority-plan.json"));
    const rankByKey = new Map();
    if (plan && Array.isArray(plan.priorityOrder)) {
      for (const entry of plan.priorityOrder) {
        rankByKey.set(`${entry.unitId}/${entry.topicSlug}`, entry.rank);
      }
      nebClass11Plans.push({
        slug: subject,
        name: asText(plan.subjectName) || titleCase(subject),
        paperPattern: asText(plan.paperPattern),
        cognitiveDistribution: asText(plan.cognitiveDistribution),
        remarks: asText(plan.remarks),
        totalUnits: Number(plan.totalUnits) || 0,
        totalTopics: Number(plan.totalTopics) || 0,
        priorityByTier: plan.priorityByTier ?? { high: 0, medium: 0, low: 0 },
        priorityOrder: plan.priorityOrder.map((p) => ({
          rank: Number(p.rank) || 0,
          subject: p.subject || subject,
          unitId: p.unitId || "",
          unitTitle: p.unitTitle || "",
          topicSlug: p.topicSlug || "",
          topicTitle: p.topicTitle || "",
          priorityScore: Number(p.priorityScore) || 0,
          tier: p.tier || "low",
          askingPattern: p.askingPattern || "",
          questionNumbers: p.questionNumbers || "",
        })),
      });
    }

    const unitDirs = readdirSync(subjectDir, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name)
      .sort();
    for (const unitDir of unitDirs) {
      const files = walkFiles(join(subjectDir, unitDir), [".json"]);
      for (const file of files) {
        const topic = readJsonSafe(file);
        if (!topic || typeof topic !== "object") continue;
        const unitId = slugify(topic.unitId || unitDir);
        const topicSlug = asText(topic.topicSlug) || basename(file, ".json");
        const rank = rankByKey.get(`${topic.unitId || unitDir}/${topicSlug}`) ?? 0;
        if (topic.neb && typeof topic.neb === "object" && rank) {
          topic.neb.priorityRankInSubject = rank;
        }
        const ch = getOrCreateChapter(11, slugify(subject), unitId, asText(topic.unitTitle) || titleCase(unitId));
        ch.nebTopics.set(topicSlug, topic);
        topicCount += 1;
      }
    }
  }
  return { nebClass11Plans, topicCount };
}

/* ───────────────────────────────── main ───────────────────────────────── */

async function main() {
  rmSync(OUT_DIR, { recursive: true, force: true });
  mkdirSync(join(OUT_DIR, "notes"), { recursive: true });
  mkdirSync(join(OUT_DIR, "media"), { recursive: true });

  await exportBiologySourcePlates();
  const conceptCount = loadConceptNotes();
  const theoryCount = loadTheoryGuides();
  const guideCount = loadRevisionGuides();
  const lessonCount = loadLessons();
  const { nebClass11Plans, topicCount: nebTopicCount } = loadNebClass11();

  const chapterEntries = [];
  let totalRawBytes = 0;
  let totalGzipBytes = 0;
  let totalBrotliBytes = 0;
  let totalNebRawBytes = 0;
  let totalNebGzipBytes = 0;
  let totalNebBrotliBytes = 0;
  let nebFileCount = 0;
  let largestChapter = null;
  const over100Kb = [];

  for (const ch of [...chapters.values()].sort((a, b) => a.id.localeCompare(b.id))) {
    const sortedTopics = ch.topics.sort((a, b) => String(a.id).localeCompare(String(b.id)));
    const rawPayload = compactObject({
      schemaVersion: SCHEMA_VERSION,
      id: ch.id,
      grade: ch.grade,
      subject: ch.subject,
      chapterSlug: ch.chapterSlug,
      title: ch.title,
      unitGuide: ch.unitGuide,
      guides: ch.guides.length ? ch.guides : undefined,
      lessons: ch.lessons.length ? ch.lessons : undefined,
      topics: sortedTopics.length ? sortedTopics : undefined,
    });

    // Rewrite any inline base64 images or local image references to compressed WebP
    const payload = await rewriteMediaInValue(rawPayload, ch.grade, ch.subject, ch.chapterSlug);

    const jsonText = JSON.stringify(payload);
    if (jsonText.includes("data:image/")) {
      throw new Error(`Inline base64 image remained in exported chapter: ${ch.id}`);
    }

    const rawBuf = Buffer.from(jsonText, "utf-8");
    const hash = sha8(rawBuf);
    const relPath = `notes/class-${ch.grade}/${ch.subject}/${ch.chapterSlug}.v-${hash}.json`;
    const absPath = join(OUT_DIR, relPath);
    mkdirSync(dirname(absPath), { recursive: true });
    writeFileSync(absPath, rawBuf);

    const gz = gzipSync(rawBuf, { level: 9 }).byteLength;
    const br = brotliCompressSync(rawBuf, {
      params: { [zlibConstants.BROTLI_PARAM_QUALITY]: 6 },
    }).byteLength;

    totalRawBytes += rawBuf.byteLength;
    totalGzipBytes += gz;
    totalBrotliBytes += br;

    const stat = { path: relPath, raw: rawBuf.byteLength, gz, br };
    if (!largestChapter || stat.raw > largestChapter.raw) largestChapter = stat;
    if (stat.raw > WARN_CHAPTER_BYTES) over100Kb.push(stat);

    // Emit NEB Class 11 sheets as a separate lazy hashed JSON file per chapter
    let nebMeta = {};
    if (ch.nebTopics.size > 0) {
      const nebTopicsArr = [...ch.nebTopics.values()].sort((a, b) =>
        String(a.topicSlug || "").localeCompare(String(b.topicSlug || "")),
      );
      const nebPayload = await rewriteMediaInValue(
        {
          schemaVersion: SCHEMA_VERSION,
          id: `${ch.id}/neb`,
          grade: ch.grade,
          subject: ch.subject,
          chapterSlug: ch.chapterSlug,
          title: ch.title,
          topics: nebTopicsArr,
        },
        ch.grade,
        ch.subject,
        `${ch.chapterSlug}-neb`,
      );
      const nebText = JSON.stringify(nebPayload);
      if (nebText.includes("data:image/")) {
        throw new Error(`Inline base64 image remained in exported NEB chapter: ${ch.id}`);
      }
      const nebBuf = Buffer.from(nebText, "utf-8");
      const nebHash = sha8(nebBuf);
      const nebRelPath = `notes/class-${ch.grade}/${ch.subject}/${ch.chapterSlug}.neb.v-${nebHash}.json`;
      const nebAbsPath = join(OUT_DIR, nebRelPath);
      mkdirSync(dirname(nebAbsPath), { recursive: true });
      writeFileSync(nebAbsPath, nebBuf);
      totalNebRawBytes += nebBuf.byteLength;
      totalNebGzipBytes += gzipSync(nebBuf, { level: 9 }).byteLength;
      totalNebBrotliBytes += brotliCompressSync(nebBuf, {
        params: { [zlibConstants.BROTLI_PARAM_QUALITY]: 6 },
      }).byteLength;
      nebFileCount++;
      nebMeta = {
        nebPath: nebRelPath,
        nebVersion: nebHash,
        nebByteSize: nebBuf.byteLength,
      };
    }

    const seenTopicSlugs = new Set(sortedTopics.map((t) => t.topicSlug));
    const topicRefs = [
      ...sortedTopics.map((t) => ({
        slug: t.slug,
        topicSlug: t.topicSlug,
        title: t.title,
      })),
      ...[...ch.nebTopics.values()]
        .filter((n) => !seenTopicSlugs.has(n.topicSlug))
        .map((n) => ({
          slug: n.topicSlug,
          topicSlug: n.topicSlug,
          title: n.topicTitle,
        })),
    ];

    chapterEntries.push({
      id: ch.id,
      grade: ch.grade,
      subject: ch.subject,
      chapterSlug: ch.chapterSlug,
      title: ch.title,
      path: relPath,
      version: hash,
      byteSize: rawBuf.byteLength,
      topicCount: topicRefs.length,
      topics: topicRefs,
      ...nebMeta,
    });
  }

  // Verify every media path referenced in manifest exists on disk
  let totalMediaBytes = 0;
  for (const [relPath, size] of writtenMedia.entries()) {
    const abs = join(OUT_DIR, relPath);
    if (!existsSync(abs)) throw new Error(`Missing exported media file: ${relPath}`);
    totalMediaBytes += size;
  }

  const manifest = {
    schemaVersion: SCHEMA_VERSION,
    generatedAt: new Date().toISOString(),
    chapters: chapterEntries,
    media: mediaManifest,
    nebClass11Plans,
  };
  const manifestBuf = Buffer.from(JSON.stringify(manifest), "utf-8");
  const manifestPath = join(OUT_DIR, "manifest.json");
  writeFileSync(manifestPath, manifestBuf);
  const manifestGz = gzipSync(manifestBuf, { level: 9 }).byteLength;
  const manifestBr = brotliCompressSync(manifestBuf, {
    params: { [zlibConstants.BROTLI_PARAM_QUALITY]: 6 },
  }).byteLength;

  const totalFiles = chapterEntries.length + nebFileCount + writtenMedia.size + 1;
  const grandRaw = totalRawBytes + totalNebRawBytes + totalMediaBytes + manifestBuf.byteLength;
  const grandGz = totalGzipBytes + totalNebGzipBytes + totalMediaBytes + manifestGz;
  const grandBr = totalBrotliBytes + totalNebBrotliBytes + totalMediaBytes + manifestBr;

  console.log("────────────────────────────────────────────────────────");
  console.log(" Verner Notes Export Summary");
  console.log("────────────────────────────────────────────────────────");
  console.log(` Output directory : ${relative(ROOT, OUT_DIR) || OUT_DIR}`);
  console.log(` Sources merged   : ${conceptCount} concepts, ${theoryCount} theory guides, ${guideCount} revision guides, ${lessonCount} lessons, ${nebTopicCount} NEB Class 11 sheets`);
  console.log(` Total files      : ${totalFiles} (${chapterEntries.length} chapter JSONs, ${nebFileCount} NEB lazy JSONs, ${writtenMedia.size} WebP media, 1 manifest.json)`);
  console.log(` Inline base64    : ${inlineImagesExtracted} extracted → WebP (0 remaining)`);
  console.log(` Manifest size    : raw ${formatBytes(manifestBuf.byteLength)} | gzip ${formatBytes(manifestGz)} | brotli ${formatBytes(manifestBr)}`);
  console.log(` Chapters JSON    : raw ${formatBytes(totalRawBytes)} | gzip ${formatBytes(totalGzipBytes)} | brotli ${formatBytes(totalBrotliBytes)}`);
  console.log(` NEB lazy JSON    : raw ${formatBytes(totalNebRawBytes)} | gzip ${formatBytes(totalNebGzipBytes)} | brotli ${formatBytes(totalNebBrotliBytes)}`);
  console.log(` WebP Media       : ${formatBytes(totalMediaBytes)} (${writtenMedia.size} files)`);
  console.log(` Grand total      : raw ${formatBytes(grandRaw)} | gzip ${formatBytes(grandGz)} | brotli ${formatBytes(grandBr)}`);
  if (largestChapter) {
    console.log(
      ` Largest chapter  : ${largestChapter.path} (${formatBytes(largestChapter.raw)} raw, ${formatBytes(largestChapter.gz)} gz, ${formatBytes(largestChapter.br)} br)`,
    );
  }
  if (over100Kb.length > 0) {
    console.log(`\nWARN: ${over100Kb.length} chapter JSON file(s) exceed 100 KB:`);
    for (const item of over100Kb.sort((a, b) => b.raw - a.raw).slice(0, 25)) {
      console.log(`  - ${item.path} (${formatBytes(item.raw)} raw, ${formatBytes(item.gz)} gz)`);
    }
    if (over100Kb.length > 25) {
      console.log(`  ... and ${over100Kb.length - 25} more.`);
    }
  } else {
    console.log(" Chapter size check: all chapter JSON files <= 100 KB");
  }
  console.log("────────────────────────────────────────────────────────");
}

main().catch((err) => {
  console.error("[export-notes] FAILED:", err);
  process.exit(1);
});
