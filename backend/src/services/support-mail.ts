import { getFirestore } from "../storage/firebase-admin.js";
import { renderTicketEmail, type TicketEvent } from "./ticket-mail-template.js";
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

type TicketRoom = { title: string; number?: number; category?: string; priority?: string; state?: string };

/**
 * Sends ONE ticket event to the owner inbox through the shared template, so
 * created/replied/closed/deleted all arrive in the same complete format.
 */
export async function forwardTicketEvent(
  event: TicketEvent,
  ticket: TicketRoom,
  id: string, user: { id: string; email: string; fullName?: string | null }, message: string,
  details?: string, image?: string,
): Promise<boolean> {
  const fullName = user.fullName?.trim().slice(0, 60);
  const { subject, text, html, attachments } = renderTicketEmail({
    event,
    ticket: {
      title: ticket.title,
      number: typeof ticket.number === "number" ? ticket.number : undefined,
      category: ticket.category,
      priority: ticket.priority,
      state: ticket.state,
    },
    id,
    user: { id: user.id, email: user.email, ...(fullName ? { fullName } : {}) },
    message, details, image,
  });
  const result = await sendMail({ to: OWNER_INBOX, subject, text, html, attachments });
  return result.sent;
}

export async function forwardTicket(
  ticket: TicketRoom,
  id: string, user: { id: string; email: string; fullName?: string | null }, message: string,
  details?: string, image?: string,
): Promise<boolean> {
  return forwardTicketEvent("created", ticket, id, user, message, details, image);
}
