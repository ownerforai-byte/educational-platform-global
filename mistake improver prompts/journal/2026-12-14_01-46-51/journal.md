
## 2026-12-14T01:51:09.624Z - plan

lead subq-savant-latest x2 rounds, helpers: minimaxai/minimax-m3.1-flash, poolside/laguna-xs-2.1

## 2026-12-14T01:51:09.641Z - plan

1. Checkpoint the dirty tree before editing so every later step is diffable and revertible: `git checkout -b wip/finish-dirty && git add -A && git commit -m 'wip: checkpoint in-progress work'` (this also captures the untracked study screens, firebase/functions/src/push-review.ts and scripts/improver/coordinate.mjs); keep `git diff wip/finish-dirty --stat` as the running checklist of what still needs finishing.
2. Get a baseline error list before changing anything: `cd android-native && ./gradlew :app:compileDebugKotlin --console=plain 2>&1 | tee /tmp/android-baseline.log`, plus `cd firebase/functions && npx tsc --noEmit` and `cd frontend && npx tsc --noEmit`; triage the output into the batches below instead of fixing file-by-file.
3. android-native/app/build.gradle.kts gates all Android work - reconcile Kotlin vs Compose compiler plugin, Firebase BOM, Hilt/KSP and any new dependency the dirty screens reference, then re-run `./gradlew :app:compileDebugKotlin` and confirm the error count dropped rather than changed shape.
4. Stabilize the shared contract android-native/app/src/main/java/com/ravikisan/platform/compose/core/contract/RavikishanContent.kt: settle the models/keys it exposes, compile the module, and fix the call sites it breaks across ui/screens/ before touching individual screens (dozens of dirty screens read from it).
5. Finish the shell/navigation layer as one unit: android-native/.../ui/components/shell/NavRegistry.kt, RnNavHost.kt, AppHeader.kt, AppDrawer.kt - make routes registry-driven, delete dead entries, and verify every route referenced in RnNavHost.kt resolves to an existing composable (the study screens in the next step are the likely missing ones).
6. Complete and wire the untracked study feature: TopicViewModel.kt (state, loading/error, repository injection via di/AppModule.kt if needed), TopicScreen.kt (consumes it), ChapterDetailScreen.kt (navigates to topics) under android-native/.../ui/screens/study/; add registry entries in NavRegistry.kt, get `./gradlew :app:compileDebugKotlin` green, then `git add` the three files.
7. Batch the remaining dirty screens by cluster, one NIM helper model per cluster and a compile after each batch rather than each file: AI cluster (ui/screens/ai/AiSurfaceChrome.kt, AiToolsHubScreen.kt, AiTutorConsoleScreen.kt, VeerChatScreen.kt), study/corpus cluster (ui/screens/study/CurriculumScreen.kt, ui/screens/corpus/CorpusScreen.kt, LegendScreen.kt, ManifestBankScreen.kt), then the rest of the flat list (HomeScreen.kt, SettingsScreen.kt, auth/LoginScreen.kt, WelcomeScreen.kt, profile/ProfileScreen.kt, ProfileEditScreen.kt, progress/ProgressScreen.kt, ProgressSharedUi.kt, etc.) - finish what is there, no wholesale rewrites.
8. Run the Android verification gate: `cd android-native && ./gradlew :app:assembleDebug :app:lintDebug`; fix compile and lint failures until both are clean before moving to non-Android work.
9. firebase/functions: finish the untracked firebase/functions/src/push-review.ts (review-push notification handler), export it from firebase/functions/src/index.ts alongside the existing exports, and typecheck with `cd firebase/functions && npx tsc --noEmit`.
10. frontend: finish the two dirty components - frontend/components/plans/tier-cards.tsx and frontend/features/study-plan/components/section-matrix.tsx - then verify with `cd frontend && npx tsc --noEmit` and the project's lint script.
11. Decide the fate of the untracked scripts/improver/coordinate.mjs: either finish it and add a usage note, or delete it - do not leave it untracked at the end of the round.
12. Final end-to-end verification and commit in coherent slices: `./gradlew :app:assembleDebug` for android-native, firebase functions build, frontend build; commit the study feature, the AI cluster, the functions change and the frontend change as separate commits so the dirty set is fully closed out.

(mode: local tree, 55 dirty files considered)

## 2026-12-14T01:53:51.384Z - prompt

lead subq-savant-latest x2 rounds, helpers: minimaxai/minimax-m3.1-flash, poolside/laguna-xs-2.1

## 2026-12-14T01:53:51.405Z - prompt

wrote mistake improver prompts\001-checkpoint-the-dirty-tree-before-editing-so-every.md
