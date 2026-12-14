
## 2026-12-14T02:11:21.344Z - plan

lead subq-savant-1.4 x2 rounds, helpers: minimaxai/minimax-m3.1-flash, poolside/laguna-xs-2.1

## 2026-12-14T02:11:21.363Z - plan

1. Capture a measurable baseline before touching anything: from the repo root run `git status --porcelain=v1`, `git diff --stat`, then `cd android-native && ./gradlew :app:compileDebugKotlin --console=plain` (expect failures), `cd ../firebase/functions && npx tsc --noEmit`, and `cd ../../frontend && npx tsc --noEmit`; save each error list so later steps can prove the list only shrinks.
2. Fix the shared contract first, because most dirty files depend on it: inspect `git diff android-native/app/src/main/java/com/ravikisan/platform/compose/core/contract/RavikishanContent.kt`, list removed/renamed symbols, then use `rg -n '<symbol>' android-native/app/src/main/java/com/ravikisan/platform/compose/` to repair all affected screens (HomeScreen.kt through wave2/ChangelogScreen.kt) by symbol in one sweep instead of file by file.
3. Finish the untracked study feature against existing patterns rather than new abstractions: complete `android-native/app/src/main/java/com/ravikisan/platform/compose/ui/screens/study/TopicViewModel.kt` (sealed UI state, loading/error/retry, SavedStateHandle args), `TopicScreen.kt` (content, empty, error), and `ChapterDetailScreen.kt` (chapter header, section list, navigation to topics), reusing `data/repository/StudyCache.kt` and `data/repository/SyllabusRepository.kt` and mirroring `StudyUnitScreen.kt`/`StudyUnitViewModel.kt`.
4. Wire the new screens into navigation only after they compile standalone: add ChapterDetail and Topic routes plus typed argument keys in `android-native/app/src/main/java/com/ravikisan/platform/compose/navigation/RnNavHost.kt`, register entries in `ui/components/shell/NavRegistry.kt`, and update labels/back-stack titles in `AppDrawer.kt`, `AppHeader.kt`, and `AppShellViewModel.kt` if the registry is consumed there.
5. Clean up `android-native/app/build.gradle.kts` from its in-progress diff: read `git diff` on it, keep versions in the existing catalog style (`gradle/libs.versions.toml`), drop duplicate or unused dependencies, and keep a new dependency only if `RnNavHost.kt` or the study screens actually import it; then run `./gradlew :app:dependencies` sanity check.
6. Re-run the Android verification loop and fix rather than suppress: `./gradlew :app:compileDebugKotlin`, then `:app:testDebugUnitTest` and `:app:lintDebug`, addressing warnings introduced in `ui/components/shell/` and `ui/screens/study/`; add unit tests for `TopicViewModel.kt` under the existing test source set if one is configured.
7. Finish `firebase/functions/src/push-review.ts`: complete the review handler, validate request payloads, handle missing/invalid FCM tokens, make retries idempotent, and log failures without throwing past the trigger; export it from `firebase/functions/src/index.ts` and verify no duplicate export or trigger name collides with existing functions.
8. Verify the functions package: run `npx tsc --noEmit` and the existing test command in `firebase/functions/`, and if there is an emulator-based test for triggers, add a focused test for the push-review path before moving on.
9. Finish the two frontend in-progress components: `frontend/components/plans/tier-cards.tsx` and `frontend/features/study-plan/components/section-matrix.tsx`, keeping props typed and consistent with their callers, then run the frontend typecheck, lint, and tests and fix regressions rather than adding `any` or ignores.
10. Harden the untracked `scripts/improver/coordinate.mjs`: add argument parsing with a `--dry-run` mode, a usage message for missing inputs, and error handling; run it once in dry-run against a sample input and confirm it is not imported by production bundles or CI deploy paths.
11. Final verification and commit in focused units: re-run `git status`, confirm `ChapterDetailScreen.kt`, `TopicScreen.kt`, `TopicViewModel.kt`, `push-review.ts`, and `coordinate.mjs` are intentional additions, then run the Android build/tests, functions typecheck/tests, and frontend typecheck/tests once more and commit as separate changes (study feature, push review, frontend components, improver script) rather than one mixed commit.

(mode: local tree, 55 dirty files considered)

## 2026-12-14T02:15:35.463Z - prompt

lead subq-savant-1.4 x2 rounds, helpers: minimaxai/minimax-m3.1-flash, poolside/laguna-xs-2.1

## 2026-12-14T02:15:35.470Z - prompt

wrote mistake improver prompts\001-capture-a-measurable-baseline-before-touching-anyt.md

## 2026-12-14T02:18:22.072Z - edit

round 1 failed (subq-savant-1.4: empty reply even with a larger budget) - keeping previous draft
