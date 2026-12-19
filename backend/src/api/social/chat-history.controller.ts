import { Router, Request, Response } from "express";
import { z } from "zod";
import { requireAuth, type AuthedRequest } from "../../middleware/auth";
import { asyncHandler } from "../../middleware/asyncHandler";
import * as chatHistory from "../../services/chat-history.service.js";
import {
  saveChatMessage,
  getChatHistory,
  deleteChatHistory,
  listFirestoreChatSessions,
  type ChatMessage,
} from "../../services/firestore-chat.service.js";
import { logger } from "../../lib/logger.js";
import { initializeListenerRegistry, cleanupListeners } from "../../services/firestore-client.js";
import { v4 as uuidv4 } from "uuid";

/**
 * Per-user AI chat history, mirrored to Supabase (`chat_messages`) and durably
 * persisted in Cloudflare R2. All queries are scoped to the authenticated user;
 * when Supabase is unavailable, history falls back to the user's R2 objects.
 */
const router = Router();

const saveSchema = z.object({
  session: z.string().trim().min(1).max(128).default("default"),
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().min(1).max(120000),
      })
    )
    .min(1)
    .max(200),
});

router.get("/sessions", requireAuth, asyncHandler(async (req: Request, res: Response) => {
  const user = (req as AuthedRequest).user;
  const prefix =
    typeof req.query.prefix === "string"
      ? req.query.prefix.replace(/[%_\\]/g, "").slice(0, 128)
      : "";

  const result = await chatHistory.listChatSessions(user.id, prefix);
  if ("error" in result || result.sessions.length === 0) {
    const firestoreSessions = await listFirestoreChatSessions(user.id, prefix);
    if (firestoreSessions.length > 0 || "error" in result) {
      res.json({ sessions: firestoreSessions, migrated: true });
      return;
    }
  }
  if ("error" in result) {
    res.status(500).json({ error: result.error });
    return;
  }
  res.json({ sessions: result.sessions, migrated: result.migrated });
}));

/** 
 * GET /api/chat-history?session=default&limit=50&startAfter=<timestamp>
 * Retrieve chat messages with cursor-based pagination.
 * - Tries Firestore first (users/{uid}/conversations/{conversationId}/messages)
 * - Fallback to Postgres if Firestore fails
 * - Returns messages sorted by createdAt ascending (oldest first)
 * - Pagination: limit (max 500, default 50), startAfter (timestamp for cursor)
 */
router.get("/", requireAuth, asyncHandler(async (req: Request, res: Response) => {
  const user = (req as AuthedRequest).user;
  const uid = user.id;
  const conversationId = typeof req.query.session === "string" ? req.query.session.slice(0, 128) : "default";
  const requestId = req.get("x-request-id") || `req-${Date.now()}`;

  // Initialize listener registry for this request
  initializeListenerRegistry(requestId);

  try {
    // Parse pagination params
    const limitRaw = Number(req.query.limit);
    const limit = Number.isFinite(limitRaw) ? Math.min(Math.max(Math.trunc(limitRaw), 1), 500) : 50;

    const startAfterRaw = req.query.startAfter;
    let startAfter: Date | undefined;
    if (typeof startAfterRaw === "string") {
      const timestamp = Number(startAfterRaw);
      if (Number.isFinite(timestamp) && timestamp > 0) {
        startAfter = new Date(timestamp);
      }
    }

    // Try Firestore first
    try {
      const firestoreMessages = await getChatHistory(uid, conversationId, { limit, startAfter }, requestId);
      if (firestoreMessages.length > 0) {
        res.set("x-request-id", requestId);
        res.json({
          messages: firestoreMessages,
          source: "firestore",
          migrated: true,
        });
        return;
      }
    } catch (err) {
      // Log Firestore error but continue to fallback
      logger.warn("[chat-history] Firestore read failed, falling back to Postgres", {
        userId: uid,
        conversationId,
        error: err instanceof Error ? err.message : String(err),
        requestId,
      });
    }

    // Fallback to Postgres/R2 whenever Firestore had no messages (e.g. when
    // Firestore is unconfigured or a thread was persisted in Postgres/R2).
    const result = await chatHistory.loadChatSession(uid, conversationId, limit);
    if ("error" in result) {
      if (!startAfter) {
        res.set("x-request-id", requestId);
        res.json({ messages: [], source: "firestore", migrated: true });
        return;
      }
      res.set("x-request-id", requestId);
      res.status(500).json({ error: result.error });
      return;
    }

    res.set("x-request-id", requestId);
    res.json({
      messages: result.messages,
      source: result.messages.length === 0 && !startAfter ? "firestore" : "postgres",
      migrated: result.migrated,
    });
  } finally {
    // Clean up all listeners registered for this request
    const listenersCleanedUp = await cleanupListeners(requestId);
    if (listenersCleanedUp > 0) {
      logger.info("[chat-history] Cleaned up listeners", {
        requestId,
        listenerCount: listenersCleanedUp,
      });
    }
  }
}));

/** POST /api/chat-history — { session, messages: [{role, content}, ...] }. */
router.post("/", requireAuth, asyncHandler(async (req: Request, res: Response) => {
  const parsed = saveSchema.safeParse(req.body);
  if (!parsed.success) {
    logger.warn("[chat-history] invalid save payload", {
      issues: parsed.error.issues.map((issue) => ({
        path: issue.path.join("."),
        code: issue.code,
      })),
    });
    res.status(400).json({ error: "Invalid chat history payload" });
    return;
  }

  const user = (req as AuthedRequest).user;
  const uid = user.id;
  const conversationId = parsed.data.session;
  const requestId = req.get("x-request-id") || uuidv4();

  // Initialize listener registry for this request
  initializeListenerRegistry(requestId);

  try {
    const firestoreMessages: ChatMessage[] = parsed.data.messages.map((msg, idx) => ({
      messageId: `${Date.now()}-${idx}-${uuidv4().split("-")[0]}`,
      role: msg.role,
      content: msg.content,
      createdAt: new Date(),
      metadata: { model: "unknown", temperature: 0 },
    }));

    // Save to Postgres + durable R2 mirror (per-user storage quota uses real user meta)
    const result = await chatHistory.saveChatBatch(uid, conversationId, parsed.data.messages, {
      email: user.email ?? "",
      role: user.role ?? null,
      plan: user.plan ?? null,
    });

    if ("error" in result || result.saved === 0) {
      if ("error" in result && result.log) {
        console.error(
          "[chat-history] save failed:",
          result.log.code,
          result.error,
          JSON.stringify(result.log.details ?? ""),
        );
      }

      // Synchronous Firestore fallback so saving succeeds even when Postgres + R2 both fail
      // (GET /api/chat-history reads Firestore first).
      const outcomes = await Promise.allSettled(
        firestoreMessages.map((msg) => saveChatMessage(uid, conversationId, msg, requestId)),
      );
      const firestoreSaved = outcomes.filter((o) => o.status === "fulfilled").length;
      if (firestoreSaved === firestoreMessages.length && firestoreSaved > 0) {
        logger.info("[chat-history] Saved via Firestore fallback", {
          userId: uid,
          conversationId,
          saved: firestoreSaved,
          requestId,
        });
        res.status(201).json({
          saved: firestoreSaved,
          migrated: true,
          source: "firestore",
          messageIds: firestoreMessages.map((m) => m.messageId),
        });
        return;
      }

      const errorMessage = "error" in result ? result.error : "Failed to save chat history";
      res.status(500).json({ error: errorMessage });
      return;
    }

    // Write to Firestore in parallel (graceful degradation if Firestore fails)
    if (result.saved > 0) {
      // Fire and forget: don't block response on Firestore write
      Promise.all(
        firestoreMessages.map((msg) =>
          saveChatMessage(uid, conversationId, msg, requestId).catch((err) => {
            logger.warn("[chat-history] Firestore write failed, but Postgres succeeded", {
              userId: uid,
              conversationId,
              messageId: msg.messageId,
              error: err instanceof Error ? err.message : String(err),
              requestId,
            });
          }),
        ),
      ).catch(() => {
        // Silence any unhandled rejections from the async Firestore writes
      });
    }

    res.status(201).json({ saved: result.saved, migrated: result.migrated, messageIds: result.saved > 0 ? [] : undefined });
  } finally {
    // Clean up all listeners registered for this request
    const listenersCleanedUp = await cleanupListeners(requestId);
    if (listenersCleanedUp > 0) {
      logger.info("[chat-history] Cleaned up listeners", {
        requestId,
        listenerCount: listenersCleanedUp,
      });
    }
  }
}));

/** DELETE /api/chat-history?session=default — clear one session (or all). */
router.delete("/", requireAuth, asyncHandler(async (req: Request, res: Response) => {
  const user = (req as AuthedRequest).user;
  const session = typeof req.query.session === "string" ? req.query.session.slice(0, 128) : null;
  const requestId = req.get("x-request-id") || `req-${Date.now()}`;

  // Initialize listener registry for this request
  initializeListenerRegistry(requestId);

  try {
    const knownSessions = session
      ? []
      : await chatHistory
          .listChatSessions(user.id, "")
          .then((r) => ("sessions" in r ? r.sessions.map((s) => s.session) : []))
          .catch(() => [] as string[]);

    const result = await chatHistory.clearChatHistory(user.id, session);
    if ("error" in result) {
      res.status(500).json({ error: result.error });
      return;
    }
    await deleteChatHistory(user.id, session, requestId, knownSessions);
    res.json({ cleared: result.cleared, migrated: result.migrated });
  } finally {
    // Clean up all listeners registered for this request
    const listenersCleanedUp = await cleanupListeners(requestId);
    if (listenersCleanedUp > 0) {
      logger.info("[chat-history] Cleaned up listeners", {
        requestId,
        listenerCount: listenersCleanedUp,
      });
    }
  }
}));

export default router;
