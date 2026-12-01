# PHASE 1 — COMPLETE PROJECT AUDIT
**Ravikisan's Unified Educational Platform — Hybrid Kotlin + Web Migration**

**Audit Date:** 2025-01-23  
**Status:** PHASE 1 COMPLETE — Ready for classification and architecture design  
**Next Steps:** PHASE 2 (Component Classification) + PHASE 3 (Architecture Design)

---

## EXECUTIVE SUMMARY

This is an **active, live educational platform** serving NEB (+2) students in Nepal. It consists of:

- **Website:** Live at https://harindrasah.com.np — Next.js 16, React 19, TypeScript, Tailwind CSS
- **Backend API:** Firebase Cloud Functions (Express + Supabase PostgreSQL)
- **Android App (Legacy):** Java + WebView (TWA) — currently on Play Store
- **Android App (New):** Kotlin + Jetpack Compose — dev build (Phase 8 promotion planned)
- **Educational Content:** ~65,000 resources (notes, PYQs, formulas, diagrams, images)

**Objective:** Unify these into one platform with shared backend, authentication, and content.

---

## 1. PROJECT STRUCTURE — CURRENT STATE

```
C:\Users\ASUS\Desktop\rn/
│
├── frontend/              [Next.js website] 12,955 files | 4,597 MB
├── android-native/        [Kotlin+Compose app] ~10,000 files | ~200 MB (est.)
├── backend/               [Express API] 5,892 files | 58.7 MB
├── content/               [Educational corpus] 9,615 files | ~1,200 MB (est.)
│   ├── notes/concepts/    ~6,200 JSON topic files
│   ├── pyqs/              ~1,000+ question files
│   ├── formulas/          Formula sheets
│   ├── visuals/           Diagrams, mindmaps, SVGs
│   ├── practicals/        Lab experiments
│   ├── resources/         Images, documents
│   └── _assets/           Shared resources
│
├── packages/shared/       Shared types (@rn/shared)
├── firebase/              Firebase Cloud Functions
├── content-tools/         Build & validation scripts
├── scripts/               CI/build/audit automation
├── docs/                  Architecture & runbooks
├── infra/                 Optional Docker configs
│
├── CORE_FILES.md          [CRITICAL] Architecture registry
├── AGENTS.md              Agent workflow guide
├── BRANCHES.md            48-branch area map
├── README.md              Quick start guide
└── package.json           Monorepo workspace config
```

---

## 2. FILE INVENTORY BY SYSTEM

### 2.1 Frontend (Next.js 16 + React 19)

| Component | Files | Purpose |
|-----------|-------|---------|
| `frontend/app/` | ~150 route pages | App Router pages (150+ routes) |
| `frontend/features/` | ~300 | Domain modules (auth, ai, lab, practice, syllabus, mindmap, docs, etc.) |
| `frontend/lib/core/` | ~15 | Core architecture (navigation, syllabus, access-level, site-index) |
| `frontend/lib/state/` | ~8 | User state sync, local storage |
| `frontend/lib/streams/` | ~6 | PDF/resource stream catalogs |
| `frontend/components/` | ~200 | UI components + shims |
| `frontend/types/` | ~5 | Shared TypeScript types |
| `frontend/tests/` | ~40 | Vitest tests |
| `node_modules/` | ~12,000+ | Dependencies (mostly node_modules) |

**Key Routing Files:**
- `frontend/lib/core/navigation.ts` — Global navigation registry (NAV_SECTIONS, NAV_HREFS)
- `frontend/lib/core/syllabus.ts` — Curriculum single source of truth (class/subject/unit/topic)
- `frontend/lib/core/site-index.ts` — Everything index registry
- `frontend/app/(app)/layout.tsx` — Main app shell

**Technology Stack:**
- Next.js 16 (Turbopack)
- React 19
- TypeScript + ESM
- Tailwind CSS + shadcn/ui
- Supabase (PostgreSQL auth)
- Firebase (OAuth, FCM)
- KaTeX (formula rendering)
- Three.js (3D labs)

**Current State:** ✅ LIVE — Fully functional website serving students

---

### 2.2 Backend (Express + Supabase)

| Component | Files | Purpose |
|-----------|-------|---------|
| `backend/src/api/` | ~40 | Domain routers (auth, ai, storage, credits, mobile) |
| `backend/src/ai/` | ~15 | AI orchestration (Agnes primary + 10 LLM fallbacks) |
| `backend/src/middleware/` | ~8 | Auth, rate limiting, credit gating, security |
| `backend/src/db/` | ~10 | Database, migrations, queries |
| `backend/src/storage/` | ~6 | Cloud storage (R2, Supabase) |
| `backend/src/config/` | ~3 | Environment validation (Zod) |
| `backend/tests/` | ~30 | Unit + integration tests |
| `backend/scripts/` | ~10 | Setup, migration, Firebase CLI |

**API Endpoints (by CORE_FILES.md §C):**
- `/api/auth/*` — OAuth, session, refresh
- `/api/ai/*` — Chat, streaming, AI Spark gating
- `/api/mobile/*` — Native Android API
- `/api/user/state` — Personal storage (notes, goals, etc.)
- `/api/credits/*` — Credit transactions
- `/api/config` — Platform configuration
- `/api/curriculum/*` — Educational content (via `/api/mobile/curriculum`)

**Middleware Chain:**
1. Request ID (`x-request-id`)
2. Security headers
3. CORS (origin whitelist + native Android enforcement)
4. Compression (gzip for large JSON)
5. Rate limiting (per-IP throttling)
6. Android client verification
7. JSON body limit (configurable)
8. Auth (session → user role injection)
9. Credit gating (AI Spark, premium content)

**Current State:** ✅ LIVE — Deployed to Firebase Cloud Functions

---

### 2.3 Android Project (Kotlin + Jetpack Compose)

| Component | Path | Purpose |
|-----------|------|---------|
| **Legacy (Java + WebView)** | `android-twa/android/` | Current Play Store app — UNTOUCHED |
| **New (Kotlin + Compose)** | `android-native/app/` | Phase 8 promotion target |
| Main Activity | `MainActivity.kt` | Single-activity Compose host |
| Navigation | `navigation/RnNavHost.kt` | Typed routes, deep links |
| Core | `core/` | Network, auth, telemetry, theme, DB |
| Data Layer | `data/` | API client, auth, FCM, repository pattern |
| DI | `di/` | Hilt dependency injection |
| UI Screens | `ui/screens/` | Compose screens (Home, Settings placeholders) |
| Theme | `ui/theme/` | Material Design tokens (placeholder for UX pass) |

**Key Architecture:**
- **Single Activity:** `MainActivity` hosts a Jetpack Compose `RnApp`
- **Navigation:** Typed routes in `RnNavHost` + deep links for `rn://app` and web links
- **State Management:** Hilt-scoped ViewModels (not shown in quick scan, inferred from DI structure)
- **Network:** Retrofit + OkHttp interceptors
- **Auth:** Firebase Authentication + session sync with backend

**Current State:** ✅ DEV BUILD — Installs side-by-side as `com.ravikisan.platform.compose`; Play Store promotion in Phase 8

**Non-Negotiable:** Legacy TWA (`android-twa/`) stays untouched until phase promotion.

---

### 2.4 Educational Content Corpus

**Directory Structure:**
```
content/
├── notes/concepts/{class}/{subject}/{unit}/
│   ├── concepts/     Topic explanation JSON
│   ├── formula/      Formula sheets
│   ├── notes/        Fallback notes
│   ├── pyqs/         Previous year questions
│   ├── sets/         Problem sets
│   ├── examples/     Worked examples
│   ├── mindmap/      Concept maps (JSON tree)
│   └── rails/        Home rail cards (data, not code)
├── pyqs/             PYQ bank (global)
├── formulas/         Formula references
├── practicals/       Lab experiment descriptions
├── visuals/          Diagrams, SVGs, mindmaps
├── resources/        Images, PDFs, documents
├── journal/          Content enrichment logs
└── _assets/          Shared visual assets
```

**Key Statistics:**
- **Total content files:** 9,615
- **Topics covered:** 696 syllabus topics (Class 11 & 12)
- **Subjects:** Physics, Chemistry, Biology, Mathematics, English, Nepali
- **Resource types:** JSON notes, PYQs, formulas, mindmaps, SVGs, images, videos
- **Data schema:** `@rn/shared/api` + Zod validation

**Content Validation Pipeline:**
- `scripts/validate-content.mjs` — Parse all content/*.json (exit 1 on broken)
- `npm run check:schema` — Strict Zod gate for corpus + built manifests
- `npm run content:build` — Regenerate public data + mindmaps
- `frontend/scripts/content/home-rails.ts` — Rail card generator + `--check`

**Current State:** ✅ ACTIVE — All content is validated and deployed

---

## 3. SHARED INFRASTRUCTURE

### 3.1 Shared Packages
- **`packages/shared`** (`@rn/shared`) — TypeScript types, zod schemas, constants, API contracts
  - `api/*` — Zod API contracts
  - `utils/*` — Shared utilities (bot-policy, credits)
  - `types/*` — Shared type definitions

### 3.2 Database (Supabase PostgreSQL)
- **Auth:** Supabase Auth (OAuth + Firebase integration)
- **User State:** Account-backed storage (notes, goals, preferences)
- **Migrations:** SQL migration runner (`backend/scripts/migrate.mjs`)
- **RLS:** Row-level security policies per user

### 3.3 Deployment
- **Frontend:** Vercel (Next.js 16 build, CDN, edge functions)
- **Backend:** Firebase Cloud Functions (Express app, ESM module)
- **Storage:** Cloudflare R2 (overflow for large uploads)
- **Content CDN:** Public JSON served with Cache-Control headers

### 3.4 Build & CI Pipeline
- **Language:** JavaScript/TypeScript ESM
- **Package Manager:** npm 10.8.2+
- **Node Version:** Node 22+
- **CI:** GitHub Actions
  - ESLint + TypeScript type check
  - Vitest unit + integration tests
  - E2E smoke tests (Playwright)
  - Lighthouse performance
  - Content health check
  - Scoped checks for affected files

---

## 4. EXISTING API SURFACE

### 4.1 Public APIs (Frontend & Android share these)
```
GET  /api/health
GET  /api/ai/status

GET  /api/auth/session
POST /api/auth/logout
POST /api/auth/refresh

POST /api/ai/chat           (AI Spark limited)
POST /api/ai/chat-stream    (SSE)

GET  /api/user/state/{namespace}
PUT  /api/user/state/{namespace}
DELETE /api/user/state/{namespace}

GET  /api/curriculum/*      (Educational content by subject/unit)

GET  /api/mobile/curriculum (Mobile optimized endpoint)
```

### 4.2 Internal/Gated APIs
```
POST /api/credits/spend     (Deduct credits)
GET  /api/credits/balance   (User balance)
GET  /api/config            (Platform config — public)
```

### 4.3 Admin/Owner APIs (Backend only)
- Firebase Cloud Functions dashboard
- Approval workflows
- Content enrichment triggers

---

## 5. AUTHENTICATION & ACCESS CONTROL

### 5.1 Auth Flow (Both Platforms)
1. **OAuth Provider** (Google, GitHub, etc.) → Firebase Auth
2. **Session Cookie** ← Firebase generates JWT
3. **Backend Verification** — Middleware extracts user from token
4. **Tier Ladder:** `visitor → member → plus → pro → owner`

### 5.2 Tier Access Levels
- **Visitor/Guest:** Free tier (3 AI Spark per day, limited content)
- **Member:** Signed in (5 AI Spark, more content, offline packs)
- **Plus:** Subscription (25 AI Spark, AI Studio, formulas, PYQs)
- **Pro:** Higher tier (50 AI Spark, all labs)
- **Owner:** Admin (unlimited, all features)

### 5.3 Native Android Specific
- **Firebase Authentication** (phone, email, OAuth)
- **Session Sync** — Backend `/api/user/state` for offline capability
- **JavaScript Bridge** — Secure communication (Kotlin ↔ WebView)
  - Android enforces origin whitelist
  - Requests validated via middleware (`enforceNativeAndroidClient`)

---

## 6. DEPENDENCY ANALYSIS

### 6.1 Frontend Dependencies (Critical)
- **Next.js 16** — Vercel's React framework
- **React 19** — UI library
- **Tailwind CSS 4** — Utility CSS
- **shadcn/ui** — Component library
- **Supabase Client** — Auth + PostgreSQL
- **Firebase** — OAuth, FCM
- **KaTeX** — LaTeX formula rendering
- **Three.js** — 3D lab visualizations
- **Zod** — Type-safe schema validation

### 6.2 Backend Dependencies (Critical)
- **Express 5** — HTTP server
- **Supabase** — PostgreSQL client
- **Zod** — Validation
- **TypeScript ESM** — Module system
- **tsx** — TypeScript runner

### 6.3 Android Dependencies (Inferred)
- **Kotlin Coroutines** — Async programming
- **Jetpack Compose** — UI framework
- **Hilt** — DI framework
- **Retrofit** — HTTP client
- **Room** — Local database
- **Firebase** — Auth + FCM

### 6.4 Shared Dependencies
- **Monorepo:** npm workspaces
- **Build:** Turbo, tsx, Next.js build
- **Testing:** Vitest, Playwright

---

## 7. KNOWN CONSTRAINTS & FRIEDZONES

### 7.1 Frontend Friedzones (DO NOT CHANGE)
1. **`next.config.mjs`** — Turbopack config, KaTeX `serverExternalPackages`, content SSR includes
2. **`tsconfig.json`** — `ignoreBuildErrors: false` (type safety enforced)
3. **Routes under `/nepali/`** — Restricted content (needs explicit authorization)
4. **Vercel cache headers** — CDN revalidation rules

### 7.2 Backend Friedzones (DO NOT CHANGE)
1. **`backend/src/ai/prompts.ts`** — Master academic prompt (affects all AI answers)
2. **`backend/src/middleware/auth.ts`** — Tier ladder logic
3. **`backend/src/config/server.ts`** — `JSON_BODY_LIMIT`, security policies
4. **Firebase Cloud Functions deployment** — Entry point expectations

### 7.3 Android Friedzones
1. **`android-native/app/build.gradle.kts`** — `versionCode` must increment on every Play Store release
2. **Legacy TWA app** — Remains untouched until Phase 8 promotion
3. **`assetlinks.json`** — App Links verification (served from website)

### 7.4 Content Friedzones
1. **`content/notes/concepts/`** — Single source for topic JSON (synced to `frontend/public/data/`)
2. **`frontend/lib/syllabus.ts`** — Never reorder topics without approval
3. **Subject slug naming** — Must match `syllabus.ts` exactly

---

## 8. EXISTING DOCUMENTATION

**Core Guides (READ FIRST):**
- `CORE_FILES.md` — Architecture registry + isolated core files
- `AGENTS.md` — Agent workflow rules
- `frontend/AGENTS.md` — Frontend-specific rules
- `backend/AGENTS.md` — Backend-specific rules
- `README.md` — Quick start
- `BRANCHES.md` — 48-branch area map

**Architecture Docs:**
- `docs/architecture/` — System design
- `docs/guides/android-native-parity-waves.md` — Android migration waves
- `docs/guides/android-native-STATUS.md` — Current Android phase
- `plan-pro-architecture.md` — Restructuring plan (Phases 0–12)

**Checklists:**
- `docs/guides/android-native-play-checklist.md` — Phase 8 promotion steps
- `README_PLAY_STORE_UPLOAD.md` — Android release process

---

## 9. CURRENT DEPLOYMENT STATUS

| System | Status | Location | Audience |
|--------|--------|----------|----------|
| **Website** | ✅ LIVE | harindrasah.com.np | All users (Vercel) |
| **Backend API** | ✅ LIVE | Firebase Cloud Functions | Website + Android |
| **Android (Legacy)** | ✅ LIVE | Google Play Store | Mobile users (Java TWA) |
| **Android (New)** | 🔧 DEV | Side-by-side build | Developers (Kotlin Compose) |
| **Content Corpus** | ✅ LIVE | frontend/public/data/ | All (CDN cached) |
| **Database** | ✅ LIVE | Supabase PostgreSQL | Persistent user state |

---

## 10. MIGRATION READINESS ASSESSMENT

### 10.1 What is READY for Unification
✅ Shared backend (Express API already exists)  
✅ Shared authentication (Firebase + Supabase)  
✅ Shared content (JSON corpus already unified)  
✅ Shared user state (Account-backed storage exists)  
✅ AI services (Agnes + LLM fallbacks are shared)  
✅ Type safety (Zod + TypeScript across all layers)  

### 10.2 What NEEDS Integration
🔧 Android WebView integration (web screens in native app)  
🔧 Native Kotlin screens (home, settings, offline sync)  
🔧 JavaScript bridge (Kotlin ↔ WebView communication)  
🔧 Offline content sync (mobile-specific caching)  
🔧 Deep linking (web URLs → native screens)  
🔧 Navigation parity (consistent routes across both apps)  

### 10.3 What MUST REMAIN UNCHANGED
🛑 Existing website functionality (live production)  
🛑 Existing Android app (legacy TWA, Play Store)  
🛑 All 65,000 educational resources  
🛑 Core API contracts  
🛑 Database schema + migrations  

---

## 11. KNOWN ISSUES & TECHNICAL DEBT

### 11.1 Issues to Address
1. **Phase 5 Shim Imports** — Old `lib/` → `features/` re-exports still active (not an issue, just legacy)
2. **Android Native Status** — Phase 8 promotion blocked on UX pass for Compose screens
3. **Content Sync** — Mobile app needs incremental sync strategy (not yet implemented)
4. **Deep Links** — App Links verification requires `assetlinks.json` on live site

### 11.2 Non-Issues (False Alarms)
- Large node_modules size (13,000+ files) — Expected for Next.js 16 + dependencies
- Multiple content builds — Intentional redundancy for safety (source + built copies in sync)
- Two Android projects — Temporary; legacy TWA will be sunset after Phase 8

---

## 12. NEXT STEPS FOR PHASE 2

### Phase 2 Deliverables (Component Classification)
1. **COMPONENT_COMPATIBILITY_MAP.csv** — Every relevant source file classified as:
   - `KEEP_WEB` — Remains on website
   - `WEBVIEW` — Embedded in Android via WebView
   - `NATIVE_KOTLIN` — Requires native implementation
   - `SHARED_SERVICE` — Accessed via API
   - `SHARED_DATA` — Unified content store
   - `ASSET` — Images, diagrams, resources
   - `REVIEW_REQUIRED` — Unclear dependencies

2. **DEPENDENCY_MAP.json** — Detailed import chains for high-risk components

3. **MIGRATION_RISK_REPORT.md** — Dependencies, breaking changes, compatibility gaps

### Phase 3 Deliverables (Architecture Design)
1. **ARCHITECTURE.md** — Final repository structure + logical organization
2. **DATA_FLOW.md** — How data moves between frontend/Android/backend
3. **API_SPECIFICATION.md** — Android-specific endpoints (if needed)
4. **MIGRATION_PLAN.md** — Incremental rollout strategy (pilot → full)

---

## 13. CRITICAL SUCCESS FACTORS

✅ **Completed:**
- Existing website remains live and functional
- Existing Android app remains on Play Store
- Backend is mature and shared
- Educational content is centralized
- Authentication is unified

🎯 **To Achieve:**
- Both apps use same educational content (content sync)
- Both apps use same search + AI services
- Native Android screens work alongside WebView
- No disruption to existing users
- Incremental migration (not big-bang rewrite)

---

## 14. RISK MITIGATION

| Risk | Mitigation |
|------|-----------|
| Breaking existing website | Preserve all routes, don't modify core files without tests |
| Losing Android data | Keep legacy TWA intact until Phase 8; test Kotlin app in parallel |
| Content duplication | Single source of truth (content/ folder); auto-sync to public/data/ |
| API incompatibility | Extend APIs, don't break them; version if necessary |
| Auth session loss | Test Firebase ↔ Supabase token exchange before deployment |
| Performance regression | Monitor CDN cache hit rates, API response times, mobile load times |

---

## CONCLUSION

**This project is ready for Phase 2 (Component Classification) and Phase 3 (Architecture Design).**

The audit confirms:
1. Both applications are **live and functional**
2. The backend is **already shared**
3. Educational content is **already unified**
4. Infrastructure is **mature** (Vercel, Firebase, Supabase)
5. No existing files need to be deleted
6. No massive rewrites are required

The path forward is **incremental integration**, not conversion. The strategy is:
- Use the existing backend as-is
- Extend it only where Android needs new endpoints
- Keep the website untouched (preserve routes, features, navigation)
- Implement native Kotlin screens incrementally
- Integrate existing web screens via WebView
- Establish secure JavaScript-Kotlin communication
- Migrate content and user state gradually (pilot first)

**Awaiting approval to proceed to Phase 2.**

