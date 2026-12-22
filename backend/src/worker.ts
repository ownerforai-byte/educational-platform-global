/**
 * Background worker entrypoint (architecture phase 4).
 *
 *   npm run worker --workspace backend     (dev: tsx)
 *   node dist/worker.js                    (prod: Cloud Run / VM / container)
 *
 * Consumes every BullMQ queue in jobs/queues.ts. Requires REDIS_URL; exits
 * with a clear message otherwise. Runs separately from the HTTP API because
 * Cloud Functions instances are not long-lived consumers.
 */
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, "..", ".env") });
dotenv.config({ path: path.join(__dirname, "..", "..", ".env") });

const { startTelemetry } = await import("./telemetry.js");
await startTelemetry();

const { Worker } = await import("bullmq");
const { redisConnectionOptions } = await import("./lib/redis.js");
const { QUEUE_NAMES, getJobHandler } = await import("./jobs/queues.js");
const { registerAllJobHandlers } = await import("./jobs/handlers.js");
const { logger } = await import("./lib/logger.js");
const { jobsProcessed } = await import("./lib/metrics.js");

const connection = redisConnectionOptions();
if (!connection) {
  console.error("[worker] REDIS_URL is not set — nothing to consume. Exiting.");
  process.exit(1);
}

registerAllJobHandlers();

const concurrency = Math.max(1, Number(process.env.WORKER_CONCURRENCY) || 4);
const workers = QUEUE_NAMES.map((queue) => {
  const worker = new Worker(
    queue,
    async (job) => {
      const handler = getJobHandler(queue);
      if (!handler) throw new Error(`no handler for queue ${queue}`);
      await handler({ name: job.name, data: job.data });
    },
    { connection, concurrency },
  );
  worker.on("completed", () => jobsProcessed.inc({ queue, outcome: "ok" }));
  worker.on("failed", (job, err) => {
    jobsProcessed.inc({ queue, outcome: "error" });
    logger.warn("worker.job_failed", { queue, jobId: job?.id, name: job?.name, error: err.message });
  });
  return worker;
});

logger.info("worker.started", { queues: [...QUEUE_NAMES], concurrency });

async function shutdown(signal: string) {
  logger.info("worker.shutdown", { signal });
  await Promise.all(workers.map((w) => w.close()));
  process.exit(0);
}
process.on("SIGTERM", () => void shutdown("SIGTERM"));
process.on("SIGINT", () => void shutdown("SIGINT"));
