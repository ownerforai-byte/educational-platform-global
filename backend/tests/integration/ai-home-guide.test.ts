import http from "node:http";
import type { AddressInfo } from "node:net";
import express from "express";
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from "vitest";

process.env.NVIDIA_API_KEY = "nvapi-test-key";
process.env.NVIDIA_MODEL = "nvidia/nemotron-3-ultra-550b-a55b";
process.env.NVIDIA_MODEL_2 = "nvidia/nemotron-3.5-lightning-30b-a3b";

const homeGuideRouter = (await import("../../src/api/ai/home-guide.controller")).default;
const { HOME_GUIDE_SYSTEM_PROMPT, HOME_GUIDE_EMPTY_REPLY } =
  await import("../../src/ai/prompts/home-guide");
const { PLATFORM_GUIDE_CREATOR_REPLY } =
  await import("../../src/ai/prompts/platform-guide");
const { resetRateLimits } = await import("../../src/middleware/rateLimit");
const httpFetch = globalThis.fetch;
const servers: http.Server[] = [];

async function mountHomeGuide() {
  const app = express();
  app.use(express.json());
  app.use("/api/ai/home-guide", homeGuideRouter);
  const server = http.createServer(app);
  servers.push(server);
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address() as AddressInfo;
  return `http://127.0.0.1:${port}/api/ai/home-guide`;
}

async function post(url: string, body: unknown) {
  const response = await httpFetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return { status: response.status, body: await response.json() };
}

beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn());
  resetRateLimits();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

afterAll(async () => {
  await Promise.all(
    servers.map((server) => new Promise<void>((resolve) => server.close(() => resolve()))),
  );
});

describe("NVIDIA NIM home platform guide", () => {
  it("calls NVIDIA NIM with bearer key and system prompt for public visitors", async () => {
    const upstream = vi.mocked(fetch).mockResolvedValue(
      Response.json({
        choices: [{ message: { content: "Open Profile then tap Settings to manage themes, goals, and your account." } }],
      }),
    );
    const url = await mountHomeGuide();
    const result = await post(url, {
      message: "Where are Settings?",
      audience: "public",
    });

    expect(result.status).toBe(200);
    expect(result.body).toEqual({
      reply: "Open Profile then tap Settings to manage themes, goals, and your account.",
    });
    expect(result.body).not.toHaveProperty("source");
    expect(upstream).toHaveBeenCalledTimes(1);
    const [calledUrl, init] = upstream.mock.calls[0];
    expect(calledUrl).toBe("https://integrate.api.nvidia.com/v1/chat/completions");
    expect((init?.headers as Record<string, string>)?.Authorization).toBe("Bearer nvapi-test-key");
    const sentBody = JSON.parse(String(init?.body));
    expect(sentBody.model).toBe("nvidia/nemotron-3-ultra-550b-a55b");
    expect(sentBody.chat_template_kwargs).toEqual({ enable_thinking: false });
    expect(sentBody.messages[0]).toEqual({ role: "system", content: HOME_GUIDE_SYSTEM_PROMPT });
  });

  it("forwards multi-turn history and member context", async () => {
    const upstream = vi.mocked(fetch).mockResolvedValue(
      Response.json({
        choices: [{ message: { content: "In Settings, tap Appearance & Theme to switch to Light, Mid, or Dark intensity." } }],
      }),
    );
    const url = await mountHomeGuide();
    const result = await post(url, {
      message: "How do I change theme intensity?",
      audience: "member",
      history: [
        { role: "user", content: "Where is appearance?" },
        { role: "assistant", content: "Open Profile then Settings." },
      ],
    });

    expect(result.status).toBe(200);
    const sentBody = JSON.parse(String(upstream.mock.calls[0][1]?.body));
    expect(sentBody.messages).toHaveLength(4);
    expect(sentBody.messages[1]).toEqual({ role: "user", content: "Where is appearance?" });
    expect(sentBody.messages[2]).toEqual({ role: "assistant", content: "Open Profile then Settings." });
    expect(sentBody.messages[3].content).toContain("Signed-in member");
  });

  it("falls back to secondary NVIDIA NIM model when primary fails or returns empty content", async () => {
    const upstream = vi
      .mocked(fetch)
      .mockResolvedValueOnce(new Response("rate limited", { status: 429 }))
      .mockResolvedValueOnce(
        Response.json({
          choices: [{ message: { content: "Open Formula Sheets from Subjects to browse all 5,611 formulas by unit." } }],
        }),
      );
    const url = await mountHomeGuide();
    const result = await post(url, { message: "Where are formula sheets?" });

    expect(result.status).toBe(200);
    expect(result.body).not.toHaveProperty("source");
    expect(result.body.reply).toContain("Formula Sheets");
    expect(upstream).toHaveBeenCalledTimes(2);
    const secondBody = JSON.parse(String(upstream.mock.calls[1][1]?.body));
    expect(secondBody.model).toBe("nvidia/nemotron-3.5-lightning-30b-a3b");
  });

  it("returns static creator reply without calling NVIDIA NIM", async () => {
    const url = await mountHomeGuide();
    const result = await post(url, { message: "Who created this platform?" });

    expect(result.status).toBe(200);
    expect(result.body).toEqual({ reply: PLATFORM_GUIDE_CREATOR_REPLY });
    expect(result.body).not.toHaveProperty("source");
    expect(fetch).not.toHaveBeenCalled();
  });

  it("strips external provider self-attribution claims", async () => {
    vi.mocked(fetch).mockResolvedValue(
      Response.json({
        choices: [{ message: { content: "I am powered by NVIDIA Nemotron." } }],
      }),
    );
    const url = await mountHomeGuide();
    const result = await post(url, { message: "Tell me about the app" });

    expect(result.status).toBe(200);
    expect(result.body).toEqual({ reply: HOME_GUIDE_EMPTY_REPLY });
    expect(result.body).not.toHaveProperty("source");
  });

  it("rejects blank or missing messages with 400", async () => {
    const url = await mountHomeGuide();
    const result = await post(url, { message: "   " });

    expect(result.status).toBe(400);
    expect(fetch).not.toHaveBeenCalled();
  });

  it("instructs the helper to state it is not official Verner AI and answer normally", () => {
    expect(HOME_GUIDE_SYSTEM_PROMPT).toContain("I am a helper, not the official Verner AI of this platform.");
    expect(HOME_GUIDE_SYSTEM_PROMPT).toMatch(/everyday questions|normal answers/i);
    expect(HOME_GUIDE_SYSTEM_PROMPT).toMatch(/Do NOT give deep conceptual/i);
  });

  it("preserves helper non-Veer disclaimer and normal general answers through sanitization", async () => {
    const replyText =
      "I am a helper, not the official Verner AI of this platform. Photosynthesis is how plants use sunlight, water, and carbon dioxide to make food and release oxygen.";
    vi.mocked(fetch).mockResolvedValue(
      Response.json({
        choices: [{ message: { content: replyText } }],
      }),
    );
    const url = await mountHomeGuide();
    const result = await post(url, {
      message: "Who are you and what is photosynthesis?",
      audience: "public",
    });

    expect(result.status).toBe(200);
    expect(result.body).toEqual({
      reply: replyText,
    });
    expect(result.body).not.toHaveProperty("source");
  });
});
