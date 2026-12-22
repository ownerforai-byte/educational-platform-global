/**
 * Shared PostHog server client.
 *
 * One lazily-created posthog-node client per process. Returns `null` when
 * PostHog is not configured, so callers use `getPostHog()?.capture(...)`.
 */
import { PostHog, type EventMessage } from "posthog-node";
import { isProductionEnv } from "../config/env.js";
import { logger } from "./logger.js";

let client: PostHog | null | undefined;

export function getPostHog(): PostHog | null {
  if (client !== undefined) return client;

  const token = process.env.POSTHOG_PROJECT_TOKEN?.trim();
  const host = process.env.POSTHOG_HOST?.trim();
  if (!token || !host) {
    if (!isProductionEnv()) {
      const missing = token ? "POSTHOG_HOST" : "POSTHOG_PROJECT_TOKEN";
      logger.warn(
        `${missing} variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once ${missing} is configured`,
      );
    }
    client = null;
    return client;
  }

  // The API also runs on serverless (Cloud Functions / Cloud Run), so send
  // immediately and keep the wait short for handlers that await a flush.
  client = new PostHog(token, {
    host,
    // AI privacy mode: prompt and completion content is redacted, never stored.
    privacyMode: true,
    enableExceptionAutocapture: true,
    flushAt: 1,
    flushInterval: 0,
    requestTimeout: 2000,
    fetchRetryCount: 0,
  });
  return client;
}

/**
 * Capture one event and wait for it to be sent (the API can run serverless).
 * Never rejects, so analytics cannot fail a request. Pass `fresh` when the
 * event belongs to someone other than the caller, so the caller's request
 * context (session, IP) is not attached to it.
 */
export async function captureEvent(
  message: EventMessage,
  { fresh = false }: { fresh?: boolean } = {},
): Promise<void> {
  const posthog = getPostHog();
  if (!posthog) return;
  if (fresh) posthog.withContext({}, () => posthog.capture(message), { fresh: true });
  else posthog.capture(message);
  await posthog.flush().catch(() => {});
}

/**
 * Run the rest of a request as an authenticated user, so every event and
 * exception captured inside `fn` carries their distinct id.
 */
export function runAsPostHogUser(userId: string, fn: () => void): void {
  const posthog = getPostHog();
  if (!posthog) return fn();
  posthog.withContext({ distinctId: userId }, fn);
}

/** Attach person properties to the user's stable id when a session is issued. */
export async function identifyPostHogUser(user: {
  id: string;
  email?: string | null;
  fullName?: string | null;
  role?: string | null;
  plan?: string | null;
}): Promise<void> {
  const posthog = getPostHog();
  if (!posthog || !user.id) return;
  posthog.identify({
    distinctId: user.id,
    properties: {
      $set: {
        ...(user.email ? { email: user.email } : {}),
        ...(user.fullName ? { name: user.fullName } : {}),
        ...(user.role ? { role: user.role } : {}),
        ...(user.plan ? { plan: user.plan } : {}),
      },
    },
  });
  await posthog.flush().catch(() => {});
}
