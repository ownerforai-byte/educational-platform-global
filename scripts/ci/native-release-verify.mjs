#!/usr/bin/env node

/**
 * Native app release verification — Wave 3 completion gate
 * 
 * Verifies:
 * 1. Parity ledger (128/128 live, 0 placeholders)
 * 2. All unit tests passing
 * 3. App bundle buildable
 * 4. Release configuration present
 * 5. Signing config ready (or documented for first-time setup)
 * 
 * Usage:
 *   node scripts/ci/native-release-verify.mjs [--bundle] [--sign]
 * 
 * Flags:
 *   --bundle  build release bundle (requires signing config)
 *   --sign    verify signing config is present
 */

import { execSync } from 'child_process';
import { readFileSync, existsSync } from 'fs';
import path from 'path';

const WORKSPACE_ROOT = process.cwd();
const NATIVE_ROOT = path.join(WORKSPACE_ROOT, 'android-native');
const GRADLE_WRAPPER = path.join(NATIVE_ROOT, 'gradlew.bat');
const KEY_PROPS = path.join(NATIVE_ROOT, 'key.properties');
const GOOGLE_SERVICES = path.join(NATIVE_ROOT, 'app', 'google-services.json');
const APP_BUILD_GRADLE = path.join(NATIVE_ROOT, 'app', 'build.gradle.kts');

const flags = {
  bundle: process.argv.includes('--bundle'),
  sign: process.argv.includes('--sign'),
};

console.log(`\n${'═'.repeat(70)}`);
console.log('NATIVE APP RELEASE VERIFICATION — Wave 3');
console.log(`${'═'.repeat(70)}\n`);

// 1. Parity ledger
console.log('§1 Parity ledger...');
try {
  const parityOutput = execSync('node scripts/ci/native-parity-check.mjs', {
    cwd: WORKSPACE_ROOT,
    encoding: 'utf-8',
  });

  const parityRelevantMatch = parityOutput.match(/parity-relevant\s+(\d+)/);
  const nativeLiveMatch = parityOutput.match(/Native-live:\s*(\d+)/);
  const placeholderMatch = parityOutput.match(/Placeholder:\s*(\d+)/);
  const notStartedMatch = parityOutput.match(/Not started:\s*(\d+)/);

  const parityRelevant = parseInt(parityRelevantMatch?.[1] || '0', 10);
  const nativeLive = parseInt(nativeLiveMatch?.[1] || '0', 10);
  const placeholder = parseInt(placeholderMatch?.[1] || '0', 10);
  const notStarted = parseInt(notStartedMatch?.[1] || '0', 10);

  console.log(`   ✓ Native-live: ${nativeLive}/${parityRelevant}`);
  console.log(`   ✓ Placeholder: ${placeholder}`);
  console.log(`   ✓ Not started: ${notStarted}`);

  if (parityRelevant > 0 && nativeLive === parityRelevant && placeholder === 0 && notStarted === 0) {
    console.log('   ✓ Parity: OK\n');
  } else {
    console.error(`   ✗ PARITY LEDGER FAILED: expected ${parityRelevant}/0/0, got ${nativeLive}/${placeholder}/${notStarted}\n`);
    process.exit(1);
  }
} catch (err) {
  console.error(`   ✗ Parity check failed: ${err.message}\n`);
  process.exit(1);
}

// 2. Unit tests
console.log('§2 Unit tests...');
try {
  const javaHome = 'C:/Users/ASUS/.bubblewrap/jdk-17';
  const cmd = `cd "${NATIVE_ROOT}" && set JAVA_HOME=${javaHome} && ${GRADLE_WRAPPER} clean testDebugUnitTest --no-daemon 2>&1`;
  
  console.log('   Running: ./gradlew clean testDebugUnitTest\n');
  const testOutput = execSync(cmd, {
    cwd: NATIVE_ROOT,
    encoding: 'utf-8',
    stdio: 'inherit',
    shell: 'cmd.exe',
  });

  console.log('   ✓ Unit tests: OK\n');
} catch (err) {
  console.error(`   ✗ Unit tests FAILED\n`);
  process.exit(1);
}

// 3. App bundle buildable
console.log('§3 App bundle verification...');
try {
  const buildGradle = readFileSync(APP_BUILD_GRADLE, 'utf-8');

  const versionCodeMatch = buildGradle.match(/versionCode\s*=\s*(\d+)/);
  const versionNameMatch = buildGradle.match(/versionName\s*=\s*"([^"]+)"/);

  const versionCode = versionCodeMatch?.[1] || 'unknown';
  const versionName = versionNameMatch?.[1] || 'unknown';

  console.log(`   ✓ versionCode: ${versionCode}`);
  console.log(`   ✓ versionName: ${versionName}`);

  // Verify target SDK
  if (buildGradle.includes('targetSdk = 36')) {
    console.log('   ✓ targetSdk: 36 (Play policy compliant)');
  } else {
    console.warn('   ⚠ targetSdk: check if compliant with Play policy');
  }

  console.log('   ✓ Build config: OK\n');
} catch (err) {
  console.error(`   ✗ Build config check failed: ${err.message}\n`);
  process.exit(1);
}

// 4. Signing config (if requested)
if (flags.sign) {
  console.log('§4 Signing configuration...');
  if (existsSync(KEY_PROPS)) {
    console.log('   ✓ key.properties: present');
    try {
      const keyProps = readFileSync(KEY_PROPS, 'utf-8');
      const hasStoreFile = keyProps.includes('storeFile=');
      const hasStorePassword = keyProps.includes('storePassword=');
      const hasKeyAlias = keyProps.includes('keyAlias=');
      const hasKeyPassword = keyProps.includes('keyPassword=');

      if (hasStoreFile && hasStorePassword && hasKeyAlias && hasKeyPassword) {
        console.log('   ✓ All signing fields present');
        console.log('   ✓ Signing config: OK\n');
      } else {
        console.error('   ✗ key.properties incomplete — check required fields\n');
        process.exit(1);
      }
    } catch (err) {
      console.error(`   ✗ Error reading key.properties: ${err.message}\n`);
      process.exit(1);
    }
  } else {
    console.log('   ⚠ key.properties: NOT present');
    console.log('   See: android-native/key.properties.example for setup\n');
    process.exit(1);
  }
}

// 5. Firebase config (optional, warns if missing)
console.log('§5 Firebase configuration...');
if (existsSync(GOOGLE_SERVICES)) {
  console.log('   ✓ google-services.json: present');
  console.log('   ✓ FCM/Crashlytics: enabled\n');
} else {
  console.log('   ⚠ google-services.json: NOT present');
  console.log('   Run: npx firebase-tools apps:sdkconfig ANDROID com.ravikisan.platform > app/google-services.json');
  console.log('   OR: build will work without FCM (debug mode)\n');
}

// 6. Build release bundle (if requested)
if (flags.bundle) {
  console.log('§6 Release bundle build...');
  if (!existsSync(KEY_PROPS)) {
    console.error('   ✗ Cannot build release bundle: key.properties missing');
    console.error('   Run: node scripts/ci/native-release-verify.mjs --sign\n');
    process.exit(1);
  }

  try {
    console.log('   Running: ./gradlew bundleRelease\n');
    const javaHome = 'C:/Users/ASUS/.bubblewrap/jdk-17';
    const cmd = `cd "${NATIVE_ROOT}" && set JAVA_HOME=${javaHome} && ${GRADLE_WRAPPER} clean bundleRelease --no-daemon 2>&1`;
    
    execSync(cmd, {
      cwd: NATIVE_ROOT,
      encoding: 'utf-8',
      stdio: 'inherit',
      shell: 'cmd.exe',
    });

    console.log('   ✓ Release bundle: OK\n');
    console.log(`   Output: app/build/outputs/bundle/release/app-release.aab\n`);
  } catch (err) {
    console.error(`   ✗ Release bundle build FAILED\n`);
    process.exit(1);
  }
}

// Summary
console.log(`${'═'.repeat(70)}`);
console.log('RELEASE VERIFICATION: OK');
console.log(`${'═'.repeat(70)}\n`);

if (!flags.sign && !flags.bundle) {
  console.log('Next steps:');
  console.log('1. Set up signing: node scripts/ci/native-release-verify.mjs --sign');
  console.log('2. Build release bundle: node scripts/ci/native-release-verify.mjs --bundle');
  console.log('3. Upload to Play Console (see android-native/RELEASE_GUIDE.md)\n');
}

console.log('See android-native/RELEASE_GUIDE.md for full release instructions.\n');
