# PHASE 3 — MOBILE API SPECIFICATION
**Unified Educational Platform — Kotlin + Web Integration**

---

## 1. MOBILE API OVERVIEW

### 1.1 New Endpoints

The following endpoints are **NEW** and specifically designed for Android integration. All existing endpoints continue to work for both web and mobile.

```
NEW ENDPOINTS (/api/mobile/*)
├─ GET    /api/mobile/syllabus           Curriculum hierarchy
├─ GET    /api/mobile/curriculum/{...}   Educational content
├─ GET    /api/mobile/manifest           Content index + metadata
├─ GET    /api/mobile/content/{id}       Specific content item
└─ POST   /api/mobile/sync                Offline queue sync

EXISTING ENDPOINTS (Already support mobile)
├─ POST   /api/auth/oauth-callback        OAuth exchange
├─ POST   /api/auth/refresh               Token refresh
├─ POST   /api/ai/chat-stream             AI chat (SSE)
├─ GET    /api/user/state/{namespace}     Fetch user state
├─ PUT    /api/user/state/{namespace}     Update user state
├─ GET    /api/credits/balance            Check credits
└─ POST   /api/credits/spend              Deduct credits
```

---

## 2. NEW MOBILE ENDPOINTS

### 2.1 GET /api/mobile/syllabus

**Purpose:** Fetch curriculum hierarchy for Android app

**Authentication:** Required (Bearer JWT)

**Rate Limit:** 10 req/min per user

**Cache:** 1 hour (Cache-Control: max-age=3600)

**Request:**
```http
GET /api/mobile/syllabus
Authorization: Bearer {JWT}
X-Rn-Client: com.ravikisan.platform.compose
X-Rn-Signing-Cert: {sha256-fingerprint}
```

**Response (200 OK):**
```json
{
  "version": "2025-01-23",
  "classes": [
    {
      "slug": "class-11",
      "name": "Class 11",
      "subjects": [
        {
          "slug": "physics",
          "name": "Physics",
          "icon": "physics",
          "accessLevel": "member",
          "units": [
            {
              "slug": "unit-1",
              "name": "Measurement",
              "topicCount": 15,
              "topics": [
                {
                  "slug": "measurement-intro",
                  "number": 1,
                  "title": "Introduction to Measurement",
                  "hasContent": true,
                  "hasFormulas": true,
                  "hasPyqs": true
                },
                // ... more topics
              ]
            },
            // ... more units
          ]
        },
        // ... more subjects (chemistry, biology, math, english, nepali)
      ]
    },
    {
      "slug": "class-12",
      "name": "Class 12",
      // ... structure same as class-11
    }
  ]
}
```

**Error Responses:**
```json
// 401 Unauthorized
{ "code": "auth_required", "message": "JWT token missing or invalid" }

// 403 Forbidden
{ "code": "tier_restricted", "message": "Content requires Plus tier" }

// 429 Too Many Requests
{ "code": "rate_limit", "message": "10 requests per minute exceeded" }
```

**Kotlin Usage:**
```kotlin
interface SyllabusService {
    @GET("api/mobile/syllabus")
    suspend fun getSyllabus(): SyllabusResponse
}

// In Repository:
val syllabus = syllabusService.getSyllabus()
syllabus.classes.forEach { classItem ->
    classItem.subjects.forEach { subject ->
        // Store in Room DB, build navigation tree
    }
}
```

---

### 2.2 GET /api/mobile/curriculum/{class}/{subject}/{unit}

**Purpose:** Fetch all topics and content in a unit

**Authentication:** Required (Bearer JWT)

**Rate Limit:** 20 req/min per user

**Cache:** 1 hour

**Path Parameters:**
- `class`: "class-11" or "class-12"
- `subject`: "physics", "chemistry", "biology", "mathematics", "english", "nepali"
- `unit`: "unit-1", "unit-2", etc.

**Query Parameters (Optional):**
- `lang`: "en" (English) or "np" (Nepali) — default: "en"
- `includeFormulas`: "true" or "false" — default: "true"
- `includePyqs`: "true" or "false" — default: "true"

**Request:**
```http
GET /api/mobile/curriculum/class-11/physics/unit-1?lang=en
Authorization: Bearer {JWT}
X-Rn-Client: com.ravikisan.platform.compose
```

**Response (200 OK):**
```json
{
  "unit": {
    "slug": "unit-1",
    "name": "Measurement",
    "description": "Understanding measurements in physics"
  },
  "topics": [
    {
      "id": "topic-1",
      "slug": "measurement-intro",
      "number": 1,
      "title": "Introduction to Measurement",
      "concepts": [
        {
          "id": "concept-1",
          "title": "Physical Quantities",
          "content": "# Physical Quantities\n\nPhysical quantities are...",
          "figures": [
            {
              "id": "fig-1",
              "caption": "Types of quantities",
              "svg": "<svg>...</svg>"
            }
          ]
        },
        // ... more concepts
      ],
      "formulas": [
        {
          "id": "formula-1",
          "name": "Error formula",
          "formula": "\\Delta x = \\sqrt{(\\Delta a)^2 + (\\Delta b)^2}",
          "derivation": "From error propagation rules..."
        }
      ],
      "pyqs": [
        {
          "id": "pyq-1",
          "year": 2023,
          "question": "Define measurement and types of errors",
          "answer": "Measurement is the process of...",
          "marks": 5,
          "source": "NEB 2023"
        }
      ],
      "practicalExperiments": [
        {
          "id": "exp-1",
          "title": "Vernier Caliper",
          "description": "Learn to use Vernier Caliper",
          "steps": ["Step 1", "Step 2", "..."]
        }
      ],
      "mindmap": {
        "svg": "<svg>...</svg>",
        "caption": "Measurement concepts tree"
      },
      "resources": [
        {
          "type": "image",
          "url": "https://cdn.harindrasah.com.np/images/measurement-1.png"
        },
        {
          "type": "video",
          "url": "https://youtube.com/...",
          "duration": "5m 30s"
        }
      ]
    },
    // ... more topics in unit
  ]
}
```

**Kotlin Data Classes:**
```kotlin
data class CurriculumResponse(
    val unit: UnitInfo,
    val topics: List<TopicDetail>
)

data class TopicDetail(
    val id: String,
    val slug: String,
    val number: Int,
    val title: String,
    val concepts: List<Concept>,
    val formulas: List<Formula>,
    val pyqs: List<Pyq>,
    val practicalExperiments: List<PracticalExperiment>,
    val mindmap: Mindmap?,
    val resources: List<Resource>
)

// Store in Room DB:
@Entity(tableName = "topics")
data class TopicEntity(
    @PrimaryKey val id: String,
    val unitSlug: String,
    val slug: String,
    val title: String,
    val contentJson: String,  // Store JSON for offline
    val timestamp: Long
)
```

---

### 2.3 GET /api/mobile/manifest

**Purpose:** Get content index for offline sync planning

**Authentication:** Required (Bearer JWT)

**Rate Limit:** 5 req/min per user

**Cache:** 1 hour

**Request:**
```http
GET /api/mobile/manifest
Authorization: Bearer {JWT}
```

**Response (200 OK):**
```json
{
  "version": "2025-01-23",
  "timestamp": 1704067200000,
  "totalSize": 1250,
  "subjects": {
    "physics": {
      "class-11": {
        "unit-1": {
          "name": "Measurement",
          "size": 2.5,
          "hash": "abc123def456ghi789",
          "topicCount": 15,
          "lastUpdated": 1704067100000,
          "downloadUrl": "/api/mobile/curriculum/class-11/physics/unit-1"
        },
        "unit-2": {
          "name": "Vectors",
          "size": 3.2,
          "hash": "jkl012mno345pqr678",
          "topicCount": 12,
          "lastUpdated": 1704067050000,
          "downloadUrl": "/api/mobile/curriculum/class-11/physics/unit-2"
        }
        // ... more units
      },
      "class-12": {
        // ... units for class 12
      }
    },
    "chemistry": {
      // ... similar structure
    },
    // ... other subjects
  },
  "images": {
    "total": 1200,
    "size": 450,
    "url": "https://cdn.harindrasah.com.np/images/"
  },
  "videos": {
    "total": 150,
    "size": 2000,
    "platform": "youtube",
    "note": "Videos streamed on-demand"
  }
}
```

**Kotlin Usage (for offline pack selection):**
```kotlin
// User selects "Download Physics Unit 1"
val manifest = manifestService.getManifest()
val physicsUnit1 = manifest.subjects["physics"]?.get("class-11")?.get("unit-1")

// Show download size to user: "2.5 MB"
showDownloadDialog("Download ${physicsUnit1.name}? ${physicsUnit1.size} MB")

// User confirms → start download
downloadManager.download(physicsUnit1.downloadUrl)
```

---

### 2.4 GET /api/mobile/content/{id}

**Purpose:** Fetch specific content item (concept, formula, PYQ, etc.)

**Authentication:** Optional (but preferred for personalization)

**Rate Limit:** 100 req/min per user

**Cache:** 24 hours

**Path Parameters:**
- `id`: Content item ID (e.g., "concept-1", "formula-5", "pyq-23")

**Request:**
```http
GET /api/mobile/content/concept-1
Authorization: Bearer {JWT}  # Optional
```

**Response (200 OK):**
```json
{
  "id": "concept-1",
  "type": "concept",
  "title": "Physical Quantities",
  "topicSlug": "measurement-intro",
  "content": "# Physical Quantities\n\nPhysical quantities are...",
  "markdown": true,
  "latex": true,
  "figures": [
    {
      "id": "fig-1",
      "caption": "Types of quantities",
      "svg": "<svg>...</svg>",
      "width": 400,
      "height": 300
    }
  ],
  "relatedTopics": [
    { "slug": "measurement-intro", "title": "Introduction to Measurement" }
  ],
  "resources": [
    {
      "type": "external_link",
      "title": "Khan Academy: Physical Quantities",
      "url": "https://..."
    }
  ],
  "metadata": {
    "createdAt": "2023-01-15",
    "updatedAt": "2025-01-23",
    "version": 2
  }
}
```

---

### 2.5 POST /api/mobile/sync

**Purpose:** Synchronize offline changes with server

**Authentication:** Required (Bearer JWT)

**Rate Limit:** 10 req/min per user

**Request:**
```http
POST /api/mobile/sync
Authorization: Bearer {JWT}
Content-Type: application/json
X-Rn-Client: com.ravikisan.platform.compose

{
  "namespace": "notes",
  "baseVersion": 42,
  "changes": [
    {
      "id": "note-1",
      "action": "update",
      "data": {
        "title": "My Physics Notes",
        "content": "Chapter 1 summary...",
        "tags": ["chapter-1", "measurement"]
      },
      "timestamp": 1704067200000
    },
    {
      "id": "note-2",
      "action": "create",
      "data": {
        "title": "Chapter 2 Notes",
        "content": "..."
      },
      "timestamp": 1704067250000
    },
    {
      "id": "note-old",
      "action": "delete",
      "timestamp": 1704067150000
    }
  ]
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "baseVersion": 43,
  "mergedState": {
    "note-1": {
      "id": "note-1",
      "title": "My Physics Notes",
      "content": "Chapter 1 summary...",
      "tags": ["chapter-1", "measurement"],
      "timestamp": 1704067200000
    },
    "note-2": {
      "id": "note-2",
      "title": "Chapter 2 Notes",
      "content": "...",
      "timestamp": 1704067250000
    }
    // note-old removed
  },
  "conflicts": [],
  "syncAt": 1704067300000
}
```

**Error Response (409 Conflict):**
```json
{
  "success": false,
  "code": "conflict",
  "baseVersion": 43,
  "mergedState": {
    // Server version of conflicting items
  },
  "conflicts": [
    {
      "id": "note-1",
      "clientVersion": {
        "content": "...",
        "timestamp": 1704067200000
      },
      "serverVersion": {
        "content": "...",
        "timestamp": 1704067150000
      },
      "resolution": "client_won",
      "reason": "client timestamp is newer"
    }
  ]
}
```

**Kotlin Usage:**
```kotlin
// In SyncManager:
suspend fun syncChanges(changes: List<SyncChange>) {
    try {
        val response = syncService.sync(
            namespace = "notes",
            baseVersion = currentVersion,
            changes = changes
        )
        
        if (response.success) {
            // Update local cache with merged state
            updateLocalCache(response.mergedState)
            updateVersion(response.baseVersion)
        } else if (response.code == "conflict") {
            // Handle conflicts (should not happen with "newest wins")
            handleConflicts(response.conflicts)
        }
    } catch (e: Exception) {
        // Queue for retry when online
        queueForRetry(changes)
    }
}
```

---

## 3. EXISTING ENDPOINTS (Already Support Mobile)

### 3.1 POST /api/ai/chat-stream

**Already works for both web and Android via SSE**

**Request:**
```http
POST /api/ai/chat-stream
Authorization: Bearer {JWT}
Content-Type: application/json
X-Rn-Client: com.ravikisan.platform.compose

{
  "query": "What is measurement?",
  "topicSlug": "measurement-intro",
  "contextType": "topic",
  "conversationId": "conv-123"
}
```

**Response (200 OK, text/event-stream):**
```
data: {"type": "chunk", "content": "Measurement is"}
data: {"type": "chunk", "content": " the process"}
data: {"type": "figure", "id": "fig-1", "caption": "Types", "svg": "<svg>...</svg>"}
data: {"type": "citation", "source": "textbook-physics-11", "page": 5}
data: {"type": "done", "conversationId": "conv-123"}
```

**Kotlin Implementation (OkHttp SSE):**
```kotlin
class AiService(private val httpClient: OkHttpClient) {
    
    fun streamChat(query: String): Flow<ChatEvent> = flow {
        val request = Request.Builder()
            .url("$baseUrl/api/ai/chat-stream")
            .header("Authorization", "Bearer $jwt")
            .post(query.toRequestBody("application/json".toMediaType()))
            .build()
        
        httpClient.newCall(request).execute().use { response ->
            response.body?.source()?.let { source ->
                while (!source.exhausted()) {
                    val line = source.readUtf8Line() ?: continue
                    if (line.startsWith("data: ")) {
                        val json = line.substring(6)
                        val event = Json.decodeFromString<ChatEvent>(json)
                        emit(event)
                    }
                }
            }
        }
    }
}
```

---

### 3.2 GET /api/user/state/{namespace}

**Already supports mobile**

**Request:**
```http
GET /api/user/state/notes
Authorization: Bearer {JWT}
```

**Response:**
```json
{
  "namespace": "notes",
  "baseVersion": 42,
  "data": {
    "note-1": {
      "id": "note-1",
      "title": "Physics Unit 1",
      "content": "...",
      "timestamp": 1704067200000
    }
  }
}
```

---

### 3.3 PUT /api/user/state/{namespace}

**Already supports mobile**

**Request:**
```http
PUT /api/user/state/notes
Authorization: Bearer {JWT}
Content-Type: application/json

{
  "baseVersion": 42,
  "data": {
    "note-1": {
      "id": "note-1",
      "title": "Physics Unit 1 (Updated)",
      "content": "...",
      "timestamp": 1704067250000
    }
  }
}
```

**Response (200 OK):**
```json
{
  "baseVersion": 43,
  "data": { /* merged state */ }
}
```

---

## 4. AUTHENTICATION & SECURITY

### 4.1 JWT Token Exchange

**OAuth Callback (Both web and Android use same flow):**

```
1. Mobile: Firebase.auth.signInWithIntent(googleIntent)
2. Firebase Auth handles OAuth with Google
3. Firebase returns IdToken (JWT)
4. Store JWT in EncryptedSharedPreferences
5. All API requests: Authorization: Bearer {JWT}

Backend:
   middleware/auth.ts:
   ├─ Extract JWT from Authorization header
   ├─ Verify JWT signature (Firebase public keys)
   ├─ Check expiry
   ├─ Decode user ID from token
   └─ Continue to next middleware
```

---

### 4.2 Client Identification (Android Only)

**Purpose:** Prevent unauthorized clients from accessing mobile endpoints

**Headers Required:**
```
X-Rn-Client: com.ravikisan.platform.compose
X-Rn-Signing-Cert: {sha256-fingerprint}
```

**Android Implementation:**
```kotlin
class ClientInterceptor(context: Context) : Interceptor {
    
    private val packageName = "com.ravikisan.platform.compose"
    private val signingCertSha256 = "sha256/ABCD1234..." // Release cert
    
    override fun intercept(chain: Interceptor.Chain): Response {
        val originalRequest = chain.request()
        
        // Don't add headers to non-API requests
        if (!originalRequest.url.toString().contains("/api/")) {
            return chain.proceed(originalRequest)
        }
        
        val newRequest = originalRequest.newBuilder()
            .addHeader("X-Rn-Client", packageName)
            .addHeader("X-Rn-Signing-Cert", signingCertSha256)
            .build()
        
        return chain.proceed(newRequest)
    }
}
```

**Backend Verification:**
```typescript
// backend/src/middleware/native-android-client.ts

export async function enforceNativeAndroidClient(req, res, next) {
    const clientId = req.headers['x-rn-client'];
    const signingCert = req.headers['x-rn-signing-cert'];
    
    if (!clientId || !signingCert) {
        // Web request, skip check
        return next();
    }
    
    // Verify this is authorized app
    if (clientId !== 'com.ravikisan.platform.compose') {
        return res.status(403).json({ 
            error: 'Unauthorized client' 
        });
    }
    
    const expectedCert = process.env.ANDROID_SIGNING_CERT_SHA256;
    if (signingCert !== expectedCert) {
        return res.status(403).json({ 
            error: 'Invalid signing certificate' 
        });
    }
    
    // Mark as native client for analytics, feature flags
    req.isNativeClient = true;
    req.clientId = clientId;
    
    next();
}
```

---

## 5. ERROR HANDLING

### 5.1 Standard Error Format

**All endpoints return errors in this format:**

```json
{
  "code": "error_code",
  "message": "Human-readable message",
  "details": { /* optional debug info */ }
}
```

**Common Errors:**

| Status | Code | Message | Action |
|--------|------|---------|--------|
| 400 | invalid_input | "Query parameter missing" | Validate input, retry |
| 401 | auth_required | "JWT token missing or invalid" | Re-authenticate |
| 403 | forbidden | "Access denied (tier required)" | Show upgrade prompt |
| 429 | rate_limit | "Rate limit exceeded" | Retry after delay |
| 500 | server_error | "Internal server error" | Retry, then show error |

**Android Error Handling:**

```kotlin
sealed class ApiResult<T> {
    data class Success<T>(val data: T) : ApiResult<T>()
    data class Error<T>(
        val code: String,
        val message: String,
        val httpStatus: Int,
        val details: Map<String, Any>? = null
    ) : ApiResult<T>()
}

// Usage:
when (val result = repository.getSyllabus()) {
    is ApiResult.Success -> {
        displaySyllabus(result.data)
    }
    is ApiResult.Error -> {
        when {
            result.code == "auth_required" -> {
                // Navigate to login
            }
            result.code == "forbidden" && result.httpStatus == 403 -> {
                // Show: "This requires Plus tier"
            }
            result.code == "rate_limit" -> {
                // Show: "Too many requests, please wait"
                retryAfterDelay(5000)
            }
            else -> {
                showErrorDialog(result.message)
            }
        }
    }
}
```

---

## 6. RATE LIMITING

### 6.1 Per-Endpoint Limits

| Endpoint | Limit | Per | Applies To |
|----------|-------|-----|-----------|
| `/api/mobile/syllabus` | 10 | minute | Authenticated user |
| `/api/mobile/curriculum` | 20 | minute | Authenticated user |
| `/api/mobile/manifest` | 5 | minute | Authenticated user |
| `/api/mobile/content` | 100 | minute | Authenticated user |
| `/api/mobile/sync` | 10 | minute | Authenticated user |
| `/api/ai/chat-stream` | 50 | hour | Based on tier (member: 3, plus: 25, pro: 50) |

**Response when rate-limited:**
```json
HTTP/1.1 429 Too Many Requests
Retry-After: 60
X-RateLimit-Limit: 10
X-RateLimit-Remaining: 0
X-RateLimit-Reset: 1704067260

{
  "code": "rate_limit",
  "message": "Rate limit exceeded (10 requests per minute)",
  "retryAfter": 60
}
```

---

## 7. CACHING STRATEGY

### 7.1 Cache Headers

**Endpoints return Cache-Control headers:**

| Endpoint | Cache Duration | Purpose |
|----------|---|---|
| `/api/mobile/syllabus` | 1 hour (3600s) | Curriculum rarely changes |
| `/api/mobile/curriculum` | 1 hour | Topic content static |
| `/api/mobile/manifest` | 1 hour | Offline manifest for planning |
| `/api/mobile/content` | 24 hours | Individual items stable |
| `/api/mobile/sync` | no-cache | Always fresh (conflict resolution) |
| `/api/ai/chat-stream` | no-cache | Real-time responses |

**Kotlin Implementation:**

```kotlin
// Use offline cache when available
val cached = roomDatabase.getSyllabus()

if (cached != null && !isStale(cached)) {
    // Return cached, refresh in background
    emit(cached)
    refreshInBackground()
} else {
    // Fetch fresh from API
    val fresh = api.getSyllabus()
    roomDatabase.saveSyllabus(fresh)
    emit(fresh)
}
```

---

## 8. VERSIONING STRATEGY

### 8.1 Content Versioning

**All endpoints return version info:**

```json
{
  "version": "2025-01-23",
  "timestamp": 1704067200000,
  "contentVersion": 15,
  "...": "..."
}
```

**Android Tracks Version:**
- Local version stored in SharedPreferences
- Compare with API response
- If newer, trigger full sync

**Example:**
```kotlin
val manifest = api.getManifest()

val localVersion = preferences.getInt("content_version", 0)
val remoteVersion = manifest.contentVersion

if (remoteVersion > localVersion) {
    // Content has been updated
    // Trigger background sync
    syncManager.startFullSync()
    preferences.putInt("content_version", remoteVersion)
}
```

---

## 9. TESTING GUIDE

### 9.1 Manual API Testing

**Using curl (command line):**

```bash
# Get JWT token (replace with real token)
JWT="eyJhbGciOiJIUzI1NiIs..."

# Test syllabus endpoint
curl -H "Authorization: Bearer $JWT" \
     "https://api.harindrasah.com.np/api/mobile/syllabus"

# Test curriculum endpoint
curl -H "Authorization: Bearer $JWT" \
     "https://api.harindrasah.com.np/api/mobile/curriculum/class-11/physics/unit-1"

# Test sync endpoint
curl -X POST \
     -H "Authorization: Bearer $JWT" \
     -H "Content-Type: application/json" \
     -d '{"namespace":"notes","baseVersion":42,"changes":[]}' \
     "https://api.harindrasah.com.np/api/mobile/sync"
```

### 9.2 Kotlin Integration Test

```kotlin
@RunWith(AndroidJUnit4::class)
class MobileApiIntegrationTest {
    
    private lateinit var syllabusService: SyllabusService
    private lateinit var testJwt: String
    
    @Before
    fun setup() {
        // Create authenticated Retrofit client
        val httpClient = OkHttpClient.Builder()
            .addInterceptor(AuthInterceptor(testJwt))
            .build()
        
        val retrofit = Retrofit.Builder()
            .baseUrl("https://api.harindrasah.com.np")
            .client(httpClient)
            .addConverterFactory(Json.asConverterFactory("application/json".toMediaType()))
            .build()
        
        syllabusService = retrofit.create(SyllabusService::class.java)
    }
    
    @Test
    fun testGetSyllabus() = runTest {
        val response = syllabusService.getSyllabus()
        
        assertNotNull(response)
        assertTrue(response.classes.isNotEmpty())
        assertEquals("class-11", response.classes[0].slug)
        assertTrue(response.classes[0].subjects.isNotEmpty())
    }
    
    @Test
    fun testGetCurriculum() = runTest {
        val response = syllabusService.getCurriculum("class-11", "physics", "unit-1")
        
        assertNotNull(response.unit)
        assertEquals("unit-1", response.unit.slug)
        assertTrue(response.topics.isNotEmpty())
        
        val topic = response.topics[0]
        assertTrue(topic.concepts.isNotEmpty())
        assertTrue(topic.formulas.isNotEmpty())
    }
}
```

---

## 10. MIGRATION CHECKLIST

### Phase 4-5: API Implementation
- [ ] Implement `/api/mobile/syllabus`
- [ ] Implement `/api/mobile/curriculum`
- [ ] Implement `/api/mobile/manifest`
- [ ] Implement `/api/mobile/content`
- [ ] Implement `/api/mobile/sync`
- [ ] Add native Android client middleware
- [ ] Add rate limiting per endpoint
- [ ] Add cache headers
- [ ] Write integration tests

### Phase 6-7: Kotlin Integration
- [ ] Create Retrofit service interfaces
- [ ] Implement Repository pattern
- [ ] Implement Room DB entities
- [ ] Implement sync manager
- [ ] Implement conflict resolver
- [ ] Add error handling
- [ ] Add offline caching
- [ ] Test on real devices

---

## NEXT STEPS

**Phase 3 Outputs:**
1. ✅ PHASE3_ARCHITECTURE.md
2. ✅ PHASE3_DATA_FLOW.md
3. ✅ PHASE3_API_SPECIFICATION.md (this document)
4. ⏳ PHASE3_MIGRATION_PLAN.md (next)

**Ready for Phase 4:**
- Architecture reviewed ✅
- Data flows understood ✅
- API specification complete ✅
- Next: Create migration plan + rollout strategy

---

**STATUS:** ✅ PHASE 3 API SPECIFICATION — COMPLETE

**Next:** Phase 3 Migration Plan

