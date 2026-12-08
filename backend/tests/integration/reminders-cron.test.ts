import express from "express";
import { afterAll, beforeAll, beforeEach, describe, expect, test, vi } from "vitest";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";

/**
 * POST /api/community/cron/reminders — the scheduled study-reminder / streak
 * push. Cron-key guarded; per user it reads the synced /settings preferences
 * from user_state and dispatches through the notification rules.
 */

interface Row {
  [key: string]: unknown;
}

const state = {
  tokens: [] as Row[],
  userState: [] as Row[],
  journey: [] as Row[],
};

vi.mock("../../src/db/supabase", () => {
  function builder(table: string) {
    const filters: Array<(row: Row) => boolean> = [];
    let inFilter: { field: string; values: unknown[] } | null = null;
    let maxRows: number | undefined;
    const source = () =>
      table === "fcm_tokens" ? state.tokens : table === "user_state" ? state.userState : table === "user_journey" ? state.journey : [];
    const api = {
      select() {
        return api;
      },
      eq(field: string, value: unknown) {
        filters.push((row) => row[field] === value);
        return api;
      },
      in(field: string, values: unknown[]) {
        inFilter = { field, values };
        return api;
      },
      limit(n: number) {
        maxRows = n;
        return api;
      },
      then(resolve: (v: unknown) => void) {
        let rows = source().filter((row) => filters.every((f) => f(row)));
        if (inFilter) rows = rows.filter((row) => inFilter!.values.includes(row[inFilter!.field]));
        resolve({ data: (maxRows !== undefined ? rows.slice(0, maxRows) : rows).map((r) => ({ ...r })), error: null });
      },
    };
    return api;
  }
  return { supabaseAdmin: { from: (table: string) => builder(table) } };
});

const dispatched = vi.fn();
vi.mock("../../src/notifications/notification.service", () => ({
  evaluateAndDispatchAllEligible: (context: unknown, kinds?: string[]) => {
    dispatched(context, kinds);
    return Promise.resolve(kinds?.map((kind) => ({ sent: true, kind })) ?? []);
  },
}));

let server: Server;
let baseUrl: string;

beforeAll(async () => {
  process.env.COMMUNITY_BOT_CRON_KEY = "test-cron-key";
  const { default: remindersRouter } = await import("../../src/notifications/reminders.controller");
  const app = express().use(express.json()).use("/api/community/cron", remindersRouter);
  await new Promise<void>((resolve) => {
    server = app.listen(0, resolve);
  });
  baseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});

afterAll(() => {
  delete process.env.COMMUNITY_BOT_CRON_KEY;
  server?.close();
});

beforeEach(() => {
  dispatched.mockReset();
  state.tokens = [{ id: "user-a" }];
  state.userState = [];
  state.journey = [];
});

function post(headers: Record<string, string> = {}) {
  return fetch(`${baseUrl}/api/community/cron/reminders`, { method: "POST", headers });
}

describe("POST /api/community/cron/reminders", () => {
  test("rejects requests without the cron key", async () => {
    const res = await post();
    expect(res.status).toBe(401);
    expect(dispatched).not.toHaveBeenCalled();
  });

  test("skips users who turned the matching reminder off", async () => {
    state.userState = [
      {
        user_id: "user-a",
        namespace: "study-goals",
        payload: { preferences: { notifyDailyReminder: false, notifyStreakAlerts: false } },
      },
    ];
    const res = await post({ "x-community-bot-cron-key": "test-cron-key" });
    expect(res.status).toBe(200);
    expect(dispatched).not.toHaveBeenCalled();
  });

  test("dispatches the due rule for a user with default preferences", async () => {
    // The route only dispatches in the evening (>=17:00 Nepal) or the morning
    // (<11:00), so pin the clock instead of depending on when the suite runs.
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-08T12:30:00Z")); // 18:15 Nepal
    try {
      const res = await post({ "x-community-bot-cron-key": "test-cron-key" });
      expect(res.status).toBe(200);
      expect(dispatched).toHaveBeenCalledTimes(1);
      const [context, kinds] = dispatched.mock.calls[0];
      expect(context.userId).toBe("user-a");
      // 18:15 Nepal is evening → the study reminder.
      expect(kinds).toEqual(["study_reminder"]);
    } finally {
      vi.useRealTimers();
    }
  });
});
