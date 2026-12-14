# Verify Android Native Build Gradle Sync

## Context
The `android-native/app/build.gradle.kts` may have been modified by dirty changes (e.g., dependency upgrades, version bumps). Need to ensure it compiles, Gradle syncs, and no version conflicts remain.

## Files to Inspect
- `android-native/app/build.gradle.kts`
- `android-native/gradle/libs.versions.toml` (if present)
- `android-native/settings.gradle.kts`
- Any `build.gradle.kts` in `android-native/` subprojects

## Change Wanted
1. Run `./gradlew :app:compileDebugKotlin` (or `./gradlew :app:assembleDebug`) to verify compilation.
2. If sync fails, inspect dependency resolution reports (`./gradlew :app:dependencies`) and fix version conflicts in `libs.versions.toml` or `build.gradle.kts`.
3. Ensure all plugins and libraries use compatible versions (Kotlin, AGP, Compose, etc.).
4. Commit only the minimal fixes needed for a clean sync.

## Non-Goals
- Do not refactor build logic or add new features.
- Do not upgrade dependencies beyond what’s required to resolve conflicts.
- Do not modify unrelated modules.

## Acceptance Check
```bash
npm run check
```
Must pass with zero Gradle sync/compile errors.
