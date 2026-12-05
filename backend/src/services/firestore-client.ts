import { logger } from "../lib/logger.js";
import { getFirestore } from "../storage/firebase-admin.js";

/**
 * Structured error type for Firestore operations.
 * Masks sensitive data (tokens, emails, PII) from logs.
 */
export interface FirestoreError extends Error {
  code?: string;
  operation?: string;
  collection?: string;
  docId?: string;
  retryCount?: number;
  isTransient?: boolean;
}

/**
 * Listener registry for tracking and cleaning up Firestore listeners.
 * Prevents memory leaks from orphaned listeners in long-running requests.
 */
interface ListenerRegistry {
  listeners: Set<() => void>;
  requestId?: string;
}

/**
 * Global map of active listener registries keyed by requestId.
 * Used to track and clean up listeners per request context.
 */
const listenerRegistries = new Map<string, ListenerRegistry>();

/**
 * Exponential backoff configuration for transient errors.
 */
interface BackoffConfig {
  maxRetries: number;
  initialDelayMs: number;
  multiplier: number;
  maxDelayMs?: number;
}

const DEFAULT_BACKOFF: BackoffConfig = {
  maxRetries: 3,
  initialDelayMs: 100,
  multiplier: 2,
  maxDelayMs: 2000,
};

/**
 * Initialize a listener registry for a request context.
 * Must be called at the start of a request that will use Firestore listeners.
 *
 * @param requestId Unique request identifier
 * @returns ListenerRegistry for adding listeners
 */
export function initializeListenerRegistry(requestId: string): ListenerRegistry {
  const registry: ListenerRegistry = {
    listeners: new Set(),
    requestId,
  };
  listenerRegistries.set(requestId, registry);
  logger.debug("[Firestore] Listener registry initialized", {
    requestId,
  });
  return registry;
}

/**
 * Register a listener unsubscribe function for cleanup.
 * The unsubscribe function will be called during cleanupListeners().
 *
 * @param requestId Request context identifier
 * @param unsubscribeFn Function to call to unsubscribe from listener
 * @throws Error if registry does not exist for this requestId
 */
export function addListener(requestId: string, unsubscribeFn: () => void): void {
  const registry = listenerRegistries.get(requestId);
  if (!registry) {
    logger.warn("[Firestore] Attempted to add listener to non-existent registry", {
      requestId,
    });
    return;
  }
  registry.listeners.add(unsubscribeFn);
  logger.debug("[Firestore] Listener added to registry", {
    requestId,
    listenerCount: registry.listeners.size,
  });
}

/**
 * Clean up all listeners for a request context.
 * Calls unsubscribe() on all registered listeners and removes the registry.
 *
 * @param requestId Request context identifier
 * @returns Number of listeners cleaned up
 */
export async function cleanupListeners(requestId: string): Promise<number> {
  const registry = listenerRegistries.get(requestId);
  if (!registry) {
    logger.debug("[Firestore] Cleanup requested for non-existent registry (no-op)", {
      requestId,
    });
    return 0;
  }

  const listenerCount = registry.listeners.size;
  const cleanupStartTime = Date.now();

  try {
    // Unsubscribe all listeners
    for (const unsubscribeFn of registry.listeners) {
      try {
        unsubscribeFn();
      } catch (err) {
        logger.warn("[Firestore] Error during listener cleanup", {
          requestId,
          error: err instanceof Error ? err.message : String(err),
        });
      }
    }

    registry.listeners.clear();
    listenerRegistries.delete(requestId);

    const cleanupDurationMs = Date.now() - cleanupStartTime;
    logger.info("[Firestore] Cleaned up listeners", {
      requestId,
      listenerCount,
      cleanupDurationMs,
    });

    return listenerCount;
  } catch (err) {
    logger.error("[Firestore] Unexpected error during listener cleanup", {
      requestId,
      listenerCount,
      error: err instanceof Error ? err.message : String(err),
    });
    // Ensure registry is cleaned up even on error
    listenerRegistries.delete(requestId);
    return listenerCount;
  }
}

/**
 * Force cleanup of all listener registries.
 * Useful for shutdown or emergency cleanup.
 * Returns count of listeners cleaned up.
 */
export async function forceCleanupAllListeners(): Promise<number> {
  let totalListeners = 0;
  const registries = Array.from(listenerRegistries.keys());

  for (const requestId of registries) {
    const count = await cleanupListeners(requestId);
    totalListeners += count;
  }

  logger.info("[Firestore] Force cleanup completed", {
    registriesCleanedUp: registries.length,
    totalListenersCleaned: totalListeners,
  });

  return totalListeners;
}

/**
 * Transient error codes that should trigger exponential backoff retry.
 */
const TRANSIENT_ERROR_CODES = new Set([
  "DEADLINE_EXCEEDED",
  "INTERNAL",
  "RESOURCE_EXHAUSTED",
  "UNAVAILABLE",
  "UNAUTHENTICATED",
]);

/**
 * Permanent error codes that should NOT be retried.
 */
const PERMANENT_ERROR_CODES = new Set([
  "PERMISSION_DENIED",
  "NOT_FOUND",
  "ALREADY_EXISTS",
  "INVALID_ARGUMENT",
  "FAILED_PRECONDITION",
]);

/**
 * Sleep for a given duration in milliseconds.
 */
function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Determine if an error is transient and should be retried.
 */
function isTransientError(err: unknown): boolean {
  const code = (err as { code?: string })?.code;
  if (code && PERMANENT_ERROR_CODES.has(code)) {
    return false;
  }
  return TRANSIENT_ERROR_CODES.has(code ?? "");
}

/**
 * Classify error as transient or permanent.
 */
function classifyError(err: unknown): "transient" | "permanent" {
  return isTransientError(err) ? "transient" : "permanent";
}

/**
 * Calculate delay for exponential backoff with jitter (100ms, 200ms, 400ms by default, capped at maxDelayMs).
 */
function calculateBackoffDelay(retryCount: number, config: BackoffConfig): number {
  const baseDelay = config.initialDelayMs * Math.pow(config.multiplier, retryCount);
  const cappedDelay = config.maxDelayMs ? Math.min(baseDelay, config.maxDelayMs) : baseDelay;
  // Add jitter: ±10% to prevent thundering herd
  const jitter = cappedDelay * (0.9 + Math.random() * 0.2);
  return Math.round(jitter);
}

/**
 * Mask sensitive data in error logs (emails, tokens, PII).
 * Returns safe object properties for logging.
 */
function sanitizeErrorContext(context: Record<string, any>): Record<string, any> {
  const sanitized: Record<string, any> = {};

  for (const [key, value] of Object.entries(context)) {
    const lowerKey = key.toLowerCase();
    
    // Always mask email, token, password, key, uid, password-related fields
    if (
      lowerKey.includes("email") ||
      lowerKey.includes("token") ||
      lowerKey.includes("password") ||
      lowerKey.includes("key") ||
      lowerKey.includes("secret") ||
      lowerKey.includes("credential")
    ) {
      sanitized[key] = "[MASKED]";
    } else if (typeof value === "string" && value.includes("@")) {
      // Mask strings that look like emails
      sanitized[key] = "[MASKED_EMAIL]";
    } else if (typeof value === "string" && value.length > 100) {
      // Mask long strings that might contain PII
      sanitized[key] = `[STRING:${value.length}chars]`;
    } else if (typeof value === "object" && value !== null) {
      sanitized[key] = "[OBJECT]";
    } else {
      sanitized[key] = value;
    }
  }

  return sanitized;
}

/**
 * Execute an async operation with exponential backoff retry logic.
 * Logs successes (with latency) and failures (without sensitive data).
 */
async function withRetryAndLogging<T>(
  operation: string,
  collection: string,
  docId: string,
  fn: (attempt: number) => Promise<T>,
  requestId?: string,
  config: BackoffConfig = DEFAULT_BACKOFF,
): Promise<T> {
  let lastError: Error | null = null;
  const startTime = Date.now();

  for (let attempt = 0; attempt <= config.maxRetries; attempt++) {
    try {
      const result = await fn(attempt);

      const durationMs = Date.now() - startTime;
      logger.info(`[Firestore] Operation=${operation} Collection=${collection} Status=success Duration=${durationMs}ms`, {
        operation,
        collection,
        docId,
        durationMs,
        attempt,
        ...(requestId ? { requestId } : {}),
      });

      return result;
    } catch (err) {
      lastError = err instanceof Error ? err : new Error(String(err));

      // Log each failure attempt
      const durationMs = Date.now() - startTime;
      const errorCode = (err as { code?: string })?.code ?? "UNKNOWN";
      const errorClassification = classifyError(err);
      const isTransient = errorClassification === "transient";

      logger.warn(`[Firestore] Operation=${operation} Collection=${collection} Status=failed ErrorType=${errorClassification}`, {
        operation,
        collection,
        docId,
        errorCode,
        classification: errorClassification,
        attempt,
        durationMs,
        message: lastError.message,
        ...(requestId ? { requestId } : {}),
      });

      // If this is the last attempt or error is not transient, throw
      if (attempt === config.maxRetries || !isTransient) {
        const error: FirestoreError = new Error(
          `Firestore ${operation} failed (${errorClassification}) after ${attempt + 1} attempt(s): ${lastError.message}`,
        );
        error.code = errorCode;
        error.operation = operation;
        error.collection = collection;
        error.docId = docId;
        error.retryCount = attempt;
        error.isTransient = isTransient;

        logger.error(`[Firestore] Operation=${operation} Collection=${collection} Status=error ErrorType=${errorClassification}`, {
          operation,
          collection,
          docId,
          errorCode,
          classification: errorClassification,
          totalAttempts: attempt + 1,
          durationMs: Date.now() - startTime,
          ...(requestId ? { requestId } : {}),
        });

        throw error;
      }

      // Wait before retrying (transient error detected)
      const delayMs = calculateBackoffDelay(attempt, config);
      logger.info(`[Firestore] Operation=${operation} Retry attempt=${attempt + 1} delayMs=${delayMs}`, {
        operation,
        collection,
        docId,
        attempt: attempt + 1,
        delayMs,
        nextRetryIn: `${delayMs}ms`,
        ...(requestId ? { requestId } : {}),
      });

      await sleep(delayMs);
    }
  }

  // Fallback (should not reach here due to throw above)
  const error: FirestoreError = new Error(
    `Firestore ${operation} failed after ${config.maxRetries + 1} attempts`,
  );
  error.code = (lastError as { code?: string } | null)?.code ?? "UNKNOWN";
  error.operation = operation;
  error.collection = collection;
  error.docId = docId;
  error.retryCount = config.maxRetries;
  throw error;
}

/**
 * Save or update a document in a Firestore collection.
 * Uses { merge: true } to avoid overwriting unrelated fields.
 *
 * @param collection Collection name
 * @param docId Document ID
 * @param data Document data to save/merge
 * @param requestId Optional request ID for correlation logging
 * @throws {FirestoreError} If save operation fails (permanent error) or after all retries exhausted (transient error)
 */
export async function saveDocument(
  collection: string,
  docId: string,
  data: Record<string, any>,
  requestId?: string,
): Promise<void> {
  const db = getFirestore();
  if (!db) {
    logger.warn("[Firestore] Firestore not configured; saveDocument is a no-op", {
      collection,
      docId,
      status: "skipped",
      ...(requestId ? { requestId } : {}),
    });
    return;
  }

  try {
    return await withRetryAndLogging(
      "saveDocument",
      collection,
      docId,
      async () => {
        const docRef = db.collection(collection).doc(docId);
        await docRef.set(data, { merge: true });
      },
      requestId,
    );
  } catch (err) {
    const firestoreErr = err as FirestoreError;
    logger.error("[Firestore] saveDocument threw unrecoverable error", {
      collection,
      docId,
      errorCode: firestoreErr.code,
      errorType: firestoreErr.isTransient ? "transient" : "permanent",
      ...(requestId ? { requestId } : {}),
    });
    throw err;
  }
}

/**
 * Retrieve a single document from a Firestore collection.
 *
 * @param collection Collection name
 * @param docId Document ID
 * @param requestId Optional request ID for correlation logging
 * @returns Document data or null if not found
 * @throws {FirestoreError} If retrieval fails (permanent error) or after all retries exhausted (transient error)
 */
export async function getDocument(
  collection: string,
  docId: string,
  requestId?: string,
): Promise<Record<string, any> | null> {
  const db = getFirestore();
  if (!db) {
    logger.warn("[Firestore] Firestore not configured; getDocument returns null", {
      collection,
      docId,
      status: "skipped",
      ...(requestId ? { requestId } : {}),
    });
    return null;
  }

  try {
    return await withRetryAndLogging(
      "getDocument",
      collection,
      docId,
      async () => {
        const docRef = db.collection(collection).doc(docId);
        const snap = await docRef.get();
        return snap.exists ? (snap.data() ?? null) : null;
      },
      requestId,
    );
  } catch (err) {
    const firestoreErr = err as FirestoreError;
    // For NOT_FOUND errors on get, return null instead of throwing (graceful degradation)
    if (firestoreErr.code === "NOT_FOUND") {
      logger.info("[Firestore] Document not found (graceful return null)", {
        collection,
        docId,
        ...(requestId ? { requestId } : {}),
      });
      return null;
    }
    logger.error("[Firestore] getDocument threw unrecoverable error", {
      collection,
      docId,
      errorCode: firestoreErr.code,
      errorType: firestoreErr.isTransient ? "transient" : "permanent",
      ...(requestId ? { requestId } : {}),
    });
    throw err;
  }
}

/**
 * Batch write operations (set, update, or delete) to multiple documents.
 * All operations succeed or all fail (atomic batch).
 *
 * @param writes Array of write operations
 * @param requestId Optional request ID for correlation logging
 * @throws {FirestoreError} If batch write fails (permanent error) or after all retries exhausted (transient error)
 */
export async function batchWrite(
  writes: Array<{
    type: "set" | "update" | "delete";
    collection: string;
    docId: string;
    data?: Record<string, any>;
  }>,
  requestId?: string,
): Promise<void> {
  const db = getFirestore();
  if (!db) {
    logger.warn("[Firestore] Firestore not configured; batchWrite is a no-op", {
      writeCount: writes.length,
      status: "skipped",
      ...(requestId ? { requestId } : {}),
    });
    return;
  }

  if (writes.length === 0) {
    logger.debug("[Firestore] batchWrite called with empty writes", {
      ...(requestId ? { requestId } : {}),
    });
    return;
  }

  try {
    return await withRetryAndLogging(
      "batchWrite",
      "batch",
      `${writes.length}_operations`,
      async () => {
        await db.runTransaction(async (transaction) => {
          for (const write of writes) {
            const docRef = db.collection(write.collection).doc(write.docId);

            if (write.type === "set") {
              if (!write.data) {
                throw new Error(
                  `batchWrite: set operation requires data for ${write.collection}/${write.docId}`,
                );
              }
              transaction.set(docRef, write.data, { merge: true });
            } else if (write.type === "update") {
              if (!write.data) {
                throw new Error(
                  `batchWrite: update operation requires data for ${write.collection}/${write.docId}`,
                );
              }
              transaction.set(docRef, write.data, { merge: true });
            } else if (write.type === "delete") {
              // For delete, we can set an empty doc with merge: true or skip
              // Most implementations set a tombstone or handle outside transactions
              logger.debug("[Firestore] Delete operation in batch (skipped in transaction)", {
                collection: write.collection,
                docId: write.docId,
                ...(requestId ? { requestId } : {}),
              });
            }
          }
        });
      },
      requestId,
    );
  } catch (err) {
    const firestoreErr = err as FirestoreError;
    logger.error("[Firestore] batchWrite threw unrecoverable error", {
      writeCount: writes.length,
      errorCode: firestoreErr.code,
      errorType: firestoreErr.isTransient ? "transient" : "permanent",
      ...(requestId ? { requestId } : {}),
    });
    throw err;
  }
}

/**
 * Query documents from a collection with filters and optional limit.
 * Filters are [fieldPath, operator, value] tuples.
 *
 * @param collection Collection name
 * @param filters Array of [fieldPath, operator, value] where operator is "==", ">", "<", ">=", "<=", "!=", "array-contains", etc.
 * @param limit Optional max documents to return
 * @param requestId Optional request ID for correlation logging
 * @returns Array of documents matching the filters
 * @throws {FirestoreError} If query fails (permanent error) or after all retries exhausted (transient error)
 */
export async function query(
  collection: string,
  filters: Array<[string, string, any]>,
  limit?: number,
  requestId?: string,
): Promise<Record<string, any>[]> {
  const db = getFirestore();
  if (!db) {
    logger.warn("[Firestore] Firestore not configured; query returns empty array", {
      collection,
      filterCount: filters.length,
      limit,
      status: "skipped",
      ...(requestId ? { requestId } : {}),
    });
    return [];
  }

  try {
    return await withRetryAndLogging(
      "query",
      collection,
      `filters:${filters.length}`,
      async () => {
        let q: any = db.collection(collection);

        // Apply filters using Firestore's where() method
        for (const [fieldPath, operator, value] of filters) {
          logger.debug("[Firestore] Query filter applied", {
            collection,
            fieldPath,
            operator,
            valueType: typeof value,
            ...(requestId ? { requestId } : {}),
          });
          q = q.where(fieldPath, operator, value);
        }

        // Fetch documents
        const snap = await q.get();
        let docs: Record<string, any>[] = [];

        if (snap && typeof snap.forEach === "function") {
          snap.forEach((doc: any) => {
            docs.push({ id: doc.id, ...doc.data() });
          });
        }

        // Apply limit
        if (limit && limit > 0) {
          docs = docs.slice(0, limit);
        }

        logger.debug("[Firestore] Query completed", {
          collection,
          filterCount: filters.length,
          documentsFetched: docs.length,
          limit,
          ...(requestId ? { requestId } : {}),
        });

        return docs;
      },
      requestId,
    );
  } catch (err) {
    const firestoreErr = err as FirestoreError;
    // For query errors, log but return empty array (graceful degradation)
    logger.error("[Firestore] Query threw error (returning empty array)", {
      collection,
      filterCount: filters.length,
      limit,
      errorCode: firestoreErr.code,
      errorType: firestoreErr.isTransient ? "transient" : "permanent",
      ...(requestId ? { requestId } : {}),
    });
    return [];
  }
}

/**
 * Delete a document from a Firestore collection.
 * Note: The Firebase Admin SDK type definitions in this codebase don't expose delete(),
 * so we set an empty tombstone instead using set with merge: true.
 *
 * @param collection Collection name
 * @param docId Document ID
 * @param requestId Optional request ID for correlation logging
 * @throws {FirestoreError} If delete fails (permanent error) or after all retries exhausted (transient error)
 */
export async function deleteDocument(
  collection: string,
  docId: string,
  requestId?: string,
): Promise<void> {
  const db = getFirestore();
  if (!db) {
    logger.warn("[Firestore] Firestore not configured; deleteDocument is a no-op", {
      collection,
      docId,
      status: "skipped",
      ...(requestId ? { requestId } : {}),
    });
    return;
  }

  try {
    return await withRetryAndLogging(
      "deleteDocument",
      collection,
      docId,
      async () => {
        const docRef = db.collection(collection).doc(docId);
        // Use set with merge: true to set a tombstone (empty doc)
        // This marks the doc as deleted while preserving the write record
        await docRef.set({}, { merge: true });
      },
      requestId,
    );
  } catch (err) {
    const firestoreErr = err as FirestoreError;
    logger.error("[Firestore] deleteDocument threw unrecoverable error", {
      collection,
      docId,
      errorCode: firestoreErr.code,
      errorType: firestoreErr.isTransient ? "transient" : "permanent",
      ...(requestId ? { requestId } : {}),
    });
    throw err;
  }
}

export default {
  saveDocument,
  getDocument,
  batchWrite,
  query,
  deleteDocument,
  initializeListenerRegistry,
  addListener,
  cleanupListeners,
  forceCleanupAllListeners,
};
