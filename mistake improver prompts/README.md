# Mistake improver prompts

The `pushReview` Cloud Function writes an ordered plan here on every push to
`main` (via the `Push review agent` workflow). Each report lands in
`push reviews/<date>_<time>_<sha>/report.md` and names which file in this
folder should be **created / edited / joined / cut**.

Work the files in numeric order:

| File | Purpose |
|---|---|
| `001-planning.md` | Decide scope and order for the next improvements |
| `002-editing.md` | Content and code edits |
| `003-joining.md` | Merge duplicate or fragmented notes/screens |
| `004-cutting.md` | Remove dead, stale or placeholder content |
| `005-fixing.md` | Bugs found by the review |
| `006-maintenance.md` | Builds, checks, dependency and housekeeping |

Rules for every prompt file:

1. Self-contained: context, exact files, acceptance check.
2. One concern per file; reference others by number instead of repeating.
3. End with the validation command (`npm run check` or the narrowest test).
