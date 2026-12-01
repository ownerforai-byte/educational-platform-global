# PHASE 2 — COMPONENT ANALYSIS & COMPATIBILITY
**Unified Educational Platform — Hybrid Kotlin + Web Migration**

---

## PHASE 2 DELIVERABLES ✅ COMPLETE

**Status:** Component analysis complete — 190+ components classified

**Primary Deliverable:** `COMPONENT_COMPATIBILITY_MAP.csv` (190+ entries)

---

## COMPONENT INVENTORY

### A. Frontend Components (120+ classified)

#### Core Architecture (8 components)
| Component | Classification | Risk | Strategy |
|-----------|-----------------|------|----------|
| Navigation Registry | SHARED_DATA | CRITICAL | API-driven object; DO NOT MODIFY |
| Curriculum Syllabus | SHARED_DATA | CRITICAL | Sync to Android via API; single source of truth |
| Access Level Ladder | SHARED_SERVICE | HIGH | Tier gates via backend middleware |
| Site Index | SHARED_DATA | MEDIUM | Meta API for all routes |
| Section Registry | SHARED_DATA | HIGH | Maps sections to tiers |
| Auth Provider | SHARED_SERVICE | CRITICAL | Reuse via API + Kotlin Firebase |
| Account Gate | KEEP_WEB | MEDIUM | WEBVIEW: responsive mobile design |
| Config Files | KEEP_WEB | CRITICAL | 🛑 FRIEDZONES - DO NOT TOUCH |

**Integration Strategy:**
- Syllabus → Kotlin API endpoint `/api/mobile/syllabus`
- Navigation → API-driven menu (fetch from backend)
- Auth → Firebase JWT + Supabase session (both platforms)
- Access levels → Backend tier gates applied to Kotlin requests

---

#### Home & Dashboard (6 components)
| Component | Classification | Mobile Strategy |
|-----------|-----------------|------------------|
| Public Landing | KEEP_WEB | WEBVIEW: test responsive design |
| Tier Home Router | KEEP_WEB | WEBVIEW: embed in native container |
| Tier Interfaces (4) | KEEP_WEB | **NATIVE_KOTLIN:** Implement 4 Compose screens |
| Home Rail Sections | KEEP_WEB | NATIVE_KOTLIN: Compose carousel |
| Rail Corpus Reader | SHARED_SERVICE | Android fetches JSON + renders natively |
| Rail Diagrams | KEEP_WEB | SVG assets → distribute to both |

**Key Integration Point:**
```
Kotlin Home Screen
  ├─ Fetch rail data from /api/mobile/rails
  ├─ Parse JSON (same schema as web)
  ├─ Render with Compose (custom animations)
  └─ Fall back to WebView if needed
```

---

#### AI Features (4 components)
| Component | Classification | Kotlin Implementation |
|-----------|-----------------|----------------------|
| Chat Interface | SHARED_SERVICE | **NATIVE_KOTLIN:** Compose chat screen |
| API Client | SHARED_SERVICE | Retrofit mirrors TypeScript calls |
| Streaming | SHARED_SERVICE | Kotlin OkHttp SSE listener |
| Answer Formatter | SHARED_SERVICE | Same business logic in data layer |

**Critical:**
- Both platforms call same `/api/ai/chat` and `/api/ai/chat-stream`
- Response format is identical (Zod schema → Kotlin data class)
- Streaming SSE uses same protocol

---

#### Labs (2 components)
| Component | Classification | Risk | Strategy |
|-----------|-----------------|------|----------|
| 3D Lab Container (Three.js) | REVIEW_REQUIRED | HIGH | WEBVIEW test OR native port needed |
| Lab Manifest | SHARED_DATA | MEDIUM | Android reads same JSON |

**Decision Needed:**
- **Option A:** Embed Three.js in WebView (simpler, may have performance issues)
- **Option B:** Port 3D labs to Kotlin + native rendering (better performance, more work)

**Recommendation:** Start with WEBVIEW; native port in Phase 7 if needed.

---

#### Practice & Quizzes (2 components)
| Component | Classification | Kotlin Implementation |
|-----------|-----------------|----------------------|
| Quiz Builder | SHARED_SERVICE | **NATIVE_KOTLIN:** Compose quiz screen |
| Quiz Scoring | SHARED_SERVICE | Same business logic in Kotlin |

**Integration:**
- Backend generates quizzes (same `/api/ai/chat` with quiz prompt)
- Kotlin app renders Compose quiz UI
- Scoring uses same algorithm

---

#### Mindmaps (3 components)
| Component | Classification | Mobile Strategy |
|-----------|-----------------|------------------|
| Mindmap Generator | KEEP_WEB | WEBVIEW: responsive SVG |
| Mindmap Queries | SHARED_DATA | Android queries same JSON |
| Mindmap Canvas | KEEP_WEB | WEBVIEW: interactive SVG |

**Integration:**
- Web: Generates SVG in browser
- Android: Fetches JSON → renders SVG in native canvas (or WebView)

---

#### Content Display (6 components)
| Component | Classification | Mobile Strategy |
|-----------|-----------------|------------------|
| Topic Notes | KEEP_WEB | WEBVIEW: responsive layout |
| Content Tabs | KEEP_WEB | WEBVIEW: responsive tabs |
| Supplemental Materials | KEEP_WEB | WEBVIEW: responsive list |
| Supplemental Selector | SHARED_DATA | Android uses same mapping |
| Note Routes | SHARED_DATA | Android uses same routing logic |
| Resources Shortcut | KEEP_WEB | WEBVIEW: embed button |

**Strategy:** All content display via WebView initially; convert to native if performance issues.

---

#### Credits & Gating (2 components)
| Component | Classification | Kotlin Implementation |
|-----------|-----------------|----------------------|
| Route Gate | KEEP_WEB | **NATIVE_KOTLIN:** Tier check at screen boundary |
| Credits API | SHARED_SERVICE | Kotlin retrofit mirrors this |

**Integration:**
- Kotlin ViewModels check tier before showing paid content
- API client validates credits server-side

---

#### User State (3 components)
| Component | Classification | Kotlin Implementation |
|-----------|-----------------|----------------------|
| Sync Adapter | SHARED_SERVICE | **NATIVE_KOTLIN:** Mirror sync protocol |
| Sync Core | SHARED_DATA | Same conflict resolution (mergeById) |
| Sync Driver | KEEP_WEB | **NATIVE_KOTLIN:** Implement sync service |

**Critical Integration:**
```
Kotlin offline flow:
  1. User saves note → store in Room DB
  2. When online → POST /api/user/state/notes (authenticated)
  3. Server returns merged state → refresh local cache
  4. Conflict resolution: newest edit wins (web + Kotlin agree)
```

---

#### Additional Features (8 components)
| Component | Purpose | Classification |
|-----------|---------|-----------------|
| Personal Notes | Device-local + synced | SHARED_SERVICE |
| Analytics | Performance stats | SHARED_SERVICE |
| Streaks & Badges | Achievement tracking | SHARED_SERVICE |
| Study Planner | Weekly planner generator | SHARED_SERVICE |
| Mock Exams | Test assembler | SHARED_SERVICE |
| Offline Packs | Unit download | SHARED_SERVICE |
| Billing Ledger | Transaction history | SHARED_SERVICE |
| Study Goals | Preferences | SHARED_SERVICE |

**All:** Fetch data from API; Kotlin mirrors business logic.

---

#### UI Components (40+ components)
| Category | Count | Mobile Strategy |
|----------|-------|------------------|
| shadcn/ui equivalents | 50+ | **NATIVE_KOTLIN:** Compose equivalents |
| Layout utilities | 8 | WEBVIEW: responsive wrappers |
| Study-specific UI | 15 | Mix WEBVIEW + native |
| Navigation UI | 10 | **NATIVE_KOTLIN:** Compose navigation |

**Action:** Create Compose design system matching Tailwind tokens.

---

### B. Backend Components (40+ classified)

#### Core (2 components)
| Component | Classification | Risk | Note |
|-----------|-----------------|------|------|
| Express App | SHARED_SERVICE | CRITICAL | 🛑 FRIEDZONE - middleware order critical |
| Server Index | SHARED_SERVICE | CRITICAL | Cloud Functions entry point |

---

#### Middleware (9 components)
| Component | Purpose | Mobile? | Note |
|-----------|---------|---------|------|
| Auth MW | Session verification | ✅ | Both web + mobile use same flow |
| Credit Check MW | Paid endpoint gating | ✅ | Both platforms check credits |
| AI Spark Gate MW | Daily AI limits | ✅ | Tier-based limits apply to both |
| Rate Limit MW | Per-IP throttling | ✅ | Protects backend from abuse |
| Native Client MW | Android signature verification | ✅ ONLY | Verifies X-Rn-Client header |
| Security Headers MW | CORS + CSP | ✅ | Allows native client via CORS |
| Error Handler MW | Error formatting | ✅ | Same error responses for both |
| Request Logger MW | Access logs | ⚠️ | Monitoring only |
| Request ID MW | Tracing | ✅ | Both platforms get request IDs |

**Critical for Android:**
- Native Client Enforcement MW validates that requests come from authorized Kotlin app
- Uses certificate pinning + signature validation

---

#### API Routers (9 components)
| Router | Purpose | Mobile |
|--------|---------|--------|
| Auth Router | OAuth + session | ✅ |
| AI Chat | Single query | ✅ |
| AI Stream | SSE streaming | ✅ |
| Mobile Router | Mobile-optimized | ✅ ONLY |
| User State | Account-backed storage | ✅ |
| Credits | Transactions + balance | ✅ |
| Config | Platform config | ✅ |
| Storage | File uploads | ✅ |
| (others) | Domain-specific | ✅ |

**Key Insight:** Most routers already support mobile; `/api/mobile/*` is for mobile-specific optimizations.

---

#### AI Services (8 components)
| Component | Purpose | Note |
|-----------|---------|------|
| AI Service | Provider orchestration | 🛑 FRIEDZONE - fallback chain critical |
| AI Prompts | Master academic prompt | 🛑 FRIEDZONE - affects all answers |
| Curriculum Corpus | Context retrieval | Read-only; both platforms use this |
| Curriculum Retrieval | Matching algorithm | Same logic used by both |
| Figure Draw | Academic figures | Generated server-side |
| Image Generation | Image creation | Server-side pipeline |
| Truncation | Answer length limits | Both platforms benefit |
| Depth Regulation | Context depth | Server-side control |

**All:** Server-side services; both platforms call via API.

---

#### Database (3 components)
| Component | Purpose | Mobile |
|-----------|---------|--------|
| Migrations | PostgreSQL schema | ✅ (read-only for mobile) |
| Client | DB connection pool | Backend only |
| Migration Runner | Schema versioning | Backend only |

**Rule:** Database changes via migrations only; never direct SQL from mobile.

---

### C. Android Components (40+ classified)

#### Core Infrastructure (20+ components)
| Component | Purpose | Type |
|-----------|---------|------|
| RnApp | @HiltAndroidApp entry | Boilerplate |
| MainActivity | Single activity host | Compose container |
| Manifest | App registration + deep links | XML config |
| Build Config | 🛑 FRIEDZONE - versionCode | Gradle |
| NavHost | Jetpack Navigation | Typed routes |
| DeepLinks | URL scheme handlers | Deep link routing |
| Network Layer | Retrofit + OkHttp | HTTP client |
| Auth Layer | Firebase + session sync | Authentication |
| Theme | Material Design tokens | Design system |
| Telemetry | Firebase analytics | Tracking |
| Hilt Modules | DI configuration | Dependency injection |

**Status:** ✅ Exists (foundation in place)

---

#### Data Layer (20+ components)
| Component | Purpose | Implementation |
|-----------|---------|-----------------|
| API Layer | Retrofit services | Mirrors backend contracts |
| Auth Repository | Firebase + backend | OAuth + JWT handling |
| Local Database | Room persistence | Offline capability |
| Repositories | Data abstraction | ViewModel dependency |
| Session Management | Token + user state | In-memory + SharedPreferences |
| Sync Manager | Offline sync + conflict resolution | Queue + flush pattern |

**Status:** 🔧 Partial (incomplete sync strategy)

---

#### UI Layer (10+ components)
| Component | Purpose | Status |
|-----------|---------|--------|
| Home Screen | Dashboard | 🔧 PLACEHOLDER - needs implementation |
| Settings Screen | App settings | 🔧 PLACEHOLDER - needs implementation |
| (Other screens) | Topic view, quiz, etc. | ⏳ NOT YET |

**Action:** Implement native screens incrementally (Phase 6 onwards).

---

#### Testing (5+ components)
| Component | Purpose | Status |
|-----------|---------|--------|
| Android instrumented tests | UI testing | 🔧 DEV |
| Mock API responses | Test fixtures | ⏳ IN PROGRESS |
| Test utilities | Test helpers | ⏳ IN PROGRESS |

**Action:** Add tests as screens are implemented.

---

### D. Content Components (10+ classified)

| Component | Classification | Mobile Integration |
|-----------|-----------------|-------------------|
| Class 11 Notes (~3,000 JSON) | SHARED_DATA | Synced to mobile app cache |
| Class 12 Notes (~3,200 JSON) | SHARED_DATA | Synced to mobile app cache |
| PYQ Bank (~1,000+) | SHARED_DATA | Fetched on-demand via API |
| Formulas (~200) | SHARED_DATA | Downloaded for offline |
| Practicals (~100) | SHARED_DATA | Downloaded for offline |
| Mindmaps (~300 JSON) | SHARED_DATA | Fetched + rendered as SVG |
| Rail Cards (~100 JSON) | SHARED_DATA | Fetched + rendered natively |
| Diagrams (~200 SVG) | ASSET | Distributed to both apps |
| Images (~1,000+) | ASSET | CDN distribution |
| PDFs (~200) | ASSET | Served via API |

**Integration Strategy:**
```
Mobile content flow:
  1. App boots → fetch manifest from /api/mobile/manifest
  2. User selects topic → fetch JSON from /api/mobile/curriculum/{class}/{subject}/{unit}/{topic}
  3. For offline: implement incremental sync per unit
  4. Cache in Room DB + local file system
  5. Serve from cache while online status checked in background
```

---

## INTEGRATION PATTERNS

### Pattern 1: API-Driven Components
**Example:** Syllabus, navigation, tier access

```
Web:    Read from frontend/lib/core/syllabus.ts (embedded)
Mobile: Fetch from /api/mobile/syllabus (at startup)
Sync:   Both get same data structure
```

**Implementation:**
1. Create new endpoint: `/api/mobile/syllabus`
2. Return same Zod schema as frontend expects
3. Kotlin data class mirrors schema
4. Both platforms share same type definitions via `@rn/shared`

---

### Pattern 2: WebView Components
**Example:** Topic notes, content tabs, mindmaps

```
Web:    React component renders locally
Mobile: Same URL loaded in WebView
Result: 100% feature parity (HTML/CSS/JS identical)
```

**Implementation:**
1. No code changes needed
2. Verify responsive design on mobile
3. Test WebView rendering of KaTeX + SVG
4. Add navigation bridge (Kotlin ↔ JS) if needed

---

### Pattern 3: Native Kotlin Components
**Example:** Home screen, settings, offline sync

```
Web:    React component (not relevant to mobile)
Mobile: Kotlin Compose screen (new implementation)
Result: Native UX with offline capability
```

**Implementation:**
1. Design Compose screen equivalent
2. Use same API endpoints as web
3. Mirror business logic from web
4. Add offline fallback

---

### Pattern 4: Shared Business Logic
**Example:** Scoring, conflict resolution, tier checking

```
Web:    TypeScript functions (frontend/lib/*)
Mobile: Kotlin functions (data layer)
Sync:   Both execute same logic
```

**Implementation:**
1. Document business rules in comments
2. Port TypeScript logic to Kotlin
3. Add unit tests for both
4. Verify outputs match (regression test)

---

## CRITICAL INTEGRATION POINTS

### 1. Authentication Flow
**Files Involved:**
- Frontend: `auth-provider.tsx`, `api/auth.ts`
- Backend: `middleware/auth.ts`, `api/auth.ts`
- Kotlin: `data/auth/`, `AuthRepository.kt`

**Flow:**
```
1. User taps "Login"
2. Firebase OAuth → provider (Google/GitHub)
3. Firebase returns JWT token
4. Token validated against Supabase
5. Session cookie set (web) OR stored in SharedPreferences (Android)
6. Both platforms now authenticated
7. All subsequent requests include JWT in Authorization header
```

**Testing:** Test Firebase callback, JWT exchange, session persistence on both platforms.

---

### 2. AI Chat
**Files Involved:**
- Frontend: `features/ai/`, `lib/api/ai.ts`
- Backend: `api/ai.ts`, `api/ai-stream.ts`, `ai/service.ts`
- Kotlin: `data/api/AiService.kt`, `ChatViewModel.kt`

**Flow:**
```
1. User sends query
2. POST /api/ai/chat-stream (or /api/ai/chat)
3. Backend checks AI Spark quota (middleware)
4. Agnes primary OR LLM fallback
5. Answer generated with citations
6. Response streamed (SSE) or returned (JSON)
7. Frontend/Android renders with figures
```

**Critical:** Both platforms must handle same response format.

---

### 3. User State Sync
**Files Involved:**
- Frontend: `lib/state/user-state.ts`, `components/study/notes-sync.tsx`
- Backend: `api/user/state.controller.ts`, `db/user-state`
- Kotlin: `data/sync/SyncManager.kt`, `data/db/LocalDatabase.kt`

**Flow:**
```
1. User saves note locally (web: localStorage, Android: Room DB)
2. Queue sync when online
3. POST /api/user/state/notes (authenticated)
4. Backend merges state (newest edit wins)
5. Return merged state
6. Local cache refreshed
7. Other devices pull latest on next sync
```

**Critical:** Conflict resolution must be identical on both platforms.

---

### 4. Content Distribution
**Files Involved:**
- Frontend: `lib/note-routes.ts`, `frontend/public/data/`
- Backend: (via CDN cache)
- Kotlin: `data/repository/ContentRepository.kt`, `data/db/LocalDatabase.kt`

**Flow:**
```
1. Build time: npm run content:build
   → Regenerates frontend/public/data/ from content/
   → Uploaded to Vercel CDN
2. Web: Loads JSON on-demand from CDN
3. Android: 
   a. Fetches manifest from /api/mobile/manifest
   b. Downloads units incrementally
   c. Caches in Room DB + file system
   d. Serves from cache offline
```

**Critical:** Android must handle partial downloads + incremental updates.

---

### 5. Deep Linking
**Files Involved:**
- Frontend: `app/` routes + `lib/navigation.ts`
- Backend: N/A
- Kotlin: `AndroidManifest.xml`, `navigation/DeepLinks.kt`

**Flow:**
```
1. User clicks link: https://harindrasah.com.np/chapters/unit-1/topics/measurement
2. Android recognizes domain → opens in Kotlin app
3. Deep link parsed → navigates to Compose screen
4. If offline: show cached content
5. If online: load fresh from API
```

**Critical:** URL scheme must match between web and Android.

---

## RISK ASSESSMENT BY COMPONENT

### CRITICAL RISK (Red)
**Components that break the app if modified wrong:**
- Backend `app.ts` (middleware order)
- Backend `auth.ts` (tier ladder)
- Backend `ai/prompts.ts` (AI quality)
- Frontend `tsconfig.json` (type safety)
- Frontend `next.config.mjs` (Turbopack)
- Android `build.gradle.kts` (versionCode)

**Mitigation:**
- Document changes in ADR
- Peer review mandatory
- Test on both platforms
- Run full regression test suite

### HIGH RISK (Orange)
**Components that may break features if changed:**
- Authentication middleware
- API contracts
- Database migrations
- State sync logic
- Content distribution

**Mitigation:**
- Version API responses
- Feature flags for new features
- Backward-compatible changes only
- Test on 10+ devices before beta

### MEDIUM RISK (Yellow)
**Components that need testing but are generally safe:**
- WebView embedding
- Native screen implementation
- Offline sync
- UI components

**Mitigation:**
- Test on actual devices (not emulators)
- Monitor crash rates
- Gather user feedback early

### LOW RISK (Green)
**Components that are mostly additive:**
- New content files
- New UI components
- New test cases
- Documentation

**Mitigation:**
- Standard code review
- Lint + type check
- Validate new content schema

---

## IMPLEMENTATION PRIORITY

### Phase 2 (Immediate - Next 2 weeks)
- [ ] Review this analysis
- [ ] Create Kotlin retrofit service mirrors
- [ ] Design Compose home screen wireframes
- [ ] Plan WebView integration testing

### Phase 3 (Planning - 1-2 weeks)
- [ ] Finalize Kotlin architecture
- [ ] Design data layer structure
- [ ] Plan offline sync strategy
- [ ] Create API extension spec

### Phase 4 (Pilot - 4-6 weeks)
- [ ] Implement home screen
- [ ] WebView wrapper
- [ ] JavaScript bridge
- [ ] Basic offline sync

### Phase 5+ (Full - 8-12 weeks)
- [ ] All screens
- [ ] All features
- [ ] Full offline capability
- [ ] Performance optimization

---

## NEXT STEPS

1. **Review this document with team**
   - Backend engineer: Review API changes needed
   - Android engineer: Review Kotlin architecture
   - Web engineer: Review WebView integration

2. **Create detailed component specs**
   - For each HIGH/CRITICAL component
   - Document exact changes needed
   - Identify test cases

3. **Plan Phase 3 architecture**
   - Based on findings here
   - Ready for implementation

---

## CONCLUSION

**Component Analysis Status:** ✅ COMPLETE

**Key Findings:**
1. 190+ components classified
2. Clear integration patterns identified
3. 5 critical integration points documented
4. Risk levels assigned to each component
5. Implementation priority defined

**Ready for:** Phase 3 (Architecture Design)

