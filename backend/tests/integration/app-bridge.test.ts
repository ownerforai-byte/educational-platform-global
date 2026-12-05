import express from "express";
import cookieParser from "cookie-parser";
import { afterAll, beforeAll, beforeEach, describe, expect, test, vi } from "vitest";

const verifyMock = vi.hoisted(() => vi.fn());

vi.mock("../../src/auth/token-verify.js", () => ({
  verifyAccessToken: verifyMock,
}));

vi.mock("../../src/storage/firebase-admin.js", async () => {
  const actual = await vi.importActual<typeof import("../../src/storage/firebase-admin.js")>(
    "../../src/storage/firebase-admin.js",
  );
  return {
    ...actual,
    getFirestore: () => null,
  };
});

import authRouter, { sanitizeBridgeNextPath } from "../../src/api/auth/auth.controller.js";
import { SESSION_COOKIE } from "../../src/middleware/auth.js";

let server: ReturnType<express.Express["listen"]>;
let baseUrl = "";

beforeAll(async () => {
  const app = express();
  app.use(express.json());
  app.use(cookieParser());
  app.use("/api/auth", authRouter);
  await new Promise<void>((resolve) => {
    server = app.listen(0, () => {
      const addr = server.address();
      const port = addr && typeof addr === "object" ? addr.port : 0;
      baseUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });
});

afterAll(async () => {
  await new Promise<void>((resolve) => server.close(() => resolve()));
});

beforeEach(() => {
  vi.clearAllMocks();
});

describe("App-to-Web Authenticated Bridge", () => {
  test("sanitizeBridgeNextPath rejects protocol-relative or external URLs", () => {
    expect(sanitizeBridgeNextPath("/pdfs")).toBe("/pdfs");
    expect(sanitizeBridgeNextPath("/class-11-notes/physics")).toBe("/class-11-notes/physics");
    expect(sanitizeBridgeNextPath("https://evil.example/steal")).toBe("/home");
    expect(sanitizeBridgeNextPath("//evil.example/steal")).toBe("/home");
    expect(sanitizeBridgeNextPath("javascript:alert(1)")).toBe("/home");
    expect(sanitizeBridgeNextPath("/\\evil")).toBe("/home");
  });

  test("rejects unauthenticated requests to /app-bridge-token with 401", async () => {
    const res = await fetch(`${baseUrl}/api/auth/app-bridge-token`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ next: "/pdfs" }),
    });
    expect(res.status).toBe(401);
  });

  test("mints a single-use bridge code, sets the session cookie on GET, and rejects replay", async () => {
    verifyMock.mockResolvedValue({
      id: "uid-pro-1",
      email: "student@example.com",
      fullName: "Pro Student",
      providerIds: ["google.com"],
    });

    const mintRes = await fetch(`${baseUrl}/api/auth/app-bridge-token`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer firebase-pro-token",
      },
      body: JSON.stringify({ next: "/pdfs/read?src=/pdfs/meiosis.pdf" }),
    });

    expect(mintRes.status).toBe(200);
    const mintBody = (await mintRes.json()) as {
      code: string;
      bridgeUrl: string;
      expiresInSec: number;
    };
    expect(mintBody.code).toMatch(/^[a-f0-9]{64}$/);
    expect(mintBody.bridgeUrl).toContain(`/api/auth/app-bridge?code=${mintBody.code}`);
    expect(mintBody.expiresInSec).toBe(90);

    // First consumption: sets session cookie and 302-redirects to destination
    const redeemRes = await fetch(
      `${baseUrl}/api/auth/app-bridge?code=${mintBody.code}&next=${encodeURIComponent("/pdfs/read?src=/pdfs/meiosis.pdf")}`,
      { redirect: "manual" },
    );
    expect(redeemRes.status).toBe(302);
    expect(redeemRes.headers.get("location")).toBe("/pdfs/read?src=/pdfs/meiosis.pdf");
    const setCookie = redeemRes.headers.get("set-cookie") ?? "";
    expect(setCookie).toContain(`${SESSION_COOKIE}=firebase-pro-token`);

    // Second consumption (single-use replay): redirects without setting session cookie
    const replayRes = await fetch(
      `${baseUrl}/api/auth/app-bridge?code=${mintBody.code}&next=/pdfs`,
      { redirect: "manual" },
    );
    expect(replayRes.status).toBe(302);
    expect(replayRes.headers.get("set-cookie")).toBeNull();
  });
});
