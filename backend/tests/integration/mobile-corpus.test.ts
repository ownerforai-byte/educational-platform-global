import express from "express";
import { afterAll, beforeAll, beforeEach, describe, expect, test, vi } from "vitest";
import type { Server } from "node:http";

const TIER_RANK: Record<string, number> = { guest: 0, member: 1, plus: 2, pro: 3, owner: 4 };
let currentTier = "owner";

vi.mock("../../src/middleware/auth", () => ({
  requireAuth: (req: any, res: any, next: any) => {
    if (!req.headers.authorization) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    req.user = { id: "u1", role: currentTier };
    next();
  },
  requireTier: (min: string) => (req: any, res: any, next: any) => {
    if ((TIER_RANK[currentTier] ?? 0) < (TIER_RANK[min] ?? 0)) {
      return res.status(403).json({ error: "Forbidden" });
    }
    next();
  },
}));

import corpusRouter from "../../src/api/mobile/corpus";

const app = express();
app.use("/api/mobile/corpus", corpusRouter);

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
});

async function get(catalog: string, tier = "owner") {
  currentTier = tier;
  const response = await fetch(`${baseUrl}/api/mobile/corpus/${encodeURIComponent(catalog)}`, {
    headers: { Authorization: "Bearer test-token" },
  });
  return { response, body: await response.json() };
}

describe("GET /api/mobile/corpus/:catalog", () => {
  test("requires authentication before catalog lookup", async () => {
    const response = await fetch(`${baseUrl}/api/mobile/corpus/knowledge-bank`);
    expect(response.status).toBe(401);
  });

  test("serves Plus catalogs to Plus members and caches them privately", async () => {
    const { response, body } = await get("practical-syllabus", "plus");
    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toBe("private, no-store");
    expect(body.ok).toBe(true);
    expect(body.data).toBeDefined();
  });

  test("enforces catalog-specific Plus and Pro gates", async () => {
    expect((await get("knowledge-bank", "member")).response.status).toBe(403);
    expect((await get("knowledge-bank", "plus")).response.status).toBe(403);
    expect((await get("knowledge-bank", "pro")).response.status).toBe(200);
    expect((await get("docs-catalog", "plus")).response.status).toBe(403);
    expect((await get("docs-catalog", "pro")).response.status).toBe(200);
    expect((await get("practical-syllabus", "member")).response.status).toBe(403);
    expect((await get("practical-syllabus", "plus")).response.status).toBe(200);
  });

  test("rejects unknown catalogs and unregistered legend paths", async () => {
    for (const catalog of ["not-a-catalog", "legend-not-registered", "legend-units/legend-class-11-notes-physics-mechanics"]) {
      const { response, body } = await get(catalog);
      expect(response.status).toBe(404);
      expect(body).toMatchObject({ ok: false, error: { code: "NOT_FOUND" } });
    }
  });

  test("serves a legend unit only through its manifest catalog key", async () => {
    const catalog = "legend-class-11-notes-physics-mechanics";
    const { response, body } = await get(catalog, "plus");
    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toBe("private, no-store");
    expect(body.ok).toBe(true);
    expect(body.data).toMatchObject({
      classSlug: "class-11-notes",
      subjectSlug: "physics",
      unitId: "mechanics",
    });
    expect(Array.isArray(body.data.topics)).toBe(true);
  });
});
