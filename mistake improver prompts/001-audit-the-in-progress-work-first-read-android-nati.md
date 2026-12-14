# Finish in-progress DiagramStudio work: audit, then complete

## Context
The DiagramStudio feature is half-built: declarations carry `TODO`/`FIXME` markers, stub bodies,
or incomplete signatures. Finish those declarations in place. Preserve the existing
api -> repository -> viewmodel -> screen layering, naming, visibility, and parameter order;
do not substitute a new design.

## Inspect first (the four files you may change)
- `android-native/app/src/main/java/com/ravikisan/platform/compose/data/api/DiagramStudioApi.kt`
- `android-native/app/src/main/java/com/ravikisan/platform/compose/data/repository/DiagramStudioRepository.kt`
- `android-native/app/src/main/java/com/ravikisan/platform/compose/ui/screens/diagramstudio/DiagramStudioViewModel.kt`
- `android-native/app/src/main/java/com/ravikisan/platform/compose/ui/screens/diagramstudio/DiagramStudioScreen.kt`

## Reference only (do not edit)
- `android-native/app/src/main/java/com/ravikisan/platform/compose/data/repository/NoteContentMapper.kt`
- `android-native/app/src/main/java/com/ravikisan/platform/compose/data/repository/ProgressCatalog.kt`
- `android-native/app/src/main/java/com/ravikisan/platform/compose/data/repository/ProgressRepository.kt`
- `android-native/app/src/main/java/com/ravikisan/platform/compose/data/api/ProgressApi.kt`
- `android-native/app/src/main/java/com/ravikisan/platform/compose/data/api/AuthRepository.kt`
- `android-native/app/src/main/java/com/ravikisan/platform/compose/ui/screens/notes/NoteReaderScreen.kt`
- `android-native/app/src/main/java/com/ravikisan/platform/compose/data/notifications/PostLoginNotificationWorkers.kt`
- `android-native/app/src/main/java/com/ravikisan/platform/compose/data/notifications/StudyReminderWorkers.kt`

## Change wanted
1. **Audit.** Read the four files end to end and write a short inventory of every `TODO`,
   `FIXME`, stub body, placeholder state field, unwired callback, and incomplete signature
   (missing parameter, return type, or body). Quote the line and say what is missing.
2. **Complete each item in place**, keeping the declared name, visibility, and surrounding
   structure. Fill bodies using conventions already present in the reference files:
   suspend/Flow usage, Result or sealed error handling, and mapper style.
3. **Wire layers only where a `TODO` explicitly asks for it**: a ViewModel stub calling an
   existing repository method, a screen callback that is already declared, a repository
   method delegating to an existing api call. Never invent a new endpoint or path.
4. If a `TODO` is genuinely ambiguous, implement the smallest behavior that makes the
   surrounding code compile and matches sibling features, and leave one short comment
   explaining the choice. Never delete a marker without implementing the behavior.

## Non-goals
- No refactoring, renaming, package moves, or architecture changes.
- No new files, no replacing existing declarations with a redesign, no new dependencies.
- No behavior changes to the reference files or to unrelated modules.
- No inventing paths, endpoints, or classes that do not already exist in the repo.

## Acceptance check
- The audit inventory is fully resolved: zero remaining `TODO`/`FIXME` in the four files
  unless explicitly justified in a comment.
- No incomplete signatures remain; the Android module compiles.
- Run `npm run check` from the repo root; fix every failure it reports in the files you
  changed and leave the rest untouched.
- Final report: items completed, items left with justification, and the check result.
