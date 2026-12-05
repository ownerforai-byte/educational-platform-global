# Comprehensive Troubleshooting Guide

## Initialization Issues

### "FirebaseApp not configured" Error

**Symptoms**: `FirebaseApp is not initialized` or `Firebase not configured`

**Causes**: Firebase not initialized before using AI Logic

**Fix**:
```kotlin
// Android: Call configure() FIRST
FirebaseApp.configure()
val ai = Firebase.ai  // Now safe to use
```

```swift
// iOS: Call configure() BEFORE using AI
FirebaseApp.configure()
let model = FirebaseAI.firebaseAI().generativeModel(modelName: "gemini-3.1-flash")
```

```typescript
// Web: Initialize app BEFORE getAI()
const app = initializeApp(firebaseConfig);
const ai = getAI(app, { backend: new GoogleAIBackend() });
```

---

### "No Android/iOS App Registered" Error

**Symptoms**: `App not registered` in Firebase Console

**Fix**: 
1. Go to Firebase Console → Project Settings
2. Register your app for the target platform
3. Download `google-services.json` (Android) or `GoogleService-Info.plist` (iOS)
4. Regenerate `firebase_options.dart` (Flutter): `flutterfire configure`

---

## Permission & Authentication Errors

### "PERMISSION_DENIED: 403" (Most Common)

**95% of cases**: Firebase AI Logic not provisioned

**Fix**:
```bash
# REQUIRED for all platforms
npx -y firebase-tools@latest init ailogic
```

**Other causes** (5%):
1. API not enabled: Firebase Console → APIs & Services → enable "Generative Language API"
2. App Check not working: Check provider is registered (Play Integrity, App Attest, reCAPTCHA)
3. Replay protection required but not enabled:
   ```kotlin
   val ai = Firebase.ai(useLimitedUseAppCheckTokens = true)  // Add this
   ```

---

### "UNAUTHENTICATED: 401"

**Symptoms**: `Unauthenticated` or `Auth token missing`

**Causes**:
- Firebase Auth not initialized
- Anonymous auth not enabled in Firebase Console
- Auth session expired

**Fix**:
```kotlin
// Android
FirebaseApp.configure()
FirebaseAuth.instance.signInAnonymously()
```

```swift
// iOS
FirebaseApp.configure()
try await Auth.auth().signInAnonymously()
```

```dart
// Flutter
await Firebase.initializeApp()
await FirebaseAuth.instance.signInAnonymously()
```

**Verify Anonymous Auth**: Firebase Console → Authentication → Sign-in Method → Anonymous (Enabled)

---

## Model & Configuration Errors

### "Model Not Found: 404" or "INVALID_ARGUMENT: 400"

**Symptoms**: Model name rejected, or invalid config error

**Causes**:
- Model name deprecated (e.g., `gemini-1.5-flash`, `gemini-2.0-flash`)
- Typo in model name
- Unsupported config (temperature out of range, bad schema)

**Fix**:
1. Check **[Firebase AI Logic Models](https://firebase.google.com/docs/ai-logic/models.md.txt)** for current supported models
2. Use only Gemini 3+ models (Gemini 1.x and 2.x are deprecated)
3. Validate config:
   ```kotlin
   // Valid ranges:
   temperature: 0.0 .. 2.0
   topK: 1 .. 100
   topP: 0.0 .. 1.0
   maxOutputTokens: > 0
   ```

---

### "Temperature Out of Range"

**Symptoms**: `INVALID_ARGUMENT: temperature must be between 0 and 2`

**Fix**:
```kotlin
// ✅ CORRECT
val config = generationConfig { temperature = 0.7f }  // 0.0–2.0

// ❌ WRONG
val config = generationConfig { temperature = 3.5f }  // Out of range
```

---

## Network & Connectivity Issues

### "DEADLINE_EXCEEDED" or "Timeout"

**Symptoms**: Request hangs or times out after 30s+

**Causes**:
- Network latency
- Request too large
- Server processing time too long

**Fix**:
```kotlin
// Android: Reduce output tokens
val config = generationConfig {
    maxOutputTokens = 512  // Reduce from default
}

// Or implement streaming
model.generateContentStream(prompt).collect { chunk ->
    println(chunk.text)
}
```

**Network debugging**:
- Check WiFi/cellular is working (ping google.com)
- Test with simple prompt first
- Try on 4G instead of WiFi
- Check if behind corporate firewall/proxy

---

### "Network Unreachable" or "No Internet"

**Symptoms**: Can't connect to any server

**Fix**:
1. Check device WiFi/cellular
2. Ping public endpoint: `ping 8.8.8.8`
3. Test Firebase Firestore read/write (proves Firebase connectivity)
4. Check if behind proxy: Try on home network
5. For emulator: Ensure emulator networking is enabled

---

## Rate Limiting & Quota Issues

### "RESOURCE_EXHAUSTED: 429" (Rate Limited)

**Symptoms**: Intermittent failures, increasing after high load

**Causes**:
- Exceeded 60 requests/minute quota (Gemini Developer API)
- Sending too many concurrent requests
- Not implementing backoff

**Fix**:
```kotlin
// Android: Implement exponential backoff
suspend fun retryWithBackoff(block: suspend () -> String): String {
    var delay = 100L
    repeat(3) { attempt ->
        try {
            return block()
        } catch (e: Exception) {
            if (attempt < 2) {
                delay(delay)
                delay *= 2  // 100ms → 200ms → 400ms
            } else throw e
        }
    }
    throw Exception("Max retries exceeded")
}
```

**Check quota**: Firebase Console → Quotas & Limits → check "Requests per minute"

---

### "Quota Exceeded for Today" or "RESOURCE_EXHAUSTED"

**Symptoms**: All requests fail with quota error

**Causes**:
- Monthly token limit exceeded
- Billing issue (card invalid)
- Quota limit set too low in Firebase Console

**Fix**:
1. Check **[Pricing](https://firebase.google.com/docs/ai-logic/pricing)**:
   - Gemini Developer API: free 60k requests/month, then pay-as-you-go
   - Agent Platform: usage-based, Blaze plan required
2. Verify billing: Firebase Console → Billing → Payment Method
3. Check quota limits: Firebase Console → Quotas → adjust if needed
4. For high volume: Consider Agent Platform for better rates

---

## App Check Issues

### "App Check Debug Token Not Registered"

**Symptoms**: 
- Emulator generates new token each run
- Token expires in Console after first use
- Tests fail with 403 on emulator

**Causes**:
- Debug token from previous session expired
- Running on simulator after fresh install

**Fix**:

**Local Development (Auto-Generate)**:
1. Set up debug provider in code
2. Run app on emulator
3. Find token in logs:
   ```
   Logcat (Android): "AppCheck debug token: 123e4567-..."
   Xcode (iOS): "AppCheck debug token: 123e4567-..."
   Browser console (Web): "AppCheck debug token: 123e4567-..."
   ```
4. Register in Firebase Console: Security → App Check → Manage debug tokens
5. Add token with note: "Development - Emulator"

**Persistent Across Resets**:
```kotlin
// Android: Use environment variable
// In Build Schemes or local.properties
APP_CHECK_DEBUG_TOKEN=your-token-here

// In build.gradle.kts:
val token = System.getenv("APP_CHECK_DEBUG_TOKEN") ?: ""
if (token.isNotEmpty()) {
    manifestPlaceholders["firebaseAppCheckDebugSecret"] = token
}
```

**CI/CD Pipeline**:
```yaml
# GitHub Actions
- name: Run Tests
  env:
    APP_CHECK_DEBUG_TOKEN: ${{ secrets.APP_CHECK_DEBUG_TOKEN }}
  run: flutter test --dart-define=APP_CHECK_DEBUG_TOKEN=$APP_CHECK_DEBUG_TOKEN
```

---

### "App Check Token Validation Failed"

**Symptoms**: 403 error mentions "App Check"

**Causes**:
- Play Integrity / App Attest provider not configured
- reCAPTCHA Enterprise key invalid
- App not enrolled in App Check

**Fix**:
1. Verify App Check provider registered:
   - Android: Play Integrity API (Firebase Console → Security → App Check → Edit)
   - iOS: App Attest or DeviceCheck (Firebase Console)
   - Web: reCAPTCHA Enterprise (Firebase Console)
2. Verify provider factory installed in code:
   ```kotlin
   Firebase.appCheck.installAppCheckProviderFactory(PlayIntegrityAppCheckProviderFactory.getInstance())
   ```
3. Test on real device (not emulator; emulator won't pass attestation)

---

## Platform-Specific Issues

### Android: "Firebase BoM Version Mismatch"

**Symptoms**: `Could not resolve com.google.firebase:firebase-ai`

**Cause**: BoM version too old

**Fix**:
```kotlin
// In build.gradle.kts
dependencies {
    // Check latest from https://firebase.google.com/support/release-notes/android
    implementation(platform("com.google.firebase:firebase-bom:33.1.0"))  // Update version
    implementation("com.google.firebase:firebase-ai")  // No version needed with BoM
}
```

---

### iOS: "FirebaseAILogic not found" (SPM)

**Symptoms**: `Package.swift not found` or `No such module`

**Fix**:
1. Use Xcode File > Add Packages
2. Enter: `https://github.com/firebase/firebase-ios-sdk.git`
3. Select version 11.0.0 or later
4. Add to your target
5. Or use `xcode-project-setup` skill

---

### Web: "Firebase not initialized in browser"

**Symptoms**: `app.name ===` error or `initializeApp()` not called

**Fix**:
```typescript
// Initialize BEFORE using getAI()
const app = initializeApp(firebaseConfig);
const ai = getAI(app, { backend: new GoogleAIBackend() });
```

---

### Flutter: "PlatformException: 7:firebase_common"

**Symptoms**: Plugin error on startup

**Fix**:
1. Run `flutterfire configure`
2. Ensure Android `minSdkVersion >= 21`, iOS `deploymentTarget >= 11.0`
3. Clean and rebuild:
   ```bash
   flutter clean
   flutter pub get
   flutter run
   ```

---

## Debugging Strategies

### Enable Verbose Logging

**Android (Kotlin)**:
```kotlin
FirebaseApp.getInstance()?.let {
    Firebase.database.setLoggingEnabled(true)  // Also helps debug Firebase connection
}
// Add to build.gradle.kts:
tasks.withType<Test> {
    testLogging {
        events("passed", "skipped", "failed")
        exceptionFormat = "full"
    }
}
```

**iOS (Swift)**:
```swift
#if DEBUG
os_log(.debug, "Firebase initialization: %{public}@", "Starting")
#endif
```

**Web (TypeScript)**:
```typescript
// Enable Firebase debug logging
getApp()?.name ? Firebase.app().name : "undefined";
```

---

### Network Inspection

**Android**:
1. Android Studio → Profiler → Network tab
2. Or use Charles Proxy to inspect HTTPS calls
3. Look for 403 / 401 / 429 responses

**iOS**:
1. Xcode → Network Debugger
2. Or add breakpoint: `po $app.firebaseApp()?.options`

**Web**:
1. Chrome DevTools → Network tab
2. Filter by `googleapis.com` or `firebaseapp.com`
3. Check response status and headers

---

### Manual Testing Script

Test all components in isolation:

```kotlin
// Android: Diagnostic test
suspend fun runDiagnostics() {
    val results = mutableListOf<String>()
    
    // 1. Firebase
    try {
        FirebaseApp.getInstance()
        results.add("✓ Firebase initialized")
    } catch (e: Exception) {
        results.add("✗ Firebase: ${e.message}")
    }
    
    // 2. Auth
    try {
        val user = Firebase.auth.currentUser ?: run {
            Firebase.auth.signInAnonymously().await()
            Firebase.auth.currentUser
        }
        results.add("✓ Auth: ${user?.uid?.take(8)}...")
    } catch (e: Exception) {
        results.add("✗ Auth: ${e.message}")
    }
    
    // 3. App Check
    try {
        val token = Firebase.appCheck.getAppCheckToken(false).await()
        results.add("✓ App Check: ${token.token.take(10)}...")
    } catch (e: Exception) {
        results.add("✗ App Check: ${e.message}")
    }
    
    // 4. AI Logic
    try {
        val response = Firebase.ai.generativeModel("gemini-3.1-flash")
            .generateContent("What is 2+2?")
        results.add("✓ AI Logic: ${response.text?.take(20)}...")
    } catch (e: Exception) {
        results.add("✗ AI Logic: ${e.message}")
    }
    
    results.forEach { Log.i("Diagnostics", it) }
}
```

---

## When to File a Bug

File an issue on [GitHub](https://github.com/firebase/firebase-android-sdk/issues) if:
- Error occurs on real device (not emulator)
- Reproduced multiple times
- Not a network/quota/permission issue
- Include: Error code, stack trace, platform/version, minimal repro

Include:
```
- Platform: Android / iOS / Web / Flutter
- OS Version: (e.g., Android 14)
- SDK Version: (e.g., firebase-bom:33.1.0)
- Error Code: (e.g., 403, PERMISSION_DENIED)
- Minimal Repro: 10-line code snippet
- Full Stack Trace: From logs
```

---

## Success Checklist

After fixing an issue, verify:
- [ ] Request succeeds on real device
- [ ] Request succeeds after app restart
- [ ] Request succeeds after clearing cache
- [ ] Error handling works (request fails gracefully)
- [ ] Logging shows what happened
- [ ] No secrets in logs
- [ ] Latency is acceptable

