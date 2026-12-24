/**
 * Cross-device real-time sync channel for `user_state`.
 *
 * Uses Supabase Realtime `postgres_changes` filtered to the signed-in user's
 * rows when the Supabase client env vars are configured, and falls back to a
 * no-op listener (leaving visibility/reconnect flush active) when unconfigured
 * or in guest sessions. Guests MUST never subscribe or queue writes.
 */
import type { RealtimeChannel } from "@supabase/supabase-js";
import { createClient } from "@supabase/supabase-js";

export interface RealtimeStateEvent {
  namespace: string;
  version: number;
  updatedAt: string | null;
}

export interface RealtimeSubscription {
  unsubscribe: () => void;
  transport: "supabase-realtime" | "fallback-noop";
}

function getRealtimeClient() {
  if (typeof window === "undefined") return null;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  if (!url || !anonKey) return null;
  try {
    return createClient(url, anonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  } catch {
    return null;
  }
}

/**
 * Subscribe to cross-device changes on `public.user_state` for a signed-in user.
 * Passing a null/empty `userId` (guest) immediately returns a no-op handle.
 */
export function subscribeUserStateRealtime(
  userId: string | null | undefined,
  onChange: (event: RealtimeStateEvent) => void,
): RealtimeSubscription {
  const cleanUid = userId?.trim();
  if (!cleanUid || typeof window === "undefined") {
    return { unsubscribe: () => {}, transport: "fallback-noop" };
  }

  const client = getRealtimeClient();
  if (!client) {
    return { unsubscribe: () => {}, transport: "fallback-noop" };
  }

  let channel: RealtimeChannel | null = null;
  try {
    channel = client
      .channel(`user-state:${cleanUid}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "user_state",
          filter: `user_id=eq.${cleanUid}`,
        },
        (payload) => {
          const row = (payload.new ?? payload.old) as Record<string, unknown> | undefined;
          const namespace = typeof row?.namespace === "string" ? row.namespace : "";
          if (!namespace) return;
          const version =
            typeof row?.version === "number" && Number.isInteger(row.version)
              ? row.version
              : 0;
          const updatedAt =
            typeof row?.updated_at === "string" ? row.updated_at : null;
          onChange({ namespace, version, updatedAt });
        },
      )
      .subscribe();
  } catch {
    return { unsubscribe: () => {}, transport: "fallback-noop" };
  }

  return {
    transport: "supabase-realtime",
    unsubscribe: () => {
      if (channel) {
        void client.removeChannel(channel).catch(() => {});
        channel = null;
      }
    },
  };
}
