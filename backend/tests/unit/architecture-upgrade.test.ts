import { describe, expect, it, vi, beforeEach } from "vitest";
import express from "express";
import { z } from "zod";
import { apiVersion } from "../../src/middleware/api-version";
import { validate } from "../../src/middleware/validate";
import {
  configureRateLimitStore,
  MemoryStore,
  RedisStore,
  UpstashStore,
} from "../../src/middleware/rateLimitStore";
import { publish, subscribe, resetSubscribersForTests } from "../../src/domains/events";
import { enqueue, registerJobHandler } from "../../src/jobs/queues";
import {
  chunkCorpusEntry,
  EMBEDDING_DIMENSIONS,
  embeddingModel,
  embeddingQueryModel,
  embedTexts,
  embedTextsWithUsage,
  isVectorRagEnabled,
  MAX_FREE_TOKENS_CAP,
} from "../../src/ai/vector-retrieval";
import { AIService } from "../../src/ai/service";
import { cached, invalidate } from "../../src/lib/distributed-cache";

async function call(app: express.Express, path: string, init?: RequestInit) {
  const server = app.listen(0);
  try {
    const { port } = server.address() as { port: number };
    const res = await fetch(`http://127.0.0.1:${port}${path}`, init);
    return { status: res.status, headers: res.headers, body: await res.json().catch(() => null) };
  } finally {
    server.close();
  }
}

describe("architecture upgrade — gateway", () => {
  it("maps /api/v1/* onto /api/* and canonicalises originalUrl", async () => {
    const app = express();
    app.use(apiVersion);
    app.get("/api/ping", (req, res) => res.json({ url: req.originalUrl }));
    const r = await call(app, "/api/v1/ping?x=1");
    expect(r.status).toBe(200);
    expect(r.body).toEqual({ url: "/api/ping?x=1" });
    expect(r.headers.get("x-api-version")).toBe("v1");
  });

  it("leaves /api/v2 and /api/v10 untouched", async () => {
    const app = express();
    app.use(apiVersion);
    app.get(/.*/, (req, res) => res.json({ url: req.originalUrl }));
    expect((await call(app, "/api/v2/x")).body).toEqual({ url: "/api/v2/x" });
    expect((await call(app, "/api/v10/x")).body).toEqual({ url: "/api/v10/x" });
  });

  it("validate() rejects bad bodies with the error envelope and passes parsed data", async () => {
    const app = express();
    app.use(express.json());
    app.post("/t", validate({ body: z.object({ n: z.coerce.number().int() }) }), (req, res) =>
      res.json({ n: req.body.n }),
    );
    const bad = await call(app, "/t", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ n: "abc" }),
    });
    expect(bad.status).toBe(400);
    expect(bad.body).toMatchObject({ ok: false, code: "VALIDATION_ERROR" });
    const good = await call(app, "/t", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ n: "7" }),
    });
    expect(good.body).toEqual({ n: 7 });
  });

  it("rate-limit store precedence: REDIS_URL → Upstash REST → memory", () => {
    expect(configureRateLimitStore({ NODE_ENV: "production", REDIS_URL: "rediss://h:6379" })).toBeInstanceOf(RedisStore);
    expect(
      configureRateLimitStore({ UPSTASH_REDIS_REST_URL: "https://u", UPSTASH_REDIS_REST_TOKEN: "t" }),
    ).toBeInstanceOf(UpstashStore);
    expect(configureRateLimitStore({})).toBeInstanceOf(MemoryStore);
  });
});

describe("architecture upgrade — events, jobs, cache", () => {
  beforeEach(() => resetSubscribersForTests());

  it("publishes to subscribers and isolates subscriber failures", async () => {
    const seen: string[] = [];
    subscribe("curriculum.topic_completed", (e) => {
      seen.push(e.topicId);
    });
    subscribe("curriculum.topic_completed", () => {
      throw new Error("boom");
    });
    await expect(
      publish({ type: "curriculum.topic_completed", userId: "u", topicId: "t1" }),
    ).resolves.toBeUndefined();
    expect(seen).toEqual(["t1"]);
  });

  it("enqueue runs the handler inline when Redis is not configured", async () => {
    const handler = vi.fn(async () => undefined);
    registerJobHandler("webhooks", handler);
    const r = await enqueue("webhooks", "test", { a: 1 });
    expect(r.mode).toBe("inline");
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(handler).toHaveBeenCalledWith({ name: "test", data: { a: 1 } });
  });

  it("cached() loads once, serves the L1 hit, and reloads immediately after invalidate()", async () => {
    let seq = 0;
    const loader = vi.fn(async () => ({ v: ++seq }));
    const key = `test:${Math.random()}`;
    expect(await cached(key, loader, 60)).toEqual({ v: 1 });
    expect(await cached(key, loader, 60)).toEqual({ v: 1 });
    expect(loader).toHaveBeenCalledTimes(1);
    await invalidate(key);
    expect(await cached(key, loader, 60)).toEqual({ v: 2 });
    expect(loader).toHaveBeenCalledTimes(2);
  });
});

describe("architecture upgrade — vector RAG (Voyage AI 1024-dim)", () => {
  it("is disabled without flag + VOYAGE_API_KEY, and defaults to voyage-4-large (1024-dim)", () => {
    expect(isVectorRagEnabled({})).toBe(false);
    expect(isVectorRagEnabled({ RAG_VECTOR_ENABLED: "true" })).toBe(false);
    expect(isVectorRagEnabled({ RAG_VECTOR_ENABLED: "true", VOYAGE_API_KEY: "pa-test" })).toBe(true);
    expect(EMBEDDING_DIMENSIONS).toBe(1024);
    expect(embeddingModel()).toBe("voyage-4-large");
    expect(embeddingQueryModel()).toBe("voyage-4-large");
    vi.stubEnv("EMBEDDING_QUERY_MODEL", "voyage-4-lite");
    expect(embeddingQueryModel()).toBe("voyage-4-lite");
    expect(MAX_FREE_TOKENS_CAP).toBe(190_000_000);
    vi.unstubAllEnvs();
  });

  it("tracks cumulative usage.total_tokens and stops at safety cap", async () => {
    vi.stubEnv("VOYAGE_API_KEY", "pa-test");
    vi.stubEnv("EMBEDDING_MAX_TOKENS", "10");
    vi.stubGlobal("fetch", async () =>
      new Response(
        JSON.stringify({
          data: Array.from({ length: 64 }, (_, i) => ({ index: i, embedding: [0.1] })),
          usage: { total_tokens: 15 },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      ),
    );
    try {
      const inputs = Array.from({ length: 65 }, (_, i) => `chunk ${i}`);
      await expect(embedTextsWithUsage(inputs, "document")).rejects.toThrow(/Safety token cap reached/);
    } finally {
      vi.unstubAllGlobals();
      vi.unstubAllEnvs();
    }
  });

  it("calls Voyage AI /embeddings with output_dimension=1024 and retries on 429", async () => {
    vi.stubEnv("VOYAGE_API_KEY", "pa-test");
    const calls: Array<{ url: string; body: Record<string, unknown> }> = [];
    vi.stubGlobal("fetch", async (url: unknown, init?: RequestInit) => {
      calls.push({ url: String(url), body: JSON.parse(String(init?.body)) });
      if (calls.length === 1) {
        return new Response("rate limited", { status: 429, headers: { "Retry-After": "0" } });
      }
      return new Response(JSON.stringify({ data: [{ index: 0, embedding: [0.1, 0.2] }] }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    });
    try {
      const vecs = await embedTexts(["hello world"], "query");
      expect(vecs).toEqual([[0.1, 0.2]]);
      expect(calls).toHaveLength(2);
      expect(calls[0].url).toBe("https://api.voyageai.com/v1/embeddings");
      expect(calls[0].body).toMatchObject({
        model: "voyage-4-large",
        input: ["hello world"],
        input_type: "query",
        output_dimension: 1024,
      });
    } finally {
      vi.unstubAllGlobals();
      vi.unstubAllEnvs();
    }
  });

  it("routes live chat to Agnes first and falls back to NVIDIA NIM on 429", async () => {
    vi.stubEnv("AGNES_API_KEY", "agnes-test");
    vi.stubEnv("NVIDIA_API_KEY", "nvapi-test");
    vi.stubEnv("AI_CHAIN_ORDER", "");
    const urls: string[] = [];
    vi.stubGlobal("fetch", async (url: unknown) => {
      urls.push(String(url));
      if (String(url).includes("apihub.agnes-ai.com")) {
        return new Response("too many requests", { status: 429 });
      }
      return new Response(
        JSON.stringify({ choices: [{ message: { content: "Fallback answer" }, finish_reason: "stop" }] }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );
    });
    try {
      const svc = new AIService();
      expect(svc.getDefaultProvider()).toBe("agnes");
      const reply = await svc.chat("auto", [{ role: "user", content: "Explain Ohm's law" }]);
      expect(reply).toBe("Fallback answer");
      expect(svc.getLastAnsweredBy()).toBe("nvidia");
      expect(urls[0]).toBe("https://apihub.agnes-ai.com/v1/chat/completions");
      expect(urls[1]).toBe("https://integrate.api.nvidia.com/v1/chat/completions");
    } finally {
      vi.unstubAllGlobals();
      vi.unstubAllEnvs();
    }
  });

  it("chunks a corpus entry per non-empty section with stable ids and hashes", () => {
    const entry = {
      id: "content/x.json",
      classLevel: "class-11",
      subject: "physics",
      unit: "kinematics",
      title: "Projectiles",
      topicSlug: "projectiles",
      relevance: 0,
      sections: [
        { label: "Notes", lines: ["Range R = u² sin2θ / g"] },
        { label: "Empty", lines: [] },
      ],
      haystack: "",
      source: "content/x.json",
      dropIn: false,
      contentChars: 500,
      filler: false,
    } as const;
    const chunks = chunkCorpusEntry(entry as never);
    expect(chunks).toHaveLength(1);
    expect(chunks[0].id).toBe("content/x.json#0");
    expect(chunks[0].content_hash).toMatch(/^[0-9a-f]{64}$/);
    expect(chunkCorpusEntry({ ...entry, filler: true } as never)).toEqual([]);
  });
});
