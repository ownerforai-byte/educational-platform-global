# Error Handling, Retry Strategies & Common Failure Modes

## Common Errors & Recovery

### PERMISSION_DENIED (HTTP 403)

**Causes**:
- Firebase AI Logic not provisioned (most common)
- App Check replay protection required but not enabled
- API key/credentials invalid

**Fix**:
```bash
# Most common: provisioning not done
npx -y firebase-tools@latest init ailogic
```

If that doesn't work, check:
1. Firebase Console: APIs & Services → enable "Generative Language API"
2. iOS/Android: Enable App Check with replay protection:
   ```kotlin
   val ai = Firebase.ai(useLimitedUseAppCheckTokens = true)
   ```

### UNAUTHENTICATED (HTTP 401)

**Causes**:
- Firebase not initialized before using AI Logic
- Anonymous auth not enabled in Firebase Console

**Fix**:
```kotlin
// Kotlin
FirebaseApp.configure() // MUST call before using AI

// Flutter
await Firebase.initializeApp()
await FirebaseAuth.instance.signInAnonymously()
```

### INVALID_ARGUMENT (HTTP 400)

**Causes**:
- Model name doesn't exist or is deprecated (e.g., `gemini-1.5-flash`)
- Unsupported config (e.g., invalid MIME type, bad schema)
- Empty prompt

**Fix**:
1. Check [supported models](https://firebase.google.com/docs/ai-logic/models.md.txt)
2. Validate generation config (temperature 0.0–2.0, maxTokens > 0)
3. Ensure prompt is not empty

### RESOURCE_EXHAUSTED (HTTP 429)

**Causes**:
- Rate limit exceeded (60 RPM for Gemini Developer API)
- Quota exhausted for the month
- Too many concurrent requests

**Fix**: Implement exponential backoff (see below)

### CANCELLED / DEADLINE_EXCEEDED

**Causes**:
- Network timeout during streaming
- Request took too long (> 300s typical timeout)
- User cancelled request

**Fix**:
- For streaming: allow graceful cancellation, resume from checkpoint
- For timeout: increase timeout setting or split large requests
- Retry with smaller max_output_tokens

### MODEL_NOT_FOUND (HTTP 404)

**Causes**:
- Model renamed or deprecated
- Typo in model name

**Fix**:
Check [Firebase AI Logic Models](https://firebase.google.com/docs/ai-logic/models.md.txt) and use current names.

______________________________________________________________________

## Retry Strategies

### Exponential Backoff with Jitter

Retry failed requests with increasing delays. Jitter prevents thundering herd.

**Android (Kotlin)**:
```kotlin
suspend fun <T> retryWithBackoff(
    maxRetries: Int = 3,
    initialDelayMs: Long = 100,
    block: suspend () -> T
): T {
    var delay = initialDelayMs
    var lastException: Exception? = null
    
    repeat(maxRetries) { attempt ->
        try {
            return block()
        } catch (e: Exception) {
            lastException = e
            if (attempt < maxRetries - 1) {
                // Add jitter: delay * (0.5 to 1.0)
                val jitteredDelay = (delay * (0.5 + Math.random())).toLong()
                delay(jitteredDelay)
                delay = (delay * 2).coerceAtMost(16000) // Max 16s
            }
        }
    }
    
    throw lastException ?: Exception("Max retries exceeded")
}

// Usage:
lifecycleScope.launch {
    val response = retryWithBackoff {
        model.generateContent("Your prompt")
    }
}
```

**iOS (Swift)**:
```swift
import Foundation

func retryWithBackoff<T>(
    maxRetries: Int = 3,
    initialDelayMs: UInt64 = 100,
    block: () async throws -> T
) async throws -> T {
    var delay = initialDelayMs
    var lastError: Error?
    
    for attempt in 0..<maxRetries {
        do {
            return try await block()
        } catch {
            lastError = error
            if attempt < maxRetries - 1 {
                let jitteredDelay = UInt64(Double(delay) * (0.5 + Double.random(in: 0..<0.5)))
                try await Task.sleep(nanoseconds: jitteredDelay * 1_000_000)
                delay = min(delay * 2, 16000)
            }
        }
    }
    
    throw lastError ?? NSError(domain: "RetryError", code: -1)
}

// Usage:
let response = try await retryWithBackoff {
    try await model.generateContent("Your prompt")
}
```

**Web (JavaScript)**:
```typescript
async function retryWithBackoff<T>(
    block: () => Promise<T>,
    maxRetries: number = 3,
    initialDelayMs: number = 100
): Promise<T> {
    let delay = initialDelayMs;
    let lastError: Error | null = null;

    for (let attempt = 0; attempt < maxRetries; attempt++) {
        try {
            return await block();
        } catch (error) {
            lastError = error as Error;
            if (attempt < maxRetries - 1) {
                const jitteredDelay = delay * (0.5 + Math.random() * 0.5);
                await new Promise(resolve => setTimeout(resolve, jitteredDelay));
                delay = Math.min(delay * 2, 16000);
            }
        }
    }

    throw lastError || new Error("Max retries exceeded");
}

// Usage:
const response = await retryWithBackoff(
    () => model.generateContent("Your prompt")
);
```

**Flutter (Dart)**:
```dart
import 'dart:async';

Future<T> retryWithBackoff<T>(
  Future<T> Function() block, {
  int maxRetries = 3,
  Duration initialDelay = const Duration(milliseconds: 100),
}) async {
  var delay = initialDelay;
  Error? lastError;

  for (int attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await block();
    } catch (e, stack) {
      lastError = Error.safeToString(e) as Error?;
      if (attempt < maxRetries - 1) {
        final jitteredDelay = Duration(
          milliseconds: (delay.inMilliseconds * (0.5 + Random().nextDouble() * 0.5)).toInt(),
        );
        await Future.delayed(jitteredDelay);
        delay = Duration(milliseconds: (delay.inMilliseconds * 2).clamp(0, 16000));
      }
    }
  }

  throw lastError ?? Exception("Max retries exceeded");
}

// Usage:
final response = await retryWithBackoff(
    () => model.generateContent([Content.text("Your prompt")])
);
```

### Non-Retryable Errors

Do NOT retry these:
- INVALID_ARGUMENT (400) — user error, fix code
- UNAUTHENTICATED (401) — auth issue, check setup
- PERMISSION_DENIED (403) — quota/provisioning issue, requires manual fix
- NOT_FOUND (404) — resource doesn't exist

Retry only:
- RESOURCE_EXHAUSTED (429) — rate limit
- CANCELLED — transient network
- DEADLINE_EXCEEDED — timeout

______________________________________________________________________

## Fallback Strategies

### Graceful Degradation with Cached Responses

If API fails repeatedly, serve cached or offline responses:

**Android (Kotlin)**:
```kotlin
class AIService(private val context: Context) {
    private val cache = mutableMapOf<String, String>()
    private val sharedPrefs = context.getSharedPreferences("ai_cache", Context.MODE_PRIVATE)
    
    suspend fun generateWithFallback(prompt: String): String {
        // 1. Try API
        try {
            val response = retryWithBackoff { 
                model.generateContent(prompt).text ?: ""
            }
            cache[prompt] = response
            sharedPrefs.edit().putString("prompt_$prompt", response).apply()
            return response
        } catch (e: Exception) {
            // 2. Try memory cache
            cache[prompt]?.let { return it }
            
            // 3. Try persistent cache
            sharedPrefs.getString("prompt_$prompt", null)?.let { return it }
            
            // 4. Return offline message
            return "Network unavailable. Please try again later."
        }
    }
}
```

**iOS (Swift)**:
```swift
class AIService {
    private var memoryCache = [String: String]()
    private let defaults = UserDefaults.standard
    
    func generateWithFallback(prompt: String) async -> String {
        do {
            let response = try await retryWithBackoff {
                try await model.generateContent(prompt).text ?? ""
            }
            memoryCache[prompt] = response
            defaults.set(response, forKey: "prompt_\(prompt)")
            return response
        } catch {
            // Try caches
            if let cached = memoryCache[prompt] {
                return cached
            }
            if let persisted = defaults.string(forKey: "prompt_\(prompt)") {
                return persisted
            }
            return "Network unavailable. Please try again later."
        }
    }
}
```

### On-Device Fallback (Hybrid Inference)

If cloud fails and on-device Gemini Nano available, use that:

**Web (JavaScript)**:
```typescript
import { InferenceMode } from "firebase/ai";

const hybridModel = getGenerativeModel(ai, {
    model: "gemini-3.1-flash",
    mode: InferenceMode.PREFER_ON_DEVICE, // Falls back to cloud
});

try {
    const result = await hybridModel.generateContent(prompt);
    return result.response.text();
} catch (error) {
    console.warn("Hybrid inference failed, retrying with cloud-only...");
    const cloudModel = getGenerativeModel(ai, { model: "gemini-3.1-flash" });
    return (await cloudModel.generateContent(prompt)).response.text();
}
```

______________________________________________________________________

## Logging Best Practices

### Structured Logging

Log contextual data for debugging without leaking sensitive info.

**Android (Kotlin)**:
```kotlin
private val tag = "AIService"

suspend fun generate(prompt: String): String {
    val startTime = System.currentTimeMillis()
    Log.d(tag, "Starting generation: model=gemini-3.1-flash, promptLength=${prompt.length}")
    
    return try {
        val response = model.generateContent(prompt).text ?: ""
        val duration = System.currentTimeMillis() - startTime
        Log.d(tag, "Generation succeeded: duration=${duration}ms, responseLength=${response.length}")
        response
    } catch (e: Exception) {
        val duration = System.currentTimeMillis() - startTime
        Log.e(tag, "Generation failed: duration=${duration}ms, error=${e.javaClass.simpleName}", e)
        throw e
    }
}
```

**iOS (Swift)**:
```swift
import os

let logger = Logger(subsystem: "com.myapp.ai", category: "AIService")

func generate(prompt: String) async throws -> String {
    let startTime = Date()
    logger.debug("Starting generation: model=gemini-3.1-flash, promptLength=\(prompt.count)")
    
    do {
        let response = try await model.generateContent(prompt).text ?? ""
        let duration = Date().timeIntervalSince(startTime)
        logger.debug("Generation succeeded: duration=\(duration)s, responseLength=\(response.count)")
        return response
    } catch {
        let duration = Date().timeIntervalSince(startTime)
        logger.error("Generation failed: duration=\(duration)s, error=\(error)")
        throw error
    }
}
```

**Web (TypeScript)**:
```typescript
class AILogger {
    log(level: "debug" | "info" | "warn" | "error", message: string, context?: Record<string, any>) {
        const timestamp = new Date().toISOString();
        const logEntry = { timestamp, level, message, ...context };
        
        if (level === "error") {
            console.error(logEntry);
            // Send to error tracking (Sentry, Bugsnag, etc.)
        } else {
            console.log(logEntry);
        }
    }
}

const logger = new AILogger();

async function generate(prompt: string): Promise<string> {
    const startTime = performance.now();
    logger.log("info", "Starting generation", { model: "gemini-3.1-flash", promptLength: prompt.length });
    
    try {
        const response = await model.generateContent(prompt);
        const duration = performance.now() - startTime;
        logger.log("info", "Generation succeeded", { duration: `${duration.toFixed(2)}ms`, responseLength: response.text().length });
        return response.text();
    } catch (error) {
        const duration = performance.now() - startTime;
        logger.log("error", "Generation failed", { duration: `${duration.toFixed(2)}ms`, error });
        throw error;
    }
}
```

### What NOT to Log

❌ Prompts containing PII (user names, emails, phone numbers)
❌ Full API responses (can be large)
❌ Full error stack traces in production
✅ Error class name, duration, retry attempt count
✅ Token usage, model name, feature flag state
✅ Sampling: log every Nth request to reduce noise

______________________________________________________________________

## Debugging Checklist

- [ ] Is Firebase initialized before using AI Logic?
- [ ] Did you run `npx firebase-tools init ailogic`?
- [ ] Is App Check enabled with `useLimitedUseAppCheckTokens: true`?
- [ ] Is the model name current? (Check [models page](https://firebase.google.com/docs/ai-logic/models.md.txt))
- [ ] Is the prompt valid (not empty, not too long)?
- [ ] Did quota exceed? (Check Firebase Console → Quotas & Limits)
- [ ] Is the network working? (Test basic HTTP request)
- [ ] Check logs for the exact error message and error code
- [ ] Try on a real device (not emulator), since emulator limits differ

