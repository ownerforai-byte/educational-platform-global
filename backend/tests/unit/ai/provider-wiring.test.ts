import { describe, it, expect, vi } from "vitest";
import { AIService } from "../../../src/ai/service.js";
import { FREE_LLM_NAMES } from "../../../src/ai/free-llm-providers.js";
import { freeLlmRank } from "../../../src/ai/providers/free-llm-pool.js";

describe("AIService provider registration & chain wiring", () => {
  const SAVE = {
    CEREBRAS_API_KEY: process.env.CEREBRAS_API_KEY,
    GEMINI_API_KEY: process.env.GEMINI_API_KEY,
    GROQ_API_KEY: process.env.GROQ_API_KEY,
    AGNES_API_KEY: process.env.AGNES_API_KEY,
    AI_CHAIN_ORDER: process.env.AI_CHAIN_ORDER,
    AI_DEFAULT_PROVIDER: process.env.AI_DEFAULT_PROVIDER,
  };

  function clean() {
    delete process.env.CEREBRAS_API_KEY;
    delete process.env.GEMINI_API_KEY;
    delete process.env.GROQ_API_KEY;
    delete process.env.AGNES_API_KEY;
    delete process.env.AI_CHAIN_ORDER;
    delete process.env.AI_DEFAULT_PROVIDER;
  }

  function restore() {
    for (const [k, v] of Object.entries(SAVE)) {
      if (v === undefined) delete process.env[k];
      else process.env[k] = v;
    }
  }

  it("registers cerebras and gemini providers when keys are set", () => {
    clean();
    process.env.CEREBRAS_API_KEY = "csk-test";
    process.env.GEMINI_API_KEY = "test-gemini-key";
    process.env.GROQ_API_KEY = "gsk-test";

    const svc = new AIService() as any;
    expect(svc.providers.has("cerebras")).toBe(true);
    expect(svc.providers.has("gemini")).toBe(true);
    expect(svc.providers.has("groq")).toBe(true);
    expect(svc.providers.has("internal")).toBe(true);
    restore();
  });

  it("orders providers according to AI_CHAIN_ORDER", () => {
    clean();
    process.env.CEREBRAS_API_KEY = "csk-test";
    process.env.GEMINI_API_KEY = "test-gemini-key";
    process.env.GROQ_API_KEY = "gsk-test";
    process.env.AI_CHAIN_ORDER = "groq,gemini,cerebras,internal";

    const svc = new AIService() as any;
    const chain = svc.chainProviders();
    const names = chain.map((p: any) => p.name);
    // The free-tier links are appended before the internal keyword engine:
    // free fallbacks never jump an explicitly ordered link, and internal stays
    // the last resort. WHICH free links register depends on the keys present in
    // the environment (LLM7.io and OVHcloud are keyless and always live), so
    // the invariant is asserted structurally instead of pinning today's list.
    expect(names.slice(0, 3)).toEqual(["groq", "gemini", "cerebras"]);
    expect(names[names.length - 1]).toBe("internal");

    const freeLinks = names.slice(3, -1);
    expect(freeLinks.length).toBeGreaterThan(0);
    for (const name of freeLinks) {
      expect(FREE_LLM_NAMES).toContain(name);
    }
    // Free links are ordered by measured reliability, not catalogue order, so a
    // lane's position is deterministic through freeLlmRank.
    const ranks = freeLinks.map((name) => freeLlmRank(name));
    expect(ranks).toEqual([...ranks].sort((a, b) => a - b));
    // The two keyless free tiers are always usable, so they are always present.
    expect(freeLinks).toContain("llm7");
    expect(freeLinks).toContain("ovh");
    restore();
  });

  it("defaults to groq as primary when groq key is configured", () => {
    clean();
    process.env.GROQ_API_KEY = "gsk-test";
    process.env.AI_DEFAULT_PROVIDER = "groq";

    const svc = new AIService();
    expect(svc.getDefaultProvider()).toBe("groq");
    restore();
  });
});


describe("Veer streaming", () => {
  it("uses Flash then Lightning before the generic chain and never joins answers", async () => {
    vi.stubEnv("AGNES_API_KEY", "test-key");
    vi.stubEnv("AGNES_MODEL", "agnes-3.0-flash");
    vi.stubEnv("NVIDIA_API_KEY", "test-key");
    vi.stubEnv("NVIDIA_MODEL_2", "nvidia/nemotron-3.5-lightning-30b-a3b");
    vi.stubEnv("AI_CHAIN_ORDER", "nvidia,agnes");
    const models: string[] = [];
    vi.stubGlobal("fetch", async (_: unknown, options: RequestInit) => {
      const body = JSON.parse(String(options.body));
      models.push(body.model);
      if (models.length === 1) return new Response("", { status: 503 });
      return new Response('data: {"choices":[{"delta":{"content":"Ready"}}]}\n\ndata: [DONE]\n\n');
    });
    try {
      const service = new AIService();
      let result = "";
      for await (const token of service.chatStream("", [
        { role: "system", content: "STUDY WIDGET MODE: OBJECTIVE" },
        { role: "user", content: "Test me on force" },
      ])) result += token;
      expect(models).toEqual(["agnes-3.0-flash", "nvidia/nemotron-3.5-lightning-30b-a3b"]);
      expect(result).toBe("Ready");
    } finally {
      vi.unstubAllGlobals();
      vi.unstubAllEnvs();
    }
  });
});
