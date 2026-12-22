import { randomUUID } from "node:crypto";
import {
  deleteCommunityFeedPostsByAuthor,
  getLatestCommunityPostByAuthor,
  insertCommunityFeedPost,
} from "../db/repositories/community-feed.repository.js";
import { COMMUNITY_BOT_ID, ensureCommunityBotProfile } from "../lib/community-bot.js";
import {
  fetchDailyNatureImage,
  formatNaturePostMarkdown,
  natureSceneForUtcDay,
} from "./community-bot-nature-image.js";

/**
 * Process-lifetime guard: the daily post is keyed to the UTC day, so repeated
 * calls within the same day are a no-op instead of purge-then-repost.
 */
let lastPostedUtcDay: number | null = null;

async function insertBotPost(opts: {
  title: string;
  body: string;
  category: string;
  visibility: "public" | "profile_only";
}): Promise<{ ok: true; id: string } | { ok: false; reason: string }> {
  await ensureCommunityBotProfile();
  const now = new Date().toISOString();
  const id = randomUUID();
  const { error } = await insertCommunityFeedPost({
    id,
    author_id: COMMUNITY_BOT_ID,
    title: opts.title,
    body: opts.body,
    category: opts.category,
    visibility: opts.visibility,
    created_at: now,
    updated_at: now,
  });
  if (error) return { ok: false, reason: error.message };
  return { ok: true, id };
}

export type DailyPublicPostResult =
  | { ok: false; reason: string }
  | {
      ok: true;
      id: string;
      deletedPrior: number | null;
      imageFromGoogle: boolean;
      alreadyPostedToday: boolean;
    };

/**
 * Once per day (UTC): if today's Verner AI post already exists — either from an
 * earlier run in this process or persisted in the feed — keep it untouched.
 * Otherwise wipe prior bot-authored feed posts and publish one public nature
 * vibe with a Google Custom Search photo (or local SVG fallback). Exactly ONE
 * Verner AI post is live at any time, so the feed never stacks duplicates.
 */
export async function runCommunityBotDailyPublicPost(now = new Date()): Promise<DailyPublicPostResult> {
  const today = Math.floor(now.getTime() / 86_400_000);
  if (lastPostedUtcDay === today) {
    return { ok: true, id: "", deletedPrior: 0, imageFromGoogle: false, alreadyPostedToday: true };
  }

  await ensureCommunityBotProfile();

  // A bot post persisted today means another instance (or an earlier boot)
  // already shipped it: adopt that day, do not repost.
  const existing = await getLatestCommunityPostByAuthor(COMMUNITY_BOT_ID);
  if (existing && Math.floor(new Date(existing.created_at).getTime() / 86_400_000) === today) {
    lastPostedUtcDay = today;
    return { ok: true, id: existing.id, deletedPrior: 0, imageFromGoogle: false, alreadyPostedToday: true };
  }

  const { error: purgeError, deleted } = await deleteCommunityFeedPostsByAuthor(COMMUNITY_BOT_ID);
  if (purgeError) return { ok: false, reason: purgeError.message };

  const scene = natureSceneForUtcDay(now);
  const image = await fetchDailyNatureImage(scene);
  const body = formatNaturePostMarkdown(scene, image);

  const inserted = await insertBotPost({
    title: scene.title,
    body,
    category: scene.category,
    visibility: "public",
  });
  if (!inserted.ok) return inserted;
  lastPostedUtcDay = today;

  return {
    ok: true,
    id: inserted.id,
    deletedPrior: deleted,
    imageFromGoogle: Boolean(image),
    alreadyPostedToday: false,
  };
}

/** Profile timeline posts are disabled — only the daily public nature post ships. */
export async function runCommunityBotProfileDiscoveryPost() {
  return { ok: true as const, skipped: true, reason: "profile_discovery_disabled" };
}