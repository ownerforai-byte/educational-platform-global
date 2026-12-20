import express, { type RequestHandler } from "express";
import type { Server } from "node:http";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const store = vi.hoisted(() => {
  const docs = new Map<string, any>();
  const objects = new Map<string, Buffer>();
  let conflict = false;
  const doc = (key: string) => ({
    id: key, get: async () => ({ exists: docs.has(key), data: () => docs.get(key),
      get: (field: string) => docs.get(key)?.[field], updateTime: 1 }),
  });
  const db = {
    collection: () => ({
      doc: (key = "ticket00000000000001") => doc(key),
      where: (field: string, op: string, value: string) => {
        const query = { limit: () => query, get: async () => ({ docs: [...docs].filter(([, row]) =>
          op === "array-contains" ? row[field]?.includes(value) : row[field] === value
        ).map(([id, row]) => ({ id, data: () => row, get: (key: string) => row[key] })) }) };
        return query;
      },
    }),
    runTransaction: (f: any) => {
      const set = (ref: any, row: any) => docs.set(ref.id, row);
      return f({ get: (ref: any) => ref.get(), create: set, set });
    },
    batch: () => {
      let apply: () => void;
      return {
        create: (ref: any, row: any) => { apply = () => docs.set(ref.id, row); },
        update: (ref: any, row: any) => { apply = () => docs.set(ref.id, { ...docs.get(ref.id), ...row }); },
        commit: async () => {
          if (conflict) throw { code: 9 };
          apply();
        },
      };
    },
  };
  return { db, docs, objects, conflict: (value: boolean) => { conflict = value; } };
});
vi.mock("../../src/middleware/auth.js", () => ({
  requireAuth: ((req, res, next) => {
    const id = req.headers.authorization;
    if (!id) return res.sendStatus(401);
    Object.assign(req, { user: { id, fullName: id } });
    next();
  }) as RequestHandler,
  isOwnerAccount: (user: any) => user.id === "owner",
}));
vi.mock("../../src/middleware/rateLimit.js", () => ({ supportRequestLimit: ((_r, _s, next) => next()) as RequestHandler }));
vi.mock("../../src/storage/firebase-admin.js", () => ({ getFirestore: () => store.db }));
vi.mock("../../src/storage/r2.js", () => ({
  isR2StorageActive: () => true,
  r2Upload: async (key: string, body: Buffer) => store.objects.set(key, body),
  r2Download: async (key: string) => ({ buffer: store.objects.get(key) }),
  r2Delete: async (key: string) => store.objects.delete(key),
}));
import router from "../../src/api/social/connections.controller";

let server: Server;
let base: string;
beforeAll(async () => {
  const app = express();
  app.use(express.json(), router);
  server = app.listen(0, "127.0.0.1");
  await new Promise<void>(resolve => server.once("listening", resolve));
  base = "http://127.0.0.1:" + (server.address() as { port: number }).port + "/";
});
afterAll(() => new Promise<void>(resolve => server.close(() => resolve())));
beforeEach(() => { store.docs.clear(); store.objects.clear(); store.conflict(false); });
const call = (user: string, body?: object, path = "") => fetch(base + path, {
  headers: { authorization: user, "content-type": "application/json" },
  method: body ? "POST" : "GET", body: JSON.stringify(body),
});
describe("Verner connections", () => {
  it("requires consent and keeps private messages out of other accounts and public storage", async () => {
    expect((await fetch(base)).status).toBe(401);
    const { code } = await (await call("B")).json();
    const { id } = await (await call("A", { action: "invite", code })).json();
    const send = { action: "send", text: "private revision", challenge: true, id };
    expect((await call("A", send)).status).toBe(404);
    expect((await call("A", { action: "accept", id })).status).toBe(403);
    expect((await call("B", { action: "accept", id })).ok).toBe(true);
    expect((await call("A", send)).ok).toBe(true);
    expect([...store.objects.values()][0].includes("private revision")).toBe(false);
    expect((await call("owner", undefined, id)).status).toBe(404);
    const data = await (await call("B", undefined, id)).json();
    expect(data.messages[0]).toMatchObject({ mine: false, challenge: true, text: send.text });
    expect((await call("B", undefined, id + "?since=" + data.updated)).status).toBe(204);
    store.conflict(true);
    expect((await call("B", send)).status).toBe(409);
    expect(store.objects.size).toBe(1);
    store.conflict(false);
    expect((await call("B", { action: "block", id })).ok).toBe(true);
    expect((await call("A", send)).status).toBe(404);
    expect((await call("A", undefined, id)).status).toBe(404);
  });
  it("limits ticket replies to the requester and support until closed", async () => {
    const { id } = await (await call("A", { action: "ticket", title: "Quiz", text: "Please help" })).json();
    const reply = { action: "send", id, text: "Try again" };
    expect((await call("B", reply)).status).toBe(404);
    expect((await call("B", undefined, id)).status).toBe(404);
    expect((await call("owner", reply)).ok).toBe(true);
    expect(store.objects.size).toBe(1);
    expect((await (await call("A", undefined, id)).json()).messages).toHaveLength(2);
    expect((await call("A", { action: "close", id })).ok).toBe(true);
    expect((await call("owner", reply)).status).toBe(409);
  });
});
