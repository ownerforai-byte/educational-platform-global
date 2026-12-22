import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import * as Sentry from "@sentry/node";
import { checkStartupEnv } from "./config/env";
import { HOST, PORT } from "./config/server";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, "..", ".env") });
dotenv.config({ path: path.join(__dirname, "..", "..", ".env") });

// Error monitoring (owner request 2026-10-27): Sentry initializes BEFORE
// Express listens, and ONLY when SENTRY_DSN is present — no DSN, no
// telemetry, so local dev and CI stay untouched. DSN values are never
// committed (see backend/.env.example for the placeholder).
if (process.env.SENTRY_DSN) {
  Sentry.init({
    dsn: process.env.SENTRY_DSN,
    environment: process.env.NODE_ENV ?? "development",
    // Lean free-tier setup: errors + request context only, no tracing.
    tracesSampleRate: 0,
  });
  // Propagate x-request-id onto every captured event when present on the hint.
  Sentry.addEventProcessor((event, hint) => {
    const maybe = hint as { request?: { headers?: Record<string, unknown> } };
    const raw = maybe.request?.headers?.["x-request-id"];
    const requestId = Array.isArray(raw) ? String(raw[0]) : typeof raw === "string" ? raw : undefined;
    if (requestId) {
      event.tags = { ...event.tags, request_id: requestId };
    }
    return event;
  });
  console.log("[Sentry] error monitoring enabled");
}

// Fail fast: a production deploy missing its critical configuration must not
// boot and serve empty data from a mock store (see config/env.ts).
if (!checkStartupEnv()) {
  process.exit(1);
}

// Opt-in OpenTelemetry tracing — must start before ./app loads its modules.
const { startTelemetry } = await import("./telemetry.js");
await startTelemetry();

const { getPostHog } = await import("./lib/posthog.js");
const posthog = getPostHog();
const { posthogLog, shutdownPostHogLogs } = await import("./lib/posthog-logs.js");

const { createApp } = await import("./app");

const app = createApp();

// Daily CONTENT spark refill runs as Firebase scheduled Function
// `creditsDailyReset` (see firebase/functions/src/jobs/resetCredits.ts).
// Lazy ensureDailyCredits on each request remains the safety net.

const server = app.listen(PORT, HOST, () => {
  console.log(`Backend server running on http://${HOST}:${PORT}`);
  posthogLog("info", "api server started", { port: Number(PORT) });
});

// Verner AI community post — exactly once per UTC day. The run is idempotent:
// it checks the feed (in-process guard + persisted post) before purging and
// reposting, so restarts and multi-instance boots never stack duplicates.
// Fire-and-forget: a failed post must never block or crash the server.
if (process.env.DISABLE_COMMUNITY_BOT_DAILY !== "1") {
  const { runCommunityBotDailyPublicPost } = await import(
    "./services/community-bot-scheduler.js"
  );
  const { runAiTurn } = await import("./lib/ai-observability.js");
  setTimeout(() => {
    runAiTurn(() => runCommunityBotDailyPublicPost())
      .then((result) => {
        if (result.ok) {
          console.log(
            `[CommunityBot] daily post ${result.alreadyPostedToday ? "already live (skipped repost)" : `published id=${result.id}`}`,
          );
        } else {
          console.warn(`[CommunityBot] daily post skipped: ${result.reason}`);
        }
      })
      .catch((err) => {
        console.warn("[CommunityBot] daily post failed:", err instanceof Error ? err.message : err);
      });
    // 24 h cadence for the lifetime of the process (boots are guarded above).
    setInterval(() => {
      runAiTurn(() => runCommunityBotDailyPublicPost()).catch(() => {});
    }, 24 * 60 * 60 * 1000).unref();
  }, 15_000).unref();
}

let isShuttingDown = false;
function gracefulShutdown(signal: string) {
  if (isShuttingDown) return;
  isShuttingDown = true;
  console.log(`[Lifecycle] Received ${signal}. Draining connections and shutting down gracefully...`);
  posthogLog("info", "api server shutting down", { signal });

  server.close(async (err) => {
    // Flush queued PostHog events; bounded, and never blocks the exit on failure.
    await Promise.all([posthog?.shutdown(3000)?.catch(() => {}), shutdownPostHogLogs()]);
    if (err) {
      console.error("[Lifecycle] Error during server close:", err);
      process.exit(1);
    }
    console.log("[Lifecycle] HTTP server closed gracefully.");
    process.exit(0);
  });

  // Force close if connections take longer than 10 seconds to drain
  setTimeout(() => {
    console.error("[Lifecycle] Forced shutdown due to timeout (in-flight requests didn't finish).");
    process.exit(1);
  }, 10000).unref();
}

process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
process.on("SIGINT", () => gracefulShutdown("SIGINT"));

process.on("unhandledRejection", (reason: unknown) => {
  console.error("[Lifecycle] Unhandled Rejection at promise:", reason);
});

process.on("uncaughtException", (error: Error) => {
  console.error("[Lifecycle] Uncaught Exception:", error);
  gracefulShutdown("uncaughtException");
});
