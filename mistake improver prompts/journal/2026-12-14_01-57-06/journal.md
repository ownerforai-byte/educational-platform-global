
## 2026-12-14T01:59:58.450Z - plan

lead subq-savant-latest x2 rounds, helpers: minimaxai/minimax-m3.1-flash, poolside/laguna-xs-2.1

## 2026-12-14T01:59:58.456Z - plan

1. Baseline the tree from the repo root with `git status --porcelain=v1`, `git diff --stat`, and `git diff --check`; correct the reported `ndroid-native/app/build.gradle.kts` entry to `android-native/app/build.gradle.kts` and label each dirty file as intended feature work, mechanical contract churn, or accidental edit before editing anything.
2. Review `android-native/app/build.gradle.kts` first since it gates every Android check: keep dependency/plugin changes only if the in-progress study flow (`android-native/app/src/main/java/com/ravikisan/platform/compose/ui/screens/study/TopicViewModel.kt`, `TopicScreen.kt`, `ChapterDetailScreen.kt`) actually needs them, otherwise revert to reduce the diff.
3. Reconcile the navigation spine across `android-native/app/src/main/java/com/ravikisan/platform/compose/core/contract/RavikishanContent.kt`, `android-native/app/src/main/java/com/ravikisan/platform/compose/navigation/RnNavHost.kt`, `android-native/app/src/main/java/com/ravikisan/platform/compose/ui/components/shell/NavRegistry.kt`, `AppDrawer.kt`, and `AppHeader.kt`: confirm route ids, arguments, labels, and deep links all agree and no contract field was renamed without updating callers.
4. Finish the already-started study feature: complete `android-native/app/src/main/java/com/ravikisan/platform/compose/ui/screens/study/TopicViewModel.kt`, `TopicScreen.kt`, and `ChapterDetailScreen.kt`, wire them from `android-native/app/src/main/java/com/ravikisan/platform/compose/ui/screens/study/CurriculumScreen.kt`, register the routes in `RnNavHost.kt`, and handle loading/error/empty states with no leftover TODOs.
5. Compile checkpoint before further churn: `cd android-native && ./gradlew :app:compileDebugKotlin`, fixing unresolved references first in the study files and `RavikishanContent.kt` since they fan out to the most callers.
6. Sweep the remaining dirty Android screens under `android-native/app/src/main/java/com/ravikisan/platform/compose/ui/screens/` (`HomeScreen.kt`, `SettingsScreen.kt`, `achievements/AchievementsScreen.kt`, `ai/AiSurfaceChrome.kt`, `ai/AiToolsHubScreen.kt`, `ai/AiTutorConsoleScreen.kt`, `ai/VeerChatScreen.kt`, `aiquiz/AiQuizHistoryScreen.kt`, `analytics/AnalyticsScreen.kt`, `auth/LoginScreen.kt`, `auth/WelcomeScreen.kt`, `bookmarks/BookmarksScreen.kt`, `certificates/CertificatesScreen.kt`, `corpus/CorpusScreen.kt`, `corpus/LegendScreen.kt`, `corpus/ManifestBankScreen.kt`, `credits/CreditsScreen.kt`, `dashboard/DashboardScreen.kt`, `downloads/DownloadsScreen.kt`, `exams/ExamHubScreen.kt`, `exams/ExamTrackScreen.kt`, `info/FeaturesScreen.kt`, `info/NativeInfoPages.kt`, `info/PlansScreen.kt`, `knowledge/KnowledgeScreen.kt`, `knowledge/LessonsScreen.kt`, `leaderboard/LeaderboardScreen.kt`, `mockexams/MockExamScreen.kt`, `mynotes/AccessGate.kt`, `mynotes/MyNotesScreen.kt`, `practical/PracticalScreen.kt`, `practicehistory/PracticeHistoryScreen.kt`, `profile/ProfileScreen.kt`, `profileedit/ProfileEditScreen.kt`, `progress/ProgressScreen.kt`, `progress/ProgressSharedUi.kt`, `pyqs/PyqSubjectScreen.kt`, `pyqs/PyqsHubScreen.kt`, `reportcard/ReportCardScreen.kt`, `streaks/StreaksScreen.kt`, `wave2/ChangelogScreen.kt`) for stale constructors, renamed contract fields, and duplicated imports; revert no-op diffs rather than polishing them.
7. Run the Android verification pass: `cd android-native && ./gradlew :app:lintDebug` and `./gradlew :app:testDebugUnitTest`, triaging only failures introduced by the dirty files listed above.
8. Finish the untracked `firebase/functions/src/push-review.ts` and export it from `firebase/functions/src/index.ts`: check idempotency on repeated FCM review payloads, error handling, and that no secrets are inlined; then run `cd firebase/functions && npm run build && npm test` (or the scripts defined in `firebase/functions/package.json`).
9. Verify the frontend edits in `frontend/components/plans/tier-cards.tsx` and `frontend/features/study-plan/components/section-matrix.tsx` render consistently with their data sources, then run `cd frontend && npx tsc --noEmit` and `npm run lint`.
10. Review and complete the untracked `scripts/improver/coordinate.mjs`: validate its CLI arguments and error paths, then run `node --check scripts/improver/coordinate.mjs` plus one dry-run invocation before committing.
11. Check cross-repo contract consistency: if `RavikishanContent.kt` changed shape, update the matching mobile schemas in `backend/src/api/mobile/cluster-e-schemas.ts` or `backend/src/api/contracts/public-schemas.ts` and any typed consumers in `frontend`, then run the relevant backend and frontend type checks.
12. Do a hygiene pass over the full `git diff` plus the untracked `android-native/.../study/ChapterDetailScreen.kt`, `TopicScreen.kt`, `TopicViewModel.kt`, `firebase/functions/src/push-review.ts`, and `scripts/improver/coordinate.mjs` for secrets, debug logging, commented-out code, and build artifacts; re-run `git diff --check` to confirm no whitespace errors.
13. Commit in coherent slices so the tree ends clean: one commit for the Android study flow (untracked study files plus `CurriculumScreen.kt`/`RnNavHost.kt` wiring), one for the mechanical Android screen churn, one for `firebase/functions/src/push-review.ts` with `firebase/functions/src/index.ts`, one for `frontend/components/plans/tier-cards.tsx` and `frontend/features/study-plan/components/section-matrix.tsx`, and one for `scripts/improver/coordinate.mjs`.

(mode: local tree, 55 dirty files considered)

## 2026-12-14T02:03:02.527Z - prompt

lead subq-savant-latest x2 rounds, helpers: minimaxai/minimax-m3.1-flash, poolside/laguna-xs-2.1

## 2026-12-14T02:03:02.533Z - prompt

wrote mistake improver prompts\001-baseline-the-tree-from-the-repo-root-with-git-stat.md

## 2026-12-14T02:09:03.410Z - edit

round 1 failed (subq-savant-latest: empty reply even with a larger budget) - keeping previous draft
