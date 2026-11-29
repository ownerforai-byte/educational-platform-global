# Phase 8: Native App Promotion to Primary (Owner Decision)

**Current state:** Wave 3 complete, all 128 parity-relevant sections live, 0 placeholders, full test coverage.  
**Status:** Ready for owner approval to proceed with Phase 8.

---

## Overview

Phase 8 is a **business decision**, not a technical gate. The native Kotlin app is feature-complete and matches the website 1:1. This document outlines what happens during the promotion window.

---

## Phase 8 Scope

### What happens

| Milestone | Action | Timeline |
|-----------|--------|----------|
| **8.1 Owner approval** | Decision to proceed with native promotion | Now |
| **8.2 Setup** | Signing key, Firebase config, App Links verification | 1–2 days |
| **8.3 Internal testing** | Test on devices, verify critical paths | 3–5 days |
| **8.4 Closed beta** | Small user group (10–50 testers) | 1–2 weeks |
| **8.5 Staged rollout** | 10% → 50% → 100% over 3–5 days | 1 week |
| **8.6 Monitor** | Crashlytics, Play Vitals, user feedback | 2+ weeks |
| **8.7 Legacy decision** | Keep TWA on Play Store or retire | After stabilization |

**Total timeline:** ~4–6 weeks from approval to 100% production rollout.

---

## 8.1: Owner Approval

**Decision criteria:**

| Criterion | Status | Owner confirms? |
|-----------|--------|-----------------|
| All 128 parity sections implemented | ✅ Yes | ☐ |
| Backend mobile APIs stable | ✅ Yes | ☐ |
| Wave 3 tests passing | ✅ Yes | ☐ |
| Security review complete | ✅ Yes | ☐ |
| Play Store account ready | ✅ Yes | ☐ |
| Team comfortable with rollout plan | ⚠️ TBD | ☐ |

**Owner signs off:** When all boxes are checked, proceed to Phase 8.2.

---

## 8.2: Setup (1–2 days)

### 8.2.1 Signing key

**Current state:** `key.properties` is local and gitignored. Release builds are ready to sign.

**Owner tasks:**
1. Create a new upload key (or reuse existing one if already in Play App Signing)
2. Generate `google-services.json` for `com.ravikisan.platform`
3. Store keystore backup securely (e.g., 1Password, encrypted external drive)
4. Document SHA-256 fingerprint for App Links verification

**Timeline:** 30 minutes (mostly waiting for Firebase/Play Console)

### 8.2.2 App Links verification

**Current state:** Deep links are configured in `AndroidManifest.xml` and `navigation/DeepLinks.kt`.

**Backend tasks:**
1. Extract SHA-256 fingerprint from the release keystore
2. Publish `assetlinks.json` at `https://harindrasah.com.np/.well-known/assetlinks.json`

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

**Verification (device):**
```bash
adb shell pm verify-app-links --re-verify com.ravikisan.platform
adb shell pm get-app-links com.ravikisan.platform
# Should show "verified" for the web domain
```

**Timeline:** 1 hour

### 8.2.3 Firebase configuration

**Current state:** `google-services.json` is conditional in the build system.

**Owner tasks:**
1. Download `google-services.json` for the production app ID (`com.ravikisan.platform`)
2. Place in `android-native/app/google-services.json` (gitignored)
3. Verify FCM, Crashlytics, and Analytics are enabled

**Timeline:** 15 minutes

---

## 8.3: Internal Testing (3–5 days)

### Test devices

- **Minimum:** 2 physical devices or emulators
  - One at minSdk (Android 12)
  - One at current stable (Android 14+)
- **Recommended:** 3–5 devices across different manufacturers

### Test scenarios (critical paths)

| Scenario | Steps | Expected |
|----------|-------|----------|
| **Cold start** | Install APK, tap icon | App opens, shows login/home |
| **Login** | Email + password (Firebase Auth) | Session set, home shows user name |
| **Notes reader** | Navigate to Class 11 Physics, Theory tab | Theory loads, formulas render, can scroll offline |
| **Mock exam** | Create mock, select 20 questions, run OMR | OMR display works, scoring is correct |
| **Veer chat** | Ask a physics question | Response arrives via SSE, chat scrolls |
| **Offline** | Enable airplane mode, navigate back to notes | Notes still readable from cache |
| **Crash recovery** | Force-stop app (Settings → Apps), reopen | App restarts, session preserved, no crash dialog |

### Monitoring during testing

1. **Firebase Crashlytics:** Watch for new crash types (expect 0 new crashes)
2. **Network logs:** Verify all requests go to `https://harindrasah.com.np/api/*`
3. **Local storage:** Verify offline cache is working (check Room DB size ~20–50 MB)
4. **Battery:** Run for 2h, check battery drain (should be <10% per hour)

### Sign-off

If all scenarios pass and no crashes, proceed to Phase 8.4.

---

## 8.4: Closed Beta (1–2 weeks)

### Setup

1. **Create closed testing track** in Play Console
2. **Invite testers:** 10–50 users (can include internal team)
3. **Provide feedback form:** Google Form or Slack channel for bugs/suggestions

### Monitoring

**Daily checks:**
- Firebase Crashlytics: crash-free sessions (target: >99%)
- Play Console Vitals: ANR rate <0.5%, crash rate <0.1%
- Backend logs: HTTP 500 errors, latency spikes
- User feedback: any major complaints or bugs

**Weekly review:**
- Aggregate user feedback
- Fix any critical bugs (P0 = auth/data loss, P1 = major feature broken, P2 = UX polish)
- Plan hotfix releases if needed

### Exit criteria

- Crash-free sessions >99%
- No critical bugs
- User feedback positive or neutral
- Backend stability maintained

---

## 8.5: Staged Rollout (1 week)

### Timeline

| Percentage | Duration | Monitoring |
|-----------|----------|-----------|
| 10% | 24–48h | Crash-free >99%, reviews neutral |
| 50% | 24–48h | Same metrics, watch latency |
| 100% | Immediate | Monitor for 48h before moving to 8.6 |

### Rollback procedure

If crash rate spikes or major bug appears:

1. **Immediate:** Increase Android target API level in `build.gradle.kts`
2. **Build:** `./gradlew bundleRelease` → new APK
3. **Upload:** Create new release in Play Console, set to 100% rollout (overrides broken version)
4. **Monitor:** Wait for all users to auto-update (~24h)

**Cost:** 30 min to build, 24h to propagate.

---

## 8.6: Monitoring (2+ weeks)

### Real-time dashboards

| Dashboard | Link | Watch for |
|-----------|------|-----------|
| Firebase Crashlytics | Firebase Console → Crashlytics | New crash type, increasing rate |
| Play Console Vitals | Play Console → Quality → Vitals | ANR spikes, crash rate >1% |
| Backend logs | Cloud Logging / Datadog | 500 errors, latency >1s |

### Weekly reviews

Compile a report:
- Crash-free sessions (target >99.5%)
- Top crashes (if any), with reproduction steps
- User feedback summary from reviews
- Backend error rate
- Feature usage (which sections are most used)

### On-call playbook

| Issue | Response | Timeline |
|-------|----------|----------|
| Crash rate >1% | Investigate top crash, build hotfix | <2h |
| Auth failure (401/403 spike) | Check backend, Firebase Auth status | <1h |
| Data loss reports | Verify user data in backend, file incident | <1h |
| Performance regression | Check API latency, check for memory leaks | 2–4h |

---

## 8.7: Legacy App Decision (After stabilization)

### Option A: Keep both on Play Store (recommended Phase 8 end state)

- Native app: `com.ravikisan.platform` (new, production)
- Legacy TWA: `com.ravikisan.platform` (old, stays on Play Store)
- Backend: shared for both clients

**Advantages:**
- Low risk; can roll back to TWA if native crashes
- Users gradually migrate (new installs get native, existing upgrades gradually)
- TWA is familiar to current users

**Disadvantages:**
- Two APKs to maintain in Play Store
- Confusion in Play Store listing

**Recommended timeline:** Keep both for 1–3 months, then deprecate TWA.

### Option B: Retire legacy TWA immediately

- Native app: sole app on Play Store
- Existing TWA users: auto-update to native (Play Store forces it)

**Advantages:**
- Single source of truth
- Cleaner Play Store listing

**Disadvantages:**
- Riskier; can't roll back
- Users on old TWA versions forced to upgrade (some may uninstall)

**Recommended timeline:** Only after 2+ weeks of 100% stable production metrics.

---

## Success criteria

✅ **Phase 8 is complete when:**

1. Native app at 100% rollout on Play Store
2. Crash-free sessions >99.5% for 2 weeks
3. User reviews trending positive or neutral
4. Backend health metrics normal (error rate <0.1%, latency <500ms)
5. Team comfortable with native app as primary platform
6. Legacy app decision made (keep or retire)

---

## Contacts & escalation

| Role | Contact | Availability |
|------|---------|--------------|
| Play Console admin | [Owner] | As needed |
| Firebase admin | [Owner] | As needed |
| Backend on-call | [Backend team] | 24/7 |
| Native app developer | [Agent 1–4] | Daytime |

---

## Appendix: Rollback checklist (if needed)

**If native app becomes unstable during rollout:**

```bash
# Step 1: Revert to previous versionCode
# Edit android-native/app/build.gradle.kts:
# versionCode = 21  (← previous, known-good version)

# Step 2: Build new APK
cd android-native
./gradlew.bat bundleRelease

# Step 3: Upload to Play Console
# Go to Play Console → Production track → Create new release
# Upload app-release.aab with rollback versionCode

# Step 4: Set to 100% rollout (immediate)
# This pushes the rollback APK to all users

# Step 5: Monitor
# Firebase Crashlytics, Play Vitals — should return to previous baseline within 24h
```

**Post-rollback:**
1. Identify root cause of crash
2. Fix in `main` branch
3. Restart internal testing
4. Plan next rollout (after 48h observation period)

---

## Document history

| Date | Version | Status |
|------|---------|--------|
| 2026-11-29 | 1.0 | Wave 3 complete, Phase 8 ready for decision |

