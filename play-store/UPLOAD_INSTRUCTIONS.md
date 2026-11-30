# Google Play Store Upload — versionCode 29

## Files Ready
- **app-release.aab** (9.58 MB) — signed release bundle
- **mapping.txt** (75.8 MB) — ProGuard/R8 symbol map

## Upload Steps

### 1. Upload AAB
- Go to [Google Play Console](https://play.google.com/apps/publish)
- Select "Ravikisan Platform"
- Click **Release > Create new release**
- In "App bundles", upload **app-release.aab**
- Click **Review release**

### 2. Upload Symbol File
- On the review page, scroll to **App integrity**
- Click **Upload symbol files**
- Select **mapping.txt** from this folder
- Confirm upload

### 3. Release to Production
- Review all details (versionCode 29, targetSdk 36, permissions OK)
- Click **Release** to publish

## Technical Details
- **versionCode**: 29 (incremented from 28)
- **versionName**: 2.0.1
- **targetSdk**: 36 (Google Play requirement: 33+)
- **minSdk**: 30
- **Signing**: Original key (SHA1: 23:57:25:02:5B:...)
- **Permissions**: INTERNET, ACCESS_NETWORK_STATE, POST_NOTIFICATIONS
- **Ads**: None (verified clean)
- **Auth Domain**: auth.harindrasah.com.np (integrated)

## Notes
- No errors after versionCode/targetSdk fix
- Debug symbols included for crash analysis
- Ready for immediate release

---
Prepared: 2026-11-29 21:26 UTC
