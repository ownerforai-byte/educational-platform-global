/**
 * Minimal outbound mailer — owner policy 2026-09-28:
 *   "an auto approved email is sent to the user when his account is
 *    approved from the owner".
 *
 * Deliberately dependency-free: every supported provider is a plain HTTPS
 * API, so no nodemailer/SMTP wiring is needed. Configuration (the first
 * match wins):
 *
 *   GMAIL_USER=... + GMAIL_APP_PASSWORD=...   (Gmail API, owner inbox)
 *   RESEND_API_KEY=re_...        (+ optional MAIL_FROM, default below)
 *   SENDGRID_API_KEY.SG....
 *
 * When neither key is present the mailer SKIPS and reports it — approval
 * flows must never fail or hang because email has not been wired yet.
 */

export interface MailAttachment {
  filename: string;
  contentType: string;
  content: Buffer;
}

export interface MailPayload {
  /** One address, or several (the MIME To header joins them). */
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
  /** Files sent alongside the HTML body (e.g. the solved-answer PDF). */
  attachments?: MailAttachment[];
}

export interface SendResult {
  sent: boolean;
  skipped?: boolean;
  error?: string;
}

const DEFAULT_FROM = "Ravikisan's Platform <no-reply@ravikisan.app>";

function fromAddress(): string {
  return process.env.MAIL_FROM?.trim() || DEFAULT_FROM;
}

/** "Name <a@b.c>" → { email, name } for providers that want them split. */
function parseFrom(raw: string): { email: string; name: string } {
  const match = /^("?)(.*?)\1\s*<([^>]+)>\s*$/.exec(raw);
  if (match) return { email: match[3].trim(), name: match[2].trim() };
  return { email: raw.trim(), name: "Ravikisan's Platform" };
}

function frontendUrl(path: string): string {
  const base = (
    process.env.FRONTEND_URL ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    "http://localhost:5173"
  ).replace(/\/+$/, "");
  return `${base}${path}`;
}

/** Escape user-controlled text before interpolating into email HTML. */
function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

async function postJson(
  url: string,
  headers: Record<string, string>,
  body: unknown,
): Promise<{ ok: boolean; status: number; detail: string }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10_000);
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...headers },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    const detail = res.ok ? "" : (await res.text().catch(() => "")).slice(0, 400);
    return { ok: res.ok, status: res.status, detail };
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Every configured Gmail sender, in order: `GMAIL_USER` +
 * `GMAIL_APP_PASSWORD`, then `GMAIL_USER_2` + `GMAIL_APP_PASSWORD_2`, and so
 * on (any `<BASE>_N` pair). App Password spaces are stripped.
 */
function gmailAccounts(): Array<{ user: string; password: string }> {
  const accounts: Array<{ user: string; password: string }> = [];
  for (let index = 1; index <= 9; index += 1) {
    const suffix = index === 1 ? "" : `_${index}`;
    const user = process.env[`GMAIL_USER${suffix}`]?.trim();
    const password = process.env[`GMAIL_APP_PASSWORD${suffix}`]?.trim()?.replace(/\s+/g, "");
    if (user && password) accounts.push({ user, password });
  }
  return accounts;
}

/** Rotates the sender across accounts so one Gmail quota isn't the only one used. */
let gmailSendCount = 0;

/**
 * Send one raw MIME message over Gmail SMTP (smtp.gmail.com:587, STARTTLS,
 * AUTH LOGIN) with an App Password. This is exactly what nodemailer's
 * `service: 'gmail'` does, done with node:net/node:tls so no dependency is
 * added. Resolves with the SMTP status of the final DATA reply.
 */
function smtpSend(user: string, appPassword: string, payload: MailPayload): Promise<{ ok: boolean; detail: string }> {
  return new Promise((resolve, reject) => {
    let socket: import("node:net").Socket | import("node:tls").TLSSocket | undefined;
    const timer = setTimeout(() => {
      socket?.destroy();
      reject(new Error("gmail smtp timed out"));
    }, 20_000);

    const finish = (result: { ok: boolean; detail: string }) => {
      clearTimeout(timer);
      socket?.destroy();
      resolve(result);
    };

    const mime = buildMimeMessage(user, payload)
      // SMTP wants dot-stuffing for lines that start with a period.
      .replace(/^\./gm, "..")
      .replace(/\r?\n/g, "\r\n");

    const run = async () => {
      const net = await import("node:net");
      const tls = await import("node:tls");

      const raw = net.connect(587, "smtp.gmail.com");
      socket = raw;
      let secure: import("node:tls").TLSSocket | undefined;

      // One line at a time: SMTP is request/response and replies can span
      // several lines, so read until a final "NNN " line arrives.
      const readReply = (target: import("node:net").Socket) =>
        new Promise<string>((done, fail) => {
          let buffer = "";
          const onData = (chunk: Buffer) => {
            buffer += chunk.toString();
            const lines = buffer.split(/\r?\n/).filter(Boolean);
            const last = lines[lines.length - 1];
            if (last && /^\d{3} /.test(last)) {
              target.off("data", onData);
              done(last);
            }
          };
          target.on("data", onData);
          target.once("error", fail);
        });

      const command = async (target: import("node:net").Socket, line: string) => {
        target.write(`${line}\r\n`);
        return readReply(target);
      };

      try {
        const greeting = await readReply(raw);
        if (!greeting.startsWith("220")) return finish({ ok: false, detail: greeting });
        await command(raw, "EHLO mailer");
        const starttls = await command(raw, "STARTTLS");
        if (!starttls.startsWith("220")) return finish({ ok: false, detail: starttls });

        secure = tls.connect({ socket: raw, servername: "smtp.gmail.com" });
        socket = secure;
        await new Promise<void>((done, fail) => {
          secure!.once("secureConnect", () => done());
          secure!.once("error", fail);
        });

        await command(secure, "EHLO mailer");
        const auth = await command(secure, "AUTH LOGIN");
        if (!auth.startsWith("334")) return finish({ ok: false, detail: auth });
        await command(secure, Buffer.from(user).toString("base64"));
        const login = await command(secure, Buffer.from(appPassword).toString("base64"));
        if (!login.startsWith("235")) return finish({ ok: false, detail: login });

        await command(secure, `MAIL FROM:<${user}>`);
        const rcpt = await command(secure, `RCPT TO:<${payload.to}>`);
        if (!rcpt.startsWith("25")) return finish({ ok: false, detail: rcpt });
        const data = await command(secure, "DATA");
        if (!data.startsWith("354")) return finish({ ok: false, detail: data });

        secure.write(`${mime}\r\n.\r\n`);
        const sent = await readReply(secure);
        await command(secure, "QUIT").catch(() => "");
        finish({ ok: sent.startsWith("250"), detail: sent });
      } catch {
        // The socket may have died mid-conversation; report the failure.
        const reason = raw.readableEnded ? "connection closed" : "smtp error";
        finish({ ok: false, detail: reason });
      }
    };

    run().catch((err: unknown) => {
      clearTimeout(timer);
      socket?.destroy();
      reject(err instanceof Error ? err : new Error(String(err)));
    });
  });
}

/** RFC 2047 header encoding for non-ASCII subjects/names. */
function mimeHeader(value: string): string {
  return /^[\x20-\x7e]*$/.test(value)
    ? value
    : `=?UTF-8?B?${Buffer.from(value, "utf8").toString("base64")}?=`;
}

/** One HTML+text email (optionally with attachments) as raw MIME. */
function buildMimeMessage(from: string, payload: MailPayload): string {
  const boundary = `rn-${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
  const altBoundary = `${boundary}-alt`;
  const text = payload.text ?? payload.subject;
  const body = [
    `--${altBoundary}`,
    "Content-Type: text/plain; charset=UTF-8",
    "Content-Transfer-Encoding: base64",
    "",
    Buffer.from(text, "utf8").toString("base64"),
    `--${altBoundary}`,
    "Content-Type: text/html; charset=UTF-8",
    "Content-Transfer-Encoding: base64",
    "",
    Buffer.from(payload.html, "utf8").toString("base64"),
    `--${altBoundary}--`,
  ];
  const attachments = (payload.attachments ?? []).flatMap((attachment) => [
    `--${boundary}`,
    `Content-Type: ${attachment.contentType}; name="${attachment.filename}"`,
    "Content-Transfer-Encoding: base64",
    `Content-Disposition: attachment; filename="${attachment.filename}"`,
    "",
    attachment.content.toString("base64"),
  ]);
  const to = Array.isArray(payload.to) ? payload.to.join(", ") : payload.to;
  const headers = [
    `From: ${from}`,
    `To: ${to}`,
    `Subject: ${mimeHeader(payload.subject)}`,
    "MIME-Version: 1.0",
    attachments.length
      ? `Content-Type: multipart/mixed; boundary="${boundary}"`
      : `Content-Type: multipart/alternative; boundary="${altBoundary}"`,
    "",
  ];
  if (attachments.length === 0) return [...headers, ...body, ""].join("\r\n");
  // mixed: the alternative body first, then each attachment.
  return [
    ...headers,
    `--${boundary}`,
    `Content-Type: multipart/alternative; boundary="${altBoundary}"`,
    "",
    ...body,
    ...attachments,
    `--${boundary}--`,
    "",
  ].join("\r\n");
}

/**
 * Send one email through whichever provider is configured.
 * Best-effort by design: returns a result instead of throwing so callers
 * can treat email as a side dish to the real response.
 */
export async function sendMail(payload: MailPayload): Promise<SendResult> {
  const resendKey = process.env.RESEND_API_KEY?.trim();
  const sendgridKey = process.env.SENDGRID_API_KEY?.trim();
  const gmail = gmailAccounts();

  try {
    // Gmail first when configured (the owner inbox as sender, App Password).
    // Senders rotate; if the chosen account fails, the next one is tried.
    if (gmail.length > 0) {
      let lastError = "";
      for (let attempt = 0; attempt < gmail.length; attempt += 1) {
        const account = gmail[(gmailSendCount + attempt) % gmail.length];
        const result = await smtpSend(account.user, account.password, payload);
        if (result.ok) {
          gmailSendCount += 1;
          return { sent: true };
        }
        lastError = `gmail smtp: ${result.detail}`;
      }
      return { sent: false, error: lastError };
    }

    if (resendKey) {
      const result = await postJson(
        "https://api.resend.com/emails",
        { Authorization: `Bearer ${resendKey}` },
        {
          from: fromAddress(),
          to: [payload.to],
          subject: payload.subject,
          html: payload.html,
          ...(payload.text ? { text: payload.text } : {}),
        },
      );
      if (!result.ok) {
        return { sent: false, error: `resend ${result.status}: ${result.detail}` };
      }
      return { sent: true };
    }

    if (sendgridKey) {
      const from = parseFrom(fromAddress());
      const result = await postJson(
        "https://api.sendgrid.com/v3/mail/send",
        { Authorization: `Bearer ${sendgridKey}` },
        {
          personalizations: [{ to: [{ email: payload.to }] }],
          from: { email: from.email, name: from.name },
          subject: payload.subject,
          content: [
            { type: "text/plain", value: payload.text ?? payload.subject },
            { type: "text/html", value: payload.html },
          ],
        },
      );
      if (!result.ok) {
        return { sent: false, error: `sendgrid ${result.status}: ${result.detail}` };
      }
      return { sent: true };
    }

    return { sent: false, skipped: true };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return { sent: false, error: message };
  }
}

function approvalHtml(displayName: string | null): string {
  const firstName = displayName?.trim().split(/\s+/)[0] || null;
  const hello = firstName ? `Hi ${escapeHtml(firstName)},` : "Hello,";
  const loginUrl = frontendUrl("/login");
  return `<!doctype html>
<html>
  <body style="margin:0;padding:32px 16px;background:#f4f6fb;font-family:Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#111827;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:16px;border:1px solid #e5e7eb;overflow:hidden;">
      <tr>
        <td style="background:linear-gradient(135deg,#059669,#2563eb);padding:28px 32px;">
          <div style="font-size:22px;font-weight:800;color:#ffffff;">⚓ Ravikisan's Platform</div>
          <div style="font-size:13px;color:#dbeafe;margin-top:4px;">NEB Class 11 &amp; 12 · Learning Platform</div>
        </td>
      </tr>
      <tr>
        <td style="padding:32px;">
          <h1 style="margin:0 0 12px;font-size:20px;">Your account has been approved! ✅</h1>
          <p style="margin:0 0 14px;line-height:1.6;">${hello}</p>
          <p style="margin:0 0 14px;line-height:1.6;">
            Your account is approved. You can now sign in
            and use everything the platform offers: syllabus notes, 3D labs,
            derivations, PYQs, quizzes and your Verner tutor — with your own
            saved chat histories, AI sparks for Verner, and content sparks for notes.
          </p>
          <table role="presentation" cellpadding="0" cellspacing="0" style="margin:22px 0;">
            <tr>
              <td style="background:#2563eb;border-radius:12px;">
                <a href="${loginUrl}" style="display:inline-block;padding:12px 28px;font-size:15px;font-weight:700;color:#ffffff;text-decoration:none;">
                  Sign in now →
                </a>
              </td>
            </tr>
          </table>
          <p style="margin:0;font-size:13px;color:#6b7280;line-height:1.6;">
            If the button does not work, open this link directly:<br/>
            <a href="${loginUrl}" style="color:#2563eb;">${loginUrl}</a>
          </p>
        </td>
      </tr>
      <tr>
        <td style="padding:18px 32px;background:#f9fafb;border-top:1px solid #e5e7eb;font-size:12px;color:#9ca3af;">
          This is an account notice from Ravikisan's Platform.
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

/**
 * Notify a user that the account is approved. Best-effort:
 * resolves with a result, never throws into the approval flow.
 */
export async function sendApprovalEmail(
  to: string,
  fullName?: string | null,
): Promise<SendResult> {
  return sendMail({
    to,
    subject: "Your Ravikisan account is approved ✅ — sign in now",
    html: approvalHtml(fullName ?? null),
    text: "Your account is approved. Sign in at your Ravikisan platform to start learning.",
  });
}
