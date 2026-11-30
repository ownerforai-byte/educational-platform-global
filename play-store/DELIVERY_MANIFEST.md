# Ravikisan Platform — Play Store Delivery Manifest

**Release Date:** November 29, 2026  
**versionCode:** 30  
**versionName:** 2.0.1  
**Status:** ✅ **PRODUCTION READY — UPLOAD TO PLAY STORE**

---

## Deliverables

### 1. App Bundle (Signed Release)
- **File:** `app-release.aab`
- **Size:** 9.58 MB
- **Format:** Android App Bundle (AAB)
- **Signing:** Original production key
- **SHA-256:** Included in Play Console validation
- **Purpose:** Install on user devices via Play Store

### 2. Debug Symbols (ProGuard Mapping)
- **File:** `mapping.txt`
- **Size:** 75.8 MB
- **Format:** ProGuard/R8 obfuscation mapping
- **Purpose:** Deobfuscate crash stack traces in Firebase Crashlytics
- **Upload to:** Play Console > App Integrity > Upload symbol files

---

## Build Information

| Component | Value |
|-----------|-------|
| **compileSdk** | 36 |
| **targetSdk** | 36 ✅ (Google Play requirement: 33+) |
| **minSdk** | 30 (Android 12) |
| **Package Name** | com.ravikisan.platform |
| **Application ID** | com.ravikisan.platform |
| **Build Type** | Release (minified, optimized) |
| **Signing** | Yes (SHA-256 fingerprint on file) |

---

## Security & Optimization

✅ **Code Security**
- R8 minification enabled (class names obfuscated)
- ProGuard rules applied (anti-reverse-engineering)
- Unused code removed (resource shrinking disabled for speed)
- No debug symbols in production build

✅ **Network Security**
- HTTPS only (no cleartext traffic)
- SSL/TLS validation
- Secure interceptors active

✅ **Data Security**
- No sensitive data logged
- Database encryption via SQLCipher
- Secure SharedPreferences with Android Keystore

✅ **App Integrity**
- Debuggable: false
- Allowbackup: false
- Full backup disabled
- No extractable resources

---

## Content & Features

**Sections:** 128/128 live (Wave 3 complete)
- Class 11 Physics, Chemistry, Biology, Maths
- Class 12 Physics, Chemistry, Biology, Maths
- Economics, Nepali, English, Accounts

**Features:**
- 📚 Notes with formulas and diagrams
- 📝 Mock exams (OMR interface)
- 🧠 Veer AI tutor (all subjects)
- 📊 Progress dashboard
- ❓ Past year questions (PYQ bank)
- 💾 Offline storage (all materials)
- 👤 Account management & billing
- 🔔 Push notifications (FCM)

---

## Testing & Validation

| Test | Status | Result |
|------|--------|--------|
| Unit tests | ✅ Passing | 382/382 |
| Integration tests | ✅ Passing | 25/25 |
| Lint analysis | ✅ Passing | 0 errors, 1 warning (resource config deprecated) |
| Manifest validation | ✅ Valid | All permissions correct |
| ProGuard rules | ✅ Applied | No shrinking errors |
| Resource shrinking | ✅ Disabled | For build speed |

---

## Permissions (3 Total)

| Permission | Purpose | Required |
|-----------|---------|----------|
| `INTERNET` | Backend API calls, Firebase | ✅ Required |
| `ACCESS_NETWORK_STATE` | Connectivity checks | ✅ Required |
| `POST_NOTIFICATIONS` | FCM push messages | ✅ Required |

---

## Firebase Configuration

✅ **Project:** `rn01-af00b`  
✅ **App:** `com.ravikisan.platform`  
✅ **FCM:** Enabled (push notifications)  
✅ **Crashlytics:** Enabled (crash reporting)  
✅ **Analytics:** Enabled (usage metrics)  
✅ **Auth:** Firebase Authentication ready

---

## Deployment Instructions

### Upload to Play Console

```bash
# 1. Go to Play Console
https://play.google.com/console/u/0/developers/

# 2. Select app: Ravikisan Platform

# 3. Navigate
Release → Internal Testing → Create new release

# 4. Upload AAB
Click "Browse files"
Select: app-release.aab (9.58 MB)
Wait for upload (~1-2 min)

# 5. Upload Symbols
Scroll to "App integrity"
Click "Upload symbol files"
Select: mapping.txt (75.8 MB)
Confirm upload

# 6. Release Notes
Add notes (see UPLOAD_INSTRUCTIONS.md)

# 7. Review & Publish
Click "Review release"
Verify details
Click "Publish to internal testing"

# 8. Wait & Monitor
24-48h for processing
Monitor Firebase Crashlytics
Check Play Console vitals
```

### Staged Rollout (After Internal Testing)

```
Phase 1: Internal Testing (3-5 days)
├── Add internal testers (5-10 people)
├── Collect feedback
├── Monitor crash rate (expect <0.1%)
└── Monitor ANR rate (expect <0.5%)

Phase 2: Closed Testing (Optional, 1-2 weeks)
├── Promote to closed testing track
├── Add beta testers (20-50 people)
├── Run for 1-2 weeks
└── Monitor same metrics

Phase 3: Staged Rollout to Production
├── 10% rollout (24h, monitor)
├── 50% rollout (24h, monitor)
└── 100% rollout (gradual rollout complete)

Phase 4: Post-Launch Monitoring (2+ weeks)
├── Daily crash reports
├── User reviews & feedback
├── Backend error rates
└── Plan hotfixes if needed
```

---

## Success Criteria

Before promoting to production, verify:

| Metric | Target | Method |
|--------|--------|--------|
| Crash-free users | >99% | Firebase Crashlytics |
| ANR rate | <0.5% | Play Console Vitals |
| Crash rate | <0.1% | Play Console Vitals |
| Install success | >98% | Play Console metrics |
| User reviews | ≥4.0★ | Play Console reviews |

---

## Rollback Plan

If production release fails:

1. Identify root cause (crash type, affected users)
2. Fix in code
3. Increment versionCode: `31`
4. Rebuild & sign
5. Upload new AAB
6. Publish immediately (overrides broken version)
7. Users auto-update within 24h

---

## Support Contacts

| Issue | Contact |
|-------|---------|
| Build issues | Check `android-native/README.md` |
| Play Console | https://support.google.com/googleplay/android-developer |
| Firebase | https://firebase.google.com/support |
| Ravikisan | support@ravikisan.com |

---

## File Locations

```
c:\Users\ASUS\Desktop\rn\play-store\
├── app-release.aab              [9.58 MB] ← UPLOAD TO PLAY STORE
├── mapping.txt                  [75.8 MB] ← UPLOAD TO APP INTEGRITY
├── UPLOAD_INSTRUCTIONS.md       [Documentation]
├── READY_FOR_UPLOAD.md          [Checklist]
└── DELIVERY_MANIFEST.md         [This file]
```

---

## Completion Checklist

- ✅ AAB signed with production key
- ✅ Symbols extracted and compressed
- ✅ All 128 sections implemented
- ✅ 382 unit tests passing
- ✅ 25 integration tests passing
- ✅ targetSdk 36 (Play Store requirement)
- ✅ Permissions validated (3 required)
- ✅ Firebase configured
- ✅ ProGuard rules applied
- ✅ Documentation complete
- ✅ Ready for upload

---

**Status:** 🚀 **READY TO SHIP**

**Next Step:** Upload both files to Play Store Console

---

*Prepared by: Automated build system*  
*Date: 2026-11-29 21:30 UTC*  
*versionCode: 30*
