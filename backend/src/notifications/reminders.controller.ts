import { Router, Request, Response } from "express";
import { supabaseAdmin } from "../db/supabase.js";
import { serverError } from "../middleware/error-handler.js";
import { sendSuccess } from "../lib/response.js";
import { logger } from "../lib/logger.js";
import { evaluateAndDispatchAllEligible } from "./notification.service.js";
import { sendPyqAwareReminder } from "./pyq-reminder.service.js";
import type { UserNotificationContext } from "./notification.types.js";

/**
 * POST /api/community/cron/reminders — daily study-reminder / streak push.
 *
 * Scheduled Functions call it with the shared cron key (same guard as the
 * community bot cron). Per user it reads the synced device preferences
 * (`user_state` namespace `study-goals`, pushed by the web and native clients),
 * the current streak from `user_journey`, and dispatches the standard rules
 * through `evaluateAndDispatchAllEligible` → FCM.
 *
 * Bounded per run: `limit` users (default 500), newest token first, so a
 * large user base is covered across runs without overrunning the Function.
 */
const router = Router();

const TOKENS = "fcm_tokens";
const GOALS_NAMESPACE = "study-goals";
const JOURNEY = "user_journey";
const STREAK_KINDS = ["streak_milestone"] as const;
const REMINDER_KINDS = ["study_reminder"] as const;

function cronKeyOk(req: Request): boolean {
  const expected = process.env.COMMUNITY_BOT_CRON_KEY?.trim();
  if (!expected) return false;
  return req.get("x-community-bot-cron-key") === expected;
}

/** Same rule as the app (features/profile/profile-derived.ts streakFromDays). */
function streakFromDays(days: Set<string>, now = new Date()): number {
  const iso = (d: Date) => d.toISOString().slice(0, 10);
  const cursor = new Date(now);
  if (!days.has(iso(cursor))) cursor.setUTCDate(cursor.getUTCDate() - 1);
  let streak = 0;
  while (days.has(iso(cursor))) {
    streak += 1;
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }
  return streak;
}

type Preferences = {
  studyReminders?: boolean;
  notifyDailyReminder?: boolean;
  notifyStreakAlerts?: boolean;
};

function preferencesOf(payload: unknown): Preferences {
  const prefs = (payload as { preferences?: Record<string, unknown> } | null)?.preferences;
  return {
    studyReminders: prefs?.notifyDailyReminder as boolean | undefined,
    notifyStreakAlerts: prefs?.notifyStreakAlerts as boolean | undefined,
  };
}

async function streakFor(userId: string): Promise<number> {
  const { data, error } = await supabaseAdmin
    .from(JOURNEY)
    .select("last_viewed_at, started_at, completed_at, updated_at")
    .eq("user_id", userId)
    .limit(1000);
  if (error) return 0;
  const days = new Set<string>();
  for (const row of data ?? []) {
    for (const ts of [row.last_viewed_at, row.started_at, row.completed_at, row.updated_at]) {
      if (typeof ts === "string" && ts) days.add(ts.slice(0, 10));
    }
  }
  return streakFromDays(days);
}

router.post("/reminders", async (req: Request, res: Response) => {
  if (!cronKeyOk(req)) {
    res.status(401).json({ ok: false, error: "Unauthorized" });
    return;
  }
  try {
    const limit = Math.min(Math.max(Number(req.query.limit) || 500, 1), 2000);

    // Users with a live device token are the only possible push targets.
    const { data: tokens, error: tokenError } = await supabaseAdmin
      .from(TOKENS)
      .select("id")
      .limit(limit);
    if (tokenError) throw tokenError;

    const ids = (tokens ?? []).map((row) => row.id as string);
    if (ids.length === 0) {
      sendSuccess(res, { scanned: 0, dispatched: [] });
      return;
    }

    const { data: states } = await supabaseAdmin
      .from("user_state")
      .select("user_id, payload")
      .eq("namespace", GOALS_NAMESPACE)
      .in("user_id", ids);
    const prefsByUser = new Map<string, Preferences>();
    for (const row of states ?? []) {
      prefsByUser.set(row.user_id as string, preferencesOf(row.payload));
    }

    // Hour in Nepal time decides which nudge is due: evening reminder,
    // streak warning in the morning. Asia/Kathmandu is UTC+05:45.
    const nowUtc = new Date();
    const nepalHour = (nowUtc.getUTCHours() + 5) % 24;
    const isEvening = nepalHour >= 17;
    const isMorning = nepalHour < 11;

    const dispatched: Array<{ userId: string; kinds: string[] }> = [];
    for (const userId of ids) {
      const prefs = prefsByUser.get(userId) ?? {};
      const enabled = isEvening
        ? prefs.studyReminders !== false
        : isMorning
          ? prefs.notifyStreakAlerts !== false
          : false;
      if (!enabled) continue;

      const context: UserNotificationContext = {
        userId,
        streakDays: isMorning ? await streakFor(userId) : undefined,
        preferences: {
          studyReminders: prefs.studyReminders,
          pushNotifications: true,
        },
      };
      const results = await evaluateAndDispatchAllEligible(
        context,
        isEvening ? [...REMINDER_KINDS] : [...STREAK_KINDS],
      );
      const kinds = results.filter((r) => r.sent).map((r) => r.kind);
      if (kinds.length) dispatched.push({ userId, kinds });
    }

    logger.info("[reminders] cron done", { scanned: ids.length, dispatched: dispatched.length });
    sendSuccess(res, { scanned: ids.length, dispatched });
  } catch (err) {
    serverError(res, err);
  }
});

/**
 * POST /api/community/cron/pyq-reminders?limit=&userId= — pre-warmed Veer
 * answer for a previous-year question (see ../notifications/pyq-reminder).
 *
 * `userId` runs one user synchronously (device testing); without it every
 * token holder runs in the background, one question per user per day, so the
 * request returns before the Function timeout and the answer still exists
 * before its notification is pushed.
 */
router.post("/pyq-reminders", async (req: Request, res: Response) => {
  if (!cronKeyOk(req)) {
    res.status(401).json({ ok: false, error: "Unauthorized" });
    return;
  }
  try {
    const single = typeof req.query.userId === "string" ? req.query.userId.trim() : "";
    if (single) {
      const result = await sendPyqAwareReminder(single);
      sendSuccess(res, { queued: 0, results: [{ userId: single, ...result }] });
      return;
    }
    const limit = Math.min(Math.max(Number(req.query.limit) || 50, 1), 500);
    const { data: tokens, error: tokenError } = await supabaseAdmin
      .from(TOKENS)
      .select("id")
      .limit(limit);
    if (tokenError) throw tokenError;
    const ids = (tokens ?? []).map((row) => row.id as string);
    void (async () => {
      for (const userId of ids) {
        await sendPyqAwareReminder(userId).catch((err) =>
          logger.warn("[pyq-reminder] user failed", {
            userId,
            error: err instanceof Error ? err.message : String(err),
          }),
        );
      }
    })();
    sendSuccess(res, { queued: ids.length });
  } catch (err) {
    serverError(res, err);
  }
});

export default router;
