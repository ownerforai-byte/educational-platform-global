import express from "express";
import { afterAll, beforeAll, describe, expect, test, vi } from "vitest";
import type { Server } from "node:http";

/**
 * GET /api/mobile/notes/concept?class=&subject=&unit=&topic= — one topic's
 * classified concept file, resolved by the manifest entry's embedded
 * `topicSlug` exactly like the web `useTopicConcept` (never by filename),
 * plus the Quick 3 entrance traps from the authored fact banks.
 *
 * Unlike the fixture-backed catalog tests this suite reads the REAL
 * generated manifest + fact-bank sources (same approach as
 * mobile-units.test.ts reading the web SYLLABUS literal): the contract
 * under test is precisely that resolution against the shipped corpus works
 * — e.g. `newton-s-law-of-gravitation` must land on the numbered file
 * `01-newton-s-law-of-gravitation.json`, which a filename guess cannot find.
 */

vi.mock("../../src/lib/cache.js", () => {
  const store = new Map<string, Promise<unknown>>();
  return {
    CONTENT_CACHE_TTL_MS: 60_000,
    CONTENT_CDN_CACHE_CONTROL: "public, max-age=60, s-maxage=300",
    contentCache: {
      getOrLoad: <T>(key: string, _ttl: number, loader: () => Promise<T>): Promise<T> => {
        const cached = store.get(key);
        if (cached) return cached as Promise<T>;
        const pending = loader();
        store.set(key, pending);
        return pending;
      },
    },
  };
});

import notesRouter from "../../src/api/mobile/notes";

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
  await new Promise<void>((resolve) => server?.close(resolve));
});

interface ConceptBody {
  ok: boolean;
  data: {
    path: string;
    title: string;
    topicSlug: string;
    unitSlug: string;
    summary: string;
    notes: string[];
    keyPoints: string[];
    importantConcepts: string[];
    importantNotes: string[];
    importantStatements: string[];
    specialNotes: string[];
    universalFacts: string[];
    confusion: string[];
    examShortTricks: string[];
    practiceQuestions: string[];
    exercises: Array<{ question: string; steps: string[]; answer: string }>;
    bounds: string[];
    examNotes: string[];
    related: string[];
    quick3: Array<{ trap: string; truth: string; examRef: string }>;
    mcs: Array<{ question: string; options: string[]; answer: string; explanation: string }>;
  };
}

async function getConcept(query: string): Promise<{ status: number; body: ConceptBody }> {
  const res = await fetch(`${baseUrl}/api/mobile/notes/concept?${query}`);
  return { status: res.status, body: (await res.json()) as ConceptBody };
}

const GRAVITATION =
  "class=class-11&subject=physics&unit=gravitation&topic=newton-s-law-of-gravitation";

describe("GET /api/mobile/notes/concept", () => {
  test("resolves by topicSlug to the numbered concept file, with companion fields", async () => {
    const { status, body } = await getConcept(GRAVITATION);
    expect(status).toBe(200);
    expect(body.ok).toBe(true);
    const concept = body.data;
    // The filename-guess path (`.../newton-s-law-of-gravitation.json`, no NN-
    // prefix) does not exist; only the manifest topicSlug finds this file.
    expect(concept.path).toBe(
      "notes/concepts/class-11/physics/gravitation/01-newton-s-law-of-gravitation.json",
    );
    expect(concept.topicSlug).toBe("newton-s-law-of-gravitation");
    expect(concept.title).toBe("Newton's Law of Gravitation");
    expect(concept.unitSlug).toBe("gravitation");
    expect(concept.notes.length).toBeGreaterThan(0);
    expect(concept.examNotes.length).toBeGreaterThan(0);
    // This file carries no bounds/related lines: honest empty lists, not 500s.
    expect(concept.bounds).toEqual([]);
    expect(concept.related).toEqual([]);
    expect(concept.exercises.length).toBeGreaterThan(0);
    expect(concept.exercises[0].question.length).toBeGreaterThan(0);
  });

  test("mcs carries the concept file's authored MCQs (answer verbatim, explanation when present)", async () => {
    const { status, body } = await getConcept(GRAVITATION);
    expect(status).toBe(200);
    // `01-newton-s-law-of-gravitation.json` authors 5 MCQs with letter answers.
    expect(body.data.mcs).toHaveLength(5);
    expect(body.data.mcs[0].question).toBe(
      "The gravitational force between two masses depends on:",
    );
    expect(body.data.mcs[0].options).toHaveLength(4);
    expect(body.data.mcs[0].answer).toBe("C");
    expect(body.data.mcs[0].options[2]).toBe("product of masses and square of distance");
    // These five carry no explanation: honest "", never invented copy.
    expect(body.data.mcs.every((mcq) => mcq.explanation === "")).toBe(true);

    // A sibling unit whose authored MCQs DO carry explanations.
    const capacitor = await getConcept(
      "class=class-11&subject=physics&unit=capacitor&topic=capacitance-and-capacitor",
    );
    expect(capacitor.status).toBe(200);
    expect(capacitor.body.data.mcs.length).toBeGreaterThan(0);
    expect(capacitor.body.data.mcs[0].explanation).toContain("Capacitance");
  });

  test("distinct topicSlugs landing on sibling files stay distinct", async () => {
    // `newton-law-gravitation` is a DIFFERENT authored concept file in the
    // same unit; slug resolution must not collapse the two.
    const { status, body } = await getConcept(
      "class=class-11&subject=physics&unit=gravitation&topic=newton-law-gravitation",
    );
    expect(status).toBe(200);
    expect(body.data.path).toBe(
      "notes/concepts/class-11/physics/gravitation/01-newton-law-gravitation.json",
    );
    expect(body.data.topicSlug).toBe("newton-law-gravitation");
  });

  test("quick3 carries the first three fact-bank entrance traps for the unit", async () => {
    const { status, body } = await getConcept(GRAVITATION);
    expect(status).toBe(200);
    expect(body.data.quick3).toHaveLength(3);
    expect(body.data.quick3[0].trap).toBe(
      "A satellite is weightless because there is no gravity at its height.",
    );
    expect(body.data.quick3[0].truth).toContain("free fall");
    expect(body.data.quick3[0].examRef).toContain("satellites");
  });

  test("accepts the website track slug and case-insensitive coordinates", async () => {
    const track = await getConcept(
      "class=class-11-notes&subject=physics&unit=gravitation&topic=newton-s-law-of-gravitation",
    );
    expect(track.status).toBe(200);

    const upper = await getConcept(
      "class=CLASS-11&subject=PHYSICS&unit=Gravitation&topic=Newton-s-Law-Of-Gravitation",
    );
    expect(upper.status).toBe(200);
    expect(upper.body.data.topicSlug).toBe("newton-s-law-of-gravitation");
  });

  test("unknown topic (or right topic in the wrong unit) is a 404, not another topic's file", async () => {
    const unknown = await getConcept(
      "class=class-11&subject=physics&unit=gravitation&topic=no-such-topic",
    );
    expect(unknown.status).toBe(404);

    const wrongUnit = await getConcept(
      "class=class-11&subject=physics&unit=kinematics&topic=newton-s-law-of-gravitation",
    );
    expect(wrongUnit.status).toBe(404);
  });

  test("missing coordinates are a 400", async () => {
    const res = await fetch(
      `${baseUrl}/api/mobile/notes/concept?class=class-11&subject=physics&unit=gravitation`,
    );
    expect(res.status).toBe(400);
    const noParams = await fetch(`${baseUrl}/api/mobile/notes/concept`);
    expect(noParams.status).toBe(400);
  });
});

interface ResourcesBody {
  ok: boolean;
  data: {
    classSlug: string;
    subjectSlug: string;
    unitSlug: string;
    items: Array<{
      id: string;
      title: string;
      url: string;
      kind: string;
      description: string;
      source: string;
      scope: "chapter" | "subject";
    }>;
  };
}

async function getResources(query: string): Promise<{ status: number; body: ResourcesBody }> {
  const res = await fetch(`${baseUrl}/api/mobile/notes/resources?${query}`);
  return { status: res.status, body: (await res.json()) as ResourcesBody };
}

describe("GET /api/mobile/notes/resources", () => {
  test("returns the documents filed under the exact chapter across sources", async () => {
    const { status, body } = await getResources(
      "class=class-11&subject=physics&unit=gravitation",
    );
    expect(status).toBe(200);
    expect(body.ok).toBe(true);
    expect(body.data.classSlug).toBe("class-11-notes");
    expect(body.data.subjectSlug).toBe("physics");
    expect(body.data.unitSlug).toBe("gravitation");
    const chapter = body.data.items.filter((item) => item.scope === "chapter");
    const ids = chapter.map((item) => item.id);
    // Platform Physics-XI solutions doc (DOC_LOCATIONS spread source).
    expect(ids).toContain("physics-xi-u7-gravitation-solutions");
    // WebNotee chapter exercise PDF (WEBNOTEE_LOCATIONS).
    expect(ids).toContain("webnotee-phy-gravitation");
    // NepalEnotes chapter PDF.
    expect(ids).toContain("nepalenotes:11:physics:class-11-physics-gravitation-notes.html");
    // NoteSwift chapter solution PDF (generated catalog).
    expect(ids.some((id) => id.startsWith("noteswift-11-physics-gravitation:pdf:"))).toBe(true);
    for (const item of chapter) {
      expect(item.title.length).toBeGreaterThan(0);
      expect(item.url.length).toBeGreaterThan(0);
      expect(item.kind.length).toBeGreaterThan(0);
    }
    const platform = chapter.find((item) => item.id === "physics-xi-u7-gravitation-solutions");
    expect(platform?.source).toBe("platform");
    expect(platform?.url).toContain("gravitation");
    // Subject-wide stream references ride along (the website's "Subject
    // reference" stream block), scoped so the app can group them apart.
    const refs = body.data.items.filter((item) => item.scope === "subject");
    expect(refs.some((item) => item.id === "old-is-gold-physics-11")).toBe(true);
    for (const item of refs) {
      expect(item.title.length).toBeGreaterThan(0);
      expect(item.url.length).toBeGreaterThan(0);
    }
  });

  test("class-12 chapters resolve from the class-12 sources (no class-11-only webnotee)", async () => {
    const { status, body } = await getResources(
      "class=class-12-notes&subject=physics&unit=modern-physics",
    );
    expect(status).toBe(200);
    expect(body.data.classSlug).toBe("class-12-notes");
    expect(body.data.items.length).toBeGreaterThan(0);
    expect(body.data.items.every((item) => item.source !== "webnotee")).toBe(true);
    expect(body.data.items.some((item) => item.source === "nepalenotes")).toBe(true);
  });

  test("a unit with nothing filed is an honest list of subject-wide references only", async () => {
    const { status, body } = await getResources(
      "class=class-11&subject=physics&unit=no-such-unit",
    );
    expect(status).toBe(200);
    // No chapter-scoped documents exist for this unit...
    expect(body.data.items.filter((item) => item.scope === "chapter")).toEqual([]);
    // ...but the subject-wide stream references (Old is Gold bank, study
    // hubs) still list, exactly like the website's "Subject reference"
    // stream block beside every chapter.
    const refs = body.data.items.filter((item) => item.scope === "subject");
    expect(refs.length).toBeGreaterThan(0);
    expect(refs.some((item) => item.id === "old-is-gold-physics-11")).toBe(true);
    for (const item of body.data.items) {
      expect(item.title.length).toBeGreaterThan(0);
      expect(item.url.length).toBeGreaterThan(0);
      expect(item.kind.length).toBeGreaterThan(0);
    }
  });

  test("missing coordinates are a 400", async () => {
    const res = await fetch(`${baseUrl}/api/mobile/notes/resources?class=class-11&subject=physics`);
    expect(res.status).toBe(400);
    const noParams = await fetch(`${baseUrl}/api/mobile/notes/resources`);
    expect(noParams.status).toBe(400);
  });
});

describe("GET /api/mobile/notes chapter filter", () => {
  test("matches chapter case-insensitively", async () => {
    // The r-export manifest chapter is "Short stories"; a client sending the
    // lower-case syllabus form must still find it.
    const res = await fetch(
      `${baseUrl}/api/mobile/notes?subject=english&chapter=${encodeURIComponent("short stories")}`,
    );
    expect(res.status).toBe(200);
    const body = (await res.json()) as {
      data: { items: Array<{ chapter: string }>; nextCursor: string | null };
    };
    expect(body.data.items.length).toBeGreaterThan(0);
    expect(body.data.items.every((item) => item.chapter.toLowerCase() === "short stories")).toBe(
      true,
    );
  });
});
