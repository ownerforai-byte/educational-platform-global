import express from "express";
import { afterAll, beforeAll, beforeEach, describe, expect, test, vi } from "vitest";
import type { Server } from "node:http";

/**
 * GET /api/mobile/users?q= — "Find students" social read for native /users
 * (Wave 3 cluster E). Wraps the website's /api/users search (profile-hub
 * userSearch) in the mobile-v1 envelope; member-gated. Visibility rules match
 * the website (public/members visible to a signed-in viewer, private hidden).
 * Supabase is mocked so the contract is self-contained.
 */

const rows = [
  { id: "u1", full_name: "Asha Student", username: "asha", avatar_path: null, plan: "member", role: "member", profile_visibility: "public" },
  { id: "u2", full_name: "Bibek Rai", username: "bibek", avatar_path: "avatars/u2.webp", plan: "plus", role: "plus", profile_visibility: "members" },
  { id: "u3", full_name: "Private Person", username: "private", avatar_path: null, plan: null, role: null, profile_visibility: "private" },
];

let missingTable = false;

const searchPatterns: string[] = [];

function queryChain() {
  const chain: Record<string, unknown> = {};
  for (const m of ["select", "eq", "neq", "in", "ilike", "like", "order", "limit", "maybeSingle", "single"]) {
    chain[m] = () => chain;
  }
  chain.ilike = (field: string, pattern: string) => {
    if (field === "username") searchPatterns.push(pattern);
    return chain;
  };
  chain.then = (onF?: (v: unknown) => unknown, onR?: (e: unknown) => unknown) =>
    Promise.resolve(
      missingTable
        ? { data: null, error: { message: "Could not find the table profiles" } }
        : { data: rows, error: null },
    ).then(onF, onR);
  return chain;
}

vi.mock("../../src/db/supabase", () => ({
  supabaseAdmin: { from: () => queryChain() },
  createAuthClient: () => ({ from: () => queryChain() }),
}));
vi.mock("../../src/middleware/auth", () => ({
  requireAuth: (req: { user?: unknown }, _res: unknown, next: () => void) => {
    req.user = { id: "u1", email: "asha@test.com", role: "member" };
    next();
  },
}));
vi.mock("../../src/services/profile-media-url", () => ({
  profileMediaPublicUrl: (p: string | null | undefined) => (p ? `/api/profile/media?path=${p}` : null),
}));
vi.mock("../../src/middleware/error-handler", () => ({
  serverError: (res: { status: (n: number) => { json: (b: unknown) => void } }, _err: unknown) =>
    res.status(500).json({ error: "Internal server error" }),
}));

import usersRouter from "../../src/api/mobile/users";

const app = express();
app.use("/api/mobile/users", usersRouter);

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
  missingTable = false;
});

describe("GET /api/mobile/users", () => {
  test("normalizes @username before querying public profiles", async () => {
    const res = await fetch(baseUrl + "/api/mobile/users?q=%40Bibek");
    expect(res.status).toBe(200);
    expect(searchPatterns.at(-1)).toBe("%bibek%");
  });

  test("rejects queries shorter than 2 characters", async () => {
    const res = await fetch(`${baseUrl}/api/mobile/users?q=a`);
    expect(res.status).toBe(400);
  });

  test("rejects over-long queries", async () => {
    const res = await fetch(`${baseUrl}/api/mobile/users?q=${"x".repeat(81)}`);
    expect(res.status).toBe(400);
  });

  test("returns visible matches in the mobile envelope, hiding private profiles", async () => {
    const res = await fetch(`${baseUrl}/api/mobile/users?q=student`);
    expect(res.status).toBe(200);
    const body = (await res.json()) as {
      ok: boolean;
      data: { users: Array<{ id: string; fullName: string; username: string | null; avatarUrl: string | null }> };
    };
    expect(body.ok).toBe(true);
    const ids = body.data.users.map((u) => u.id);
    expect(ids).toHaveLength(2);
    expect(ids).toContain("u1");
    expect(ids).toContain("u2"); // members-visible to a signed-in viewer
    expect(ids).not.toContain("u3"); // private, not owned by viewer
    const u2 = body.data.users.find((u) => u.id === "u2");
    expect(u2?.avatarUrl).toBe("/api/profile/media?path=avatars/u2.webp");
  });

  test("missing profile table degrades to 503, never a 500", async () => {
    missingTable = true;
    const res = await fetch(`${baseUrl}/api/mobile/users?q=student`);
    expect(res.status).toBe(503);
  });
});
