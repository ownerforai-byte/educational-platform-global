# Checkpoint the dirty tree before editing

## Context

The working tree holds in-progress work: untracked study screens plus edits under `firebase/functions/src/push-review.ts` and `scripts/improver/coordinate.mjs`. Capture all of it on a checkpoint branch before touching anything else, so every later step is diffable and revertible against a known baseline. This is a version-control step only: no source changes, no cleanup, no curation.

## Exact files to inspect

- `git status --porcelain` and `git branch --show-current` — authoritative dirty state and current branch
- `firebase/functions/src/push-review.ts`
- `scripts/improver/coordinate.mjs`
- `mistake improver prompts/001-complete-new-study-screens-implementation-finish-c.md` — study-screen work record
- `mistake improver prompts/001-integrate-new-study-screens-into-navigation-add-ch.md` — study-screen navigation work record
- `firebase/functions-api/scripts/build.mjs`, `scripts/deploy/worktree-flow.mjs` — only if `npm run check` reports issues involving them

If `git status --porcelain` shows credential-like untracked files (`.env`, service-account keys), stop and report them instead of committing.

## Change wanted

1. Record the baseline: `git branch --show-current` and `git status --porcelain`.
2. Create the checkpoint branch: `git checkout -b wip/finish-dirty`. If the branch already exists, stop and report it; never force-recreate, reset, or delete it.
3. Stage everything: `git add -A`.
4. Commit: `git commit -m 'wip: checkpoint in-progress work'`.
5. Verify the checkpoint: `git status --porcelain` prints nothing, and `git log -1 --stat` lists the study screens, `push-review.ts`, and `coordinate.mjs` among the captured paths.
6. From here on, run `git diff wip/finish-dirty --stat` after each later edit as the running checklist of what still needs finishing. (It is empty immediately after the commit by construction; that is expected.)

## Non-goals

- No source edits, formatting, lint fixes, dependency changes, or file deletions.
- No push, PR, rebase, amend, squash, or any history rewrite.
- No cleanup, curation, or splitting of the in-progress work.
- No branch names other than `wip/finish-dirty`.

## Acceptance check

Run `npm run check`. It must pass on the checkpoint commit, confirming the captured tree has no broken imports or type errors. If it fails, report the failing output and stop; do not fix it in this step.
