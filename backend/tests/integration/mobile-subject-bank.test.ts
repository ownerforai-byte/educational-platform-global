import express from "express";
import { afterAll, beforeAll, describe, expect, test, vi } from "vitest";
import type { Server } from "node:http";
import path from "path";

const FIXTURE_DIR = path.join(__dirname, "..", "fixtures", "mobile", "subject-bank");

vi.mock("../../src/utils/paths", () => ({
  resolveDataPath: (...subpaths: string[]) => {
    if (subpaths[0] === "content") {
      return path.join(FIXTURE_DIR, "content", ...subpaths.slice(1));
    }
    if (subpaths[0] === "r-export") {
      return path.join(FIXTURE_DIR, "r-export", ...subpaths.slice(1));
    }
    return path.join(FIXTURE_DIR, "content", ...subpaths);
  },
}));

vi.mock("../../src/lib/cache.js", () => ({
  CONTENT_CACHE_TTL_MS: 60_000,
  contentCache: {
    getOrLoad: async <T>(_key: string, _ttl: number, loader: () => Promise<T>) => loader(),
  },
}));

vi.mock("../../src/middleware/auth", () => ({
  requireAuth: (_req: unknown, _res: unknown, next: () => void) => next(),
  requireTier: () => (_req: unknown, _res: unknown, next: () => void) => next(),
}));

import subjectBankRouter from "../../src/api/mobile/subject-bank";

const app = express();
app.use("/api/mobile/subject-bank", subjectBankRouter);

let server: Server;
let baseUrl: string;

beforeAll(async () => {
  await new Promise<void>((resolve) => {
    server = app.listen(0, "127.0.0.1", () => resolve());
  });
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("no port");
  baseUrl = `http://127.0.0.1:${address.port}`;
});

afterAll(async () => {
  await new Promise<void>((resolve) => server.close(() => resolve()));
});

interface BankResponse {
  ok: boolean;
  data: {
    theory: Array<{ title: string; notes: string[]; detail?: string }>;
    pyqs: Array<{
      year: number;
      title: string;
      examSource: string;
      units: string[];
      questions: Array<{ question: string; marks?: string; solution?: string }>;
    }>;
    drills: Array<{
      id: string;
      question: string;
      solution?: string;
      concept?: string;
      unit: string;
      marks?: string;
      kind: "concept" | "practical";
    }>;
  };
}

async function getBank(query: string): Promise<BankResponse> {
  const response = await fetch(`${baseUrl}/api/mobile/subject-bank${query}`);
  expect(response.status).toBe(200);
  expect(response.headers.get("cache-control")).toBe("private, no-store");
  return (await response.json()) as BankResponse;
}

describe("GET /api/mobile/subject-bank", () => {
  test("returns website-equivalent theory, marked PYQs, drills and practicals", async () => {
    const body = await getBank("?classSlug=class-11-notes&subjectSlug=physics");

    expect(body.ok).toBe(true);
    expect(body.data.theory).toEqual([
      {
        title: "Motion",
        notes: ["Displacement is a vector.", "Distance is a scalar."],
        detail: "Read the velocity-time graph carefully.",
      },
      { title: "Force", notes: ["Force changes momentum."] },
    ]);

    expect(body.data.pyqs.map((paper) => paper.year)).toEqual([2024, 2023, 2022]);
    const newest = body.data.pyqs[0];
    expect(newest).toMatchObject({
      title: "NEB Class 11 Physics — 2024",
      examSource: "NEB",
      units: ["kinematics", "optics"],
    });
    expect(newest.questions).toEqual([
      { unit: "kinematics", question: "Define displacement.", marks: "2", solution: "Change in position." },
      { unit: "kinematics", question: "State the first equation of motion.", marks: "1", solution: "v = u + at." },
      { unit: "optics", question: "Define magnification.", marks: "2", solution: "Image height divided by object height." },
    ]);
    expect(body.data.pyqs[1].questions[0]).toMatchObject({
      question: "State Newton's second law.",
      solution: "F = ma.",
    });
    expect(body.data.pyqs[2].questions[0]).toMatchObject({
      question: "Manifest fallback question.",
      marks: "1",
      solution: "Fallback answer.",
    });

    expect(body.data.drills).toEqual([
      {
        id: "displacement-drill",
        question: "Can displacement be zero after motion?",
        solution: "Yes, for a round trip.",
        concept: "Displacement versus distance",
        unit: "kinematics",
        marks: "1",
        kind: "concept",
      },
      {
        id: "drills/class-11/physics/kinematics/01-concepts.json#1",
        question: "What changes velocity?",
        solution: "A net force.",
        unit: "mechanics",
        kind: "practical",
      },
      {
        id: "drills/class-11/physics/optics/practicals/01-applications.json#0",
        question: "Why does a lens magnify?",
        solution: "It refracts light.",
        unit: "optics",
        kind: "practical",
      },
      {
        id: "practice/practicals/class-11/physics/measurement/01-lab.json#0",
        question: "How is uncertainty reduced?",
        solution: "Repeat and average measurements.",
        unit: "measurement",
        kind: "practical",
      },
    ]);
  });

  test("limits years without slicing away questions inside a year", async () => {
    const body = await getBank("?classSlug=class-11&subjectSlug=physics&maxYears=1");

    expect(body.data.pyqs).toHaveLength(1);
    expect(body.data.pyqs[0].year).toBe(2024);
    expect(body.data.pyqs[0].questions).toHaveLength(3);
    expect(body.data.drills).toHaveLength(4);
  });

  test("uses r-export theory only when authored theory is absent", async () => {
    const physics = await getBank("?classSlug=class-11&subjectSlug=physics");
    expect(physics.data.theory.some((block) => block.title === "Exported motion notes")).toBe(false);

    const biology = await getBank("?classSlug=class-11&subjectSlug=biology");
    expect(biology.data.theory).toEqual([
      { title: "Cell structure", notes: ["Cells are the basic unit of life.", "Membranes control exchange."] },
    ]);
    expect(biology.data.pyqs).toEqual([]);
    expect(biology.data.drills).toEqual([]);
  });

  test.each([9, 10])("returns an empty archive for unpublished grade %i papers", async grade => {
    const body = await getBank(`?classSlug=class-${grade}-notes&subjectSlug=science`);
    expect(body.data.pyqs).toEqual([]);
  });

  test("rejects missing, malformed and unbounded queries", async () => {
    for (const query of [
      "",
      "?classSlug=class-11",
      "?classSlug=class-13&subjectSlug=physics",
      "?classSlug=class-11&subjectSlug=Physics",
      "?classSlug=class-11&subjectSlug=physics&maxYears=0",
      "?classSlug=class-11&subjectSlug=physics&maxYears=51",
      "?classSlug=class-11&subjectSlug=physics&maxYears=nope",
    ]) {
      const response = await fetch(`${baseUrl}/api/mobile/subject-bank${query}`);
      expect(response.status).toBe(400);
      expect((await response.json()) as { ok: boolean }).toMatchObject({ ok: false });
    }
  });
});
