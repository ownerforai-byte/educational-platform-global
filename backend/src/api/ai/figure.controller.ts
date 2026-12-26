import { Router, Request, Response } from "express";
import { requireAccessTier, requireAuth } from "../../middleware/auth";
import { drawAcademicFigure } from "../../ai/figure-draw";
import { classifyFigureKind, type FigureKind } from "../../ai/academic-figures";
import { saveImageHistoryRow } from "./image-history.controller";
import { fetchGoogleDiagrams } from "../../ai/media/google-diagrams";
import { asyncHandler } from "../../middleware/asyncHandler";

/**
 * POST /api/ai/figure — the Image Hub's ACADEMIC FIGURE endpoint.
 *
 * Owner request (2026-10-03): "train it for all kind of academic images like
 * lifecycle, labelling, all parts name with their interface with supporting
 * details which opens after hovering".
 *
 * The raster engine paints a picture and mistypes every label; this endpoint
 * asks the text model for a VECTOR figure instead — one SVG in the platform's
 * house style, in which every labelled part is `<g><title>NAME — detail</title>`
 * so the frontend opens that detail on hover/click. `parts` carries the same
 * legend as data, so the hub can also list every part without a pointer.
 *
 * OPEN TO AUTHORISED ACCOUNTS ONLY (owner request 2026-10-05: "make the image
 * hub under authorised accounts only"), exactly like /api/ai/image:
 * `requireAuth` + `requireAccessTier("pro")`, and the key is protected by the
 * ai-image rate-limit tier instead. Every drawn figure is saved to the
 * owner's image history on the server (hardcoded, best-effort).
 * On failure it answers 503 with a reason, and the hub falls back to the
 * server raster chain. No browser AI runtime is involved.
 */
const router = Router();

const KINDS = new Set<string>([
  "lifecycle",
  "labelled",
  "apparatus",
  "process",
  "graph",
  "circuit",
  "ray",
  "free-body",
  "geometry",
  "hierarchy",
  "comparison",
  "timeline",
  "illustration",
]);

router.post("/", requireAuth, requireAccessTier("pro"), asyncHandler(async (req: Request, res: Response) => {
  const prompt = typeof req.body?.prompt === "string" ? req.body.prompt.trim() : "";
  if (!prompt) {
    res.status(400).json({ error: "Prompt required" });
    return;
  }

  // An explicit kind is honoured, but only when it is a real archetype;
  // otherwise the request is classified from its own words.
  const requested = typeof req.body?.kind === "string" ? req.body.kind.trim() : "";
  const kind = KINDS.has(requested) ? (requested as FigureKind) : undefined;

  const result = await drawAcademicFigure(prompt, {
    kind,
    classLevel: typeof req.body?.classLevel === "string" ? req.body.classLevel : undefined,
  });

  if (result.svg) {
    const user = (req as Request & { user: { id: string } }).user;
    await saveImageHistoryRow(user.id, {
      kind: "figure",
      prompt,
      svg: result.svg,
      caption: result.caption,
      archetype: result.kind,
      engine: "vector figure",
      parts: result.parts,
    });
    res.json({
      svg: result.svg,
      caption: result.caption,
      kind: result.kind,
      parts: result.parts,
      attempts: result.attempts,
    });
    return;
  }

  res.status(503).json({
    error: "Figure engine unavailable",
    reason: result.reason ?? "the figure writer failed",
    kind: result.kind ?? classifyFigureKind(prompt),
  });
}));

/** How many related Google images one question streams by default. */
const AGENT_STREAM_MIN = 7;
const AGENT_STREAM_MAX = 40;

/**
 * POST /api/ai/figure/agents  { prompt }  →  NDJSON stream
 *
 * Owner request: two free NVIDIA NIM agents behind the Diagram Studio.
 *   · DRAW agent  (NIM A) writes the detailed labelled SVG figure;
 *   · FETCH agent (NIM B) streams the most detailed related Google images
 *     continuously, one by one, vertical-ready, at least 7 per question
 *     (more when Google has them).
 *
 * Lines: {"type":"diagram","svg","caption"} once, then
 *        {"type":"image","index","url","page","title","width","height"} per
 *        image, then {"type":"done","images"} (or {"type":"error",…}).
 * Pro/Owner-gated like the figure route; nothing is persisted here.
 */
router.post("/agents", requireAuth, requireAccessTier("pro"), asyncHandler(async (req: Request, res: Response) => {
  const prompt = typeof req.body?.prompt === "string" ? req.body.prompt.trim().slice(0, 500) : "";
  if (!prompt) {
    res.status(400).json({ error: "Prompt required" });
    return;
  }
  const wanted = Math.min(
    Math.max(Number(req.body?.count) || AGENT_STREAM_MIN, AGENT_STREAM_MIN),
    AGENT_STREAM_MAX,
  );

  res.setHeader("Content-Type", "application/x-ndjson; charset=utf-8");
  res.setHeader("Cache-Control", "private, no-store");
  let closed = false;
  req.on("close", () => {
    closed = true;
  });
  const emit = (event: unknown) => {
    if (!closed) res.write(`${JSON.stringify(event)}\n`);
  };

  // DRAW agent (NIM A): the detailed labelled figure.
  const drawn = await drawAcademicFigure(prompt).catch(() => null);
  if (drawn?.svg) {
    emit({ type: "diagram", svg: drawn.svg, caption: drawn.caption, kind: drawn.kind });
  } else {
    emit({ type: "diagram", reason: drawn?.reason ?? "the draw agent returned nothing" });
  }

  // FETCH agent (NIM B): related Google images, most detailed first,
  // streamed one at a time as each is resolved.
  const terms = prompt.toLowerCase().split(/[^a-z0-9]+/).filter((word: string) => word.length >= 4);
  const images = await fetchGoogleDiagrams(prompt, terms, wanted).catch(() => []);
  let sent = 0;
  for (const image of images) {
    if (closed || sent >= wanted) break;
    emit({
      type: "image",
      index: sent,
      url: image.url,
      page: image.page,
      title: image.title,
      width: image.width,
      height: image.height,
    });
    sent += 1;
  }
  emit({ type: "done", images: sent, target: wanted });
  res.end();
}));

export default router;
