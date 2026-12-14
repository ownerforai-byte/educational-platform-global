# Verify AiHistorySessions Enum

## Context
Need to confirm the `AiHistorySessions` enum exists in the codebase and contains the required constants: `DIAGRAMS`, `CONSOLE`, and `TUTOR`. This is a read-only verification task.

## Files to Inspect
- `src/types/ai-history.ts` (or similar type definition file)
- Search for `AiHistorySessions` across the codebase if not in expected location

## Change Wanted
No code changes needed. Only verify:
1. `AiHistorySessions` enum is defined
2. It contains exactly these three constants: `DIAGRAMS`, `CONSOLE`, `TUTOR`
3. Constants have appropriate string values (likely matching their names)

## Non-Goals
- Do not modify any files
- Do not add missing constants
- Do not refactor or rename anything

## Acceptance Check
Run `npm run check` — should pass with no TypeScript errors related to `AiHistorySessions`.
