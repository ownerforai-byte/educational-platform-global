import { Router, Request, Response } from "express";
import { readFile } from "fs/promises";
import { resolveDataPath } from "../../utils/paths";
import { serverError } from "../../middleware/error-handler";
import { requireAuth, requireTier } from "../../middleware/auth";
import {
  mobileMindmapFileResponseSchema,
  mobileMindmapsResponseSchema,
} from "./cluster-e-schemas.js";
import { cursorPage, parseCursorPagination } from "./pagination.js";
import { loadContentManifest, mindmapRootOf, safeContentPath, titleOf } from "./manifest.js";

/**
 * GET /api/mobile/mindmaps?class=&subject=&unit=&limit=&cursor= — the thin
 * mind-map catalog for the native /mindmap canvas (Wave 3 cluster E).
 *
 * REUSE: reads the SAME generated content manifest the website's mindmap
 * system consumes (frontend/features/mindmap/queries.ts → buildImportedMindmaps).
 * The trees are PRE-BUILT inline (`data.root` = { id, label, children }) — this
 * route only filters/indexes them; NO tree builder is ported or run here. The
 * native client assembles (fold/unfold, pan/zoom) the returned tree client-side.
 *
 * Only entries carrying a valid pre-built root are surfaced (a map without a
 * root would need the syllabus builder, which is explicitly out of scope).
 *
 * ACCESS: the website registers /mindmap at minLevel "plus"
 * (frontend/lib/core/navigation.ts) — requireAuth + requireTier("plus"), the
 * same pair the PYQ/formula mobile routes use. Auth-gated → private, no-store.
 *
 * Detail: GET /api/mobile/mindmaps/file?path=visuals/mindmaps/… returns one
 * map's full pre-built tree, path-validated to the mindmap section.
 *
 * ADDITIVE: no existing route changes.
 */
const PREFIX = "visuals/mindmaps/";

const router = Router();

/** Pre-built tree node shape (mirrors frontend/features/mindmap/types.ts). */
interface MindmapNode {
  id: string;
  label: string;
  children?: MindmapNode[];
}

/** A manifest root is usable when it has a non-empty label (website isValidMindmapRoot). */
function asMindmapNode(value: unknown): MindmapNode | null {
  if (!value || typeof value !== "object") return null;
  const n = value as { id?: unknown; label?: unknown; children?: unknown };
  if (typeof n.label !== "string" || n.label.length === 0) return null;
  const node: MindmapNode = {
    id: typeof n.id === "string" ? n.id : "",
    label: n.label,
  };
  if (Array.isArray(n.children)) {
    const kids = n.children.map(asMindmapNode).filter((c): c is MindmapNode => c !== null);
    if (kids.length > 0) node.children = kids;
  }
  return node;
}

function countNodes(node: MindmapNode): number {
  return 1 + (node.children ?? []).reduce((s, c) => s + countNodes(c), 0);
}

interface MindmapRow {
  id: string;
  class: string;
  subject: string;
  unit: string | null;
  title: string;
  topicSlug: string | null;
  source: string;
  nodeCount: number;
}

/**
 * Coordinates straight from the classified path
 * `visuals/mindmaps/{class}/{subject}/[{unit}/]file.json` — unit optional.
 */
function coords(path: string): { classDir: string; subject: string; unit: string | null } | null {
  if (!path.startsWith(PREFIX)) return null;
  const parts = path.slice(PREFIX.length).split("/").filter(Boolean);
  if (parts.length < 3) return null;
  const classDir = parts[0];
  const subject = parts[1];
  const unit = parts.length >= 4 ? parts[2] : null;
  if (!classDir || !subject || !parts[parts.length - 1].endsWith(".json")) return null;
  return { classDir, subject, unit };
}

async function loadCatalog(): Promise<MindmapRow[]> {
  const manifest = await loadContentManifest();
  const rows: MindmapRow[] = [];
  for (const entry of manifest) {
    const c = coords(entry.path);
    if (!c) continue;
    const root = asMindmapNode(mindmapRootOf(entry));
    if (!root) continue; // only pre-built trees — no builder fallback
    const topicSlug = typeof entry.data.topicSlug === "string" && entry.data.topicSlug.trim().length > 0
      ? entry.data.topicSlug
      : null;
    rows.push({
      id: entry.path,
      class: c.classDir,
      subject: c.subject,
      unit: c.unit,
      title: titleOf(entry),
      topicSlug,
      source: typeof entry.data.source === "string" ? entry.data.source : "generated",
      nodeCount: countNodes(root),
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
    const body = { ok: true as const, data: cursorPage(filtered.slice(start, end), nextAnchor) };
    mobileMindmapsResponseSchema.parse(body);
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
      res.status(400).json({ ok: false, error: { code: "BAD_PATH", message: "path must stay under visuals/mindmaps/" } });
      return;
    }
    const raw = await readFile(resolveDataPath(...segments), "utf-8");
    const parsed = JSON.parse(raw) as { title?: unknown; source?: unknown; root?: unknown };
    const root = asMindmapNode(parsed.root);
    if (!root) {
      res.status(404).json({ ok: false, error: { code: "NO_TREE", message: "This mindmap has no pre-built tree" } });
      return;
    }
    res.setHeader("Cache-Control", "private, no-store");
    const body = {
      ok: true as const,
      data: {
        path: segments.join("/"),
        title: typeof parsed.title === "string" ? parsed.title : "",
        source: typeof parsed.source === "string" ? parsed.source : "generated",
        root,
      },
    };
    mobileMindmapFileResponseSchema.parse(body);
    res.json(body);
  } catch (err: unknown) {
    console.error(err);
    serverError(res, err);
  }
});

export default router;