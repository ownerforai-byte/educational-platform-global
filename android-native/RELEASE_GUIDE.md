# Native Android App — Play Store Release Guide

**Status:** Wave 3 complete, ready for Phase 8 promotion (owner approval required).  
**Parity:** 128/128 sections live, 0 placeholders, all Wave 3 clusters verified.

---

## Release Checklist (Phase 8)

### 1. Pre-release setup (one-time)

#### 1.1 Signing configuration

Create `android-native/key.properties` (gitignored) with your release keystore:

```properties
storeFile=../keystore.jks
storePassword=<your-store-password>
keyAlias=<your-key-alias>
keyPassword=<your-key-password>
```

The build system automatically loads and uses this for release builds.

#### 1.2 Firebase setup

Generate `google-services.json` for the production app ID:

```bash
cd android-native
npx firebase-tools apps:sdkconfig ANDROID com.ravikisan.platform > app/google-services.json
# File is gitignored and not committed
```

This enables FCM, Crashlytics, and Analytics for the release build.

#### 1.3 App Links verification

After generating the release keystore, extract the SHA-256 fingerprint:

```bash
keytool -list -v -keystore ../keystore.jks -alias <key-alias>
```

Provide this fingerprint to the backend team to publish at:
```
https://harindrasah.com.np/.well-known/assetlinks.json
```

Format (one entry per line):
```json
[{
  "relation": ["delegate_permission/common.handle_all_urls"],
  "target": {
    "namespace": "android_app",
    "package_name": "com.ravikisan.platform",
    "sha256_cert_fingerprints": ["<SHA-256-fingerprint>"]
  }
}]
```

Verification:
```bash
adb shell pm verify-app-links --re-verify com.ravikisan.platform
adb shell pm get-app-links com.ravikisan.platform
# Should show "verified" for the web domain
```

---

### 2. Version management

**Current state:**
- `versionCode: 22` (above legacy TWA's highest, confirmed via Play Console)
- `versionName: 2.0.0`

**For each release:**
1. Increment `versionCode` by 1 (monotonic, never decrease)
2. Update `versionName` to match your release scheme (semver)
3. Update `docs/guides/android-native-STATUS.md` §8 with release notes
4. Commit to `main` after `npm run check:all` passes

Example for the next release:
```kotlin
// android-native/app/build.gradle.kts
versionCode = 23  // ← increment
versionName = "2.0.1"  // ← update
```

---

### 3. Build release bundle

```bash
cd android-native

# Clean build (recommended)
JAVA_HOME="C:/Users/ASUS/.bubblewrap/jdk-17" ./gradlew.bat clean

# Build the release App Bundle (requires signing config from step 1.1)
JAVA_HOME="C:/Users/ASUS/.Desktop/jdk-17" ./gradlew.bat bundleRelease

# Output: app/build/outputs/bundle/release/app-release.aab
```

**Troubleshooting:**
- `Keystore not found`: Ensure `key.properties` is present and paths are correct
- `Signing error`: Check passwords and key alias match
- `Build failed with APG`: Run `./gradlew.bat --stop` then retry

---

### 4. Upload to Play Console

#### 4.1 Test track (internal testing)

1. Go to Play Console → Ravikisan app → Internal testing track
2. Create new release → Upload `app-release.aab`
3. Add release notes (internal testers only see these)
4. Review and publish to internal track
5. Install on physical device or emulator via Play Console UI
6. Run through critical paths:
   - Login / signup (Firebase Auth)
   - Load class notes (syllabus, theory, practice)
   - Run mock exam (offline capable)
   - Chat with Veer (SSE, Firebase)
   - Play offline (airplane mode)
   - Check crash reports (Firebase Crashlytics)

#### 4.2 Closed testing (beta)

After internal testing passes:
1. Promote from internal → closed testing track
2. Invite a small group (10–50 testers)
3. Monitor for 48h: crash rate, ANRs, performance
4. Check Firebase Crashlytics for new issues
5. If stable, proceed to staging rollout

#### 4.3 Production staged rollout

1. Promote from closed → production track
2. Set rollout percentage: **10% → 50% → 100%** (over 3–5 days)
3. Monitor each step:
   - Firebase Crashlytics crash-free rate (target: >99%)
   - Play Console vitals (ANR rate <0.5%, crash rate <0.1%)
   - Backend logs for 500 errors (monitor `/api/*` latency)
4. If metrics degrade, **roll back** (use previous version code)

---

### 5. Data safety form

Play Console requires a "Data Safety" form. Use this checklist:

| Data type | Collected? | Required? | Shared? | Encrypted? |
|-----------|-----------|----------|---------|-----------|
| Account info (email, name) | ✅ Yes | ✅ Required | ❌ No | ✅ TLS |
| Academic progress | ✅ Yes | ⚠️ Optional | ❌ No | ✅ TLS |
| Chat history | ✅ Yes | ⚠️ Optional | ❌ No | ✅ Firestore |
| FCM token | ✅ Yes | ✅ Required | ✅ Firebase | ✅ TLS |
| Crash logs | ✅ Yes | ⚠️ Optional | ✅ Firebase | ✅ TLS |

**Form answers:**
- Does your app request or collect personal data? **Yes**
- Does your app collect or use any of the listed data types? **Yes** (account, progress, chat)
- Is the user data encrypted in transit? **Yes** (all HTTPS)
- Is the user data encrypted at rest? **Partial** (Firestore, device-local Room DB)
- Do you share user data with third parties? **No** (data stays on-device or in our systems)

---

### 6. Store listing preparation

#### 6.1 Screenshots

Required aspect ratios:
- **Phone (5.5"):** 1080×1920 (vertical)
- **7" tablet:** 1600×2560 (vertical)
- **10" tablet:** 2560×3840 (vertical)

Recommended 2–5 screenshots per device type, highlighting:
1. Login / onboarding flow
2. Class notes reader (theory + formulas)
3. Mock exam or practice quiz
4. Verner AI tutor chat
5. Offline capability / progress tracking

#### 6.2 Graphics

- **Feature graphic:** 1024×500 px (required)
- **App icon:** 512×512 px (required)
- **Promo graphics:** optional, same branding

Ensure all graphics include the Ravikisan logo and use the brand color palette.

#### 6.3 Short description (80 chars)

```
Complete NEB study platform for Class 11 & 12 — notes, practice, AI tutor
```

#### 6.4 Full description (4000 chars)

```
Ravikisan is a complete study companion for NEB Class 11 and 12 students.

Features:
• 696 syllabus topics with theory, formulas, and worked examples
• Past year questions (PYQs) from NEB entrance exams
• Mock exams with real OMR and scoring
• Verner AI tutor — instant help on any topic
• Study planner with smart recommendations
• Offline access — download notes to study anywhere
• Progress tracking and analytics
• Community Q&A space

Study materials:
• Physics, Chemistry, Biology (science stream)
• Mathematics, English (all streams)
• Nepali language companion

Compatible with:
• Android 12 and later
• Phone and tablet

Built with modern technology and optimized for learning.
```

---

### 7. Legacy app handling

**Option A (recommended for Phase 8):** Keep both published
- Native app: production `com.ravikisan.platform` (new)
- Legacy TWA: continue at current `com.ravikisan.platform` (old ID, stays in git)
- Backend: shared for both clients

**Option B (Phase 9+):** Migrate all to native
- Retire legacy TWA from Play Store
- Redirect Play listing to native app
- Decommission TWA codebase (after owner confirms no active users)

For Phase 8, **recommend Option A** until 2–4 weeks of production stability.

---

### 8. Rollback procedure

If production release becomes unstable:

```bash
# Revert version code and restart internal testing
# Step 1: bump versionCode back to previous
# Step 2: build a new aab
# Step 3: upload to internal testing track
# Step 4: promote to production with 100% rollout (overrides the broken version)
```

Play Console will serve the new (reverted) version to all users. Existing installs auto-update within 24h.

---

### 9. Monitoring post-release

**First 48 hours (critical):**
- Firebase Crashlytics: watch crash-free sessions (target: >99%)
- Play Console Vitals: ANR rate <0.5%, crash rate <0.1%
- Backend logs: search for HTTP 500 errors, spike in latency
- User reviews: check for immediate complaints

**Ongoing:**
- Weekly Crashlytics report (prioritize native-specific issues)
- Monitor `/api/mobile/*` endpoints for errors (Agent 2 owns these)
- Collect user feedback via Play Store reviews
- Plan hotfixes for critical issues within 24–48h

---

### 10. Contact & escalation

| Issue | Contact |
|-------|---------|
| Backend API errors | Backend team (`backend/src/api/mobile/*`) |
| Firebase config | Firebase Console, service account key |
| Play Store listing | Play Console, store listing section |
| Signing / APK issues | Local development (key.properties, keystore) |
| Feature feedback | Product team (owner approval for scope changes) |

---

## Appendix: CI/CD (automated testing)

**Current state:**
- `npm run check` runs `native-parity-check` ✅
- Gradle unit tests run on every commit (via Gradle, not GitHub Actions yet)
- Release builds (bundleRelease) are manual (owner responsibility)

**Recommended CI additions (Phase 9):**
- GitHub Actions: `android-native-release` workflow
  - Trigger on tag `release/v*`
  - Build release bundle (signing key from secrets)
  - Run lint, unit tests, integration tests
  - Upload to Play Console internal testing track (via Gradle Play Publisher plugin)
  - Post build result to Slack

```yaml
# .github/workflows/android-native-release.yml (placeholder)
name: Native app release build

on:
  push:
    tags:
      - 'release/v*'

jobs:
  build-and-upload:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Set up JDK 17
        uses: actions/setup-java@v4
        with:
          java-version: '17'
          distribution: 'temurin'
      - name: Build release bundle
        run: cd android-native && ./gradlew bundleRelease
      - name: Upload to Play Console (internal testing)
        run: # (via Gradle Play Publisher plugin + secret: PLAY_CONSOLE_CREDENTIALS)
```

---

## Summary

1. ✅ **Wave 3 complete** — 128 sections live, all tests passing
2. ⚠️ **Phase 8 blocked** — requires owner approval and signing key setup
3. 🚀 **Ready for release** — follow the checklist above
4. 📊 **Monitor production** — Crashlytics + Play Vitals for first 48h
5. 🔄 **Staged rollout** — 10% → 50% → 100% over 3–5 days

**Next steps (owner decides):**
- Approve Phase 8 promotion
- Set up signing key and Firebase config
- Run internal testing
- Staged rollout to production

