import { getFirestore } from "../storage/firebase-admin.js";
import { sendMail } from "../utils/mailer.js";

export const OWNER_INBOX = "ravikisan1814@gmail.com";
const COUNTER_COLLECTION = "feedback_queue_counters";

export const escapeHtml = (text: string) =>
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
export async function allocateQueueNumber(queue: "feedback" | "support" = "feedback"): Promise<number | null> {
  const db = getFirestore();
  if (!db) return null;
  try {
    const counter = db.collection(COUNTER_COLLECTION).doc(queue);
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

export async function forwardTicket(
  ticket: { title: string; number?: number; category?: string; priority?: string },
  id: string, user: { id: string; email: string }, message: string,
  details?: string, image?: string,
): Promise<boolean> {
  const number = ticket.number ?? id;
  const title = ticket.title.replace(/[\r\n]+/g, " ");
  const text = [
    "Type: support", `Queue number: ${number}`, `Category: ${ticket.category ?? "Other"}`,
    `Priority: ${ticket.priority ?? "Medium"}`, `Subject: ${title}`, `Account: ${user.id}`, `Email: ${user.email}`,
    ...(details ? ["Device & app version: " + details] : []), "", message,
  ].join("\n");
  const result = await sendMail({
    to: OWNER_INBOX,
    subject: `Support #${number}: ${title}`,
    text, html: `<pre>${escapeHtml(text)}</pre>`,
    attachments: image ? [{
      contentType: "image/jpeg", filename: "support.jpg", content: Buffer.from(image, "base64"),
    }] : undefined,
  });
  return result.sent;
}
