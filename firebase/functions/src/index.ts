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

/**
 * Daily at 02:00 Asia/Kathmandu (and chains across batches until the current round
 * finishes and seamlessly rolls over to Round N+1 from Lesson 1 of each subject).
 */
export const chapterPostDaily = onSchedule(
  {
    schedule: "0 2 * * *",
    timeZone: "Asia/Kathmandu",
    retryCount: 1,
    timeoutSeconds: 540,
  },
  async () => {
    await postCron("/api/ai/chapter-post/cron?chain=1");
  },
);

async function postCommunityBotCron(
  path: "daily-public" | "profile-discovery" | "reminders" | "pyq-reminders",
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
 * Every 15 minutes (owner request) — Veer writes six solved 8-mark NEB
 * questions with diagrams for the next subject in rotation, saves the set as
 * a chat session and emails the full answer. Subject = 15-minute slot %
 * subject count, so every subject comes up one by one.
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
export { translateChatMessage } from "./translate-message";
// Re-export once Firebase Storage is initialized in the Firebase Console (Storage -> Get Started):
// export { resizeProfileImage } from "./resize-image";