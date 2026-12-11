/**
 * home-rails-corpus — agent-editable knowledge cards for the home subject rails.
 *
 * SERVER-ONLY: reads JSON from the authored corpus with node:fs. Never import
 * this module from a "use client" component — `components/home/
 * home-subject-rails.tsx` loads the corpus on the server, resolves icon names
 * through `HOME_RAIL_ICONS`, and passes plain slide data to the client rails.
 *
 * Agents author cards at:
 *   content/visuals/rails/<class-11|class-12>/<subject>/<unit>/<unit>.rail.json
 * one canonical card per syllabus unit (extra cards as
 * `<unit>--<kebab>.rail.json`). Full authoring contract: frontend/AGENTS.md §9.
 * `frontend/scripts/content/home-rails.ts` scaffolds missing skeletons and
 * `--check`s coverage, parsing and readiness.
 */
import fs from "node:fs";
import path from "node:path";

import { classDirOfTrack } from "./content/paths";
import { prepareRailFigure } from "./rail-figures";
import { LEGACY_UNIT_INDEX } from "./topic-registry";
import { SYLLABUS } from "./syllabus";
import type {
  HomeSubjectSlide,
  SubjectSlideRow,
} from "./home-subject-slides";

export const HOME_RAIL_CLASS_SLUG = "class-11-notes";
export const HOME_RAIL_CLASS_12_SLUG = "class-12-notes";
/** Rail corpus spans both classes — Class 11 first, Class 12 after. */
export const HOME_RAIL_CLASS_SLUGS = [
  HOME_RAIL_CLASS_SLUG,
  HOME_RAIL_CLASS_12_SLUG,
] as const;
export const HOME_RAIL_SCHEMA = "home-rail/v1";
/**
 * The home page shows one featured card from each of eight units per
 * class/subject — breadth over repetition, so a rail reads as a tour of the
 * subject instead of eight cards about the same chapter. Matches
 * `RailSubjects.MAX_HOME_CARDS_PER_SUBJECT` in the native app, which is
 * generated from the same corpus by content-tools/native-rails-catalog.mjs.
 */
export const HOME_RAIL_MAX_HOME_CARDS_PER_SUBJECT = 8;
export const HOME_RAIL_MAX_HOME_CARDS_PER_UNIT = 1;
export const RAIL_FILE_SUFFIX = ".rail.json";
/**
 * Classified sections one unit's content lives in (see lib/content/paths.ts).
 * The old single unit dir split into these — a unit's cards, notes and maps
 * now sit under their own top-level section.
 */
export type UnitSection = "notes/concepts" | "visuals/rails" | "visuals/mindmaps";
/** Row/card text starting with this marker counts as unwritten. */
export const RAIL_TODO_MARKER = "TODO";

/**
 * Canonical rows every rail card carries, in rail order. `kind: "formula"`
 * renders the row as a monospace equation block on the card.
 */
export const HOME_RAIL_ROWS: { label: string; kind: "formula" | "text" }[] = [
  { label: "Concept", kind: "text" },
  { label: "Formula", kind: "formula" },
  { label: "Conditions", kind: "text" },
  { label: "Special cases", kind: "text" },
  { label: "Solved", kind: "text" },
  { label: "Limitation", kind: "text" },
  { label: "Derivation", kind: "text" },
  { label: "Shortcut", kind: "text" },
  { label: "Board question", kind: "text" },
];

export const ENGLISH_RAIL_ROWS: { label: string; kind: "text" }[] = [
  { label: "Overview", kind: "text" },
  { label: "Key idea", kind: "text" },
  { label: "Context and distinctions", kind: "text" },
  { label: "Forms and features", kind: "text" },
  { label: "Worked example", kind: "text" },
  { label: "Interpretation notes", kind: "text" },
  { label: "Step-by-step analysis", kind: "text" },
  { label: "Writing guidance", kind: "text" },
  { label: "Practice question", kind: "text" },
];

export const NEPALI_RAIL_ROWS: { label: string; kind: "text" }[] = [
  { label: "पाठको सार", kind: "text" },
  { label: "मूल विचार", kind: "text" },
  { label: "प्रसङ्ग र भिन्नता", kind: "text" },
  { label: "साहित्यिक रूप र विशेषता", kind: "text" },
  { label: "हल गरिएको उदाहरण", kind: "text" },
  { label: "व्याख्यात्मक टिप्पणी", kind: "text" },
  { label: "क्रमबद्ध विश्लेषण", kind: "text" },
  { label: "लेखन मार्गदर्शन", kind: "text" },
  { label: "अभ्यास प्रश्न", kind: "text" },
];

export function railRowsForSubject(subjectSlug: string): { label: string; kind: "formula" | "text" }[] {
  if (subjectSlug === "english") return ENGLISH_RAIL_ROWS;
  if (subjectSlug === "nepali") return NEPALI_RAIL_ROWS;
  return HOME_RAIL_ROWS;
}

/** Fallback card icon per rail subject (a card overrides it via `card.icon`). */
export const HOME_RAIL_SUBJECT_ICONS: Record<string, string> = {
  physics: "Atom",
  chemistry: "FlaskConical",
  biology: "Dna",
  mathematics: "Sigma",
  english: "BookOpen",
  nepali: "Languages",
};

export interface HomeRailFileRow {
  label: string;
  kind?: "formula" | "text";
  text: string;
  /**
   * Optional drawing for this row, rendered in the rectangular `.rail-figure`
   * box right under the row text — the diagram lands at the
   * conceptual place that needs it. `svg` is one `<svg>…</svg>` block and goes
   * through the note-visuals guard before it is ever rendered
   * (`lib/rail-figures.ts`); an unusable drawing is skipped, not fatal.
   */
  figure?: { svg: string; caption?: string };
}

export interface HomeRailFile {
  schema: string;
  draft?: boolean;
  classSlug: string;
  subjectSlug: string;
  unitSlug: string;
  unitTitle?: string;
  unitHours?: number;
  syllabusTopics?: string[];
  source?: string;
  agentNotes?: string;
  card: {
    tag: string;
    title: string;
    href: string;
    icon?: string;
    statKey?: string;
  };
  rows: HomeRailFileRow[];
}

export interface HomeRailEntry {
  classSlug: string;
  subjectSlug: string;
  unitId: string;
  /** Repo-relative path with forward slashes (stable for reports/tests). */
  file: string;
  record: HomeRailFile;
  ready: boolean;
  reasons: string[];
}

/**
 * Repo root holding the classified corpus (`content/notes`).
 *
 * Static rule, same as theorems.ts/derivations.ts: the Next app root is
 * `frontend/`, so the corpus root is its parent; run from the repo root
 * itself and it is the cwd. No directory walk and no dynamic
 * `fs.existsSync` probe — Turbopack's file tracer flags a walk-up loop
 * as "dynamic filesystem access causes tracing of the whole project"
 * and bundles the entire tree. The corpus itself is already traced
 * explicitly via the content glob in next.config.mjs.
 */
export function findCorpusRoot(start = process.cwd()): string {
  const cwd = path.resolve(/*turbopackIgnore: true*/ start);
  if (
    cwd.endsWith("frontend") ||
    cwd.endsWith(`${path.sep}frontend`) ||
    cwd.endsWith("/frontend")
  ) {
    return path.resolve(cwd, "..");
  }
  return cwd;
}

/** Subjects of one rail class in rail order, straight from the syllabus. */
export function homeRailSubjects(
  classSlug: string = HOME_RAIL_CLASS_SLUG,
): {
  slug: string;
  name: string;
  units: { id: string; title: string; hours?: number; topics: string[] }[];
}[] {
  const cls = SYLLABUS.find((c) => c.slug === classSlug);
  if (!cls) return [];
  return cls.subjects.map((s) => ({
    slug: s.slug,
    name: s.name,
    units: s.units.map((u) => ({
      id: u.id,
      title: u.title,
      hours: u.hours,
      topics: [...u.topics],
    })),
  }));
}

/**
 * Resolve a syllabus unit id to its on-disk directory inside one classified
 * section:
 *   content/<section>/<class-11|class-12>/<subject>/<unitId>
 * Prefers the exact `<unitId>/` dir, then a legacy/alias dir that
 * LEGACY_UNIT_INDEX maps back to this unit (e.g. `work-energy-power` for
 * `work-energy-and-power`). Always returns the canonical path — callers that
 * create content mkdir it, readers existence-check it.
 */
export function resolveUnitSectionDir(
  corpusRoot: string,
  classSlug: string,
  subjectSlug: string,
  unitId: string,
  section: UnitSection = "notes/concepts",
): string {
  const subjectDir = path.join(
    corpusRoot,
    "content",
    ...section.split("/"),
    classDirOfTrack(classSlug),
    subjectSlug,
  );
  const exact = path.join(subjectDir, unitId);
  if (fs.existsSync(exact) && fs.statSync(exact).isDirectory()) return exact;
  if (fs.existsSync(subjectDir)) {
    for (const e of fs.readdirSync(subjectDir, { withFileTypes: true })) {
      if (!e.isDirectory()) continue;
      if (LEGACY_UNIT_INDEX[e.name] === unitId) {
        return path.join(subjectDir, e.name);
      }
    }
  }
  return exact;
}

function isTodo(text: unknown): boolean {
  return (
    typeof text !== "string" ||
    text.trim().length === 0 ||
    text.trimStart().startsWith(RAIL_TODO_MARKER)
  );
}

/**
 * Scaffolding markers: text a filler pass left behind, i.e. "to be filled".
 *
 * `scripts/build-note-interfaces.mjs` seeds language notes with sentences such
 * as "… घोषणा तालिका भर्ने चरणमा (english-plan.md §3b)". A card whose row is one
 * of those is NOT written — it reads as a promise, so it must never stream on
 * a rail, exactly like a `TODO` row. Substring (not prefix) matching matters:
 * the marker sits mid-sentence.
 */
export const RAIL_SCAFFOLD_MARKERS: readonly string[] = [
  "भर्ने चरणमा",
  "to be filled",
  "coming soon",
  "placeholder",
];

/** True when a row (or any part of a card) still holds filler text. */
export function hasScaffoldText(text: unknown): boolean {
  if (typeof text !== "string") return false;
  const lower = text.toLowerCase();
  return RAIL_SCAFFOLD_MARKERS.some((marker) => lower.includes(marker.toLowerCase()));
}

/** Minimal shape check for a parsed rails file (the strict gate ignores `rails/` by path). */
export function checkRailShape(value: unknown): string[] {
  const problems: string[] = [];
  if (!value || typeof value !== "object") return ["not a JSON object"];
  const rec = value as Record<string, unknown>;
  if (rec.schema !== HOME_RAIL_SCHEMA) {
    problems.push(`schema must be "${HOME_RAIL_SCHEMA}"`);
  }
  for (const key of ["classSlug", "subjectSlug", "unitSlug"]) {
    if (typeof rec[key] !== "string" || !(rec[key] as string).trim()) {
      problems.push(`missing "${key}"`);
    }
  }
  const card = rec.card as Record<string, unknown> | undefined;
  if (!card || typeof card !== "object") {
    problems.push('missing "card" block');
  } else {
    for (const key of ["tag", "title", "href"]) {
      if (typeof card[key] !== "string" || !(card[key] as string).trim()) {
        problems.push(`card.${key} must be a non-empty string`);
      }
    }
  }
  const rows = rec.rows;
  if (!Array.isArray(rows)) {
    problems.push('"rows" must be an array');
  } else {
    rows.forEach((row, index) => {
      const figure = (row as Record<string, unknown> | null)?.figure;
      if (figure === undefined) return;
      if (
        !figure ||
        typeof figure !== "object" ||
        typeof (figure as Record<string, unknown>).svg !== "string" ||
        !((figure as Record<string, unknown>).svg as string).trim()
      ) {
        problems.push(`rows[${index}].figure must carry a non-empty "svg" string`);
      }
    });
  }
  return problems;
}

/**
 * Readiness reasons for one parsed card file. Empty means the card streams on
 * the rail. A `draft: true` skeleton, a missing canonical row, or any TODO /
 * empty row text keeps the card out of the rail without failing any gate.
 */
export function railReadiness(record: HomeRailFile): string[] {
  const reasons: string[] = [];
  if (record.draft === true) reasons.push("draft: true");
  const rows = Array.isArray(record.rows) ? record.rows : [];
  for (const want of railRowsForSubject(record.subjectSlug)) {
    const row = rows.find((r) => r.label === want.label);
    if (!row) {
      reasons.push(`missing row "${want.label}"`);
    } else if (isTodo(row.text)) {
      reasons.push(`row "${want.label}" is unwritten`);
    } else if (hasScaffoldText(row.text)) {
      reasons.push(`row "${want.label}" still holds filler text`);
    }
  }
  if (isTodo(record.card?.title)) reasons.push("card.title is unwritten");
  if (isTodo(record.card?.tag)) reasons.push("card.tag is unwritten");
  return reasons;
}

/** Skeleton for a unit with no authored card yet — always draft, always TODO. */
export function buildRailSkeleton(
  classSlug: string,
  subjectSlug: string,
  subjectName: string,
  unit: { id: string; title: string; hours?: number; topics: string[] },
): HomeRailFile {
  const isClass12 = classSlug === HOME_RAIL_CLASS_12_SLUG;
  return {
    schema: HOME_RAIL_SCHEMA,
    draft: true,
    classSlug,
    subjectSlug,
    unitSlug: unit.id,
    unitTitle: unit.title,
    ...(unit.hours !== undefined ? { unitHours: unit.hours } : {}),
    syllabusTopics: [...unit.topics],
    source: "platform",
    agentNotes: `Authoring contract: frontend/AGENTS.md §9. Fill every row (LaTeX allowed in $...$), set draft to false, then run: npx tsx frontend/scripts/content/home-rails.ts --check`,
    card: {
      tag: isClass12 ? `${unit.title} · Class 12` : unit.title,
      title: `${RAIL_TODO_MARKER}: ${unit.title} — pick this card's anchor concept`,
      href: `/${classSlug}/${subjectSlug}`,
      icon: HOME_RAIL_SUBJECT_ICONS[subjectSlug] ?? "BookOpen",
      statKey: `pyq:${subjectSlug}`,
    },
    rows: railRowsForSubject(subjectSlug).map((row) => ({
      label: row.label,
      ...(row.kind === "formula" ? { kind: row.kind as "formula" } : {}),
      text: `${RAIL_TODO_MARKER}: write the ${row.label} row for "${unit.title}" (${subjectName} ${isClass12 ? "Class 12" : "Class 11"}).`,
    })),
  };
}

/** How many conceptual figures a card carries — its diagram weight. */
function railFigureCount(record: HomeRailFile): number {
  return (Array.isArray(record.rows) ? record.rows : []).filter(
    (row) => typeof row?.figure?.svg === "string" && row.figure.svg.trim().length > 0,
  ).length;
}

/**
 * Home-mode file order for one unit: the card that carries the most
 * conceptual diagrams first, then the canonical unit card, then by name.
 *
 * Without this the shortlist always took `<unit>.rail.json` — the unit's
 * overview card, which is authored without drawings — so the home rails
 * streamed text-only cards even though 2 270 figures sit in the corpus.
 * Picking the illustrated card keeps every streamed card a labelled diagram
 * (see `RailFigureBox`), which is the whole point of the rail.
 */
function rankFilesForHome(railsDir: string, files: string[], unitId: string): string[] {
  const canonical = `${unitId}${RAIL_FILE_SUFFIX}`;
  const scored = files.map((file) => {
    let figures = 0;
    try {
      figures = railFigureCount(
        JSON.parse(fs.readFileSync(path.join(railsDir, file), "utf8")) as HomeRailFile,
      );
    } catch {
      figures = 0;
    }
    return { file, figures };
  });
  scored.sort((a, b) => {
    if (b.figures !== a.figures) return b.figures - a.figures;
    if (a.file === canonical) return -1;
    if (b.file === canonical) return 1;
    return a.file.localeCompare(b.file);
  });
  return scored.map((entry) => entry.file);
}

/**
 * Load `rails/*.rail.json` cards in syllabus order. By default this scans the
 * full corpus for authoring tools and tests; the home page can pass a per-
 * subject ready-card limit to avoid reading the entire corpus on each request.
 * Never throws: missing dirs contribute no entries and broken files are
 * reported as unreadable entries (the rail itself only renders ready cards).
 *
 * In home mode (a finite per-unit cap) each unit offers its most-illustrated
 * card first, so the streamed cards carry their conceptual diagrams.
 */
export function loadHomeRailCorpus(
  corpusRoot = findCorpusRoot(),
  classSlugs: readonly string[] = HOME_RAIL_CLASS_SLUGS,
  maxReadyEntriesPerSubject = Number.POSITIVE_INFINITY,
  maxReadyEntriesPerUnit = Number.POSITIVE_INFINITY,
): HomeRailEntry[] {
  const entries: HomeRailEntry[] = [];
  const readyCounts = new Map<string, number>();
  const readyCountsByUnit = new Map<string, number>();
  for (const classSlug of classSlugs) {
    for (const subject of homeRailSubjects(classSlug)) {
      for (const unit of subject.units) {
        const subjectKey = `${classSlug}/${subject.slug}`;
        const unitKey = `${subjectKey}/${unit.id}`;
        if ((readyCounts.get(subjectKey) ?? 0) >= maxReadyEntriesPerSubject) break;
        if ((readyCountsByUnit.get(unitKey) ?? 0) >= maxReadyEntriesPerUnit) continue;
        const railsDir = resolveUnitSectionDir(
          corpusRoot,
          classSlug,
          subject.slug,
          unit.id,
          "visuals/rails",
        );
        if (!fs.existsSync(railsDir)) continue;
        const files = fs
          .readdirSync(railsDir)
          .filter((f) => f.endsWith(RAIL_FILE_SUFFIX))
          .sort((a, b) => {
            const canonical = `${unit.id}${RAIL_FILE_SUFFIX}`;
            if (a === canonical) return -1;
            if (b === canonical) return 1;
            return a.localeCompare(b);
          });
        const ordered = Number.isFinite(maxReadyEntriesPerUnit)
          ? rankFilesForHome(railsDir, files, unit.id)
          : files;
        for (const file of ordered) {
          const abs = path.join(railsDir, file);
          const rel = path
            .relative(corpusRoot, abs)
            .replaceAll(path.sep, "/");
          let parsed: unknown;
          try {
            parsed = JSON.parse(fs.readFileSync(abs, "utf8"));
          } catch (err) {
            entries.push({
              classSlug,
              subjectSlug: subject.slug,
              unitId: unit.id,
              file: rel,
              record: {} as HomeRailFile,
              ready: false,
              reasons: [`unparseable JSON: ${String(err).slice(0, 120)}`],
            });
            continue;
          }
          const shape = checkRailShape(parsed);
          if (shape.length > 0) {
            entries.push({
              classSlug,
              subjectSlug: subject.slug,
              unitId: unit.id,
              file: rel,
              record: parsed as HomeRailFile,
              ready: false,
              reasons: shape,
            });
            continue;
          }
          const record = parsed as HomeRailFile;
          const reasons = railReadiness(record);
          const ready = reasons.length === 0;
          entries.push({
            classSlug,
            subjectSlug: subject.slug,
            unitId: unit.id,
            file: rel,
            record,
            ready,
            reasons,
          });
          if (ready) {
            readyCounts.set(subjectKey, (readyCounts.get(subjectKey) ?? 0) + 1);
            readyCountsByUnit.set(unitKey, (readyCountsByUnit.get(unitKey) ?? 0) + 1);
            if (
              (readyCountsByUnit.get(unitKey) ?? 0) >= maxReadyEntriesPerUnit ||
              (readyCounts.get(subjectKey) ?? 0) >= maxReadyEntriesPerSubject
            ) {
              break;
            }
          }
        }
      }
    }
  }
  return entries;
}

/**
 * A ready corpus entry as rail slide data. The icon stays a NAME here — the
 * server wrapper resolves it through HOME_RAIL_ICONS (Lucide components can
 * never cross into JSON or be picked by agents).
 */
export function toRailSlideData(entry: HomeRailEntry): Omit<HomeSubjectSlide, "icon"> & {
  iconName: string;
} {
  const rows: SubjectSlideRow[] = entry.record.rows.map((row) => {
    // The drawing is guard-checked on the server too: only a figure that already
    // survived the note-visuals allowlist crosses into the client props.
    const figure = prepareRailFigure(row.figure);
    return {
      label: row.label,
      text: row.text,
      ...(row.kind === "formula" ? { kind: row.kind as "formula" } : {}),
      ...(figure
        ? { figure: { svg: figure.svg, ...(figure.caption ? { caption: figure.caption } : {}) } }
        : {}),
    };
  });
  return {
    tag: entry.record.card.tag,
    title: entry.record.card.title,
    rows,
    href: entry.record.card.href,
    ...(entry.record.card.statKey
      ? { statKey: entry.record.card.statKey }
      : {}),
    iconName:
      entry.record.card.icon?.trim() ||
      HOME_RAIL_SUBJECT_ICONS[entry.subjectSlug] ||
      "BookOpen",
  };
}

/** Unit order for one subject's rail, straight from the syllabus. */
export function syllabusUnitOrder(
  classSlug: string,
  subjectSlug: string,
): { id: string; title: string }[] {
  const cls = SYLLABUS.find((c) => c.slug === classSlug);
  const subject = cls?.subjects.find((s) => s.slug === subjectSlug);
  return (subject?.units ?? []).map((u) => ({ id: u.id, title: u.title }));
}

export interface UnitSlideGroup {
  classSlug: string;
  subjectSlug: string;
  unitId: string;
  unitTitle: string;
  entries: HomeRailEntry[];
}

/**
 * Group ready corpus entries of one subject by unit, following syllabus order
 * (Class 11 units first, then Class 12). Units with no ready cards are
 * skipped — a rail never shows an empty divider.
 */
export function groupReadyByUnit(
  entries: HomeRailEntry[],
  subjectSlug: string,
): UnitSlideGroup[] {
  const byKey = new Map<string, HomeRailEntry[]>();
  for (const entry of entries) {
    if (!entry.ready || entry.subjectSlug !== subjectSlug) continue;
    const key = `${entry.classSlug}/${entry.unitId}`;
    byKey.set(key, [...(byKey.get(key) ?? []), entry]);
  }
  const groups: UnitSlideGroup[] = [];
  for (const classSlug of HOME_RAIL_CLASS_SLUGS) {
    for (const unit of syllabusUnitOrder(classSlug, subjectSlug)) {
      const unitEntries = byKey.get(`${classSlug}/${unit.id}`) ?? [];
      if (unitEntries.length === 0) continue;
      groups.push({
        classSlug,
        subjectSlug,
        unitId: unit.id,
        unitTitle: unit.title,
        entries: unitEntries,
      });
    }
  }
  return groups;
}
