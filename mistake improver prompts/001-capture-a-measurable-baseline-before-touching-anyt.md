# Round 1: capture the baseline before touching anything

## Context
First round of a multi-round repair. Nothing gets fixed here: run the build and type checks as they stand, record every failure, stop. Later rounds diff against this record to prove the error list only shrinks. A baseline that can't be diffed is worthless, so capture counts, exit codes, and verbatim messages.

## Exact files to inspect
- `docs/guides/android-native-STATUS.md` — the only file this round may modify; the baseline record lives here
- `android-native/app/src/main/java/com/ravikisan/platform/compose/ui/screens/wave2/StatusScreen.kt`
- `android-native/app/src/main/java/com/ravikisan/platform/compose/core/network/AttestationInterceptor.kt`
- `android-native/app/src/main/java/com/ravikisan/platform/compose/data/api/AuthRepository.kt`
- `android-native/app/src/main/java/com/ravikisan/platform/compose/data/auth/FirebaseAuthBridge.kt`
- `frontend/lib/firebase/chat-listener.ts`
- `frontend/lib/firebase/profile-listener.ts`
- `frontend/lib/firebase/profile-listener.test.ts`

## Change wanted
From the repo root, run each command once, capture stdout+stderr and the exit code, then return to the root (`cd -` or absolute paths):

1. `git status --porcelain=v1` → dirty/untracked path list.
2. `git diff --stat` → diff summary.
3. `cd android-native && ./gradlew :app:compileDebugKotlin --console=plain` → failures expected; one line per Kotlin diagnostic as `path:line: error: message`.
4. `cd ../firebase/functions && npx tsc --noEmit` → one line per TS diagnostic.
5. `cd ../../frontend && npx tsc --noEmit` → one line per TS diagnostic.

Append a `## Baseline (round 1)` section to `docs/guides/android-native-STATUS.md`, one subsection per command, each holding: the exact command, its exit code, a count header (`Kotlin compile: 14 errors`, `functions tsc: 3 errors`, `frontend tsc: 0 errors`), and the raw output below it. A command that unexpectedly succeeds is recorded as `0 errors` and called out explicitly. Never paraphrase an error message.

## Non-goals
- Do not fix, suppress, rename, or reformat anything.
- Do not edit sources under `android-native/`, `frontend/`, or `firebase/`.
- Do not touch any file except `docs/guides/android-native-STATUS.md`.
- Do not commit, stash, reset, or clean the tree.

## Acceptance check
Run `npm run check` from the repo root. Accepted when:
- all five commands ran from the stated directories and their output, exit codes, and counts are in `docs/guides/android-native-STATUS.md`;
- every error list carries a count a later round can diff against;
- `npm run check` reports no errors beyond the recorded baseline;
- `git status --porcelain=v1` shows only `docs/guides/android-native-STATUS.md` as changed.
