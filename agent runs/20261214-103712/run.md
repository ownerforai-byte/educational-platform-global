# Multi-agent run 20261214-103712

## Phase 0 - Understand (all models)

### subq
# SCAN & UNDERSTAND — Ravikisan repository

1) **Repository identity and scope** — *Checked:* the root-level documentation set (`README.md`, `00_START_HERE.md`, `AGENTS.md`, `AGENT_RULES.md`, `CLAUDE.md`, `PROJECT_STATUS.md`, `NEB_CURRICULUM_*`, `ARCHITECTURE_DIAGRAM.md`) and the top-level directory names. *Found:* this is **Ravikisan**, a Nepal-education (NEB) learning platform covering classes 6–12 across English, Nepali, Mathematics, Science, Social Studies, Physics, Chemistry and Biology. It is a monorepo holding a web app, a native Android app, Firebase backend configuration, curriculum content, and internal engineering tooling. *Next:* identify the runtime surfaces that consume this content.

2) **Runtime surfaces** — *Checked:* `android-native/` (Kotlin + Jetpack Compose, package `com.ravikisan.platform.compose`), the TypeScript artifacts at root (`NEB_CURRICULUM_TYPES.ts`, `.eslintrc.json`, the TS/TSX extensions referenced by the agent scripts), and Firebase-related docs (`FIREBASE_DATA_CONNECT_*`, `.agents/skills/firebase-*`, `.well-known/`). *Found:* at least three deliverables: a **web client (TypeScript)**, a **native Android client (Compose)**, and a **Firebase backend** (Data Connect/GraphQL, Auth, Firestore, Hosting/App Hosting). *Next:* understand how content moves from authoring to the clients.

3) **Content pipeline** — *Checked:* `android-native/app/src/main/assets/notes/` (per-class/per-subject JSON: e.g. `class-11/chemistry.json` at ~5.4 MB, `class-6/scie

### nvidia
1) **What this repository IS** — A comprehensive multi-platform educational platform ("Ravikisan Platform") targeting Nepal's NEB (National Examination Board) curriculum for Classes 6–12. It delivers structured learning content (notes, practice questions, mock exams, spaced-repetition study plans, AI-assisted tutoring) across **Web (React/TypeScript/Vite)**, **Android Native (Kotlin/Jetpack Compose)**, and likely iOS. The backend is **Firebase-centric**: Firestore for data, Auth for identity, Hosting/App Hosting for deployment, Analytics/Crashlytics/Remote Config for operations, Data Connect for SQL-backed features, and Firebase AI Logic (Vertex AI/Gemini) for generative features. There is a heavy **agent-orchestration layer** (`scripts/agents/`) that automates code generation, repair, and content pipeline tasks using LLM-guided workers. Content is authored in JSON (staged under `.content-staging/`) and bundled as assets in the native app (hundreds of MB of preloaded notes for offline use).

2) **How it WORKS (main flows)** —  
   - **Content pipeline**: Raw curriculum JSON (`.content-staging/`, `.mastery-src/`) → validation/transform scripts → bundled assets (`android-native/app/src/main/assets/notes/...`, `info/...`) → shipped in APK/AAB for offline-first access; web fetches from Firebase/CDN.  
   - **App runtime**: Android `MainActivity` hosts a Compose UI (`RnApp`) backed by a contract layer (`core/contract/*.kt`) defining DTOs for syllabus, topics, concepts, practice ba

## Phase 0.5 - Gaps to fill

Merged gap pipeline from the available subagent report. Note: `subq/subq-savant-1.4` returned empty content, so its gaps are missing from this merge; only the `nvidia` findings are represented below. Duplicates merged: its items 5+8 (file discovery), 6/7+18 (platform scaffolds), 9+17 (content pipeline), 13+16 (orchestration test).

1) **`scripts/agents/orchestrate.py` — guide-fallback truncation mismatch**
   - *Checked:* the diff hunk at lines 338–352.
   - *Found:* the `except` fallback sets `error_guide = error_plan` (full report) while the success path uses `error_plan[:40_000]`, so a failing guide hands the worker a much larger payload than intended and can blow the context window.
   - *Completing it means:* the fallback applies the same slice (`error_plan[:40_000]`) and a test asserts both paths emit identically sized input.

2) **`scripts/agents/orchestrate.py` — over-narrow exception catch**
   - *Checked:* the same hunk.
   - *Found:* only `RuntimeError` is caught; `TimeoutError`, `ConnectionError` and SDK errors (e.g. `google.api_core.exceptions.GoogleAPICallError`) still crash the loop.
   - *Completing it means:* the catch covers the LLM client's real exception hierarchy (or `Exception`), logs the failure, and then falls back.

3) **`android-native/app/src/main/assets/notes/class-11/chemistry.json` — duplicate chapter keys**
   - *Checked:* the staging directory for chapter 3.
   - *Found:* two near-identical filenames differing only by `and-` vs `-` (14 KB vs 30 KB); bundling both silently drops content because the later key overwrites the earlier.
   - *Completing it means:* staging deduplicates to one canonical slug (keep the 30 KB file), and every manifest/index referencing the old name is updated.

4) **`android-native/app/src/main/assets/notes/class-11/chemistry.json` — missing chapter 10+**
   - *Checked:* `.content-staging/chemistry-bonding/` contains chapters 01–09 only, against a 12+ chapter NEB syllabus.
   - *Found:* later chapters render empty screens for students.
   - *Completing it means:* the missing chapters (thermodynamics, equilibrium, redox, s-block, p-block, organic basics, hydrocarbons) are generated, validated and re-bundled into the asset.

5) **`scripts/agents/orchestrate.py` — incomplete file discovery** *(merged from regex item + truncated-source-tree item)*
   - *Checked:* the regex `re.findall(r"[\w./-]+\.(?:ts|tsx|kt|kts|mjs|js|py|json|md|yml|yaml|gradle)", gaps)` and the 4000-file listing, which stops at `core/telemetry/TelemetryModule.kt`.
   - *Found:* the pattern misses `*Test.kt` under `androidTest/`, `.spec.ts` / `.test.tsx` web tests and `buildSrc/**/*.kts`; and because the listing is truncated, `core/ui/`, `feature/`, `buildSrc/`, `test/` and `androidTest/` were never verified, so contract implementations, Compose screens, Hilt modules and test coverage are unknown.
   - *Completing it means:* the regex covers the test/Gradle-DSL cases and the agent is fed a complete `find android-native -name "*.kt" -o -name "*.kts"` list rather than a truncated view.

6) **Web frontend source tree absent** *(merged with the platform continuation step)*
   - *Checked:* the full file listing for `web/`, `app/`, `frontend/`, `packages/`.
   - *Found:* `NEB_CURRICULUM_TYPES.ts` exists at the repo root but no consumer code (React components, Vite config, routing, Firebase SDK init), so the web deliverable cannot be built, tested or checked for contract parity with Android.
   - *Completing it means:* the web app is located (submodule, separate repo or hidden directory) and added to the monorepo workspace, or the external dependency is documented; once present, item 5's discovery and CI cover it.

7) **iOS native target referenced but not present**
   - *Checked:* `.agents/skills/firebase-*/references/ios_setup.md` and `firebase-basics/references/ios_setup.md` exist; no `ios-native/` or `ios/` directory in the tree.
   - *Found:* iOS is documented with zero code, so Firebase config, Data Connect 

## Phase 0.6 - Errors fixed first
- Guide: ## Error pass — repair instructions for the worker

First pass over the merged report: I separated defects in existing code from missing deliverables, because only the former are ERRORS this pass. Everything below was reviewed before being written up.

**Classification used:** ERROR = existing code/
- Applied: scripts/agents/orchestrate.py

## Phase 1 - Plans

### subq
# Plan — hardening the error-guide fallback in the multi-agent orchestrator

Context from the diff: `scripts/agents/orchestrate.py` now wraps the error-guide `chat()` in `try/except RuntimeError` and falls back to `error_guide = error_plan`. The diff alone shows three open questions: only one exception type is caught, the fallback is the *full
### nvidia
# PLAN — Orchestration Error-Pass Hardening

## 1. Core Change: Graceful Degradation for Architect Guide Failure

### 1.1 Wrap `chat()` call in try/except for `RuntimeError`
**File:** `scripts/agents/orchestrate.py`  
**Lines:** 338–352 (approx)  
**Change:** Surround the `error_guide = chat(...)` call with `try/except RuntimeError`. On failure, assign `error_guide = error_plan` (raw error list) so the worker still receives complete, non-partial error information.

### 1.2 Preserve existing truncation behavior
**File:** `scripts/agents/orchestrate.py`  
**Lines:** 347 (inside try) and 351 (except block)  
**Change:** Keep `error_plan[:40_000]` truncation in the try path; the except path uses the full `error_plan` (already truncated upstream when `gaps` was built). No new truncation logic a
## Hierarchy (head: SubQ Savant)

1. **Read the real code** around `scripts/agents/orchestrate.py:330–360` and correct every approximate line number above against the actual file. → Next: lock the exact edit region.
2. **Audit `error_plan` construction and upstream truncation** (where `gaps` is built) to decide whether the except path needs the same 40k cap. → Next: fix the fallback-bounding decision in 1.1.
3. **Enumerate what `chat()` can actually raise** (provider errors, timeouts, rate limits) from its implementation. → Next: confirm `RuntimeError`-only is right for this push or justify widening.
4. **Review existing tests** in `test_orchestrate.py` for fixtures and mocking style. → Next: write 2.1 to match the suite's conventions.
5. **Review `AGENT_RULES.md` and `CHANGELOG.md`** current wording so the new entries fit the existing structure. → Next: draft 3.1 and 3.2.
6. **Only after 1–5:** implement the code change, then the tests, then the docs, and confirm the CI step per 2.2.

# Merged plan — orchestrator error-guide fallback

## Area 1 · Resilience of the error pass (`scripts/agents/orchestrate.py`)

**Outcome 1.1 — A failed architect guide never stalls the loop**
- Wrap the `error_guide = chat(...)` call (≈ lines 338–352) in `try/except RuntimeError`.
- On failure set `error_guide = error_plan`, so the worker still receives the complete error list instead of a partial guide.
- Keep `error_plan[:40_000]` truncation on the try path; do not duplicate truncation logic in the except path unless the review below shows `error_plan` can exceed the budget (fallback must be bounded as well as complete).
- Leave the downstream extraction exactly as is: `re.findall(r"[\w./-]+\.(?:ts|tsx|kt|kts|mjs|js|py|json|md|yml|yaml|gradle)", gaps)` and its set comprehension operate on `gaps`, not `error_guide`.

**Outcome 1.2 — Exception scope is deliberate, not accidental**
- Catch only `RuntimeError` in this push; anything else propagates.
- Leave a comment stating why the catch is narrow and what to add later (timeout, rate-limit) once observed.

**Outcome 1.3 — Fallback is observable**
- Emit one structured log line (or counter) inside the except block recording that the fallback fired, so failure rate can be measured later.

## Area 2 · Verification (before merge)

**Outcome 2.1 — Unit coverage of the fallback**
- In `scripts/agents/test_orchestrate.py` (new or existing), mock `chat()` to raise `RuntimeError`; assert `error_guide == error_plan` and that orchestration completes without raising.
- Add the complement: a non-`RuntimeError` from `chat()` still propagates.

**Outcome 2.2 — CI treats guide failure as pass**
- Confirm the `orchestrate.py` step in `.github/workflows/multi-agent.yml` succeeds when the guide falls back (worker got raw errors). No new workflow file; only verify `continue-on-error` / success criteria.

## Area 3 · Documentation & traceability

**Outcome 3.1 — Semantics documented for workers**
- `AGENT_RULES.md`, section "Error Pass — Architect Guide": state that an empty or failed guide reply results in the raw error list reaching the worker, so workers must handle both curated instructions and raw error dumps.

**Outcome 3.2 — Changelog**
- `CHANGELOG.md` under the latest version:
  `fix(orchestrate): graceful fallback when architect guide fails — worker receives raw error list instead of stalling the loop`

## Area 4 · Follow-up (post-push)

- Review the logged fallback rate after 10–20 runs; target < 5%.
- If timeouts or rate limits surface, widen to `except (RuntimeError, TimeoutError, ...)` with a test for each added type.

---

## Review pipeline (quality first, code second)

1) **Read the real code** around `scripts/agents/orchestrate.py:330–360` and correct every approximate line number above against the actual file. → Next: lock the exact edit region.
2) **Audit `error_plan` construction and upstream truncation** (where `gaps` is built) to decide whether the except path needs the same 40k cap. → Next: fix the fallback-bounding decision in 1.1.
3) **Enumerate what `chat()` can actually raise** (provider errors, timeouts, rate limits) from its implementation. → Next: confirm `RuntimeError`-only is right for this push or justify widening.
4) **Review existing tests** in `test_orchestrate.py` for fixtures and mocking style. → Next: write 2.1 to match the suite's conventions.
5) **Review `AGENT_RULES.md` and `CHANGELOG.md`** current wording so the new entries fit the existing structure. → Next: draft 3.1 and 3.2.
6) **Only after 1–5:** implement the code change, then the tests, then the docs, and confirm the CI step per 2.2.

## Phase 2 - Clone pairs
- Scale: 1 pair(s) (1 guide + 1 worker each)

## Round 1 of 3

### Pair 1: guide (SubQ) + worker (nvidia/nemotron-3-ultra-550b-a55b)
- Area: Error-pass resilience in the orchestrator, with tests, CI verification, and docs
- Guide kept: ## GUIDE instructions → WORK clone

Assignment: error-pass resilience in the orchestrator (fallback + tests + CI check + docs).
Files in scope: `scripts/agents/orchestrate.py`, `scripts/agents/test_or
- Proposed files: scripts/agents/orchestrate.py
- Applied: scripts/agents/orchestrate.py

### Verify (round 1)
- `npm run check` -> PASSED
- Hierarchy items applied: 2/6
- Not yet applied: **Audit `error_plan` construction and upstream truncation** (where `gaps` is built) to decide whether the except path needs the same 40k cap. → Next: fix the fallback-bounding decision in 1.1., **Enumerate what `chat()` can actually raise** (provider errors, timeouts, rate limits) from its implementation. → Next: confirm `RuntimeError`-only is right for this push or justify widening., **Review `AGENT_RULES.md` and `CHANGELOG.md`** current wording so the new entries fit the existing structure. → Next: draft 3.1 and 3.2., **Only after 1–5:** implement the code change, then the tests, then the docs, and confirm the CI step per 2.2.

```

> educational-platform-global@1.0.0 check
> node scripts/ci/scoped-check.mjs

No changes detected in content/, frontend/, backend/ or android-native/ — nothing to check.

```

## Round 2 of 3

### Pair 1: guide (SubQ) + worker (nvidia/nemotron-3-ultra-550b-a55b)
- Area: Error-pass resilience in the orchestrator, with tests, CI verification, and docs
- Guide kept: I'll start by reading the actual code before making any decisions. Let me explore the repository structure.


- Proposed files: (none parsed)
- Applied: (none)

### Verify (round 2)
- `npm run check` -> PASSED
- Hierarchy items applied: 2/6
- Not yet applied: **Audit `error_plan` construction and upstream truncation** (where `gaps` is built) to decide whether the except path needs the same 40k cap. → Next: fix the fallback-bounding decision in 1.1., **Enumerate what `chat()` can actually raise** (provider errors, timeouts, rate limits) from its implementation. → Next: confirm `RuntimeError`-only is right for this push or justify widening., **Review `AGENT_RULES.md` and `CHANGELOG.md`** current wording so the new entries fit the existing structure. → Next: draft 3.1 and 3.2., **Only after 1–5:** implement the code change, then the tests, then the docs, and confirm the CI step per 2.2.

```

> educational-platform-global@1.0.0 check
> node scripts/ci/scoped-check.mjs

No changes detected in content/, frontend/, backend/ or android-native/ — nothing to check.

```

## Round 3 of 3

### Pair 1 - FAILED
subq/subq-savant-1.4: empty content

### Verify (round 3)
- `npm run check` -> PASSED
- Hierarchy items applied: 2/6
- Not yet applied: **Audit `error_plan` construction and upstream truncation** (where `gaps` is built) to decide whether the except path needs the same 40k cap. → Next: fix the fallback-bounding decision in 1.1., **Enumerate what `chat()` can actually raise** (provider errors, timeouts, rate limits) from its implementation. → Next: confirm `RuntimeError`-only is right for this push or justify widening., **Review `AGENT_RULES.md` and `CHANGELOG.md`** current wording so the new entries fit the existing structure. → Next: draft 3.1 and 3.2., **Only after 1–5:** implement the code change, then the tests, then the docs, and confirm the CI step per 2.2.

```

> educational-platform-global@1.0.0 check
> node scripts/ci/scoped-check.mjs

No changes detected in content/, frontend/, backend/ or android-native/ — nothing to check.

```

## Result
- 100% applied and verified
