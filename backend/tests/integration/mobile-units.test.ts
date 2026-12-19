import express from "express";
import { afterAll, beforeAll, beforeEach, describe, expect, test, vi } from "vitest";
import type { Server } from "node:http";

/**
 * GET /api/mobile/units?subject=… — units for one subject (Agent 2, session 3
 * CONTINUE step 1). Reuses the website's subjects/chapters/topics tables via
 * the shared content cache and returns compact rows for the native
 * drill-down screen.
 */

interface Row {
  [key: string]: unknown;
}

const state = {
  classes: [] as Row[],
  subjects: [] as Row[],
  chapters: [] as Row[],
  topics: [] as Row[],
  fail: false,
};

vi.mock("../../src/db/supabase", () => {
  function builder(table: string) {
    const filters: Array<(row: Row) => boolean> = [];
    let ascending = true;
    const api = {
      select() {
        return api;
      },
      eq(field: string, value: unknown) {
        filters.push((row) => row[field] === value);
        return api;
      },
      order(_field: string, opts: { ascending?: boolean }) {
        ascending = opts?.ascending ?? true;
        return api;
      },
      limit() {
        return api;
      },
      then(resolve: (v: unknown) => void, reject: (e: unknown) => void) {
        if (state.fail) {
          return reject(new Error("supabase down (simulated)"));
        }
        const source =
          table === "classes"
            ? state.classes
            : table === "subjects"
              ? state.subjects
              : table === "chapters"
                ? state.chapters
                : state.topics;
        const rows = source.filter((row) => filters.every((f) => f(row)));
        const sorted = [...rows].sort((a, b) =>
          ascending ? Number(a.order) - Number(b.order) : Number(b.order) - Number(a.order),
        );
        resolve({ data: sorted.map((row) => ({ ...row })), error: null });
      },
    };
    return api;
  }
  return { supabaseAdmin: { from: builder } };
});

vi.mock("../../src/lib/cache.js", () => ({
  CONTENT_CACHE_TTL_MS: 60_000,
  CONTENT_CDN_CACHE_CONTROL: "public, max-age=60, s-maxage=300",
  contentCache: {
    getOrLoad: async <T>(_key: string, _ttl: number, loader: () => Promise<T>) => loader(),
  },
}));

import unitsRouter from "../../src/api/mobile/units";

const app = express();
app.use("/api/mobile/units", unitsRouter);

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

beforeEach(() => {
  state.fail = false;
  // Class rows mirror the production shape: the class dir slug is what the
  // manifest uses ("class-11"), the website track slug is "class-11-notes".
  state.classes = [
    { id: "cls-11", slug: "class-11", name: "Class 11 Science", is_active: true, order: 1 },
    { id: "cls-12", slug: "class-12", name: "Class 12 Science", is_active: true, order: 2 },
  ];
  state.subjects = [
    { id: "sub-11-phy", class_id: "cls-11", slug: "physics", name: "Physics", is_active: true },
    { id: "sub-11-bio", class_id: "cls-11", slug: "biology", name: "Biology", is_active: true },
  ];
  state.chapters = [
    { id: "chap-gravitation", subject_id: "sub-11-phy", slug: "gravitation", title: "Gravitation", is_active: true, order: 3 },
    { id: "chap-kinematics", subject_id: "sub-11-phy", slug: "kinematics", title: "Kinematics", is_active: true, order: 1 },
    { id: "chap-vectors", subject_id: "sub-11-phy", slug: "vectors", title: "Vectors & Scalars", is_active: true, order: 2 },
    { id: "chap-off", subject_id: "sub-11-phy", slug: "retired", title: "Retired", is_active: false, order: 0 },
  ];
  state.topics = [
    { id: "t1", chapter_id: "chap-kinematics", is_active: true },
    { id: "t2", chapter_id: "chap-kinematics", is_active: true },
    { id: "t3", chapter_id: "chap-gravitation", is_active: true },
    { id: "t4", chapter_id: "chap-vectors", is_active: false },
  ];
});

interface UnitsBody {
  data: {
    subject: { id: string; slug: string; name: string };
    units: Array<{
      id: string;
      slug: string;
      title: string;
      order: number;
      topicCount: number;
      topics: Array<{ slug: string; title: string; order: number }>;
      hours?: number;
      introducedIn?: number;
      syllabusId?: string;
    }>;
  };
}

describe("GET /api/mobile/units", () => {
  test("returns the subject's units in curriculum order with topic counts", async () => {
    const res = await fetch(`${baseUrl}/api/mobile/units?subject=physics`);
    expect(res.status).toBe(200);
    const body = (await res.json()) as UnitsBody;
    expect(body.data.subject).toEqual({ id: "sub-11-phy", slug: "physics", name: "Physics" });
    expect(
      body.data.units.map(({ id, slug, title, order, topicCount }) => ({
        id,
        slug,
        title,
        order,
        topicCount,
      })),
    ).toEqual([
      { id: "chap-kinematics", slug: "kinematics", title: "Kinematics", order: 1, topicCount: 2 },
      { id: "chap-vectors", slug: "vectors", title: "Vectors & Scalars", order: 2, topicCount: 0 },
      { id: "chap-gravitation", slug: "gravitation", title: "Gravitation", order: 3, topicCount: 1 },
    ]);
    // Additive web-syllabus enrichment (fix #1): slug-joined SYLLABUS units
    // carry real topic titles in curriculum order with website-valid slugs
    // (slugifySyllabusTopic port), plus hours/introducedIn from the same
    // source the web chapter pages read.
    const bySlug = new Map(body.data.units.map((u) => [u.slug, u]));
    expect(bySlug.get("kinematics")?.topics[0]).toEqual({
      slug: "instantaneous-velocity-and-acceleration",
      title: "Instantaneous velocity and acceleration",
      order: 1,
    });
    expect(bySlug.get("kinematics")?.topics.map((t) => t.order)).toEqual([1, 2, 3, 4, 5]);
    expect(bySlug.get("kinematics")?.hours).toBe(5);
    expect(bySlug.get("kinematics")?.introducedIn).toBe(2077);
    expect(bySlug.get("vectors")?.topics).toHaveLength(3);
    expect(bySlug.get("vectors")?.hours).toBe(4);
    // Apostrophe collapses to a dash in the ported slug (web static-param parity).
    expect(bySlug.get("gravitation")?.topics[0]).toEqual({
      slug: "newton-s-law-of-gravitation",
      title: "Newton's law of gravitation",
      order: 1,
    });
    expect(bySlug.get("gravitation")?.hours).toBe(10);
    // The canonical website unit id (fix: web-embed 404). The website resolves
    // chapter/topic routes by exact unit id, so the payload must carry the id
    // the backend matched against the web syllabus — not just the DB slug.
    expect(bySlug.get("kinematics")?.syllabusId).toBe("kinematics");
    expect(bySlug.get("vectors")?.syllabusId).toBe("vectors");
    expect(bySlug.get("gravitation")?.syllabusId).toBe("gravitation");
  });

  test("units without a web syllabus match fall back to DB topic titles, slugified", async () => {
    // Chapter slug absent from frontend SYLLABUS (class-11 biology): topics
    // come from the topics table titles (ordered), slugified with the same
    // port — Devanagari kept, apostrophe → dash. Hours keys stay absent.
    state.chapters = [
      { id: "chap-custom", subject_id: "sub-11-bio", slug: "custom-unit", title: "Custom Unit", is_active: true, order: 1 },
    ];
    state.topics = [
      { id: "t1", chapter_id: "chap-custom", title: "Newton's Laws of Motion", is_active: true, order: 2 },
      { id: "t2", chapter_id: "chap-custom", title: "Motion in a Straight Line", is_active: true, order: 1 },
      { id: "t3", chapter_id: "chap-custom", title: "पाठ १: वीर पुर्खा", is_active: true, order: 3 },
      { id: "t4", chapter_id: "chap-custom", title: "Retired Topic", is_active: false, order: 4 },
    ];
    // The mock builder only honours eq/order; select is a pass-through, so
    // rows keep every column — the route reads id/chapter_id/title itself.
    const res = await fetch(`${baseUrl}/api/mobile/units?subject=biology&class=class-11`);
    expect(res.status).toBe(200);
    const body = (await res.json()) as UnitsBody;
    expect(body.data.units).toHaveLength(1);
    const unit = body.data.units[0];
    expect(unit.topicCount).toBe(3);
    expect(unit.topics).toEqual([
      { slug: "motion-in-a-straight-line", title: "Motion in a Straight Line", order: 1 },
      { slug: "newton-s-laws-of-motion", title: "Newton's Laws of Motion", order: 2 },
      { slug: "पाठ-१-वीर-पुर्खा", title: "पाठ १: वीर पुर्खा", order: 3 },
    ]);
    expect(unit).not.toHaveProperty("hours");
    expect(unit).not.toHaveProperty("introducedIn");
    // No syllabus match → no syllabusId key; the app keeps its own slug.
    expect(unit).not.toHaveProperty("syllabusId");
  });

  test("missing subject parameter is a 400, unknown subject a 404", async () => {
    const missing = await fetch(`${baseUrl}/api/mobile/units`);
    expect(missing.status).toBe(400);

    const unknown = await fetch(`${baseUrl}/api/mobile/units?subject=astrology`);
    expect(unknown.status).toBe(404);
  });

  test("inactive chapters are excluded from the unit list", async () => {
    const res = await fetch(`${baseUrl}/api/mobile/units?subject=physics`);
    const body = (await res.json()) as UnitsBody;
    expect(body.data.units.some((u) => u.slug === "retired")).toBe(false);
  });

  test("a database failure is a 500", async () => {
    state.fail = true;
    const res = await fetch(`${baseUrl}/api/mobile/units?subject=physics`);
    expect(res.status).toBe(500);
  });

  // ── Wave 1 batch B: optional class scope for shared subject slugs ──────
  // mathematics / english / nepali exist in BOTH class tracks; without the
  // class param the drill-down cannot tell class-11 from class-12.

  test("class scope resolves a shared subject slug within the requested class", async () => {
    state.subjects = [
      { id: "sub-11-math", class_id: "cls-11", slug: "mathematics", name: "Mathematics", is_active: true },
      { id: "sub-12-math", class_id: "cls-12", slug: "mathematics", name: "Mathematics", is_active: true },
    ];
    state.chapters = [
      { id: "chap-11-sets", subject_id: "sub-11-math", slug: "sets", title: "Sets and Numbers", is_active: true, order: 1 },
      { id: "chap-12-cont", subject_id: "sub-12-math", slug: "continuity", title: "Continuity", is_active: true, order: 1 },
    ];

    const c11 = await fetch(`${baseUrl}/api/mobile/units?subject=mathematics&class=class-11`);
    expect(c11.status).toBe(200);
    const body11 = (await c11.json()) as UnitsBody;
    expect(body11.data.subject.id).toBe("sub-11-math");
    expect(body11.data.units.map((u) => u.slug)).toEqual(["sets"]);

    const c12 = await fetch(`${baseUrl}/api/mobile/units?subject=mathematics&class=class-12`);
    expect(c12.status).toBe(200);
    const body12 = (await c12.json()) as UnitsBody;
    expect(body12.data.subject.id).toBe("sub-12-math");
    expect(body12.data.units.map((u) => u.slug)).toEqual(["continuity"]);
  });

  test("class scope accepts the website track slug (class-11-notes)", async () => {
    state.subjects = [
      { id: "sub-11-math", class_id: "cls-11", slug: "mathematics", name: "Mathematics", is_active: true },
      { id: "sub-12-math", class_id: "cls-12", slug: "mathematics", name: "Mathematics", is_active: true },
    ];
    state.chapters = [
      { id: "chap-11-sets", subject_id: "sub-11-math", slug: "sets", title: "Sets and Numbers", is_active: true, order: 1 },
    ];
    const res = await fetch(`${baseUrl}/api/mobile/units?subject=mathematics&class=class-11-notes`);
    expect(res.status).toBe(200);
    const body = (await res.json()) as UnitsBody;
    expect(body.data.subject.id).toBe("sub-11-math");
  });

  test("unknown class is a 404 with its own message", async () => {
    const res = await fetch(`${baseUrl}/api/mobile/units?subject=mathematics&class=class-99`);
    expect(res.status).toBe(404);
    const body = (await res.json()) as { error?: string };
    expect(body.error).toBe("Class not found");
  });

  test("class scope returns 404 when the subject is not offered in that class", async () => {
    state.subjects = [
      { id: "sub-12-math", class_id: "cls-12", slug: "mathematics", name: "Mathematics", is_active: true },
    ];
    const res = await fetch(`${baseUrl}/api/mobile/units?subject=mathematics&class=class-11`);
    expect(res.status).toBe(404);
    const body = (await res.json()) as { error?: string };
    expect(body.error).toBe("Subject not found");
  });

  test("omitting the class param keeps the legacy slug-only behaviour", async () => {
    // Both class rows exist for the slug; the legacy path still returns the
    // first active match instead of failing, so existing callers keep working.
    state.subjects = [
      { id: "sub-11-math", class_id: "cls-11", slug: "mathematics", name: "Mathematics", is_active: true },
      { id: "sub-12-math", class_id: "cls-12", slug: "mathematics", name: "Mathematics", is_active: true },
    ];
    const res = await fetch(`${baseUrl}/api/mobile/units?subject=mathematics`);
    expect(res.status).toBe(200);
    const body = (await res.json()) as UnitsBody;
    expect(body.data.subject.id).toBe("sub-11-math");
  });

  test("resolves legacy DB chapter slugs to canonical syllabusId, topics, and hours", async () => {
    state.subjects = [
      { id: "sub-11-phy", class_id: "cls-11", slug: "physics", name: "Physics", is_active: true },
      { id: "sub-11-chem", class_id: "cls-11", slug: "chemistry", name: "Chemistry", is_active: true },
      { id: "sub-12-chem", class_id: "cls-12", slug: "chemistry", name: "Chemistry", is_active: true },
      { id: "sub-12-bio", class_id: "cls-12", slug: "biology", name: "Biology", is_active: true },
    ];
    state.chapters = [
      { id: "c-pom", subject_id: "sub-11-phy", slug: "properties-of-matter", title: "Properties of Matter", is_active: true, order: 8 },
      { id: "c-atom", subject_id: "sub-11-chem", slug: "structure-of-atom", title: "Structure of Atom", is_active: true, order: 2 },
      { id: "c-echem", subject_id: "sub-12-chem", slug: "electrochemistry", title: "Electrochemistry", is_active: true, order: 3 },
      { id: "c-bio", subject_id: "sub-12-bio", slug: "biotechnology", title: "Biotechnology", is_active: true, order: 6 },
    ];

    const phy = (await (await fetch(`${baseUrl}/api/mobile/units?subject=physics&class=class-11`)).json()) as UnitsBody;
    expect(phy.data.units[0]?.syllabusId).toBe("elasticity");
    expect(phy.data.units[0]?.hours).toBe(5);
    expect(phy.data.units[0]?.topics.length).toBeGreaterThan(0);

    const chem11 = (await (await fetch(`${baseUrl}/api/mobile/units?subject=chemistry&class=class-11`)).json()) as UnitsBody;
    expect(chem11.data.units[0]?.syllabusId).toBe("atomic-structure");

    const chem12 = (await (await fetch(`${baseUrl}/api/mobile/units?subject=chemistry&class=class-12`)).json()) as UnitsBody;
    expect(chem12.data.units[0]?.syllabusId).toBe("electro-chemistry");

    const bio12 = (await (await fetch(`${baseUrl}/api/mobile/units?subject=biology&class=class-12`)).json()) as UnitsBody;
    expect(bio12.data.units[0]?.syllabusId).toBe("biotechnology-principles");
  });
});
