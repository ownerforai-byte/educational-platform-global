/**
 * Ticket email rendering — ONE renderer for every support-ticket event
 * (created, replied, closed, deleted) so the owner inbox always receives the
 * same complete record: ticket number, ticket id, subject, category, priority,
 * status, student id/email/name, device + app version, and the full message.
 *
 * Design notes:
 * - Inline CSS only (Gmail/Outlook strip <style> in some clients, so the
 *   background is repeated on the wrapper table cell).
 * - Preheader text is the subject, so the inbox list line stays useful.
 * - Plain-text alternative carries every field too (accessibility + replies).
 */

export type TicketEvent = "created" | "replied" | "closed" | "deleted";

export type TicketMailInput = {
  event: TicketEvent;
  ticket: {
    title: string;
    number?: number;
    category?: string;
    priority?: string;
    state?: string;
  };
  id: string;
  user: { id: string; email: string; fullName?: string };
  message: string;
  details?: string;
  image?: string;
  at?: number;
};

const EVENTS: Record<TicketEvent, { emoji: string; verb: string; color: string; tint: string }> = {
  created: { emoji: "🆕", verb: "NEW TICKET CREATED", color: "#0B6986", tint: "#E6F4F8" },
  replied: { emoji: "💬", verb: "STUDENT REPLIED", color: "#0F766E", tint: "#E7F6F4" },
  closed: { emoji: "🔒", verb: "TICKET CLOSED", color: "#6D28D9", tint: "#F1EDFE" },
  deleted: { emoji: "🗑️", verb: "TICKET DELETED", color: "#B91C1C", tint: "#FDECEC" },
};

export const escapeHtml = (text: string) =>
  text.replace(/[&<>"']/g, (char) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char] ?? char,
  );

export const stamp = (at = Date.now()) =>
  new Date(at).toLocaleString("en-US", {
    timeZone: "Asia/Kathmandu", dateStyle: "medium", timeStyle: "short",
  });

export const metaRow = (label: string, value: string) =>
  `<tr>` +
  `<td style="padding:7px 14px;font:600 13px/1.5 'Segoe UI',Arial,sans-serif;color:#64748B;` +
  `border-bottom:1px solid #F1F5F9;width:34%;">${escapeHtml(label)}</td>` +
  `<td style="padding:7px 14px;font:400 13px/1.5 'Segoe UI',Arial,sans-serif;color:#1E293B;` +
  `border-bottom:1px solid #F1F5F9;">${value}</td>` +
  `</tr>`;

const CURRENT_STATE: Record<TicketEvent, string> = {
  created: "Ticket opened by the student",
  replied: "The student replied to this ticket",
  closed: "The student closed this ticket",
  deleted: "The student deleted this ticket and every message",
};

/** Normalized view of one event, shared by the text and HTML renderers. */
function base(input: TicketMailInput) {
  const { event, ticket, id, user, message, details, image, at } = input;
  const { emoji, verb, color, tint } = EVENTS[event];
  const number = ticket.number ?? 0;
  const title = (ticket.title || "Support request").replace(/[\r\n]+/g, " ");
  const status = event === "deleted" ? "DELETED" : event === "closed" ? "CLOSED" : ticket.state || "open";
  const badge =
    `<span style="display:inline-block;padding:2px 10px;border-radius:11px;` +
    `font:700 11px/1.7 'Segoe UI',Arial,sans-serif;letter-spacing:.4px;` +
    `background:${tint};color:${color};">${escapeHtml(status.toUpperCase())}</span>`;
  return {
    event, ticket, id, user, message, details, image, at,
    emoji, verb, color, tint, number, title, status, badge,
  };
}

/** Plain-text alternative — every field, so a text-only client loses nothing. */
function ticketMailText(r: ReturnType<typeof base>): string {
  const rule = "─".repeat(56);
  const lines: string[] = [
    `${r.emoji} ${r.verb}`,
    "═".repeat(56),
    `Ticket #:      #${r.number}`,
    `Ticket ID:     ${r.id}`,
    `Subject:       ${r.title}`,
    `Category:      ${r.ticket.category ?? "Other"}`,
    `Priority:      ${r.ticket.priority ?? "Medium"}`,
    `Status:        ${r.status}`,
    `Student ID:    ${r.user.id}`,
    `Student Email: ${r.user.email}`,
    ...(r.user.fullName ? [`Full Name:     ${r.user.fullName}`] : []),
    ...(r.details ? [`Device / App:  ${r.details}`] : []),
    ...(r.image ? ["Photo:         attached to this email"] : []),
    `When:          ${stamp(r.at)}`,
    rule,
    CURRENT_STATE[r.event],
    rule,
    r.event === "deleted"
      ? "No message content is kept for a deleted ticket."
      : r.message || "(no message)",
    rule,
    "Verner Study Platform · automated notification, do not reply.",
  ];
  return lines.join("\n");
}

/** Plain-text preheader for the inbox list (keeps a meaningful line). */
function ticketMailTextPreheader(r: ReturnType<typeof base>): string {
  return `${r.emoji} ${r.verb} #${r.number}: ${r.title} — ${r.status}`;
}

/** Full HTML body — inline CSS only (some clients strip <style> blocks). */
function ticketMailHtml(r: ReturnType<typeof base>): string {
  const meta: string[] = [
    metaRow("Ticket #", `<strong>#${r.number}</strong>`),
    metaRow("Ticket ID", `<code style="font:400 12px/1.5 Consolas,monospace;color:#64748B;">${escapeHtml(r.id)}</code>`),
    metaRow("Subject", `<strong>${escapeHtml(r.title)}</strong>`),
    metaRow("Category", escapeHtml(r.ticket.category ?? "Other")),
    metaRow("Priority", escapeHtml(r.ticket.priority ?? "Medium")),
    metaRow("Status", r.badge),
    metaRow("Student ID", escapeHtml(r.user.id)),
    metaRow("Student email", `<a href="mailto:${escapeHtml(r.user.email)}" style="color:${r.color};text-decoration:none;">${escapeHtml(r.user.email)}</a>`),
  ];
  if (r.user.fullName) meta.push(metaRow("Full name", escapeHtml(r.user.fullName)));
  if (r.details) meta.push(metaRow("Device / app", escapeHtml(r.details)));
  if (r.image) meta.push(metaRow("Photo", "Attached to this email"));
  meta.push(metaRow("When", stamp(r.at)));

  const body = r.event === "deleted"
    ? `<div style="background:#FDECEC;border-left:4px solid #B91C1C;padding:14px 18px;border-radius:0 8px 8px 0;">` +
      `<p style="margin:0;font:400 14px/1.6 'Segoe UI',Arial,sans-serif;color:#7F1D1D;">` +
      `This ticket was deleted by the student. All messages and attachments have been permanently removed.</p></div>`
    : `<p style="margin:0 0 10px;font:600 12.5px/1.5 'Segoe UI',Arial,sans-serif;color:#64748B;text-transform:uppercase;letter-spacing:.6px;">Message</p>` +
      `<div style="background:#F8FAFC;border-left:4px solid ${r.color};padding:14px 18px;border-radius:0 8px 8px 0;">` +
      `<p style="margin:0;white-space:pre-wrap;word-break:break-word;font:400 14px/1.65 'Segoe UI',Arial,sans-serif;color:#1E293B;">` +
      `${escapeHtml(r.message || "(no message)")}</p></div>`;

  return `<!DOCTYPE html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escapeHtml(`${r.emoji} ${r.verb} #${r.number}`)}</title></head>
<body style="margin:0;padding:0;background:#EEF2F6;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(ticketMailTextPreheader(r))}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#EEF2F6;padding:24px 12px;">
<tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:620px;background:#FFFFFF;border-radius:14px;overflow:hidden;box-shadow:0 2px 10px rgba(15,23,42,.08);">
<tr><td style="background:${r.color};padding:20px 26px;">
<div style="font-size:26px;line-height:1;">${r.emoji}</div>
<div style="margin-top:6px;font:700 17px/1.4 'Segoe UI',Arial,sans-serif;color:#FFFFFF;letter-spacing:.2px;">${r.verb}</div>
<div style="margin-top:2px;font:400 12.5px/1.5 'Segoe UI',Arial,sans-serif;color:rgba(255,255,255,.86);">Verner Study Platform · ${stamp(r.at)}</div>
</td></tr>
<tr><td style="padding:22px 26px 6px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">${meta.join("")}</table>
</td></tr>
<tr><td style="padding:14px 26px 24px;">${body}</td></tr>
<tr><td style="padding:12px 26px;border-top:1px solid #F1F5F9;background:#FCFDFE;">
<div style="font:400 11.5px/1.6 'Segoe UI',Arial,sans-serif;color:#94A3B8;text-align:center;">Automated notification from Verner · ravikisan1814@gmail.com</div>
</td></tr>
</table>
</td></tr></table>
</body></html>`;
}
/** Public entry point: everything the mailer needs for one ticket event. */
export function renderTicketEmail(input: TicketMailInput) {
  const r = base(input);
  const attachments = r.image && r.event !== "deleted"
    ? [{
        contentType: "image/jpeg",
        filename: `support-${r.number}.jpg`,
        content: Buffer.from(r.image, "base64"),
      }]
    : undefined;
  return {
    subject: `${r.emoji} ${r.verb} #${r.number}: ${r.title}`,
    text: ticketMailText(r),
    html: ticketMailHtml(r),
    attachments,
  };
}

