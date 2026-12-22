/**
 * Rate-limit store port (T14). Default in-memory; TCP Redis when REDIS_URL is
 * set, otherwise optional Upstash Redis REST
 * when UPSTASH_REDIS_REST_URL (+ TOKEN) are set.
 */
import { getRedis } from "../lib/redis.js";

export interface RateLimitHit {
  count: number;
  reset: number;
}

export interface RateLimitStore {
  hit(key: string, windowMs: number): Promise<RateLimitHit>;
  clear(): void;
}

export class MemoryStore implements RateLimitStore {
  private hits = new Map<string, RateLimitHit>();

  async hit(key: string, windowMs: number): Promise<RateLimitHit> {
    const now = Date.now();
    if (this.hits.size > 5000) {
      for (const [k, entry] of this.hits) {
        if (now > entry.reset) this.hits.delete(k);
      }
    }
    const entry = this.hits.get(key);
    if (!entry || now > entry.reset) {
      const next = { count: 1, reset: now + windowMs };
      this.hits.set(key, next);
      return next;
    }
    entry.count += 1;
    return entry;
  }

  clear(): void {
    this.hits.clear();
  }
}

/**
 * Upstash REST (no SDK). Uses INCR + conditional PEXPIRE so the window starts
 * on the first hit. Falls back to a soft fail-open only if fetch throws —
 * callers should treat that as count=1.
 */
export class UpstashStore implements RateLimitStore {
  constructor(
    private readonly url: string,
    private readonly token: string,
  ) {}

  private async command(args: Array<string | number>): Promise<unknown> {
    const res = await fetch(this.url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(args),
    });
    if (!res.ok) {
      throw new Error(`Upstash ${res.status}`);
    }
    const body = (await res.json()) as { result?: unknown };
    return body.result;
  }

  async hit(key: string, windowMs: number): Promise<RateLimitHit> {
    const redisKey = `rl:${key}`;
    const count = Number(await this.command(["INCR", redisKey]));
    if (count === 1) {
      await this.command(["PEXPIRE", redisKey, windowMs]);
    }
    const pttl = Number(await this.command(["PTTL", redisKey]));
    const reset = Date.now() + (pttl > 0 ? pttl : windowMs);
    return { count, reset };
  }

  clear(): void {
    // No-op for distributed store (tests use MemoryStore).
  }
}

/**
 * TCP Redis (ioredis, e.g. Upstash `rediss://`) — the production default when
 * `REDIS_URL` is set. One MULTI round-trip: INCR, start the window on the first
 * hit only (PEXPIRE NX), read the remaining TTL.
 */
export class RedisStore implements RateLimitStore {
  async hit(key: string, windowMs: number): Promise<RateLimitHit> {
    const redis = getRedis();
    if (!redis) throw new Error("REDIS_URL not configured");
    const redisKey = `rl:${key}`;
    const res = await redis
      .multi()
      .incr(redisKey)
      .pexpire(redisKey, windowMs, "NX")
      .pttl(redisKey)
      .exec();
    if (!res) throw new Error("Redis MULTI aborted");
    const failed = res.find(([err]) => err);
    if (failed?.[0]) throw failed[0];
    const count = Number(res[0]?.[1] ?? 1);
    const pttl = Number(res[2]?.[1] ?? -1);
    return { count, reset: Date.now() + (pttl > 0 ? pttl : windowMs) };
  }

  clear(): void {
    // No-op for distributed store (tests use MemoryStore).
  }
}

let activeStore: RateLimitStore = new MemoryStore();

/** Whether store failure is fail-closed (429) in production. Set to false
 * only in local/dev/test. Defaults to true (fail-closed).
 */
export let failClosedOnStoreError = true;

export function getRateLimitStore(): RateLimitStore {
  return activeStore;
}

/** Select store from env; call once at boot or from tests.
 * Precedence: TCP Redis (`REDIS_URL`) → Upstash REST → in-memory. */
export function configureRateLimitStore(env: NodeJS.ProcessEnv = process.env): RateLimitStore {
  const redisUrl = env.REDIS_URL?.trim();
  const url = env.UPSTASH_REDIS_REST_URL?.trim();
  const token = env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (redisUrl && env.NODE_ENV !== "test") {
    activeStore = new RedisStore();
  } else if (url && token) {
    activeStore = new UpstashStore(url, token);
  } else {
    activeStore = new MemoryStore();
  }
  return activeStore;
}

export function resetRateLimitStoreForTests(): void {
  activeStore = new MemoryStore();
}
