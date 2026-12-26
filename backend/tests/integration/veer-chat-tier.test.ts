import express, { Express } from "express";
import cookieParser from "cookie-parser";
import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
  type Mock,
} from "vitest";

/**
 * Verner Chat access control — POST /api/ai.
 *
 * Owner policy 2026-12-26: Verner chat is ad-funded on the client (a rewarded
 * ad plays on every send), so signed-in Member/Plus/Pro/Owner accounts all
 * reach the chat pipeline. The old Plus-tier 403 gate and the daily AI-spark
 * 402 block on chat are gone; guests still get 401/403.
 */

/**
 * Tests must never touch real Firebase — the local .env configures a real
 * service account, and readProfileDoc would do live Firestore reads inside
 * every auth resolution (multi-second latency, nondeterministic results).
 * Profile reads fall back to the mocked Supabase rows when the doc is null.
 */
vi.mock("../../src/storage/firebase-store", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../../src/storage/firebase-store")>();
  return {
    ...actual,
    readProfileDoc: vi.fn().mockResolvedValue(null),
    upsertProfileDoc: vi.fn().mockResolvedValue({ error: null }),
    updateProfileDoc: vi.fn().mockResolvedValue({ error: null }),
  };
});

vi.mock("../../src/db/supabase", () => {
  const admin = {
    auth: {
      signInWithPassword: vi.fn(),
      signUp: vi.fn(),
      getUser: vi.fn(),
      signOut: vi.fn(),
      refreshSession: vi.fn(),
      resetPasswordForEmail: vi.fn(),
      admin: { updateUserById: vi.fn(), getUserById: vi.fn(), listUsers: vi.fn() },
    },
    from: vi.fn(),
  };
  return {
    supabaseAdmin: admin,
    createAuthClient: () => admin,
  };
});

vi.mock("../../src/utils/guestQuota", () => ({
  consumeUserSlot: vi.fn(),
  readUserSlot: vi.fn(),
  rollbackUserSlot: vi.fn(),
}));

/**
 * The local .env configures real AI providers — without this mock the gate
 * tests would fire live provider calls (Groq/etc.) and their results would
 * depend on network state and provider rate limits. The gate tests only
 * assert tier decisions, so the service is stubbed to "no providers".
 */
vi.mock("../../src/ai/service", async (importOriginal) => {
  const actual = await importOriginal<Record<string, unknown>>();
  const providerError = new Error("AI providers are stubbed out in gate tests");
  return {
    ...actual,
    createAIService: vi.fn(() => ({
      getProviders: vi.fn(() => []),
      chat: vi.fn().mockRejectedValue(providerError),
      ensembleChat: vi.fn().mockRejectedValue(providerError),
      getLastFinishReason: vi.fn(() => ""),
    })),
  };
});

/**
 * The chat pipeline's grounding step runs real multi-engine web search
 * (~15-20s). The gate tests must not touch the network, so the research
 * helpers are stubbed; the pipeline then fails fast into the 500 path the
 * assertions already accept.
 */
vi.mock("../../src/ai/complete-answer", async (importOriginal) => {
  const actual = await importOriginal<Record<string, unknown>>();
  return {
    ...actual,
    deepConceptResearchWithSources: vi.fn().mockResolvedValue({}),
    relatedHistory: vi.fn().mockResolvedValue([]),
    completeAnswer: vi.fn().mockRejectedValue(new Error("research stubbed in gate tests")),
    shouldUpgradeAcademic: vi.fn(() => false),
    upgradeMessages: vi.fn(() => []),
    originalResearchPaperLink: vi.fn(() => null),
    formatResearchPaperReferences: vi.fn(() => ""),
  };
});

import { createApp } from "../../src/app";
import { supabaseAdmin } from "../../src/db/supabase";
import { resetRateLimits } from "../../src/middleware/rateLimit";
import {
  consumeUserSlot,
  readUserSlot,
  rollbackUserSlot,
} from "../../src/utils/guestQuota";

const mocked = supabaseAdmin as unknown as {
  auth: {
    signInWithPassword: Mock;
    signUp: Mock;
    getUser: Mock;
    signOut: Mock;
    refreshSession: Mock;
    resetPasswordForEmail: Mock;
    admin: { updateUserById: Mock; getUserById: Mock; listUsers: Mock };
  };
  from: Mock;
};

const VALID_TOKEN = "valid-access-token";

function makeQueryChain(result: { data: unknown; error: unknown }) {
  const chain: Record<string, unknown> = {};
  for (const method of [
    "select",
    "eq",
    "neq",
    "in",
    "like",
    "order",
    "single",
    "maybeSingle",
    "limit",
    "upsert",
    "update",
    "insert",
    "delete",
  ]) {
    chain[method] = vi.fn(() => chain);
  }
  chain.then = (
    onFulfilled?: (value: { data: unknown; error: unknown }) => unknown,
    onRejected?: (reason: unknown) => unknown,
  ) =>
    Promise.resolve({ data: result.data, error: result.error }).then(
      onFulfilled,
      onRejected,
    );
  return chain;
}

function mockResolverReads(
  profileData: unknown,
  profileError: unknown = null,
  planData: unknown = { plan: "member", premium_status: false },
) {
  const chains = [
    makeQueryChain({ data: profileData, error: profileError }),
    makeQueryChain({ data: { full_name: null }, error: null }),
    makeQueryChain({ data: planData, error: null }),
  ];
  mocked.from.mockImplementation(() => makeQueryChain({ data: [], error: null }));
  for (const chain of chains) {
    mocked.from.mockImplementationOnce(() => chain);
  }
  return chains;
}

function mockGuestQuotaReads(used: number = 0, limit: number = 0) {
  // The gate/peek contract is mocked at the module boundary — the CAS row
  // shape inside guestQuota (client_key/count) is an implementation detail
  // these gate tests must not depend on.
  vi.mocked(readUserSlot).mockResolvedValue(used);
  vi.mocked(consumeUserSlot).mockImplementation(async (
    _userId: string,
    cap: number,
  ) =>
    used >= cap
      ? { status: "limited", remaining: 0 }
      : { status: "ok", remaining: Math.max(cap - used - 1, 0) },
  );
  vi.mocked(rollbackUserSlot).mockResolvedValue(undefined);
}

let server: ReturnType<Express["listen"]>;
let baseUrl: string;

function listen(app: express.Express): Promise<{ url: string; server: ReturnType<Express["listen"]> }> {
  return new Promise((resolve) => {
    const srv = app.listen(0, () => {
      const address = srv.address();
      const port = address && typeof address === "object" ? address.port : 0;
      resolve({ url: `http://127.0.0.1:${port}`, server: srv });
    });
  });
}

async function startServer() {
  const main = await listen(createApp());
  server = main.server;
  baseUrl = main.url;
}

beforeEach(() => {
  vi.clearAllMocks();
  mocked.from.mockImplementation(() => makeQueryChain({ data: [], error: null }));
  resetRateLimits();
});

beforeAll(async () => {
  await startServer();
});

afterAll(async () => {
  await new Promise<void>((resolve, reject) => {
    server.close((err) => (err ? reject(err) : resolve()));
  });
});

function setCookiesOf(res: Response): string[] {
  const anyHeaders = res.headers as Headers & { getSetCookie?: () => string[] };
  if (typeof anyHeaders.getSetCookie === "function") {
    return anyHeaders.getSetCookie();
  }
  const single = res.headers.get("set-cookie");
  return single ? [single] : [];
}

async function chatRequest(
  messages: unknown = [{ role: "user", content: "Hello" }],
) {
  return fetch(`${baseUrl}/api/ai`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Cookie: `sb-access-token=${VALID_TOKEN}`,
    },
    body: JSON.stringify({
      messages: Array.isArray(messages) ? messages : [{ role: "user", content: "Hello" }],
      stream: false,
    }),
  });
}

describe("Veer Chat tier access — POST /api/ai", () => {
  it("rejects unauthenticated requests with 401", async () => {
    const res = await fetch(`${baseUrl}/api/ai`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        messages: [{ role: "user", content: "Hello" }],
        stream: false,
      }),
    });
    expect(res.status).toBe(401);
    const body = await res.json() as unknown;
    expect(body).toHaveProperty("error");
  });

  it("allows Member tier (ad-funded — no Plus gate, never 403)", async () => {
    mocked.auth.getUser.mockResolvedValue({
      data: {
        user: { id: "member-user", email: "member@example.com", email_confirmed_at: "2026-01-01T00:00:00Z" },
      },
      error: null,
    });
    mockResolverReads(
      { role: "member", access_status: "ACTIVE" },
      null,
      { plan: "member", premium_status: false },
    );
    mockGuestQuotaReads(0, 0);

    const res = await chatRequest();
    // Owner policy 2026-12-26: every send is funded by a client-side rewarded
    // ad, so Member reaches the chat pipeline (no 403 tier gate).
    expect(res.status).not.toBe(403);
    expect([200, 500]).toContain(res.status);
    // The Firebase-then-Supabase token path can take ~6s under suite load.
  }, 30_000);

  it("allows Member tier with earned referral sparks (>= 5) through the tier gate", async () => {
    mocked.auth.getUser.mockResolvedValue({
      data: {
        user: { id: "member-sparks-user", email: "sparks@example.com", email_confirmed_at: "2026-01-01T00:00:00Z" },
      },
      error: null,
    });
    mockResolverReads(
      { role: "member", access_status: "ACTIVE" },
      null,
      { plan: "member", premium_status: false },
    );
    // readCreditsBalance in requireVeerChatTier() returns 100 referral sparks.
    mocked.from.mockImplementationOnce(() => makeQueryChain({ data: { credits: 100 }, error: null }));
    // readProfileCredits + casUpdateCredits in spendCredits() deduct 1 wallet spark.
    mocked.from.mockImplementationOnce(() => makeQueryChain({ data: { credits: 100, credits_reset_date: null, premium_status: false, role: "member" }, error: null }));
    mocked.from.mockImplementationOnce(() => makeQueryChain({ data: { credits: 99 }, error: null }));
    mockGuestQuotaReads(0, 0);

    const res = await chatRequest();
    expect(res.status).not.toBe(403);
    // First test in the file to reach the full chat pipeline pays the cold corpus load.
  }, 60_000);

  it("allows Plus tier with 200 OK or 402 (spark limiting)", async () => {
    mocked.auth.getUser.mockResolvedValue({
      data: {
        user: { id: "plus-user", email: "plus@example.com", email_confirmed_at: "2026-01-01T00:00:00Z" },
      },
      error: null,
    });
    mockResolverReads(
      { role: "member", access_status: "ACTIVE" },
      null,
      { plan: "plus", premium_status: false },
    );
    mockGuestQuotaReads(10, 25);

    // The actual response will error due to no AI provider, but the tier
    // gate passes first. We're testing the gate here, not the full chat flow.
    const res = await chatRequest();
    // 402 because of AI spark limiting, not 403 from tier gate
    expect([200, 402, 500]).toContain(res.status);
    // This is the FIRST test in the file to reach the full chat pipeline,
    // which pays the one-time cold curriculum-corpus read (~12s on Windows);
    // every later test hits the module cache. Keep the hook generous.
  }, 60_000);

  it("allows Pro tier with 200 OK or 402", async () => {
    mocked.auth.getUser.mockResolvedValue({
      data: {
        user: { id: "pro-user", email: "pro@example.com", email_confirmed_at: "2026-01-01T00:00:00Z" },
      },
      error: null,
    });
    mockResolverReads(
      { role: "member", access_status: "ACTIVE" },
      null,
      { plan: "pro", premium_status: false },
    );
    mockGuestQuotaReads(20, 50);

    const res = await chatRequest();
    expect([200, 402, 500]).toContain(res.status);
  });

  it("allows Owner tier (by role) with 200 OK or 402", async () => {
    mocked.auth.getUser.mockResolvedValue({
      data: {
        user: { id: "owner-user", email: "owner@example.com", email_confirmed_at: "2026-01-01T00:00:00Z" },
      },
      error: null,
    });
    mockResolverReads(
      { role: "owner", access_status: "ACTIVE" },
      null,
      { plan: "member", premium_status: false },
    );

    const res = await chatRequest();
    expect([200, 402, 500]).toContain(res.status);
  });

  it("allows Owner tier (by email allowlist) with 200 OK or 402", async () => {
    // The allowlist email gets resolved to owner tier regardless of plan
    mocked.auth.getUser.mockResolvedValue({
      data: {
        user: {
          id: "owner-email-user",
          email: "ravikisan1814@gmail.com",
          email_confirmed_at: "2026-01-01T00:00:00Z",
        },
      },
      error: null,
    });
    mockResolverReads(
      { role: "member", access_status: "ACTIVE" },
      null,
      { plan: "member", premium_status: false },
    );

    const res = await chatRequest();
    expect([200, 402, 500]).toContain(res.status);
  });

  it("Plus tier can send a valid message payload", async () => {
    mocked.auth.getUser.mockResolvedValue({
      data: {
        user: { id: "plus-user-2", email: "plus2@example.com", email_confirmed_at: "2026-01-01T00:00:00Z" },
      },
      error: null,
    });
    mockResolverReads(
      { role: "member", access_status: "ACTIVE" },
      null,
      { plan: "plus", premium_status: false },
    );
    mockGuestQuotaReads(5, 25);

    const res = await chatRequest([{ role: "user", content: "What is photosynthesis?" }]);
    // The gate lets it through; response depends on AI provider availability
    expect([200, 402, 500]).toContain(res.status);
  });

  it("Member stays allowed across multiple requests (ad-funded chat)", async () => {
    mocked.auth.getUser.mockResolvedValue({
      data: {
        user: { id: "member-user-2", email: "member2@example.com", email_confirmed_at: "2026-01-01T00:00:00Z" },
      },
      error: null,
    });
    mockResolverReads(
      { role: "member", access_status: "ACTIVE" },
      null,
      { plan: "member", premium_status: false },
    );
    mockGuestQuotaReads(0, 0);

    for (let i = 0; i < 3; i++) {
      const res = await chatRequest();
      expect(res.status).not.toBe(403);
      expect([200, 500]).toContain(res.status);
    }
  });

  it("Plus tier with exhausted daily sparks still reaches the chat pipeline (ads fund chat)", async () => {
    mocked.auth.getUser.mockResolvedValue({
      data: {
        user: { id: "plus-user-3", email: "plus3@example.com", email_confirmed_at: "2026-01-01T00:00:00Z" },
      },
      error: null,
    });
    mockResolverReads(
      { role: "member", access_status: "ACTIVE" },
      null,
      { plan: "plus", premium_status: false },
    );
    // Daily pool fully used — ad-funded chat must not answer 402 any more.
    mockGuestQuotaReads(25, 25);

    const res = await chatRequest();
    expect(res.status).not.toBe(402);
    expect(res.status).not.toBe(403);
    expect([200, 500]).toContain(res.status);
  });
});

describe("Veer Chat tier access — GET /api/ai/spark", () => {
  it("Member tier can query their AI spark status (shows 0/0)", async () => {
    mocked.auth.getUser.mockResolvedValue({
      data: {
        user: { id: "member-spark", email: "member@example.com", email_confirmed_at: "2026-01-01T00:00:00Z" },
      },
      error: null,
    });
    mockResolverReads(
      { role: "member", access_status: "ACTIVE" },
      null,
      { plan: "member", premium_status: false },
    );
    mockGuestQuotaReads(0, 0);

    const res = await fetch(`${baseUrl}/api/ai/spark`, {
      method: "GET",
      headers: { Cookie: `sb-access-token=${VALID_TOKEN}` },
    });
    expect(res.status).toBe(200);
    const body = (await res.json()) as {
      tier: string;
      limit: number | null;
      used: number;
      remaining: number | null;
    };
    expect(body.tier).toBe("member");
    expect(body.limit).toBe(0);
    expect(body.remaining).toBe(0);
  });

  it("Plus tier can query their AI spark status (shows quota)", async () => {
    mocked.auth.getUser.mockResolvedValue({
      data: {
        user: { id: "plus-spark", email: "plus@example.com", email_confirmed_at: "2026-01-01T00:00:00Z" },
      },
      error: null,
    });
    mockResolverReads(
      { role: "member", access_status: "ACTIVE" },
      null,
      { plan: "plus", premium_status: false },
    );
    mockGuestQuotaReads(15, 25);

    const res = await fetch(`${baseUrl}/api/ai/spark`, {
      method: "GET",
      headers: { Cookie: `sb-access-token=${VALID_TOKEN}` },
    });
    expect(res.status).toBe(200);
    const body = (await res.json()) as {
      tier: string;
      limit: number | null;
      used: number;
      remaining: number | null;
    };
    expect(body.tier).toBe("plus");
    expect(body.limit).toBe(25);
    expect(body.remaining).toBe(10); // 25 - 15
  });

  it("Pro tier can query their AI spark status (shows higher quota)", async () => {
    mocked.auth.getUser.mockResolvedValue({
      data: {
        user: { id: "pro-spark", email: "pro@example.com", email_confirmed_at: "2026-01-01T00:00:00Z" },
      },
      error: null,
    });
    mockResolverReads(
      { role: "member", access_status: "ACTIVE" },
      null,
      { plan: "pro", premium_status: false },
    );
    mockGuestQuotaReads(30, 50);

    const res = await fetch(`${baseUrl}/api/ai/spark`, {
      method: "GET",
      headers: { Cookie: `sb-access-token=${VALID_TOKEN}` },
    });
    expect(res.status).toBe(200);
    const body = (await res.json()) as {
      tier: string;
      limit: number | null;
      used: number;
      remaining: number | null;
    };
    expect(body.tier).toBe("pro");
    expect(body.limit).toBe(50);
    expect(body.remaining).toBe(20); // 50 - 30
  });

  it("Owner tier shows unlimited quota (limit: null, no spark counting)", async () => {
    mocked.auth.getUser.mockResolvedValue({
      data: {
        user: { id: "owner-spark", email: "owner@example.com", email_confirmed_at: "2026-01-01T00:00:00Z" },
      },
      error: null,
    });
    mockResolverReads(
      { role: "owner", access_status: "ACTIVE" },
      null,
      { plan: "member", premium_status: false },
    );
    // No quota read for owner

    const res = await fetch(`${baseUrl}/api/ai/spark`, {
      method: "GET",
      headers: { Cookie: `sb-access-token=${VALID_TOKEN}` },
    });
    expect(res.status).toBe(200);
    const body = (await res.json()) as {
      tier: string;
      limit: number | null;
      used: number;
      remaining: number | null;
    };
    expect(body.tier).toBe("owner");
    expect(body.limit).toBeNull(); // unlimited
    expect(body.remaining).toBeNull();
  });
});

describe("Veer Chat tier — middleware security contract", () => {
  it("requires authentication before checking tier", async () => {
    // The middleware chain is requireAuth → requireVeerChatTier
    // requireAuth fires first and 401s if no token
    const res = await fetch(`${baseUrl}/api/ai`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: [] }),
    });
    expect(res.status).toBe(401);
  });

  it("tier gate does not modify the response after allowing access", async () => {
    mocked.auth.getUser.mockResolvedValue({
      data: {
        user: { id: "plus-contract", email: "plus@example.com", email_confirmed_at: "2026-01-01T00:00:00Z" },
      },
      error: null,
    });
    mockResolverReads(
      { role: "member", access_status: "ACTIVE" },
      null,
      { plan: "plus", premium_status: false },
    );
    mockGuestQuotaReads(1, 25);

    const res = await chatRequest();
    // Plus tier passes; subsequent layers handle the response
    // We just confirm it's not a 403 or 401 from the tier gate
    expect([200, 402, 500]).toContain(res.status);
  });

  it("Member is never rejected with a 403 tier gate", async () => {
    mocked.auth.getUser.mockResolvedValue({
      data: {
        user: { id: "member-contract", email: "member@example.com", email_confirmed_at: "2026-01-01T00:00:00Z" },
      },
      error: null,
    });
    mockResolverReads(
      { role: "member", access_status: "ACTIVE" },
      null,
      { plan: "member", premium_status: false },
    );
    mockGuestQuotaReads(0, 0);

    const res = await chatRequest();
    expect(res.status).not.toBe(403);
    expect([200, 500]).toContain(res.status);
  });

  it("Plus tier with a used daily spark pool is not blocked with 402 (ads fund chat)", async () => {
    mocked.auth.getUser.mockResolvedValue({
      data: {
        user: { id: "plus-nospark", email: "plus@example.com", email_confirmed_at: "2026-01-01T00:00:00Z" },
      },
      error: null,
    });
    mockResolverReads(
      { role: "member", access_status: "ACTIVE" },
      null,
      { plan: "plus", premium_status: false },
    );
    // Daily pool fully used
    mockGuestQuotaReads(25, 25);

    const res = await chatRequest();
    expect(res.status).not.toBe(402);
    expect(res.status).not.toBe(403);
    expect([200, 500]).toContain(res.status);
  });
});

describe("enforceStudyWidgetForTier", () => {
  it("silently rewrites Understanding and Objective to Subjective for member only", async () => {
    const { enforceStudyWidgetForTier } = await import("../../src/api/ai/chat.controller");
    const understandingMessages = [
      {
        role: "system" as const,
        content: "Keep answers clear.\n\nSTUDY WIDGET MODE: UNDERSTANDING (CLASSIFICATION TREE WITH SIMPLE DETAILS).\nTree bullets.",
      },
      { role: "user" as const, content: "Explain Ohm's law" },
    ];
    const objectiveMessages = [
      {
        role: "developer" as const,
        content: "STUDY WIDGET MODE: OBJECTIVE (EXAM MCQS WITH HINTS & EXPLANATIONS).\nQ1.",
      },
    ];

    const memberUnderstanding = enforceStudyWidgetForTier(understandingMessages, "member");
    expect(memberUnderstanding[0].content).toContain("Keep answers clear.");
    expect(memberUnderstanding[0].content).toContain("STUDY WIDGET MODE: THEORY (COMPLETE SUBJECT LEARNING)");
    expect(memberUnderstanding[0].content).not.toContain("UNDERSTANDING");
    expect(memberUnderstanding[0].content).not.toMatch(/plan|plus|pro|tier|upgrade/i);

    const memberObjective = enforceStudyWidgetForTier(objectiveMessages, "member");
    expect(memberObjective[0].content).toContain("STUDY WIDGET MODE: THEORY (COMPLETE SUBJECT LEARNING)");
    expect(memberObjective[0].content).not.toContain("OBJECTIVE");

    for (const tier of ["plus", "pro", "owner"] as const) {
      expect(enforceStudyWidgetForTier(understandingMessages, tier)).toEqual(understandingMessages);
      expect(enforceStudyWidgetForTier(objectiveMessages, tier)).toEqual(objectiveMessages);
    }
  });
});
