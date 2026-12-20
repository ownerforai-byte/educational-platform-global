import { Router, Request, Response } from "express";
import { existsSync } from "fs";
import { readFile } from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import { resolveDataPath } from "../../utils/paths";
import { serverError } from "../../middleware/error-handler";
import { requireAuth, requireTier } from "../../middleware/auth";
import {
  mobileFormulaFileResponseSchema,
  mobileFormulasResponseSchema,
} from "../contracts/public-schemas.js";
import { cursorPage, parseCursorPagination } from "./pagination.js";
import { coordsOf, lineCountOf, loadContentManifest, notesOf, safeContentPath, titleOf } from "./manifest.js";

/**
 * GET /api/mobile/formulas?class=&subject=&unit=&limit=&cursor= — the unified,
 * syllabus-ordered formula sheet catalog across all 6 subjects and Class 11/12.
 *
 * REUSE: reads the bundled `data/formulas-catalog.json` snapshot built by
 * `scripts/build/build-formulas-catalog.mjs` (copied into `dist/` on build so
 * Render serves all Class 11 + 12 formulas directly with zero external disk
 * dependency on `content/`). Falls back to `content/manifest.json` when the
 * snapshot is absent or when running against test fixtures.
 *
 * ACCESS: the website registers /formulas at minLevel "plus"
 * (frontend/lib/core/navigation.ts) — mirrored here with requireAuth +
 * requireTier("plus"). Auth-gated → never set public CDN Cache-Control.
 *
 * Detail: GET /api/mobile/formulas/file?path=formulas/… returns one sheet's
 * formula lines, path-validated to the formulas section.
 */
const PREFIX = "formulas/";

const router = Router();

interface FormulaRow {
  id: string;
  class: string;
  subject: string;
  unit: string | null;
  title: string;
  formulaCount: number;
}

interface BundledFormulaEntry extends FormulaRow {
  subjectName?: string;
  unitOrder?: number;
  unitTitle?: string;
  formulas: string[];
}

let cachedBundled: BundledFormulaEntry[] | null = null;

function isFixtureMode(): boolean {
  const manifestPath = resolveDataPath("content", "manifest.json");
  return /[/\\]fixtures[/\\]/i.test(manifestPath);
}

function bundledCatalogCandidates(): string[] {
  const candidates: string[] = [];
  try {
    candidates.push(fileURLToPath(new URL("./data/formulas-catalog.json", import.meta.url)));
  } catch {
    // Non-file URL environments fall through to cwd candidates.
  }
  candidates.push(
    path.join(process.cwd(), "lib", "dist", "api", "mobile", "data", "formulas-catalog.json"),
    path.join(process.cwd(), "backend", "dist", "api", "mobile", "data", "formulas-catalog.json"),
    path.join(process.cwd(), "backend", "src", "api", "mobile", "data", "formulas-catalog.json"),
    path.join(process.cwd(), "src", "api", "mobile", "data", "formulas-catalog.json"),
  );
  return candidates;
}

async function loadBundledFormulasCatalog(): Promise<BundledFormulaEntry[] | null> {
  if (isFixtureMode()) return null;
  if (cachedBundled) return cachedBundled;
  for (const candidate of bundledCatalogCandidates()) {
    if (!existsSync(candidate)) continue;
    try {
      const raw = await readFile(candidate, "utf-8");
      const parsed = JSON.parse(raw) as unknown;
      if (Array.isArray(parsed) && parsed.length > 0) {
        cachedBundled = parsed as BundledFormulaEntry[];
        return cachedBundled;
      }
    } catch {
      // Try next candidate.
    }
  }
  return null;
}

async function loadCatalog(): Promise<FormulaRow[]> {
  const bundled = await loadBundledFormulasCatalog();
  if (bundled) {
    // Preserve exact official NEB syllabus unit order from the generator.
    return bundled.map((entry) => ({
      id: entry.id,
      class: entry.class,
      subject: entry.subject,
      unit: entry.unit,
      title: entry.title,
      formulaCount: entry.formulaCount,
    }));
  }

  const manifest = await loadContentManifest();
  const rows: FormulaRow[] = [];
  for (const entry of manifest) {
    const coords = coordsOf(entry.path, PREFIX);
    if (!coords) continue;
    rows.push({
      id: entry.path,
      class: coords.classDir,
      subject: coords.subject,
      unit: coords.unit,
      title: titleOf(entry),
      formulaCount: lineCountOf(entry),
    });
  }
  rows.sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  return rows;
}

router.get("/", requireAuth, requireTier("plus"), async (req: Request, res: Response) => {
  try {
    const rows = await loadCatalog();

    const classDir = typeof req.query.class === "string" ? req.query.class : undefined;
    const subject = typeof req.query.subject === "string" ? req.query.subject : undefined;
    const unit = typeof req.query.unit === "string" ? req.query.unit : undefined;

    let filtered = rows;
    if (classDir) filtered = filtered.filter((r) => r.class === classDir);
    if (subject) filtered = filtered.filter((r) => r.subject === subject);
    if (unit) filtered = filtered.filter((r) => r.unit === unit);

    const { limit, cursor } = parseCursorPagination(req);
    const start = cursor ? Number(cursor.anchor) || 0 : 0;
    const end = Math.min(start + limit, filtered.length);
    const nextAnchor = end < filtered.length ? String(end) : null;

    res.setHeader("Cache-Control", "private, no-store");
    const body = {
      ok: true as const,
      data: cursorPage(filtered.slice(start, end), nextAnchor),
    };
    mobileFormulasResponseSchema.parse(body);
    res.json(body);
  } catch (err: unknown) {
    console.error(err);
    serverError(res, err);
  }
});

router.get("/file", requireAuth, requireTier("plus"), async (req: Request, res: Response) => {
  try {
    const segments = safeContentPath(typeof req.query.path === "string" ? req.query.path : "", PREFIX);
    if (!segments) {
      res.status(400).json({ ok: false, error: { code: "BAD_PATH", message: "path must stay under formulas/" } });
      return;
    }
    const targetPath = segments.join("/");
    const bundled = await loadBundledFormulasCatalog();
    if (bundled) {
      const entry = bundled.find((e) => e.id === targetPath);
      if (entry) {
        res.setHeader("Cache-Control", "private, no-store");
        const body = {
          ok: true as const,
          data: {
            path: targetPath,
            title: entry.title,
            formulas: entry.formulas,
          },
        };
        mobileFormulaFileResponseSchema.parse(body);
        res.json(body);
        return;
      }
    }

    const raw = await readFile(resolveDataPath(...segments), "utf-8");
    // Sheets ship `notes: string[]` of `$$…$$` lines today; tolerate future
    // structured rows the same way /api/mobile/pyqs/file does, and fall back
    // to the manifest mirror only when the file itself carries nothing.
    const parsed = JSON.parse(raw) as { title?: unknown; notes?: unknown; formulas?: unknown };
    const fromFile = Array.isArray(parsed.notes) || Array.isArray(parsed.formulas)
      ? (parsed.notes ?? parsed.formulas)
      : null;
    let formulas: string[] = Array.isArray(fromFile)
      ? fromFile.filter((n): n is string => typeof n === "string" && n.trim().length > 0)
      : [];
    if (formulas.length === 0) {
      // Manifest mirror fallback: some corpora carry the lines only inline.
      const manifest = await loadContentManifest();
      const entry = manifest.find((e) => e.path === targetPath);
      if (entry) formulas = notesOf(entry);
    }
    res.setHeader("Cache-Control", "private, no-store");
    const body = {
      ok: true as const,
      data: {
        path: targetPath,
        title: typeof parsed.title === "string" ? parsed.title : "",
        formulas,
      },
    };
    mobileFormulaFileResponseSchema.parse(body);
    res.json(body);
  } catch (err: unknown) {
    console.error(err);
    serverError(res, err);
  }
});

export default router;
