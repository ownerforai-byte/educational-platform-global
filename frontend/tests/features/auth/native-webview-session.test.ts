import { afterEach, describe, expect, it, vi } from "vitest";
import { ensureSession } from "@/lib/api/auth";
import { readNativeBridgeUser, requestNativeFreshToken } from "@/lib/native-android";

describe("Android WebView native session handoff", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    delete window.RnNativeAuth;
  });

  it("reads non-secret native user metadata from RnNativeAuth", () => {
    window.RnNativeAuth = {
      isSignedIn: () => true,
      getNativeUserId: () => "uid-app-123",
      getNativeUserJson: () =>
        JSON.stringify({
          id: "uid-app-123",
          email: "student@example.com",
          fullName: "Student One",
          role: "member",
          plan: "member",
          credits: 50,
          creditsLimit: 100,
          premiumStatus: false,
        }),
    };

    const user = readNativeBridgeUser();
    expect(user).toMatchObject({
      id: "uid-app-123",
      email: "student@example.com",
      fullName: "Student One",
      role: "member",
    });
  });

  it("requests a fresh native token when /api/auth/me rejects an expired cookie", async () => {
    const requestFreshToken = vi.fn(() => {
      queueMicrotask(() => {
        window.dispatchEvent(new CustomEvent("rn-native-token", { detail: { ok: true } }));
      });
    });

    window.RnNativeAuth = {
      isSignedIn: () => true,
      requestFreshToken,
    };

    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ error: "Unauthorized" }), {
          status: 401,
          headers: { "Content-Type": "application/json" },
        }),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            user: {
              id: "uid-app-123",
              email: "student@example.com",
              fullName: "Student One",
              role: "member",
            },
          }),
          {
            status: 200,
            headers: { "Content-Type": "application/json" },
          },
        ),
      );

    const sessionUser = await ensureSession();
    expect(requestFreshToken).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(sessionUser).toMatchObject({
      id: "uid-app-123",
      email: "student@example.com",
    });
  });

  it("resolves false cleanly when RnNativeAuth is absent", async () => {
    expect(await requestNativeFreshToken(50)).toBe(false);
  });
});
