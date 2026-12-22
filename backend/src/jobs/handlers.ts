/**
 * Job handlers — wired once by `registerAllJobHandlers()` (API process for the
 * inline fallback, worker process for BullMQ). Handlers import their domain
 * lazily so the API boot path stays light.
 */
import { registerJobHandler } from "./queues.js";

export interface NotificationJob {
  userId: string;
  payload: Parameters<typeof import("../notifications/notification.service.js").sendNotification>[1];
}

export interface EmbeddingsJob {
  /** Corpus source ids to (re)embed; empty = nothing. */
  sourceIds: string[];
}

let registered = false;

export function registerAllJobHandlers(): void {
  if (registered) return;
  registered = true;

  registerJobHandler("notifications", async ({ data }) => {
    const job = data as NotificationJob;
    const { sendNotification } = await import("../notifications/notification.service.js");
    await sendNotification(job.userId, job.payload);
  });

  registerJobHandler("embeddings", async ({ data }) => {
    const job = data as EmbeddingsJob;
    if (!job.sourceIds?.length) return;
    const { embedCorpusSources } = await import("../ai/vector-retrieval.js");
    await embedCorpusSources(job.sourceIds);
  });

  registerJobHandler("webhooks", async ({ name }) => {
    // Reserved for inbound provider webhooks (payments, email events).
    // Unknown webhook jobs are acknowledged so they do not retry forever.
    const { logger } = await import("../lib/logger.js");
    logger.info("jobs.webhook_received", { name });
  });
}
