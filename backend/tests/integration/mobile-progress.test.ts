import express from "express";
import { afterAll, beforeAll, beforeEach, describe, expect, test, vi } from "vitest";
import type { Server } from "node:http";

/**
 * GET/POST/DELETE /api/mobile/progress/* — the Wave 3 Cluster A mobile family
 * for the eleven native progress screens. Every user-data route DELEGATES to
 * the existing website controller (progress / bookmarks / quiz-history /
 * leaderboard) behind the shared `{ ok, data }` envelope + cursor pagination;
 * these tests pin the delegation contract, the section tier gates
 * (frontend/lib/core/navigation.ts minLevel) and the one new catalogue read.
 *
 * Self-contained: local express app, mocked auth/supabase/cache/user-service,
 * inline fixtures — no curriculum content, no real DB.
 */

// ── Mocks (before the router import) ───────────────────────────────────────

const TIER_RANK: Record<string, number> = { guest: 0, member: 1, plus: 2, pro: 3, owner: 4 };
let currentTier = "owner";

vi.mock("../../src/middleware/auth", () => ({
  requireAuth: (req: any, res: any, next: any) => {
    if (!req.headers.authorization) {
      return res.status(401).json({ ok: false, error: "Unauthorized" });
    }
    req.user = { id: "u1" };
    next();
  },
  requireTier: (min: string) => (req: any, res: any, next: any) => {
    if ((TIER_RANK[currentTier] ?? 0) < (TIER_RANK[min] ?? 0)) {
      return res.status(403).json({ ok: false, error: "Forbidden" });
    }
    next();
  },
}));

interface TableFixture {
  data: any[] | null;
  error: { message?: string; code?: string } | null;
}
const tables: Record<string, TableFixture> = {};
const calls: Array<{ table: string; method: string; args: unknown[] }> = [];

function chainFor(table: string) {
  const chain: Record<string, unknown> = {};
  const record = (method: string) => (...args: unknown[]) => {
    calls.push({ table, method, args });
    return chain;
  };
  for (const m of ["select", "eq", "neq", "in", "gte", "order", "limit", "upsert", "insert", "update", "delete"]) {
    chain[m] = record(m);
  }
  chain.single = () => {
    calls.push({ table, method: "single", args: [] });
    const fx = tables[table] ?? { data: [], error: null };
    const row = Array.isArray(fx.data) ? (fx.data[0] ?? null) : fx.data;
    return Promise.resolve({
      data: row,
      error: fx.error ?? (row === null ? { code: "PGRST116", message: "not found" } : null),
    });
  };
  chain.maybeSingle = chain.single;
  chain.then = (onFulfilled?: (v: unknown) => unknown, onRejected?: (e: unknown) => unknown) => {
    const fx = tables[table] ?? { data: [], error: null };
    return Promise.resolve({ data: fx.data ?? [], error: fx.error }).then(onFulfilled, onRejected);
  };
  return chain;
}

vi.mock("../../src/db/supabase", () => ({
  supabaseAdmin: { from: (table: string) => chainFor(table) },
  createAuthClient: () => ({ from: (table: string) => chainFor(table) }),
}));

vi.mock("../../src/lib/cache.js", () => ({
  CONTENT_CACHE_TTL_MS: 60_000,
  CONTENT_CDN_CACHE_CONTROL: "public, max-age=60, s-maxage=300",
  contentCache: {
    getOrLoad: async <T>(_key: string, _ttl: number, loader: () => Promise<T>) => loader(),
  },
}));

let journeyResult: { rows: any[]; error: unknown } = { rows: [], error: null };
const recordUserJourney = vi.fn(async (_uid: string, input: any) => ({
  row: { id: "row-new", ...input, status: input.status ?? "started", viewCount: 1 },
  error: null,
}));
const recordLegacyTopicProgress = vi.fn(async (uid: string, topicId: string, completed: boolean) => ({
  row: { user_id: uid, topic_id: topicId, completed },
  error: null,
}));

vi.mock("../../src/services/user.service.js", () => ({
  PROGRESS_TABLE_UNAVAILABLE: "PROGRESS_TABLE_UNAVAILABLE",
  getUserJourney: async () => journeyResult,
  recordUserJourney: (uid: string, input: any) => recordUserJourney(uid, input),
  recordLegacyTopicProgress: (uid: string, topicId: string, completed: boolean) =>
    recordLegacyTopicProgress(uid, topicId, completed),
}));

import progressMobileRouter from "../../src/api/mobile/progress";

const app = express();
const queryReads: Array<Record<string, string>> = [];
app.set("query parser", (query: string) => {
  const parsed = Object.fromEntries(new URLSearchParams(query));
  queryReads.push(parsed);
  return parsed;
});
app.use(express.json());
app.use("/api/mobile/progress", progressMobileRouter);

let server: Server;
let baseUrl: string;

beforeAll(async () => {
  await new Promise<void>((resolve) => {
    server = app.listen(0, "127.0.0.1", resolve);
  });
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("no port");
  baseUrl = `http://127.0.0.1:${address.port}`;
});

afterAll(async () => {
  await new Promise<void>((resolve) => server?.close(resolve));
});

beforeEach(() => {
  currentTier = "owner";
  journeyResult = { rows: [], error: null };
  recordUserJourney.mockClear();
  recordLegacyTopicProgress.mockClear();
  calls.length = 0;
  queryReads.length = 0;
  for (const key of Object.keys(tables)) delete tables[key];
});

const AUTH = { Authorization: "Bearer test-token", "Content-Type": "application/json" };

async function get(path: string, tier = "owner"): Promise<{ status: number; body: any }> {
  currentTier = tier;
  const res = await fetch(`${baseUrl}/api/mobile/progress${path}`, { headers: AUTH });
  return { status: res.status, body: await res.json() };
}

async function send(method: string, path: string, body?: unknown, tier = "owner") {
  currentTier = tier;
  const res = await fetch(`${baseUrl}/api/mobile/progress${path}`, {
    method,
    headers: AUTH,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  return { status: res.status, body: await res.json() };
}

const quizRow = (id: string, overrides: Record<string, unknown> = {}) => ({
  id,
  title: `Quiz ${id}`,
  class_slug: "class-11-notes",
  subject_slug: "physics",
  topic: "Kinematics",
  difficulty: "easy",
  format: "mcq",
  answered: 5,
  correct: 4,
  score_pct: null,
  created_at: `2026-11-0${(Number(id.slice(-1)) % 9) + 1}T10:00:00.000Z`,
  ...overrides,
});

// ── Journey ────────────────────────────────────────────────────────────────

describe("GET/POST /api/mobile/progress/journey", () => {
  test("GET passes the sendSuccess envelope through unchanged", async () => {
    journeyResult = {
      rows: [{ id: "r1", classSlug: "class-11-notes", subjectSlug: "physics", unitSlug: "kinematics", topicSlug: "speed", status: "completed" }],
      error: null,
    };
    const { status, body } = await get("/journey");
    expect(status).toBe(200);
    expect(body.ok).toBe(true);
    expect(body.data).toHaveLength(1);
    expect(body.data[0].status).toBe("completed");
  });

  test("GET requires auth (401) and the member section gate (403)", async () => {
    const res = await fetch(`${baseUrl}/api/mobile/progress/journey`);
    expect(res.status).toBe(401);
    const gated = await get("/journey", "guest");
    expect(gated.status).toBe(403);
  });

  test("POST delegates the journey payload to recordUserJourney and envelopes the row", async () => {
    const input = { classSlug: "class-11-notes", subjectSlug: "physics", unitSlug: "kinematics", topicSlug: "speed", status: "completed" };
    const { status, body } = await send("POST", "/journey", input);
    expect(status).toBe(200);
    expect(recordUserJourney).toHaveBeenCalledWith("u1", input);
    expect(body.ok).toBe(true);
    expect(body.data.topicSlug).toBe("speed");
  });

  test("POST accepts started and not_completed from the website journey form", async () => {
    const started = await send("POST", "/journey", {
      classSlug: "class-11-notes",
      subjectSlug: "physics",
      unitSlug: "kinematics",
      topicSlug: "speed",
      status: "started",
    });
    expect(started.status).toBe(200);
    expect(recordUserJourney).toHaveBeenLastCalledWith(
      "u1",
      expect.objectContaining({ status: "started" }),
    );

    const reset = await send("POST", "/journey", {
      classSlug: "class-11-notes",
      subjectSlug: "physics",
      unitSlug: "kinematics",
      topicSlug: "speed",
      status: "not_completed",
    });
    expect(reset.status).toBe(200);
    expect(recordUserJourney).toHaveBeenLastCalledWith(
      "u1",
      expect.objectContaining({ status: "not_completed" }),
    );
  });

  test("POST preserves both legacy topic-id spellings and envelopes the row", async () => {
    const topicId = "123e4567-e89b-42d3-a456-426614174000";
    const camel = await send("POST", "/journey", { topicId, completed: true });
    expect(camel.status).toBe(200);
    expect(camel.body.data).toMatchObject({ topic_id: topicId, completed: true });
    expect(recordLegacyTopicProgress).toHaveBeenLastCalledWith("u1", topicId, true);

    const snake = await send("POST", "/journey", { topic_id: topicId, completed: false });
    expect(snake.status).toBe(200);
    expect(snake.body.data.completed).toBe(false);
    expect(recordLegacyTopicProgress).toHaveBeenLastCalledWith("u1", topicId, false);
  });

  test("POST invalid payload keeps the controller's 400 shape", async () => {
    const { status, body } = await send("POST", "/journey", { nope: true });
    expect(status).toBe(400);
    expect(body.error).toBe("Invalid payload");
    expect(body.ok).toBeUndefined();
  });
});

// ── Catalogue ──────────────────────────────────────────────────────────────

describe("GET /api/mobile/progress/catalog", () => {
  test("serves the class→subject→unit→topic tree with website track slugs", async () => {
    tables.classes = { data: [{ id: "c1", slug: "class-11", name: "Class 11 Notes" }], error: null };
    tables.subjects = { data: [{ id: "s1", class_id: "c1", slug: "physics", name: "Physics" }], error: null };
    tables.chapters = { data: [{ id: "ch1", subject_id: "s1", slug: "kinematics", title: "Kinematics" }], error: null };
    tables.topics = {
      data: [
        { id: "t1", chapter_id: "ch1", slug: "speed", title: "Speed and Velocity" },
        { id: "t2", chapter_id: "ch1", slug: "acceleration", title: "Acceleration" },
      ],
      error: null,
    };
    const { status, body } = await get("/catalog");
    expect(status).toBe(200);
    expect(body.ok).toBe(true);
    const cls = body.data.classes[0];
    expect(cls.slug).toBe("class-11-notes"); // track slug, so journey rows key on
    expect(cls.subjects[0].units[0]).toMatchObject({ slug: "kinematics", title: "Kinematics" });
    expect(cls.subjects[0].units[0].topics.map((t: any) => t.slug)).toEqual(["speed", "acceleration"]);
  });

  test("member-gated and auth-gated", async () => {
    expect((await get("/catalog", "guest")).status).toBe(403);
  });
});

// ── Quiz history ───────────────────────────────────────────────────────────

describe("GET /api/mobile/progress/quiz-history", () => {
  test("cursor-pages the controller's 200-row window with the shared convention", async () => {
    tables.quiz_history = { data: [1, 2, 3, 4, 5].map((n) => quizRow(`q${n}`)), error: null };
    const page1 = await get("/quiz-history?limit=2");
    expect(page1.status).toBe(200);
    expect(page1.body.ok).toBe(true);
    expect(page1.body.data.items).toHaveLength(2);
    expect(page1.body.data.migrated).toBe(true);
    expect(page1.body.data.nextCursor).not.toBeNull();
    // controller shaping preserved: scorePct computed from counts when null
    expect(page1.body.data.items[0].scorePct).toBe(80);
    expect(page1.body.data.items[0].createdat).toBeDefined();
    // the delegate forced the controller's own 200 cap
    expect(calls.some((c) => c.table === "quiz_history" && c.method === "limit" && c.args[0] === 200)).toBe(true);

    const page2 = await get(`/quiz-history?limit=2&cursor=${encodeURIComponent(page1.body.data.nextCursor)}`);
    expect(page2.body.data.items).toHaveLength(2);
    const page3 = await get(`/quiz-history?limit=2&cursor=${encodeURIComponent(page2.body.data.nextCursor)}`);
    expect(page3.body.data.items).toHaveLength(1);
    expect(page3.body.data.nextCursor).toBeNull();
    const ids = [...page1.body.data.items, ...page2.body.data.items, ...page3.body.data.items].map((r: any) => r.id);
    expect(new Set(ids).size).toBe(5);
  });

  test("preserves the cursor and client filters while forcing the controller's 200-row window", async () => {
    tables.quiz_history = { data: [1, 2, 3, 4, 5].map((n) => quizRow(`q${n}`)), error: null };
    const cursor = Buffer.from(JSON.stringify({ anchor: "2" }), "utf8").toString("base64url");
    const { status, body } = await get(
      `/quiz-history?limit=2&cursor=${encodeURIComponent(cursor)}&classSlug=class-11-notes`,
    );
    expect(status).toBe(200);
    expect(body.data.items.map((row: any) => row.id)).toEqual(["q3", "q4"]);
    expect(queryReads).toContainEqual({
      limit: "200",
      cursor,
      classSlug: "class-11-notes",
    });
  });

  test("missing table degrades to an empty unmigrated page, not an error", async () => {
    tables.quiz_history = { data: null, error: { message: "Could not find the table 'public.quiz_history'" } };
    const { status, body } = await get("/quiz-history");
    expect(status).toBe(200);
    expect(body.data.items).toEqual([]);
    expect(body.data.migrated).toBe(false);
  });

  test("plus section gate: member accounts get 403", async () => {
    expect((await get("/quiz-history", "member")).status).toBe(403);
    expect((await get("/quiz-history", "plus")).status).toBe(200);
  });

  test("real errors keep the controller's 500 shape (never ok:true)", async () => {
    tables.quiz_history = { data: null, error: { message: "boom" } };
    const { status, body } = await get("/quiz-history");
    expect(status).toBe(500);
    expect(body.error).toBe("Failed to load quiz history");
    expect(body.ok).toBeUndefined();
  });
});

describe("GET/POST/DELETE /api/mobile/progress/quiz-history/:id", () => {
  test("detail envelopes the full quiz payload", async () => {
    tables.quiz_history = {
      data: [{ ...quizRow("q1"), questions: [{ prompt: "Q?", options: ["a", "b"], correctIndex: 0 }] }],
      error: null,
    };
    const { status, body } = await get("/quiz-history/q1");
    expect(status).toBe(200);
    expect(body.ok).toBe(true);
    expect(body.data.id).toBe("q1");
    expect(body.data.questions).toHaveLength(1);
    expect(body.data.migrated).toBe(true);
  });

  test("unknown id keeps the 404 shape", async () => {
    tables.quiz_history = { data: [], error: null };
    const { status, body } = await get("/quiz-history/missing");
    expect(status).toBe(404);
    expect(body.error).toBe("Quiz not found");
  });

  test("POST save delegates and envelopes the result", async () => {
    tables.quiz_history = { data: [], error: null };
    const payload = {
      title: "Practice",
      questions: [{ prompt: "Q?", options: ["a", "b"], correctIndex: 0, difficulty: "easy", subject: "physics", topic: "Kinematics", explanation: "because" }],
      answered: 2,
      correct: 2,
    };
    const { status, body } = await send("POST", "/quiz-history", payload);
    expect(status).toBe(200);
    expect(body.ok).toBe(true);
    expect(body.data).toMatchObject({ saved: true, migrated: true, verified: false });
    expect(calls.some((c) => c.table === "quiz_history" && c.method === "insert")).toBe(true);
  });

  test("DELETE one and DELETE all envelope the controller results", async () => {
    tables.quiz_history = { data: [{ id: "q1" }], error: null };
    const one = await send("DELETE", "/quiz-history/q1");
    expect(one.body).toMatchObject({ ok: true, data: { deleted: true, migrated: true } });
    const all = await send("DELETE", "/quiz-history");
    expect(all.body).toMatchObject({ ok: true, data: { cleared: true, migrated: true } });
  });
});

// ── Bookmarks ──────────────────────────────────────────────────────────────

describe("GET/POST/DELETE /api/mobile/progress/bookmarks", () => {
  const bookmark = (id: string) => ({
    id,
    resource_id: `res-${id}`,
    folder: "physics",
    notes: null,
    created_at: "2026-11-01T10:00:00.000Z",
    resources: { title: `Resource ${id}`, type: "note", topic_id: "t1" },
  });

  test("GET cursor-pages the sendSuccess data array and forwards the folder filter", async () => {
    tables.bookmarks = { data: [bookmark("b1"), bookmark("b2"), bookmark("b3")], error: null };
    const page1 = await get("/bookmarks?folder=physics&limit=2");
    expect(page1.status).toBe(200);
    expect(page1.body.ok).toBe(true);
    expect(page1.body.data.items).toHaveLength(2);
    expect(page1.body.data.items[0].resources.title).toBe("Resource b1");
    expect(page1.body.data.nextCursor).not.toBeNull();
    expect(calls.some((c) => c.table === "bookmarks" && c.method === "eq" && c.args[0] === "folder" && c.args[1] === "physics")).toBe(true);
    const page2 = await get(`/bookmarks?limit=2&cursor=${encodeURIComponent(page1.body.data.nextCursor)}`);
    expect(page2.body.data.items).toHaveLength(1);
    expect(page2.body.data.nextCursor).toBeNull();
  });

  test("POST creates (201 row enveloped) and treats duplicates as ok:true", async () => {
    tables.bookmarks = { data: [bookmark("b9")], error: null };
    const created = await send("POST", "/bookmarks", { resource_id: "res-b9" });
    expect(created.status).toBe(201);
    expect(created.body.ok).toBe(true);
    expect(created.body.data.id).toBe("b9");

    tables.bookmarks = { data: [], error: null }; // ignoreDuplicates conflict
    const dup = await send("POST", "/bookmarks", { resource_id: "res-b9" });
    expect(dup.status).toBe(200);
    expect(dup.body).toMatchObject({ ok: true });
  });

  test("DELETE envelopes success and keeps 404 for foreign ids", async () => {
    tables.bookmarks = { data: [{ id: "b1" }], error: null };
    const ok = await send("DELETE", "/bookmarks/b1");
    expect(ok.body).toMatchObject({ ok: true, data: { success: true } });
    tables.bookmarks = { data: [], error: null };
    const missing = await send("DELETE", "/bookmarks/other");
    expect(missing.status).toBe(404);
  });

  test("member section gate", async () => {
    expect((await get("/bookmarks", "guest")).status).toBe(403);
  });
});

// ── Leaderboard + XP trend ─────────────────────────────────────────────────

describe("GET /api/mobile/progress/leaderboard", () => {
  const verified = (userId: string, correct: number, attemptId: string, createdAt = "2026-11-01T10:00:00.000Z") => ({
    user_id: userId,
    answered: 5,
    correct,
    score_pct: Math.round((correct / 5) * 100),
    format: "mcq",
    verification_status: "verified",
    attempt_id: attemptId,
    question_count: 5,
    created_at: createdAt,
  });

  test("envelopes the server ranking, you-block, cohort and rule unchanged", async () => {
    tables.quiz_history = { data: [verified("u1", 5, "a1"), verified("u2", 3, "a2")], error: null };
    tables.profiles = {
      data: [
        { id: "u1", full_name: "Aarav Sharma" },
        { id: "u2", full_name: "Sita Devi" },
      ],
      error: null,
    };
    const { status, body } = await get("/leaderboard");
    expect(status).toBe(200);
    expect(body.ok).toBe(true);
    const data = body.data;
    expect(data.entries[0]).toMatchObject({ rank: 1, name: "Aarav S.", xp: 75, isYou: true });
    expect(data.entries[1]).toMatchObject({ rank: 2, name: "Sita D.", xp: 49, isYou: false });
    expect(data.you).toMatchObject({ rank: 1, xp: 75, gapToNext: 0, nextName: null });
    expect(data.totals).toEqual({ students: 2, sets: 2 });
    expect(data.cohort).toMatchObject({ students: 2, medianXp: 62, medianAccuracy: 80, yourXpPercentile: 50 });
    expect(data.rule.correctChoice).toBe(10);
    expect(data.migrated).toBe(true);
  });

  test("range=week applies the rolling cutoff on the same aggregation", async () => {
    tables.quiz_history = { data: [verified("u1", 5, "a1")], error: null };
    tables.profiles = { data: [{ id: "u1", full_name: "Aarav Sharma" }], error: null };
    const { body } = await get("/leaderboard?range=week");
    expect(body.data.range).toBe("week");
    expect(calls.some((c) => c.table === "quiz_history" && c.method === "gte" && c.args[0] === "created_at")).toBe(true);
  });

  test("plus section gate and unmigrated degradation", async () => {
    expect((await get("/leaderboard", "member")).status).toBe(403);
    tables.quiz_history = { data: null, error: { message: "relation \"quiz_history\" does not exist" } };
    const { status, body } = await get("/leaderboard");
    expect(status).toBe(200);
    expect(body.data.migrated).toBe(false);
    expect(body.data.entries).toEqual([]);
  });

  test("GET /leaderboard/history envelopes the personal XP trend points", async () => {
    tables.quiz_history = {
      data: [
        verified("u1", 5, "a1", "2026-11-01T10:00:00.000Z"),
        verified("u1", 3, "a2", "2026-11-01T12:00:00.000Z"),
        verified("u1", 5, "a3", "2026-11-02T09:00:00.000Z"),
      ],
      error: null,
    };
    const { status, body } = await get("/leaderboard/history");
    expect(status).toBe(200);
    expect(body.ok).toBe(true);
    expect(body.data.migrated).toBe(true);
    expect(body.data.points).toEqual([
      { date: "2026-11-01", xp: 124, sets: 2, answered: 10 },
      { date: "2026-11-02", xp: 75, sets: 1, answered: 5 },
    ]);
  });
});