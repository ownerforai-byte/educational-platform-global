# Triage first: order the work by real compiler errors, not by file listing

## Context

One repo, three toolchains: Android (`./gradlew`), Firebase Functions (TypeScript), Next.js frontend (TypeScript). A file list is not a priority list - most listed files compile clean, and the ones that fail are not in list order. So run the builds, capture the actual errors, and let that output decide the order of everything after this step. Do not predict errors by reading source.

## Step 1 - capture the error list (before anything else)

From the repo root, in this order, recording each result:

| # | command | cwd |
|---|---------|-----|
| 1 | `./gradlew :app:compileDebugKotlin` | repo root |
| 2 | `npm --prefix firebase/functions run build` | repo root |
| 3 | `npx tsc --noEmit` | `frontend/` |

For each: exit code, verbatim error output, count of distinct errors. "Cannot run" (missing wrapper, script, or tool) is a recorded finding - not a license to invent files or scripts.

## Step 2 - order the remaining steps by what actually failed

Worklist entries come only from Step 1 output. One line each: command index, `file:line`, error code, one-line fix hypothesis. Order: command 1 errors, then 2, then 3; inside a command, shared-module errors before their dependents. A file with no error line is dropped from the worklist even if it appears below.

## Files to inspect

Only these exist. Open one only when an error points at it:

- `frontend/lib/firebase/profile-listener.ts`
- `frontend/lib/firebase/profile-listener.test.ts`
- `frontend/lib/firebase/chat-listener.ts`
- `firebase/functions/src/jobs/approvePendingProfiles.ts`
- `firebase/functions-api/scripts/build.mjs`

If an error points anywhere else, record `out-of-scope: <path>` in the worklist and stop - do not create, rename, or guess at that path.

## Change wanted

A reproducible triage: the three commands run, output captured well enough for someone else to re-run, and an ordered worklist where every item cites a reproduced error line. Keep edits at zero unless the smallest change unblocks a later command (e.g. a broken build script), and name every item you deferred with its reason.

## Non-goals

- No fixes for files that did not fail.
- No ordering by directory listing, alphabet, or the order of the file list above.
- Don't touch the syllabus JSON under `frontend/public/data/`, `frontend/features/docs/figures/percent-from-formula-steps.tsx`, or `reports/tables-noreal-worklist.json`.
- Don't let a design doc's priority list override compiler output.

## Acceptance check

`npm run check` from the repo root. It must exit 0 once the triage-ordered fixes land; for this step, report its current output next to the captured error list, and show that every remaining worklist item cites a real file above plus a reproduced error line.
