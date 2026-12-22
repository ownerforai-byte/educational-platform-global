import { onSchedule } from "firebase-functions/v2/scheduler";
import { defineString } from "firebase-functions/params";
import { logger } from "firebase-functions";

const communityBotApiBase = defineString("COMMUNITY_BOT_API_BASE", { default: "" });
const communityBotCronKey = defineString("COMMUNITY_BOT_CRON_KEY", { default: "" });

async function postCron(urlPath: string): Promise<void> {
  const base = communityBotApiBase.value().replace(/\/+$/, "");
  const key = communityBotCronKey.value();
  if (!base || !key) {
    logger.warn("[cron] skipped — set COMMUNITY_BOT_API_BASE and COMMUNITY_BOT_CRON_KEY");
    return;
  }
  const url = `${base}${urlPath}`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "x-community-bot-cron-key": key },
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`cron ${urlPath} failed: ${res.status} ${text.slice(0, 200)}`);
  }
  logger.info(`[cron] ${urlPath}`, { status: res.status });
}

// chapterPostDaily moved to GitHub Actions (.github/workflows/chapter-post.yml):
// it runs the same /api/ai/chapter-post/cron?chain=1 call on a schedule, and the
// generator stays in the backend (R2 storage + the no-repeat ledger).

async function postCommunityBotCron(
  path: "daily-public" | "profile-discovery" | "reminders" | "pyq-reminders" | "study-awareness",
): Promise<void> {
  await postCron(`/api/community/cron/${path}`);
}

/**
 * Account access is owner-approved only (no scheduled PENDING → ACTIVE bot).
 * After deploy, delete stale remote functions once if they still exist:
 *   firebase functions:delete approvalBotTick approvalBotRunNow
 * See `firebase/functions/README.md`.
 */

/** Once daily (03:00 Asia/Kathmandu) — one nature post; prior bot posts are purged server-side. */
export const communityBotDailyPost = onSchedule(
  {
    schedule: "0 3 * * *",
    timeZone: "Asia/Kathmandu",
    retryCount: 1,
  },
  async () => {
    await postCommunityBotCron("daily-public");
  },
);

/**
 * Twice daily (08:00 + 18:00 Asia/Kathmandu) — study reminder in the evening,
 * streak warning in the morning, honouring each user's /settings toggles.
 */
export const studyRemindersCron = onSchedule(
  {
    schedule: "0 8,18 * * *",
    timeZone: "Asia/Kathmandu",
    retryCount: 1,
  },
  async () => {
    await postCommunityBotCron("reminders");
  },
);

/**
 * Every 7 minutes (owner request 2026-12-14) — the study-awareness chain:
 * Veer picks ONE concept from the next subject in the fixed order
 * biology → physics → chemistry → mathematics → english → nepali, explains it
 * with an example, and sends it to the user as a notification message.
 */
export const studyAwarenessCron = onSchedule(
  {
    schedule: "*/7 * * * *",
    timeZone: "Asia/Kathmandu",
    retryCount: 0,
    timeoutSeconds: 300,
  },
  async () => {
    await postCommunityBotCron("study-awareness");
  },
);

/**
 * Every 15 minutes (owner request) — Veer writes ONE solved 8-mark NEB
 * question per subject with diagrams, saves the set as a chat session and
 * emails the full answer.
 */
export const pyqAwareReminderCron = onSchedule(
  {
    schedule: "*/15 * * * *",
    timeZone: "Asia/Kathmandu",
    retryCount: 0,
    timeoutSeconds: 540,
  },
  async () => {
    await postCommunityBotCron("pyq-reminders");
  },
);

export { sendChatPushNotification } from "./chat-notifications";
export { sendFeedbackConfirmation, sendQuizReport, sendSignInReport } from "./feedback-notifications";
export { translateChatMessage } from "./translate-message";
// Re-export once Firebase Storage is initialized in the Firebase Console (Storage -> Get Started):
// export { resizeProfileImage } from "./resize-image";
