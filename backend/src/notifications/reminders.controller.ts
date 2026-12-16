import { Router, Request, Response } from "express";
import { serverError } from "../middleware/error-handler.js";
import { sendSuccess } from "../lib/response.js";
import { logger } from "../lib/logger.js";
import { evaluateAndDispatchAllEligible } from "./notification.service.js";
import { sendSubjectAnswerDigest } from "./subject-answer-digest.service.js";
import { runStudyAwareness } from "./study-awareness.service.js";
import { fcmNotificationSender } from "../storage/adapters/fcm.js";
import type { UserNotificationContext } from "./notification.types.js";
import {
  journeyTimestamps,
  listTokenHolderIds,
  loadUserStatePayloads,
} from "../db/repositories/reminders.repository.js";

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

const GOALS_NAMESPACE = "study-goals";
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
  /** ISO exam date (YYYY-MM-DD) from the study-goals record. */
  examDate?: string;
};

function preferencesOf(payload: unknown): Preferences {
  const prefs = (payload as { preferences?: Record<string, unknown> } | null)?.preferences;
  // The exam date sits at the payload root (the StudyGoals record), not under
  // preferences — the web and native clients both write it there.
  const examDate = (payload as { examDate?: unknown } | null)?.examDate;
  return {
    studyReminders: prefs?.notifyDailyReminder as boolean | undefined,
    notifyStreakAlerts: prefs?.notifyStreakAlerts as boolean | undefined,
    examDate: typeof examDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(examDate)
      ? examDate
      : undefined,
  };
}

/**
 * Whole days until the exam date, counted in Nepal local time (UTC+05:45) so
 * the countdown flips at the student's midnight, not UTC's. Past dates read 0
 * only on the exam day itself; anything earlier is negative → no push.
 */
function examInDaysFrom(examDate: string, nowUtc: Date): number | null {
  const exam = Date.parse(`${examDate}T00:00:00+05:45`);
  if (Number.isNaN(exam)) return null;
  const nowNepal = new Date(nowUtc.getTime() + 5.75 * 60 * 60 * 1000);
  const todayNepal = Date.parse(
    `${nowNepal.toISOString().slice(0, 10)}T00:00:00+05:45`,
  );
  return Math.round((exam - todayNepal) / (24 * 60 * 60 * 1000));
}

async function streakFor(userId: string): Promise<number> {
  const days = new Set<string>();
  for (const ts of await journeyTimestamps(userId)) days.add(ts.slice(0, 10));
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
    const ids = await listTokenHolderIds(limit);
    if (ids.length === 0) {
      sendSuccess(res, { scanned: 0, dispatched: [] });
      return;
    }

    const prefsByUser = new Map<string, Preferences>();
    for (const row of await loadUserStatePayloads(ids, GOALS_NAMESPACE)) {
      prefsByUser.set(row.userId, preferencesOf(row.payload));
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

      // Exam-date countdown (owner 2026-12-08): independent of the evening/
      // morning gating — an exam 7/3/1/0 days away is announced whatever the
      // hour, as long as the student has a date set.
      const examInDays = prefs.examDate ? examInDaysFrom(prefs.examDate, nowUtc) : null;
      const examDue = examInDays !== null && [7, 3, 1, 0].includes(examInDays);
      if (!enabled && !examDue) continue;

      const context: UserNotificationContext = {
        userId,
        streakDays: isMorning ? await streakFor(userId) : undefined,
        metadata: examDue && examInDays !== null ? { examInDays } : undefined,
        preferences: {
          studyReminders: prefs.studyReminders,
          pushNotifications: true,
        },
      };
      const kinds = [
        ...(isEvening ? [...REMINDER_KINDS] : []),
        ...(isMorning ? [...STREAK_KINDS] : []),
        ...(examDue ? ["exam_countdown" as const] : []),
      ];
      if (!kinds.length) continue;
      const results = await evaluateAndDispatchAllEligible(context, kinds);
      const sent = results.filter((r) => r.sent).map((r) => r.kind);
      if (sent.length) dispatched.push({ userId, kinds: sent });
    }

    logger.info("[reminders] cron done", { scanned: ids.length, dispatched: dispatched.length });
    sendSuccess(res, { scanned: ids.length, dispatched });
  } catch (err) {
    serverError(res, err);
  }
});

/**
 * POST /api/community/cron/study-awareness?userId= — the 7-minute study
 * awareness chain (see ../notifications/study-awareness): Veer picks ONE
 * concept from the next subject in the fixed order
 * biology → physics → chemistry → mathematics → english → nepali, explains
 * it with an example, and sends it to the user as a notification message.
 * The Firebase Function `studyAwarenessCron` calls it every 7 minutes.
 *
 * `userId` targets one account (device testing); without it the first
 * token holder gets the message for this run.
 */
router.post("/study-awareness", async (req: Request, res: Response) => {
  if (!cronKeyOk(req)) {
    res.status(401).json({ ok: false, error: "Unauthorized" });
    return;
  }
  try {
    const single = typeof req.query.userId === "string" ? req.query.userId.trim() : "";
    let userId = single;
    if (!userId) {
      const ids = await fcmNotificationSender.listUserIds(1);
      userId = ids[0] ?? "";
    }
    if (!userId) {
      sendSuccess(res, { sent: false, reason: "No user with a device token" });
      return;
    }
    const result = await runStudyAwareness(userId);
    sendSuccess(res, { userId, ...result });
  } catch (err) {
    serverError(res, err);
  }
});

/**
 * POST /api/community/cron/pyq-reminders?limit=&userId= — the 15-minute Veer
 * answer digest (see ../notifications/subject-answer-digest): every 15 minutes
 * Veer writes ONE solved 8-mark NEB question per subject with diagrams, saved
 * as a chat session and emailed in full. The route name is kept so the
 * deployed scheduler keeps calling it.
 *
 * `userId` runs one user synchronously (device testing); without it the
 * digest runs in the background for the first token holder.
 */
router.post("/pyq-reminders", async (req: Request, res: Response) => {
  if (!cronKeyOk(req)) {
    res.status(401).json({ ok: false, error: "Unauthorized" });
    return;
  }
  try {
    const single = typeof req.query.userId === "string" ? req.query.userId.trim() : "";
    if (single) {
      const result = await sendSubjectAnswerDigest(single);
      sendSuccess(res, { queued: 0, results: [{ userId: single, ...result }] });
      return;
    }
    const limit = Math.min(Math.max(Number(req.query.limit) || 50, 1), 500);
    // Device tokens live in Firestore `fcm_tokens/{uid}` (see storage/adapters/
    // fcm.ts). The old Supabase query 500'd because no such table exists there;
    // the Supabase table is only read when Firestore returns nothing.
    let ids = await fcmNotificationSender.listUserIds(limit);
    if (ids.length === 0) ids = await listTokenHolderIds(limit);
    // The digest is emailed to the configured addresses on EVERY slot, not
    // only when a token holder happens to be one of those addresses (that
    // match never fired for uid-based holders, so scheduled runs sent no
    // mail). Unattended runs are one per 15-minute slot, so run it once for
    // the first holder; extra holders would only duplicate the same slot.
    const runOnce = ids.slice(0, 1);
    void (async () => {
      for (const userId of runOnce) {
        await sendSubjectAnswerDigest(userId, { forceEmail: true }).catch((err) =>
          logger.warn("[answer-digest] user failed", {
            userId,
            error: err instanceof Error ? err.message : String(err),
          }),
        );
      }
    })();
    sendSuccess(res, { queued: runOnce.length });
  } catch (err) {
    serverError(res, err);
  }
});

export default router;
