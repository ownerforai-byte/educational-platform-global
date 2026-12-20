import { Router } from "express";
import { z } from "zod";
import { FieldValue } from "firebase-admin/firestore";
import { requireAuth, type AuthedRequest } from "../../middleware/auth";
import { supportRequestLimit } from "../../middleware/rateLimit";
import { getFirestore } from "../../storage/firebase-admin";
import { sendMail } from "../../utils/mailer";

/**
 * Support intake for account deletion, AI-content reports and feedback.
 *
 * Ported onto current main from PR #3 (the branch also carried a large stale
 * docs/workflow delta). Identity is read from the verified session, never from
 * the body; HTML is escaped; a failed delivery is never reported as success.
 *
 * Feedback additionally goes through a durable queue: it is recorded in
 * Firestore (`feedback_queue`, with a running number from
 * `feedback_queue_counters/feedback`) before forwarding to the owner inbox, so
 * nothing is lost when mail delivery is down. A Cloud Function
 * (firebase/functions/src/feedback-notifications.ts) watches the doc turning
 * "forwarded" and asks POST /confirm to email the sender the confirmation.
 */
const router = Router();

const OWNER_INBOX = "ravikisan1814@gmail.com";
const QUEUE_COLLECTION = "feedback_queue";
const COUNTER_COLLECTION = "feedback_queue_counters";

const schema = z
  .object({
    kind: z.enum(["account_deletion", "ai_report", "feedback"]),
    message: z.string().trim().min(10).max(4000),
    /** Feedback only: which feedback category the learner picked. */
    category: z.string().trim().max(80).optional(),
    /** Feedback only: optional 1–5 experience rating. */
    rating: z.number().int().min(1).max(5).optional(),
  })
  .strict();

const escapeHtml = (text: string) =>
  text.replace(/[&<>"']/g, (char) =>
    ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    })[char] ?? char,
  );

/** Next queue number from the counter doc; null when Firestore is unavailable. */
async function allocateQueueNumber(): Promise<number | null> {
  const db = getFirestore();
  if (!db) return null;
  try {
    const counter = db.collection(COUNTER_COLLECTION).doc("feedback");
    return await db.runTransaction(async (tx) => {
      const snap = await tx.get(counter);
      const last = snap.data()?.last;
      const next = (typeof last === "number" && Number.isFinite(last) ? last : 0) + 1;
      tx.set(counter, { last: next }, { merge: true });
      return next;
    });
  } catch (error) {
    console.warn(
      "[support] queue number allocation failed:",
      error instanceof Error ? error.message : error,
    );
    return null;
  }
}

// No premium/approval gate: every authenticated account may request deletion.
// The account-scoped limiter follows auth; global IP limits still apply.
router.post("/", requireAuth, supportRequestLimit, async (req, res) => {
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Choose a request type and enter 10–4000 characters." });
    return;
  }
  const user = (req as AuthedRequest).user;
  const { kind, message, category, rating } = parsed.data;
  const extra =
    kind === "feedback"
      ? `Category: ${category ?? "(none)"}\nRating: ${rating ? `${rating}/5` : "(none)"}\n`
      : "";

  // Record feedback in the durable queue first (number + status "queued").
  let queueNumber: number | null = null;
  let queueId: string | null = null;
  if (kind === "feedback") {
    const number = await allocateQueueNumber();
    const db = getFirestore();
    if (number !== null && db) {
      try {
        const added = await db.collection(QUEUE_COLLECTION).add({
          number,
          kind,
          category: category ?? null,
          rating: rating ?? null,
          message,
          accountId: user.id,
          accountEmail: user.email,
          status: "queued",
          confirmationSent: false,
          createdAt: FieldValue.serverTimestamp(),
        });
        queueNumber = number;
        queueId = added.id;
      } catch (error) {
        console.warn(
          "[support] queue record failed:",
          error instanceof Error ? error.message : error,
        );
      }
    }
  }

  const text = `Type: ${kind}\n${queueNumber ? `Queue number: ${queueNumber}\n` : ""}${extra}Account: ${user.id}\nEmail: ${user.email}\n\n${message}`;
  const result = await sendMail({
    to: OWNER_INBOX,
    subject:
      kind === "account_deletion"
        ? "Account deletion request"
        : kind === "ai_report"
          ? "AI content report"
          : `Feedback${queueNumber ? ` #${queueNumber}` : ""}${category ? `: ${category}` : ""}`,
    text,
    html: `<pre>${escapeHtml(text)}</pre>`,
  });

  if (queueId) {
    const db = getFirestore();
    await db
      ?.collection(QUEUE_COLLECTION)
      .doc(queueId)
      .set(
        result.sent
          ? { status: "forwarded", forwardedAt: FieldValue.serverTimestamp() }
          : { status: "failed" },
        { merge: true },
      )
      .catch(() => undefined);
  }

  if (!result.sent) {
    res.status(503).json({
      error: queueNumber
        ? `Your message is under queue (No. ${queueNumber}) but forwarding is unavailable right now. Please retry or contact ${OWNER_INBOX}.`
        : "Request delivery is unavailable. Please retry or contact ravikisan1814@gmail.com.",
    });
    return;
  }
  const notice =
    kind === "account_deletion"
      ? "Your account deletion request was delivered to support for review. Identity verification is required before deletion."
      : kind === "ai_report"
        ? "Your AI content report was delivered to support for review."
        : `Your message is under queue (No. ${queueNumber ?? "?"}). It has been forwarded; a confirmation will reach your account email.`;
  res.status(202).json({ message: notice });
});

const confirmSchema = z
  .object({
    number: z.number().int().positive(),
    to: z.string().trim().email().max(200),
  })
  .strict();

/**
 * Internal callback used by the Cloud Function once a queued feedback doc is
 * "forwarded": emails the sender the confirmation. Guarded by the shared cron
 * key (same bridge as the community-bot cron calls), never by a user session.
 */
router.post("/confirm", async (req, res) => {
  const expected = process.env.COMMUNITY_BOT_CRON_KEY?.trim();
  if (!expected || req.get("x-community-bot-cron-key") !== expected) {
    res.sendStatus(401);
    return;
  }
  const parsed = confirmSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid confirmation payload." });
    return;
  }
  const { number, to } = parsed.data;
  const text = `Your message (No. ${number}) is successfully received. Support will review it and reply if needed.`;
  const result = await sendMail({
    to,
    subject: `Your message is successfully received (No. ${number})`,
    text,
    html: `<p>${escapeHtml(text)}</p>`,
  });
  if (!result.sent) {
    res.status(503).json({ error: "Confirmation mail unavailable." });
    return;
  }
  res.status(202).json({ ok: true });
});

export default router;
