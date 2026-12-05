# Performance & Optimization Guide

## Latency Tuning

### Measure Baseline

Before optimizing, measure end-to-end latency:

```kotlin
// Android
val startTime = System.currentTimeMillis()
val response = model.generateContent("Your prompt")
val latency = System.currentTimeMillis() - startTime
Log.d("Performance", "Total latency: ${latency}ms")
```

### Key Latency Levers

| Factor | Impact | Optimization |
|--------|--------|--------------|
| Model choice | 50–200ms | Use Flash (fast) vs Pro (accurate) |
| Prompt length | 10–50ms | Reduce redundant context |
| Output length | 50–500ms | Lower `maxOutputTokens` |
| Network | 100–1000ms | Use CDN, reduce payload size |
| Concurrency | Variable | Queue requests, avoid thundering herd |

### Model Selection for Latency

| Model | Latency | Best For |
|-------|---------|----------|
| Gemini 3.1 Flash | 200–500ms | Speed-critical (chat, real-time) |
| Gemini 3.1 Flash Lite | 100–300ms | Lightweight queries, budget-sensitive |
| Gemini 3 Nano (on-device) | 50–150ms | Ultra-fast, offline queries |
| Gemini 3 Pro | 500–2000ms | Complex reasoning, accuracy-critical |

### Generation Config for Speed

```kotlin
val fastConfig = generationConfig {
    maxOutputTokens = 256  // Shorter responses = faster
    temperature = 0.3      // Lower = more deterministic = faster
    topK = 10              // Narrower sampling = faster
}

val model = ai.generativeModel(
    modelName = "gemini-3.1-flash",
    generationConfig = fastConfig
)
```

### Streaming vs. Unary

**Streaming** (`generateContentStream`): Better UX for long responses, slightly higher overhead
**Unary** (`generateContent`): Lower latency for short responses (< 500 tokens)

```kotlin
// Fast for short responses
val quickResponse = model.generateContent("What is 2+2?")

// Better UX for long responses
model.generateContentStream("Write a 1000-word essay...").collect { chunk ->
    // Update UI as chunks arrive
}
```

______________________________________________________________________

## Caching Strategies

### In-Memory Cache (Session-Scoped)

Best for repeated queries within the same session.

**Android (Kotlin)**:
```kotlin
class CachedAIService(private val model: GenerativeModel) {
    private val cache = mutableMapOf<String, String>()
    
    suspend fun generate(prompt: String, useCache: Boolean = true): String {
        if (useCache && prompt in cache) {
            return cache[prompt]!!
        }
        
        val response = model.generateContent(prompt).text ?: ""
        cache[prompt] = response
        return response
    }
    
    fun clearCache() = cache.clear()
}
```

**Web (JavaScript)**:
```typescript
class CachedAIService {
    private cache = new Map<string, string>();
    
    async generate(prompt: string, useCache: boolean = true): Promise<string> {
        if (useCache && this.cache.has(prompt)) {
            return this.cache.get(prompt)!;
        }
        
        const response = await model.generateContent(prompt);
        const text = response.response.text();
        this.cache.set(prompt, text);
        return text;
    }
    
    clearCache() {
        this.cache.clear();
    }
}
```

**Invalidation**: Clear cache when user context changes (new session, language switch).

### Local Persistence (Across App Sessions)

Store frequently accessed responses locally for instant loading.

**Android (Kotlin)**:
```kotlin
class PersistentAIService(
    private val model: GenerativeModel,
    context: Context
) {
    private val db = Room.databaseBuilder(
        context, CacheDatabase::class.java, "ai_cache.db"
    ).build()
    
    suspend fun generate(prompt: String): String {
        // Check DB
        db.cacheDao().get(prompt)?.let { return it.response }
        
        // Generate and cache
        val response = model.generateContent(prompt).text ?: ""
        db.cacheDao().insert(CacheEntry(prompt, response))
        return response
    }
}

@Entity
data class CacheEntry(
    @PrimaryKey val prompt: String,
    val response: String,
    val timestamp: Long = System.currentTimeMillis()
)

@Dao
interface CacheDao {
    @Query("SELECT * FROM CacheEntry WHERE prompt = :prompt")
    suspend fun get(prompt: String): CacheEntry?
    
    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insert(entry: CacheEntry)
}
```

**iOS (Swift)**:
```swift
class PersistentAIService {
    private let defaults = UserDefaults.standard
    private let model: GenerativeModel
    
    func generate(prompt: String) async -> String {
        let cacheKey = "ai_\(prompt.hashValue)"
        
        if let cached = defaults.string(forKey: cacheKey) {
            return cached
        }
        
        let response = try? await model.generateContent(prompt).text ?? ""
        if let response = response {
            defaults.set(response, forKey: cacheKey)
        }
        return response ?? ""
    }
}
```

**Web (IndexedDB)**:
```typescript
import Dexie from "dexie";

class AICache extends Dexie {
    cache!: Dexie.Table<CacheEntry, string>;
    
    constructor() {
        super("AICache");
        this.version(1).stores({
            cache: "prompt",
        });
    }
}

interface CacheEntry {
    prompt: string;
    response: string;
    timestamp: number;
}

const db = new AICache();

async function generate(prompt: string): Promise<string> {
    const cached = await db.cache.get(prompt);
    if (cached) return cached.response;
    
    const response = await model.generateContent(prompt);
    const text = response.response.text();
    
    await db.cache.put({
        prompt,
        response: text,
        timestamp: Date.now(),
    });
    
    return text;
}
```

**Cache Invalidation**:
- TTL: Expire cache entries after N hours
- Manual: Clear on user logout, settings change
- Size: Limit cache to 50MB, evict oldest entries if exceeded

### Remote Cache (Firestore)

Share cached responses across users:

```kotlin
// Android
class SharedAIService(
    private val model: GenerativeModel,
    private val db: FirebaseFirestore
) {
    suspend fun generate(prompt: String): String {
        // Check Firestore
        db.collection("ai_cache").document(prompt.hashCode().toString())
            .get().await()
            .getString("response")
            ?.let { return it }
        
        // Generate
        val response = model.generateContent(prompt).text ?: ""
        
        // Store in Firestore
        db.collection("ai_cache").document(prompt.hashCode().toString())
            .set(mapOf(
                "prompt" to prompt,
                "response" to response,
                "timestamp" to FieldValue.serverTimestamp()
            )).await()
        
        return response
    }
}
```

**Tradeoff**: Shared cache reduces API calls but requires careful TTL management and privacy checks (don't cache personal responses).

______________________________________________________________________

## Batch Processing

Group multiple requests into single API call to reduce overhead:

**Android (Kotlin)**:
```kotlin
suspend fun generateBatch(prompts: List<String>): List<String> {
    return prompts.map { prompt ->
        try {
            model.generateContent(prompt).text ?: ""
        } catch (e: Exception) {
            "Error: ${e.message}"
        }
    }
}

// Usage: Send 10 prompts sequentially instead of 10 separate API calls
val results = generateBatch(listOf(
    "What is AI?",
    "Define ML.",
    "Explain deep learning."
))
```

**Concurrency (Parallel)**:
```kotlin
suspend fun generateBatchParallel(prompts: List<String>): List<String> {
    return prompts.map { prompt ->
        async {
            try {
                model.generateContent(prompt).text ?: ""
            } catch (e: Exception) {
                "Error: ${e.message}"
            }
        }
    }.awaitAll()
}

// Usage in coroutine scope:
lifecycleScope.launch {
    val results = generateBatchParallel(prompts)
}
```

**JavaScript**:
```typescript
async function generateBatch(prompts: string[]): Promise<string[]> {
    return Promise.all(
        prompts.map(prompt => 
            model.generateContent(prompt)
                .then(r => r.response.text())
                .catch(e => `Error: ${e.message}`)
        )
    );
}

// Max concurrency: Respect 60 RPM quota
async function generateBatchThrottled(
    prompts: string[],
    concurrency: number = 5
): Promise<string[]> {
    const results: string[] = [];
    
    for (let i = 0; i < prompts.length; i += concurrency) {
        const batch = prompts.slice(i, i + concurrency);
        const batchResults = await Promise.all(
            batch.map(p => model.generateContent(p).then(r => r.response.text()))
        );
        results.push(...batchResults);
    }
    
    return results;
}
```

______________________________________________________________________

## Rate Limiting & Quota Management

### Client-Side Rate Limiter

Prevent exceeding the 60 RPM quota:

**Android (Kotlin)**:
```kotlin
class RateLimiter(private val maxRequests: Int = 60, private val windowMs: Long = 60_000) {
    private val requests = mutableListOf<Long>()
    
    suspend fun acquire() {
        val now = System.currentTimeMillis()
        requests.removeAll { it < now - windowMs }
        
        if (requests.size >= maxRequests) {
            val oldestRequest = requests.first()
            val delayMs = (windowMs - (now - oldestRequest)).coerceAtLeast(0)
            delay(delayMs + 100)  // Add 100ms buffer
            requests.clear()
        }
        
        requests.add(now)
    }
}

// Usage:
val limiter = RateLimiter()

suspend fun generateRateLimited(prompt: String): String {
    limiter.acquire()
    return model.generateContent(prompt).text ?: ""
}
```

**Web (JavaScript)**:
```typescript
class RateLimiter {
    private requests: number[] = [];
    private maxRequests = 60;
    private windowMs = 60_000;
    
    async acquire(): Promise<void> {
        const now = Date.now();
        this.requests = this.requests.filter(t => t > now - this.windowMs);
        
        if (this.requests.length >= this.maxRequests) {
            const oldestRequest = this.requests[0];
            const delayMs = Math.max(0, this.windowMs - (now - oldestRequest));
            await new Promise(resolve => setTimeout(resolve, delayMs + 100));
            this.requests = [];
        }
        
        this.requests.push(now);
    }
}

const limiter = new RateLimiter();

async function generateRateLimited(prompt: string): Promise<string> {
    await limiter.acquire();
    const response = await model.generateContent(prompt);
    return response.response.text();
}
```

### Monitor Quota Usage

Track API usage to predict quota exhaustion:

```kotlin
// Android
class QuotaTracker(private val sharedPrefs: SharedPreferences) {
    private fun logRequest(tokensUsed: Int) {
        val today = LocalDate.now().toString()
        val key = "quota_$today"
        val current = sharedPrefs.getInt(key, 0)
        sharedPrefs.edit().putInt(key, current + tokensUsed).apply()
    }
    
    fun getRemainingQuota(): Int {
        val today = LocalDate.now().toString()
        val used = sharedPrefs.getInt("quota_$today", 0)
        val monthlyLimit = 60_000  // Example: 60k requests/month
        return (monthlyLimit / 30) - used  // Rough daily allowance
    }
}

// In your generate function:
suspend fun generate(prompt: String): String {
    if (quotaTracker.getRemainingQuota() <= 0) {
        // Show "quota exceeded" UI
        return ""
    }
    
    val response = model.generateContent(prompt)
    quotaTracker.logRequest(1)  // Count this request
    return response.text ?: ""
}
```

______________________________________________________________________

## Streaming Best Practices

### Chunk Processing for Large Responses

Stream responses chunk-by-chunk to reduce memory:

**Android (Kotlin)**:
```kotlin
lifecycleScope.launch {
    model.generateContentStream("Write a 10,000 word essay...").collect { chunk ->
        // Process each chunk incrementally
        val text = chunk.text ?: ""
        
        // Update UI
        textView.append(text)
        
        // Don't accumulate full response in memory
        // Instead, write directly to storage if needed
    }
}
```

**iOS (Swift)**:
```swift
let stream = model.generateContentStream("Your long prompt...")
for try await chunk in stream {
    if let text = chunk.text {
        // Update UI with each chunk
        DispatchQueue.main.async {
            self.textView.text.append(text)
        }
    }
}
```

**Web (JavaScript)**:
```typescript
const responseStream = await model.generateContentStream("Your long prompt...");

for await (const chunk of responseStream.stream) {
    const text = chunk.text();
    if (text) {
        // Update DOM incrementally
        document.getElementById("output").textContent += text;
    }
}
```

### Streaming + Caching

Don't cache incomplete streaming responses. Cache only after full completion:

```typescript
let fullResponse = "";

const responseStream = await model.generateContentStream(prompt);
for await (const chunk of responseStream.stream) {
    fullResponse += chunk.text() || "";
}

// Cache only after complete
cache.set(prompt, fullResponse);
```

______________________________________________________________________

## Optimization Checklist

- [ ] Measure baseline latency (measure first!)
- [ ] Choose appropriate model (Flash for speed, Pro for quality)
- [ ] Reduce `maxOutputTokens` to minimum needed
- [ ] Implement in-memory caching for repeated queries
- [ ] Batch requests where possible
- [ ] Use streaming for responses > 1000 tokens
- [ ] Implement client-side rate limiting (60 RPM)
- [ ] Monitor quota usage daily
- [ ] Use exponential backoff on 429 responses
- [ ] Log latency and token usage for optimization
- [ ] Test on real device (not emulator) under realistic network conditions

