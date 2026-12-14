# Complete Study Screens Implementation

## Context
New study feature screens are partially implemented but incomplete. Three files in the study package need finishing: ChapterDetailScreen, TopicScreen, and TopicViewModel. These are untracked/dirty files representing new feature work.

## Files to Inspect
- `android-native/app/src/main/java/com/ravikisan/platform/compose/ui/screens/study/ChapterDetailScreen.kt`
- `android-native/app/src/main/java/com/ravikisan/platform/compose/ui/screens/study/TopicScreen.kt`
- `android-native/app/src/main/java/com/ravikisan/platform/compose/ui/screens/study/TopicViewModel.kt`

## Change Wanted
Complete the implementation of all three files:
- **ChapterDetailScreen**: Render chapter content with topic list, navigation to TopicScreen
- **TopicScreen**: Display topic content with progress tracking, completion actions
- **TopicViewModel**: Manage topic state, progress persistence, completion logic

Follow existing patterns in the codebase for Compose UI, ViewModel structure, and navigation.

## Non-Goals
- Do not modify navigation graph or other screen files
- Do not add new dependencies
- Do not change existing data models

## Acceptance Check
Run `npm run check` from repo root — must pass with no errors.
