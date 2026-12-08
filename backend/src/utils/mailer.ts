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

export interface MailPayload {
  to: string;
  subject: string;
  html: string;
  text?: string;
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

/**
 * Gmail OAuth access token from an App Password, cached per sender until
 * shortly before expiry. This is Google's documented "OAuth2 for
 * IMAP/SMTP/POP" flow; tokens are only ever held in memory, never logged.
 */
const gmailTokens = new Map<string, { value: string; expiresAt: number }>();
/** Rotates the sender across accounts so one Gmail quota isn't the only one used. */
let gmailSendCount = 0;

async function gmailAccessToken(user: string, appPassword: string): Promise<string> {
  const gmailToken = gmailTokens.get(user);
  if (gmailToken && Date.now() < gmailToken.expiresAt - 60_000) return gmailToken.value;
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: user,
      client_secret: appPassword,
      grant_type: "refresh_token",
      refresh_token: "x",
    }),
  });
  const body = (await res.json().catch(() => ({}))) as {
    access_token?: string;
    expires_in?: number;
    error?: string;
  };
  if (!res.ok || !body.access_token) {
    throw new Error(`gmail token ${res.status}: ${body.error ?? "no access token"}`);
  }
  const token = {
    value: body.access_token,
    expiresAt: Date.now() + (Number(body.expires_in) || 3600) * 1000,
  };
  gmailTokens.set(user, token);
  return token.value;
}

/** RFC 2047 header encoding for non-ASCII subjects/names. */
function mimeHeader(value: string): string {
  return /^[\x20-\x7e]*$/.test(value)
    ? value
    : `=?UTF-8?B?${Buffer.from(value, "utf8").toString("base64")}?=`;
}

/** One HTML+text email as raw MIME (Gmail's `messages.send` takes raw). */
function buildMimeMessage(from: string, payload: MailPayload): string {
  const boundary = `rn-${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
  const text = payload.text ?? payload.subject;
  return [
    `From: ${from}`,
    `To: ${payload.to}`,
    `Subject: ${mimeHeader(payload.subject)}`,
    "MIME-Version: 1.0",
    `Content-Type: multipart/alternative; boundary="${boundary}"`,
    "",
    `--${boundary}`,
    "Content-Type: text/plain; charset=UTF-8",
    "Content-Transfer-Encoding: base64",
    "",
    Buffer.from(text, "utf8").toString("base64"),
    `--${boundary}`,
    "Content-Type: text/html; charset=UTF-8",
    "Content-Transfer-Encoding: base64",
    "",
    Buffer.from(payload.html, "utf8").toString("base64"),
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
    // Gmail first when configured: the owner's own inbox as sender, through
    // Gmail's HTTPS API with an App Password (no SMTP port to block, and the
    // same raw MIME over the wire as nodemailer's `service: 'gmail'`).
    // Senders rotate; if the chosen account fails, the next one is tried.
    if (gmail.length > 0) {
      let lastError = "";
      for (let attempt = 0; attempt < gmail.length; attempt += 1) {
        const account = gmail[(gmailSendCount + attempt) % gmail.length];
        const mime = buildMimeMessage(account.user, payload);
        const result = await postJson(
          "https://gmail.googleapis.com/gmail/v1/users/me/messages/send",
          { Authorization: `Bearer ${await gmailAccessToken(account.user, account.password)}` },
          { raw: Buffer.from(mime).toString("base64url") },
        );
        if (result.ok) {
          gmailSendCount += 1;
          return { sent: true };
        }
        lastError = `gmail ${result.status}: ${result.detail}`;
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
            derivations, PYQs, quizzes and your Veer tutor — with your own
            saved chat histories, AI sparks for Veer, and content sparks for notes.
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
