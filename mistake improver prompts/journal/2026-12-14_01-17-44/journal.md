
## 2026-12-14T01:18:25.978Z - plan

1. Analyze android-native/app/build.gradle.kts for dependency/config changes driving mass screen edits
2. Complete new study screens: android-native/app/src/main/java/com/ravikisan/platform/compose/ui/screens/study/ChapterDetailScreen.kt and TopicScreen.kt (both untracked + dirty) and TopicViewModel.kt
3. Finalize navigation changes in android-native/app/src/main/java/com/ravikisan/platform/compose/navigation/RnNavHost.kt and NavRegistry.kt to register new study routes
4. Verify shell updates in android-native/app/src/main/java/com/ravikisan/platform/compose/ui/components/shell/AppDrawer.kt, AppHeader.kt, NavRegistry.kt for new navigation items
5. Review core contract changes in android-native/app/src/main/java/com/ravikisan/platform/compose/core/contract/RavikishanContent.kt for new content types
6. Audit a representative sample of dirty screens (HomeScreen.kt, DashboardScreen.kt, CurriculumScreen.kt) to infer the systematic change pattern
7. Validate firebase/functions/src/index.ts and push-review.ts for push notification integration with new screens
8. Check frontend/components/plans/tier-cards.tsx and frontend/features/study-plan/components/section-matrix.tsx for plan/study-plan UI alignment
9. Run ./gradlew :android-native:app:assembleDebug to verify build passes with all screen changes
10. Run lint/typecheck on frontend and firebase functions to ensure cross-platform consistency

(mode: local tree, 55 dirty files considered)
