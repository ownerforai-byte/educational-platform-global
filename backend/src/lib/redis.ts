/**
 * Shared TCP Redis connection (architecture phase 2/4).
 *
 * One lazily-created ioredis client for rate limits and the hot cache, keyed
 * off `REDIS_URL` (Upstash TCP: `rediss://default:<token>@<host>:6379`).
 * Returns `null` when Redis is not configured so every caller can degrade to
 * its in-process fallback — local dev and tests never need Redis.
 *
 * BullMQ needs its own connections (`maxRetriesPerRequest: null`), so queues
 * use `redisConnectionOptions()` instead of this shared client.
 */
import { Redis as UpstashRedis } from "@upstash/redis";
import { Redis, type RedisOptions } from "ioredis";
import { logger } from "./logger.js";

let client: Redis | null | undefined;
let upstashClient: UpstashRedis | null | undefined;

export function redisUrl(env: NodeJS.ProcessEnv = process.env): string | null {
  const url = env.REDIS_URL?.trim();
  return url ? url : null;
}

export function isRedisConfigured(env: NodeJS.ProcessEnv = process.env): boolean {
  return redisUrl(env) !== null;
}

/** Connection options for dedicated clients (BullMQ queues and workers). */
export function redisConnectionOptions(env: NodeJS.ProcessEnv = process.env): RedisOptions | null {
  const url = redisUrl(env);
  if (!url) return null;
  const parsed = new URL(url);
  return {
    host: parsed.hostname,
    port: Number(parsed.port || 6379),
    username: parsed.username ? decodeURIComponent(parsed.username) : undefined,
    password: parsed.password ? decodeURIComponent(parsed.password) : undefined,
    tls: parsed.protocol === "rediss:" ? {} : undefined,
    maxRetriesPerRequest: null,
    enableReadyCheck: false,
  };
}

/** Shared client, or `null` when `REDIS_URL` is unset. */
export function getRedis(): Redis | null {
  if (client !== undefined) return client;
  const url = redisUrl();
  if (!url) {
    client = null;
    return client;
  }
  client = new Redis(url, {
    lazyConnect: false,
    maxRetriesPerRequest: 2,
    enableOfflineQueue: false,
  });
  client.on("error", (err: Error) => {
    logger.warn("redis.error", { message: err.message });
  });
  return client;
}

/** Test hook / graceful shutdown. */
export async function closeRedis(): Promise<void> {
  if (client) await client.quit().catch(() => undefined);
  client = undefined;
}

/**
 * Upstash REST client (`@upstash/redis`), keyed off
 * `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN`.
 * Returns `null` when either is unset, mirroring `getRedis()`.
 */
export function isUpstashConfigured(env: NodeJS.ProcessEnv = process.env): boolean {
  return Boolean(env.UPSTASH_REDIS_REST_URL?.trim() && env.UPSTASH_REDIS_REST_TOKEN?.trim());
}

export function getUpstashRedis(): UpstashRedis | null {
  if (upstashClient !== undefined) return upstashClient;
  const url = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (!url || !token) {
    upstashClient = null;
    return upstashClient;
  }
  upstashClient = new UpstashRedis({ url, token });
  return upstashClient;
}

/** Test hook (REST client is stateless; no shutdown needed). */
export function resetUpstashRedis(): void {
  upstashClient = undefined;
}
