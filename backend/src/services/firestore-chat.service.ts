import { logger } from "../lib/logger.js";
import { saveDocument, getDocument, batchWrite, query } from "./firestore-client.js";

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
