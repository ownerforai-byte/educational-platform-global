#!/usr/bin/env node
/**
 * Live smoke test against the deployed backend.
 *
 * Usage:
 *   node scripts/smoke-live.mjs [baseUrl]
 *   npm run smoke -- https://us-central1-rn01-af00b.cloudfunctions.net/api
 *
 * Default base URL comes from SMOKE_BASE_URL or the Firebase Cloud Functions
 * base URL (the backend runs on Cloud Functions; pass an explicit baseUrl to
 * smoke a different deployment).
 * Requires SMOKE_OWNER_EMAIL + SMOKE_OWNER_PASSWORD for the auth round-trip;
 * those checks are skipped when unset (run in read-only mode).
 */
const BASE = process.argv[2] || process.env.SMOKE_BASE_URL || "https://us-central1-rn01-af00b.cloudfunctions.net/api";

let failures = 0;
const step = (name, ok, detail = "") => {
  if (!ok) failures += 1;
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? `  (${detail})` : ""}`);
};

const getSetCookies = (res) => {
  const anyHeaders = res.headers;
  if (typeof anyHeaders.getSetCookie === "function") return anyHeaders.getSetCookie();
  const single = anyHeaders.get("set-cookie");
  return single ? [single] : [];
};
const cookieValue = (cookies, name) => {
  const c = cookies.find((x) => x.startsWith(name + "="));
  return c ? c.split(";")[0].slice(name.length + 1) : null;
};
const j = async (path, opts = {}) => {
  const res = await fetch(`${BASE}${path}`, {
    ...opts,
    headers: { "Content-Type": "application/json", ...(opts.headers || {}) },
  });
  let body = null;
  try { body = await res.json(); } catch {}
  return { status: res.status, body, res };
};

// ── 0. Deploy-aware wait: confirm we are testing the RIGHT release ──
// Greptile review 2026-09-25: a fixed sleep can run the smoke against the
// PREVIOUS release when the platform is slow to roll. /health reports the
// deployed revision via the platform fallback chain (COMMIT_SHA →
// K_REVISION, see backend/src/app.ts), so when
// SMOKE_EXPECTED_COMMIT is set (CI passes GITHUB_SHA) we poll /health
// until the deployed revision matches, then proceed.
const EXPECTED_COMMIT = process.env.SMOKE_EXPECTED_COMMIT || null;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
{
  const deadline = Date.now() + (EXPECTED_COMMIT ? 8 * 60_000 : 4 * 60_000);
  let last = null;
  while (Date.now() < deadline) {
    try {
      const h = await j("/health");
      last = h;
      if (h.status === 200 && h.body?.status === "ok") {
        if (!EXPECTED_COMMIT || h.body?.commit === EXPECTED_COMMIT) {
          step(
            "deployed revision confirmed",
            true,
            EXPECTED_COMMIT ? `commit=${String(h.body.commit).slice(0, 8)}` : "no expected commit set"
          );
          break;
        }
      }
    } catch {}
    await sleep(10_000);
  }
  if (!last || last.status !== 200 || (EXPECTED_COMMIT && last.body?.commit !== EXPECTED_COMMIT)) {
    step(
      "deployed revision confirmed",
      false,
      `timeout waiting for ${EXPECTED_COMMIT ? `commit ${EXPECTED_COMMIT.slice(0, 8)}` : "healthy backend"}`
    );
  }
}

// ── 1. Health ──
const health = await j("/health");
step("health endpoint responds", health.status === 200 && health.body?.status === "ok", `status=${health.status}`);

// ── 2. Hardened endpoints reject anonymous callers ──
// 2026-10-01: guest access is MEMBERS-ONLY (GUEST_DAILY_LIMIT = 0) — the
// guest gate answers 402 before any AI call; an empty body must still never
// reach the AI (400 validation or 402 gate, never 2xx).
const anonQuiz = await j("/api/ai/generate-questions", {
  method: "POST",
  body: JSON.stringify({}),
});
step(
  "anonymous /ai/generate-questions is quota-gated (never 2xx)",
  anonQuiz.status >= 400,
  `status=${anonQuiz.status}`,
);

const anonProgress = await j("/api/biology/labs/bio-cell-3d/progress", {
  method: "POST",
  body: JSON.stringify({ labId: "bio-cell-3d", userId: "spoofed", progress: { completed: true } }),
});
step("anonymous biology progress write rejected (401)", anonProgress.status === 401, `status=${anonProgress.status}`);

// ── 3. Auth round-trip: login → refresh rotation → /me → logout ──
const email = process.env.SMOKE_OWNER_EMAIL;
const password = process.env.SMOKE_OWNER_PASSWORD;

const isCI = process.env.CI === "true" || !!process.env.GITHUB_ACTIONS;
if (isCI && !(email && password)) {
  // Greptile review 2026-09-25: silently skipping auth in CI lets the suite
  // report "ALL SMOKE CHECKS PASSED" without testing authentication at all.
  step(
    "CI auth round-trip configured",
    false,
    "set SMOKE_OWNER_EMAIL + SMOKE_OWNER_PASSWORD repo secrets"
  );
} else if (email && password) {
  const firebaseApiKey = process.env.FIREBASE_WEB_API_KEY?.trim() || "";
  let loginPayload = { email, password };
  if (firebaseApiKey) {
    const fbRes = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${encodeURIComponent(firebaseApiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, returnSecureToken: true }),
      },
    );
    const fbBody = await fbRes.json().catch(() => null);
    if (fbRes.ok && fbBody?.idToken) {
      loginPayload = { idToken: fbBody.idToken };
    }
  }
  const login = await j("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(loginPayload),
  });
  const loginCookies = getSetCookies(login.res);
  const access1 = cookieValue(loginCookies, "sb-access-token");
  const refresh1 = cookieValue(loginCookies, "sb-refresh-token");
  const deviceAcct = cookieValue(loginCookies, "rn-acct");
  step(
    "login 200 + access/refresh cookies issued",
    login.status === 200 && !!access1 && (!!refresh1 || !!deviceAcct),
    `status=${login.status}`,
  );

  if (refresh1) {
    const ref = await j("/api/auth/refresh", {
      method: "POST",
      headers: { Cookie: `sb-refresh-token=${refresh1}` },
    });
    step("refresh-cookie rotation returns 200 + new access token", ref.status === 200 && !!ref.body?.accessToken, `status=${ref.status}`);
  }

  if (access1) {
    const me = await j("/api/auth/me", { headers: { Cookie: `sb-access-token=${access1}` } });
    step("/me with fresh session returns 200", me.status === 200 && !!me.body?.user, `status=${me.status}`);

    // AI liveness rides the AUTHED route since 2026-10-01: guests no longer
    // reach the AI at all, so the paid-key check uses the owner session.
    const ai = await j("/api/ai", {
      method: "POST",
      headers: { Cookie: `sb-access-token=${access1}` },
      body: JSON.stringify({ messages: [{ role: "user", content: "Reply with the single word: ready" }] }),
    });
    step(
      "authed AI responds (paid-key liveness)",
      ai.status === 200 && typeof ai.body?.response === "string" && ai.body.response.length > 0,
      `status=${ai.status}`
    );

    const lo = await j("/api/auth/logout", { method: "POST", headers: { Cookie: `sb-access-token=${access1}` } });
    step("logout invalidates session", lo.status === 200, `status=${lo.status}`);
  }
} else {
  console.log("SKIP  auth round-trip (set SMOKE_OWNER_EMAIL / SMOKE_OWNER_PASSWORD to enable)");
}

// ── 4. Guest chat: closed to anonymous visitors (members-only) ──
// Owner policy 2026-10-26/27 ("Veer chat is approved-members-only at 3/day —
// close stale guest remnants", commit 83901e54) supersedes the 2026-10-21
// open-guest contract. The route stays public-but-closed (pinned in
// ai-owner-gate.test.ts): no requireAuth, but it answers 403 "Veer chat is
// for members" before any AI call and mints no device cookie.
const guestEmpty = await j("/api/ai/guest", {
  method: "POST",
  body: JSON.stringify({}),
});
step(
  "anonymous guest chat is closed to members-only",
  guestEmpty.status === 403 && guestEmpty.body?.error === "Veer chat is for members",
  `status=${guestEmpty.status}`
);
const gid = cookieValue(getSetCookies(guestEmpty.res), "neb-gid");
step(
  "closed guest chat mints no neb-gid device cookie",
  typeof gid !== "string",
  gid ? `cookie=neb-gid=${gid.slice(0, 6)}…` : "no cookie minted"
);
const guestRepeat = await j("/api/ai/guest", {
  method: "POST",
  headers: gid ? { Cookie: `neb-gid=${gid}` } : {},
  body: JSON.stringify({}),
});
step(
  "repeated anonymous guest chat stays closed and consistent",
  guestRepeat.status === 403 && guestRepeat.body?.error === "Veer chat is for members",
  `status=${guestRepeat.status}`
);

console.log(failures === 0 ? "\nALL SMOKE CHECKS PASSED" : `\n${failures} SMOKE CHECK(S) FAILED`);
process.exit(failures ? 1 : 0);
