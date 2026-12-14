import express from "express";
import { afterAll, afterEach, beforeAll, describe, expect, test } from "vitest";
import type { Server } from "node:http";

/**
 * GET /api/mobile/android-version — the native Android update prompt's
 * endpoint (android-native/.../core/update/AppUpdateChecker.kt).
 *
 * Pins: the { ok, data } envelope, unauthenticated access (pre-login
 * cold-start call), the safe no-op default (latestVersionCode <= 58,
 * forceUpdate false, blank downloadUrl, null message — no spurious
 * prompt when nothing is configured), env passthrough (incl. the force
 * flag), malformed-env fallback, and the public cache convention shared
 * with /api/mobile/home.
 *
 * The route reads `process.env` per request, so each test mocks env and
 * requests afterwards; originals are restored after every test.
 */
import mobileRouter from "../../src/api/mobile";
import { mobileAndroidVersionResponseSchema } from "../../src/api/contracts/public-schemas.js";

const app = express();
app.use("/api/mobile", mobileRouter);

const ENV_KEYS = [
  "ANDROID_LATEST_VERSION_CODE",
  "ANDROID_FORCE_UPDATE",
  "ANDROID_DOWNLOAD_URL",
  "ANDROID_UPDATE_MESSAGE",
] as const;

let server: Server;
let baseUrl: string;
let savedEnv: Record<string, string | undefined> = {};

beforeAll(async () => {
  await new Promise<void>((resolve) => {
    server = app.listen(0, "127.0.0.1", resolve);
  });
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("no port");
  baseUrl = `http://127.0.0.1:${address.port}`;
});

afterAll(async () => {
  await new Promise((resolve) => server?.close(resolve));
});

afterEach(() => {
  for (const key of ENV_KEYS) {
    if (savedEnv[key] === undefined) delete process.env[key];
    else process.env[key] = savedEnv[key];
  }
  savedEnv = {};
});

/** Snapshot then clear the route's env vars so each test starts unset. */
function clearAndroidVersionEnv() {
  savedEnv = {};
  for (const key of ENV_KEYS) {
    savedEnv[key] = process.env[key];
    delete process.env[key];
  }
}

async function getAndroidVersion() {
  const res = await fetch(`${baseUrl}/api/mobile/android-version`);
  return { res, body: (await res.json()) as unknown };
}

describe("GET /api/mobile/android-version", () => {
  test("serves the safe no-op default when no env is configured (unauthenticated)", async () => {
    clearAndroidVersionEnv();
    // No Authorization header: the client calls this pre-login at cold start.
    const { res, body } = await getAndroidVersion();
    expect(res.status).toBe(200);
    expect(res.headers.get("x-mobile-api-version")).toBe("1");
    const parsed = mobileAndroidVersionResponseSchema.parse(body);
    expect(parsed).toEqual({
      ok: true,
      data: {
        latestVersionCode: 58,
        forceUpdate: false,
        downloadUrl: "",
        message: null,
      },
    });
    // The no-op guarantee the client relies on: never newer than shipped.
    expect(parsed.data.latestVersionCode).toBeLessThanOrEqual(58);
  });

  test("passes configured env values through (incl. force flag)", async () => {
    clearAndroidVersionEnv();
    process.env.ANDROID_LATEST_VERSION_CODE = "60";
    process.env.ANDROID_FORCE_UPDATE = "true";
    process.env.ANDROID_DOWNLOAD_URL =
      "https://play.google.com/store/apps/details?id=com.ravikisan.platform";
    process.env.ANDROID_UPDATE_MESSAGE = "  Please update to continue  ";
    const { res, body } = await getAndroidVersion();
    expect(res.status).toBe(200);
    expect(mobileAndroidVersionResponseSchema.parse(body)).toEqual({
      ok: true,
      data: {
        latestVersionCode: 60,
        forceUpdate: true,
        downloadUrl:
          "https://play.google.com/store/apps/details?id=com.ravikisan.platform",
        message: "Please update to continue",
      },
    });
  });

  test("accepts the repo truthy set for ANDROID_FORCE_UPDATE", async () => {
    clearAndroidVersionEnv();
    process.env.ANDROID_LATEST_VERSION_CODE = "61";
    process.env.ANDROID_DOWNLOAD_URL = "https://example.com/app.apk";
    for (const raw of ["1", "TRUE", "yes"]) {
      process.env.ANDROID_FORCE_UPDATE = raw;
      const { body } = await getAndroidVersion();
      expect(mobileAndroidVersionResponseSchema.parse(body).data.forceUpdate).toBe(true);
    }
    process.env.ANDROID_FORCE_UPDATE = "false";
    const { body } = await getAndroidVersion();
    expect(mobileAndroidVersionResponseSchema.parse(body).data.forceUpdate).toBe(false);
  });

  test("malformed env degrades to the safe no-op instead of erroring", async () => {
    clearAndroidVersionEnv();
    process.env.ANDROID_LATEST_VERSION_CODE = "not-a-number";
    process.env.ANDROID_FORCE_UPDATE = "perhaps";
    process.env.ANDROID_DOWNLOAD_URL = "not a url";
    process.env.ANDROID_UPDATE_MESSAGE = "   ";
    const { res, body } = await getAndroidVersion();
    expect(res.status).toBe(200);
    expect(mobileAndroidVersionResponseSchema.parse(body)).toEqual({
      ok: true,
      data: {
        latestVersionCode: 58,
        forceUpdate: false,
        downloadUrl: "",
        message: null,
      },
    });
  });

  test("is publicly cacheable like /api/mobile/home", async () => {
    clearAndroidVersionEnv();
    const { res } = await getAndroidVersion();
    expect(res.headers.get("cache-control")).toBe("public, max-age=300");
  });
});
