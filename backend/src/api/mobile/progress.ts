import { Router, Request, Response, NextFunction } from "express";
import { z } from "zod";
import { supabaseAdmin } from "../../db/supabase";
import { requireAuth, requireTier } from "../../middleware/auth";
import { serverError } from "../../middleware/error-handler";
import {
  CONTENT_CACHE_TTL_MS,
  contentCache,
} from "../../lib/cache.js";
import { cursorPage, parseCursorPagination, type CursorPagination } from "./pagination.js";
import progressRouter from "../user/progress.controller.js";
import bookmarksRouter from "../user/bookmarks.controller.js";
import quizHistoryRouter from "../ai/quiz-history.controller.js";
import leaderboardRouter from "../social/leaderboard.controller.js";

/**
 * ── Mobile progress & quiz-history family (Wave 3 Cluster A) ────────────────
 *
 * ONE thin additive surface under /api/mobile/progress feeding the eleven
 * native progress screens (/dashboard /progress /report-card /streaks
 * /achievements /leaderboard /certificates /analytics /bookmarks
 * /practice/history /ai-quiz/history).
 *
 * REUSE, never re-implement: every user-data route DELEGATES to the existing
 * website controller (Express router-as-handler) with a `res.json` adapter
 * that adds the shared `{ ok, data }` envelope and, for lists, the shared
 * cursor pagination (./pagination.ts). Auth, tier gates, zod validation,
 * queries, shaping and graceful "not migrated" degradation all stay in the
 * original controllers — this file adds no second copy of their logic.
 *
 * ACCESS (mirrors frontend/lib/core/navigation.ts minLevel per section):
 *   journey / catalog / bookmarks ......... member  (/progress /dashboard
 *                                          /streaks /achievements /bookmarks)
 *   quiz-history / leaderboard ............ plus    (/ai-quiz/history
 *                                          /practice/history /leaderboard
 *                                          /certificates /report-card;
 *                                          /analytics gates pro client-side)
 * Auth-gated → never public CDN Cache-Control.
 *
 * The one NEW read is GET /catalog: the website merges journey rows into the
 * full syllabus catalogue client-side (frontend/features/progress/catalog.ts
 * over the static SYLLABUS). Native has no static catalogue, so this serves
 * the same classes/subjects/chapters/topics tables the website content routes
 * and /api/mobile/syllabus + /api/mobile/units already read, through the same
 * shared content cache. Class slugs are emitted as the website track slugs
 * (`class-11-notes`) so journey rows key onto the catalogue unchanged.
 *
 * ADDITIVE: no existing /api/* route or response shape is touched.
 */
const router = Router();

// ── Delegation engine ──────────────────────────────────────────────────────

type JsonBody = Record<string, unknown>;

/**
 * Run an existing controller router for this request. `url` is the path the
 * target router was mounted at in the website app (e.g. "/" or "/<id>");
 * Express matches routes against `req.url`, exactly what `app.use(prefix, …)`
 * rewrites it to. Express 5 derives `req.query` from `req.url` on every
 * access, so the original query string is carried over unless `url` already
 * supplies its own (the quiz-history list forces the controller's 200 cap).
 *
 * The `res.json` adapter:
 *  - error statuses (>=400) pass through untouched (legacy `{ error }` shapes);
 *  - bodies already carrying `ok` (sendSuccess envelopes) pass through;
 *  - everything else is wrapped as `{ ok: true, data: body }`;
 *  - `transform` may rebuild the body first (cursor pagination, parsed from
 *    the ORIGINAL query before the rewrite).
 */
function delegate(
  target: Router,
  url: (req: Request) => string,
  transform?: (body: JsonBody, page: CursorPagination) => JsonBody,
) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const qAt = req.url.indexOf("?");
    const search = qAt >= 0 ? req.url.slice(qAt) : "";
    const page = parseCursorPagination(req);
    const json = res.json.bind(res);
    res.json = ((body: unknown) => {
      if (res.statusCode >= 400) return json(body);
      const raw = (body ?? {}) as JsonBody;
      const shaped = transform ? transform(raw, page) : raw;
      if (typeof shaped === "object" && shaped !== null && "ok" in shaped) {
        return json(shaped);
      }
      return json({ ok: true, data: shaped });
    }) as Response["json"];
    res.setHeader("Cache-Control", "private, no-store");
    const path = url(req);
    req.url = path.includes("?") ? path : path + search;
    target(req, res, next);
  };
}

/** Cursor-page one array field of a controller payload into the shared page. */
function pageField(
  pick: (body: JsonBody) => unknown[],
  extra?: (body: JsonBody) => JsonBody,
) {
  return (body: JsonBody, page: CursorPagination): JsonBody => {
    const rows = pick(body);
    const { limit, cursor } = page;
    const start = cursor ? Number(cursor.anchor) || 0 : 0;
    const end = Math.min(start + limit, rows.length);
    const nextAnchor = end < rows.length ? String(end) : null;
    return {
      ok: true,
      data: {
        ...cursorPage(rows.slice(start, end), nextAnchor),
        ...(extra ? extra(body) : {}),
      },
    };
  };
}

const arrayOf = (value: unknown): unknown[] => (Array.isArray(value) ? value : []);

// ── Journey (GET/POST /api/progress) — member ──────────────────────────────

router.get(
  "/journey",
  requireAuth,
  requireTier("member"),
  delegate(progressRouter, () => "/"),
);

router.post(
  "/journey",
  requireAuth,
  requireTier("member"),
  delegate(progressRouter, () => "/"),
);

// ── Syllabus catalogue for the progress merge — member ─────────────────────

const catalogTopicSchema = z.object({ slug: z.string(), title: z.string() });
const catalogUnitSchema = z.object({
  slug: z.string(),
  title: z.string(),
  topics: z.array(catalogTopicSchema),
});
const catalogSubjectSchema = z.object({
  slug: z.string(),
  name: z.string(),
  units: z.array(catalogUnitSchema),
});
const catalogClassSchema = z.object({
  slug: z.string(),
  name: z.string(),
  subjects: z.array(catalogSubjectSchema),
});
const catalogResponseSchema = z.object({
  ok: z.literal(true),
  data: z.object({ classes: z.array(catalogClassSchema) }),
});

/** DB class dir (`class-11`) → website track slug (`class-11-notes`). */
function trackSlug(slug: string): string {
  return /^class-\d+$/.test(slug) ? `${slug}-notes` : slug;
}

router.get(
  "/catalog",
  requireAuth,
  requireTier("member"),
  async (_req: Request, res: Response) => {
    try {
      const payload = await contentCache.getOrLoad(
        "mobile-progress-catalog:v1",
        CONTENT_CACHE_TTL_MS,
        async () => {
          const [classesRes, subjectsRes, chaptersRes, topicsRes] = await Promise.all([
            supabaseAdmin
              .from("classes")
              .select("id, slug, name")
              .eq("is_active", true)
              .order("order", { ascending: true }),
            supabaseAdmin
              .from("subjects")
              .select("id, class_id, slug, name")
              .eq("is_active", true)
              .order("order", { ascending: true }),
            supabaseAdmin
              .from("chapters")
              .select("id, subject_id, slug, title")
              .eq("is_active", true)
              .order("order", { ascending: true }),
            supabaseAdmin
              .from("topics")
              .select("id, chapter_id, slug, title")
              .eq("is_active", true)
              .order("order", { ascending: true }),
          ]);
          if (classesRes.error) throw classesRes.error;
          if (subjectsRes.error) throw subjectsRes.error;
          if (chaptersRes.error) throw chaptersRes.error;
          if (topicsRes.error) throw topicsRes.error;

          const topicsByChapter = new Map<string, Array<{ slug: string; title: string }>>();
          for (const topic of topicsRes.data ?? []) {
            const list = topicsByChapter.get(topic.chapter_id) ?? [];
            list.push({ slug: topic.slug, title: topic.title });
            topicsByChapter.set(topic.chapter_id, list);
          }
          const unitsBySubject = new Map<string, Array<z.infer<typeof catalogUnitSchema>>>();
          for (const chapter of chaptersRes.data ?? []) {
            const list = unitsBySubject.get(chapter.subject_id) ?? [];
            list.push({
              slug: chapter.slug,
              title: chapter.title,
              topics: topicsByChapter.get(chapter.id) ?? [],
            });
            unitsBySubject.set(chapter.subject_id, list);
          }
          const subjectsByClass = new Map<string, Array<z.infer<typeof catalogSubjectSchema>>>();
          for (const subject of subjectsRes.data ?? []) {
            const list = subjectsByClass.get(subject.class_id) ?? [];
            list.push({
              slug: subject.slug,
              name: subject.name,
              units: unitsBySubject.get(subject.id) ?? [],
            });
            subjectsByClass.set(subject.class_id, list);
          }
          return {
            classes: (classesRes.data ?? []).map((cls) => ({
              slug: trackSlug(cls.slug),
              name: cls.name,
              subjects: subjectsByClass.get(cls.id) ?? [],
            })),
          };
        },
      );
      res.setHeader("Cache-Control", "private, no-store");
      const body = { ok: true as const, data: payload };
      catalogResponseSchema.parse(body);
      res.json(body);
    } catch (err: unknown) {
      console.error(err);
      serverError(res, err);
    }
  },
);

// ── AI quiz history (GET/POST/DELETE /api/ai-quiz-history) — plus ──────────
// The list delegates with limit forced to the controller's own 200 cap (the
// website analytics page reads the same 200-row window); cursor pages then
// slice that window with the shared convention. Anchor = next index into the
// created_at-desc list, stable for a unchanged history.

router.get(
  "/quiz-history",
  requireAuth,
  requireTier("plus"),
  delegate(
    quizHistoryRouter,
    // Force the controller's own 200-row cap (the website analytics window);
    // the shared cursor then slices that window into mobile-sized pages.
    () => "/?limit=200",
    pageField((body) => arrayOf(body.rows), (body) => ({
      migrated: body.migrated !== false,
    })),
  ),
);

router.get(
  "/quiz-history/:id",
  requireAuth,
  requireTier("plus"),
  delegate(quizHistoryRouter, (req) => `/${req.params.id}`),
);

router.post(
  "/quiz-history",
  requireAuth,
  requireTier("plus"),
  delegate(quizHistoryRouter, () => "/"),
);

router.delete(
  "/quiz-history/:id",
  requireAuth,
  requireTier("plus"),
  delegate(quizHistoryRouter, (req) => `/${req.params.id}`),
);

router.delete(
  "/quiz-history",
  requireAuth,
  requireTier("plus"),
  delegate(quizHistoryRouter, () => "/"),
);

// ── Bookmarks (GET/POST/DELETE /api/bookmarks) — member ────────────────────

router.get(
  "/bookmarks",
  requireAuth,
  requireTier("member"),
  delegate(
    bookmarksRouter,
    () => "/",
    pageField((body) => arrayOf(body.data)),
  ),
);

router.post(
  "/bookmarks",
  requireAuth,
  requireTier("member"),
  delegate(bookmarksRouter, () => "/"),
);

router.delete(
  "/bookmarks/:id",
  requireAuth,
  requireTier("member"),
  delegate(bookmarksRouter, (req) => `/${req.params.id}`),
);

// ── Leaderboard + personal XP trend (/api/leaderboard) — plus ──────────────

router.get(
  "/leaderboard",
  requireAuth,
  requireTier("plus"),
  delegate(leaderboardRouter, () => "/"),
);

router.get(
  "/leaderboard/history",
  requireAuth,
  requireTier("plus"),
  delegate(leaderboardRouter, () => "/history"),
);

export default router;