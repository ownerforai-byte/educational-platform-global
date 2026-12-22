/**
 * Two-tier hot cache (architecture phase 4).
 *
 *   L1  in-process TtlLruCache  (per instance, microseconds)
 *   L2  Redis JSON               (shared across instances / Cloud Run replicas)
 *
 * L2 is used only when `REDIS_URL` is set; any Redis error degrades to L1 +
 * loader so a cache outage never fails a request. Values must be
 * JSON-serialisable. Keys are namespaced `hc:<key>`.
 */
import { TtlLruCache } from "./cache.js";
import { getRedis } from "./redis.js";
import { cacheLookups } from "./metrics.js";

const l1 = new TtlLruCache(512);
const inflight = new Map<string, Promise<unknown>>();

function defaultTtlSeconds(): number {
  const n = Number(process.env.CACHE_REDIS_TTL_SECONDS);
  return Number.isFinite(n) && n > 0 ? n : 300;
}

export async function cached<T>(
  key: string,
  loader: () => Promise<T>,
  ttlSeconds: number = defaultTtlSeconds(),
): Promise<T> {
  const hit = l1.get<T>(key);
  if (hit?.fresh) {
    cacheLookups.inc({ layer: "l1", result: "hit" });
    return hit.value;
  }

  const pending = inflight.get(key) as Promise<T> | undefined;
  if (pending) return pending;

  const run = (async () => {
    const redis = getRedis();
    const redisKey = `hc:${key}`;
    if (redis) {
      try {
        const raw = await redis.get(redisKey);
        if (raw !== null) {
          const value = JSON.parse(raw) as T;
          l1.set(key, value, ttlSeconds * 1000);
          cacheLookups.inc({ layer: "l2", result: "hit" });
          return value;
        }
        cacheLookups.inc({ layer: "l2", result: "miss" });
      } catch {
        cacheLookups.inc({ layer: "l2", result: "error" });
      }
    }
    const value = await loader();
    l1.set(key, value, ttlSeconds * 1000);
    if (redis) {
      redis.set(redisKey, JSON.stringify(value), "EX", ttlSeconds).catch(() => undefined);
    }
    return value;
  })();

  inflight.set(key, run);
  try {
    return await run;
  } finally {
    inflight.delete(key);
  }
}

/** Drop a key from both tiers (e.g. after a content publish). */
export async function invalidate(key: string): Promise<void> {
  l1.delete(key);
  const redis = getRedis();
  if (redis) await redis.del(`hc:${key}`).catch(() => undefined);
}
