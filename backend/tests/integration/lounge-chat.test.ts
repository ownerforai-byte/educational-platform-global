import express from "express";
import type { Server } from "node:http";
import type { NextFunction, Request, Response } from "express";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
vi.mock("../../src/middleware/auth", () => ({
  requireAuth: (req: Request, res: Response, next: NextFunction) => {
    if (req.headers.authorization !== "Bearer test") {
      res.sendStatus(401);
      return;
    }
    Object.assign(req, { user: { id: "account-123", email: "student@example.com", fullName: "Test Student" } });
    next();
  },
}));
const lounge = vi.hoisted(() => {
  const store = new Map<string, Record<string, unknown>>();
  let auto = 0;
  const query = (path: string, cap: number) => ({
    limit: (n: number) => query(path, n),
    orderBy: () => query(path, cap),
    get: async () => ({
      docs: [...store.entries()]
        .filter(([key]) => key.startsWith(`${path}/`))
        .slice(0, cap)
        .map(([key, value]) => ({ id: key.split("/").pop(), data: () => value })),
    }),
  });
  const collection = (path: string) => ({
    doc: (id: string) => ({
      path: `${path}/${id}`,
      collection: (name: string) => collection(`${path}/${id}/${name}`),
      set: async (value: Record<string, unknown>) => void store.set(`${path}/${id}`, value),
      get: async () => ({ exists: store.has(`${path}/${id}`), data: () => store.get(`${path}/${id}`) }),
    }),
    add: async (value: Record<string, unknown>) => {
      const id = `msg-${++auto}`;
      store.set(`${path}/${id}`, value);
      return { id };
    },
    limit: (n: number) => query(path, n),
    orderBy: () => query(path, Number.MAX_SAFE_INTEGER),
  });
  return { store, db: { collection } };
});
vi.mock("../../src/storage/firebase-admin", () => ({
  getFirestore: () => lounge.db,
  getFirestoreFieldValue: () => ({ serverTimestamp: () => "__server_ts__", increment: (n: number) => n }),
}));
import router from "../../src/api/social/lounge.controller";
let server: Server; let base: string;
beforeAll(async () => {
  const app = express(); app.use(express.json());
  app.use("/api/mobile/lounge", router);
  server = app.listen(0, "127.0.0.1");
  await new Promise<void>(resolve => server.once("listening", resolve));
  base = `http://127.0.0.1:${(server.address() as { port: number }).port}/api/mobile/lounge`;
});
afterAll(() => new Promise<void>((resolve, reject) => server.close(err => (err ? reject(err) : resolve()))));
beforeEach(() => lounge.store.clear());
const auth = { Authorization: "Bearer test" };
describe("lounge chat", () => {
  it("requires authentication", async () => {
    expect((await fetch(`${base}/messages`)).status).toBe(401);
    const post = await fetch(`${base}/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: "Hello" }),
    });
    expect(post.status).toBe(401);
  });
  it("lists messages oldest-first, dropping blank text", async () => {
    lounge.store.set("realtime_chats/lobby/messages/a", { senderId: "u1", text: "second", createdAt: "2026-12-20T10:00:01.000Z" });
    lounge.store.set("realtime_chats/lobby/messages/b", { senderId: "u2", text: "first", createdAt: { seconds: 1766225800 } });
    lounge.store.set("realtime_chats/lobby/messages/c", { senderId: "u3", text: "   ", createdAt: "2026-12-20T10:00:02.000Z" });
    const response = await fetch(`${base}/messages`, { headers: auth });
    expect(response.status).toBe(200);
    const body = (await response.json()) as { data: { messages: Array<{ text: string }> } };
    expect(body.data.messages.map(m => m.text)).toEqual(["first", "second"]);
  });
  it("sends a message with the verified sender identity", async () => {
    const response = await fetch(`${base}/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...auth },
      body: JSON.stringify({ text: "  Hello lobby  " }),
    });
    expect(response.status).toBe(201);
    const stored = [...lounge.store.entries()].find(([key]) => key.startsWith("realtime_chats/lobby/messages/"))![1];
    expect(stored.senderId).toBe("account-123");
    expect(stored.senderName).toBe("Test Student");
    expect(stored.text).toBe("Hello lobby");
    expect(stored.createdAt).toBe("__server_ts__");
  });
  it.each([{ text: "" }, { text: "   " }, { text: "x".repeat(2001) }, { text: "ok", senderId: "spoofed" }])("rejects invalid payload %#", async body => {
    const response = await fetch(`${base}/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...auth },
      body: JSON.stringify(body),
    });
    expect(response.status).toBe(400);
    expect(lounge.store.size).toBe(0);
  });
});
