# COST_REPORT.md — Verner Upgrade

Honest accounting. Unavailable measurements are marked unavailable; nothing is fabricated.

## Model usage
- Single orchestrator model for this thread (Roost auto-routed). Per-model token split and per-call API expenditure: **unavailable** (not exposed to the agent).

## Approximate consumption (this phase, order-of-magnitude)
- Context meter at phase end: ~134k / 180k tokens (thread total, includes compacted history).
- Approximate input/output tokens per call: **unavailable** (no per-call telemetry exposed).
- API expenditure: **unavailable** — no paid API calls were made in this phase; all work ran through the local toolchain.

## Build durations (measured, from logs)
- Frontend `tsc --noEmit`: ~50 s (clean), ~246 s (one run under load).
- Android `:app:compileDebugKotlin`: final successful run ~13 min under memory pressure; earlier identical-scope runs OOM-killed by the OS before completing (daemon crashes, logged in `.perch/kotlin-compile-formula*.log`).
- Content build (`npm run content:build`): green baseline established earlier in thread (942 syllabus notes, 4,153 corpus records).

## Automation savings (work done deterministically, no AI calls)
- Formula classification: pure regex/heuristic classifier (`classifyFormulaLine`) validated against 6,937 catalog lines by script, not by model review.
- Classification-tree builder: fully deterministic from syllabus data; zero content generation.
- Mindmap catalog census + probe scripts: deterministic Node scripts; temp scripts deleted after use.
- Incremental Gradle tasks: most compile runs reused 15–17 of 19 tasks up-to-date.

## Operations avoided (deliberately)
- No full-repo reads; content corpus never bulk-read (manifest-indexed access only).
- No new dependencies installed.
- No redundant re-runs of already-green tests (frontend typecheck run only after real changes).
- Production deploy not attempted through the gated shell after the first block; handed off with exact command instead of retry loops.

## Known cost risk
- Gradle compile time dominates this project's iteration cost (~10–20 min/run on this machine). Mitigation in place: capped heap settings + background execution; close MuMu/Chrome before compiling to avoid OOM restarts that double the cost.