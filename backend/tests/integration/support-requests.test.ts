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
    Object.assign(req, { user: { id: req.header("x-test-user") || "account-123", email: "student@example.com" } });
    next();
  },
}));
vi.mock("../../src/utils/mailer", () => ({ sendMail: vi.fn() }));
const queue = vi.hoisted(() => {
  const store = new Map<string, Record<string, unknown>>();
  let auto = 0;
  const ref = (path: string) => ({
    path,
    id: path.split("/").pop(),
    get: async () => ({ data: () => store.get(path) }),
    set: async (value: Record<string, unknown>, options?: { merge?: boolean }) => {
      const prev = options?.merge ? store.get(path) ?? {} : {};
      store.set(path, { ...prev, ...value });
    },
  });
  const db = {
    collection: (name: string) => ({
      doc: (id: string) => ref(`${name}/${id}`),
      add: async (value: Record<string, unknown>) => {
        const id = `auto-${++auto}`;
        store.set(`${name}/${id}`, value);
        return { id };
      },
    }),
    runTransaction: async (fn: (tx: unknown) => Promise<number>) =>
      fn({
        get: async (r: { path: string }) => ({ data: () => store.get(r.path) }),
        set: (r: { path: string }, value: Record<string, unknown>, options?: { merge?: boolean }) => {
          const prev = options?.merge ? store.get(r.path) ?? {} : {};
          store.set(r.path, { ...prev, ...value });
        },
      }),
  };
  return { store, db };
});
vi.mock("../../src/storage/firebase-admin", () => ({ getFirestore: () => queue.db }));
import router from "../../src/api/platform/support.controller";
import { sendMail } from "../../src/utils/mailer";
import { rateLimit, resetRateLimits } from "../../src/middleware/rateLimit";
let server: Server; let base: string;
beforeAll(async () => {
  const app = express(); app.use(express.json()); app.use(rateLimit);
  app.use("/api/user/support-requests", router);
  server = app.listen(0, "127.0.0.1");
  await new Promise<void>(resolve => server.once("listening", resolve));
  base = `http://127.0.0.1:${(server.address() as { port: number }).port}/api/user/support-requests`;
});
afterAll(() => new Promise<void>((resolve, reject) => server.close(err => err ? reject(err) : resolve())));
beforeEach(() => { resetRateLimits(); vi.mocked(sendMail).mockReset(); queue.store.clear(); });
const post = (body: unknown, auth = true) => fetch(base, {
  method: "POST",
  headers: { "Content-Type": "application/json", ...(auth ? { Authorization: "Bearer test" } : {}) },
  body: JSON.stringify(body),
});
describe("support delivery", () => {
  it("requires authentication", async () => {
    expect((await post({ kind: "ai_report", message: "Unsafe AI answer" }, false)).status).toBe(401);
    expect(sendMail).not.toHaveBeenCalled();
  });
  it.each(["account_deletion", "ai_report"])("delivers %s with trusted account identity and escaped content", async kind => {
    vi.mocked(sendMail).mockResolvedValue({ sent: true });
    const response = await post({ kind, message: "<script>unsafe</script>" });
    expect(response.status).toBe(202);
    const result = await response.json() as { message: string };
    expect(result.message).toBe(kind === "account_deletion"
      ? "Your account deletion request was delivered to support for review. Identity verification is required before deletion."
      : "Your AI content report was delivered to support for review.");
    const payload = vi.mocked(sendMail).mock.calls[0][0];
    expect(payload.to).toBe("ravikisan1814@gmail.com");
    expect(payload.text).toContain("Account: account-123");
    expect(payload.html).toContain("&lt;script&gt;");
    expect(payload.html).not.toContain("<script>");
  });
  it.each([{ sent: false, skipped: true }, { sent: false, error: "private provider error" }])("rejects failed delivery", async result => {
    vi.mocked(sendMail).mockResolvedValue(result);
    const response = await post({ kind: "ai_report", message: "Unsafe AI content" });
    expect(response.status).toBe(503);
    expect(await response.text()).not.toContain("private provider error");
  });
  it("delivers feedback with category and rating to the owner inbox", async () => {
    vi.mocked(sendMail).mockResolvedValue({ sent: true });
    const response = await post({
      kind: "feedback",
      message: "Please add more class 9 physics practice sets.",
      category: "Suggest a topic",
      rating: 4,
    });
    expect(response.status).toBe(202);
    const result = (await response.json()) as { message: string };
    expect(result.message).toContain("under queue (No. 1)");
    const payload = vi.mocked(sendMail).mock.calls[0][0];
    expect(payload.to).toBe("ravikisan1814@gmail.com");
    expect(payload.subject).toBe("Feedback #1: Suggest a topic");
    expect(payload.text).toContain("Rating: 4/5");
    expect(payload.text).toContain("Category: Suggest a topic");
    expect(payload.text).toContain("Account: account-123");
  });
  it("queues feedback with a running number and marks it forwarded", async () => {
    vi.mocked(sendMail).mockResolvedValue({ sent: true });
    const first = await post({ kind: "feedback", message: "First feedback message", category: "Bug report", rating: 5 });
    expect(first.status).toBe(202);
    expect(((await first.json()) as { message: string }).message).toContain("under queue (No. 1)");
    const second = await post({ kind: "feedback", message: "Second feedback message" });
    expect(((await second.json()) as { message: string }).message).toContain("under queue (No. 2)");

    const queued = [...queue.store.entries()].filter(
      ([path]) => path.startsWith("feedback_queue/") && !path.includes("_counters"),
    );
    expect(queued).toHaveLength(2);
    const doc = queued[0][1] as Record<string, unknown>;
    expect(doc.number).toBe(1);
    expect(doc.status).toBe("forwarded");
    expect(doc.accountEmail).toBe("student@example.com");
    expect(doc.confirmationSent).toBe(false);
    expect(vi.mocked(sendMail).mock.calls[0][0].subject).toContain("Feedback #1");
  });
  it("marks the queue record failed when forwarding fails", async () => {
    vi.mocked(sendMail).mockResolvedValue({ sent: false, skipped: true });
    const response = await post({ kind: "feedback", message: "Feedback that cannot be mailed" });
    expect(response.status).toBe(503);
    const doc = [...queue.store.entries()].find(([path]) => path.startsWith("feedback_queue/"))![1] as Record<string, unknown>;
    expect(doc.status).toBe("failed");
  });
  it("confirms to the sender only with the shared cron key", async () => {
    process.env.COMMUNITY_BOT_CRON_KEY = "test-cron-key";
    vi.mocked(sendMail).mockResolvedValue({ sent: true });
    try {
      const unauth = await fetch(`${base}/confirm`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ number: 1, to: "student@example.com" }),
      });
      expect(unauth.status).toBe(401);
      const ok = await fetch(`${base}/confirm`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-community-bot-cron-key": "test-cron-key" },
        body: JSON.stringify({ number: 1, to: "student@example.com" }),
      });
      expect(ok.status).toBe(202);
      const payload = vi.mocked(sendMail).mock.calls[0][0];
      expect(payload.to).toBe("student@example.com");
      expect(payload.subject).toContain("successfully received");
    } finally {
      delete process.env.COMMUNITY_BOT_CRON_KEY;
    }
  });
  it.each([{ kind: "invalid", message: "Test report message" }, { kind: "ai_report", message: "short" }, { kind: "ai_report", message: "x".repeat(4001) }, { kind: "ai_report", message: "Test report message", userId: "spoofed" }, { kind: "feedback", message: "Valid feedback message", rating: 6 }])("rejects invalid payload", async body => {
    expect((await post(body)).status).toBe(400); expect(sendMail).not.toHaveBeenCalled();
  });
  it("does not let anonymous traffic exhaust an account support budget", async () => {
    vi.mocked(sendMail).mockResolvedValue({ sent: true });
    for (let i = 0; i < 5; i++) expect((await post({ kind: "ai_report", message: "Unsafe AI content" }, false)).status).toBe(401);
    expect((await post({ kind: "account_deletion", message: "Please delete my data" })).status).toBe(202);
  });
  it("limits support mail independently", async () => {
    vi.mocked(sendMail).mockResolvedValue({ sent: true });
    for (let i = 0; i < 5; i++) expect((await post({ kind: "ai_report", message: "Unsafe AI content" })).status).toBe(202);
    expect((await post({ kind: "ai_report", message: "Unsafe AI content" })).status).toBe(429);
    expect(sendMail).toHaveBeenCalledTimes(5);
    const secondAccount = await fetch(base, { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer test", "x-test-user": "other-account" }, body: JSON.stringify({ kind: "account_deletion", message: "Please delete my account" }) });
    expect(secondAccount.status).toBe(202);
  });
});
