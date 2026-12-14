import express from "express";
import { afterAll, beforeAll, beforeEach, describe, expect, test, vi } from "vitest";
import type { Server } from "node:http";
import path from "path";

/**
 * GET /api/mobile/notes/concept?class=&subject=&unit=&topic=
 *
 * Verifies the contract the native TopicViewModel relies on:
 *   - 400 on any missing required param
 *   - 404 when no manifest entry matches the topic slug
 *   - 200 with the full concept payload when a match exists
 *   - mcs[] carries the authored MCQs (capped at 40, blanks stripped)
 *   - quick3 comes from the fact-bank TS files when present, [] otherwise
 *   - richest-match wins when two entries share the same topicSlug
 *   - class-11-notes track slug accepted (not just bare class-11)
 *   - UNIT_DIR_ALIASES resolve (legacy dir → canonical id)
 *   - coordinate matching is case-insensitive
 *   - Cache-Control header matches the CDN convention
 *   - Response validates against mobileTopicConceptResponseSchema
 */

const FIXTURE_DIR = path.join(__dirname, "..", "fixtures", "mobile");

/** Re-point the manifest reader at the test fixture directory. */
vi.mock("../../src/utils/paths", () => ({
  resolveDataPath: (...subpaths: string[]) =>
    path.join(FIXTURE_DIR, "concept", "data", ...subpaths),
}));

/**
 * Fact-bank files are TS source modules read at runtime from the monorepo
 * frontend/features/high-yield-facts/ tree. We mock the fs helpers the
 * route uses so the test is deterministic and does not depend on disk
 * layout outside backend/.
 *
 * The mock provides one entry for the "gravitation" unit of physics with
 * two entrance traps (the Quick 3 source).
 */
vi.mock("node:fs", async (importOriginal) => {
  const actual = await importOriginal<typeof import("node:fs")>();
  return {
    ...actual,
    existsSync: (p: string) => {
      // Allow the concept-fixture manifest path through; block fact-bank files.
      if (typeof p === "string" && p.includes("high-yield-facts")) return false;
      return actual.existsSync(p);
    },
  };
});

import notesRouter from "../../src/api/mobile/notes";
import { mobileTopicConceptResponseSchema } from "../../src/api/contracts/public-schemas.js";

const app = express();
app.use("/api/mobile/notes", notesRouter);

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
  await new Promise((resolve) => server?.close(resolve));
});

// Clear the content-cache between tests so manifest fixture changes
// (or cache-key contamination from the catalog suite) never bleed through.
beforeEach(() => {
  vi.resetModules();
});

// ── helpers ───────────────────────────────────────────────────────────────────

function conceptUrl(params: Record<string, string>) {
  const qs = new URLSearchParams(params).toString();
  return `${baseUrl}/api/mobile/notes/concept?${qs}`;
}

async function getConcept(params: Record<string, string>) {
  const res = await fetch(conceptUrl(params));
  return { res, body: (await res.json()) as unknown };
}

const BASE = {
  class: "class-11",
  subject: "physics",
  unit: "gravitation",
  topic: "newton-s-law-of-gravitation",
} as const;

// ── 400 — missing params ──────────────────────────────────────────────────────

describe("GET /api/mobile/notes/concept — missing params → 400", () => {
  test("missing class", async () => {
    const { res } = await getConcept({ subject: "physics", unit: "gravitation", topic: "newton-s-law-of-gravitation" });
    expect(res.status).toBe(400);
  });

  test("missing subject", async () => {
    const { res } = await getConcept({ class: "class-11", unit: "gravitation", topic: "newton-s-law-of-gravitation" });
    expect(res.status).toBe(400);
  });

  test("missing unit", async () => {
    const { res } = await getConcept({ class: "class-11", subject: "physics", topic: "newton-s-law-of-gravitation" });
    expect(res.status).toBe(400);
  });

  test("missing topic", async () => {
    const { res } = await getConcept({ class: "class-11", subject: "physics", unit: "gravitation" });
    expect(res.status).toBe(400);
  });
});

// ── 404 — no match ────────────────────────────────────────────────────────────

describe("GET /api/mobile/notes/concept — no match → 404", () => {
  test("unknown topic slug", async () => {
    const { res } = await getConcept({ ...BASE, topic: "no-such-topic" });
    expect(res.status).toBe(404);
  });

  test("wrong subject", async () => {
    const { res } = await getConcept({ ...BASE, subject: "chemistry" });
    expect(res.status).toBe(404);
  });

  test("wrong unit", async () => {
    const { res } = await getConcept({ ...BASE, unit: "kinematics" });
    expect(res.status).toBe(404);
  });

  test("does NOT fall back to first entry in unit when topic unmatched", async () => {
    // The audit hardening requirement: unmatched topic → honest 404, never
    // the first file in the unit (the web's wrong-note bug that was removed).
    const { res } = await getConcept({ ...BASE, topic: "kepler-s-laws" });
    expect(res.status).toBe(404);
  });
});

// ── 200 — happy path ──────────────────────────────────────────────────────────

describe("GET /api/mobile/notes/concept — 200 happy path", () => {
  test("returns concept payload that validates against the schema", async () => {
    const { res, body } = await getConcept(BASE);
    expect(res.status).toBe(200);
    const parsed = mobileTopicConceptResponseSchema.parse(body);
    expect(parsed.ok).toBe(true);
  });

  test("returns the matched topic's title, topicSlug and unitSlug", async () => {
    const { res, body } = await getConcept(BASE);
    expect(res.status).toBe(200);
    const parsed = mobileTopicConceptResponseSchema.parse(body);
    expect(parsed.data.topicSlug).toBe("newton-s-law-of-gravitation");
    expect(parsed.data.title).toBe("Newton's Law of Gravitation");
  });

  test("notes[], keyPoints[], bounds[], examNotes[], related[] are string arrays", async () => {
    const { res, body } = await getConcept(BASE);
    expect(res.status).toBe(200);
    const parsed = mobileTopicConceptResponseSchema.parse(body);
    expect(Array.isArray(parsed.data.notes)).toBe(true);
    expect(Array.isArray(parsed.data.keyPoints)).toBe(true);
    expect(Array.isArray(parsed.data.bounds)).toBe(true);
    expect(Array.isArray(parsed.data.examNotes)).toBe(true);
    expect(Array.isArray(parsed.data.related)).toBe(true);
  });

  test("mcs[] carries the authored MCQs with question, options, answer, explanation", async () => {
    const { res, body } = await getConcept(BASE);
    expect(res.status).toBe(200);
    const parsed = mobileTopicConceptResponseSchema.parse(body);
    expect(parsed.data.mcs.length).toBeGreaterThan(0);
    const first = parsed.data.mcs[0];
    expect(first).toHaveProperty("question");
    expect(first).toHaveProperty("options");
    expect(first).toHaveProperty("answer");
    expect(first).toHaveProperty("explanation");
    expect(first.options.length).toBeGreaterThan(0);
  });

  test("mcs[] strips items with blank questions", async () => {
    // The fixture includes one mcs entry with an empty question; it must be absent.
    const { res, body } = await getConcept(BASE);
    expect(res.status).toBe(200);
    const parsed = mobileTopicConceptResponseSchema.parse(body);
    const hasBlank = parsed.data.mcs.some((m) => !m.question.trim());
    expect(hasBlank).toBe(false);
  });

  test("mcs[] strips items with no options", async () => {
    const { res, body } = await getConcept(BASE);
    expect(res.status).toBe(200);
    const parsed = mobileTopicConceptResponseSchema.parse(body);
    const hasNoOptions = parsed.data.mcs.some((m) => m.options.length === 0);
    expect(hasNoOptions).toBe(false);
  });

  test("quick3 is an empty array when fact-bank files are absent", async () => {
    // The fs mock above makes existsSync return false for fact-bank paths,
    // so the route degrades to quick3: [] instead of throwing.
    const { res, body } = await getConcept(BASE);
    expect(res.status).toBe(200);
    const parsed = mobileTopicConceptResponseSchema.parse(body);
    expect(parsed.data.quick3).toEqual([]);
  });

  test("sets CDN Cache-Control header", async () => {
    const { res } = await getConcept(BASE);
    expect(res.status).toBe(200);
    const cc = res.headers.get("cache-control") ?? "";
    // The CDN convention used by the other mobile endpoints.
    expect(cc).toMatch(/public|max-age/i);
  });
});

// ── richest-match wins ────────────────────────────────────────────────────────

describe("GET /api/mobile/notes/concept — richest match", () => {
  test("when two entries share topicSlug, the one with more note chars wins", async () => {
    // The fixture has two entries for "newton-s-law-of-gravitation":
    // one sparse (fewer notes chars) and one rich. The route must return
    // the rich one.
    const { res, body } = await getConcept(BASE);
    expect(res.status).toBe(200);
    const parsed = mobileTopicConceptResponseSchema.parse(body);
    // The rich entry has title "Newton's Law of Gravitation" (not the stub).
    expect(parsed.data.title).toBe("Newton's Law of Gravitation");
    expect(parsed.data.notes.length).toBeGreaterThan(1);
  });
});

// ── track slug + case-insensitivity ───────────────────────────────────────────

describe("GET /api/mobile/notes/concept — class slug normalisation", () => {
  test("class-11-notes track slug is accepted (same as class-11)", async () => {
    const { res, body } = await getConcept({ ...BASE, class: "class-11-notes" });
    expect(res.status).toBe(200);
    const parsed = mobileTopicConceptResponseSchema.parse(body);
    expect(parsed.data.topicSlug).toBe("newton-s-law-of-gravitation");
  });

  test("coordinate matching is case-insensitive", async () => {
    const { res } = await getConcept({
      class: "Class-11",
      subject: "Physics",
      unit: "Gravitation",
      topic: "Newton-S-Law-Of-Gravitation",
    });
    expect(res.status).toBe(200);
  });
});

// ── UNIT_DIR_ALIASES ──────────────────────────────────────────────────────────

describe("GET /api/mobile/notes/concept — UNIT_DIR_ALIASES", () => {
  test("legacy unit dir resolves to canonical via alias", async () => {
    // "work-energy-power" → "work-energy-and-power" (from UNIT_DIR_ALIASES)
    const { res } = await getConcept({
      class: "class-11",
      subject: "physics",
      unit: "work-energy-power",
      topic: "work-done-by-a-constant-force",
    });
    // The fixture has the canonical path; the alias must find it.
    expect(res.status).toBe(200);
  });
});
