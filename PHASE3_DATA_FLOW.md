# PHASE 3 — DATA FLOW & SYSTEM DESIGN
**Unified Educational Platform — Hybrid Kotlin + Web Migration**

---

## 1. UNIFIED AUTHENTICATION FLOW

### 1.1 Complete Auth Sequence (Web + Android)

```
┌─────────────────────────────────────────────────────────────────┐
│          AUTHENTICATION FLOW: WEB + ANDROID UNIFIED             │
└─────────────────────────────────────────────────────────────────┘

┌──────────────────┐              ┌──────────────────┐
│  Web Browser     │              │  Android App     │
└────────┬─────────┘              └────────┬─────────┘
         │                                 │
         │  User clicks "Login"            │
         ├──────────────────────────────────┤
         │  Redirect to OAuth provider      │
         │  (Google/GitHub/etc.)            │
         ├──────────────────────────────────┤
         │  Frontend: app/auth/page.tsx     │  Kotlin: LoginScreen.kt
         │  → Firebase.auth.signInWithPopup()│  → FirebaseAuth.signInWithIntent()
         │                                  │
         ▼                                  ▼
    ┌────────────────────────────────────────────┐
    │  Firebase Authentication                   │
    │  (OAuth provider handles login)            │
    └────────────────────┬─────────────────────┘
                         │
                         │ Firebase returns JWT
                         │
    ┌────────────────────▼─────────────────────┐
    │  Supabase Session Verification           │
    │  (Backend middleware validates JWT)      │
    └────────────────────┬─────────────────────┘
                         │
        ┌────────────────┴────────────────┐
        │                                 │
        ▼                                 ▼
    ┌─────────────────────────┐  ┌──────────────────────────┐
    │  Web: Store in Cookie   │  │  Android: Store in       │
    │  (Supabase session)     │  │  SharedPreferences +     │
    │  + localStorage         │  │  Session storage        │
    └────────────┬────────────┘  └──────────┬───────────────┘
                 │                          │
                 ▼                          ▼
    ┌────────────────────────────────────────────────────┐
    │  LOGGED IN ✅                                      │
    │  Both platforms have JWT token + user identity    │
    └────────────┬───────────────────────────────────────┘
                 │
        ┌────────┴─────────┐
        │                  │
        ▼                  ▼
    ┌─────────────────┐  ┌───────────────────┐
    │  Navigate to    │  │  Navigate to      │
    │  HomePage       │  │  HomeScreen       │
    │  (web/app/home) │  │  (Kotlin/HomeScreen.kt)
    └─────────────────┘  └───────────────────┘


TOKEN REFRESH FLOW:
   
   Online → Token expires (60 min)
     │
     ├─ Web: auth-provider detects expiry
     │        → Auto-refresh via Firebase.auth.getIdToken(true)
     │        → New token stored
     │
     └─ Android: AuthManager detects expiry
                → Auto-refresh via FirebaseAuth.getIdToken(true)
                → New token stored in EncryptedSharedPreferences
     
   Both platforms continue working without user intervention


LOGOUT FLOW:

   User taps logout
     │
     ├─ Web: auth-provider.signOut()
     │       → Clear session cookie
     │       → Clear localStorage
     │       → Redirect to login
     │
     └─ Android: AuthManager.logout()
                → Clear EncryptedSharedPreferences
                → Clear Room DB (optional)
                → Navigate to LoginScreen
```

**Key Points:**
- ✅ Same Firebase OAuth for both platforms
- ✅ Same JWT validation on backend
- ✅ Same tier ladder applied to both
- ✅ Token refresh automatic, transparent
- ✅ Logout clears all sensitive data

---

## 2. AI CHAT FLOW (Real-time Streaming)

### 2.1 Chat Request & Response Stream

```
┌─────────────────────────────────────────────────────────────────┐
│          AI CHAT FLOW: WEB + ANDROID (SSE STREAMING)           │
└─────────────────────────────────────────────────────────────────┘

USER → OPENS CHAT
  │
  ├─ Web: ChatInterface component (React)
  │       + ChatViewModel (state management)
  │
  └─ Android: ChatScreen (Compose)
             + ChatViewModel (state management)

                │
                ▼

USER → TYPES QUESTION + SENDS
  │
  ├─ Web: POST /api/ai/chat-stream
  │   Body: { query: "What is physics?", context: {...} }
  │   Header: Authorization: Bearer {JWT}
  │
  └─ Android: POST /api/ai/chat-stream
             Body: (same)
             Header: (same) + X-Rn-Client, X-Rn-Signing-Cert

                │
                ▼

BACKEND PROCESSES REQUEST
  │
  ├─ Middleware: Verify JWT (auth.ts)
  ├─ Middleware: Check AI Spark quota (aiSparkGate.ts)
  │   • Member: 3/day
  │   • Plus: 25/day
  │   • Pro: 50/day
  │
  ├─ API Handler: api/ai-stream.ts
  │   ├─ curriculum-corpus.ts: Fetch relevant context
  │   ├─ ai/service.ts: Orchestrate provider
  │   │   ├─ Try Agnes (primary)
  │   │   ├─ If fails: Try LLM7 (fallback)
  │   │   └─ ... 10 fallbacks total
  │   │
  │   ├─ ai/prompts.ts: Use master academic prompt
  │   ├─ ai/figure-draw.ts: Request figures if needed
  │   └─ reply-craft.ts: Shape answer
  │
  └─ Stream response as Server-Sent Events (SSE)

                │
                ▼

STREAMING RESPONSE (Both receive identical stream)
  │
  ├─ Event 1: data: {"type": "chunk", "content": "Physics is..."}
  ├─ Event 2: data: {"type": "chunk", "content": " the study of..."}
  ├─ Event 3: data: {"type": "figure", "svg": "<svg>...</svg>"}
  ├─ Event 4: data: {"type": "citation", "source": "textbook-1"}
  ├─ Event 5: data: {"type": "done"}
  │
  └─ ... and so on until response complete

                │
                ▼

WEB RENDERS STREAM
  │
  ├─ EventSource API listens for SSE events
  ├─ Each chunk appended to message bubble (React state)
  ├─ Figures rendered as inline SVG
  ├─ Citations formatted with links
  └─ Message marked "complete" on done event

                │
                ▼

ANDROID RENDERS STREAM
  │
  ├─ OkHttp SSE client listens for events
  ├─ Each chunk appended to message box (Compose state)
  ├─ Figures rendered as inline Canvas/SVG
  ├─ Citations formatted with deep links
  └─ Message marked "complete" on done event

                │
                ▼

USER SEES IDENTICAL RESPONSE
  │
  ├─ Same text content
  ├─ Same figures
  ├─ Same citations
  ├─ Real-time streaming effect
  └─ Responsive UI ✅


AFTER RESPONSE COMPLETE

  Web:
    ├─ Save to localStorage (optional)
    ├─ User can copy/share
    └─ Message persists in conversation history

  Android:
    ├─ Save to Room DB (optional)
    ├─ User can copy/share
    └─ Message persists in conversation history
```

**Key Points:**
- ✅ Identical `/api/ai/chat-stream` endpoint for both
- ✅ Both receive SSE stream (standardized format)
- ✅ Streaming response = real-time typing effect
- ✅ Fallback chain (Agnes + 10 LLMs) invisible to user
- ✅ Figures generated server-side, rendered client-side

---

## 3. CONTENT DISTRIBUTION FLOW

### 3.1 Content Sync & Caching

```
┌─────────────────────────────────────────────────────────────────┐
│          CONTENT DISTRIBUTION: BUILD → CDN → APPS              │
└─────────────────────────────────────────────────────────────────┘

DEVELOPER UPDATES CONTENT
  │
  └─ Edit: content/notes/concepts/class-11/physics/unit-1/measurement.json

                │
                ▼

CI TRIGGER (GitHub Actions)
  │
  ├─ npm run content:build
  │
  ├─ Step 1: Parse all JSON files in content/
  │   └─ Validate against Zod schema
  │
  ├─ Step 2: Generate built JSON
  │   ├─ Minify
  │   ├─ Create manifests
  │   └─ Generate hashes (for sync verification)
  │
  ├─ Step 3: Output to frontend/public/data/
  │   └─ Mirrors directory structure
  │
  ├─ Step 4: Deploy to Vercel CDN
  │   └─ Cache-Control: max-age=3600 (1 hour)
  │
  └─ CI passes ✅

                │
                ├─────────────────────────────┐
                │                             │
                ▼                             ▼
            WEB CLIENT                 ANDROID CLIENT
            (Browser)                  (Kotlin App)

   USER OPENS APP                USER OPENS APP
     │                             │
     ├─ App loads                  ├─ App loads
     ├─ Navigates to topic         ├─ Fetches /api/mobile/manifest
     ├─ Lazy loads JSON from CDN   ├─ Parses manifest (content index)
     │                             ├─ User selects unit to view
     ▼                             │
   GET /data/class-11/physics/     ▼
       unit-1/measurement.json   GET /api/mobile/curriculum/
   (from Vercel CDN)             class-11/physics/unit-1
                                   (from backend)
     │                             │
     ├─ Browser caches            ├─ Stores in Room DB
     │  (Cache-Control applied)    └─ Renders from local cache
     │
     ├─ React parses Markdown
     ├─ KaTeX renders formulas
     └─ Topic rendered in browser

                │
                ├─────────────────────────────┐
                │                             │
                ▼                             ▼
            USER SEES TOPIC              USER SEES TOPIC
            (Web Browser)               (Android Phone)
            Same content ✅             Same content ✅


OFFLINE CAPABILITY (ANDROID ONLY)

   Online → User downloads Physics Unit 1
     │
     ├─ App fetches full unit content
     ├─ All images downloaded + cached
     ├─ Mindmaps rendered as SVG (cached)
     ├─ All stored in Room DB + file system
     │
     └─ User goes offline
        │
        ├─ Open Physics Unit 1
        ├─ All content loads from local cache
        ├─ All images visible
        ├─ Mindmaps render from cache
        └─ Study works offline ✅
        
        Back online
        │
        ├─ Check /api/mobile/manifest
        ├─ Update if content changed
        └─ Continue with latest
```

**Key Points:**
- ✅ Single source of truth (content/ folder)
- ✅ Automated build (npm run content:build)
- ✅ CDN distribution (Vercel)
- ✅ Browser caching (web)
- ✅ Local DB caching (Android)
- ✅ Offline support (Android incremental downloads)

---

## 4. USER STATE SYNC FLOW

### 4.1 Offline-First Sync with Conflict Resolution

```
┌─────────────────────────────────────────────────────────────────┐
│          USER STATE SYNC: OFFLINE-FIRST + CONFLICT RESOLUTION   │
└─────────────────────────────────────────────────────────────────┘

SCENARIO: User edits notes on web, then opens Android offline

1. INITIAL STATE (baseVersion = 42)
   ┌──────────────────────────────────────┐
   │ Web Browser                          │
   │ localStorage = {                     │
   │   notes: {                           │
   │     note-1: {id:"1", text:"...", v:42}
   │   }                                  │
   │ }                                    │
   └──────────────────────────────────────┘

   ┌──────────────────────────────────────┐
   │ Android Phone (Just launched)        │
   │ Syncs with server:                   │
   │ Room DB = {                          │
   │   note-1: {id:"1", text:"...", v:42} │
   │ }                                    │
   │ baseVersion = 42                     │
   └──────────────────────────────────────┘

                      │
                      ▼

2. WEB USER EDITS NOTE
   ┌──────────────────────────────────────┐
   │ Web Browser                          │
   │ User edits note-1:                   │
   │   "..." → "...EDITED BY WEB"         │
   ├──────────────────────────────────────┤
   │ Auto-sync to server:                 │
   │ PUT /api/user/state/notes            │
   │ {baseVersion: 42, changes: [...]}    │
   │                                      │
   │ Server response:                     │
   │ baseVersion: 43 ← VERSION BUMPED!    │
   │ mergedState: {note-1: {...v:43}}     │
   └──────────────────────────────────────┘

                      │
                      ▼

3. ANDROID GOES OFFLINE
   ┌──────────────────────────────────────┐
   │ Android Phone (Airplane Mode)        │
   │ User edits note-1:                   │
   │   "..." → "...EDITED BY ANDROID"     │
   ├──────────────────────────────────────┤
   │ Change saved locally:                │
   │ Room DB = {                          │
   │   note-1: {id:"1", text:"...EDIT..." │
   │            timestamp: 1704067200}    │
   │ }                                    │
   │ SyncQueueEntity = {                  │
   │   baseVersion: 42,                   │
   │   change: {id: "1", ...}             │
   │ }                                    │
   │                                      │
   │ ⚠️ NOTE: baseVersion still 42!       │
   │ No sync attempted (offline)          │
   └──────────────────────────────────────┘

                      │
                      ▼

4. ANDROID COMES BACK ONLINE
   ┌──────────────────────────────────────┐
   │ Android Phone (Wifi enabled)         │
   │ SyncWorker detects connectivity       │
   │                                      │
   │ POST /api/mobile/sync                │
   │ {                                    │
   │   namespace: "notes",                │
   │   baseVersion: 42,  ← STALE!         │
   │   changes: [{                        │
   │     id: "note-1",                    │
   │     text: "...EDITED BY ANDROID",    │
   │     timestamp: 1704067200            │
   │   }]                                 │
   │ }                                    │
   └──────────────────────────────────────┘

                      │
                      ▼

5. CONFLICT RESOLUTION (Backend)
   ┌──────────────────────────────────────┐
   │ Backend: /api/mobile/sync            │
   │                                      │
   │ Received: baseVersion 42, change...  │
   │ But server: baseVersion 43           │
   │                                      │
   │ Fetch current server state:          │
   │ serverNote = {                       │
   │   id: "1",                           │
   │   text: "...EDITED BY WEB",          │
   │   timestamp: 1704067100              │
   │ }                                    │
   │                                      │
   │ Merge using conflict resolver:       │
   │ if (android_timestamp >= web_timestamp)
   │   use android_version                │
   │ else                                 │
   │   use web_version (keep it)          │
   │                                      │
   │ 1704067200 >= 1704067100? YES        │
   │ ➜ USE ANDROID VERSION!               │
   │                                      │
   │ Merged state:                        │
   │ note-1 = {                           │
   │   text: "...EDITED BY ANDROID",      │
   │   timestamp: 1704067200              │
   │ }                                    │
   │                                      │
   │ baseVersion: 44 ← UPDATED!           │
   │                                      │
   │ Return merged state to Android       │
   └──────────────────────────────────────┘

                      │
                      ▼

6. ANDROID RECEIVES MERGED STATE
   ┌──────────────────────────────────────┐
   │ Android Phone                        │
   │ SyncWorker receives response:        │
   │ {                                    │
   │   success: true,                     │
   │   baseVersion: 44,                   │
   │   mergedState: {                     │
   │     note-1: {...EDITED BY ANDROID}   │
   │   }                                  │
   │ }                                    │
   │                                      │
   │ Update local cache:                  │
   │ Room DB baseVersion = 44             │
   │ Room DB note-1 = merged version      │
   │ Clear SyncQueueEntity                │
   │                                      │
   │ Sync complete ✅                     │
   └──────────────────────────────────────┘

                      │
                      ▼

7. WEB DETECTS UPDATE
   ┌──────────────────────────────────────┐
   │ Web Browser                          │
   │ Background sync OR manual refresh    │
   │                                      │
   │ GET /api/user/state/notes?v=43       │
   │ (since-last-known-version)           │
   │                                      │
   │ Server returns updated state:        │
   │ baseVersion: 44                      │
   │ note-1: {...EDITED BY ANDROID}       │
   │                                      │
   │ Update localStorage:                 │
   │ localStorage.notes.note-1 =          │
   │   {...EDITED BY ANDROID}             │
   │                                      │
   │ React re-renders with new content    │
   └──────────────────────────────────────┘

                      │
                      ▼

8. BOTH PLATFORMS IN SYNC
   ┌──────────────────────────────────────────────────────────┐
   │ Web Browser                                              │
   │ note-1 = "...EDITED BY ANDROID"                          │
   │ baseVersion = 44                                         │
   ├──────────────────────────────────────────────────────────┤
   │ Android Phone                                            │
   │ note-1 = "...EDITED BY ANDROID"                          │
   │ baseVersion = 44                                         │
   └──────────────────────────────────────────────────────────┘
   
   ✅ PERFECT CONSISTENCY ACHIEVED!


CONFLICT RESOLUTION ALGORITHM (Identical on Web + Android):

function mergeById(localChanges, serverState, serverVersion) {
  const merged = { ...serverState };
  
  for (const change of localChanges) {
    const key = change.id;
    const local = change;
    const server = serverState[key];
    
    if (!server) {
      // New entry, add it
      merged[key] = local;
    } else if (local.timestamp >= server.timestamp) {
      // Local is newer or equal, use local (newest edit wins)
      merged[key] = local;
    }
    // else: server is newer, keep it (implicit)
  }
  
  return {
    baseVersion: serverVersion + 1,
    state: merged
  };
}

RULE: "Newest edit wins" (by timestamp)
```

**Key Points:**
- ✅ Offline-first (changes stored locally immediately)
- ✅ Automatic sync when online
- ✅ Conflict resolution: newest edit wins
- ✅ Identical algorithm on web + Android
- ✅ Perfect consistency across platforms

---

## 5. DEEP LINKING FLOW

### 5.1 URL → Native Navigation

```
┌─────────────────────────────────────────────────────────────────┐
│          DEEP LINKING: BROWSER URL → ANDROID SCREEN            │
└─────────────────────────────────────────────────────────────────┘

USER CLICKS LINK in browser/email/SMS:
  https://harindrasah.com.np/chapters/physics/unit-1/measurement

                │
                ▼

ANDROID SYSTEM CHECK:
  ├─ Domain: harindrasah.com.np
  ├─ Check AndroidManifest.xml for intent-filter
  │  <intent-filter>
  │    <action android:name="android.intent.action.VIEW" />
  │    <category android:name="android.intent.category.BROWSABLE" />
  │    <data android:scheme="https"
  │          android:host="harindrasah.com.np"
  │          android:pathPrefix="/chapters" />
  │  </intent-filter>
  │
  └─ ✅ Manifest declares this path → Open app

                │
                ▼

APP LAUNCHES (if not already open):
  │
  ├─ MainActivity.kt
  │  └─ Parse intent URL
  │
  ├─ RnNavHost.kt (Jetpack Navigation)
  │  └─ Parse deep link: /chapters/physics/unit-1/measurement
  │
  └─ Extract parameters:
     ├─ subject = "physics"
     ├─ unit = "unit-1"
     └─ topic = "measurement"

                │
                ▼

NAVIGATE TO COMPOSE SCREEN:
  │
  ├─ topicDetailRoute.navigateTo(
  │    subject="physics",
  │    unit="unit-1",
  │    topic="measurement"
  │  )
  │
  ├─ Compose Navigation handles route
  │  → TopicDetailScreen(subject, unit, topic)
  │
  └─ TopicDetailScreen:
     ├─ Fetch topic data from /api/mobile/curriculum/...
     ├─ Or load from Room DB if cached
     └─ Render Compose screen

                │
                ▼

USER SEES:
  │
  ├─ Topic detail page displayed
  ├─ Same content as web
  ├─ Compose UI rendering
  └─ All in native Android app ✅


CUSTOM SCHEME (rn://app):

   User clicks: rn://app/chat
     │
     └─ Open to ChatScreen directly

   User clicks: rn://app/topics/physics/unit-1/measurement
     │
     └─ Open to TopicDetailScreen with parameters


BACK NAVIGATION:

   User in TopicDetailScreen
     │
     ├─ Presses back button
     ├─ TopicListScreen shown
     ├─ Presses back again
     ├─ HomeScreen shown
     └─ Each screen in correct state ✅
```

**Key Points:**
- ✅ app:// links open app-specific destinations
- ✅ https:// links work in browser AND app
- ✅ App Links verification enables auto-open (no disambiguation)
- ✅ Deep link parameters parsed consistently
- ✅ Back navigation respects stack

---

## 6. SYSTEM INTEGRATION DIAGRAM

```
┌─────────────────────────────────────────────────────────────────┐
│                    UNIFIED SYSTEM OVERVIEW                      │
└─────────────────────────────────────────────────────────────────┘

                    ┌─────────────────┐
                    │   USERS         │
                    │  (Web + Mobile) │
                    └────────┬────────┘
                             │
        ┌────────────────────┼────────────────────┐
        │                    │                    │
        ▼                    ▼                    ▼
   ┌─────────────┐    ┌─────────────┐    ┌─────────────┐
   │Web Browser  │    │ Android App │    │  Offline    │
   │(Next.js 16) │    │(Kotlin+     │    │  Content    │
   │             │    │ Compose)    │    │             │
   │• React UI   │    │             │    │Room DB +    │
   │• Auth       │    │• Compose UI │    │File System  │
   │• Sync       │    │• Auth       │    │             │
   │             │    │• Offline    │    │             │
   └─────┬───────┘    └─────┬───────┘    └─────────────┘
         │                  │
         └──────────────────┼──────────────────┐
                            │                  │
                            ▼                  │
                  ┌──────────────────────┐    │
                  │   Vercel CDN         │    │
                  │   (Static Content)   │    │
                  │   - HTML/CSS/JS      │    │
                  │   - JSON data        │    │
                  │   - Images           │    │
                  └──────────────────────┘    │
                            │                  │
                            └──────┬───────────┘
                                   │
                    ┌──────────────▼──────────────┐
                    │  Firebase Cloud Functions   │
                    │  (Express API)              │
                    │                            │
                    ├─ Middleware:               │
                    │  • Auth (JWT + Supabase)   │
                    │  • Credit Check            │
                    │  • Rate Limit              │
                    │  • Security Headers        │
                    │  • Native Client Verify    │
                    │                            │
                    ├─ API Routes:               │
                    │  • /api/auth/*             │
                    │  • /api/ai/*               │
                    │  • /api/mobile/*           │
                    │  • /api/user/state         │
                    │  • /api/credits/*          │
                    │  • /api/config             │
                    │                            │
                    ├─ Services:                 │
                    │  • AI: Agnes + 10 fallback │
                    │  • Corpus: Content search  │
                    │  • Figure: SVG generation  │
                    │  • Sync: State merging     │
                    │                            │
                    └──────────┬─────────────────┘
                               │
                    ┌──────────▼─────────────┐
                    │  Supabase PostgreSQL   │
                    │                        │
                    ├─ Users (Firebase)      │
                    ├─ User State            │
                    │  • Notes               │
                    │  • Goals               │
                    │  • Progress            │
                    │  • Favorites           │
                    ├─ RLS Policies          │
                    │  (Row-level security)  │
                    └────────────────────────┘

PARALLEL DATA FLOWS:

Flow 1: Authentication
  User Login → Firebase OAuth → JWT → Supabase RLS
                                   → Both platforms authenticated

Flow 2: Content
  Developer Update → npm run content:build → Vercel CDN + API
                   → Both platforms fetch same content

Flow 3: AI Chat
  User Query → /api/ai/chat-stream → Agnes + fallback chain
                                   → SSE stream to both platforms

Flow 4: User State Sync
  Edit Note → (web) sync immediately OR (mobile) sync when online
            → Server merges with conflict resolver
            → Both platforms eventually consistent

Flow 5: Offline (Android only)
  Download Unit → Cache in Room DB → Study offline
              → Sync when online → State consistent with web
```

---

## 7. PERFORMANCE & OPTIMIZATION

### 7.1 Caching Strategy

```
WEB (Browser):
  ├─ Static assets (CDN, 1 year TTL)
  ├─ Next.js output cache (1 hour)
  ├─ API responses (localStorage, 15 min)
  ├─ Browser cache (Cache-Control headers)
  └─ Service Worker (PWA offline fallback)

BACKEND (Express):
  ├─ Curriculum corpus (in-memory LRU, 1000 items)
  ├─ Database queries (connection pooling)
  ├─ Compression (gzip for all responses)
  └─ Rate limiting (100 req/min per IP)

ANDROID (Kotlin):
  ├─ Room Database (local)
  ├─ File System (images, PDF, cached JSON)
  ├─ Image caching (Coil library, 100 MB)
  ├─ Memory cache (ViewModels, session)
  └─ Lazy loading (pagination)
```

### 7.2 Latency Optimization

```
Web:
  ├─ Static: <100ms (CDN)
  ├─ API: <500ms (backend in US-Central1)
  ├─ AI Chat: 2-10s (depends on model)
  └─ P95: <1s for static, <5s for dynamic

Android:
  ├─ Offline cache: <100ms
  ├─ Online API: <1s (includes network latency)
  ├─ AI Chat: 2-10s (same as web)
  └─ P95: <500ms for cached, <5s for online
```

---

## NEXT STEPS

**Phase 3 Outputs:**
1. ✅ PHASE3_ARCHITECTURE.md (complete)
2. ✅ PHASE3_DATA_FLOW.md (this document)
3. ⏳ PHASE3_API_SPECIFICATION.md (mobile endpoints)
4. ⏳ PHASE3_MIGRATION_PLAN.md (rollout strategy)

**Ready for Phase 4:**
- Architecture reviewed ✅
- Data flows understood ✅
- Next: Create API spec

---

**STATUS:** ✅ PHASE 3 DATA FLOW — COMPLETE

**Next:** Phase 3 API Specification

