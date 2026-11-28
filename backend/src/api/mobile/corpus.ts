import { Router, type Request, type Response } from "express";
import { readFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { requireAuth, requireTier } from "../../middleware/auth.js";
import { serverError } from "../../middleware/error-handler.js";

const router = Router();
const dataDir = resolve(dirname(fileURLToPath(import.meta.url)), "data");
const catalogTiers = {
  "practical-syllabus": "plus",
  "syllabus-tree": "plus",
  "derivations-data": "pro",
  graphs: "pro",
  "docs-catalog": "pro",
  "resources-xi": "pro",
  "knowledge-bank": "pro",
  "theorem-index": "pro",
  "legend-index": "plus",
} as const;

type Tier = (typeof catalogTiers)[keyof typeof catalogTiers];
type CatalogSpec = { file: string; tier: Tier };

async function catalogSpec(catalog: string): Promise<CatalogSpec | null> {
  if (Object.hasOwn(catalogTiers, catalog)) {
    return { file: `${catalog}.json`, tier: catalogTiers[catalog as keyof typeof catalogTiers] };
  }
  if (!catalog.startsWith("legend-")) return null;
  const raw = await readFile(resolve(dataDir, "legend-units.json"), "utf8");
  const units = JSON.parse(raw) as Array<{ catalog: string }>;
  const unit = units.find((entry) => entry.catalog === catalog);
  return unit ? { file: `legend-units/${catalog}.json`, tier: "plus" } : null;
}

router.get("/:catalog", requireAuth, async (req: Request, res: Response) => {
  try {
    const catalog = req.params.catalog;
    if (typeof catalog !== "string") {
      res.status(404).json({ ok: false, error: { code: "NOT_FOUND", message: "Catalog not found" } });
      return;
    }
    const spec = await catalogSpec(catalog);
    if (!spec) {
      res.status(404).json({ ok: false, error: { code: "NOT_FOUND", message: "Catalog not found" } });
      return;
    }
    requireTier(spec.tier)(req, res, async () => {
      try {
        const raw = await readFile(resolve(dataDir, spec.file), "utf8");
        const data: unknown = JSON.parse(raw);
        res.setHeader("Cache-Control", "private, no-store");
        res.json({ ok: true, data });
      } catch (err: unknown) {
        console.error(err);
        serverError(res, err);
      }
    });
  } catch (err: unknown) {
    console.error(err);
    serverError(res, err);
  }
});

export default router;
