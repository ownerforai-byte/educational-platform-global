import { beforeEach, describe, expect, test } from "vitest";
import express from "express";
import type { AddressInfo } from "node:net";
import { readFileSync } from "node:fs";
import path from "node:path";
import communityModelSetsRouter, {
  clearModelSetsCache,
  normalizeClassLevel,
  normalizeSubjectSlug,
} from "../../src/api/social/community-model-sets.controller.js";

async function getJson(urlPath: string): Promise<{ status: number; body: Record<string, unknown> }> {
  const app = express();
  app.use("/api/community/model-sets", communityModelSetsRouter);
  const server = app.listen(0, "127.0.0.1");
  try {
    await new Promise<void>((resolve) => server.once("listening", resolve));
    const { port } = server.address() as AddressInfo;
    const res = await fetch(`http://127.0.0.1:${port}${urlPath}`);
    const body = (await res.json()) as Record<string, unknown>;
    return { status: res.status, body };
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
}

describe("GET /api/community/model-sets", () => {
  beforeEach(() => {
    clearModelSetsCache();
  });

  test("normalizes subject slugs and class levels", () => {
    expect(normalizeSubjectSlug("class-11-physics")).toBe("physics");
    expect(normalizeSubjectSlug("math")).toBe("mathematics");
    expect(normalizeSubjectSlug("English")).toBe("english");
    expect(normalizeClassLevel("class-11-notes")).toBe("class-11");
    expect(normalizeClassLevel("12")).toBe("class-12");
    expect(normalizeClassLevel(undefined)).toBe("neb-plus2");
  });

  test("returns CEE model sets from local disk files without network calls", async () => {
    const res = await getJson("/api/community/model-sets?kind=cee&limit=10");
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty("items");
    expect(res.body).toHaveProperty("total");
    expect(res.body).toHaveProperty("subjects");
    const items = res.body.items as Array<Record<string, unknown>>;
    expect(Array.isArray(items)).toBe(true);
    expect(Number(res.body.total)).toBeGreaterThan(0);
    for (const item of items) {
      expect(item.kind).toBe("cee");
      expect(String(item.question).length).toBeGreaterThan(0);
      expect(String(item.answer).length).toBeGreaterThan(0);
    }
  });

  test("filters NEB sets by subject", async () => {
    const res = await getJson("/api/community/model-sets?kind=neb&subject=physics&limit=10");
    expect(res.status).toBe(200);
    expect(Number(res.body.total)).toBeGreaterThan(0);
    const items = res.body.items as Array<Record<string, unknown>>;
    for (const item of items) {
      expect(item.kind).toBe("neb");
      expect(item.subject).toBe("physics");
    }
  });

  test("returns empty list for an unknown subject", async () => {
    const res = await getJson("/api/community/model-sets?subject=astrology");
    expect(res.status).toBe(200);
    expect(res.body.items).toEqual([]);
    expect(res.body.total).toBe(0);
  });

  test("is mounted before the generic community router", () => {
    const routes = readFileSync(
      path.resolve(__dirname, "../../src/api/social/social.routes.ts"),
      "utf8",
    );
    const setsIdx = routes.indexOf('router.use("/community/model-sets"');
    const genericIdx = routes.indexOf('router.use("/community", communityRouter)');
    expect(setsIdx).toBeGreaterThan(-1);
    expect(genericIdx).toBeGreaterThan(-1);
    expect(setsIdx).toBeLessThan(genericIdx);
  });
});
