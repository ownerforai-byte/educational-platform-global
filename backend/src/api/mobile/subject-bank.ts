import { Router, type Request, type Response } from "express";
import { readFile } from "node:fs/promises";
import { CONTENT_CACHE_TTL_MS, contentCache } from "../../lib/cache.js";
import { requireAuth, requireTier } from "../../middleware/auth.js";
import { serverError } from "../../middleware/error-handler.js";
import { resolveDataPath } from "../../utils/paths.js";
import { mobileSubjectBankResponseSchema, paperGridSchema } from "../contracts/public-schemas.js";
import { loadContentManifest, type ManifestEntry } from "./manifest.js";

interface BankQuestion {
  unit?: string;
  group?: string;
  rubric?: string[];
  question: string;
  marks?: string;
  solution?: string;
}

interface BankFile {
  title?: unknown;
  year?: unknown;
  examSource?: unknown;
  unitSlug?: unknown;
  questions?: unknown;
}

interface ManifestData extends BankFile {
  notes?: unknown;
  detail?: unknown;
}

interface RExportItem {
  subject?: unknown;
  title?: unknown;
  notes?: unknown;
}

interface Coordinates {
  classDir: string;
  subjectSlug: string;
  unitSlug?: string;
}

const CLASS_ALIASES: Record<string, string> = {
  "class-9": "class-9", "class-9-notes": "class-9",
  "class-10": "class-10", "class-10-notes": "class-10",
  "class-11": "class-11",
  "class-11-notes": "class-11",
  "class-11e": "class-11",
  "class-12": "class-12",
  "class-12-notes": "class-12",
};

const CONTENT_PREFIXES = [
  "notes/theory/",
  "practice/questions/",
  "practice/solutions/",
  "practice/practicals/",
  "practicals/",
  "drills/",
];

const router = Router();

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function coordinatesOf(path: string): Coordinates | null {
  const normalized = path.replace(/\\/g, "/");
  const prefix = CONTENT_PREFIXES.find((candidate) => normalized.startsWith(candidate));
  if (!prefix) return null;
  const parts = normalized.slice(prefix.length).split("/").filter(Boolean);
  const classDir = CLASS_ALIASES[parts[0] ?? ""];
  const subjectSlug = parts[1];
  if (!classDir || !subjectSlug) return null;
  const afterCoordinates = parts.slice(2);
  return {
    classDir,
    subjectSlug,
    unitSlug: afterCoordinates.length >= 2 ? afterCoordinates[0] : undefined,
  };
}

function notesOf(value: unknown): string[] {
  if (typeof value === "string") return [value];
  return Array.isArray(value)
    ? value.filter((note): note is string => typeof note === "string")
    : [];
}

function marksOf(value: unknown): string | undefined {
  if (typeof value === "string") return value;
  return typeof value === "number" && Number.isFinite(value) ? String(value) : undefined;
}

function questionsOf(value: unknown): BankQuestion[] {
  if (!Array.isArray(value)) return [];
  const questions: BankQuestion[] = [];
  for (const raw of value) {
    const question = typeof raw === "string"
      ? raw
      : isRecord(raw) && typeof raw.question === "string"
        ? raw.question
        : "";
    if (!question.trim()) continue;
    const record = isRecord(raw) ? raw : {};
    questions.push({
      question,
      marks: marksOf(record.marks),
      unit: typeof record.unitSlug === "string" ? record.unitSlug : undefined,
      group: typeof record.group === "string" ? record.group : undefined,
      rubric: Array.isArray(record.rubric) ? record.rubric.filter((r): r is string => typeof r === "string") : undefined,
      solution: typeof record.solution === "string" ? record.solution : undefined,
    });
  }
  return questions;
}

function commonPrefix(titles: string[]): string {
  if (titles.length === 0) return "";
  let prefix = titles[0];
  for (const title of titles.slice(1)) {
    let index = 0;
    while (index < prefix.length && index < title.length && prefix[index] === title[index]) {
      index++;
    }
    prefix = prefix.slice(0, index);
    if (!prefix) break;
  }
  const trimmed = prefix.replace(/[\s—–\-:|/]+$/, "");
  return trimmed.length >= 4 ? trimmed : "";
}

async function loadContentIndex(): Promise<Record<string, BankFile>> {
  return contentCache.getOrLoad("mobile-subject-bank:index", CONTENT_CACHE_TTL_MS, async () => {
    try {
      const raw = await readFile(resolveDataPath("_index.json"), "utf-8");
      const parsed = JSON.parse(raw) as unknown;
      return isRecord(parsed) ? parsed as Record<string, BankFile> : {};
    } catch {
      return {};
    }
  });
}

async function loadRExportManifest(): Promise<RExportItem[]> {
  return contentCache.getOrLoad("mobile-subject-bank:r-export", CONTENT_CACHE_TTL_MS, async () => {
    try {
      const raw = await readFile(resolveDataPath("r-export", "manifest.json"), "utf-8");
      const parsed = JSON.parse(raw) as unknown;
      return Array.isArray(parsed) ? parsed as RExportItem[] : [];
    } catch {
      return [];
    }
  });
}

export async function buildSubjectBank(classDir: string, subjectSlug: string, maxYears: number) {
  const [manifest, index, rexpManifest] = await Promise.all([
    loadContentManifest(),
    loadContentIndex(),
    loadRExportManifest(),
  ]);
  const belongs = (path: string): boolean => {
    const coordinates = coordinatesOf(path);
    return coordinates?.classDir === classDir && coordinates.subjectSlug === subjectSlug;
  };

  const theory: Array<{ title: string; notes: string[]; detail?: string }> = [];
  const seenTheory = new Set<string>();
  for (const entry of manifest) {
    const path = entry.path.replace(/\\/g, "/");
    if (!belongs(path) || !path.includes("/theory/") || seenTheory.has(path)) continue;
    const data = entry.data as ManifestData;
    const notes = notesOf(data.notes);
    const detail = typeof data.detail === "string" ? data.detail : undefined;
    if (notes.length === 0 && !detail) continue;
    seenTheory.add(path);
    theory.push({
      title: typeof data.title === "string" ? data.title : "Theory",
      notes,
      detail,
    });
  }

  interface YearBucket {
    questions: BankQuestion[];
    units: string[];
    examSource?: string;
    titles: string[];
  }
  const byYear = new Map<number, YearBucket>();
  const absorbedPaths = new Set<string>();

  const absorb = (path: string, file: BankFile | undefined, manifestData?: ManifestData): boolean => {
    if (path.startsWith("practice/solutions/")) return false;
    const questions = questionsOf(file?.questions ?? manifestData?.questions);
    if (questions.length === 0) return false;
    if (file?.year === null || (!file && manifestData?.year === null)) return false;
    const declaredYear = file?.year ?? manifestData?.year;
    const matchedYear = path.match(/neb-(\d{4})/)?.[1] ?? path.match(/(\d{4})/)?.[1];
    const parsedYear = Number.parseInt(matchedYear ?? "", 10);
    const year = typeof declaredYear === "number" && Number.isFinite(declaredYear)
      ? declaredYear
      : parsedYear;
    if (!Number.isFinite(year)) return false;
    const rawUnit = file?.unitSlug ?? manifestData?.unitSlug ?? coordinatesOf(path)?.unitSlug;
    const unit = typeof rawUnit === "string" && rawUnit ? rawUnit : "general";
    const bucket = byYear.get(year) ?? { questions: [], units: [], titles: [] };
    bucket.questions.push(...questions.map(q => ({ ...q, unit: q.unit || unit })));
    if (!bucket.units.includes(unit)) bucket.units.push(unit);
    const rawSource = file?.examSource ?? manifestData?.examSource;
    bucket.examSource ??= typeof rawSource === "string" && rawSource ? rawSource : undefined;
    const rawTitle = file?.title ?? manifestData?.title;
    if (typeof rawTitle === "string" && rawTitle && !bucket.titles.includes(rawTitle)) {
      bucket.titles.push(rawTitle);
    }
    byYear.set(year, bucket);
    absorbedPaths.add(path);
    return true;
  };

  for (const [path, file] of Object.entries(index)) {
    const normalized = path.replace(/\\/g, "/");
    if (belongs(normalized)) absorb(normalized, file);
  }
  for (const entry of manifest) {
    const path = entry.path.replace(/\\/g, "/");
    if (belongs(path) && !absorbedPaths.has(path)) {
      absorb(path, undefined, entry.data as ManifestData);
    }
  }

  const drills: Array<{
    id: string;
    question: string;
    solution?: string;
    concept?: string;
    unit: string;
    marks?: string;
    kind: "concept" | "practical";
  }> = [];
  for (const [path, file] of Object.entries(index)) {
    const normalized = path.replace(/\\/g, "/");
    const segments = normalized.split("/");
    const practicalPath = segments.includes("practicals");
    if (!belongs(normalized) || (!segments.includes("drills") && !practicalPath)) continue;
    if (!Array.isArray(file.questions)) continue;
    for (const [index, raw] of file.questions.entries()) {
      if (!isRecord(raw) || typeof raw.question !== "string" || !raw.question.trim()) continue;
      const rawUnit = typeof raw.unitSlug === "string" && raw.unitSlug
        ? raw.unitSlug
        : typeof raw.unit === "string" && raw.unit
          ? raw.unit
          : typeof file.unitSlug === "string" && file.unitSlug
            ? file.unitSlug
            : "general";
      drills.push({
        id: typeof raw.id === "string" && raw.id ? raw.id : `${normalized}#${index}`,
        question: raw.question,
        solution: typeof raw.solution === "string" ? raw.solution : undefined,
        concept: typeof raw.concept === "string" ? raw.concept : undefined,
        unit: rawUnit,
        marks: marksOf(raw.marks),
        kind: practicalPath || raw.kind === "practical" ? "practical" : "concept",
      });
    }
  }

  const pyqs = [...byYear.entries()]
    .sort(([left], [right]) => right - left)
    .map(([year, bucket]) => ({
      year,
      title: bucket.titles.length <= 1
        ? bucket.titles[0] ?? `NEB ${year}`
        : commonPrefix(bucket.titles)
          ? `${commonPrefix(bucket.titles)} — ${year}`
          : `NEB ${year}`,
      examSource: bucket.examSource ?? "NEB",
      units: bucket.units,
      questions: bucket.questions,
    }));

  if (theory.length === 0) {
    for (const item of rexpManifest) {
      if (item.subject !== subjectSlug) continue;
      const notes = notesOf(item.notes);
      if (notes.length === 0) continue;
      theory.push({
        title: typeof item.title === "string" ? item.title : "Theory",
        notes,
      });
    }
  }

  const grid = await readFile(resolveDataPath("practice", "blueprint", classDir, subjectSlug + ".json"), "utf-8")
    .then(raw => paperGridSchema.parse(JSON.parse(raw)))
    .catch(() => undefined);
  return { theory, pyqs: pyqs.slice(0, maxYears), drills, grid };
}

function queryString(value: unknown): string | null {
  return typeof value === "string" && value.length > 0 ? value : null;
}

router.get("/", requireAuth, requireTier("plus"), async (req: Request, res: Response) => {
  const classSlug = queryString(req.query.classSlug);
  const subjectSlug = queryString(req.query.subjectSlug);
  const normalizedClass = classSlug ? CLASS_ALIASES[classSlug] : undefined;
  const rawMaxYears = req.query.maxYears === undefined ? "10" : queryString(req.query.maxYears);
  const maxYears = rawMaxYears === null ? Number.NaN : Number(rawMaxYears);
  if (
    typeof normalizedClass !== "string" ||
    !subjectSlug ||
    !/^[a-z0-9][a-z0-9-]{0,79}$/.test(subjectSlug) ||
    !Number.isInteger(maxYears) ||
    maxYears < 1 ||
    maxYears > 50
  ) {
    res.status(400).json({
      ok: false,
      error: {
        code: "BAD_QUERY",
        message: "classSlug and subjectSlug are required; maxYears must be an integer from 1 to 50",
      },
    });
    return;
  }

  try {
    const data = await contentCache.getOrLoad(
      `mobile-subject-bank:${normalizedClass}:${subjectSlug}:${maxYears}`,
      CONTENT_CACHE_TTL_MS,
      () => buildSubjectBank(normalizedClass, subjectSlug, maxYears),
    );
    const body = { ok: true as const, data };
    mobileSubjectBankResponseSchema.parse(body);
    res.setHeader("Cache-Control", "private, no-store");
    res.json(body);
  } catch (error: unknown) {
    console.error(error);
    serverError(res, error);
  }
});

export default router;
