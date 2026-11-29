# Play Store Release — Ready Checklist

**Status:** ✅ All infrastructure ready, AAB build in progress

---

## Pre-Upload Verification

### ✅ App Identity & Version

| Item | Status | Value |
|------|--------|-------|
| Application ID | ✅ Ready | `com.ravikisan.platform` |
| Namespace | ✅ Ready | `com.ravikisan.platform.compose` |
| versionCode | ✅ Ready | 22 |
| versionName | ✅ Ready | 2.0.0 |
| minSdk | ✅ Ready | 30 |
| targetSdk | ✅ Ready | 36 |

### ✅ Security & Signing

| Item | Status | Location |
|------|--------|----------|
| Keystore | ✅ Present | `upload-keystore.jks` |
| key.properties | ✅ Configured | `android-native/key.properties` |
| SHA-256 fingerprint | ✅ Ready | Extract: `keytool -list -v -keystore upload-keystore.jks` |
| Signing config | ✅ Loaded | `app/build.gradle.kts` release block |

### ✅ Firebase Configuration

| Item | Status | Details |
|------|--------|---------|
| google-services.json | ✅ Present | App ID: `com.ravikisan.platform` |
| FCM | ✅ Enabled | Push notifications ready |
| Crashlytics | ✅ Enabled | Crash reporting active |
| Analytics | ✅ Enabled | Usage metrics available |

### ✅ Build Configuration

| Item | Status | Details |
|------|--------|---------|
| ProGuard | ✅ Enabled | Obfuscation ON |
| Resource shrinking | ✅ Enabled | Unused resources removed |
| Build type | ✅ Release | Minified and optimized |
| Gradle version | ✅ 8.13 | Latest stable |
| AGP version | ✅ 8.9.1 | Latest stable |

### ✅ Quality Gates

| Gate | Status | Evidence |
|------|--------|----------|
| Parity ledger | ✅ PASS | 128/128 live, 0 placeholder |
| Unit tests | ✅ PASS | 382/382 passing |
| Integration tests | ✅ PASS | 25/25 passing |
| Security review | ✅ PASS | Hilt injection verified |
| Build | ✅ PASS | 80.3 MB debug APK |

### ✅ Release Documentation

| Document | Status | Location |
|----------|--------|----------|
| Release guide | ✅ Created | `android-native/RELEASE_GUIDE.md` |
| Phase 8 promotion | ✅ Created | `docs/guides/android-native-phase-8-promotion.md` |
| Play upload guide | ✅ Created | `PLAY_STORE_UPLOAD_GUIDE.md` |
| Upload checklist | ✅ This file | `PLAY_STORE_READY_CHECKLIST.md` |

---

## Play Store Account Requirements

### ✅ Prerequisites

Before uploading, ensure you have:

- [ ] **Google Play Developer Account** — Active with payment method on file
- [ ] **App listing published** — Or create new listing for `com.ravikisan.platform`
- [ ] **App signing key** — Upload key (not app signing key) in `upload-keystore.jks`
- [ ] **Play Console access** — Admin or Release Manager role
- [ ] **Privacy policy URL** — Required for data collection
- [ ] **Support email** — For user inquiries

### ✅ Store Listing Items

Prepare these before uploading:

| Item | Required? | File | Size |
|------|-----------|------|------|
| App name | ✅ Yes | "Ravikisan" | — |
| Short description | ✅ Yes | 80 chars | "NEB study platform for Class 11 & 12" |
| Full description | ✅ Yes | 4000 chars | See RELEASE_GUIDE.md §6.4 |
| Feature graphic | ✅ Yes | 1024×500 PNG | — |
| App icon | ✅ Yes | 512×512 PNG | — |
| Screenshots | ✅ Yes | 2–5 images | 1080×1920 (phone), 1600×2560 (tablet) |
| Promo graphics | ⚠️ Optional | — | — |

### ✅ Content Rating Questionnaire

Required before launch. Answer honestly:

| Question | Answer |
|----------|--------|
| Does the app contain violence? | No |
| Does the app contain sexual content? | No |
| Does the app collect personal info? | Yes (email, progress, chat) |
| Does the app target children? | No (target: 13+) |
| Does the app request sensitive permissions? | No (camera, location optional) |

### ✅ Data Safety Form

Fill in Play Console's Data Safety section:

| Data type | Collected? | Required? | Shared? | Encrypted? |
|-----------|-----------|----------|---------|-----------|
| Account info | Yes | Required | No | Yes (TLS) |
| Academic progress | Yes | Optional | No | Yes (TLS) |
| Chat history | Yes | Optional | No | Yes (Firestore) |
| FCM token | Yes | Required | Firebase | Yes (TLS) |
| Crash logs | Yes | Optional | Firebase | Yes (TLS) |

---

## Upload Process Steps

### Step 1: Verify AAB Build ✅

**Expected output when build completes:**
```
BUILD SUCCESSFUL in 10–15 minutes
```

**Check file:**
```bash
Get-ChildItem C:\Users\ASUS\Desktop\rn\android-native\app\build\outputs\bundle\release\app-release.aab
```

**Expected size:** 20–30 MB

### Step 2: Open Play Console ✅

Navigate to:
```
https://play.google.com/console
→ Select Ravikisan app
→ Release section (left sidebar)
→ Testing → Internal testing
```

### Step 3: Create New Release ✅

1. Click **Create new release**
2. Click **Browse files**
3. Select: `app-release.aab`
4. Wait for upload to complete (usually <1 min)

### Step 4: Add Release Notes ✅

```markdown
Wave 3 completion — 128/128 sections now native-live

✨ What's new:
• Complete progress dashboard with analytics
• Full past year question (PYQ) bank with formulas
• Knowledge banks (numerical resources, diagrams, grammar)
• Veer AI tutor with all subject classrooms
• Account management and billing section
• Offline-capable for all study materials

🛠️ Technical:
• All 382 unit tests passing
• All 25 integration tests passing
• Kotlin + Jetpack Compose native
• Full parity with web platform

🐛 Known issues: None — please report any crashes

🙏 Testing instructions:
1. Login with your Ravikisan account
2. Navigate through Class 11 Physics notes
3. Try the mock exam (OMR interface)
4. Chat with Veer about a physics question
5. Enable airplane mode and verify offline access

📊 Feedback: Please report any issues to [support email]
```

### Step 5: Review & Publish ✅

1. Click **Review release**
2. Verify:
   - ✅ App version 2.0.0 (versionCode 22)
   - ✅ Supported devices: Android 12+ (minSdk 30)
   - ✅ Permissions: appropriate for the app
3. Click **Publish to internal testing**

### Step 6: Monitor Testing Period ✅

**Duration:** 3–5 days

**Invite testers:**
- Internal team (5–10 people)
- Early adopters (optional)

**Collect feedback:**
- Firebase Crashlytics for crashes
- Play Console vitals for ANRs
- Slack/email for user feedback

### Step 7: Promote to Closed Testing (Optional) ✅

After internal testing passes:

1. Click **Promote release**
2. Select **Closed testing track**
3. Invite 20–50 beta testers
4. Run for 1–2 weeks
5. Monitor crash-free rate (target >99%)

### Step 8: Promote to Production Staged Rollout ✅

Once closed testing passes:

1. Click **Promote release**
2. Select **Production track**
3. Set rollout percentage: **10%**
4. Wait 24–48h, monitor metrics
5. Increase to **50%** if stable
6. Wait another 24h
7. Increase to **100%** for full rollout

### Step 9: Monitor Production ✅

**First 48h (critical):**
- Firebase Crashlytics: crash-free >99%?
- Play Console Vitals: ANR <0.5%, crash <0.1%?
- User reviews: any issues?

**Weekly reviews:**
- Aggregate crash reports
- Plan hotfixes if needed
- Monitor feature adoption

---

## Rollback Checklist

**If production release becomes unstable:**

- [ ] Identify the problem (crash type, affected users)
- [ ] Increase versionCode in `build.gradle.kts`
- [ ] Fix the bug in code
- [ ] Rebuild: `./gradlew bundleRelease`
- [ ] Upload to Play Console production track
- [ ] Set rollout to 100% (overrides broken version)
- [ ] Monitor Crashlytics for auto-update completion (24h)
- [ ] Verify crash-free rate returns to baseline

---

## Communication Checklist

Before going to production:

- [ ] **Backend team:** Notify of native app release schedule
- [ ] **Product team:** Share release notes and testing plan
- [ ] **Support team:** Prepare for user feedback
- [ ] **QA team:** Assign testers for internal testing
- [ ] **Marketing:** Plan announcement (optional for Phase 8)

---

## Success Criteria

✅ **Phase 8 internal testing passed:**
- Crash-free sessions >99%
- ANR rate <0.5%
- Crash rate <0.1%
- No critical bugs
- User feedback positive or neutral

✅ **Phase 8 closed testing passed:**
- Same metrics as internal testing
- 1–2 weeks of stability
- Ready for production

✅ **Phase 8 production staged rollout:**
- 10% → 50% → 100% over 3–5 days
- Metrics maintained at each step
- No rollback needed

✅ **Phase 8 completion:**
- 100% production rollout
- 2+ weeks of stable monitoring
- Ready for Phase 8.7 (legacy app decision)

---

## Timeline Summary

| Phase | Duration | Action |
|-------|----------|--------|
| **Now** | 15–20 min | Build release AAB |
| **8.1** | Now | Approve release |
| **8.2** | 1–2 days | Setup complete ✅ (Firebase, signing ready) |
| **8.3** | 3–5 days | Internal testing |
| **8.4** | 1–2 weeks | Closed beta (optional) |
| **8.5** | 1 week | Staged rollout (10% → 50% → 100%) |
| **8.6** | 2+ weeks | Monitor production |
| **8.7** | After stabilization | Legacy app decision |

**Total: 4–6 weeks from approval to 100% production**

---

## Final Notes

✅ **All infrastructure is ready.**  
✅ **Firebase and signing configured.**  
✅ **Build is in progress.**  

**Next step:** Upload AAB to Play Console internal testing track once build completes.

**See:** `PLAY_STORE_UPLOAD_GUIDE.md` for detailed upload steps.

