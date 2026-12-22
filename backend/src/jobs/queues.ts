/**
 * Async job queues (architecture phase 4) — BullMQ over TCP Redis.
 *
 * `enqueue()` is the only producer API:
 *   - REDIS_URL set   → job is added to BullMQ; `src/worker.ts` (a separate
 *                       long-running process, e.g. Cloud Run) consumes it with
 *                       retries + exponential backoff.
 *   - REDIS_URL unset → the registered handler runs inline, fire-and-forget,
 *                       so local dev / Cloud Functions behave as before.
 */
import { Queue, type JobsOptions } from "bullmq";
import { redisConnectionOptions } from "../lib/redis.js";
import { logger } from "../lib/logger.js";
import { jobsProcessed } from "../lib/metrics.js";

export const QUEUE_NAMES = ["notifications", "embeddings", "webhooks"] as const;
export type QueueName = (typeof QUEUE_NAMES)[number];

export interface JobEnvelope<T = unknown> {
  name: string;
  data: T;
}
export type JobHandler = (job: JobEnvelope) => Promise<void>;

const handlers = new Map<QueueName, JobHandler>();
const queues = new Map<QueueName, Queue>();

export const DEFAULT_JOB_OPTIONS: JobsOptions = {
  attempts: 3,
  backoff: { type: "exponential", delay: 2_000 },
  removeOnComplete: 1_000,
  removeOnFail: 5_000,
};

export function registerJobHandler(queue: QueueName, handler: JobHandler): void {
  handlers.set(queue, handler);
}

export function getJobHandler(queue: QueueName): JobHandler | undefined {
  return handlers.get(queue);
}

function getQueue(name: QueueName): Queue | null {
  const connection = redisConnectionOptions();
  if (!connection) return null;
  let q = queues.get(name);
  if (!q) {
    q = new Queue(name, { connection, defaultJobOptions: DEFAULT_JOB_OPTIONS });
    queues.set(name, q);
  }
  return q;
}

export async function enqueue<T>(
  queue: QueueName,
  name: string,
  data: T,
  opts?: JobsOptions,
): Promise<{ mode: "queued" | "inline" | "dropped"; id?: string }> {
  const q = getQueue(queue);
  if (q) {
    const job = await q.add(name, data, opts);
    return { mode: "queued", id: job.id };
  }
  const handler = handlers.get(queue);
  if (!handler) {
    logger.warn("jobs.no_handler", { queue, name });
    return { mode: "dropped" };
  }
  void handler({ name, data })
    .then(() => jobsProcessed.inc({ queue, outcome: "inline_ok" }))
    .catch((err: unknown) => {
      jobsProcessed.inc({ queue, outcome: "inline_error" });
      logger.warn("jobs.inline_failed", {
        queue,
        name,
        error: err instanceof Error ? err.message : String(err),
      });
    });
  return { mode: "inline" };
}

export async function closeQueues(): Promise<void> {
  await Promise.all([...queues.values()].map((q) => q.close().catch(() => undefined)));
  queues.clear();
}
