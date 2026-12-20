import { onDocumentUpdated } from "firebase-functions/v2/firestore";
import { defineString } from "firebase-functions/params";
import { logger } from "firebase-functions";

/**
 * Feedback queue confirmation.
 *
 * The backend records feedback in `feedback_queue` (with a running number),
 * forwards it to the owner inbox and flips `status` to "forwarded". This
 * trigger then asks the backend to email the sender
 * "Your message is successfully received" and marks `confirmationSent` so the
 * update that follows cannot loop.
 */
const feedbackApiBase = defineString("COMMUNITY_BOT_API_BASE", { default: "" });
const feedbackCronKey = defineString("COMMUNITY_BOT_CRON_KEY", { default: "" });

export const sendFeedbackConfirmation = onDocumentUpdated(
  {
    document: "feedback_queue/{feedbackId}",
    region: "asia-south1",
  },
  async (event) => {
    const before = event.data?.before.data();
    const after = event.data?.after.data();
    if (!after) return;
    if (after.status !== "forwarded" || before?.status === "forwarded") return;
    if (after.confirmationSent === true) return;

    const to = typeof after.accountEmail === "string" ? after.accountEmail.trim() : "";
    const number = typeof after.number === "number" ? after.number : 0;
    if (!to || number <= 0) {
      logger.warn("[feedback] forwarded doc missing sender email or number", {
        number,
        hasEmail: Boolean(to),
      });
      return;
    }

    const base = feedbackApiBase.value().replace(/\/+$/, "");
    const key = feedbackCronKey.value();
    if (!base || !key) {
      logger.warn("[feedback] skipped - set COMMUNITY_BOT_API_BASE and COMMUNITY_BOT_CRON_KEY");
      return;
    }

    const res = await fetch(`${base}/api/user/support-requests/confirm`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-community-bot-cron-key": key },
      body: JSON.stringify({ number, to }),
    });
    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      throw new Error(`feedback confirmation failed: ${res.status} ${detail.slice(0, 200)}`);
    }

    await event.data!.after.ref.set({ confirmationSent: true }, { merge: true });
    logger.info("[feedback] sender confirmation sent", { number });
  },
);
