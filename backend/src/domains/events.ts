/**
 * Domain events (architecture phase 3 — event-driven services).
 *
 * A typed, in-process publish/subscribe bus. Domains publish facts
 * ("topic completed"); other domains react without importing each other.
 * Durable side-effects (push, embeddings) are handed to the BullMQ queues via
 * `enqueue`, so they survive restarts and retry when Redis is configured.
 */
import { logger } from "../lib/logger.js";

export type DomainEvent =
  | { type: "curriculum.topic_completed"; userId: string; topicId: string }
  | { type: "curriculum.content_published"; sourceIds: string[] }
  | { type: "practice.attempt_graded"; userId: string; attemptId: string; score: number }
  | { type: "gamification.streak_extended"; userId: string; days: number }
  | { type: "users.tier_changed"; userId: string; from: string | null; to: string };

type EventOf<K extends DomainEvent["type"]> = Extract<DomainEvent, { type: K }>;
type Handler<K extends DomainEvent["type"]> = (event: EventOf<K>) => void | Promise<void>;

type AnyHandler = (event: DomainEvent) => void | Promise<void>;
const subscribers = new Map<DomainEvent["type"], Set<AnyHandler>>();

export function subscribe<K extends DomainEvent["type"]>(type: K, handler: Handler<K>): () => void {
  let set = subscribers.get(type);
  if (!set) {
    set = new Set();
    subscribers.set(type, set);
  }
  const h = handler as unknown as AnyHandler;
  set.add(h);
  return () => set!.delete(h);
}

/** Fire-and-forget: a failing subscriber is logged, never thrown to the publisher. */
export async function publish(event: DomainEvent): Promise<void> {
  const set = subscribers.get(event.type);
  if (!set?.size) return;
  await Promise.all(
    [...set].map(async (handler) => {
      try {
        await handler(event);
      } catch (err) {
        logger.warn("domain_event.subscriber_failed", {
          type: event.type,
          error: err instanceof Error ? err.message : String(err),
        });
      }
    }),
  );
}

export function resetSubscribersForTests(): void {
  subscribers.clear();
}

let wired = false;
/** Default cross-domain reactions. Called once at app boot. */
export function wireDefaultSubscribers(): void {
  if (wired) return;
  wired = true;
  subscribe("curriculum.content_published", async ({ sourceIds }) => {
    const { enqueue } = await import("../jobs/queues.js");
    await enqueue("embeddings", "reembed", { sourceIds });
  });
}
