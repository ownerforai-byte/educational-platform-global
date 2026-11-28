import express from "express";
import { afterAll, beforeAll, beforeEach, describe, expect, test, vi } from "vitest";
import type { Server } from "node:http";

/**
 * GET /api/mobile/credits — shared spark read for native /billing + /credits
 * (Wave 3 cluster E). Folds the website's two calls (/api/user/me +
 * /api/user/credits/transactions) into one mobile-v1 envelope, reusing the same
 * DB reads. member-gated (requireAuth). DB modules are mocked so the contract
 * is self-contained.
 */

const profileRow = {
  id: "u1",
  full_name: "Asha Student",
  role: "member",
  credits: 42,
  credits_limit: 100,
  premium_status: false,
  premium_approved_at: null,
};
const txRows = [
  { id: "t1", user_id: "u1", actor_id: null, amount: -1, type: "SPEND", reason: "Content unlock", reference_id: "ref1", created_at: "2026-11-02T00:00:00Z" },
  { id: "t2", user_id: "u1", actor_id: "admin", amount: 50, type: "GRANT", reason: null, reference_id: null, created_at: "2026-11-01T00:00:00Z" },
];

let unlimited = false;
let profileError: { message: string } | null = null;

vi.mock("../../src/middleware/auth", () => ({
  requireAuth: (req: { user?: unknown }, _res: unknown, next: () => void) => {
    req.user = { id: "u1", email: "asha@test.com", role: "member", plan: "member" };
    next();
  },
}));
vi.mock("../../src/auth/types", () => ({
  normalizeRole: (v: unknown) => (typeof v === "string" ? v : null),
}));
vi.mock("../../src/middleware/error-handler", () => ({
  serverError: (res: { status: (n: number) => { json: (b: unknown) => void } }, _err: unknown) =>
    res.status(500).json({ error: "Internal server error" }),
}));
vi.mock("../../src/db/repositories/user.repository.js", () => ({
  getProfileById: async () => ({ data: profileError ? null : profileRow, error: profileError }),
  listPremiumRequests: async () => ({ data: [{ id: "p1", status: "PENDING", created_at: "2026-11-01T00:00:00Z" }], error: null }),
}));
vi.mock("../../src/db/repositories/credit.repository.js", () => ({
  listCreditTransactions: async () => ({ data: txRows, error: null }),
}));
vi.mock("../../src/services/credit.service.js", () => ({
  DAILY_CREDIT_POOL: 4,
  ensureDailyCredits: async () => ({ credits: unlimited ? Infinity : 42, resetDone: false, unlimited }),
}));

import creditsRouter from "../../src/api/mobile/credits";

const app = express();
app.use("/api/mobile/credits", creditsRouter);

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
  unlimited = false;
  profileError = null;
});

interface CreditsBody {
  ok: boolean;
  data: {
    info: { id: string; credits: number; creditsLimit: number; dailyPool: number | null; role: string; pendingRequests: unknown[] };
    transactions: Array<{ id: string; amount: number; type: string }>;
  };
}

async function getCredits(): Promise<{ status: number; body: CreditsBody }> {
  const res = await fetch(`${baseUrl}/api/mobile/credits`);
  return { status: res.status, body: (await res.json()) as CreditsBody };
}

describe("GET /api/mobile/credits", () => {
  test("returns the shared info + transactions envelope", async () => {
    const { status, body } = await getCredits();
    expect(status).toBe(200);
    expect(body.ok).toBe(true);
    expect(body.data.info).toMatchObject({ id: "u1", credits: 42, creditsLimit: 100, dailyPool: 4, role: "member" });
    expect(body.data.info.pendingRequests).toHaveLength(1);
    expect(body.data.transactions).toHaveLength(2);
    expect(body.data.transactions[0]).toMatchObject({ id: "t1", amount: -1, type: "SPEND" });
  });

  test("unlimited (pro/owner) accounts report no daily pool", async () => {
    unlimited = true;
    const { body } = await getCredits();
    expect(body.data.info.dailyPool).toBeNull();
    expect(body.data.info.credits).toBe(42); // profile balance, not the infinite pool
  });

  test("profile read failure surfaces a 500, never a partial envelope", async () => {
    profileError = { message: "db down" };
    const { status } = await getCredits();
    expect(status).toBe(500);
  });
});