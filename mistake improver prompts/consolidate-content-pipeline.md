# consolidate-content-pipeline

Status: **needs verification before any edit** - proposed by the full-repo review on
2026-12-14 (commit 1ab2d6f). Claims in the review must be checked against the code
first; the AI-module claim was already found WRONG (root files in
backend/src/ai/ are mandated re-export shims, not duplicates - see AGENTS.md
"Shim rule").

## Verified constraints (do not violate)
- Never delete a shim at an old path without a repo-wide import codemod.
- Content payloads (content/**, assets/notes, kb/**) are [CONTENT FILE] - read only
  the specific payload the task names.
- main is production: run `npm run check:all` before any push.

## Claims to verify
See the report in Firestore push_reviews/ (full-repo run) or the
archived copy in push reviews/ once the workflow is live.

## Acceptance
- Each claim either fixed with evidence (path:line) or marked false in this file.
- End with `npm run check`.
