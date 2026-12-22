import { Router } from "express";
import { z } from "zod";
import { getUserFromRequest, type AuthedRequest } from "../../middleware/auth";
import { supportRequestLimit } from "../../middleware/rateLimit";
import { getFirestore } from "../../storage/firebase-admin";
import { OWNER_INBOX, escapeHtml, allocateQueueNumber } from "../../services/support-mail.js";
import { sendMail } from "../../utils/mailer";
import { captureEvent, runAsPostHogUser } from "../../lib/posthog.js";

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

const QUEUE_COLLECTION = "feedback_queue";


const schema = z
  .object({
    kind: z.enum(["account_deletion", "ai_report", "feedback"]),
    message: z.string().trim().min(10).max(4000),
    /** Feedback only: which feedback category the learner picked. */
    category: z.string().trim().max(80).regex(/^[^\r\n]*$/).optional(),
    /** Feedback only: optional 1–5 experience rating. */
    rating: z.number().int().min(1).max(5).optional(),
    /** Guest only: where support can reply. Ignored for signed-in senders. */
    email: z.string().trim().email().max(200).optional(),
  })
  .strict();

// No premium/approval gate: every account may send. Guests need no account
// (optional session); the session resolves FIRST so the limiter keys accounts
// by id and only guests by IP.
router.post("/", async (req, _res, next) => {
  // Optional session: guests have no user, but the limiter needs a set one.
  (req as AuthedRequest).user = (await getUserFromRequest(req)) as AuthedRequest["user"];
  const userId = (req as AuthedRequest).user?.id;
  if (userId) runAsPostHogUser(userId, () => next());
  else next();
}, supportRequestLimit, async (req, res) => {
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Choose a request type and enter 10–4000 characters." });
    return;
  }
  const user = (req as AuthedRequest).user ?? null;
  const { kind, message, category, rating } = parsed.data;
  const senderEmail = user?.email ?? parsed.data.email ?? null;
  if (!senderEmail) {
    res.status(400).json({ error: "Enter your email so support can reply." });
    return;
  }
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
          accountId: user?.id ?? null,
          accountEmail: senderEmail,
          status: "queued",
          confirmationSent: false,
          createdAt: new Date().toISOString(),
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

  // The queue number and timestamp go ONLY to the owner inbox; the sender's
  // responses below never repeat them.
  const receivedAt = new Date().toLocaleString("en-GB", {
    timeZone: "Asia/Kathmandu", dateStyle: "medium", timeStyle: "short",
  });
  const text = `Type: ${kind}\n${queueNumber ? `Queue number: ${queueNumber}\n` : ""}${extra}Account: ${user?.id ?? "(guest)"}\nEmail: ${senderEmail}\nReceived: ${receivedAt} (Nepal time)\n\n${message}`;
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
          ? { status: "forwarded", forwardedAt: new Date().toISOString() }
          : { status: "failed" },
        { merge: true },
      )
      .catch(() => undefined);
  }

  if (!result.sent) {
    res.status(503).json({
      error: `Forwarding is unavailable right now. Please retry or contact ${OWNER_INBOX}.`,
    });
    return;
  }
  await captureEvent({
    event: "support_request_submitted",
    properties: { kind, category: category ?? null, rating: rating ?? null, is_guest: !user },
  });
  const notice =
    kind === "account_deletion"
      ? "Your account deletion request was delivered to support for review. Identity verification is required before deletion."
      : kind === "ai_report"
        ? "Your AI content report was delivered to support for review."
        : "Your message was delivered to support. A confirmation will reach your email.";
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
  // The queue number stays internal (owner inbox only): the sender gets a
  // plain confirmation, no number.
  const { to } = parsed.data;
  const text = "Your message is successfully received. Support will review it and reply if needed.";
  const result = await sendMail({
    to,
    subject: "Your message is successfully received",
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
