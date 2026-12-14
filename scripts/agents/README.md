# Multi-agent coding pipeline (GitHub Actions)

Runs on every push to `main` (or `repository_dispatch` type `multi-agent`) entirely inside the `ubuntu-latest` runner. This replaces the `pushReview` Firebase function.

```
push -> Architect (SubQ) --plan--> Coder (NVIDIA NIM) --notes--> Coder (DPI Code)
     -> Verify (npm run check) -> commit code + `agent runs/<date>_<time>/run.md`
```

- [.github/workflows/multi-agent.yml](../../.github/workflows/multi-agent.yml) - the workflow
- [make_config.py](make_config.py) - builds `agent-config.json` from secrets into `RUNNER_TEMP` (never committed)
- [orchestrate.py](orchestrate.py) - the sequential handoff, backups, verify, report

## Repository secrets to add

Settings -> Secrets and variables -> Actions -> New repository secret:

| Secret | Value |
|---|---|
| `SUBQ_BASE_URL` | `https://api.subq.ai/v1` |
| `SUBQ_API_KEY` | your SubQ key |
| `SUBQ_MODEL` | `subq-savant-1.4` |
| `NVIDIA_BASE_URL` | `https://integrate.api.nvidia.com/v1` |
| `NVIDIA_API_KEY` | your NVIDIA NIM key |
| `NVIDIA_MODEL` | `nvidia/nemotron-3-ultra-550b-a55b` |
| `DPI_BASE_URL` | your DPI Code OpenAI-compatible base URL |
| `DPI_API_KEY` | your DPI Code key |
| `DPI_MODEL` | your DPI Code model id |

Optional: any `<PREFIX>_TEMPERATURE`, `<PREFIX>_MAX_TOKENS`, `<PREFIX>_TIMEOUT`.

## Permissions

The workflow declares `permissions: write-all` (full access: it edits code, commits, pushes and opens PRs). Settings -> Actions -> General -> Workflow permissions must also allow read+write, or keep the `permissions:` block in the file as the source of truth.

## What it does and does not do

- Every model call is standard chat-completions (system/user/assistant); the `developer` role is never sent (`disable_developer_role` in the config).
- Coders rewrite whole files (`### FILE <path>` blocks), backed up into `agent runs/<run>/backup/` before writing.
- If `npm run check` fails, all rewrites are reverted and the run report says so.
- Nothing is committed when a run changes nothing.
- The commit message starts with `agent run`, and the job skips such commits, so the pipeline cannot trigger itself forever.

## Requirements / limits

- The repo has `package-lock.json`, so `npm ci` runs before the verify step; a missing package set is tolerated (`continue-on-error`) but the check may then fail.
- Free endpoints can rate-limit or return empty content; `orchestrate.py` retries each call 3 times, then records the failure and continues with the next agent.
- Costs/quotas belong to the SubQ / NVIDIA / DPI accounts behind the keys.
