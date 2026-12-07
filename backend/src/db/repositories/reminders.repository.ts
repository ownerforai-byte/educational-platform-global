import { getAdminClient } from "./base.repository.js";

/**
 * Data access for the reminder cron controller (`notifications/
 * reminders.controller.ts`). The controller owns request handling only; vendor
 * client access stays inside the db layer (storage/vendor boundary).
 */

const TOKENS = "fcm_tokens";
const JOURNEY = "user_journey";

/** Ids of users holding at least one device token (the only push targets). */
export async function listTokenHolderIds(limit: number): Promise<string[]> {
  const { data, error } = await getAdminClient()
    .from(TOKENS)
    .select("id")
    .limit(limit);
  if (error) throw error;
  return (data ?? []).map((row) => row.id as string);
}

/** `user_state` payloads for one namespace, keyed by user id. */
export async function loadUserStatePayloads(
  userIds: string[],
  namespace: string,
): Promise<Array<{ userId: string; payload: unknown }>> {
  if (userIds.length === 0) return [];
  const { data } = await getAdminClient()
    .from("user_state")
    .select("user_id, payload")
    .eq("namespace", namespace)
    .in("user_id", userIds);
  return (data ?? []).map((row) => ({
    userId: row.user_id as string,
    payload: row.payload,
  }));
}

/** Timestamp fields of one user's journey rows (empty on failure). */
export async function journeyTimestamps(userId: string): Promise<string[]> {
  const { data, error } = await getAdminClient()
    .from(JOURNEY)
    .select("last_viewed_at, started_at, completed_at, updated_at")
    .eq("user_id", userId)
    .limit(1000);
  if (error) return [];
  const out: string[] = [];
  for (const row of data ?? []) {
    for (const ts of [row.last_viewed_at, row.started_at, row.completed_at, row.updated_at]) {
      if (typeof ts === "string" && ts) out.push(ts);
    }
  }
  return out;
}
