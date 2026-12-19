"use client";

import type { StorageInfo } from "@/lib/api/profile";

/**
 * Storage accounting stays active server-side in R2 and Supabase, but byte/KB/MB
 * counters are intentionally hidden from user-facing profile screens.
 */
export function StorageMeter({ storage: _storage }: { storage: StorageInfo }) {
  return null;
}
