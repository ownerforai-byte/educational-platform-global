# Integrate Study Screens into Navigation

## Context
Add navigation routes for two new study screens: `ChapterDetailScreen` and `TopicScreen`. These screens exist at `android-native/app/src/main/java/com/ravikisan/platform/compose/ui/screens/study/` and need to be wired into the Compose navigation graph.

## Files to Inspect
- `android-native/app/src/main/java/com/ravikisan/platform/compose/navigation/RnNavHost.kt` — main navigation graph
- `android-native/app/src/main/java/com/ravikisan/platform/compose/ui/components/shell/NavRegistry.kt` — screen registration
- `android-native/app/src/main/java/com/ravikisan/platform/compose/ui/screens/study/ChapterDetailScreen.kt`
- `android-native/app/src/main/java/com/ravikisan/platform/compose/ui/screens/study/TopicScreen.kt`

## Changes Wanted
1. In `RnNavHost.kt`: Add composable routes for `chapter_detail/{chapterId}` and `topic/{topicId}` using the screen composables
2. In `NavRegistry.kt`: Register both screens with their route patterns and any required arguments
3. Follow existing patterns in both files (e.g., how `LessonScreen` or `CourseScreen` are registered)

## Non-Goals
- Do not modify bottom bar, drawer, header, splash, or shell viewmodel
- Do not change existing routes or navigation structure
- Do not add deep link handling beyond standard registration

## Acceptance Check
Run `npm run check` from repo root — must pass with no new lint/type errors.
