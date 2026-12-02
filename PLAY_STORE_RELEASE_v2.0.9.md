# Play Store Release v2.0.9 - Upload Instructions

## Current Build Status
- versionCode: 42
- versionName: 2.0.9
- Build: Release AAB ready
- Signing: Configured with upload keystore

## Play Store Upload Steps

### Step 1: Go to Google Play Console
1. Visit: https://play.google.com/console
2. Select your app: "Ravikisan"
3. Go to: Release → Production (or Testing → Internal testing for beta)

### Step 2: Create New Release
1. Click: "Create new release"
2. Upload AAB:
   - Browse: android-native/app/build/outputs/bundle/release/app-release.aab
   - Wait for validation (~1-2 minutes)

### Step 3: Add Release Notes
1. In "Release notes (English - United States)":

**What's New in v2.0.9:**

✨ **Major Features:**
- Google Sign-In support - Continue with Google
- Enhanced notification system with 7 notification types
- All 8 screens fully implemented (Home, Notes, Quiz, Practice, etc.)
- Responsive error handling across all screens
- Improved mobile UI with larger header (better touch targets)

🔧 **Technical:**
- Firebase authentication and push notifications
- Offline support with database caching
- Better error states with retry buttons
- Complete feature parity with website

📱 **What's Fixed:**
- "Couldn't reach the server" error handling improved
- All screens now load data properly
- Better error messages and retry options

---

### Step 4: Review & Publish
1. Verify: App version shows v2.0.9 (versionCode 42)
2. Check: Supported devices (Android 12+, minSdk 30)
3. Review: Permissions are correct
4. Click: "Review release"
5. Click: "Publish to production" (or internal testing)

### Step 5: Monitor Rollout
1. Set rollout percentage:
   - Option A: 100% (immediate full release)
   - Option B: Staged (10% → 50% → 100% over 1 week)
2. Monitor Firebase Crashlytics for crashes
3. Watch Play Console vitals:
   - Crash rate should be < 0.1%
   - ANR rate should be < 0.5%

---

## Alternative: Upload via Command Line (gcloud)

If you have Google Cloud SDK installed:

\\\ash
# Authenticate
gcloud auth login

# Upload bundle
gcloud play release --bundle=android-native/app/build/outputs/bundle/release/app-release.aab --track=internal

# Or to production:
gcloud play release --bundle=android-native/app/build/outputs/bundle/release/app-release.aab --track=production
\\\

---

## Checklist Before Publishing

- [ ] versionCode incremented (42 from previous)
- [ ] versionName updated (2.0.9)
- [ ] Release notes added
- [ ] AAB file uploaded successfully
- [ ] No validation errors
- [ ] Supported devices reviewed
- [ ] Privacy policy accessible
- [ ] Data safety questionnaire completed
- [ ] Screenshots updated (optional)
- [ ] Store listing updated (if needed)

---

## Post-Release Monitoring

After publishing, monitor:

1. **Firebase Crashlytics**
   - Crash-free sessions
   - Top crashes
   - Affected users

2. **Play Console Vitals**
   - Crash rate
   - ANR rate
   - Performance metrics

3. **User Reviews**
   - Check for negative ratings
   - Response to user issues

4. **Backend Logs**
   - API error rates
   - New user signups
   - Feature adoption

---

## Rollback Plan (if issues)

If issues occur after release:

1. Identify the problem in Firebase/Play Console
2. Fix in code (bump version to 2.0.10)
3. Build new AAB
4. Upload with higher versionCode (43)
5. Publish as new release (overrides broken version)
6. Users auto-update within 24 hours

---

**You are now ready to release v2.0.9 to Google Play Store!**
