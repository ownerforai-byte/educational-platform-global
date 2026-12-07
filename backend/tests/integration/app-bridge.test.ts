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

describe("Web-to-App Handoff Code (VN1)", () => {
  const mintWebCode = async (path: string): Promise<{ code: string; deepLink: string }> => {
    verifyMock.mockResolvedValue({
      id: "uid-plus-1",
      email: "plus@example.com",
      fullName: "Plus Student",
      providerIds: ["google.com"],
    });
    const res = await fetch(`${baseUrl}/api/auth/web-app-bridge-token`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer firebase-plus-token",
      },
      body: JSON.stringify({ path }),
    });
    expect(res.status).toBe(200);
    return (await res.json()) as { code: string; deepLink: string };
  };

  const redeem = (code: unknown) =>
    fetch(`${baseUrl}/api/auth/web-app-bridge-code`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code }),
    });

  test("mints a self-describing VN1.w2a code and redeems it once", async () => {
    const { code, deepLink } = await mintWebCode("/formulas/physics/kinematics");
    // The link itself identifies sender → receiver and expiry: no lookup needed.
    expect(code).toMatch(/^VN1\.w2a\.[0-9a-z]+\.[a-f0-9]{16}\.[a-f0-9]{24}$/);
    expect(deepLink).toBe(`rn://app/open?code=${encodeURIComponent(code)}`);

    const first = await redeem(code);
    expect(first.status).toBe(200);
    const body = (await first.json()) as { ok: boolean; path: string; tier: string };
    expect(body.ok).toBe(true);
    expect(body.path).toBe("/formulas/physics/kinematics");
    expect(typeof body.tier).toBe("string");

    // Single use: a replay is refused.
    const replay = await redeem(code);
    expect(replay.status).toBe(410);
  });

  test("rejects malformed, foreign or forged codes without touching the store", async () => {
    for (const bad of [
      "not-a-code",
      "VN1.a2w.abc.0123456789abcdef.0123456789abcdef01234567",
      "VN1.w2a.zzz.0123456789abcdef.0123456789abcdef01234567",
      "VN2.w2a.abc.0123456789abcdef.0123456789abcdef01234567",
    ]) {
      const res = await redeem(bad);
      expect(res.status, bad).toBe(410);
      const body = (await res.json()) as { ok: boolean };
      expect(body.ok).toBe(false);
    }
  });

  test("a tampered MAC (path swapped in the record) fails the signed check", async () => {
    const { code } = await mintWebCode("/formulas/chemistry");
    // Flip one hex digit of the MAC: shape stays valid, signature does not.
    const parts = code.split(".");
    parts[4] = (parts[4][0] === "0" ? "1" : "0") + parts[4].slice(1);
    const res = await redeem(parts.join("."));
    expect(res.status).toBe(410);
  });

  test("sanitises the destination path at mint time", async () => {
    const { code } = await mintWebCode("https://evil.example/steal");
    const res = await redeem(code);
    const body = (await res.json()) as { path: string };
    expect(body.path).toBe("/home");
  });
});
