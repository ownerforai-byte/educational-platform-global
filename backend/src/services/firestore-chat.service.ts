import { logger } from "../lib/logger.js";
import { getFirestore } from "../storage/firebase-admin.js";
import { saveDocument, getDocument, batchWrite, query, deleteDocument } from "./firestore-client.js";

/**
 * Represents a single AI chat message with metadata.
 */
export interface ChatMessage {
  messageId: string; // unique ID per message
  role: "user" | "assistant";
  content: string;
  tokens?: { input: number; output: number };
  createdAt: Date;
  metadata?: { model: string; temperature: number };
}

/**
 * Save a single chat message to Firestore.
 * Writes to: users/{uid}/conversations/{conversationId}/messages/{messageId}
 *
 * @param uid User ID
 * @param conversationId Conversation ID
 * @param message Chat message to save
 * @param requestId Optional request ID for correlation logging
 * @throws {FirestoreError} If save operation fails after retries
 */
export async function saveChatMessage(
  uid: string,
  conversationId: string,
  message: ChatMessage,
  requestId?: string,
): Promise<void> {
  const startTime = Date.now();

  try {
    const collection = `users/${uid}/conversations/${conversationId}/messages`;
    const docId = message.messageId;

    const firestoreData = {
      messageId: message.messageId,
      role: message.role,
      content: message.content,
      tokens: message.tokens || null,
      createdAt: message.createdAt,
      metadata: message.metadata || null,
    };

    await saveDocument(collection, docId, firestoreData, requestId);

    // Best-effort parent conversation metadata update so GET /sessions can discover
    // Firestore-backed threads even when Postgres + R2 are unavailable.
    try {
      const db = getFirestore() as any;
      const convDocRef = db?.collection?.(`users/${uid}/conversations`)?.doc?.(conversationId);
      if (convDocRef && typeof convDocRef.set === "function") {
        const metaPatch: Record<string, unknown> = {
          session: conversationId,
          updatedAt: message.createdAt,
        };
        if (message.role === "user") {
          metaPatch.lastUserPrompt = message.content.slice(0, 80);
        }
        await convDocRef.set(metaPatch, { merge: true });
      }
    } catch {
      // Conversation index update is best-effort; never fail message persistence on it.
    }

    const durationMs = Date.now() - startTime;
    logger.info("[FirestoreChat] Saved messageId=" + docId + " ConvId=" + conversationId + " Duration=" + durationMs + "ms", {
      messageId: message.messageId,
      conversationId,
      role: message.role,
      durationMs,
      status: "success",
      ...(requestId ? { requestId } : {}),
    });
  } catch (error) {
    const durationMs = Date.now() - startTime;
    logger.error("[FirestoreChat] Failed to save message", {
      messageId: message.messageId,
      conversationId,
      durationMs,
      error: error instanceof Error ? error.message : String(error),
      errorCode: (error as any)?.code,
      status: "failed",
      ...(requestId ? { requestId } : {}),
    });
    throw error;
  }
}

/**
 * Retrieve chat history from Firestore with pagination.
 * Queries: users/{uid}/conversations/{conversationId}/messages
 * Sorted by createdAt ascending (oldest first).
 * Returns empty array on read failure (graceful degradation).
 *
 * @param uid User ID
 * @param conversationId Conversation ID
 * @param options Pagination options
 * @param options.limit Max results (default 50)
 * @param options.startAfter Query messages created after this date
 * @param requestId Optional request ID for correlation logging
 * @returns Array of chat messages sorted by createdAt (empty array on error)
 */
export async function getChatHistory(
  uid: string,
  conversationId: string,
  options: { limit?: number; startAfter?: Date } = {},
  requestId?: string,
): Promise<ChatMessage[]> {
  const startTime = Date.now();
  const limit = options.limit || 50;

  try {
    const collection = `users/${uid}/conversations/${conversationId}/messages`;

    // Build filters: createdAt >= startAfter if provided
    const filters: Array<[string, string, any]> = [];
    if (options.startAfter) {
      filters.push(["createdAt", ">=", options.startAfter]);
    }

    // Query with filters and limit
    const docs = await query(collection, filters, limit, requestId);

    // Sort by createdAt (oldest first) and limit
    const messages: ChatMessage[] = docs
      .filter((doc) => !doc.deleted && typeof doc.content === "string" && doc.content.length > 0)
      .map((doc) => ({
        messageId: doc.messageId,
        role: doc.role as "user" | "assistant",
        content: doc.content,
        tokens: doc.tokens || undefined,
        createdAt: doc.createdAt instanceof Date ? doc.createdAt : new Date(doc.createdAt),
        metadata: doc.metadata || undefined,
      }))
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())
      .slice(0, limit);

    const durationMs = Date.now() - startTime;
    logger.info("[FirestoreChat] Retrieved chat history", {
      conversationId,
      messageCount: messages.length,
      limit,
      durationMs,
      filterCount: filters.length,
      status: "success",
      ...(requestId ? { requestId } : {}),
    });

    return messages;
  } catch (error) {
    const durationMs = Date.now() - startTime;
    logger.warn("[FirestoreChat] Failed to retrieve chat history (returning empty array)", {
      conversationId,
      limit,
      durationMs,
      error: error instanceof Error ? error.message : String(error),
      errorCode: (error as any)?.code,
      status: "read_error_fallback",
      ...(requestId ? { requestId } : {}),
    });
    // Graceful degradation: return empty array on query failure
    return [];
  }
}

/**
 * Batch save multiple chat messages to Firestore.
 * Atomically writes up to 50 messages; for larger batches, splits into multiple atomic transactions.
 *
 * @param uid User ID
 * @param conversationId Conversation ID
 * @param messages Array of chat messages to save
 * @param requestId Optional request ID for correlation logging
 * @throws {FirestoreError} If batch write fails after retries
 */
export async function batchSaveChatMessages(
  uid: string,
  conversationId: string,
  messages: ChatMessage[],
  requestId?: string,
): Promise<void> {
  const startTime = Date.now();
  const BATCH_SIZE = 50;

  if (messages.length === 0) {
    logger.debug("[FirestoreChat] batchSaveChatMessages called with empty messages", {
      conversationId,
      ...(requestId ? { requestId } : {}),
    });
    return;
  }

  try {
    // Split messages into batches of 50
    const batches: ChatMessage[][] = [];
    for (let i = 0; i < messages.length; i += BATCH_SIZE) {
      batches.push(messages.slice(i, i + BATCH_SIZE));
    }

    const totalBatches = batches.length;
    let successfulBatches = 0;

    // Process each batch
    for (let batchIndex = 0; batchIndex < batches.length; batchIndex++) {
      const batch = batches[batchIndex];
      const batchNumber = batchIndex + 1;
      const batchStartTime = Date.now();

      const writes = batch.map((message) => ({
        type: "set" as const,
        collection: `users/${uid}/conversations/${conversationId}/messages`,
        docId: message.messageId,
        data: {
          messageId: message.messageId,
          role: message.role,
          content: message.content,
          tokens: message.tokens || null,
          createdAt: message.createdAt,
          metadata: message.metadata || null,
        },
      }));

      try {
        await batchWrite(writes, requestId);
        const batchDurationMs = Date.now() - batchStartTime;

        logger.info(
          `[FirestoreChat] Batch write complete: ${batch.length}/${messages.length} messages, Duration=${batchDurationMs}ms`,
          {
            conversationId,
            batchNumber,
            totalBatches,
            batchSize: batch.length,
            batchDurationMs,
            status: "success",
            ...(requestId ? { requestId } : {}),
          },
        );

        successfulBatches++;
      } catch (batchErr) {
        const batchDurationMs = Date.now() - batchStartTime;
        logger.error("[FirestoreChat] Batch write failed", {
          conversationId,
          batchNumber,
          totalBatches,
          batchSize: batch.length,
          batchDurationMs,
          error: batchErr instanceof Error ? batchErr.message : String(batchErr),
          errorCode: (batchErr as any)?.code,
          status: "failed",
          ...(requestId ? { requestId } : {}),
        });
        throw batchErr;
      }
    }

    const durationMs = Date.now() - startTime;
    logger.info("[FirestoreChat] All message batches saved successfully", {
      conversationId,
      totalMessages: messages.length,
      totalBatches,
      successfulBatches,
      durationMs,
      avgBatchDurationMs: Math.round(durationMs / totalBatches),
      status: "complete",
      ...(requestId ? { requestId } : {}),
    });
  } catch (error) {
    const durationMs = Date.now() - startTime;
    logger.error("[FirestoreChat] Failed to batch save messages", {
      conversationId,
      messageCount: messages.length,
      durationMs,
      error: error instanceof Error ? error.message : String(error),
      errorCode: (error as any)?.code,
      status: "failed",
      ...(requestId ? { requestId } : {}),
    });
    throw error;
  }
}

/**
 * Delete saved chat messages in Firestore for one conversation (or all
 * conversations for `uid` when `conversationId` is null). Degrades gracefully
 * so Postgres/R2 deletion still completes if Firestore is unconfigured.
 */
export async function deleteChatHistory(
  uid: string,
  conversationId: string | null,
  requestId?: string,
  knownSessions: string[] = [],
): Promise<number> {
  let deletedCount = 0;

  const deleteSingleConversation = async (convId: string): Promise<number> => {
    const collPath = `users/${uid}/conversations/${convId}/messages`;
    let count = 0;
    const db = getFirestore() as any;
    const colRef = db?.collection?.(collPath);

    if (colRef && typeof colRef.listDocuments === "function") {
      const docRefs: any[] = await colRef.listDocuments();
      for (const ref of docRefs) {
        if (typeof ref.delete === "function") {
          await ref.delete();
        } else {
          await saveDocument(collPath, ref.id, { deleted: true, content: "" }, requestId);
        }
        count += 1;
      }
      const parentDocRef = db?.collection?.(`users/${uid}/conversations`)?.doc?.(convId);
      if (parentDocRef && typeof parentDocRef.delete === "function") {
        await parentDocRef.delete().catch(() => undefined);
      }
      return count;
    }

    // Fallback for test mocks or wrappers without listDocuments():
    const docs = await query(collPath, [], 500, requestId);
    for (const doc of docs) {
      const id = String(doc.id ?? doc.messageId ?? "");
      if (!id) continue;
      await deleteDocument(collPath, id, requestId);
      count += 1;
    }
    return count;
  };

  try {
    if (conversationId) {
      deletedCount = await deleteSingleConversation(conversationId);
    } else {
      const targets = new Set<string>(knownSessions.filter(Boolean));
      const db = getFirestore() as any;
      const convCol = db?.collection?.(`users/${uid}/conversations`);
      if (convCol && typeof convCol.listDocuments === "function") {
        const refs: any[] = await convCol.listDocuments();
        for (const ref of refs) {
          if (ref?.id) targets.add(String(ref.id));
        }
      }
      if (targets.size === 0) targets.add("default");
      for (const convId of targets) {
        deletedCount += await deleteSingleConversation(convId);
      }
    }
    return deletedCount;
  } catch (err) {
    logger.warn("[FirestoreChat] Failed to delete chat history from Firestore", {
      userId: uid,
      conversationId: conversationId ?? "*",
      error: err instanceof Error ? err.message : String(err),
      ...(requestId ? { requestId } : {}),
    });
    return deletedCount;
  }
}

/**
 * List conversation summaries stored under `users/{uid}/conversations` in Firestore.
 * Returns [] safely when Firestore is uninitialized or empty.
 */
export async function listFirestoreChatSessions(
  uid: string,
  prefix = "",
): Promise<Array<{ session: string; messages: number; lastMessageAt: string; preview: string }>> {
  try {
    const db = getFirestore() as any;
    const convCol = db?.collection?.(`users/${uid}/conversations`);
    if (!convCol || typeof convCol.get !== "function") return [];
    const snapshot = await convCol.get();
    const docs: any[] = snapshot?.docs ?? [];
    const sessions: Array<{ session: string; messages: number; lastMessageAt: string; preview: string }> = [];
    for (const doc of docs) {
      const data = typeof doc.data === "function" ? doc.data() : {};
      const session = String(data?.session ?? doc.id ?? "");
      if (!session) continue;
      if (prefix && !session.startsWith(prefix)) continue;
      const rawUpdated = data?.updatedAt;
      const updatedDate =
        rawUpdated instanceof Date
          ? rawUpdated
          : rawUpdated && typeof rawUpdated.toDate === "function"
            ? rawUpdated.toDate()
            : rawUpdated
              ? new Date(rawUpdated)
              : new Date(0);
      const iso = Number.isNaN(updatedDate.getTime()) ? new Date(0).toISOString() : updatedDate.toISOString();
      sessions.push({
        session,
        messages: typeof data?.messageCount === "number" && data.messageCount > 0 ? data.messageCount : 1,
        lastMessageAt: iso,
        preview: typeof data?.lastUserPrompt === "string" ? data.lastUserPrompt.slice(0, 80) : "",
      });
    }
    sessions.sort((a, b) => b.lastMessageAt.localeCompare(a.lastMessageAt));
    return sessions;
  } catch (err) {
    logger.warn("[FirestoreChat] Failed to list chat sessions", {
      userId: uid,
      error: err instanceof Error ? err.message : String(err),
    });
    return [];
  }
}
