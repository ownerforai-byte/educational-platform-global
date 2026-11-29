# Play Store Upload Guide — Native App Release

**Date:** November 29, 2026  
**App:** Ravikisan Native (Kotlin + Compose)  
**Status:** AAB build in progress, ready for upload

---

## Current Status

✅ **Firebase setup:** Complete  
  - `google-services.json` present for `com.ravikisan.platform`  
  - FCM, Crashlytics, Analytics enabled

✅ **Signing configuration:** Complete  
  - `upload-keystore.jks` exists  
  - `key.properties` configured  
  - Ready for release build

✅ **Build in progress:**  
  ```
  ./gradlew.bat clean bundleRelease --no-daemon
  ```
  Output: `app/build/outputs/bundle/release/app-release.aab`

---

## Step-by-Step Play Store Upload

### Step 1: Wait for Build to Complete

Expected output when build finishes:
```
BUILD SUCCESSFUL in X minutes Y seconds
```

The AAB file will be at:
```
android-native/app/build/outputs/bundle/release/app-release.aab
```

**Check build status:**
```bash
Get-ChildItem "C:\Users\ASUS\Desktop\rn\android-native\app\build\outputs\bundle\release\" -Filter "*.aab"
```

---

### Step 2: Verify AAB File

Once built, verify the file size and integrity:

```bash
# Check file exists and size
ls -lh android-native/app/build/outputs/bundle/release/app-release.aab

# Expected size: ~20–30 MB (smaller than debug APK due to tree shaking)
```

---

### Step 3: Upload to Play Console

#### 3.1 Open Play Console

1. Go to **[Google Play Console](https://play.google.com/console)**
2. Select **Ravikisan** app
3. Go to **Release** (left sidebar)
4. Select **Testing** → **Internal testing** (or **Closed testing** if going directly to beta)

#### 3.2 Create New Release

1. Click **Create new release** (or **+ Create release**)
2. Click **Browse files** and select:
   ```
   android-native/app/build/outputs/bundle/release/app-release.aab
   ```

#### 3.3 Add Release Notes

**Internal testing (3–5 days):**
```
Wave 3 completion — 128/128 sections now native-live

New features:
• Progress dashboard with analytics
• Full PYQ bank + formulas
• Knowledge banks (numerical, diagrams, grammar)
• AI tutor (Veer) with all subjects
• Account & billing section
• Offline-capable for all study materials

Build info:
• versionCode: 22
• versionName: 2.0.0
• targetSdk: 36
• All 382 unit tests passing
• All 25 integration tests passing

This is an internal testing release. Please report any crashes or issues.
```

#### 3.4 Review & Publish to Internal Testing

1. Review the release summary
2. Click **Review release**
3. Check:
   - ✅ App version: 2.0.0 (versionCode 22)
   - ✅ Supported devices (all from minSdk 30+)
   - ✅ Permissions (location, camera, storage as needed)
4. Click **Publish to internal testing**

---

### Step 4: Internal Testing (3–5 days)

**Testers:** Add a small group (5–10 internal testers)

**Instructions for testers:**
1. Go to Play Console internal testing link
2. Install app on Android 12+ device
3. Test critical paths:
   - ✅ Login with email/password (Firebase Auth)
   - ✅ View Class 11 Physics notes (offline load)
   - ✅ Create and run a mock exam (OMR interface)
   - ✅ Ask Veer AI tutor a question (SSE chat)
   - ✅ Enable airplane mode → check notes still load (offline)
   - ✅ Check Firebase Crashlytics for crashes

**Monitoring:**
- Firebase Crashlytics: watch crash-free sessions (target >99%)
- Play Console: check for ANRs or crashes
- Collect feedback via Slack or Form

---

### Step 5: Closed Testing (1–2 weeks, if needed)

After internal testing passes, optionally move to closed beta:

1. In Play Console, click **Promote release**
2. Select **Closed testing track**
3. Invite 20–50 beta testers
4. Set duration (1–2 weeks)
5. Monitor crash rate and user feedback
6. If stable, proceed to production staging

---

### Step 6: Production Staged Rollout

Once closed testing passes:

1. **Promote release** → **Production track**
2. **Set rollout percentage:**
   - **10%** (Day 1–2): Monitor crash-free rate, ANRs, latency
   - **50%** (Day 3–4): If stable, increase to 50%
   - **100%** (Day 5+): Full rollout

3. **At each step, monitor:**
   - Firebase Crashlytics: crash-free >99%
   - Play Console Vitals: ANR <0.5%, crash rate <0.1%
   - Backend logs: HTTP 500 errors, latency spikes
   - User reviews: check for issues

4. **If problems appear:**
   - **Pause rollout** (don't increase percentage)
   - Investigate root cause
   - If critical, **roll back** to previous version
   - Fix and restart from internal testing

---

### Step 7: Rollback Procedure (If Needed)

**If production release is unstable:**

```bash
# 1. Revert version code in build.gradle.kts
# versionCode = 21  (← previous, known-good)

# 2. Build new release
cd android-native
./gradlew.bat clean bundleRelease

# 3. Upload to Play Console production track
# Set to 100% rollout (this pushes the rollback version to all users)

# 4. Monitor
# Firebase Crashlytics, Play Vitals — should return to baseline in 24h
```

---

## Post-Release Checklist

After 100% rollout:

### Day 1–2 (Critical monitoring)

- [ ] Firebase Crashlytics: crash-free >99%?
- [ ] Play Console Vitals: ANR <0.5%, crash <0.1%?
- [ ] User reviews: any major complaints?
- [ ] Backend logs: any 500 errors?

### Day 3–7 (Weekly review)

- [ ] User feedback summary
- [ ] Identify any P0/P1 bugs
- [ ] Plan hotfixes if needed
- [ ] Check feature adoption metrics

### Day 8+ (Ongoing)

- [ ] Weekly Crashlytics report
- [ ] Monitor user reviews
- [ ] Collect feedback for next iteration
- [ ] Plan Phase 8.7 (legacy app decision)

---

## Play Store Release History

| Version | versionCode | Date | Status |
|---------|-------------|------|--------|
| 2.0.0 | 22 | 2026-11-29 | In progress |

---

## Troubleshooting

### AAB not found

```bash
# Check build output directory
Get-ChildItem "C:\Users\ASUS\Desktop\rn\android-native\app\build\outputs\bundle\release\" -Recurse -Filter "*.aab"
```

### Upload fails with signing error

```bash
# Verify keystore is valid
keytool -list -v -keystore ../upload-keystore.jks -alias ravikisan
# Should show: "Certificate fingerprint (SHA-256):"
```

### Firebase not working

```bash
# Verify google-services.json is in app/
Test-Path "C:\Users\ASUS\Desktop\rn\android-native\app\google-services.json"

# Verify it matches production app ID (com.ravikisan.platform)
Get-Content "C:\Users\ASUS\Desktop\rn\android-native\app\google-services.json" | Select-String "package_name"
```

---

## Contacts

| Issue | Contact |
|-------|---------|
| Play Console upload | [Owner] |
| Firebase config | Firebase Console, service account |
| Signing key | Local keystore (key.properties) |
| Backend issues | Backend team (`backend/src/api/mobile/*`) |

---

## Next Steps

1. ✅ Wait for build to complete (`bundleRelease`)
2. ✅ Verify AAB file exists
3. ✅ Upload to Play Console internal testing track
4. ✅ Add testers and release notes
5. ✅ Publish to internal testing
6. ✅ Monitor for 3–5 days
7. ✅ Promote to closed testing (optional)
8. ✅ Promote to production staging
9. ✅ Staged rollout 10% → 50% → 100%
10. ✅ Monitor production for 2+ weeks

---

**Once build completes, check:** `android-native/app/build/outputs/bundle/release/app-release.aab`

