import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, waitFor } from "@testing-library/react";

const mocks = vi.hoisted(() => ({
  session: { user: { id: "u1" } as unknown, isLoading: false },
  pathname: { value: "/home/member" },
  push: vi.fn(),
  toast: vi.fn(),
  pushNotification: vi.fn(),
  registerFcmToken: vi.fn(async (..._args: unknown[]) => ({ ok: true, token: "device-token" })),
  logFcmResult: vi.fn(),
  syncFcmToken: vi.fn(async (..._args: unknown[]) => ({ ok: true, token: "device-token", changed: false })),
  startFcmTokenRefresh: vi.fn((..._args: unknown[]) => () => {}),
  onMessageHandlers: [] as Array<(payload: unknown) => void>,
  onMessageUnsub: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mocks.push }),
  usePathname: () => mocks.pathname.value,
}));
vi.mock("sonner", () => ({ toast: (...args: unknown[]) => mocks.toast(...args) }));
vi.mock("@/lib/notifications", () => ({
  pushNotification: (...args: unknown[]) => mocks.pushNotification(...args),
  inferCategoryFromKind: (kind?: string) =>
    kind && kind.startsWith("account_") ? "account" : "system",
}));
vi.mock("@/providers/auth-provider", () => ({
  useAuth: () => ({ user: mocks.session.user, isLoading: mocks.session.isLoading }),
}));
vi.mock("@/lib/fcm/config", () => ({ isFcmConfigured: () => true }));
vi.mock("@/lib/fcm/firebase-app", () => ({
  getFirebaseMessaging: async () => ({ app: "fake" }),
}));
vi.mock("@/lib/fcm/register-token", () => ({
  registerFcmToken: (...args: unknown[]) => mocks.registerFcmToken(...args),
  syncFcmToken: (...args: unknown[]) => mocks.syncFcmToken(...args),
  logFcmResult: (...args: unknown[]) => mocks.logFcmResult(...args),
}));
vi.mock("@/lib/fcm/token-refresh", () => ({
  startFcmTokenRefresh: (...args: unknown[]) => mocks.startFcmTokenRefresh(...args),
}));
vi.mock("@/lib/fcm/android-native-bridge", () => ({ bindAndroidNativeFcmBridge: vi.fn() }));
vi.mock("@/lib/native-android", () => ({ isAndroidNativeShell: () => false }));
vi.mock("firebase/messaging", () => ({
  onMessage: (_messaging: unknown, handler: (payload: unknown) => void) => {
    mocks.onMessageHandlers.push(handler);
    return mocks.onMessageUnsub;
  },
}));

import { FcmNotificationListener } from "@/lib/fcm/notification-listener";

const LEGACY_PAYLOAD = {
  notification: { title: "Account update", body: "Open your study home." },
  data: { kind: "account_approved", deepLink: "/welcome/approved", userId: "uid-42" },
};

async function renderListenerAndGetHandler() {
  render(<FcmNotificationListener />);
  await waitFor(() => expect(mocks.onMessageHandlers.length).toBeGreaterThan(0));
  return mocks.onMessageHandlers[mocks.onMessageHandlers.length - 1];
}

beforeEach(() => {
  vi.clearAllMocks();
  mocks.session.user = { id: "u1" };
  mocks.session.isLoading = false;
  mocks.pathname.value = "/home/member";
  mocks.onMessageHandlers.length = 0;
  window.history.replaceState({}, "", "/");
});

describe("FCM notification links", () => {
  it("registers and syncs only for a signed-in user", async () => {
    await renderListenerAndGetHandler();
    expect(mocks.registerFcmToken).toHaveBeenCalledWith({ deepLink: "/home/member" });
    expect(mocks.syncFcmToken).toHaveBeenCalledWith({ deepLink: "/home/member" });
    expect(mocks.startFcmTokenRefresh).toHaveBeenCalled();
  });

  it("does not register or sync for a signed-out visitor", async () => {
    mocks.session.user = null;
    await renderListenerAndGetHandler();
    expect(mocks.registerFcmToken).not.toHaveBeenCalled();
    expect(mocks.syncFcmToken).not.toHaveBeenCalled();
    expect(mocks.startFcmTokenRefresh).not.toHaveBeenCalled();
  });

  it.each(["/welcome/approved", "/welcome/rejected", "/welcome/pending", "/welcome/denied"])(
    "normalizes the retired link %s to the member home",
    async (deepLink) => {
      const handler = await renderListenerAndGetHandler();
      handler({
        notification: LEGACY_PAYLOAD.notification,
        data: { ...LEGACY_PAYLOAD.data, deepLink },
      });
      expect(mocks.pushNotification).toHaveBeenCalledWith(
        expect.objectContaining({ href: "/home/member" }),
      );
      const options = mocks.toast.mock.calls[0][1] as { action: { onClick: () => void } };
      options.action.onClick();
      expect(mocks.push).toHaveBeenCalledWith("/home/member");
      expect(mocks.toast).toHaveBeenCalled();
    },
  );

  it("never auto-navigates or rewrites session state when a message arrives", async () => {
    const handler = await renderListenerAndGetHandler();
    handler(LEGACY_PAYLOAD);
    await waitFor(() => expect(mocks.toast).toHaveBeenCalled());
    expect(mocks.push).not.toHaveBeenCalled();
    expect(window.localStorage.length).toBe(0);
  });

  it("uses the member home when the payload has no link", async () => {
    const handler = await renderListenerAndGetHandler();
    handler({ notification: LEGACY_PAYLOAD.notification, data: { kind: "quiz_completed" } });
    expect(mocks.pushNotification).toHaveBeenCalledWith(expect.objectContaining({ href: "/home/member" }));
  });

  it.each([
    ["https://evil.example/x?y=1#z", "/x?y=1#z"],
    ["//evil.example/path", "/evil.example/path"],
    ["javascript:alert(1)", "/javascript:alert(1)"],
  ])("keeps payload link %s same-origin", async (deepLink, expected) => {
    const handler = await renderListenerAndGetHandler();
    handler({ data: { deepLink } });
    expect(mocks.pushNotification).toHaveBeenCalledWith(expect.objectContaining({ href: expected }));
  });

  it("survives malformed payloads and failing notification extras", async () => {
    const handler = await renderListenerAndGetHandler();
    mocks.pushNotification.mockImplementation(() => {
      throw new Error("inbox down");
    });
    mocks.toast.mockImplementation(() => {
      throw new Error("toast down");
    });
    expect(() => handler({})).not.toThrow();
    expect(() => handler(LEGACY_PAYLOAD)).not.toThrow();
    expect(() => handler({ data: { metadata: "not-json" } })).not.toThrow();
  });
});
