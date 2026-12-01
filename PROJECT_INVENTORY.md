# PROJECT_INVENTORY.md — Detailed File Classification

**Educational Platform — Unified Architecture Audit**

This inventory tracks **every major component** across the platform, mapping:
- File location
- File type (source, config, content, asset)
- Purpose
- Status (active, legacy, placeholder)
- Migration classification

---

## KEY: File Classification

| Code | Meaning | Action |
|------|---------|--------|
| `KEEP_WEB` | Component stays on website | Monitor for dependencies |
| `WEBVIEW` | Component embedded in Android via WebView | Test responsive behavior |
| `NATIVE_KOTLIN` | Requires native Kotlin implementation | Design Kotlin equivalent |
| `SHARED_SERVICE` | Accessed through shared API | Extend API if needed |
| `SHARED_DATA` | Unified data source | Ensure sync strategy |
| `ASSET` | Resource file (image, diagram, font) | Distribute to both apps |
| `REVIEW_REQUIRED` | Unclear; needs investigation | Flag for discussion |
| `LEGACY` | Old code (keep but don't expand) | Plan sunset |

---

## FRONTEND (Next.js 16)

### A. Core Routing & Navigation

| File | Type | Classification | Purpose | Status |
|------|------|-----------------|---------|--------|
| `frontend/lib/core/navigation.ts` | TS | `KEEP_WEB` | Global nav registry (NAV_SECTIONS, hrefs) | ✅ ACTIVE |
| `frontend/lib/core/syllabus.ts` | TS | `SHARED_DATA` | Curriculum hierarchy (class/subject/unit/topic) | ✅ ACTIVE |
| `frontend/lib/core/site-index.ts` | TS | `KEEP_WEB` | Everything index registry | ✅ ACTIVE |
| `frontend/lib/core/access-level.ts` | TS | `SHARED_SERVICE` | Tier ladder (visitor → owner) | ✅ ACTIVE |
| `frontend/lib/core/sections.ts` | TS | `SHARED_SERVICE` | Study sections + tier gates | ✅ ACTIVE |
| `frontend/app/(app)/layout.tsx` | TSX | `KEEP_WEB` | Main app shell, header, sidebar | ✅ ACTIVE |
| `frontend/app/(app)/not-found.tsx` | TSX | `KEEP_WEB` | 404 error boundary | ✅ ACTIVE |
| `frontend/app/auth/callback/page.tsx` | TSX | `SHARED_SERVICE` | OAuth callback handler | ✅ ACTIVE |

**Files Count:** ~8 isolated core files (do NOT modify without architecture review)

---

### B. Authentication & User State

| File | Type | Classification | Purpose | Status |
|------|------|-----------------|---------|--------|
| `frontend/providers/auth-provider.tsx` | TSX | `SHARED_SERVICE` | Session state, token renewal | ✅ ACTIVE |
| `frontend/features/auth/components/require-account.tsx` | TSX | `KEEP_WEB` | Login gate for protected routes | ✅ ACTIVE |
| `frontend/lib/api/auth.ts` | TS | `SHARED_SERVICE` | Auth API calls | ✅ ACTIVE |
| `frontend/lib/state/user-state.ts` | TS | `SHARED_SERVICE` | Sync adapter (pull/push/queue) | ✅ ACTIVE |
| `frontend/lib/state/user-state-core.ts` | TS | `SHARED_DATA` | Conflict resolution policy | ✅ ACTIVE |
| `frontend/components/study/notes-sync.tsx` | TSX | `KEEP_WEB` | Invisible sync driver | ✅ ACTIVE |

**Files Count:** ~6 auth/state files

---

### C. Home & Dashboard

| File | Type | Classification | Purpose | Status |
|------|------|-----------------|---------|--------|
| `frontend/components/home/home-public.tsx` | TSX | `KEEP_WEB` | Public landing page | ✅ ACTIVE |
| `frontend/components/home/tier-home-router.tsx` | TSX | `KEEP_WEB` | Route to tier-specific home | ✅ ACTIVE |
| `frontend/components/home/tier-interfaces.tsx` | TSX | `KEEP_WEB` | Member/Plus/Pro/Owner homes | ✅ ACTIVE |
| `frontend/components/home/home-sections.tsx` | TSX | `KEEP_WEB` | Section-rail renderer | ✅ ACTIVE |
| `frontend/lib/home-rails-corpus.ts` | TS | `KEEP_WEB` | Rail card reader (server-only) | ✅ ACTIVE |
| `frontend/lib/rail-diagrams.ts` | TS | `KEEP_WEB` | Curated rail card diagrams | ✅ ACTIVE |

**Files Count:** ~6 home/dashboard files

---

### D. Features (Domain Modules)

| Directory | Files | Classification | Purpose | Status |
|-----------|-------|-----------------|---------|--------|
| `frontend/features/ai/` | ~40 | `SHARED_SERVICE` | AI tutor (Veer), chat, streaming | ✅ ACTIVE |
| `frontend/features/lab/` | ~30 | `NATIVE_KOTLIN` | 3D experiments (may port to native) | 🔧 REVIEW |
| `frontend/features/practice/` | ~20 | `KEEP_WEB` | AI quiz builder, scoring | ✅ ACTIVE |
| `frontend/features/mindmap/` | ~15 | `KEEP_WEB` | Topic mind-map generator | ✅ ACTIVE |
| `frontend/features/syllabus/` | ~12 | `KEEP_WEB` | Syllabus display components | ✅ ACTIVE |
| `frontend/features/docs/` | ~8 | `KEEP_WEB` | Academic doc viewer + KaTeX renderer | ✅ ACTIVE |
| `frontend/features/auth/` | ~10 | `SHARED_SERVICE` | Auth UI, OAuth flows | ✅ ACTIVE |
| `frontend/features/credits/` | ~6 | `SHARED_SERVICE` | Credit gating, billing | ✅ ACTIVE |
| `frontend/features/community/` | ~8 | `KEEP_WEB` | Community Q&A spaces | ✅ ACTIVE |

**Features Count:** ~150 total feature components

---

### E. Content Display & Rendering

| File | Type | Classification | Purpose | Status |
|------|------|-----------------|---------|--------|
| `frontend/components/content/topic-vertical-notes.tsx` | TSX | `KEEP_WEB` | Theory presentation surface | ✅ ACTIVE |
| `frontend/components/content/content-tabs.tsx` | TSX | `KEEP_WEB` | Topic tabs (formulas, practice) | ✅ ACTIVE |
| `frontend/components/content/topic-supplemental-materials.tsx` | TSX | `KEEP_WEB` | Supplemental content renderer | ✅ ACTIVE |
| `frontend/features/docs/academic-doc-layout.tsx` | TSX | `KEEP_WEB` | Standardized paper layout + KaTeX | ✅ ACTIVE |
| `frontend/features/docs/doc-view.tsx` | TSX | `KEEP_WEB` | Docs viewer for 696 topics | ✅ ACTIVE |
| `frontend/lib/content/topic-supplemental.ts` | TS | `KEEP_WEB` | Maps content to topics | ✅ ACTIVE |
| `frontend/lib/note-routes.ts` | TS | `SHARED_DATA` | Note routing + source selection | ✅ ACTIVE |

**Files Count:** ~7 content display files

---

### F. UI Components (shadcn/ui + Custom)

| Directory | Files | Classification | Purpose | Status |
|-----------|-------|-----------------|---------|--------|
| `frontend/components/ui/` | ~50 | `KEEP_WEB` | Shared UI components | ✅ ACTIVE |
| `frontend/components/layout/` | ~8 | `KEEP_WEB` | Layout utilities | ✅ ACTIVE |
| `frontend/components/study/` | ~15 | `KEEP_WEB` | Study-specific UI | ✅ ACTIVE |
| `frontend/components/navigation/` | ~10 | `KEEP_WEB` | Nav components | ✅ ACTIVE |

**Component Count:** ~80 UI components

---

### G. API Layer

| File | Type | Classification | Purpose | Status |
|------|------|-----------------|---------|--------|
| `frontend/lib/api/ai.ts` | TS | `SHARED_SERVICE` | AI API calls | ✅ ACTIVE |
| `frontend/lib/api/auth.ts` | TS | `SHARED_SERVICE` | Auth API | ✅ ACTIVE |
| `frontend/lib/api/credits.ts` | TS | `SHARED_SERVICE` | Credit API | ✅ ACTIVE |
| `frontend/lib/api/user-state.ts` | TS | `SHARED_SERVICE` | User state sync | ✅ ACTIVE |

**Files Count:** ~4 API client files

---

### H. Configuration & Build

| File | Type | Classification | Purpose | Status |
|------|------|-----------------|---------|--------|
| `frontend/next.config.mjs` | MJS | `KEEP_WEB` | Turbopack config, KaTeX, content SSR | 🛑 FRIEDZONE |
| `frontend/tsconfig.json` | JSON | `KEEP_WEB` | TypeScript config | 🛑 FRIEDZONE |
| `frontend/.eslintrc.json` | JSON | `KEEP_WEB` | ESLint config | ✅ ACTIVE |
| `frontend/tailwind.config.ts` | TS | `KEEP_WEB` | Tailwind CSS config | ✅ ACTIVE |
| `frontend/package.json` | JSON | `KEEP_WEB` | Dependencies | ✅ ACTIVE |

**Files Count:** ~5 config files (preserve carefully)

---

### I. Types

| File | Type | Classification | Purpose | Status |
|------|------|-----------------|---------|--------|
| `frontend/types/api.ts` | TS | `SHARED_DATA` | Zod API schemas | ✅ ACTIVE |
| `frontend/types/lab.ts` | TS | `SHARED_DATA` | Lab type definitions | ✅ ACTIVE |
| `frontend/types/content.ts` | TS | `SHARED_DATA` | Content schemas | ✅ ACTIVE |

**Files Count:** ~3 type hub files

---

### J. Tests

| Directory | Files | Classification | Purpose | Status |
|-----------|-------|-----------------|---------|--------|
| `frontend/tests/` | ~40 | `KEEP_WEB` | Vitest unit + integration tests | ✅ ACTIVE |
| `frontend/tests/e2e/` | ~5 | `KEEP_WEB` | Playwright E2E tests | ✅ ACTIVE |

**Test Count:** ~45 test files

---

## BACKEND (Express + Supabase)

### A. Core Application

| File | Type | Classification | Purpose | Status |
|------|------|-----------------|---------|--------|
| `backend/src/index.ts` | TS | `SHARED_SERVICE` | Server entrypoint | ✅ ACTIVE |
| `backend/src/app.ts` | TS | `SHARED_SERVICE` | Express middleware + route mounting | ✅ ACTIVE |
| `backend/src/config/env.ts` | TS | `SHARED_SERVICE` | Env validation (Zod) | ✅ ACTIVE |
| `backend/src/config/server.ts` | TS | `SHARED_SERVICE` | Server config (body limit, trust proxy) | ✅ ACTIVE |

**Core Files Count:** ~4 app files

---

### B. Middleware

| File | Type | Classification | Purpose | Status |
|------|------|-----------------|---------|--------|
| `backend/src/middleware/auth.ts` | TS | `SHARED_SERVICE` | Auth, session, tier ladder | ✅ ACTIVE |
| `backend/src/middleware/creditCheck.ts` | TS | `SHARED_SERVICE` | Credit gating | ✅ ACTIVE |
| `backend/src/middleware/aiSparkGate.ts` | TS | `SHARED_SERVICE` | AI Spark limits | ✅ ACTIVE |
| `backend/src/middleware/rateLimit.ts` | TS | `SHARED_SERVICE` | Rate limiting (per-IP) | ✅ ACTIVE |
| `backend/src/middleware/native-android-client.ts` | TS | `NATIVE_KOTLIN` | Android client enforcement | ✅ ACTIVE |
| `backend/src/middleware/securityHeaders.ts` | TS | `SHARED_SERVICE` | CORS, CSP headers | ✅ ACTIVE |
| `backend/src/middleware/error-handler.ts` | TS | `SHARED_SERVICE` | Error handling | ✅ ACTIVE |
| `backend/src/middleware/request-logger.ts` | TS | `SHARED_SERVICE` | Request logging | ✅ ACTIVE |
| `backend/src/middleware/request-id.ts` | TS | `SHARED_SERVICE` | Request tracing | ✅ ACTIVE |

**Middleware Count:** ~9 middleware files

---

### C. API Routers

| File | Type | Classification | Purpose | Status |
|------|------|-----------------|---------|--------|
| `backend/src/api/index.ts` | TS | `SHARED_SERVICE` | Composed router (all endpoints mounted) | ✅ ACTIVE |
| `backend/src/api/auth.ts` | TS | `SHARED_SERVICE` | OAuth, session, refresh | ✅ ACTIVE |
| `backend/src/api/ai.ts` | TS | `SHARED_SERVICE` | AI chat endpoint | ✅ ACTIVE |
| `backend/src/api/ai-stream.ts` | TS | `SHARED_SERVICE` | AI streaming (SSE) | ✅ ACTIVE |
| `backend/src/api/mobile/*.ts` | TS | `NATIVE_KOTLIN` | Mobile-specific endpoints | ✅ ACTIVE |
| `backend/src/api/user/state.controller.ts` | TS | `SHARED_SERVICE` | User state GET/PUT/DELETE | ✅ ACTIVE |
| `backend/src/api/credits/*.ts` | TS | `SHARED_SERVICE` | Credit transactions | ✅ ACTIVE |
| `backend/src/api/config.ts` | TS | `SHARED_SERVICE` | Platform config | ✅ ACTIVE |
| `backend/src/api/storage.ts` | TS | `SHARED_SERVICE` | File uploads (R2 overflow) | ✅ ACTIVE |

**Router Count:** ~15 API routers

---

### D. AI Services

| File | Type | Classification | Purpose | Status |
|------|------|-----------------|---------|--------|
| `backend/src/ai/service.ts` | TS | `SHARED_SERVICE` | Orchestration + provider fallback | ✅ ACTIVE |
| `backend/src/ai/prompts.ts` | TS | `SHARED_SERVICE` | Master academic prompt | ✅ ACTIVE |
| `backend/src/ai/curriculum-corpus.ts` | TS | `SHARED_SERVICE` | Corpus retrieval | ✅ ACTIVE |
| `backend/src/ai/curriculum-retrieval.ts` | TS | `SHARED_SERVICE` | Retrieval logic | ✅ ACTIVE |
| `backend/src/ai/figure-draw.ts` | TS | `SHARED_SERVICE` | Figure generation | ✅ ACTIVE |
| `backend/src/ai/image-gen.ts` | TS | `SHARED_SERVICE` | Image generation | ✅ ACTIVE |
| `backend/src/ai/truncation.ts` | TS | `SHARED_SERVICE` | Answer truncation | ✅ ACTIVE |
| `backend/src/ai/depth-regulation.ts` | TS | `SHARED_SERVICE` | Source depth control | ✅ ACTIVE |

**AI Service Count:** ~8 files

---

### E. Database

| File | Type | Classification | Purpose | Status |
|------|------|-----------------|---------|--------|
| `backend/src/db/migrations/` | SQL | `SHARED_SERVICE` | Database schema migrations | ✅ ACTIVE |
| `backend/src/db/client.ts` | TS | `SHARED_SERVICE` | Supabase client | ✅ ACTIVE |
| `backend/scripts/migrate.mjs` | MJS | `SHARED_SERVICE` | Migration runner | ✅ ACTIVE |

**Database Files Count:** ~15 migration + client files

---

### F. Storage

| File | Type | Classification | Purpose | Status |
|------|------|-----------------|---------|--------|
| `backend/src/storage/` | TS | `SHARED_SERVICE` | R2, Supabase storage ports | ✅ ACTIVE |

**Storage Files Count:** ~6 storage files

---

### G. Tests

| Directory | Files | Classification | Purpose | Status |
|-----------|-------|-----------------|---------|--------|
| `backend/tests/unit/` | ~20 | `SHARED_SERVICE` | Unit tests | ✅ ACTIVE |
| `backend/tests/integration/` | ~10 | `SHARED_SERVICE` | Integration tests | ✅ ACTIVE |
| `backend/tests/fixtures/` | ~5 | `SHARED_SERVICE` | Test fixtures | ✅ ACTIVE |

**Test Count:** ~35 test files

---

## ANDROID PROJECT (Kotlin + Jetpack Compose)

### A. Main Application

| File | Type | Classification | Purpose | Status |
|------|------|-----------------|---------|--------|
| `android-native/app/src/main/java/.../RnApp.kt` | Kotlin | `NATIVE_KOTLIN` | @HiltAndroidApp entry point | ✅ ACTIVE |
| `android-native/app/src/main/java/.../MainActivity.kt` | Kotlin | `NATIVE_KOTLIN` | Single-activity Compose host | ✅ ACTIVE |
| `android-native/app/AndroidManifest.xml` | XML | `NATIVE_KOTLIN` | App manifest, deep links | ✅ ACTIVE |
| `android-native/app/build.gradle.kts` | Gradle | `NATIVE_KOTLIN` | Build config, versionCode | 🛑 FRIEDZONE |

**Core App Files:** ~4 files

---

### B. Navigation

| File | Type | Classification | Purpose | Status |
|------|------|-----------------|---------|--------|
| `android-native/app/src/main/java/.../navigation/RnNavHost.kt` | Kotlin | `NATIVE_KOTLIN` | Jetpack Navigation typed routes | ✅ ACTIVE |
| `android-native/app/src/main/java/.../navigation/DeepLinks.kt` | Kotlin | `NATIVE_KOTLIN` | Deep link handlers | ✅ ACTIVE |

**Navigation Files:** ~2 files

---

### C. Core Infrastructure

| Directory | Files | Classification | Purpose | Status |
|-----------|-------|-----------------|---------|--------|
| `android-native/app/.../core/` | ~15 | `NATIVE_KOTLIN` | Network, auth, telemetry, theme | ✅ ACTIVE |
| `android-native/app/.../di/` | ~5 | `NATIVE_KOTLIN` | Hilt DI modules | ✅ ACTIVE |
| `android-native/app/.../data/` | ~15 | `NATIVE_KOTLIN` | API client, auth, DB, repository | ✅ ACTIVE |

**Infrastructure Files:** ~35 files

---

### D. UI Screens

| Directory | Files | Classification | Purpose | Status |
|-----------|-------|-----------------|---------|--------|
| `android-native/app/.../ui/screens/` | ~8 | `NATIVE_KOTLIN` | Home, Settings (placeholders) | 🔧 DEV |
| `android-native/app/.../ui/theme/` | ~3 | `NATIVE_KOTLIN` | Material Design tokens | 🔧 PLACEHOLDER |

**UI Files:** ~11 files

---

### E. Configuration

| File | Type | Classification | Purpose | Status |
|------|------|-----------------|---------|--------|
| `android-native/app/google-services.json` | JSON | `NATIVE_KOTLIN` | Firebase config (not in git) | ⚠️ GENERATED |
| `android-native/gradle/wrapper/gradle-wrapper.properties` | Properties | `NATIVE_KOTLIN` | Gradle version | ✅ ACTIVE |
| `android-native/settings.gradle.kts` | Gradle | `NATIVE_KOTLIN` | Gradle settings | ✅ ACTIVE |

**Config Files:** ~3 files (note: google-services.json not in git)

---

### F. Tests

| Directory | Files | Classification | Purpose | Status |
|-----------|-------|-----------------|---------|--------|
| `android-native/app/src/androidTest/` | ~5 | `NATIVE_KOTLIN` | Android instrumented tests | 🔧 DEV |

**Test Count:** ~5 test files

---

### G. Legacy TWA (DO NOT TOUCH)

| Directory | Status | Purpose |
|-----------|--------|---------|
| `android-twa/` | 🛑 UNTOUCHED | Legacy Java + WebView app (current Play Store) |

**Legacy Files:** ~100+ Java files (preserve exactly as-is)

---

## CONTENT CORPUS (Educational JSON)

### A. Curriculum Notes

| Directory | Files | Classification | Purpose | Status |
|-----------|-------|-----------------|---------|--------|
| `content/notes/concepts/class-11/` | ~3,000 | `SHARED_DATA` | Class 11 topic notes | ✅ ACTIVE |
| `content/notes/concepts/class-12/` | ~3,200 | `SHARED_DATA` | Class 12 topic notes | ✅ ACTIVE |

**Topics Covered:**
- **Physics** — ~200 topics (mechanics, thermodynamics, optics, modern physics, waves)
- **Chemistry** — ~180 topics (organic, inorganic, physical chemistry)
- **Biology** — ~150 topics (botany, zoology, ecology)
- **Mathematics** — ~200 topics (algebra, calculus, geometry, trigonometry)
- **English** — ~100 topics (grammar, literature, composition)
- **Nepali** — ~100 topics (grammar, literature, वर्ण परिचय)

---

### B. PYQ Bank

| Directory | Files | Classification | Purpose | Status |
|-----------|-------|-----------------|---------|--------|
| `content/pyqs/` | ~1,000 | `SHARED_DATA` | Previous year questions | ✅ ACTIVE |

---

### C. Formulas & References

| Directory | Files | Classification | Purpose | Status |
|-----------|-------|-----------------|---------|--------|
| `content/formulas/` | ~200 | `SHARED_DATA` | Formula sheets by subject/unit | ✅ ACTIVE |
| `content/practicals/` | ~100 | `SHARED_DATA` | Lab experiment descriptions | ✅ ACTIVE |

---

### D. Visuals

| Directory | Files | Classification | Purpose | Status |
|-----------|-------|-----------------|---------|--------|
| `content/visuals/mindmaps/` | ~300 | `SHARED_DATA` | Topic mind-maps (JSON tree) | ✅ ACTIVE |
| `content/visuals/rails/` | ~100 | `SHARED_DATA` | Home rail cards (data, not code) | ✅ ACTIVE |
| `content/visuals/diagrams/` | ~200 | `ASSET` | SVG diagrams, figures | ✅ ACTIVE |

---

### E. Resources

| Directory | Files | Classification | Purpose | Status |
|-----------|-------|-----------------|---------|--------|
| `content/resources/images/` | ~1,000 | `ASSET` | Topic images, charts | ✅ ACTIVE |
| `content/resources/pdfs/` | ~200 | `ASSET` | Reference PDFs | ✅ ACTIVE |
| `content/_assets/` | ~500 | `ASSET` | Shared graphics, icons | ✅ ACTIVE |

---

### F. Build Outputs (Auto-Generated)

| Directory | Classification | Purpose |
|-----------|-----------------|---------|
| `frontend/public/data/` | `SHARED_DATA` | Built curriculum JSON (synced from content/) |
| `graphify-out/graph.json` | `KEEP_WEB` | Knowledge graph (code only, excludes content/) |

---

## SHARED PACKAGES

| Directory | Files | Classification | Purpose | Status |
|-----------|-------|-----------------|---------|--------|
| `packages/shared/` | ~30 | `SHARED_DATA` | Zod schemas, types, constants | ✅ ACTIVE |
| `firebase/functions/src/` | ~15 | `SHARED_SERVICE` | Cloud Functions (AI approval bot) | ✅ ACTIVE |

---

## TOOLING & SCRIPTS

| Directory | Files | Classification | Purpose | Status |
|-----------|-------|-----------------|---------|--------|
| `scripts/ci/` | ~20 | `KEEP_WEB` | CI gates, checks, linting | ✅ ACTIVE |
| `scripts/build/` | ~15 | `SHARED_DATA` | Content build, classification | ✅ ACTIVE |
| `scripts/deploy/` | ~10 | `KEEP_WEB` | Deployment automation | ✅ ACTIVE |
| `scripts/audit/` | ~10 | `KEEP_WEB` | Audit and health checks | ✅ ACTIVE |
| `content-tools/` | ~40 | `SHARED_DATA` | Content enrichment, validation | ✅ ACTIVE |

---

## DOCUMENTATION

| File | Type | Classification | Purpose | Status |
|------|------|-----------------|---------|--------|
| `CORE_FILES.md` | Markdown | `KEEP_WEB` | Architecture registry | ✅ ACTIVE |
| `AGENTS.md` | Markdown | `KEEP_WEB` | Agent workflow guide | ✅ ACTIVE |
| `BRANCHES.md` | Markdown | `KEEP_WEB` | 48-branch area map | ✅ ACTIVE |
| `README.md` | Markdown | `KEEP_WEB` | Quick start | ✅ ACTIVE |
| `docs/architecture/` | Markdown | `KEEP_WEB` | Architecture docs | ✅ ACTIVE |
| `docs/guides/` | Markdown | `KEEP_WEB` | Implementation guides | ✅ ACTIVE |

---

## SUMMARY TABLE

| System | Total Files | Classification | Status |
|--------|-------------|-----------------|--------|
| **Frontend** | ~13,000 | Mostly KEEP_WEB, some SHARED_* | ✅ LIVE |
| **Backend** | ~5,900 | All SHARED_SERVICE | ✅ LIVE |
| **Android** | ~10,000 | Mix NATIVE_KOTLIN + WEBVIEW | 🔧 DEV |
| **Content** | ~9,600 | All SHARED_DATA or ASSET | ✅ ACTIVE |
| **Shared** | ~30 | SHARED_DATA | ✅ ACTIVE |
| **Scripts/Tools** | ~95 | KEEP_WEB / SHARED_DATA | ✅ ACTIVE |
| **Documentation** | ~50 | KEEP_WEB | ✅ ACTIVE |
| **TOTAL** | ~38,600+ | Multiple classifications | ✅ PRODUCTION |

---

## NEXT STEPS

**Phase 2 — Component Compatibility Mapping:**
1. For each `NATIVE_KOTLIN` file, design Kotlin equivalent or WebView wrapper
2. For each `WEBVIEW` classification, verify responsive mobile design
3. For each `SHARED_SERVICE`, confirm API surface is sufficient
4. For each `SHARED_DATA`, design sync/distribution strategy

**Phase 3 — Architecture Design:**
1. Define target repository structure
2. Design data flow between frontend/Android/backend
3. Plan incremental migration (pilot → full rollout)

