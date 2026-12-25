# Orchestration system — Verner content pipeline

Deterministic-first, AI-second. Nothing becomes production content without
passing validation and SubQ 1.4 Supervisor review.

## Layout

```
orchestration/
  config/agents.json            agent registry (supervisor + 3 workers), governance states, batch limits
  config/submission.schema.json submission contract
  providers/provider-adapter.mjs one chat() over SubQ / NVIDIA NIM / Z.AI GLM (env-driven, no secrets in code)
  pipelines/content-gap-audit.mjs deterministic gap audit (no model calls) -> JSON task list
  pipelines/run-orchestration.mjs supervisor assignment -> worker generation -> validation -> ledger
  governance/ledger.mjs          append-only state ledger; enforces approval rules
  validation/validate-submission.mjs deterministic gate: structure, scope, duplicates, answer key, LaTeX
  tests/governance-gate.test.mjs gate self-test (run in CI)
  submissions/<runId>/           generated submissions + run-report.json (PRs, never auto-merged)
  audit/ledger.jsonl             state history
```

## Agents

| id | provider | role | may approve |
|---|---|---|---|
| subq-supervisor | SubQ 1.4 | orchestration, review, APPROVED/REJECTED/INTEGRATED | yes (only it) |
| subq-worker | SubQ 1.4 (separate instance, separate queue) | generation | no |
| nvidia-free | NVIDIA NIM free tier (33 models discovered) | generation, classification | no |
| glm-free | Z.AI GLM-4.7-Flash free tier | high-volume generation | no |

Rules enforced by the ledger (tested):
1. Only `subq-supervisor` records APPROVED / INTEGRATED.
2. No agent approves its own submission.
3. Supervisor approving a worker's work requires `attested-by:` in the note.
4. REJECTED cannot advance without `ledger.mjs reset`.

## Credentials (never committed)

Env: `SUBQ_BASE_URL SUBQ_API_KEY SUBQ_MODEL`, `NVIDIA_BASE_URL NVIDIA_API_KEY NVIDIA_MODEL`,
`ZAI_BASE_URL ZAI_API_KEY ZAI_MODEL`. Same names as GitHub Actions secrets.
Locally they live in `backend/.env` (gitignored); the runner does not read that file.

## Workflows

- `.github/workflows/content-governance-audit.yml` — deterministic; dispatch/PR/push on submissions; gap audit + validation + gate self-test.
- `.github/workflows/content-orchestration.yml` — manual dispatch; batch-capped run; opens a PR per run; skips its own commits (no loops).

## Run locally

```
node orchestration/pipelines/content-gap-audit.mjs --json .perch/gap-report.json
node orchestration/pipelines/run-orchestration.mjs      # needs env creds
node orchestration/validation/validate-submission.mjs orchestration/submissions/<runId>
node orchestration/tests/governance-gate.test.mjs
```

## Verified live (2026-12-25)

- NVIDIA NIM: 33 models listed; nemotron-3-nano-omni + qwen4-35b-a3b answered 200 OK; glm-5.3-flash 504 (gateway, retryable).
- Z.AI: glm-4.7-flash 200 OK.
- SubQ: 200 OK (chat + /models).
- End-to-end local run: glm-free generated a syllabus-correct Grade 11 dimensional-analysis MCQ; it passed all deterministic checks and reached VALIDATING.