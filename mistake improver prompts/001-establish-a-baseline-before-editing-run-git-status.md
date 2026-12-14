# Task: Record an Android-shell baseline before any edit

## Context
The next edits touch the Android navigation/shell layer and its contracts, so we first need a truthful baseline: what is dirty in the worktree, how the four target files differ from `HEAD`, and the complete list of Kotlin compile errors the app module produces today. Every later change is judged against this record. Report what is actually there, not what we expect.

## Files to inspect (exact paths)
- `android-native/app/build.gradle.kts`
- `android-native/app/src/main/java/com/ravikisan/platform/compose/navigation/RnNavHost.kt`
- `android-native/app/src/main/java/com/ravikisan/platform/compose/ui/components/shell/NavRegistry.kt`
- `android-native/app/src/main/java/com/ravikisan/platform/compose/core/contract/RavikishanContent.kt`

Verify each with `test -f`; record a missing path as missing instead of substituting a similar one. Only open adjacent files if the compiler names them: `Contracts.kt`, `MobileHome.kt`, `MobileBanks.kt`, `MobileNotes.kt`, `MobilePracticeCommunity.kt`, `AiClusterContracts.kt`, `ClusterEContracts.kt`, `CorpusContracts.kt`, `DiagramContracts.kt` (all under `android-native/app/src/main/java/com/ravikisan/platform/compose/core/contract/`) and `android-native/app/src/main/java/com/ravikisan/platform/compose/core/SecurityContract.kt`. Never invent a path.

## Change wanted
No source change. The deliverable is a baseline record containing four artifacts: verbatim `git status --short`, the targeted diff, the resolution of the truncated `ndroid-native/...
