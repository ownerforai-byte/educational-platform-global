import express from "express";
import { afterAll, beforeAll, describe, expect, test, vi } from "vitest";
import type { Server } from "node:http";
import path from "path";

/**
 * GET /api/mobile/mindmaps (+ /file) — thin catalog of PRE-BUILT mind-map trees
 * for the native /mindmap canvas (Wave 3 cluster E). Reads the same generated
 * content manifest the website's mindmap system consumes; plus-tier gated like
 * /mindmap (minLevel "plus"). No tree builder runs — only entries with an inline
 * `data.root` are surfaced. Fixture manifest keeps the contract content-free.
 */

const FIXTURE_DIR = path.join(__dirname, "..", "fixtures", "mobile", "mindmaps");

vi.mock("../../src/utils/paths", () => ({
  resolveDataPath: (...subpaths: string[]) => {
    const segs = subpaths[0] === "content" ? subpaths.slice(1) : subpaths;
    return path.join(FIXTURE_DIR, "content", ...segs);
  },
}));

vi.mock("../../src/lib/cache.js", () => ({
  CONTENT_CACHE_TTL_MS: 60_000,
  CONTENT_CDN_CACHE_CONTROL: "public, max-age=60, s-maxage=300",
  contentCache: {
    getOrLoad: async <T>(_key: string, _ttl: number, loader: () => Promise<T>) => loader(),
  },
}));

vi.mock("../../src/middleware/auth", () => ({
  requireAuth: (_a: unknown, _b: unknown, c: unknown) => c(),
  requireTier: () => (_a: unknown, _b: unknown, c: unknown) => c(),
}));

import mindmapsRouter from "../../src/api/mobile/mindmaps";

const app = express();
app.use("/api/mobile/mindmaps", mindmapsRouter);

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

interface MindmapItem {
  id: string;
  class: string;
  subject: string;
  unit: string | null;
  title: string;
  topicSlug: string | null;
  source: string;
  nodeCount: number;
}
interface Page {
  ok: boolean;
  data: { items: MindmapItem[]; nextCursor: string | null };
}

async function getPage(query: string): Promise<Page> {
  const res = await fetch(`${baseUrl}/api/mobile/mindmaps${query}`);
  expect(res.status).toBe(200);
  return (await res.json()) as Page;
}

describe("GET /api/mobile/mindmaps", () => {
  test("returns only pre-built mindmap trees with derived coordinates", async () => {
    const body = await getPage("");
    expect(body.ok).toBe(true);
    // 4 valid trees; the no-root entry and the notes/ entry are excluded.
    expect(body.data.items).toHaveLength(4);
    const unitMap = body.data.items.find((i) => i.id.endsWith("_unit-heat-and-temperature.json"));
    expect(unitMap).toMatchObject({
      class: "class-11",
      subject: "physics",
      unit: "heat-and-temperature",
      title: "Heat and Temperature",
      topicSlug: null,
      source: "generated",
      nodeCount: 4,
    });
  });

  test("topic maps carry their topicSlug and a counted tree", async () => {
    const body = await getPage("");
    const topic = body.data.items.find((i) => i.topicSlug === "temperature-and-heat");
    expect(topic).toMatchObject({ subject: "physics", unit: "heat-and-temperature", nodeCount: 2 });
  });

  test("filters by class, subject and unit", async () => {
    expect((await getPage("?class=class-12")).data.items).toHaveLength(1);
    expect((await getPage("?subject=physics")).data.items).toHaveLength(3);
    expect((await getPage("?subject=physics&unit=kinematics")).data.items).toHaveLength(1);
    expect((await getPage("?subject=chemistry")).data.items[0]).toMatchObject({ source: "imported" });
  });

  test("paginates with the shared cursor convention", async () => {
    const page1 = await getPage("?limit=2");
    expect(page1.data.items).toHaveLength(2);
    expect(page1.data.nextCursor).not.toBeNull();
    const page2 = await getPage(`?limit=2&cursor=${encodeURIComponent(page1.data.nextCursor as string)}`);
    expect(page2.data.items).toHaveLength(2);
    expect(page2.data.nextCursor).toBeNull();
    const ids = [...page1.data.items, ...page2.data.items].map((i) => i.id);
    expect(new Set(ids).size).toBe(4);
  });
});

describe("GET /api/mobile/mindmaps/file", () => {
  test("returns one map's full pre-built tree", async () => {
    const res = await fetch(
      `${baseUrl}/api/mobile/mindmaps/file?path=${encodeURIComponent(
        "visuals/mindmaps/class-11/physics/heat-and-temperature/_unit-heat-and-temperature.json",
      )}`,
    );
    expect(res.status).toBe(200);
    const body = (await res.json()) as {
      ok: boolean;
      data: { path: string; title: string; source: string; root: { id: string; label: string; children?: unknown[] } };
    };
    expect(body.ok).toBe(true);
    expect(body.data.title).toBe("Heat and Temperature");
    expect(body.data.root.label).toBe("Heat and Temperature");
    expect(body.data.root.children).toHaveLength(2);
  });

  test("rejects paths outside the mindmap section or with traversal", async () => {
    for (const bad of [
      "practice/questions/class-11/physics/heat-and-temperature/01-neb-2023.json",
      "visuals/mindmaps/../../secrets.json",
      "visuals/mindmaps/class-11/physics/../../evil.json",
      "not-a-path",
    ]) {
      const res = await fetch(`${baseUrl}/api/mobile/mindmaps/file?path=${encodeURIComponent(bad)}`);
      expect(res.status).toBe(400);
    }
  });

  test("404s a validated path whose file has no pre-built tree", async () => {
    const res = await fetch(
      `${baseUrl}/api/mobile/mindmaps/file?path=${encodeURIComponent(
        "visuals/mindmaps/class-11/biology/no-root/_unit-no-root.json",
      )}`,
    );
    expect(res.status).toBe(404);
  });
});