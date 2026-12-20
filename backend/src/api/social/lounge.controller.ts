import { Router } from "express";
import { z } from "zod";
import { requireAuth, type AuthedRequest } from "../../middleware/auth";
import { asyncHandler } from "../../middleware/asyncHandler";
import { getFirestore, getFirestoreFieldValue } from "../../storage/firebase-admin";

/**
 * Lounge chat — user-to-user messages in the shared `realtime_chats/lobby`
 * room, the same collection the web lobby chat (frontend/features/
 * realtime-chat) writes to. The deployed Cloud Functions
 * sendChatPushNotification / translateChatMessage already watch this path, so
 * messages sent from the app get the same push + translation pipeline.
 *
 * Native clients have no Firebase SDK, so this thin REST surface does the
 * read/write through the admin Firestore client in the storage layer.
 */
const router = Router();

const ROOM = "lobby";
const FETCH_LIMIT = 200;
const RETURN_LIMIT = 60;
const MAX_TEXT = 2000;

function createdAtMillis(value: unknown): number | null {
  if (typeof value === "string") {
    const ms = Date.parse(value);
    return Number.isNaN(ms) ? null : ms;
  }
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  if (value && typeof value === "object") {
    const toMillis = (value as { toMillis?: unknown }).toMillis;
    if (typeof toMillis === "function") return (toMillis as () => number).call(value);
    const seconds = (value as { seconds?: unknown }).seconds;
    if (typeof seconds === "number") return seconds * 1000;
  }
  return null;
}

router.get(
  "/messages",
  requireAuth,
  asyncHandler(async (_req, res) => {
    const db = getFirestore();
    if (!db) {
      res.status(503).json({ error: "Chat is unavailable right now." });
      return;
    }
    const snap = await db.collection("realtime_chats").doc(ROOM).collection("messages").limit(FETCH_LIMIT).get();
    const messages = snap.docs
      .map((doc) => {
        const m = doc.data();
        return {
          id: doc.id,
          senderId: typeof m.senderId === "string" ? m.senderId : "",
          senderName: typeof m.senderName === "string" ? m.senderName : "",
          text: typeof m.text === "string" ? m.text : "",
          createdAtMillis: createdAtMillis(m.createdAt) ?? 0,
        };
      })
      .filter((m) => m.text.trim().length > 0)
      .sort((a, b) => a.createdAtMillis - b.createdAtMillis)
      .slice(-RETURN_LIMIT);
    res.setHeader("Cache-Control", "no-store");
    res.json({ ok: true, data: { messages } });
  }),
);

const sendSchema = z
  .object({ text: z.string().trim().min(1).max(MAX_TEXT) })
  .strict();

router.post(
  "/messages",
  requireAuth,
  asyncHandler(async (req, res) => {
    const parsed = sendSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Write a message of 1–2000 characters." });
      return;
    }
    const user = (req as AuthedRequest).user;
    const db = getFirestore();
    if (!db) {
      res.status(503).json({ error: "Chat is unavailable right now." });
      return;
    }
    const fieldValue = getFirestoreFieldValue();
    const added = await db
      .collection("realtime_chats")
      .doc(ROOM)
      .collection("messages")
      .add({
        senderId: user.id,
        senderName: user.fullName ?? "",
        text: parsed.data.text,
        createdAt: fieldValue ? fieldValue.serverTimestamp() : new Date().toISOString(),
      });
    res.status(201).json({
      ok: true,
      data: {
        id: added.id,
        senderId: user.id,
        senderName: user.fullName ?? "",
        text: parsed.data.text,
        createdAtMillis: Date.now(),
      },
    });
  }),
);

export default router;
