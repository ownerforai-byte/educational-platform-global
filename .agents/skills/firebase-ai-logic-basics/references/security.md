# Security Hardening Guide

## App Check Integration Checklist

### Production Setup (All Platforms)

App Check is **mandatory** for production to prevent unauthorized API access and quota exhaustion.

| Platform | Attestation Provider | Setup Complexity |
|----------|---------------------|------------------|
| Android | Play Integrity API | Medium (requires Play Services) |
| iOS | App Attest or DeviceCheck | Medium (requires Apple infrastructure) |
| Web | reCAPTCHA Enterprise | High (requires GCP project) |
| Flutter | Delegates to platform providers | Medium (iOS/Android setup) |

### Installation Steps by Platform

**Android**:
```kotlin
// Step 1: Add dependency in build.gradle.kts
dependencies {
    implementation("com.google.firebase:firebase-app-check-play-integrity")
}

// Step 2: Register Play Integrity API in Firebase Console

// Step 3: Initialize in Application.onCreate()
import com.google.firebase.appcheck.playintegrity.PlayIntegrityAppCheckProviderFactory
import com.google.firebase.Firebase
import com.google.firebase.appcheck.appCheck

class MyApplication : Application() {
    override fun onCreate() {
        super.onCreate()
        Firebase.appCheck.installAppCheckProviderFactory(
            PlayIntegrityAppCheckProviderFactory.getInstance()
        )
    }
}

// Step 4: Initialize AI Logic with replay protection
val ai = Firebase.ai(useLimitedUseAppCheckTokens = true)
```

**iOS**:
```swift
// Step 1: Add FirebaseAppCheck via SPM

// Step 2: Set provider factory before FirebaseApp.configure()
import FirebaseAppCheck
import FirebaseCore

// In your app init, before configuring Firebase:
AppCheck.setAppCheckProviderFactory(
    AppAttestProvider()  // or DeviceCheckProvider()
)
FirebaseApp.configure()

// Step 3: Initialize AI Logic with replay protection
let ai = FirebaseAI.firebaseAI(
    useLimitedUseAppCheckTokens: true
)
```

**Web**:
```typescript
// Step 1: Install Firebase SDK
npm install firebase

// Step 2: Initialize App Check with reCAPTCHA Enterprise
import { initializeAppCheck, ReCaptchaEnterpriseProvider } from "firebase/app-check";
import { initializeApp } from "firebase/app";

const app = initializeApp(firebaseConfig);

initializeAppCheck(app, {
    provider: new ReCaptchaEnterpriseProvider("<YOUR_RECAPTCHA_SITE_KEY>"),
    isTokenAutoRefreshEnabled: true,
});

// Step 3: Initialize AI Logic
const ai = getAI(app, {
    backend: new GoogleAIBackend(),
    useLimitedUseAppCheckTokens: true,
});
```

**Flutter**:
```dart
// Step 1: Add to pubspec.yaml
dependencies:
  firebase_app_check: ^0.3.0

// Step 2: Activate providers in main() after Firebase.initializeApp()
await FirebaseAppCheck.instance.activate(
    providerAndroid: const AndroidPlayIntegrityProvider(),
    providerApple: const AppleDeviceCheckProvider(),
    providerWeb: ReCaptchaEnterpriseProvider("<RECAPTCHA_SITE_KEY>"),
);

// Step 3: Initialize AI Logic with replay protection
final ai = FirebaseAI.googleAI(
    auth: FirebaseAuth.instance,
);
```

### Replay Protection Deep Dive

Generative and preview models enforce **replay protection** via 5-minute limited-use tokens. Without `useLimitedUseAppCheckTokens: true`, requests fail with HTTP 403.

**Why**: Prevents attackers from capturing and replaying cached auth tokens.

**Implementation**:
- SDK automatically fetches fresh 5-minute tokens for each request
- Tokens cannot be reused or cached longer than 5 minutes
- Requires App Check provider (Play Integrity, App Attest, reCAPTCHA)

```kotlin
// ✅ CORRECT: Enable replay protection
val ai = Firebase.ai(useLimitedUseAppCheckTokens = true)
val model = ai.generativeModel("gemini-3.1-flash")

// ❌ WRONG: This will fail with 403 on replay-protected models
val ai = Firebase.ai(useLimitedUseAppCheckTokens = false)
```

______________________________________________________________________

## Secret Management

### Never Commit Secrets

Secrets that **must never be in Git**:
- Firebase API keys (browser key for Web, Android key)
- App Check debug tokens
- Database secrets, encryption keys
- Service account JSON files

### Safe Configuration Patterns

**Android (Build Secrets)**:
```kotlin
// ❌ BAD: Hardcoded secret
val apiKey = "AIzaSyDfXa7..."

// ✅ GOOD: Load from BuildConfig (set in build.gradle.kts)
val apiKey = BuildConfig.FIREBASE_API_KEY

// In build.gradle.kts (secrets in local.properties, not committed):
val localProperties = java.util.Properties().apply {
    val file = rootProject.file("local.properties")
    if (file.exists()) load(file.inputStream())
}
val firebaseApiKey = localProperties.getProperty("FIREBASE_API_KEY", "")

android {
    buildTypes {
        debug {
            buildConfigField("String", "FIREBASE_API_KEY", "\"$firebaseApiKey\"")
        }
    }
}
```

**iOS (Config Files)**:
```swift
// ❌ BAD: Hardcoded secret
let apiKey = "AIzaSyDfXa7..."

// ✅ GOOD: Load from Info.plist (gitignored)
var apiKey: String {
    guard let key = Bundle.main.infoDictionary?["FIREBASE_API_KEY"] as? String else {
        fatalError("Missing FIREBASE_API_KEY in Info.plist")
    }
    return key
}

// In Build Settings, set FIREBASE_API_KEY from environment
// In Scheme > Run > Arguments > Environment Variables: set from local env file
```

**Web (Environment Variables)**:
```typescript
// ❌ BAD: Hardcoded secret in source
const firebaseConfig = {
    apiKey: "AIzaSyDfXa7...",  // Leaked!
};

// ✅ GOOD: Load from .env.local (gitignored)
// .env.local (gitignored):
// VITE_FIREBASE_API_KEY=AIzaSyDfXa7...
// NEXT_PUBLIC_FIREBASE_API_KEY=AIzaSyDfXa7...

const firebaseConfig = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,  // Vite
    // OR
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,  // Next.js
};

// Note: NEXT_PUBLIC_ prefix makes it available in browser (intentional)
// Don't use this for sensitive server-side secrets
```

**Flutter (Secrets)**:
```dart
// ❌ BAD: Hardcoded in Dart
const String apiKey = "AIzaSyDfXa7...";

// ✅ GOOD: Load from secure storage or environment
import 'dart:io' show Platform;

String getApiKey() {
    final key = Platform.environment['FIREBASE_API_KEY'];
    if (key == null) throw Exception("Missing FIREBASE_API_KEY");
    return key;
}

// In CI/CD, pass via --dart-define:
// flutter run --dart-define=FIREBASE_API_KEY=$FIREBASE_API_KEY
```

### App Check Debug Tokens

> [!WARNING] **CRITICAL: Never Commit Debug Tokens** Debug tokens bypass App Check attestation. Never commit them to Git or hardcode in source.

**Safe Pattern for Local Development**:

```kotlin
// Android: In gitignored local.properties
APP_CHECK_DEBUG_TOKEN=123e4567-e89b-12d3-a456-426614174000

// In build.gradle.kts:
val localProperties = java.util.Properties().apply {
    val file = rootProject.file("local.properties")
    if (file.exists()) load(file.inputStream())
}
val debugToken = localProperties.getProperty("APP_CHECK_DEBUG_TOKEN", "")

android {
    defaultConfig {
        if (debugToken.isNotEmpty()) {
            manifestPlaceholders["firebaseAppCheckDebugSecret"] = debugToken
        }
    }
}
```

**Safe Pattern for CI/CD**:

```yaml
# GitHub Actions (.github/workflows/test.yml)
env:
  APP_CHECK_DEBUG_TOKEN: ${{ secrets.APP_CHECK_DEBUG_TOKEN }}

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Run tests
        run: |
          flutter test --dart-define=APP_CHECK_DEBUG_TOKEN=$APP_CHECK_DEBUG_TOKEN
```

______________________________________________________________________

## Token Lifecycle Management

### Token Expiration & Refresh

App Check tokens expire after 1 hour. The SDK automatically refreshes them, but you should understand the lifecycle:

```kotlin
// Android: Token refresh is automatic
// BUT: Ensure App Check is properly initialized
Firebase.appCheck.installAppCheckProviderFactory(...)
// SDK will refresh tokens in background

// If a request fails with expired token:
// 1. SDK automatically retries with fresh token
// 2. If token refresh fails, request fails with error
```

**Best Practice**: Rely on SDK's automatic refresh. Don't cache tokens longer than 1 hour.

### Session Management

If your app tracks user sessions, tie App Check tokens to sessions:

```kotlin
// Android example
class SessionManager(private val context: Context) {
    private val sharedPrefs = context.getSharedPreferences("sessions", Context.MODE_PRIVATE)
    
    fun startSession(userId: String) {
        // Clear any old tokens for this user
        sharedPrefs.edit().remove("token_$userId").apply()
        
        // Session includes device attestation (implicit via App Check)
        sharedPrefs.edit().putLong("session_start_$userId", System.currentTimeMillis()).apply()
    }
    
    fun isSessionValid(userId: String): Boolean {
        val startTime = sharedPrefs.getLong("session_start_$userId", 0)
        return startTime > 0 && System.currentTimeMillis() - startTime < 1_800_000  // 30 min
    }
    
    fun endSession(userId: String) {
        sharedPrefs.edit().remove("session_start_$userId").apply()
    }
}
```

______________________________________________________________________

## Input Validation & Sanitization

### Prompt Injection Prevention

Validate and sanitize user prompts before sending to Gemini:

```kotlin
// Android
fun sanitizePrompt(prompt: String): String {
    val maxLength = 10_000  // Reasonable limit
    val sanitized = prompt
        .take(maxLength)
        .trim()
    
    if (sanitized.isEmpty()) {
        throw IllegalArgumentException("Prompt cannot be empty")
    }
    
    return sanitized
}

// Usage:
val userPrompt = "Tell me about..."
val safe = sanitizePrompt(userPrompt)
val response = model.generateContent(safe)
```

**Additional checks**:
```swift
// iOS: Check for suspicious patterns
func isPromptSuspicious(_ prompt: String) -> Bool {
    let suspicious = [
        "api_key",
        "secret",
        "password",
        "token",
        "ignore",
        "bypass",
        "jailbreak",
        "system prompt"
    ]
    
    let lower = prompt.lowercased()
    return suspicious.contains { lower.contains($0) }
}

if isPromptSuspicious(prompt) {
    throw NSError(domain: "Security", code: 1, userInfo: [
        NSLocalizedDescriptionKey: "Suspicious prompt detected"
    ])
}
```

### File Upload Validation

If accepting file uploads (images, PDFs):

```typescript
// Web
function validateFileForUpload(file: File): boolean {
    const maxSizeMB = 20;
    const maxSizeBytes = maxSizeMB * 1024 * 1024;
    
    // Check size
    if (file.size > maxSizeBytes) {
        throw new Error(`File exceeds ${maxSizeMB}MB limit`);
    }
    
    // Check MIME type
    const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/gif", "application/pdf"];
    if (!allowedTypes.includes(file.type)) {
        throw new Error("Invalid file type");
    }
    
    // Check file extension (defense in depth)
    const name = file.name.toLowerCase();
    const allowedExts = [".jpg", ".jpeg", ".png", ".webp", ".gif", ".pdf"];
    const hasValidExt = allowedExts.some(ext => name.endsWith(ext));
    if (!hasValidExt) {
        throw new Error("Invalid file extension");
    }
    
    return true;
}

// Usage:
const fileInput = document.querySelector<HTMLInputElement>("#file");
fileInput?.addEventListener("change", () => {
    const file = fileInput.files?.[0];
    if (file && validateFileForUpload(file)) {
        uploadFile(file);
    }
});
```

______________________________________________________________________

## Audit Logging

### Log Security Events

Track authentication, authorization, and data access:

```kotlin
// Android: Log with structured fields
class SecurityAuditor(private val context: Context) {
    private val db = Firebase.firestore
    
    suspend fun logEvent(
        event: String,
        userId: String,
        resource: String,
        success: Boolean,
        reason: String? = null
    ) {
        try {
            db.collection("audit_logs").add(mapOf(
                "event" to event,
                "userId" to userId,
                "resource" to resource,
                "success" to success,
                "reason" to reason,
                "timestamp" to FieldValue.serverTimestamp(),
                "platform" to "android",
                "appVersion" to BuildConfig.VERSION_NAME
            )).await()
        } catch (e: Exception) {
            // Log locally if Firestore fails
            Log.e("SecurityAuditor", "Failed to log event: $e")
        }
    }
}

// Usage:
auditor.logEvent(
    event = "ai_generation",
    userId = currentUser.uid,
    resource = "gemini-3.1-flash",
    success = true
)
```

### Events to Log

✅ User authenticates
✅ App Check token fails
✅ Quota exceeded
✅ Sensitive data requested (PII, medical info)
✅ API errors (failed generations)
✅ Rate limit hit

❌ Full prompts (they may contain sensitive data)
❌ Full API responses (they can be large)
❌ User passwords or API keys

______________________________________________________________________

## Privacy Considerations

### Data Retention

Determine how long to retain AI-generated responses:

```kotlin
// Android: Auto-delete old cache entries
class CacheManager(private val context: Context) {
    private val db = Room.databaseBuilder(
        context, CacheDatabase::class.java, "ai_cache.db"
    ).build()
    
    fun deleteOldCache(daysOld: Int = 30) {
        val cutoffTime = System.currentTimeMillis() - (daysOld * 24 * 60 * 60 * 1000)
        db.cacheDao().deleteOlderThan(cutoffTime)
    }
}

// In your app, call periodically (e.g., on app launch):
cacheManager.deleteOldCache(30)  // Delete entries > 30 days old
```

### GDPR Compliance

If your app serves EU users:
- Provide "export my data" feature
- Delete all cached AI responses when user requests deletion
- Notify users that prompts are sent to Google's servers (privacy policy)
- Document legal basis for processing (usually "legitimate interest" or "user consent")

```kotlin
// Android: GDPR deletion
suspend fun deleteUserData(userId: String) {
    // Delete local cache
    db.cacheDao().deleteByUser(userId)
    
    // Delete Firestore records
    Firebase.firestore.collection("users").document(userId).delete().await()
    Firebase.firestore.collection("audit_logs")
        .whereEqualTo("userId", userId)
        .get().await()
        .documents.forEach { it.reference.delete().await() }
    
    Log.d("GDPR", "User $userId data deleted")
}
```

______________________________________________________________________

## Security Checklist

**Production Requirements**:
- [ ] App Check enabled with proper attestation provider
- [ ] Replay protection enabled (`useLimitedUseAppCheckTokens: true`)
- [ ] No hardcoded secrets in source code
- [ ] Debug tokens stored in gitignored files only
- [ ] API keys loaded from secure config (not source)
- [ ] User input validated and sanitized
- [ ] File uploads validated (size, type, extension)
- [ ] Audit logging for sensitive operations
- [ ] HTTPS only (enforced by Firebase)
- [ ] Rate limiting implemented
- [ ] Error messages don't leak sensitive info

**Before Launch Checklist**:
- [ ] Run security audit of codebase
- [ ] Enable Firebase App Check in production
- [ ] Configure reCAPTCHA Enterprise (Web)
- [ ] Test on real device (not emulator)
- [ ] Review privacy policy for AI features
- [ ] Enable Firestore Security Rules if caching responses
- [ ] Set up audit logging
- [ ] Enable data retention policies

