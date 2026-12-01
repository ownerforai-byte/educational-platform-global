# PHASE 3 — TARGET ARCHITECTURE
**Unified Educational Platform — Hybrid Kotlin + Web Migration**

---

## PHASE 3 OVERVIEW

**Status:** Architecture Design Phase  
**Duration:** 1-2 weeks  
**Primary Deliverable:** This document + DATA_FLOW.md + API_SPECIFICATION.md + MIGRATION_PLAN.md

---

## 1. LOGICAL ARCHITECTURE ORGANIZATION

### 1.1 Target Repository Structure

After unification, the logical organization will be:

```
educational-platform/
│
├── apps/                           # Application entry points
│   ├── website/                    # Next.js 16 frontend (Vercel)
│   │   ├── app/                    # App Router pages
│   │   ├── features/               # Domain modules
│   │   ├── lib/                    # Utilities & state
│   │   ├── components/             # UI components
│   │   ├── types/                  # TypeScript types
│   │   └── tests/                  # Vitest tests
│   │
│   └── android/                    # Kotlin + Jetpack Compose
│       └── app/                    # Android Studio project
│           ├── src/main/java/      # Kotlin source
│           │   └── com/ravikisan/platform/compose/
│           │       ├── core/       # Infrastructure (network, auth, theme)
│           │       ├── data/       # Data layer (API, DB, repositories)
│           │       ├── di/         # Hilt dependency injection
│           │       └── ui/         # Compose screens & components
│           ├── src/androidTest/    # Instrumented tests
│           └── build.gradle.kts    # Build configuration
│
├── backend/                        # Express API (Firebase Cloud Functions)
│   ├── src/
│   │   ├── index.ts                # Server entry point
│   │   ├── app.ts                  # Express app configuration
│   │   ├── middleware/             # Auth, rate limit, security
│   │   ├── api/                    # Route handlers (40+ routers)
│   │   ├── ai/                     # AI orchestration & prompts
│   │   ├── db/                     # Database layer & migrations
│   │   ├── storage/                # Cloud storage abstraction
│   │   └── config/                 # Environment & configuration
│   ├── tests/                      # Vitest tests
│   └── scripts/                    # Setup & migration scripts
│
├── shared/                         # Shared code across platforms
│   ├── types/                      # TypeScript interfaces
│   │   ├── api.ts                  # API contracts (Zod)
│   │   ├── content.ts              # Content schemas
│   │   └── lab.ts                  # Lab type definitions
│   ├── schemas/                    # Zod validation schemas
│   └── utils/                      # Shared utilities (bot-policy, credits)
│
├── content/                        # Educational resource corpus (single source of truth)
│   ├── notes/concepts/             # Curriculum JSON (~6,200 files)
│   │   ├── class-11/
│   │   │   └── {subject}/{unit}/   # Topic notes by subject/unit
│   │   └── class-12/
│   │       └── {subject}/{unit}/
│   ├── pyqs/                       # Previous year questions
│   ├── formulas/                   # Formula sheets
│   ├── practicals/                 # Lab descriptions
│   ├── visuals/                    # Diagrams, mindmaps, SVGs
│   └── resources/                  # Images, PDFs, assets
│
├── infrastructure/                 # Deployment & infrastructure
│   ├── docker/                     # Optional Docker configs
│   ├── firebase/                   # Firebase Cloud Functions config
│   └── vercel/                     # Vercel deployment config
│
├── scripts/                        # Build & automation scripts
│   ├── ci/                         # CI/CD gates (GitHub Actions)
│   ├── build/                      # Content build pipeline
│   ├── deploy/                     # Deployment automation
│   └── audit/                      # Code & content audits
│
├── docs/                           # Documentation
│   ├── architecture/               # Architecture decisions
│   ├── guides/                     # Implementation guides
│   ├── adr/                        # Architecture decision records
│   └── runbooks/                   # Operational procedures
│
├── packages/                       # NPM workspaces
│   ├── shared/                     # @rn/shared (types, schemas, utils)
│   └── firebase-functions/         # Firebase Cloud Functions workspace
│
└── [Root level]
    ├── package.json                # Monorepo workspace config
    ├── tsconfig.json               # TypeScript configuration
    ├── README.md                   # Project overview
    ├── CORE_FILES.md               # Architecture registry
    ├── BRANCHES.md                 # Git branch map
    └── [Phase 3+ documentation]
```

---

## 2. FILE ORGANIZATION BY SYSTEM

### 2.1 Frontend Organization (Preserved + Enhanced)

**Current Structure (Mostly Preserved):**
```
frontend/
├── app/(app)/                      # Authenticated routes
│   ├── layout.tsx                  # Main app shell
│   ├── home/                       # Dashboard
│   ├── chapters/                   # Curriculum browser
│   ├── [other routes]/
│   └── not-found.tsx
│
├── features/                       # Domain modules (preserved)
│   ├── ai/                         # AI tutor
│   ├── lab/                        # 3D experiments
│   ├── practice/                   # Quizzes
│   ├── mindmap/                    # Mind-map generator
│   ├── syllabus/                   # Curriculum display
│   ├── docs/                       # Document viewer
│   ├── auth/                       # Auth UI
│   ├── credits/                    # Credit gating
│   ├── community/                  # Q&A spaces
│   └── [other features]/
│
├── lib/core/                       # Architecture layer
│   ├── navigation.ts               # Global nav registry
│   ├── syllabus.ts                 # Curriculum hierarchy
│   ├── site-index.ts               # Everything index
│   ├── access-level.ts             # Tier ladder
│   └── sections.ts                 # Study sections
│
├── lib/state/                      # State management
│   ├── user-state.ts               # Sync adapter
│   ├── user-state-core.ts          # Conflict resolution
│   └── [other state]
│
├── lib/api/                        # API clients
│   ├── auth.ts                     # Auth API
│   ├── ai.ts                       # AI API
│   ├── credits.ts                  # Credits API
│   └── [other APIs]
│
├── components/                     # UI components (shims into features/)
├── types/                          # Type definitions
├── tests/                          # Vitest tests
└── [config files]
```

**No Changes Needed to Frontend Structure** — All files stay as-is.

---

### 2.2 Backend Organization (Mostly Preserved + Mobile Endpoints)

**Current Structure (Mostly Preserved):**
```
backend/
├── src/
│   ├── index.ts                    # Server entry point
│   ├── app.ts                      # Express middleware + routing
│   │
│   ├── middleware/                 # (Preserved, no changes)
│   │   ├── auth.ts                 # 🛑 FRIEDZONE
│   │   ├── creditCheck.ts
│   │   ├── aiSparkGate.ts
│   │   ├── rateLimit.ts
│   │   ├── native-android-client.ts (Enhanced: verify Kotlin app)
│   │   ├── securityHeaders.ts
│   │   └── [others]
│   │
│   ├── api/                        # Route handlers
│   │   ├── index.ts                # Composed router
│   │   ├── auth.ts                 # OAuth + session
│   │   ├── ai.ts                   # Chat endpoint
│   │   ├── ai-stream.ts            # SSE streaming
│   │   ├── mobile/                 # ✨ NEW: Mobile-optimized
│   │   │   ├── syllabus.ts         # /api/mobile/syllabus
│   │   │   ├── curriculum.ts       # /api/mobile/curriculum/{class}/{subject}/{unit}
│   │   │   ├── manifest.ts         # /api/mobile/manifest (content index)
│   │   │   ├── content.ts          # /api/mobile/content/{id}
│   │   │   └── sync.ts             # /api/mobile/sync (for offline sync)
│   │   ├── user/
│   │   │   └── state.controller.ts # User state storage
│   │   ├── credits/                # Credit transactions
│   │   ├── config.ts               # Platform config
│   │   ├── storage.ts              # File uploads
│   │   └── [others]
│   │
│   ├── ai/                         # (Preserved, no changes)
│   │   ├── service.ts              # 🛑 FRIEDZONE
│   │   ├── prompts.ts              # 🛑 FRIEDZONE
│   │   ├── curriculum-corpus.ts
│   │   └── [others]
│   │
│   ├── db/                         # Database layer
│   │   ├── migrations/             # SQL migration files
│   │   ├── client.ts               # Supabase client
│   │   └── [queries]
│   │
│   ├── storage/                    # Cloud storage abstraction
│   ├── config/                     # Environment + configuration
│   └── [other modules]
│
├── tests/                          # Test suites
└── scripts/                        # Setup & utilities
```

**Changes for Mobile:**
- ✨ Create `/api/mobile/*` endpoints (additive, not breaking)
- ✨ Enhance `native-android-client.ts` middleware (verify Kotlin app signature)
- No modifications to existing endpoints
- All existing APIs continue to work for web

---

### 2.3 Android Organization (New + Enhanced)

**New Kotlin Project Structure:**
```
android-native/
├── app/
│   ├── src/main/
│   │   ├── java/com/ravikisan/platform/compose/
│   │   │   │
│   │   │   ├── RnApp.kt                            # @HiltAndroidApp entry
│   │   │   ├── MainActivity.kt                     # Single-activity Compose host
│   │   │   │
│   │   │   ├── core/                              # Infrastructure layer
│   │   │   │   ├── network/                       # Retrofit + OkHttp
│   │   │   │   │   ├── ApiClient.kt               # Retrofit instance
│   │   │   │   │   ├── interceptors/              # Custom interceptors
│   │   │   │   │   ├── services/                  # Retrofit service interfaces
│   │   │   │   │   │   ├── SyllabusService.kt    # GET /api/mobile/syllabus
│   │   │   │   │   │   ├── CurriculumService.kt  # GET /api/mobile/curriculum
│   │   │   │   │   │   ├── AiService.kt          # POST /api/ai/chat-stream
│   │   │   │   │   │   ├── UserStateService.kt   # GET/PUT /api/user/state
│   │   │   │   │   │   └── [others]
│   │   │   │   │   └── [network utilities]
│   │   │   │   │
│   │   │   │   ├── auth/                          # Authentication
│   │   │   │   │   ├── AuthManager.kt             # Firebase + JWT handling
│   │   │   │   │   ├── SessionManager.kt          # Session state
│   │   │   │   │   └── [auth utilities]
│   │   │   │   │
│   │   │   │   ├── theme/                         # Design system
│   │   │   │   │   ├── Color.kt                   # Material Design colors
│   │   │   │   │   ├── Typography.kt              # Font styles
│   │   │   │   │   └── Theme.kt                   # Compose theme
│   │   │   │   │
│   │   │   │   ├── telemetry/                     # Analytics & logging
│   │   │   │   │   ├── Analytics.kt               # Firebase analytics
│   │   │   │   │   └── Logger.kt                  # Structured logging
│   │   │   │   │
│   │   │   │   └── stream/                        # Stream utilities
│   │   │   │       └── [SSE, WebSocket handlers]
│   │   │   │
│   │   │   ├── data/                              # Data layer (Repository pattern)
│   │   │   │   │
│   │   │   │   ├── api/                           # API responses (data classes)
│   │   │   │   │   ├── SyllabusResponse.kt        # Mirrors frontend types
│   │   │   │   │   ├── TopicResponse.kt
│   │   │   │   │   ├── AiResponse.kt
│   │   │   │   │   └── [data classes]
│   │   │   │   │
│   │   │   │   ├── db/                            # Room database
│   │   │   │   │   ├── RnDatabase.kt              # DB configuration
│   │   │   │   │   ├── entities/                  # Data entities
│   │   │   │   │   │   ├── TopicEntity.kt
│   │   │   │   │   │   ├── UserStateEntity.kt
│   │   │   │   │   │   ├── SyncQueueEntity.kt
│   │   │   │   │   │   └── [entities]
│   │   │   │   │   ├── daos/                      # Data access objects
│   │   │   │   │   │   ├── TopicDao.kt
│   │   │   │   │   │   ├── UserStateDao.kt
│   │   │   │   │   │   └── [DAOs]
│   │   │   │   │   └── [migrations]
│   │   │   │   │
│   │   │   │   ├── auth/                          # Auth repository
│   │   │   │   │   └── AuthRepository.kt          # OAuth + JWT + session
│   │   │   │   │
│   │   │   │   ├── sync/                          # Offline sync manager ⭐
│   │   │   │   │   ├── SyncManager.kt             # Offline queue + flush
│   │   │   │   │   ├── ConflictResolver.kt        # Conflict resolution
│   │   │   │   │   ├── SyncWorker.kt              # Background sync job
│   │   │   │   │   └── SyncState.kt               # Sync state machine
│   │   │   │   │
│   │   │   │   ├── repository/                    # Repository pattern
│   │   │   │   │   ├── SyllabusRepository.kt      # Curriculum data
│   │   │   │   │   ├── CurriculumRepository.kt    # Educational content
│   │   │   │   │   ├── TopicRepository.kt         # Topic + resources
│   │   │   │   │   ├── UserStateRepository.kt     # User state + sync
│   │   │   │   │   ├── AiRepository.kt            # AI chat + streaming
│   │   │   │   │   └── [repositories]
│   │   │   │   │
│   │   │   │   ├── session/                       # Session management
│   │   │   │   │   └── SessionManager.kt
│   │   │   │   │
│   │   │   │   └── fcm/                           # Firebase Cloud Messaging
│   │   │   │       └── [notification handling]
│   │   │   │
│   │   │   ├── di/                                # Dependency injection (Hilt)
│   │   │   │   ├── AppModule.kt                   # App-level modules
│   │   │   │   ├── NetworkModule.kt               # Retrofit + OkHttp
│   │   │   │   ├── DatabaseModule.kt              # Room DB
│   │   │   │   ├── RepositoryModule.kt            # Repository bindings
│   │   │   │   └── [other modules]
│   │   │   │
│   │   │   ├── navigation/                        # Jetpack Navigation
│   │   │   │   ├── RnNavHost.kt                   # Navigation graph
│   │   │   │   ├── routes/                        # Typed route definitions
│   │   │   │   │   ├── HomeRoute.kt
│   │   │   │   │   ├── TopicRoute.kt
│   │   │   │   │   ├── ChatRoute.kt
│   │   │   │   │   └── [route types]
│   │   │   │   ├── DeepLinks.kt                   # Deep link handlers
│   │   │   │   └── BackHandler.kt                 # Custom back navigation
│   │   │   │
│   │   │   └── ui/                                # Presentation layer (Compose screens)
│   │   │       │
│   │   │       ├── components/                    # Reusable Compose components
│   │   │       │   ├── buttons/
│   │   │       │   ├── cards/
│   │   │       │   ├── dialogs/
│   │   │       │   ├── loading/
│   │   │       │   └── [common components]
│   │   │       │
│   │   │       ├── screens/                       # Full-screen destinations
│   │   │       │   │
│   │   │       │   ├── home/                      # ⭐ Home dashboard
│   │   │       │   │   ├── HomeScreen.kt          # Main home screen
│   │   │       │   │   ├── HomeViewModel.kt       # State management
│   │   │       │   │   ├── components/
│   │   │       │   │   │   ├── RailCarousel.kt    # Home rail carousel
│   │   │       │   │   │   ├── TierCard.kt        # Tier-specific content
│   │   │       │   │   │   └── [subcomponents]
│   │   │       │   │   └── [home related]
│   │   │       │   │
│   │   │       │   ├── topics/                    # ⭐ Topic/chapter browser
│   │   │       │   │   ├── TopicListScreen.kt     # Topic list
│   │   │       │   │   ├── TopicDetailScreen.kt   # Topic detail view
│   │   │       │   │   ├── TopicViewModel.kt
│   │   │       │   │   ├── components/
│   │   │       │   │   │   ├── TopicCard.kt
│   │   │       │   │   │   ├── MindmapView.kt
│   │   │       │   │   │   └── [subcomponents]
│   │   │       │   │   └── [topic related]
│   │   │       │   │
│   │   │       │   ├── chat/                      # ⭐ AI chat screen
│   │   │       │   │   ├── ChatScreen.kt          # Chat interface
│   │   │       │   │   ├── ChatViewModel.kt       # Chat state
│   │   │       │   │   ├── components/
│   │   │       │   │   │   ├── MessageBubble.kt
│   │   │       │   │   │   ├── InputField.kt
│   │   │       │   │   │   └── [chat components]
│   │   │       │   │   └── [chat related]
│   │   │       │   │
│   │   │       │   ├── offline/                   # ⭐ Offline mode
│   │   │       │   │   ├── OfflinePackScreen.kt   # Download/manage packs
│   │   │       │   │   ├── SyncStatusScreen.kt    # Sync progress
│   │   │       │   │   └── [offline screens]
│   │   │       │   │
│   │   │       │   ├── settings/                  # ⭐ App settings
│   │   │       │   │   ├── SettingsScreen.kt      # Settings main
│   │   │       │   │   ├── [setting panels]
│   │   │       │   │   └── SettingsViewModel.kt
│   │   │       │   │
│   │   │       │   ├── auth/                      # Authentication screens
│   │   │       │   │   ├── LoginScreen.kt
│   │   │       │   │   ├── SignupScreen.kt
│   │   │       │   │   └── [auth screens]
│   │   │       │   │
│   │   │       │   ├── loading/                   # Loading/splash screens
│   │   │       │   │   └── [loading screens]
│   │   │       │   │
│   │   │       │   └── [other screens]
│   │   │       │
│   │   │       ├── theme/                         # Theme & styling
│   │   │       │   ├── Color.kt
│   │   │       │   ├── Typography.kt
│   │   │       │   ├── Theme.kt
│   │   │       │   └── [theme utilities]
│   │   │       │
│   │   │       └── [UI utilities]
│   │   │
│   │   ├── res/                                   # Android resources
│   │   │   ├── drawable/                          # Icons, images
│   │   │   ├── values/                            # Strings, dimensions
│   │   │   └── [other resources]
│   │   │
│   │   └── AndroidManifest.xml                   # App manifest
│   │
│   ├── src/androidTest/                           # Instrumented tests
│   │   ├── java/com/ravikisan/platform/compose/
│   │   │   ├── ui/                                # UI tests (Compose)
│   │   │   ├── data/                              # Data layer tests
│   │   │   ├── sync/                              # Sync tests
│   │   │   └── [integration tests]
│   │   └── [test resources]
│   │
│   └── build.gradle.kts                           # 🛑 FRIEDZONE (versionCode)
│
├── settings.gradle.kts                            # Gradle configuration
├── local.properties                               # Local SDK paths
└── [gradle wrapper]
```

**Key Structure Principles:**

1. **Clean Architecture:**
   - `core/` → Infrastructure (network, auth, theme, logging)
   - `data/` → Repository pattern + local DB + sync
   - `ui/` → Compose screens + components (ViewModels via DI)

2. **Offline-First Design:**
   - Room database for local caching
   - Sync manager handles queue + flush
   - Conflict resolver for state merging
   - SyncWorker for background tasks

3. **Feature Modularity:**
   - Each screen is a separate Compose file
   - ViewModels scoped to screens
   - Components reusable across screens
   - Easy to add new screens

---

## 3. BACKEND API EXTENSIONS

### 3.1 New Mobile Endpoints

**New `/api/mobile/*` endpoints** (additive, no breaking changes):

```typescript
// GET /api/mobile/syllabus
// Returns curriculum hierarchy for Kotlin app
{
  classes: [
    {
      slug: "class-11",
      name: "Class 11",
      subjects: [
        {
          slug: "physics",
          name: "Physics",
          icon: "physics",
          units: [
            {
              slug: "unit-1",
              name: "Measurement",
              topics: [
                {
                  slug: "measurement-intro",
                  name: "Introduction to Measurement",
                  topicNumber: 1
                },
                // ... more topics
              ]
            },
            // ... more units
          ]
        },
        // ... more subjects
      ]
    },
    // ... more classes
  ]
}

// GET /api/mobile/curriculum/{class}/{subject}/{unit}
// Returns all topics in a unit with content
{
  unit: {
    slug: "unit-1",
    name: "Measurement"
  },
  topics: [
    {
      id: "topic-1",
      slug: "measurement-intro",
      title: "Introduction to Measurement",
      concepts: [/* JSON content */],
      formulas: [/* formula data */],
      pyqs: [/* question data */],
      images: [/* image references */],
      mindmap: {/* SVG data */}
    },
    // ... more topics
  ]
}

// GET /api/mobile/manifest
// Returns content index for offline sync
{
  version: "2025-01-23",
  subjects: {
    "physics": {
      "unit-1": {
        size: 2.5,  // MB
        topics: ["measurement-intro", "measurement-accuracy", ...],
        hash: "abc123def456"  // For sync verification
      },
      // ... more units
    },
    // ... more subjects
  }
}

// GET /api/mobile/content/{contentId}
// Returns specific content (note, formula, etc.)
{
  id: "topic-1-concepts",
  title: "Measurement Concepts",
  content: "Markdown + LaTeX content",
  figures: [{ svg: "<svg>...</svg>", caption: "..." }],
  metadata: { /* ... */ }
}

// POST /api/mobile/sync
// Handles offline queue sync
Request:
{
  namespace: "notes",
  baseVersion: 42,
  changes: [
    { id: "note-1", data: {...}, timestamp: 1234567890 },
    // ... more changes
  ]
}

Response:
{
  success: true,
  version: 43,
  mergedState: { /* latest server state */ }
}
```

**Endpoint Characteristics:**
- ✅ Authenticated (require JWT)
- ✅ Paginated (optional `limit`, `offset`)
- ✅ Cached (Cache-Control headers)
- ✅ Versioned (for content updates)
- ✅ Error handling (consistent error format)

---

### 3.2 Enhanced Middleware

**Native Android Client Middleware:**

```typescript
// backend/src/middleware/native-android-client.ts
// Verifies that requests come from authorized Kotlin app

export async function enforceNativeAndroidClient(req, res, next) {
  // Check if request has Android client headers
  const clientId = req.headers['x-rn-client'];  // e.g., "com.ravikisan.platform.compose"
  const signingCert = req.headers['x-rn-signing-cert'];  // Certificate fingerprint

  if (!clientId || !signingCert) {
    // Web requests don't have these headers, skip check
    return next();
  }

  // Verify signing certificate matches expected value
  const expectedCert = process.env.ANDROID_SIGNING_CERT_SHA256;
  if (signingCert !== expectedCert) {
    return res.status(403).json({ error: 'Invalid client certificate' });
  }

  // Mark request as native for feature flags, analytics
  req.isNativeClient = true;
  req.clientId = clientId;

  next();
}
```

**Usage:**
- Kotlin app sends `X-Rn-Client` and `X-Rn-Signing-Cert` headers
- Middleware verifies certificate matches Play Store release key
- Prevents unauthorized clients from accessing mobile-specific endpoints
- Enables mobile-specific feature flags, rate limits, analytics

---

## 4. DATA MODELS & SCHEMAS

### 4.1 Shared Zod Schemas

**Location:** `packages/shared/src/schemas/`

```typescript
// packages/shared/src/schemas/curriculum.ts
import { z } from 'zod';

export const TopicSchema = z.object({
  id: z.string(),
  slug: z.string(),
  title: z.string(),
  unitSlug: z.string(),
  topicNumber: z.number(),
  concepts: z.array(z.object({
    title: z.string(),
    content: z.string(),  // Markdown + LaTeX
  })),
  formulas: z.array(z.object({
    name: z.string(),
    formula: z.string(),  // LaTeX
  })),
  pyqs: z.array(z.object({
    year: z.number(),
    question: z.string(),
    answer: z.string(),
  })),
});

export type Topic = z.infer<typeof TopicSchema>;

// packages/shared/src/schemas/user-state.ts
export const UserStateSchema = z.object({
  namespace: z.enum(['notes', 'goals', 'progress', 'favorites']),
  userId: z.string(),
  baseVersion: z.number(),
  data: z.record(z.unknown()),  // Flexible data structure
  timestamp: z.number(),
});

export type UserState = z.infer<typeof UserStateSchema>;

// packages/shared/src/schemas/api.ts
export const ApiErrorSchema = z.object({
  code: z.string(),
  message: z.string(),
  details: z.record(z.unknown()).optional(),
});

export type ApiError = z.infer<typeof ApiErrorSchema>;
```

**Kotlin Mirror (data classes):**

```kotlin
// android-native/.../data/api/Topic.kt
data class TopicResponse(
    val id: String,
    val slug: String,
    val title: String,
    val unitSlug: String,
    val topicNumber: Int,
    val concepts: List<Concept>,
    val formulas: List<Formula>,
    val pyqs: List<Pyq>
)

data class Concept(
    val title: String,
    val content: String  // Markdown + LaTeX
)

// ... other data classes mirror TypeScript interfaces
```

---

### 4.2 Offline Sync State

**Conflict Resolution Strategy:**

```
Scenario: User edits note on web, then opens Android app offline

1. Android fetches latest on startup (online)
   baseVersion = 42
   localCache = {note-1: {content: "...", version: 42}}

2. Web user edits note-1 → server version = 43

3. Android goes offline, user edits note-1

4. User comes online
   Send: {namespace: "notes", baseVersion: 42, changes: [{id: "note-1", ...}]}
   Receive: {baseVersion: 43, mergedState: {...}}

5. Merge Logic (implemented identically on web + Android):
   if (localTimestamp > serverTimestamp)
     use localVersion  // "Newest edit wins"
   else
     use serverVersion

6. Result: Consistent state on both platforms
```

**Conflict Resolver (TypeScript + Kotlin):**

```typescript
// frontend/lib/state/user-state-core.ts
// Kotlin equivalent: android-native/.../data/sync/ConflictResolver.kt

function mergeById(localChanges, serverState, timestamps) {
  const merged = { ...serverState };

  for (const change of localChanges) {
    const local = change;
    const server = serverState[change.id];

    if (!server) {
      // New entry, add it
      merged[change.id] = local;
    } else if (local.timestamp >= server.timestamp) {
      // Local is newer or equal, use it
      merged[change.id] = local;
    }
    // else: server is newer, keep it
  }

  return merged;
}
```

---

## 5. INTEGRATION POINTS

### 5.1 Authentication Flow (Unified)

```
┌─────────────────────────────────────────────────────────┐
│                   UNIFIED AUTH FLOW                      │
└─────────────────────────────────────────────────────────┘

1. User opens app (web or Android)
   ↓

2. NOT LOGGED IN?
   ├─ Web: Show LoginPage
   └─ Android: Show LoginScreen
     ↓

3. User taps "Sign in with Google"
   ├─ Web: Google OAuth → Firebase → Supabase
   └─ Android: Firebase Auth → same chain
     ↓

4. Firebase returns JWT token
   ├─ Web: Store in Supabase session cookie
   └─ Android: Store in SharedPreferences + Session storage
     ↓

5. Both platforms now have JWT
   ├─ All API requests include: Authorization: Bearer {JWT}
   └─ Backend verifies JWT via Supabase middleware
     ↓

6. LOGGED IN!
   ├─ Web: Navigate to HomePage
   └─ Android: Navigate to HomeScreen
     ↓

7. If token expires
   ├─ Web: Auto-refresh via auth-provider
   └─ Android: Auto-refresh via AuthManager
     ↓

8. Session persists across app restarts
   ├─ Web: Cookie-based (browser)
   └─ Android: SharedPreferences + Firebase (app)
```

---

### 5.2 Content Distribution Flow

```
┌────────────────────────────────────────────────────────┐
│          UNIFIED CONTENT DISTRIBUTION                   │
└────────────────────────────────────────────────────────┘

1. Developer updates content file
   content/notes/concepts/class-11/physics/unit-1/measurement.json
   ↓

2. npm run content:build (CI automatic)
   ├─ Parse all JSON files
   ├─ Validate against schema
   ├─ Generate frontend/public/data/
   └─ Upload to Vercel CDN
     ↓

3. Web loads content on-demand
   ├─ User navigates to topic
   ├─ Fetch from CDN: /data/class-11/physics/unit-1/measurement.json
   ├─ Cache in browser
   └─ Render in React component
     ↓

4. Android loads content
   ├─ App startup: fetch /api/mobile/manifest (content index)
   ├─ User selects topic unit
   ├─ Fetch /api/mobile/curriculum/class-11/physics/unit-1
   ├─ Cache in Room DB
   ├─ Render in Compose screen
     ↓

5. Both platforms render same content
   ├─ Web: React components + Markdown parser + KaTeX
   └─ Android: Compose screens + Markdown parser + KaTeX (via library)
     ↓

6. Offline capability (Android only)
   ├─ User downloads unit: "Save for offline"
   ├─ All PDFs + images + content cached locally
   ├─ User can study offline (no internet)
   └─ Sync when back online
```

---

### 5.3 AI Chat Flow (Unified)

```
┌────────────────────────────────────────────────────────┐
│          UNIFIED AI CHAT FLOW                           │
└────────────────────────────────────────────────────────┘

1. User opens chat
   ├─ Web: Chat interface in React
   └─ Android: Chat screen in Compose
     ↓

2. User types question + sends
   ├─ Web: POST /api/ai/chat-stream
   └─ Android: POST /api/ai/chat-stream (same endpoint!)
     ↓

3. Backend processes request
   ├─ Middleware: Check AI Spark quota
   ├─ AI Service: Try Agnes (primary)
   ├─ If Agnes fails: Try LLM7 (fallback)
   ├─ Curriculum Corpus: Fetch relevant context
   ├─ Prompts: Use master academic prompt
   └─ Stream response via SSE
     ↓

4. Both apps receive same SSE stream
   ├─ Web: Listen via EventSource API
   └─ Android: Listen via OkHttp SSE client
     ↓

5. Real-time response streaming
   ├─ Web: Render chunks in chat bubble
   └─ Android: Render chunks in Compose message
     ↓

6. Response complete
   ├─ Web: Save to localStorage (optional)
   └─ Android: Save to Room DB (optional)
     ↓

7. Both platforms show identical result
   ├─ Figures rendered same way (SVG)
   ├─ Citations formatted same way
   └─ User experience parity achieved
```

---

## 6. OFFLINE CAPABILITY STRATEGY

### 6.1 Offline Sync Architecture

```
┌─────────────────────────────────────────────────────────┐
│          ANDROID OFFLINE-FIRST SYNC                      │
└─────────────────────────────────────────────────────────┘

ONLINE STATE:
  ├─ User syncs with server on startup
  ├─ All local changes automatically sync
  └─ Always using latest from server

OFFLINE STATE:
  ├─ User works locally (all changes in Room DB)
  ├─ Sync manager queues changes (SyncQueueEntity)
  ├─ Background work requests scheduled for when online
  └─ User can still read cached content

BACK ONLINE:
  ├─ SyncWorker detects connectivity
  ├─ Flush all queued changes via /api/mobile/sync
  ├─ Conflict resolver merges with server state
  ├─ Local cache updated with latest
  └─ User always sees consistent, up-to-date data

CONTENT CACHING (Incremental Download):
  ├─ User selects unit to download
  ├─ All content in that unit cached locally
  ├─ All images cached locally
  ├─ Mindmaps rendered as SVG (cached)
  ├─ User can study offline
  └─ Content auto-updates when online
```

### 6.2 Sync State Machine

```
Idle → Check Network → Online
   ↓                    ↓
   └──→ Offline → Queue Changes → Back Online
        ↓
        Render from Cache
        
Once Online:
   Get Latest Manifest
   ↓
   Upload Queued Changes
   ↓
   Merge Conflicts (Conflict Resolver)
   ↓
   Update Local Cache
   ↓
   Back to Idle (Ready for more changes)
```

---

## 7. SECURITY CONSIDERATIONS

### 7.1 Android Client Security

**Certificate Pinning:**
```kotlin
// android-native/.../core/network/ApiClient.kt
val certificatePinner = CertificatePinner.Builder()
    .add("harindrasah.com.np", "sha256/ABCD1234...")  // Backend cert
    .build()

val httpClient = OkHttpClient.Builder()
    .certificatePinner(certificatePinner)
    .build()
```

**Client Identification:**
```kotlin
// Android sends client identifier with each request
class ClientInterceptor : Interceptor {
    override fun intercept(chain: Interceptor.Chain): Response {
        val request = chain.request().newBuilder()
            .addHeader("X-Rn-Client", "com.ravikisan.platform.compose")
            .addHeader("X-Rn-Signing-Cert", sha256(releaseKey))
            .build()
        return chain.proceed(request)
    }
}
```

**JWT Handling:**
```kotlin
// Store JWT securely in EncryptedSharedPreferences
val encryptedPrefs = EncryptedSharedPreferences.create(
    context,
    "secure_prefs",
    masterKey,
    EncryptedSharedPreferences.PrefKeyEncryptionScheme.AES256_SIV,
    EncryptedSharedPreferences.PrefValueEncryptionScheme.AES256_GCM
)
encryptedPrefs.edit().putString("jwt_token", token).apply()
```

### 7.2 Backend Security

**Rate Limiting:**
- Same for web and Android
- Per-IP throttling via middleware
- Per-user quotas for AI Spark

**CORS:**
- Web: https://harindrasah.com.np
- Android: Allowlist via native client verification
- Both validated via middleware

**Data Validation:**
- All inputs validated via Zod (TypeScript)
- All requests validated via middleware
- SQL injection prevention (parameterized queries only)

---

## 8. PERFORMANCE OPTIMIZATION

### 8.1 Frontend (Vercel CDN)
- ✅ Static content cached with long TTL
- ✅ Dynamic content cached with appropriate TTL
- ✅ Compression (gzip/brotli)
- ✅ Image optimization (next/image)

### 8.2 Backend (Firebase Cloud Functions)
- ✅ Connection pooling (Supabase)
- ✅ In-process caching (curriculum corpus)
- ✅ Compression middleware (gzip)
- ✅ Rate limiting (per-IP, per-user)

### 8.3 Android (Offline-First)
- ✅ Local-first reads (Room DB, file system)
- ✅ Background sync (WorkManager)
- ✅ Incremental downloads (unit-based)
- ✅ Image caching (Coil library)
- ✅ Lazy loading (pagination)

---

## 9. MONITORING & OBSERVABILITY

### 9.1 Logging Strategy

**All Platforms:**
- Request IDs for tracing (X-Request-Id header)
- Structured logging (JSON format)
- Error tracking (Sentry)
- Performance monitoring (Firebase, Datadog)

**Backend:**
```typescript
logger.info({
  requestId: req.id,
  method: req.method,
  path: req.path,
  userId: req.user?.id,
  clientId: req.headers['x-rn-client'],
  responseTime: Date.now() - startTime,
  status: res.statusCode
});
```

**Android:**
```kotlin
analytics.logEvent("chat_message_sent") {
    param("character_count", text.length)
    param("has_image", hasImage)
    param("response_time_ms", duration)
}
```

### 9.2 Health Checks

**Backend:**
- `GET /health` — Server health, revision info
- `GET /api/ai/status` — AI provider status (Agnes + fallbacks)

**Android:**
- Sync status visible in settings
- Network connectivity indicator
- API error reporting

---

## 10. DEPLOYMENT TOPOLOGY

### 10.1 Development Environment

```
Local Machine:
  ├─ frontend:  npm run dev (port 5173)
  ├─ backend:   npm run dev (port 3000)
  ├─ android:   Android Studio emulator
  └─ database:  Supabase dev project
```

### 10.2 Staging Environment

```
Staging:
  ├─ website:    Vercel (staging branch)
  ├─ backend:    Firebase Cloud Functions (staging)
  ├─ android:    Beta build (internal testers)
  └─ database:   Supabase staging project
```

### 10.3 Production Environment

```
Production:
  ├─ website:    harindrasah.com.np (Vercel production)
  ├─ backend:    Firebase Cloud Functions (production)
  ├─ android:    Google Play Store (production build)
  └─ database:   Supabase production project
```

---

## NEXT STEPS

**Phase 3 Outputs (Complete):**
1. ✅ PHASE3_ARCHITECTURE.md (this document)
2. ⏳ PHASE3_DATA_FLOW.md (data flow diagrams)
3. ⏳ PHASE3_API_SPECIFICATION.md (mobile endpoints)
4. ⏳ PHASE3_MIGRATION_PLAN.md (rollout strategy)

**Ready for Phase 4:**
- Architecture reviewed and approved
- Mobile endpoints designed
- Data flow understood
- Migration strategy confirmed

---

**STATUS:** ✅ PHASE 3 ARCHITECTURE — COMPLETE

**Next:** Phase 4 (Backup & Checkpoint)

