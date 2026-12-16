import { Router, Request } from "express";
import { fetchDiagrams, diagramSearchEnabled, DIAGRAM_LIMIT } from "../../ai/media/diagram-search.js";
import { serverError } from "../../middleware/error-handler.js";

/**
 * GET /api/mobile/diagram?q=<query>&limit=<n> — real, licensed diagrams for a
 * note or an answer.
 *
 * The native note reader stores a **search query** per diagram slot rather than
 * a hot-linked image URL, so nothing is invented or embedded blindly. This route
 * resolves that query against Wikimedia Commons (no API key, direct
 * upload.wikimedia.org URLs) and returns the same licence metadata the AI answer
 * path uses, which the app shows as attribution.
 *
 * `drawingOnly` restricts Commons to vector/line-drawn files so the result is a
 * diagram, not a photograph of a cell. ADDITIVE: nothing existing changes.
 */
const router = Router();

const MAX_LIMIT = 4;

router.get("/", async (req: Request, res) => {
  try {
    const query = String(req.query.q ?? "").trim();
    if (query.length < 3) {
      return res.status(400).json({ error: "A query of at least 3 characters is required." });
    }

    if (!diagramSearchEnabled()) {
      return res.json({ ok: true, data: { images: [] } });
    }

    const requested = Number(req.query.limit);
    const limit = Math.min(
      Number.isFinite(requested) && requested > 0 ? Math.floor(requested) : DIAGRAM_LIMIT,
      MAX_LIMIT,
    );

    const images = await fetchDiagrams(query, limit, { drawingOnly: true });

    // A phrase-perfect Commons search misses the way people file pictures: the
    // "Newton's law of gravitation" figure is saved as "Universal gravitation.svg".
    // The AI path already degrades to an unfiltered search; this route must do the
    // same or every diagram card in the app shows "No drawn diagram on Commons".
    const withImages = images.length
      ? images
      : await fetchDiagrams(query, limit).catch(() => []);

    res.setHeader("Cache-Control", "public, max-age=3600, s-maxage=86400");
    return res.json({
      ok: true,
      data: {
        images: withImages.map((image) => ({
          url: image.url,
          file: image.file,
          license: image.license,
          width: image.width,
          height: image.height,
        })),
      },
    });
  } catch (err) {
    return serverError(res, err);
  }
});

export default router;
