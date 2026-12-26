import { fileURLToPath } from "node:url";
import fs from "node:fs";
import path from "node:path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/** Workspace hoisting may leave this package only under the repo root. */
function resolveHastUtilEntry() {
  const candidates = [
    path.join(__dirname, "node_modules/hast-util-from-html-isomorphic/index.js"),
    path.join(__dirname, "../node_modules/hast-util-from-html-isomorphic/index.js"),
  ];
  return candidates.find((p) => fs.existsSync(p)) ?? candidates[1];
}

const hastUtilEntry = resolveHastUtilEntry();

const nextConfig = {
  // Cloud Run / Firebase App Hosting: prebuilt standalone server (faster, reliable PORT bind).
  output: "standalone",
  // Fresh deploys must win — but only for DOCUMENTS. A blanket no-store on
  // "/:path*" also hit everything served out of /public, including the 6 MB
  // notes manifest the app fetches at runtime: that turned a cached edge
  // payload into a full re-download on every visit. So the rules are split by
  // what the browser asked for (`Accept: text/html` means a page navigation):
  //   1. HTML documents → revalidate, a new deploy is served immediately
  //   2. everything else → revalidate, the behaviour these had before
  // `no-store` was downgraded to `max-age=0, must-revalidate` (perf pass
  // 2026-10-27): the browser may now KEEP the document (back/forward is
  // instant instead of a full re-fetch), while the mandatory revalidation
  // still guarantees the freshest deploy on every navigation. Signed-in
  // pages stay safe because the CDN must revalidate before serving.
  // ISR (PHASE 4.1): the class-11/class-12 notes corpus is prerendered at
  // build and tagged `revalidate = 86_400` per route — those pages render
  // purely from local syllabus modules (no per-request cookies/API data), so
  // they are exempt from the mandatory revalidation below. The route-level
  // `s-maxage=86400, stale-while-revalidate` must survive to the CDN, and a
  // new deploy still wins: Vercel invalidates the ISR cache on every deploy.
  // Hashed bundles under /_next/static are deliberately NOT listed: Vercel
  // already serves them as immutable, and a custom header there only makes
  // Next warn that it can break its own cache behaviour.
  async headers() {
    const HTML_NAVIGATION = ".*text/html.*";
    // Corpus notes + a short allowlist of public marketing shells that are
    // safe to ISR at the CDN (no per-request cookies/API data in the HTML).
    const PUBLIC_STATIC =
      "/(class-11-notes|class-12-notes|about|pricing|privacy|terms)(/.*)?";
    const NON_CORPUS =
      "/((?!class-11-notes|class-12-notes|about|pricing|privacy|terms).*)";
    return [
      {
        // Security headers (vibe-code security pass 2026-11-08): the backend
        // ships helmet, the Vercel-served frontend had HSTS only. These close
        // the remaining C-M1/C-M2 gaps WITHOUT touching script-src — the
        // three CSP directives below have no script fallback, so Next's
        // inline/runtime scripts keep working. A full nonce-based CSP is the
        // follow-up once middleware nonces are rolled out.
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          {
            key: "Cross-Origin-Opener-Policy",
            value: "same-origin-allow-popups",
          },
          { key: "Permissions-Policy", value: "geolocation=(), payment=()" },
          // CSP (script-src/connect-src/nonces) is set per-request in proxy.ts.
        ],
      },
      {
        // HSTS on the Vercel-served origin (security pass 2026-10-27): the
        // backend sets the same policy for its API; the frontend had
        // none. Sent on every response; browsers ignore it over local http://,
        // so dev is unaffected.
        source: "/:path*",
        headers: [
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
        ],
      },
      {
        // PUBLIC_STATIC: marketing/auth shells + corpus notes keep ISR-friendly
        // CDN caching. Everything else revalidates on each navigation.
        source: PUBLIC_STATIC,
        headers: [
          {
            key: "Cache-Control",
            value: "public, s-maxage=86400, stale-while-revalidate=604800",
          },
        ],
      },
      {
        source: NON_CORPUS,
        has: [{ type: "header", key: "accept", value: HTML_NAVIGATION }],
        headers: [
          { key: "Cache-Control", value: "public, max-age=0, must-revalidate" },
        ],
      },
      {
        source: NON_CORPUS,
        missing: [{ type: "header", key: "accept", value: HTML_NAVIGATION }],
        headers: [
          { key: "Cache-Control", value: "public, max-age=0, must-revalidate" },
        ],
      },
    ];
  },
  // The KaTeX note pipeline (lib/content/pipeline.ts → rehype-katex) must be
  // required natively in the RSC layer instead of bundled: with a workspace
  // root node_modules present, the bundler rewrites rehype-katex's bare import
  // of hast-util-from-html-isomorphic to a deep `lib/index.js` path that the
  // package's exports map forbids → "Module not found" on every server page
  // rendering math (graphs, legend, theorems). Client/SSR layers are unaffected.
  serverExternalPackages: ["rehype-katex", "hast-util-from-html-isomorphic"],

  // hast-util-from-html-isomorphic's exports map only exposes the package root,
  // but Next's bundler can rewrite rehype-katex's bare import to the deep
  // `lib/index.js` path, which the exports map forbids → "Module not found".
  // Alias the bare specifier (and the deep path) to the real entry so the
  // KaTeX note pipeline resolves identically in every route and layer.

  turbopack: {
    root: path.resolve(__dirname, ".."),
    resolveAlias: {
      "hast-util-from-html-isomorphic": hastUtilEntry,
    },
  },
  typescript: {
    // Build must fail on type errors. This used to be `true` to let a deploy
    // ship despite pre-existing lab-component errors, which is exactly how an
    // undefined `ShieldCheck`/`ownerItems`/`historyState` reached production as
    // a Vercel build failure: nothing failed until the static export evaluated
    // the module. `npm run typecheck` is clean again, so the safety net is back.
    ignoreBuildErrors: false,
  },
  outputFileTracingRoot: path.resolve(__dirname, ".."),

  // Raw study notes and note images are delivered from Cloudflare R2 + CDN;
  // only ship required static well-known metadata in the server trace.
  outputFileTracingIncludes: {
    "**/*": ["./.well-known/assetlinks.json"],
  },
  outputFileTracingExcludes: {
    "**/*": [
      "./content/notes/**/*",
      "./public/data/syllabus-notes/**/*",
      "./public/docs/figures/**/*",
    ],
  },
  reactStrictMode: true,
  compiler: {
    reactRemoveProperties: false,
  },
  webpack: (config) => {
    config.resolve.alias = {
      ...config.resolve.alias,
      "hast-util-from-html-isomorphic": hastUtilEntry,
      "hast-util-from-html-isomorphic/lib/index.js": hastUtilEntry,
    };
    return config;
  },
  async rewrites() {
    // Backend origin — the Firebase Cloud Functions `api` function (gen2,
    // us-central1) is the live deployment. Override with NEXT_PUBLIC_API_URL
    // for local/other targets.
    const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL || "https://us-central1-rn01-af00b.cloudfunctions.net/api";
    const firebaseProjectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "rn01-af00b";
    const firebaseHostingOrigin = `https://${firebaseProjectId}.firebaseapp.com`;
    const posthogIngestHost = process.env.POSTHOG_INGEST_HOST || "https://us.i.posthog.com";
    const posthogAssetsHost = process.env.POSTHOG_ASSETS_HOST || "https://us-assets.i.posthog.com";
    return [
      {
        source: "/api/:path*",
        destination: `${apiBaseUrl}/api/:path*`,
      },
      // Same-origin PostHog ingest (AnalyticsProvider) — keeps CSP connect-src 'self'.
      {
        source: "/ingest/static/:path*",
        destination: `${posthogAssetsHost}/static/:path*`,
      },
      {
        source: "/ingest/:path*",
        destination: `${posthogIngestHost}/:path*`,
      },
      // Proxy Firebase Auth's reserved /__/auth/* and /__/firebase/* handlers
      // so custom authDomain (auth.harindrasah.com.np) serves Firebase's
      // native OAuth handler, action, and iframe even when routed to App Hosting.
      {
        source: "/__/auth/:path*",
        destination: `${firebaseHostingOrigin}/__/auth/:path*`,
      },
      {
        source: "/__/firebase/:path*",
        destination: `${firebaseHostingOrigin}/__/firebase/:path*`,
      },
    ];
  },
  async redirects() {
    return [
      {
        source: "/favicon.ico",
        destination: "/icon-192.png",
        permanent: false,
      },
      {
        source: "/index",
        destination: "/site-index",
        permanent: false,
      },
      {
        source: "/everything-index",
        destination: "/site-index",
        permanent: false,
      },
      {
        source: "/lab/physics/optics",
        destination: "/lab/ph-3d-optics",
        permanent: false,
      },
      {
        source: "/r-notes",
        destination: "/notes",
        permanent: false,
      },
      // Deep legacy links (/r-notes/physics/mechanics and
      // /ravikishan-notes/{class}/{subject}/{unit}) used to 404: only the exact
      // roots redirected. Every surviving shape forwards to the notes index,
      // which resolves each note to a live curriculum page via noteRoute().
      {
        source: "/r-notes/:path*",
        destination: "/notes",
        permanent: false,
      },
      {
        source: "/ravikishan-notes",
        destination: "/notes",
        permanent: false,
      },
      {
        source: "/ravikishan-notes/:path*",
        destination: "/notes",
        permanent: false,
      },
      {
        source: "/class-11e/:path*",
        destination: "/class-11-notes/:path*",
        permanent: false,
      },
      {
        source: "/class-11-more/:path*",
        destination: "/class-11-notes/:path*",
        permanent: false,
      },
      {
        source: "/class-12e/:path*",
        destination: "/class-12-notes/:path*",
        permanent: false,
      },
      {
        source: "/class-12-more/:path*",
        destination: "/class-12-notes/:path*",
        permanent: false,
      },
      // The single plans page replaced the old pro-tier page (plan.md §8 P2:
      // "/pro-plan is gone; every former link points at /plans") — old
      // bookmarks and shared links land on the tier ladder table.
      {
        source: "/pro-plan",
        destination: "/plans",
        permanent: false,
      },
      {
        source: "/class-11e",
        destination: "/class-11-notes",
        permanent: false,
      },
      {
        source: "/class-11-more",
        destination: "/class-11-notes",
        permanent: false,
      },
      {
        source: "/class-12e",
        destination: "/class-12-notes",
        permanent: false,
      },
      {
        source: "/class-12-more",
        destination: "/class-12-notes",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
