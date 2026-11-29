# Play Store Upload — Build Options & Troubleshooting

**Status:** Release bundle build in progress (or troubleshooting)

---

## Option 1: Release Bundle (Recommended for Production)

### Build Status
```bash
./gradlew.bat clean bundleRelease --no-daemon
```

**Expected output:** `app/build/outputs/bundle/release/app-release.aab`

**Timeline:** 15–20 minutes (can take longer on first build due to Gradle cache)

**Verify:**
```bash
Get-ChildItem "C:\Users\ASUS\Desktop\rn\android-native\app\build\outputs\bundle\release\app-release.aab"
```

**Expected size:** 20–30 MB

### Upload to Play Console
1. Go to Play Console → Internal testing
2. Upload `app-release.aab`
3. Add release notes
4. Publish

---

## Option 2: Debug APK (For Quick Testing)

### Build Status
```bash
./gradlew.bat assembleDebug --no-daemon
```

**Expected output:** `app/build/outputs/apk/debug/app-debug.apk`

**Timeline:** 5–10 minutes (faster than release)

**Verify:**
```bash
Get-ChildItem "C:\Users\ASUS\Desktop\rn\android-native\app\build\outputs\apk\debug\app-debug.apk"
```

**Expected size:** 80+ MB

### Use Debug APK for
- ✅ Internal testing on devices
- ✅ Play Console internal testing track (alternative to AAB)
- ✅ Quick verification before full release

### Limitations
- ⚠️ Larger file size (~80 MB vs 20–30 MB AAB)
- ⚠️ Not minified/optimized
- ⚠️ Not recommended for production, but functional for testing

---

## Build Troubleshooting

### Issue 1: Build Takes Too Long (>20 min)

**Cause:** Gradle cache issues, KSP recompiling

**Solution:**
```bash
# Stop all gradle daemons
./gradlew.bat --stop

# Clean build (removes cache)
./gradlew.bat clean

# Try building in smaller steps
./gradlew.bat assembleDebug --no-daemon
# If this works, try:
./gradlew.bat bundleRelease --no-daemon
```

### Issue 2: Signing Error

**Error message:** "Keystore not found" or "Signing failed"

**Solution:**
```bash
# Verify key.properties exists
Test-Path "C:\Users\ASUS\Desktop\rn\android-native\key.properties"

# Verify keystore exists
Test-Path "C:\Users\ASUS\Desktop\rn\android-native\upload-keystore.jks"

# Verify keystore is valid
keytool -list -v -keystore ../upload-keystore.jks -alias ravikisan
# Should show certificate details
```

### Issue 3: Memory Error

**Error message:** "OutOfMemoryError" or "Java heap space"

**Solution:**
```bash
# Check gradle.properties for JVM settings
cat android-native/gradle.properties | grep jvmargs

# If needed, increase memory:
# Edit gradle.properties and change:
# org.gradle.jvmargs=-Xmx1400m -XX:+UseSerialGC ...
# to:
# org.gradle.jvmargs=-Xmx2000m -XX:+UseSerialGC ...
```

### Issue 4: Build Hangs or Times Out

**Cause:** KSP (Kotlin Symbol Processor) getting stuck

**Solution:**
```bash
# Stop all daemons
./gradlew.bat --stop

# Wait 30 seconds
# (optional) Clean gradle cache
# del /s /q %USERPROFILE%\.gradle\caches\8.13

# Try building with explicit in-process strategy
set JAVA_HOME=C:/Users/ASUS/.bubblewrap/jdk-17
./gradlew.bat clean assembleDebug -Pkotlin.compiler.execution.strategy=in-process --no-daemon --max-workers=1
```

---

## Recommended Approach

### For Phase 8 (This Upload)

**Step 1: Try debug APK first** (5–10 min)
```bash
cd android-native
set JAVA_HOME=C:/Users/ASUS/.bubblewrap/jdk-17
./gradlew.bat assembleDebug --no-daemon
```

✅ If successful: Upload debug APK to Play Console internal testing
⏭️ Next: Move to release bundle for production

**Step 2: Build release bundle** (15–20 min, or troubleshoot if stuck)
```bash
./gradlew.bat bundleRelease --no-daemon
```

✅ If successful: Upload AAB to Play Console
⏭️ Next: Proceed with internal testing track

**Step 3: If release bundle fails**, use debug APK
```bash
# Already have debug APK from Step 1
# Can upload that for internal testing
# Plan to fix release build for production release
```

---

## Play Console Upload Paths

### Path A: Using Debug APK (Faster, for testing)

1. Play Console → Internal testing
2. Create new release
3. Upload: `app-debug.apk`
4. Add release notes
5. Publish

**Note:** Debug APK can be used for internal testing to verify app works, but should use AAB for production rollout (more efficient)

### Path B: Using Release Bundle (Recommended)

1. Play Console → Internal testing
2. Create new release
3. Upload: `app-release.aab`
4. Add release notes
5. Publish

**Benefits:**
- Smaller file (~25 MB vs 80 MB)
- Dynamic delivery capable
- Optimized for Play Store
- Production-quality artifact

---

## Status Check Commands

### Check if debug APK was built
```bash
Get-ChildItem "C:\Users\ASUS\Desktop\rn\android-native\app\build\outputs\apk\debug\" -Filter "*.apk"
```

### Check if release bundle was built
```bash
Get-ChildItem "C:\Users\ASUS\Desktop\rn\android-native\app\build\outputs\bundle\release\" -Filter "*.aab"
```

### Check both
```bash
Write-Host "DEBUG APK:"
Get-ChildItem "C:\Users\ASUS\Desktop\rn\android-native\app\build\outputs\apk\debug\app-debug.apk" -ErrorAction SilentlyContinue

Write-Host "RELEASE BUNDLE:"
Get-ChildItem "C:\Users\ASUS\Desktop\rn\android-native\app\build\outputs\bundle\release\app-release.aab" -ErrorAction SilentlyContinue
```

---

## Next Steps

### Immediate
1. ✅ Check if debug APK built successfully
2. ✅ Check if release bundle built successfully
3. ✅ Use whichever is ready

### If debug APK ready
- Upload to Play Console internal testing
- Test on devices
- Plan release bundle for production

### If release bundle ready
- Upload to Play Console internal testing
- Proceed with Phase 8 release plan

### If both ready
- Use release bundle for Play Console upload
- Keep debug APK for local testing

### If neither ready
- Review build logs for errors
- Try troubleshooting steps above
- Contact build support if stuck

---

## Key Files

| File | Location | Size | Use |
|------|----------|------|-----|
| Debug APK | `app/build/outputs/apk/debug/app-debug.apk` | ~80 MB | Testing |
| Release Bundle | `app/build/outputs/bundle/release/app-release.aab` | ~25 MB | Production |
| Signing key | `upload-keystore.jks` | — | Sign both |
| Config | `key.properties` | — | Load credentials |
| Firebase | `app/google-services.json` | — | FCM/Crashlytics |

---

## Play Store Release Timeline

| Phase | APK Type | Timeline |
|-------|----------|----------|
| Internal testing | Debug APK or Release AAB | Use either (AAB preferred) |
| Closed testing | Release AAB | Recommended |
| Production staged | Release AAB | Required |
| Production 100% | Release AAB | Required |

---

## Questions?

**Build issues:** See `android-native/README.md`  
**Signing problems:** See `android-native/RELEASE_GUIDE.md`  
**Upload steps:** See `PLAY_STORE_UPLOAD_GUIDE.md`  
**Phase 8 timeline:** See `docs/guides/android-native-phase-8-promotion.md`

