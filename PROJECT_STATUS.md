# PROJECT STATUS

## Study navigation (2026-12-20)

The [study hierarchy](PLANS.md) is implemented locally in Next.js and Android Compose. The web shell derives five destinations and grouped menus from the navigation registry. Build with `NEXT_PUBLIC_STUDY_NAV=0` to restore legacy web menu placement. Existing web profile section overrides and native Member sign-out access remain in place. The mobile changelog now requires an authenticated Plus, Pro or Owner account. Device testing and release remain pending.

## CANONICAL PUBLIC ORIGIN (2026-11-14 — supersedes older URL references)
**`https://harindrasah.com.np`**. The retired `ravikisan.vercel.app` application alias is no longer accepted; Vercel remains the hosting provider and Firebase Cloud Functions is the API host. Firebase authentication permits the custom `www` and apex domains while retaining its default Firebase auth-handler origin. All files modified for this migration are [IMPORTANT CORE FILE] under the repository classifier.


## PROJECT
NEB Study Vault / Educational Platform Global

## STATUS
LIVE — SYSTEM HARDENING (ACTIVE; content authoring continues in parallel)

## CURRENT_PHASE
15 — System hardening (active). Historical phase logs below; CURRENT TRUTH at the bottom is authoritative.

## REPOSITORY
https://github.com/ownerforai-byte/educational-platform-global.git

## CURRENT_WORKSPACE
C:\Users\ASUS\Desktop\rn

## BRANCH
main

## REPOSITORY STATE
- Monorepo split complete: `frontend/` (Next.js 16 App Router) + `backend/` (Express 4 TS ESM).
- Every push to `main` auto-deploys the frontend to Vercel; the backend deploys with
  `firebase deploy --only functions:api`.
- See CURRENT TRUTH (bottom) for the verified live state; SYSTEM_WORK_TRACKER.md tracks
  each work type's completion.

## ORCHESTRATOR
MASTER/ORCHESTRATOR AGENT active. Phase 2 executed directly (no overlapping
agent file edits) to honor the multi-agent coordination rule.

## AVAILABLE AGENTS
- `general` (subagent): autonomous multi-step tasks.
- `explore` (subagent): codebase reconnaissance.
- Agent Manager (VS Code extension): `worktree` / `local` sessions.

## ENVIRONMENT TOOLCHAINS
- Node.js v24.19.0 / npm 11.17.0
- Git 2.55.0
- Python 3.13.15

## VERIFICATION (Phase 2)
- `npm run build` → PASS (static `/`, middleware compiled).
- `npm run typecheck` (tsc --noEmit) → PASS (exit 0).
- `npm run lint` (next/core-web-vitals + prettier) → PASS (no warnings/errors).
- Tests: none configured yet (not required for Phase 2).

## VERIFICATION (Phase 3)
- Migrations 0001-0003 applied successfully to local Supabase Postgres image.
- RLS verified for: anonymous read restrictions, student self-only access, teacher content-manager writes, role escalation prevention.
- Foreign key and unique constraint behavior confirmed.
- Test user roles: OWNER (1111...), STUDENT (2222...), TEACHER (3333...).
- Verification scripts: `scripts/local_setup.sql`, `scripts/local_tests.sql`.

## VERIFICATION (Phase 4)
- `npm run typecheck` → PASS.
- `npm run lint` → PASS (no warnings/errors).
- `npm run build` → PASS (static `/` generated).
- Theme provider + toggle implemented with system/light/dark modes.
- Dashboard homepage with curriculum overview cards implemented.
- Loading/error foundations implemented: `app/loading.tsx`, `app/error.tsx`, `app/not-found.tsx`, `components/ui/skeleton.tsx`.
- Back-arrow navigation foundation implemented: `components/navigation/back-button.tsx`.

## VERIFICATION (Phase 5)
- `npm run typecheck` → PASS.
- `npm run lint` → PASS (no warnings/errors).
- `npm run build` → PASS (static `/` + dynamic curriculum routes + API routes generated).
- Curriculum pages: `/levels`, `/levels/[slug]`, `/levels/[slug]/classes/[slug]`, `/levels/[slug]/classes/[slug]/subjects/[slug]`, `/levels/[slug]/classes/[slug]/subjects/[slug]/chapters/[slug]`, `/levels/[slug]/classes/[slug]/subjects/[slug]/chapters/[slug]/topics/[slug]`.
- Data-driven breadcrumbs and back-arrow navigation integrated on all curriculum pages.
- Progress indicators on chapter/subject pages.

## VERIFICATION (Phase 6)
- `npm run typecheck` → PASS.
- `npm run lint` → PASS (no errors; one img warning).
- `npm run build` → PASS (static `/` + dynamic curriculum routes + resource routes + API routes generated).
- Content viewers: Notes, Numerical, Flashcard, Quiz, Video, Syllabus, Mind Map.
- Content authoring: resource form, resource link form, API routes with role checks.
- No fake content: viewers show empty states when no data exists.

## VERIFICATION (Phase 7)
- `npm run typecheck` → PASS.
- `npm run lint` → PASS (no errors; one pre-existing img warning).
- `npm run build` → PASS (static `/` + dynamic curriculum routes + resource routes + API routes + `/api/search` generated).
- AI provider abstraction: `lib/ai/` with `InternalSearchProvider` (PostgreSQL FTS) and optional `GeminiProvider`.
- Search API: `app/api/search/route.ts` with POST endpoint, server-side only, fallback message + official link.
- Blue AI Widget: `components/ai/blue-ai-widget.tsx` — floating client widget, blue accent, loading/error/empty states.
- Lazy-loaded via `next/dynamic` with `ssr: false` in `AppShell`.
- Settings utility: `lib/settings.ts` for configurable official link.
- Environment variables: `AI_PROVIDER` (default: internal), `GEMINI_API_KEY` (server-side only).
- No fake content: returns fallback message when no results found.

## VERIFICATION (Phase 8)
- `npm run typecheck` → PASS.
- `npm run lint` → PASS (no errors; one pre-existing img warning).
- `npm run build` → PASS (static `/` + dynamic curriculum routes + resource routes + API routes + `/api/search` + `/controller` generated).
- Protected controller page: `app/controller/page.tsx` with server-side role check (`canAccessController`).
- Controller shell: `components/controller/controller-shell.tsx` with health, content stats, and feature flags.
- Controller APIs: `app/api/controller/health`, `app/api/controller/content-stats`, `app/api/controller/settings`.
- No secrets exposed; all sensitive operations server-authorized.

## KEY ARCHITECTURAL DIRECTION (unchanged)
- Single auth authority: Supabase Auth. No Prisma. No second auth system.
- Free-first: Next.js + Supabase + free/open-source libs only.
- Four roles: STUDENT, TEACHER, ADMIN, OWNER (centralized RBAC).
- Curriculum and content system implemented (data-driven, no fake content).

## VERIFICATION (Phase 9)
- `npm run typecheck` → PASS.
- `npm run lint` → PASS (no errors; one pre-existing img warning).
- `npm run build` → PASS (static `/` + dynamic curriculum routes + resource routes + API routes + `/api/search` + `/controller` + `/lab` generated).
- Lab page: `app/lab/page.tsx` with Physics, Chemistry, Mathematics tabs.
- Physics: projectile motion simulation with parameter controls (velocity, angle, gravity).
- Chemistry: interactive periodic table with element details.
- Mathematics: function graph plotting and lazy-loaded 3D surface (Three.js).
- Three.js is lazy-loaded; not bundled on normal pages.
- Graceful fallback if WebGL/3D is unavailable.

## VERIFICATION (Phase 10)
- `npm run typecheck` → PASS.
- `npm run lint` → PASS (no errors; one pre-existing img warning).
- `npm run build` → PASS (static `/` + dynamic curriculum routes + resource routes + API routes + `/api/search` + `/controller` + `/lab` + `/progress` + `/bookmarks` + `/premium` + `/api/admin/premium/requests` generated).
- Progress page: `app/progress/page.tsx` with per-user topic progress and aggregates.
- Bookmarks page: `app/bookmarks/page.tsx` with saved resources list.
- Premium page: `app/premium/page.tsx` with request form and history.
- Premium APIs: `app/api/premium/requests` (student), `app/api/admin/premium/requests` (admin).
- Header and mobile navigation updated with links to all major sections.

## VERIFICATION (Phase 11)
- `npm run typecheck` → PASS.
- `npm run lint` → PASS (no errors; one pre-existing img warning).
- `npm run build` → PASS (static `/` + dynamic curriculum routes + resource routes + API routes + `/api/search` + `/api/storage/upload` + `/controller` + `/lab` + `/progress` + `/bookmarks` + `/premium` + `/search` generated).
- StorageService abstraction: `lib/storage/storage-service.ts` with Supabase Storage implementation.
- Media upload API: `app/api/storage/upload/route.ts` with authentication, type/size validation.
- Search page: `app/search/page.tsx` with dedicated search UI using internal PostgreSQL FTS.
- PostgreSQL FTS search across curriculum and resource tables.

## VERIFICATION (Phase 12)
- `npm run typecheck` → PASS.
- `npm run lint` → PASS (no errors; one pre-existing img warning).
- `npm run build` → PASS.
- Audit logging: `lib/audit/log.ts` with `logAuditEvent` utility; integrated into premium request/approval flows.
- Security headers: middleware sets `x-frame-options`, `x-content-type-options`, `referrer-policy`, and CSP.
- Rate limiting: in-memory per-IP limit in middleware (120 requests/minute).
- CORS: API routes set `access-control-allow-origin` headers where appropriate.
- Input validation: API routes validate required fields, file types, and sizes.
- RLS: verified in Phase 3; policies remain active.

## VERIFICATION (Phase 13)
- Vitest + Testing Library configured with jsdom environment.
- Tests: `tests/lib/auth/roles.test.ts`, `tests/lib/ai/internal-search.test.ts`, `tests/components/ui/progress.test.tsx`.
- `npm run test:run` → 11 tests passed across 3 test files.
- Coverage reporting configured via `vitest --coverage`.
- Playwright E2E configuration available for future critical flows.

## VERIFICATION (Phase 14)
- `npm run typecheck` → PASS.
- `npm run lint` → PASS (no errors; one pre-existing img warning).
- `npm run build` → PASS.
- Lazy loading: Blue AI Widget (`next/dynamic`), Three.js in Math lab, heavy client components deferred.
- Image optimization: Next.js image config with remote patterns.
- Caching: static asset cache headers configured in Next.js config.
- CI/CD: `.github/workflows/ci.yml` with lint, typecheck, test, build on PR/push to main.
- Deployment: Vercel only with production Supabase env vars (the Cloudflare Pages
  path was removed 2026-10-27 — `open-next.config.ts`, `wrangler.jsonc` and
  `@opennextjs/cloudflare` deleted).

## VERIFICATION (Phase 14 Cloudflare Deployment Fix)
- Fixed corrupted `wrangler.jsonc` (duplicate JSON content) — single valid config.
- Build now runs inside WSL (Ubuntu, Node v20.20.2 via nvm) to generate
  `.vercel/output/static/_worker.js/index.js` via `npx @cloudflare/next-on-pages`.
- Fixed build recursion: `package.json` `build` script is `next build`; next-on-pages
  is invoked directly (Cloudflare-required flow — Vercel CLI `__VERCEL_BUILD_RUNNING`
  guard rejects recursion).
- Edge runtime migration: `export const runtime = "edge"` added to 30 dynamic
  routes (19 API routes incl. `/api/search` switched from `nodejs`; 13 pages).
- fs-based note routes converted for Cloudflare (no `fs`/`path` on edge):
  - `/r-notes/[subject]/[chapter]` and `/ravikishan-notes/[...path]` are now SSG
    (`generateStaticParams` + `dynamicParams = false`).
  - `/api/r-notes`, `/api/ravikishan-notes`, `lib/imported-notes.ts`,
    `components/content/rendered-imported-note.tsx` now import manifests/JSON
    instead of reading the filesystem.
  - Generated `content/_index.json` (134 notes, forward-slash keys —
    also fixes latent Windows-backslash path bug on Linux).
- `wrangler.jsonc`: `main` → `.vercel/output/static/_worker.js/index.js`; added
  `.vercel/output/static/.assetsignore` containing `_worker.js` so the worker
  entry is not uploaded as an asset.
- Verified locally:
  - `wrangler pages dev` → all tested routes return HTTP 200 (static, dynamic
    edge pages, edge API routes, SSG note pages, `/api/search` POST).
  - `wrangler deploy --dry-run` → PASS (882 assets, ASSETS binding + env vars).
- Build output committed artifacts: `.vercel/` is gitignored (regenerate via
  `npx @cloudflare/next-on-pages` inside WSL; Windows npm install on `/mnt/c`
  is unreliable — install/build in WSL ext4 and copy output back).

## VERIFICATION (0.16.0 — AI RESILIENCE + INTERNAL RECOMMENDATIONS)
- Middleware is env-safe: Supabase client creation + `auth.getUser()` wrapped in
  try/catch and guarded by `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  presence check. No more 500-on-every-page when env vars are missing.
- `app/api/search/route.ts`: `official_link` setting fetch wrapped in try/catch —
  search works even when Supabase is unavailable.
- Internal AI provider (`lib/ai/providers/internal.ts`) always registered in
  `lib/ai/service.ts`; `getDefaultProvider()` prefers configured external providers
  (gemini/openrouter) but falls back to "internal". `chat()` and `search()` fall
  back to internal when an external provider is not configured OR fails (invalid
  API key, network error, etc.).
- `AI_PROVIDER` env var read as fallback alias for `AI_DEFAULT_PROVIDER`.
- Deployment status: the site now loads WITHOUT env vars — pages render and AI
  recommends from the site's own syllabus content (pure recommendations, no API
  keys). Supabase-backed features (auth, DB-backed search, progress, bookmarks,
  premium, controller) still require the real env vars
  (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`).

## SECURITY ADVISORY (open, reported)
- **STALE — resolved by the Next 16 upgrade.** This advisory was written when the
  frontend was on Next.js 14.2.15 (CVE-2025-55184, DoS, High). The frontend
  `package.json` now pins `next@^16.4.3`, so the 14.2.x line no longer applies.
  The prior `next@15.5.2` pin (CVE-2025-66478) is also gone.
- Action: run a fresh `npm audit` (frontend) to confirm the 16.x line is clean
  before relying on this; do NOT silently downgrade. The original 14.2.35 note is
  retained above only for history.

## RISKS / OPEN QUESTIONS
- Next.js: the 14.2.15 → 14.2.35 security advisory is **STALE** — the frontend is
  now on `next@^16.4.3` (see SECURITY ADVISORY). Confirm 16.x with `npm audit`.
- `.env.local` holds placeholder values only; `.env.example` has no real secrets.
  No longer a load blocker: since 0.16.0 the site renders and AI recommends from
  internal syllabus content without env vars — only Supabase-backed features need
  the real values.
- `@cloudflare/next-on-pages` is deprecated/archived upstream (Cloudflare now
  recommends the OpenNext adapter) — current fix keeps next-on-pages; migration
  is a future decision.

## MIGRATION (FRONTEND/BACKEND SPLIT — CODE COMPLETE)

Full details: `MIGRATION_COMPLETE.md`. Summary:

- **Frontend** (`frontend/`, Next.js 15 App Router): typecheck 0 errors; build PASS
  (64/64 routes: ~20 static + ~44 SSR-on-demand); tests 39/39 across 6 files. No edge
  runtime exports remain. `@supabase/*` + `next-mdx-remote` removed; data loads via a
  fetch-only loader from `/public/data` (server-side absolute origin + no-store).
- **Backend** (`backend/`, Express 4 TS ESM): build PASS; `node dist/index.js` boots with
  zero env vars (lazy Supabase Proxy). Verified: `/health` 200, `/api/exams` 200,
  `/api/r-notes` 200 `{subjects,chapters,notes}`. Global rate limiter (120/min/IP),
  trust proxy, sanitized global errors. Real token auth via `middleware/auth.ts`
  (`supabaseAdmin.auth.getUser` + `profiles.role`).
- **Database**: Supabase is authoritative (17-table schema, `supabase/migrations/0001`,
  RLS in 0002). Neon/Drizzle vestigial — zero runtime imports; drizzle deps removed.
- **Content**: `content/notes/concepts/**` → `npm run content:build` → `public/data/**`;
  fetched at request time by both frontend pages and backend file routes. Raw-HTML notes
  render via restored rehype-raw + sanitize pipeline. Exams from `public/data/exams`.
- **AI**: providers only in backend (`src/ai/service.ts`, internal keyless fallback);
  frontend proxies to `/api/ai`; keys belong in `backend/.env` only.
- **Deployment**: UNDECIDED — frontend still produces a Next.js server build, so the old
  Cloudflare Pages static strategy does not apply as-is. Nothing deployed.
- **Open items** (reviewed 2026-11-07 — auth/ownership already fixed in code):
  browser session transport — **RESOLVED**: `frontend/lib/api-client.ts` sends
  `credentials: "include"` + Bearer token; Next.js `rewrites()` proxies
  `/api/*` to the backend forwarding headers+cookies; `backend/src/middleware/auth.ts`
  `extractToken()` accepts Bearer header OR `sb-access-token` cookie;
  `backend/src/api/auth.ts:51` sets `res.cookie(SESSION_COOKIE, …)` on
  login/signup/refresh. Resources PATCH/DELETE — **RESOLVED**:
  `backend/src/api/resources.ts` PATCH (line 268) calls `requireContentEditor`
  + `canManageResource` ownership check; DELETE (line 330) enforces
  `isPrivileged || isOwner`; PATCH sanitizes via `buildResourcePatch(body, isAdmin)`
  rejecting unknown fields. Remaining open (reviewed 2026-11-07):
  controller settings PATCH — **RESOLVED**: `backend/src/api/controller.ts:134`
  has a full PATCH handler with key/value validation, length limits, and admin
  guard. Storage upload — **RESOLVED**: `backend/src/api/storage.ts:88` has
  POST `/upload` with base64 payload, path traversal protection, MIME whitelist.
  Search officialLink — **RESOLVED**: `backend/src/api/search.ts:178` reads and
  returns officialLink in search results. Bookmarks — **RESOLVED**:
  `backend/src/api/bookmarks.ts` has GET (user-scoped, folder filter) + upsert.
  Still genuinely open: missing local `backend/.env`, undecided deploy target,
  root `app/` kept until cutover, 47 graphify-generated files unstaged in working
  tree (tier-system regeneration — not committed).
- Old root `app/` implementation retained intentionally until cutover; duplication mapped
  in `frontend/MIGRATION_FILE_MAP.md`.

## CONTENT ADDITION (2026-09-21) — Class 11 Chemistry: complete syllabus notes for 4 units

Owner: Cline (coding agent). Scope: `content/notes/concepts/class-11/chemistry/**` +
rebuilt `frontend/public/data/syllabus-notes/chemistry/**`.

- 29 syllabus-mapped concept notes authored (web-researched; each note = meaning → concepts
  → equations → applications → **limitations** → exam pointers, in conceptual order, plus
  `confusion` misconceptions, `practice`, `formulas`, `universalFacts`, worked `examples`,
  `importantNotes`):
  - **Atomic Structure** (9/9 syllabus topics): Rutherford model + limitations, Bohr
    postulates + applications, hydrogen spectrum, defects of Bohr's theory, de Broglie /
    quantum-mechanical model, Heisenberg uncertainty + probability, quantum numbers,
    s/p orbital shapes, Aufbau/Pauli/Hund + configurations to Z = 30. Overwrote the
    canonical `01-…09-…` files and set their `topicSlug` to the official syllabus slugs
    (previous files were boilerplate placeholders).
  - **Classification of Elements and Periodic Table**: rewrote `03` as
    `iupac-classification-of-elements`; added `04-nuclear-charge-and-effective-nuclear-charge`
    (Slater's rules) and `05-periodic-trend-and-periodicity` (radii, IE, EA, EN, metallic
    character + trend limitations). Files 01–02 were already high quality and left intact.
  - **States of Matter** (9/9): kinetic theory + postulates/limitations, gas laws
    (Boyle/Charles/Avogadro/combined/Dalton/Graham), ideal gas + universal gas constant,
    real-gas deviation (Z, van der Waals, critical constants), liquid state, liquid
    crystals + applications, solid state types, efflorescent/deliquescent/hygroscopic +
    crystallisation, unit lattice/unit cell. Five canonical files rewritten, four added.
  - **Stoichiometry** (8/8): Dalton's theory + postulates/limitations, laws of
    stoichiometry (+ limitations incl. non-stoichiometric compounds), Avogadro's law +
    deductions, mole concept, calculations based on the mole concept (new),
    limiting/excess reactant, theoretical/experimental/% yield (+ atom economy),
    empirical & molecular formula.
- Every `topicSlug` matches `slugifySyllabusTopic(<official syllabus topic title>)`, so
  each note renders directly in the Class 11 Chemistry topic workspace
  (`TopicVerticalNotes`).
- Rebuilt runtime data with `node content-tools/build-syllabus-notes.js chemistry`
  (run as `.cjs` copy because the root `package.json` declares `"type": "module"`; the
  original CommonJS `.js` script fails under ESM — pre-existing issue, unchanged):
  `chemistry: 174 manifest entries, 174 files copied, 0 skipped`.
- Verification: all 29 JSON files parse with required fields; `topicSlug` validated
  against `frontend/lib/syllabus.ts`; `node scripts/validate-frontend-data.mjs` →
  chemistry 174 manifest entries / 0 broken; `npx vitest run
  tests/lib/high-yield-topic-facts.test.ts` in `frontend/` → 14/14 passed.
- Known pre-existing issues (not introduced here, not fixed): `frontend/public/data/exams/`
  contains invalid JSON per the validator; stale duplicate `-2.json` files remain in
  `public/data/syllabus-notes/chemistry/**` because the build script does not clean
  orphaned outputs; older low-quality concept files in atomic-structure /
  states-of-matter / stoichiometry remain in place and may appear as extra tabs next to
  the new canonical notes.

---

## CURRENT TRUTH (2026-10-04 — supersedes everything above where they conflict)

The sections above are historical phase logs (Cloudflare-era + pre-split). This section
is the authoritative state. Owner: Codebuff (Buffy) + concurrent content agent.

### Reality
- **Workspace:** `C:\Users\ASUS\Desktop\rn` (monorepo: `frontend/` Next.js 16 + `backend/` Express 4 TS).
- **Repo:** `github.com/ownerforai-byte/educational-platform-global` (branch `main`).
- **Deploy:** both halves auto-deploy on every push to `main`. Frontend: Vercel production
  `https://harindrasah.com.np`; backend: Firebase Cloud Functions `https://us-central1-rn01-af00b.cloudfunctions.net/api` (`/health`
  reports the deployed SHA). The foreign-WIP ship was verified READY at `0a52272b` (six
  commits: bill-everyone credits, AI image history, coin-gate UI, Image Hub for every
  student, PYQ reader + syllabus-by-year, PYQ corpus); the four-partial completions
  remain `7e6a9d26`.
- **CI:** 4 workflows — CI/CD, Content JSON, Live Smoke Test, URL Hygiene — all green on
  the `0a52272b` ship push (and on the earlier completion push `7e6a9d26`). Gates: content schema / build parity / visuals / mindmaps /
  ledger (+ the mobile-responsive gate), frontend lint + typecheck + tests + build, backend
  tests + build, plus live smoke and the deployed content-ledger audit after deploys.
- **Supabase project:** `lqzjcwbkpeiqslqhxxmu` (rn-global, ap-northeast-2; migrated 2026-10-16 from legacy `tsvbksfegvdjwczzfdcx` — Management API token in `backend/.env`).

### Auth architecture (as shipped 2026-09-25; T1 hardened 2026-11-13)
- httpOnly cookies: `sb-access-token` (1h) + `sb-refresh-token` (30d), set at login/signup.
- Client no longer mirrors the access token into `localStorage` (XSS surface removed);
  `credentials: "include"` + optional readable-cookie Bearer only. One-time boot purge of
  legacy `sb-access-token` localStorage key.
- `POST /api/auth/refresh` **rotates** via Supabase `refreshSession` (preferred) with a legacy
  access-token revalidate fallback. Users stay signed in past the 1h access-token expiry.
- Cookie `secure` flag + strict CORS key off `isProductionEnv()` (`src/config/env.ts`), which
  treats `NODE_ENV=production` OR the Cloud Functions platform signals (`K_SERVICE` /
  `FUNCTION_TARGET`) as production.
- Operator accounts authenticate with credentials supplied at runtime; roles are resolved from configured operator accounts. Values are never committed.

### Security posture (fixed & verified live)
- `/api/ai/generate-questions`: was anonymous (burned paid AI credits) → now requireAuth + credit check.
- Biology lab progress: was arbitrary `userId` read/write → now session-derived; **in-memory
  fallback store removed** — failures return honest 503 (`PROGRESS_STORE_UNAVAILABLE` / `PROGRESS_STORE_MISSING`).
- CORS: production = exact `FRONTEND_URL` allowlist only (host wildcards
  and non-prod allow-all removed; dev keeps localhost + preview wildcards).
- Rate limits (tiered, in `middleware/rateLimit.ts`): login/refresh 10/min/IP; guest AI + global
  default 60/min/IP; authenticated AI unlimited (provider-gateway enforced).
- Guest AI capped in UI (7 messages, was `Infinity`); `streamChat` sends Bearer again.

### Known open issues
- **`content/pyq/` is committed but unreferenced:** 24 banks / 103 solved questions that
  no code reads yet (the shipped reader uses the ravikishan indexes) — wire it in or
  retire it in a follow-up. `frontend/trace.txt` is an 11 MB tracked tsc trace from
  2026-09-25 and is a cleanup candidate.
- **Supabase refresh-reuse quirk:** config says `security_refresh_token_reuse_interval=10` but
  old refresh tokens were still accepted at +65s and reuse did not revoke the token family
  (empirically verified). Low impact (httpOnly cookie, 30d expiry). File Supabase support ticket.
- The Next.js **14.x** advisory above belongs to the retired pre-split tree — the frontend now
  runs Next `^16.3.3` (`frontend/package.json`).
- CORS: browser traffic reaches the backend through the frontend's `/api/*` proxy
  (same-origin), so the backend's `FRONTEND_URL` allowlist only matters for direct cross-origin
  calls; re-check it when that env changes.

### Verification state (2026-10-04)
- CI on the ship push (`0a52272b`): every workflow green (CI/CD all jobs — including the
  mobile-responsive gate — plus Content JSON, Live Smoke Test, URL Hygiene); frontend
  lint + typecheck + tests + build and backend tests + build pass. The backend suite is
  463/463 on the committed tree; the frontend suite is green in CI (two tests time out
  only under a full local run on the memory-tight Windows box — both pass solo).
- Live verification at `0a52272b`: `/pyqs` and `/syllabus/additions` return 200;
  `/api/ai/image-history` answers 401 unauthenticated; a signed-in draw in the Image Hub
  saved a `figure` row into `public.image_history` (migration 007 applied via
  `scripts/run-sql.mjs`) and the history survived a reload.
- Live rotation e2e (previous backend host): 7/8 (the one ⚠️ is the Supabase reuse quirk above).
- **Permanent smoke test:** `backend/scripts/smoke-live.mjs` (`npm run smoke`), runs in CI via
  `.github/workflows/live-smoke.yml` after every push to main. Needs repo secrets
  `SMOKE_OWNER_EMAIL` + `SMOKE_OWNER_PASSWORD` for the auth round-trip (guest/health/401 checks run without).
- **System work tracker:** [SYSTEM_WORK_TRACKER.md](SYSTEM_WORK_TRACKER.md), kept honest by
  `node scripts/system-work-audit.mjs --check` (numbers + evidence paths).

### Roadmap tracks (updated 2026-10-04)
Track 1 foundation ✅ · Track 2 content gaps (class-11 authored + ledgered; class-12 authoring
is the main open content campaign) · Track 3 architecture ✅ (tests.ts deduped, N+1 batched,
admin O(N) fixed) · Track 4 tests ✅ (frontend + backend suites in CI) · Track 5 UI polish
(ongoing) · Track 6 perf (open: bundle audit) · Track 7 deploy ✅
(frontend Vercel + backend Firebase Cloud Functions, verified live) · Track 8 system tracking ✅
(`SYSTEM_WORK_TRACKER.md` + `scripts/system-work-audit.mjs`).

---

## PERF / ROBUSTNESS PHASES (2026-10-27 — supersedes the deploy/CI claims above)

- **PHASE 0–2 (landed earlier):** log txts untracked; Sentry frontend init (DSN-gated,
  no DSN no telemetry) + sourcemap CI + HSTS on both surfaces; nested route error
  boundaries + `loading.tsx` skeletons.
- **PHASE 3 — code splitting:** heavy client islands load via `next/dynamic` (3D labs,
  periodic table, image hub, diagram studio) with `"use client"` wrappers where the
  route is a Server Component (Next 16 forbids `ssr:false` in Server Components);
  high-yield fact banks split per subject with a lazy loader + barrel auto-registration;
  chat/step-block splitting and gallery filtering memoized (`useMemo`), `MathMarkdown`
  wrapped in `React.memo`.
- **PHASE 4 — ISR + Lighthouse CI:** the 20 class-11/class-12-notes corpus pages are
  prerendered with `generateStaticParams` + `dynamicParams = false` and tagged
  `revalidate = 86_400` (route table: `● … 1d`). Verified on `next start`: tagged topic
  pages return `Cache-Control: s-maxage=86400, stale-while-revalidate` +
  `x-nextjs-cache: HIT`; `/home` and other dynamic routes keep
  `public, max-age=0, must-revalidate`. `next.config.mjs` exempts the two class trees
  from the global must-revalidate header rule (it was silently overriding ISR's
  s-maxage). PHASE 4.2 (tag-based revalidation) skipped: no external mutation source —
  deploy-time invalidation is sufficient. New `.github/workflows/lighthouse.yml` +
  `frontend/lighthouserc.json`: @lhci/cli on `/home`, a class-11 topic page, `/lab`,
  `/pyqs` (mobile, 3 runs, budgets in the config).
- **PHASE 5 — Vercel-only cleanup:** removed `frontend/open-next.config.ts`,
  `frontend/wrangler.jsonc`, `frontend/.wrangler/`, the `@opennextjs/cloudflare`
  devDependency and the Cloudflare entries in `.gitignore`. The historical Phase 14
  Cloudflare log above is kept as history only — there is no Cloudflare deploy target.
- **Current suites on this tree:** backend 605/605 across 48 files; frontend 946/946
  across 110 files (`npm run test:affected`).

---

## NOTE PRESENTATION (2026-10-30 — supersedes duplicate-source UI notes above)

- `/notes` is the single searchable archive. Secondary Ravikishan imports stay in the
  corpus but do not become additional archive cards or raw source sections.
- `TopicVerticalNotes` is the only theory surface. It selects the canonical manifest
  entry by `duplicateType` and owns notes, formulas, examples, summaries, facts,
  misconceptions, practice and MCQs. `ContentTabs` contains only non-overlapping
  companion fields, Journal, and Resources & Docs.
- `RavikishanTopicResources` is linked from Resources & Docs as a canonical-source
  shortcut to `#topic-notes`; it does not fetch or render note bodies and exposes no
  duplicate-type tabs. Subject hubs no longer repeat the imported-note index.
- The historical warning that stale duplicate files may appear as extra tabs is
  superseded: those payloads are never selected for presentation. Content-level
  book-grade authoring remains tracked separately as Notes Rebuild in
  `SYSTEM_WORK_TRACKER.md`.
- Regression coverage includes the single archive, canonical source selection, exact
  companion-tab registry, and approved-account browser access to `/notes`. The access
  gate remains unchanged: visitors get the sign-in wall and approved sessions get the
  archive.

---

## ARCHITECTURE CHANGE — ACCOUNT-BACKED USER STATE (2026-11-07)

**Approval:** owner replied "Finish everything remaining" to the explicit
architecture-approval question, covering the P1 `user_state` sync layer.
Recorded here and in `CORE_FILES.md` per `AGENT_RULES.md` ("No agent may
silently change the architecture").

- **Why.** Until now personal stores (`personal-notes`, `srs`, `study-goals`,
  `streaks`, `lab-progress`, chat/guest state) were `localStorage` only. A
  reinstall, cleared browser data, or switching between web and the Android
  TWA lost the student's work; nothing synced across devices.
- **New schema:** `backend/src/db/migrations/013_user_state.sql` — one row per
  `(user_id, namespace)`, opaque JSONB payload (256 KB cap), `version` for
  optimistic concurrency, RLS policies for own-row select/insert/update/delete.
- **New API:** `backend/src/api/user-state.ts`, mounted at `/api/user-state`.
  GET / PUT / DELETE, all `requireAuth`, identity always session-derived (the
  service role bypasses RLS, so no client `user_id` is ever accepted). PUT with
  a stale `baseVersion` → 409.
- **New client layer:** `frontend/lib/user-state-core.ts` (pure merge/queue
  helpers), `frontend/lib/user-state.ts` (pull/push/queue/flush + `syncNotes`),
  `frontend/components/study/notes-sync.tsx` (mount / online / visibility
  driver). `/my-notes` is the first migrated store: localStorage stays the
  render source and offline cache; the server row is the durable copy. Guest
  sessions are never queued, so a signed-out visitor's notes cannot later land
  under another person's account.
- **LIVE (2026-11-07).** The owner supplied a short-lived Supabase Management
  API token and `013_user_state.sql` was applied through
  `node scripts/run-sql.mjs src/db/migrations/013_user_state.sql` (201 OK).
  Verified on the live database: RLS enabled, exactly 4 own-row policies,
  `version` column present, migration re-runnable (idempotent), and a
  FK-valid insert/read/delete smoke test against a real `auth.users` id.
  The token was passed transiently via `process.env`, never written to
  `backend/.env`, any tracked file, or Git; `run-sql.mjs` was adjusted so an
  explicit process-env token overrides the stale `.env` value. `/api/user-state`
  and the `/my-notes` sync are therefore live for signed-in accounts.
- **Validation:** backend `user-state-route.test.ts` 7/7, frontend
  `user-state-core.test.ts` 7/7, frontend + backend `tsc --noEmit` PASS, ESLint
  on the new frontend files PASS (one pre-existing `set-state-in-effect` warning
  in `my-notes-view.tsx`, already baselined by the lint ratchet).

## AI ANSWER CITATIONS (2026-11-07)

**Why.** Until now a Veer answer could cite web research papers
(`formatResearchPaperReferences`) but never named the platform's own note / PYQ
it was grounded in. The deep-concept path now also surfaces the exact curriculum
record used, so a student can open the source.

- **New module:** `backend/src/ai/citations.ts` — `toCitation` (maps a
  `CurriculumHit` to an `AnswerCitation`, classifying note vs PYQ from the source
  path), `buildCitations` (ranked, de-duplicated, limit-bounded; injectable
  retriever + never throws — a corpus problem degrades to `[]`), and
  `formatCitations` (the visible "From your notes" markdown block with source
  paths and a link to `/notes`). Deliberately NO generated deep links: corpus
  records include drop-in KB and legacy paths that do not always map to a
  routable topic page, so each citation carries its repo-relative source path.
- **Wiring:** `backend/src/api/ai.ts` computes `citations` for academic (upgrade)
  answers only, appends `formatCitations(...)` to `answerSuffix` (so it is
  visible in both the SSE stream and the non-streaming JSON), and returns a
  structured `citations` array in the JSON response. Casual chat is not
  retrieved, so it gets no citations.
- **Validation:** `backend/tests/citations.test.ts` 11/11 (kind detection,
  dedupe, limit, empty/throw guards, block formatting); `deep-concept-upgrade`
  route test updated for the new contract and warmed its corpus in `beforeAll`
  so the first `/chat` route test stays inside the 5s CI timeout; backend
  `tsc --noEmit` PASS; `ai-owner-gate.test.ts` 5/5 PASS.

### Live database audit performed with the same token (2026-11-07)

Audited every migration-created object. Three others were missing and were
applied (all additive + idempotent, each returned 201 OK):

| Migration | What was missing | Why it mattered |
|---|---|---|
| `002_profiles_trigger.sql` | `on_auth_user_created` trigger on `auth.users` | New signups got no `profiles` row → null roles/credits/approval status |
| `008_ai_spark_plan.sql` | `profiles.plan`, `plan_expires_at`, `plan_activated_at` | AI-spark tier resolution fell back to the legacy `premium_status` flag |
| `011_quiz_history.sql` | `quiz_history` table + 3 RLS policies | `/ai-quiz` history had nowhere to persist |

Verified after applying: all 13 migration tables present, `user_state` RLS +
4 policies, `quiz_history` RLS + 3 policies, all six `profiles` columns,
`handle_new_user()` function, the auth trigger, and both check constraints.
`013_user_state.sql` was re-run once to confirm idempotency.

**Open data decision (NOT executed): 8 `auth.users` rows have no `profiles`
row.** Migration 002 contains a commented-out backfill for exactly this case.
It was deliberately not run: `profiles.access_status` now defaults to
`PENDING` (owner-approval flow), so a naive backfill would silently lock those
8 existing accounts out. The owner must decide whether they are live accounts.
Safe backfill that preserves existing access, if approved:

```sql
insert into public.profiles (id, full_name, access_status)
  select u.id, u.raw_user_meta_data->>'full_name', 'ACTIVE'
  from auth.users u
  where not exists (select 1 from public.profiles p where p.id = u.id)
  on conflict (id) do nothing;
```

Until that runs, those accounts authenticate but resolve a null profile role.

---

## ARCHITECTURE CHANGE — T1 access-token localStorage removal (2026-11-13)

Removed the XSS-exfiltratable `localStorage["sb-access-token"]` mirror. Session
auth is cookie-only (`credentials: "include"`); `getStoredToken()` reads a
readable cookie if present; `setStoredToken` is a no-op; boot purges the legacy
key. Display/expiry cache remains in `rvk:session` via `session-store.ts`.

## ARCHITECTURE CHANGE — T5 env.example hygiene (2026-11-13)

Root `.env.example` is the sole backend/shared template (`PORT=3000`).
`backend/.env.example` points at it. `frontend/.env.example` keeps
`NEXT_PUBLIC_*` placeholders only (real Firebase web config removed).
`firebase/functions/.gitignore` ignores `.env*`, `lib/`, `node_modules/`.

## ARCHITECTURE CHANGE — T2 npm workspaces (2026-11-13)

Root `workspaces`: `backend`, `frontend`, `packages/shared`, `firebase/functions`.
Single root lockfile; nested `frontend`/`firebase/functions` lockfiles removed.
Overrides live at root only. Firebase Functions depends on `@rn/shared` (no
`file:../..` monorepo pull). Deploy notes: `docs/runbooks/deploy-workspaces.md`.

## ARCHITECTURE CHANGE — T3 single API registry (2026-11-13)

`app.ts` mounts `app.use("/api", apiRouter)` from `api/index.ts`. Flat
`api/*.ts` re-export shims deleted; tests import domain controllers.
Deprecated `middleware/errors.ts` removed (use `error-handler.ts`).

## ARCHITECTURE CHANGE — T4/T6/T7/T8 (2026-11-13)

- **T4:** R2 is Tier 3 primary object store (`r2Ready`); Firebase Storage branch
  and `firebaseUpload` removed; `STORAGE_UPLOADS_ENABLED` makes R2 critical in prod.
- **T6:** Removed `@tanstack/react-query`; syllabus hooks use local `useMemo`.
- **T7:** Firebase client trimmed to app + messaging; FCM modules lazy-import.
- **T8:** `bot-policy` in `@rn/shared/utils`; `frontend/proxy.ts` imports it
  (backend keeps a rootDir-local copy).

## ARCHITECTURE CHANGE — T9/T10/T11/T16/T17 (2026-11-13)

- **T9:** `backend/src/config/schema.ts` + `frontend/lib/env.ts` typed contracts;
  FCM/public-config read through `getPublicEnv()`. AI keys still in `ai/config.ts`.
- **T10:** `000_schema_migrations.sql` + `backend/scripts/migrate.mjs` /
  `migrate-lib.mjs`; root `db:migrate` / `db:migrate:check`.
- **T11:** Storage ports/adapters + `scripts/ci/boundary-check.mjs` ratchet
  (baseline 38); access-request Firestore mirrors use `Promise.allSettled`.
- **T16:** Dropped morgan; `x-request-id` middleware + logger/error/Sentry tags;
  frontend api-client forwards a per-page-load request id.
- **T17:** `IslandErrorBoundary` wraps diagram/periodic/image-hub/lab stage;
  route `error.tsx` for ai/chat/notes.
- **T14:** `RateLimitStore` port (`MemoryStore` + optional `UpstashStore`);
  policy table unchanged; selected by `UPSTASH_REDIS_REST_*`.

## ARCHITECTURE CHANGE — T12/T13/T15/T18/T19/T20 (2026-11-13)

- **T12:** Hot paths (`auth` middleware/controller, `creditCheck`, `profile`)
  use `db/repositories/{user,credit}`; `services/credit.service.ts` owns
  spend/refund/ensureDailyCredits; `utils/credits.ts` is a shim.
- **T13:** `@rn/shared/api` zod contracts + envelope; `sendSuccess`/`sendError`
  adopted on top content/user/config/search routes; `api-client` unwraps
  `{ ok:true, data }`.
- **T15:** `backend/src/lib/cache.ts` LRU+TTL on subjects/chapters/r-notes/pyqs;
  CDN `Cache-Control` on public GETs; `PUBLIC_STATIC` allowlist in next.config.
- **T18:** Daily credits reset → Firebase `creditsDailyReset`; removed
  `node-cron` + `jobs/creditsResetJob.ts` from the web process.
- **T19:** SRS/streaks/study-goals/lab-progress + preferences push through
  `lib/state/user-state.ts` namespaces; scoped-storage for shell/profile/guide.
- **T20:** CSP nonces via `frontend/proxy.ts` (`strict-dynamic`, FCM
  `connect-src`); static CSP line removed from `next.config.mjs`.


## ARCHITECTURE CHANGE � DEEP TOPIC MIND MAPS (2026-11-17)

Topic mind maps were flat: \uildSyllabusTopicMindmap\ split the topic title into
a handful of branches with no children, so the fold/unfold canvas had nothing to
fold. Maps are now systematic and multi-level.

- **New:** \rontend/features/mindmap/topic-map-builder.ts\ �
  \uildTopicMindmap()\ builds \Syllabus scope ? Unit context ? content
  branches ? note-heading themes\ from the topic's own manifest payload
  (notes, importantConcepts, keyPoints, formulas, examples, examShortTricks,
  confusion, practiceQuestions) via \eatures/docs/doc-mindmap\; every branch
  gets children so every node folds. Caps in \TOPIC_MAP_LIMITS\.
  \uildUnitMindmap()\ gives the unit map a branch per topic.
- **queries.ts:** \getTopicMindmap\ grounds the map in the embedded
  \content/manifest.json\ payload (cached index, no extra fetch) + unit context;
  authored maps still win. \	opicTitleToBranches\ delegates to
  \splitTopicTitle\; \uildSyllabusUnitMindmap\ delegates to the builder.
- **mindmap-interface.tsx:** progressive disclosure � an \L1/L2/L3/All\ depth
  control (\initialDepth\, default 2; galleries pass 1) replaces the old
  expand/collapse-all pair, per-node folding unchanged, node counter shows
  visible/total.
- **topic-visuals.tsx (\uildTopicBranches\):** raised branch caps via
  \BRANCH_LIMITS\ (concepts 6?12, formulas 6?12, traps 5?10, �), branches 5?7,
  terms split by focus, an "How it is asked" sub-branch, a new
  "Last-minute revision" branch, palette extended to 8 colours.
- **topic-mindmap.tsx (lab canvas):** leaves per sub-branch 4 ? selectable
  4/8/12 (default 8).
- **Validation:** \rontend/tests/lib/topic-map-builder.test.ts\ 8/8 (depth,
  every branch foldable, no empty labels/duplicate ids, unit context, content-less
  topics still open); mindmap/visual suites 68/68; \	sc --noEmit\ clean.
- **Known:** \
pm run lint:ratchet\ still fails on 86 pre-existing findings in
  untouched files (ai/community/lab 3D + \lib/api/auth.ts\
  \useFirebaseClientAuth\ rules-of-hooks errors) � not introduced here.
