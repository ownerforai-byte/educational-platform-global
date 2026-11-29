import { describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import vm from "node:vm";

const SW_SOURCE = readFileSync(path.resolve("public/firebase-messaging-sw.js"), "utf8");

const LEGACY_PAYLOAD = {
  notification: { title: "Account update", body: "Open your study home." },
  data: { kind: "account_approved", deepLink: "/welcome/approved", userId: "uid-42" },
};

type ShownNotification = { title: string; options: Record<string, unknown> };
type SwHarness = {
  shown: ShownNotification[];
  backgroundHandler: ((payload: unknown) => unknown) | null;
  listeners: Record<string, Array<(event: unknown) => void>>;
  openClients: Array<{ navigate: ReturnType<typeof vi.fn>; focus: ReturnType<typeof vi.fn> }>;
  client: { navigate: ReturnType<typeof vi.fn>; focus: ReturnType<typeof vi.fn> };
  openWindow: ReturnType<typeof vi.fn>;
};

function loadServiceWorker(withConfig: boolean): SwHarness {
  const shown: ShownNotification[] = [];
  const listeners: Record<string, Array<(event: unknown) => void>> = {};
  const client = { navigate: vi.fn(() => Promise.resolve()), focus: vi.fn(() => Promise.resolve()) };
  const openClients = [client];
  const openWindow = vi.fn(() => Promise.resolve());
  let backgroundHandler: ((payload: unknown) => unknown) | null = null;
  const cfgParam = withConfig
    ? Buffer.from(
        JSON.stringify({ apiKey: "k", projectId: "p", appId: "a", messagingSenderId: "s" }),
      ).toString("base64url")
    : null;

  const sandbox = {
    importScripts: () => undefined,
    URL,
    atob: (value: string) => Buffer.from(value, "base64").toString("binary"),
    btoa: (value: string) => Buffer.from(value, "binary").toString("base64"),
    console: { error: () => undefined, log: () => undefined },
    firebase: {
      initializeApp: () => undefined,
      messaging: () => ({
        onBackgroundMessage: (handler: (payload: unknown) => unknown) => {
          backgroundHandler = handler;
        },
      }),
    },
    self: {
      location: {
        href: cfgParam
          ? `https://app.test/firebase-messaging-sw.js?cfg=${cfgParam}`
          : "https://app.test/firebase-messaging-sw.js",
      },
      registration: {
        showNotification: (title: string, options: Record<string, unknown>) => {
          shown.push({ title, options });
          return Promise.resolve();
        },
      },
      addEventListener: (type: string, handler: (event: unknown) => void) => {
        (listeners[type] ??= []).push(handler);
      },
    },
    clients: { matchAll: async () => openClients, openWindow },
  };

  vm.runInNewContext(SW_SOURCE, sandbox, { filename: "firebase-messaging-sw.js" });
  return { shown, backgroundHandler, listeners, openClients, client, openWindow };
}

async function clickNotification(harness: SwHarness, index = 0): Promise<void> {
  const shown = harness.shown[index];
  const handler = harness.listeners["notificationclick"]?.[0];
  expect(handler).toBeTypeOf("function");
  let waited: Promise<unknown> = Promise.resolve();
  handler({
    notification: { close: vi.fn(), data: shown.options.data },
    waitUntil: (promise: Promise<unknown>) => {
      waited = promise;
    },
  });
  await waited;
}

describe("firebase-messaging-sw notification links", () => {
  it("normalizes legacy links when building the background notification", async () => {
    const harness = loadServiceWorker(true);
    await (harness.backgroundHandler as (payload: unknown) => Promise<unknown>)(LEGACY_PAYLOAD);
    expect(harness.shown).toHaveLength(1);
    expect(harness.shown[0].title).toBe("Account update");
    expect(harness.shown[0].options.body).toBe("Open your study home.");
    expect(harness.shown[0].options.data).toMatchObject({
      deepLink: "/welcome/approved",
      url: "/home/member",
    });
  });

  it("opens an existing client at the member home for a legacy click", async () => {
    const harness = loadServiceWorker(true);
    await (harness.backgroundHandler as (payload: unknown) => Promise<unknown>)(LEGACY_PAYLOAD);
    await clickNotification(harness);
    expect(harness.client.navigate).toHaveBeenCalledWith("/home/member");
    expect(harness.client.focus).toHaveBeenCalled();
  });

  it("opens a new window at the member home when no client exists", async () => {
    const harness = loadServiceWorker(true);
    await (harness.backgroundHandler as (payload: unknown) => Promise<unknown>)(LEGACY_PAYLOAD);
    harness.openClients.length = 0;
    await clickNotification(harness);
    expect(harness.openWindow).toHaveBeenCalledWith("/home/member");
  });

  it("normalizes the same link in the raw push fallback", async () => {
    const harness = loadServiceWorker(false);
    const pushHandler = harness.listeners["push"]?.[0];
    let waited: Promise<unknown> = Promise.resolve();
    pushHandler({
      data: { json: () => LEGACY_PAYLOAD },
      waitUntil: (promise: Promise<unknown>) => {
        waited = promise;
      },
    });
    await waited;
    expect(harness.shown).toHaveLength(1);
    expect(harness.shown[0].options.data).toMatchObject({ url: "/home/member" });
  });

  it.each(["/welcome/rejected", "/welcome/pending", "/welcome/denied"])(
    "normalizes legacy click data %s",
    async (deepLink) => {
      const harness = loadServiceWorker(true);
      await (harness.backgroundHandler as (payload: unknown) => Promise<unknown>)({
        data: { deepLink },
      });
      await clickNotification(harness);
      expect(harness.client.navigate).toHaveBeenCalledWith("/home/member");
    },
  );

  it("keeps absolute payload links on the application origin", async () => {
    const harness = loadServiceWorker(true);
    await (harness.backgroundHandler as (payload: unknown) => Promise<unknown>)({
      data: { deepLink: "https://evil.example/notes?unit=1#top" },
    });
    await clickNotification(harness);
    expect(harness.client.navigate).toHaveBeenCalledWith("/notes?unit=1#top");
  });

  it("lets the ready SDK own push events", () => {
    const harness = loadServiceWorker(true);
    harness.listeners["push"]?.[0]({
      data: { json: () => LEGACY_PAYLOAD },
      waitUntil: (promise: Promise<unknown>) => void promise,
    });
    expect(harness.shown).toHaveLength(0);
  });
});
