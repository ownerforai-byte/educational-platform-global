import { randomBytes } from "node:crypto";
import { type NextRequest, NextResponse } from "next/server";
import { PUBLIC_SUPABASE_URL } from "@/lib/supabase/public-config";
import { NOTES_CDN_BASE_URL } from "@rn/shared/constants";
import { isAiSearchCrawler, isBlockedAutomatedClient } from "@rn/shared/utils";

// Depends on @rn/shared (packages/shared); keep a frontend touch when shared or root .well-known changes so Vercel builds run.
/**
 * Supabase project the frontend talks to. Driven by NEXT_PUBLIC_SUPABASE_URL so
 * a project migration can never strand the CSP allowlist again — the 2026-10
 * project switch left the old host hardcoded here, which made the OAuth
 * settings pre-check fail with a CSP violation ("Failed to fetch" on login).
 * Uses the same shared public config as the browser client, so the CSP and the
 * OAuth host can never drift apart.
 */
export const SUPABASE_ORIGIN = PUBLIC_SUPABASE_URL;

const RATE_LIMIT_WINDOW = 60_000;
const RATE_LIMIT_MAX = 120;
// Only page routes are counted against that cap. One page load also pulls
// the app shell (theme bootstrap, manifest, /sw-precache.json), the service
// worker's ~17 precache routes and a handful of API calls; charging all of
// them to the same bucket spent the whole minute of budget on a single visit
// and then answered real navigations with plain-text "Too many requests" (the
// 2026-11 E2E smoke failures: no login form, no error-page markup). Assets,
// JSON and /api/* have their own layers (CDN caching, the backend's
// express-rate-limit), so the page cap keeps guarding the expensive render
// path without starving it.
// Next prefetches every in-viewport <Link> as a speculative RSC payload — one
// pass over the notes index fired 70+ of them on the production build (dev
// never does, which is why this only ever showed up in CI). Those requests are
// chosen by page markup, not by the student, so they get their own budget:
// sharing the interactive cap made ordinary browsing land on plain-text
// "Too many requests" for pages nobody asked for. Speculative requests are
// capped rather than exempt because a client can forge their shape.
const RATE_LIMIT_MAX_PREFETCH = 600;
/**
 * Service-worker installs and in-page fetch() calls are labelled
 * `sec-fetch-dest: empty` by the browser, not `document`. They still get a
 * bounded budget (their shape is client-supplied, like prefetches), but they
 * must NOT share the page cap: one `activate()` precaches ~40 dotless routes,
 * and counting those as student navigations spent the whole minute of budget
 * before the error-page specs even ran (2026-11 E2E smoke: `/400` loaded,
 * `/401` answered with plain-text "Too many requests", no error-page markup).
 */
const RATE_LIMIT_MAX_FETCH = 600;
const RATE_LIMIT_MAX_KEYS = 10_000;
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

// Accept only plausible client IP strings. `x-forwarded-for` is set by proxies but
// can also be supplied by a client, so we must not trust arbitrary values as keys —
// otherwise an attacker rotating that header could exhaust memory or dodge the limit.
const isPlausibleIp = (v: string): boolean =>
  v.length > 0 &&
  v.length <= 64 &&
  /^[0-9a-fA-F:.]+$/.test(v);

function getClientKey(request: NextRequest) {
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp && isPlausibleIp(realIp)) return realIp;

  // Only take the first entry of x-forwarded-for if it looks like a real IP.
  const forwarded = request.headers.get("x-forwarded-for");
  const first = forwarded?.split(",")[0]?.trim();
  if (first && isPlausibleIp(first)) return first;

  return "anonymous";
}

function pruneExpired(now: number) {
  if (rateLimitMap.size < RATE_LIMIT_MAX_KEYS / 4) return;
  for (const [key, entry] of rateLimitMap.entries()) {
    if (now > entry.resetAt) rateLimitMap.delete(key);
  }
}

function isRateLimited(key: string, max: number) {
  const now = Date.now();

  // Opportunistically clean expired entries and keep the map bounded.
  pruneExpired(now);
  if (rateLimitMap.size >= RATE_LIMIT_MAX_KEYS && !rateLimitMap.has(key)) {
    rateLimitMap.delete(rateLimitMap.keys().next().value as string);
  }

  const entry = rateLimitMap.get(key);

  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(key, { count: 1, resetAt: now + RATE_LIMIT_WINDOW });
    return false;
  }

  entry.count += 1;
  return entry.count > max;
}

function buildContentSecurityPolicy(nonce: string) {
  const scriptSrc = `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'`;

  const apiOrigin = process.env.NEXT_PUBLIC_API_URL || "https://us-central1-rn01-af00b.cloudfunctions.net";
  let notesCdnOrigin = NOTES_CDN_BASE_URL;
  try {
    notesCdnOrigin = new URL(NOTES_CDN_BASE_URL).origin;
  } catch {
    notesCdnOrigin = NOTES_CDN_BASE_URL;
  }
  const firebaseAuthDomain = process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN?.trim().replace(/\/+$/, "");
  const firebaseAuthOrigin = firebaseAuthDomain
    ? `https://${firebaseAuthDomain.replace(/^https?:\/\//, "")}`
    : "";

  return (
    [
      "default-src 'self'",
      scriptSrc,
      // fonts.googleapis.com: globals.css @imports Google Fonts — blocking it
      // makes the stylesheet load reject with a raw Event, surfacing as the
      // "[object Event]" unhandled rejection in devtools.
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "img-src 'self' data: blob: https:",
      "font-src 'self' data: https://fonts.gstatic.com",
      // Firebase Auth REST/token exchange (identitytoolkit / securetoken),
      // Google Sign-In (accounts.google.com + OAuth token endpoints), FCM /
      // installations, phone-auth reCAPTCHA (google.com / gstatic / recaptcha)
      // and Facebook Login — all allow-listed so auth works on both the apex
      // and www origins.
      `connect-src 'self' ${notesCdnOrigin} ${apiOrigin} https://us-central1-rn01-af00b.cloudfunctions.net ${SUPABASE_ORIGIN} https://identitytoolkit.googleapis.com https://securetoken.googleapis.com https://fcm.googleapis.com https://firebaseinstallations.googleapis.com https://firebase.googleapis.com https://*.googleapis.com https://www.googleapis.com https://accounts.google.com https://*.firebaseapp.com https://*.gstatic.com https://www.google.com https://recaptcha.google.com https://recaptcha.net https://www.facebook.com https://graph.facebook.com wss: ws:`,
      // In-app embeds + auth: the Firebase auth handler (firebaseapp.com),
      // Google Sign-In (accounts.google.com), phone-auth reCAPTCHA, Facebook
      // Login, our own PDFs under /pdfs + /materials, PDF resources on Supabase
      // Storage, Google Drive previews, and the video players.
      "frame-src 'self' " + SUPABASE_ORIGIN + " https://us-central1-rn01-af00b.cloudfunctions.net" + (firebaseAuthOrigin ? ` ${firebaseAuthOrigin}` : "") + " https://*.firebaseapp.com https://accounts.google.com https://www.google.com https://recaptcha.google.com https://*.facebook.com https://drive.google.com https://docs.google.com https://giwmscdnone.gov.np https://www.youtube.com https://player.vimeo.com https://webnotee.com https://www.webnotee.com https://vercel.live",
      // Modern equivalent of the X-Frame-Options above: we may frame ourselves,
      // other sites may not frame us.
      "frame-ancestors 'self'",
      "object-src 'none'",
      "base-uri 'self'",
      "worker-src 'self' blob:",
    ].join("; ") + ";"
  );
}

function setSecurityHeaders(response: NextResponse, contentSecurityPolicy: string) {
  // SAMEORIGIN, not DENY: the app frames its own documents in-page (PDF Library,
  // PdfViewer, video viewer). DENY blocks *same-origin* framing too, which made
  // every in-app viewer render blank. Cross-site framing stays blocked, so
  // clickjacking protection is unchanged.
  response.headers.set("x-frame-options", "SAMEORIGIN");
  response.headers.set("x-content-type-options", "nosniff");
  response.headers.set("referrer-policy", "strict-origin-when-cross-origin");
  response.headers.set("content-security-policy", contentSecurityPolicy);
}

function isDocumentRequest(request: NextRequest) {
  const { pathname } = request.nextUrl;
  return (
    (request.method === "GET" || request.method === "HEAD") &&
    !pathname.startsWith("/api/") &&
    !/\.[^/]+$/.test(pathname)
  );
}

/**
 * Separate the two dotless-GET shapes the browser actually sends. A real
 * navigation carries `sec-fetch-dest: document`; `cache.add()` in the service
 * worker and ordinary `fetch()` carry `empty` (verified against Chromium). A
 * request with NO header is treated as a document, so dropping the header
 * cannot dodge the page cap.
 */
function isBackgroundFetch(request: NextRequest): boolean {
  const dest = request.headers.get("sec-fetch-dest");
  return dest !== null && dest !== "document";
}

function isSpeculativeRequest(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;
  // Next strips its own `RSC` / `Next-Router-Prefetch` request headers before
  // middleware runs (verified against a production `next start`), so the URL
  // shape is the only reliable signal that a request is a speculative
  // client-side payload rather than a page the student asked for.
  if (searchParams.has("_rsc")) return true;
  if (pathname.startsWith("/_next/data/")) return true;
  if (pathname.endsWith(".rsc") || pathname.includes("/.segments/")) return true;
  // Document-level prefetches do announce themselves, and that header survives.
  const purpose = request.headers.get("sec-purpose") ?? request.headers.get("purpose");
  return purpose === "prefetch";
}

/**
 * Routes an AI search / indexing crawler is allowed to read.
 *
 * These are the ungated, public, citable surfaces — the marketing/knowledge
 * pages under `app/` plus the hub roots the account gate leaves open. Everything
 * else — the `(app)` study library, `/api/*`, and any other route behind the
 * account gate — is denied to crawlers.
 *
 * Deliberately allowlist-based (not a blocklist): a new app route added later is
 * private-by-default, so a crawler can never reach a page that was not
 * explicitly opened here.
 */
const CITABLE_PUBLIC_PATHS = [
  "/",
  "/about",
  "/blog",
  "/contact",
  "/features",
  "/help",
  "/how-it-works",
  "/legal",
  "/neb-updates",
  "/official-sources",
  "/parents",
  "/school",
  "/teachers",
  "/what-it-has",
  "/sitemap-page",
  "/sitemap.xml",
  "/robots.txt",
  "/llms.txt",
  "/llms-full.txt",
  "/rss.xml",
  "/home",
  "/plans",
  "/onboarding",
  "/ai/community",
  "/exams",
  "/exams/cee",
  "/exams/ioe",
] as const;

function isCitablePublicPath(pathname: string): boolean {
  // Strip a trailing slash so "/blog/" matches "/blog".
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  return CITABLE_PUBLIC_PATHS.some((p) => p === path || path.startsWith(`${p}/`));
}

/**
 * Spaces behind a tier gate (Plus/Pro/…): a crawler gets the same page shell a
 * signed-out visitor does, so indexing it only adds thin, empty results
 * (Search Console: "Excluded by 'noindex' tag" / duplicate shells). Their
 * sub-routes are noindexed too; the public marketing pages stay indexable.
 */
const TIER_GATED_SPACES = [
  "/class-11-notes",
  "/class-12-notes",
  "/dashboard",
  "/profile",
  "/settings",
  "/planner",
  "/analytics",
  "/quiz",
  "/practice",
  "/pyqs",
  "/formulas",
  "/legend",
  "/lab",
  "/mindmap",
  "/pdfs",
  "/knowledge",
  "/loksewa",
  "/mock-exams",
  "/journal",
  "/srs",
  "/community",
  "/chat",
  "/ai-quiz",
  "/my-notes",
  "/report-card",
  "/downloads",
  "/billing",
  "/referrals",
  "/notice",
  "/exam-countdown",
] as const;

function isTierGatedSpace(pathname: string): boolean {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  return TIER_GATED_SPACES.some((p) => path === p || path.startsWith(`${p}/`));
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const userAgent = request.headers.get("user-agent");

  if (
    pathname.startsWith("/.well-known/") ||
    pathname.startsWith("/__/auth/") ||
    pathname.startsWith("/__/firebase/")
  ) {
    return NextResponse.next();
  }

  // Canonical apex redirect (matches lib/site-url.ts): www.harindrasah.com.np
  // permanently 308-redirects to harindrasah.com.np so cookies, sessionStorage,
  // and OAuth callbacks never split across www vs apex origins.
  const hostHeader = (request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? "")
    .split(",")[0]
    ?.trim()
    .toLowerCase()
    .replace(/:\d+$/, "");
  if (hostHeader === "www.harindrasah.com.np") {
    const apexUrl = new URL(request.nextUrl.pathname + request.nextUrl.search, "https://harindrasah.com.np");
    return NextResponse.redirect(apexUrl, 308);
  }

  if (isBlockedAutomatedClient(userAgent)) {
    const denied = NextResponse.json(
      { error: "Automated client access denied" },
      { status: 403 },
    );
    denied.headers.set("cache-control", "private, no-store");
    denied.headers.set("x-robots-tag", "noindex, nofollow, noarchive");
    setSecurityHeaders(denied, "default-src 'none'; frame-ancestors 'none';");
    return denied;
  }

  // AI search / indexing crawlers (GPTBot, ClaudeBot, PerplexityBot, …) are
  // WELCOME on the public, ungated pages so answer engines can read and cite the
  // platform. Every private surface — the (app) library, /api/*, /data/* and
  // routes behind the account gate — stays closed to them. Coding-agent user-agents
  // were already refused above; this runs before the asset bypass so a crawler
  // cannot slip through to /data/* on the "static asset" path.
  if (isAiSearchCrawler(userAgent)) {
    if (!isCitablePublicPath(pathname)) {
      const denied = NextResponse.json(
        { error: "Automated client access denied" },
        { status: 403 },
      );
      denied.headers.set("cache-control", "private, no-store");
      denied.headers.set("x-robots-tag", "noindex, nofollow, noarchive");
      setSecurityHeaders(denied, "default-src 'none'; frame-ancestors 'none';");
      return denied;
    }
    // Crawlers do not execute scripts, but their responses still use the same
    // nonce policy so a client-controlled User-Agent cannot weaken CSP.
    const nonce = randomBytes(16).toString("base64");
    const crawlerPolicy = buildContentSecurityPolicy(nonce);
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set("Content-Security-Policy", crawlerPolicy);
    requestHeaders.set("x-nonce", nonce);
    const crawlerResponse = NextResponse.next({ request: { headers: requestHeaders } });
    setSecurityHeaders(crawlerResponse, crawlerPolicy);
    crawlerResponse.headers.set("x-robots-tag", "index, follow");
    return crawlerResponse;
  }

  if (
    pathname.startsWith("/_next/static/") ||
    pathname === "/_next/image" ||
    pathname.startsWith("/data/") ||
    pathname === "/favicon.ico" ||
    pathname.startsWith("/icon-") ||
    pathname === "/sw.js" ||
    pathname === "/all_elements.json" ||
    pathname.startsWith("/.well-known/")
  ) {
    return NextResponse.next();
  }

  // Static study documents framed inside Direct Stream / PDF Library iframes
  // (A4 Physics/Math sheets using a4-paginate.js and legacy materials hubs).
  // They do not go through Next.js nonce injection, so a strict-dynamic policy
  // would block their paginator and inline scripts when opened in iframes.
  if (
    pathname.startsWith("/resources/") ||
    pathname.startsWith("/materials/") ||
    pathname.startsWith("/pdfs/")
  ) {
    const scriptSrc = pathname.startsWith("/materials/")
      ? "script-src 'self' 'unsafe-inline'"
      : "script-src 'self'";
    const staticDocCsp = [
      "default-src 'self'",
      scriptSrc,
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "img-src 'self' data: https:",
      "font-src 'self' data: https://fonts.gstatic.com",
      "frame-ancestors 'self'",
      "object-src 'none'",
      "base-uri 'self'",
    ].join("; ") + ";";
    const docResponse = NextResponse.next();
    setSecurityHeaders(docResponse, staticDocCsp);
    return docResponse;
  }

  const nonce = randomBytes(16).toString("base64");
  const contentSecurityPolicy = buildContentSecurityPolicy(nonce);
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("Content-Security-Policy", contentSecurityPolicy);
  requestHeaders.set("x-nonce", nonce);

  const response = NextResponse.next({ request: { headers: requestHeaders } });
  setSecurityHeaders(response, contentSecurityPolicy);

  // Explicit indexing hint on the open pages crawlers are invited to read. This
  // does not override any per-route `noindex` (those routes are not citable).
  if (isCitablePublicPath(request.nextUrl.pathname)) {
    response.headers.set("x-robots-tag", "index, follow");
  } else if (isTierGatedSpace(request.nextUrl.pathname)) {
    // Signed-out crawlers only ever see the gate, not the content: keep these
    // shells out of search results instead of indexing empty pages.
    response.headers.set("x-robots-tag", "noindex, follow");
  }

  // AI chat is unlimited by design (2026-09-20): skip the generic per-IP cap
  // for AI routes; abuse limits live upstream at the provider gateway.
  if (request.nextUrl.pathname.startsWith("/api/ai")) {
    return response;
  }

  const key = getClientKey(request);

  if (isSpeculativeRequest(request)) {
    if (isRateLimited(`${key}|prefetch`, RATE_LIMIT_MAX_PREFETCH)) {
      return new NextResponse("Too many requests", { status: 429 });
    }
    return response;
  }

  if (isDocumentRequest(request)) {
    const background = isBackgroundFetch(request);
    const bucket = background ? `${key}|fetch` : `${key}|visit`;
    const cap = background ? RATE_LIMIT_MAX_FETCH : RATE_LIMIT_MAX;
    if (isRateLimited(bucket, cap)) {
      return new NextResponse("Too many requests", { status: 429 });
    }
  }

  return response;
}

export const config = {
  matcher: "/:path*",
};
