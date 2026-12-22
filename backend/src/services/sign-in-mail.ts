import { createHash } from "node:crypto";
import { getFirestore } from "../storage/firebase-admin.js";
import { sendMail } from "../utils/mailer.js";
import { escapeHtml, OWNER_INBOX } from "./support-mail.js";

// Only called with a provider-verified token, after account access checks.
// Firebase retains auth_time on refresh. Supabase retains session_id.
export async function queueSignIn(account: string, email: string | null | undefined, token: string) {
  const db = getFirestore();
  if (!db) throw Error("Sign-in queue unavailable");
  let session = token;
  try {
    const claims = JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString());
    session = claims.session_id ?? claims.auth_time ?? token;
  } catch { /* Opaque provider token. Only its digest is stored. */ }
  const id = createHash("sha256").update(JSON.stringify([account, session])).digest("hex");
  const ref = db.collection("sign_in_reports").doc(id);
  await db.runTransaction(async tx => {
    if ((await tx.get(ref)).data()) return;
    const counter = db.collection("feedback_queue_counters").doc("sign_in");
    const number = Number((await tx.get(counter)).data()?.last ?? 0) + 1;
    tx.set(counter, { last: number });
    tx.set(ref, { number, account, email: email && !email.endsWith("@phone.signin.harindrasah.com.np")
      ? email : "No email on account", at: new Date().toISOString(), status: "queued" });
  });
  return id;
}

export async function deliverSignIn(id: string) {
  const db = getFirestore();
  if (!db) throw Error("Sign-in queue unavailable");
  const ref = db.collection("sign_in_reports").doc(id);
  const row = await db.runTransaction(async tx => {
    const data = (await tx.get(ref)).data();
    if (!data || data.status === "sent") return null;
    if (Number(data.lease) > Date.now()) throw Error("Delivery in progress");
    tx.set(ref, { lease: Date.now() + 120000 }, { merge: true });
    return data;
  });
  if (!row) return;
  const text = ["Type: sign-in", "Queue number: " + row.number, "Category: Successful sign-in",
    "Account: " + row.account, "Email: " + row.email, "Time (UTC): " + row.at].join("\n");
  const result = await sendMail({ to: OWNER_INBOX, subject: "Sign-in #" + row.number + ": Successful sign-in",
    text, html: "<pre>" + escapeHtml(text) + "</pre>" });
  if (!result.sent) throw Error("Sign-in mail failed");
  await ref.set({ status: "sent", sentAt: Date.now(), email: null, account: null }, { merge: true });
}
