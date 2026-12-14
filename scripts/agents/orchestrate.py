#!/usr/bin/env python3
"""Coordinates the multi-agent coding pipeline inside a GitHub Actions runner.

Reads agent-config.json (written by make_config.py from repository secrets) and
runs the handoff in order:

    1. Architect  (SubQ)       git diff + context  ->  structured plan
    2. Coder      (NVIDIA NIM) plan                 ->  code changes
    3. Coder      (DPI Code)   plan + NIM's notes   ->  code changes
    4. Verify                  the configured check command
    5. Write                   `agent runs/<date>_<time>/run.md` with what each
                              agent did, then the workflow commits it.

Every model call is plain OpenAI chat-completions formatting (system/user/
assistant only) so free endpoints never see the `developer` role.

Files are changed through full-file rewrites (`### FILE <path>` + a fenced
block), the same contract as scripts/improver/coordinate.mjs: a malformed
reply changes nothing, and every touched file is backed up into the run folder
before it is written.
"""
import json
import os
import re
import subprocess
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent.parent
RUNS_DIR = ROOT / "agent runs"

FILE_BLOCK = re.compile(r"### FILE\s+(\S+)\s*\n```[a-zA-Z]*\n(.*?)\n```", re.S)

# The standard every agent follows, in every call: a top-tier product bar plus
# the way results are reported - a continuing numbered pipeline where each item
# is first, second, third, stating what was checked, found and comes next.
QUALITY_BAR = (
    "QUALITY BAR: work like senior engineers at Facebook, Google and the best education "
    "platforms (edX, Khan Academy, Coursera). Every message the product sends must be "
    "professional, complete, correctly chosen and part of a continuing sequence - never a "
    "limited or partial set of messages, never a vague one. Always: review the quality of ALL "
    "affected content FIRST, and only then write code for it. "
    "REPORTING: structure findings as a continuing numbered pipeline - 1) ... 2) ... 3) ... - "
    "each item saying what was checked, what was found and what comes next, so the run reads "
    "as first, second, third and can be followed and continued without re-explaining."
)


def load_config() -> dict:
    path = os.environ.get("AGENT_CONFIG")
    if not path or not Path(path).is_file():
        sys.exit("orchestrate: AGENT_CONFIG is not set or the file is missing")
    return json.loads(Path(path).read_text(encoding="utf-8"))


def chat(model: dict, system: str, user: str) -> str:
    """One OpenAI-compatible completion call; returns the message content."""
    # SubQ rejects any temperature other than 1 (HTTP 400); other endpoints
    # accept a low one for deterministic output.
    temperature = 1 if "subq" in model["base_url"].lower() else model.get("temperature", 0.2)
    body = json.dumps(
        {
            "model": model["model"],
            "messages": [
                {"role": "system", "content": system},
                {"role": "user", "content": user},
            ],
            "temperature": temperature,
            "max_tokens": model.get("max_tokens", 4000),
        }
    ).encode("utf-8")
    req = urllib.request.Request(
        model["base_url"].rstrip("/") + "/chat/completions",
        data=body,
        headers={
            "Content-Type": "application/json",
            "Authorization": f"Bearer {model['api_key']}",
        },
        method="POST",
    )
    last_error = ""
    for attempt in range(3):
        if attempt:
            time.sleep(15 * attempt)
        try:
            with urllib.request.urlopen(req, timeout=model.get("timeout", 300)) as res:
                data = json.loads(res.read().decode("utf-8"))
            content = (data.get("choices") or [{}])[0].get("message", {}).get("content") or ""
            if content.strip():
                return content
            last_error = "empty content"
        except (urllib.error.URLError, urllib.error.HTTPError, TimeoutError) as err:
            last_error = str(err)
    raise RuntimeError(f"{model['name']}/{model['model']}: {last_error}")


def git(*args: str) -> str:
    return subprocess.run(
        ["git", *args], cwd=ROOT, capture_output=True, text=True, check=True
    ).stdout


SCAN_SKIP = re.compile(r"^(content|public|visuals-py|exports|artifacts|images|vendor|graphify-out|tokenkit-out|tmp-nepali|node_modules|build|lib|\.gradle)\/")
SCAN_KEEP = re.compile(r"\.(ts|tsx|js|mjs|kt|kts|py|json|md|yml|yaml|rules|toml|gradle|xml)$")
# Files a coder agent may rewrite: source and config, never content payloads.
SRC_EXT = re.compile(r"\.(ts|tsx|js|mjs|kt|kts|py|json|md|yml|yaml|rules|toml|gradle|xml|css|scss)$")


def repo_scan(max_files: int = 4000) -> str:
    """Whole-repository view: the recent diff first, then every source file by area.

    This is the SCAN input the agents read before concluding anything: what the
    repository is, how it works, what is new, where the errors and gaps are.
    """
    files = git("ls-files").splitlines()
    kept = [f for f in files if SCAN_KEEP.search(f) and not SCAN_SKIP.search(f)][:max_files]
    groups: dict[str, list[str]] = {}
    for path in kept:
        area = "/".join(path.split("/")[:2])
        full = ROOT / path
        size = full.stat().st_size // 1024 if full.is_file() else 0
        groups.setdefault(area, []).append(f"{path} ({size} KB)")
    tree = "\n\n".join(f"## {area}\n" + "\n".join(items) for area, items in sorted(groups.items()))
    base = os.environ.get("DIFF_BASE", "HEAD~1")
    try:
        diff = git("diff", base, "HEAD")[:40_000]
    except subprocess.CalledProcessError:
        diff = ""
    return (
        f"RECENT DIFF ({base}..HEAD):\n{diff or '(none)'}\n\n"
        f"WHOLE REPOSITORY TREE ({len(kept)} source files grouped by area):\n{tree}"
    )


def diff_context(max_chars: int = 60_000) -> str:
    base = os.environ.get("DIFF_BASE", "HEAD~1")
    try:
        diff = git("diff", base, "HEAD")
    except subprocess.CalledProcessError:
        diff = ""
    files = git("ls-files").splitlines()[:800]
    tree = "\n".join(files)
    return f"Git diff ({base}..HEAD, truncated):\n{diff[:max_chars]}\n\nRepository files (first 800):\n{tree}"


def all_models(config: dict) -> list[dict]:
    return [config["architect"], *config["coders"]]


def understand(config: dict, context: str) -> dict[str, str]:
    """Phase 0 - basics first: every model explains the push from first principles."""
    system = (
        "You are in the SCAN and UNDERSTAND phase. From the whole-repository view below, conclude: "
        "(a) what this repository IS, (b) how it WORKS (the main flows between areas), "
        "(c) what is NEW in this push, (d) which areas you did not see and what that implies. "
        "Start from the basics and build up. Structure it as a numbered list (first, second, third). "
        "Do not propose edits yet - only the conclusion. " + QUALITY_BAR
    )
    out: dict[str, str] = {}
    for model in all_models(config):
        try:
            out[model["name"]] = chat(model, system, context[:40_000])
        except RuntimeError as err:
            out[model["name"]] = f"(failed: {err})"
    return out


def fill_gaps(config: dict, context: str, understandings: dict[str, str]) -> str:
    """After understanding: find every empty gap and fill it before planning.

    Empty means: a documented behaviour with no code, a route with no screen, a
    screen with no test, a TODO/stub/placeholder, a missing handler or contract,
    an area the models' understandings do not mention at all.
    """
    system = (
        "You are in the POST-SCAN GAP phase, after everyone has understood the code. "
        "Two separate numbered lists (first, second, third):\n"
        "ERRORS - things that are broken now: compile errors, failing imports, wrong types, "
        "dead references, contradictions, broken routes, security holes. These are fixed FIRST.\n"
        "GAPS - things that are empty or incomplete: empty files, placeholders, stubs, TODOs, "
        "routes without screens, screens without tests, documented-but-missing behaviour, and "
        "anything the understandings below never mention. These are coded AFTER the errors.\n"
        "For each item: exact path, why, and what fixing/completing it means. "
        "Do not edit anything yet. " + QUALITY_BAR
    )
    shared = "\n\n".join(f"## {name}\n{text[:8000]}" for name, text in understandings.items())
    replies = []
    for model in all_models(config):
        try:
            replies.append(f"## Gaps found by {model['name']}\n{chat(model, system, f'{context[:20_000]}\n\n{shared[:30_000]}')}")
        except RuntimeError as err:
            replies.append(f"## {model['name']} failed\n{err}")
    try:
        merged = chat(
            config["architect"],
            "You are the HEAD agent. Merge the gap lists into ONE numbered list, deduplicated, "
            "each with exact path and what completing it means. " + QUALITY_BAR,
            "\n\n".join(replies),
        )
    except RuntimeError:
        # Merge failed: the unmerged per-model lists are still a usable report.
        merged = "\n\n".join(replies)
    return merged


def plan_all(config: dict, context: str, understandings: dict[str, str]) -> tuple[dict[str, str], str]:
    """Phase 1 - every model plans; the head merges all plans into one higher hierarchy."""
    system = (
        "You are in the PLAN phase. From the shared understanding, write a numbered plan for this push. "
        "Each step names exact file paths and the change. Group related steps under headings so the "
        "head agent can nest them into a hierarchy. " + QUALITY_BAR
    )
    shared = "\n\n".join(f"## Understanding from {name}\n{text}" for name, text in understandings.items())
    plans: dict[str, str] = {}
    for model in all_models(config):
        try:
            plans[model["name"]] = chat(model, system, f"{context[:30_000]}\n\n{shared[:40_000]}")
        except RuntimeError as err:
            plans[model["name"]] = f"(failed: {err})"
    hierarchy = chat(
        config["architect"],
        "You are the HEAD agent (SubQ Savant). Merge every plan below into ONE higher hierarchy: "
        "top level = areas, second = outcomes, third = concrete steps with exact paths. "
        "Drop duplicates, keep the strongest wording. " + QUALITY_BAR,
        "\n\n".join(f"## Plan from {name}\n{text}" for name, text in plans.items()),
    )
    return plans, hierarchy


def head_decide(config: dict, hierarchy: str) -> tuple[int, list[dict]]:
    """Phase 2 - the head reads the full hierarchy and decides how many clone pairs to spawn."""
    raw = chat(
        config["architect"],
        "You are the HEAD agent (SubQ Savant). You have the full hierarchy. Decide how many "
        "clone pairs to spawn for this workload: each pair is ONE guide clone (keeps context, "
        "reviews) and ONE worker clone (edits files). Scale by need: 1 pair for a small push, "
        "up to 4 (quadruple) for a large one. Reply STRICT JSON only: "
        '{"scale": 1, "assignments": [{"area": string, "goal": string, "files": string[]}]} '
        "with exactly `scale` assignments, each covering a distinct part of the hierarchy.",
        hierarchy[:40_000],
    )
    start, end = raw.find("{"), raw.rfind("}")
    data = json.loads(raw[start : end + 1]) if start != -1 and end > start else {}
    assignments = [a for a in data.get("assignments") or [] if isinstance(a, dict)][:4]
    scale = max(1, min(int(data.get("scale") or len(assignments) or 1), 4))
    return scale, assignments[:scale]


def run_pair(config: dict, pair_index: int, assignment: dict, hierarchy: str) -> tuple[str, str, dict]:
    """One clone pair - the GUide keeps the whole plan in mind, the WORKer edits."""
    worker_model = config["coders"][pair_index % len(config["coders"])]
    guide = chat(
        config["architect"],
        f"You are the GUIDE clone #{pair_index + 1} of the head agent. You see the whole hierarchy. "
        "Write precise, minimal instructions for the WORK clone for this assignment only: "
        "which files, what to change, what not to touch. " + QUALITY_BAR,
        f"HIERARCHY:\n{hierarchy[:20_000]}\n\nASSIGNMENT:\n{json.dumps(assignment)}",
    )
    worker = coder(config, worker_model, f"GUIDE INSTRUCTIONS:\n{guide}", "")
    return guide, worker, worker_model


def coder(config: dict, model: dict, plan: str, peer_notes: str) -> str:
    system = (
        "You are a Coder agent. Apply the plan by editing existing repository files. "
        "For every file you change reply with its COMPLETE new content in exactly:\n"
        "### FILE <path>\n```\n<complete new file content>\n```\n"
        "Change as little as possible, but always output the whole file. "
        "You may edit any existing source file the task needs, as long as you name its real path. "
        "If nothing should change, reply 'NO CHANGES'. " + QUALITY_BAR
    )
    user = f"PLAN:\n{plan}\n"
    if peer_notes:
        user += f"\nPEER CODER NOTES (from the other agent):\n{peer_notes[:20_000]}\n"
    return chat(model, system, user)


def parse_rewrites(reply: str, allowed: set[str]) -> dict[str, str]:
    rewrites: dict[str, str] = {}
    for match in FILE_BLOCK.finditer(reply):
        path = match.group(1).strip()
        if path in allowed:
            rewrites[path] = match.group(2) + "\n"
    return rewrites


def apply_rewrites(rewrites: dict[str, str], backup_dir: Path) -> list[str]:
    applied = []
    for path, content in rewrites.items():
        full = (ROOT / path).resolve()
        if not full.is_file() or ROOT not in full.parents:
            continue
        backup = backup_dir / path
        backup.parent.mkdir(parents=True, exist_ok=True)
        backup.write_bytes(full.read_bytes())
        full.write_text(content, encoding="utf-8")
        applied.append(path)
    return applied


def verify(command: str) -> tuple[bool, str]:
    proc = subprocess.run(command, cwd=ROOT, shell=True, capture_output=True, text=True)
    out = (proc.stdout + proc.stderr)[-4000:]
    return proc.returncode == 0, out


def plan_steps(plan: str) -> list[str]:
    """The architect's numbered steps, as first/second/third checklist items."""
    steps = re.findall(r"^\s*\d+[.)]\s+(.+)$", plan, re.M)
    return [s.strip() for s in steps if s.strip()]


def main() -> None:
    config = load_config()
    run_dir = RUNS_DIR / config["run_id"]
    backup_dir = run_dir / "backup"
    run_dir.mkdir(parents=True, exist_ok=True)
    journal: list[str] = [f"# Multi-agent run {config['run_id']}", ""]
    max_rounds = int(os.environ.get("MAX_ROUNDS", config.get("max_rounds", 3)))

    context = repo_scan()

    # ── Phase 0: scan, understand, conclude ───────────────────────────────
    understandings = understand(config, context)
    journal += ["## Phase 0 - Understand (all models)", ""]
    for name, text in understandings.items():
        journal += [f"### {name}", text[:1500], ""]

    # ── Phase 0.5: fill the gaps ───────────────────────────────────────────
    gaps = fill_gaps(config, context, understandings)
    journal += ["## Phase 0.5 - Gaps to fill", "", gaps[:4000], ""]

    # ── Phase 0.6: fix the ERRORS first, before coding any gap ────────────
    error_plan = (
        "Fix only the ERRORS listed in the gap report below (never a GAP yet). "
        "For each error: exact path, the fix, and why it was broken.\n\n" + gaps
    )
    try:
        error_guide = chat(
            config["architect"],
            "You are the HEAD agent's guide clone for the error pass. Turn the ERRORS of the "
            "report into minimal, exact repair instructions for the worker. Ignore GAPS. " + QUALITY_BAR,
            error_plan[:40_000],
        )
    except RuntimeError:
        # The guide failed (e.g. empty reply): the worker gets the raw error list.
        error_guide = error_plan
    error_files = set(re.findall(r"[\w./-]+\.(?:ts|tsx|kt|kts|mjs|js|py|json|md|yml|yaml|gradle)", gaps))
    error_files = {
        p for p in error_files
        if (ROOT / p).is_file() and not p.startswith(".github/workflows/")
    }
    error_worker = coder(config, config["coders"][0], error_guide, "")
    error_rewrites = parse_rewrites(error_worker, error_files)
    error_applied = apply_rewrites(error_rewrites, backup_dir) if error_rewrites else []
    journal += [
        "## Phase 0.6 - Errors fixed first",
        f"- Guide: {error_guide[:300]}",
        f"- Applied: {', '.join(error_applied) or '(none)'}",
        "",
    ]

    # ── Phase 1: every model plans, the head builds the hierarchy ─────────
    plans, hierarchy = plan_all(config, context, understandings)
    steps = plan_steps(hierarchy)
    journal += [
        "## Phase 1 - Plans",
        "",
        *[f"### {name}\n{text[:800]}" for name, text in plans.items()],
        "## Hierarchy (head: SubQ Savant)",
        "",
        *[f"{i}. {s}" for i, s in enumerate(steps, 1)],
        "",
        hierarchy[:4000],
        "",
    ]

    # ── Phase 2: the head spawns clone pairs (guide + worker) by need ─────
    scale, assignments = head_decide(config, hierarchy)
    if not assignments:
        assignments = [{"area": "all", "goal": "apply the hierarchy", "files": []}]
    journal += ["## Phase 2 - Clone pairs", f"- Scale: {scale} pair(s) (1 guide + 1 worker each)", ""]

    # A worker may edit any existing source file, not only the ones the plan
    # happens to name - the same reach a cloud agent has in the checkout.
    allowed = set(git("ls-files").splitlines())
    # Workflow files are infrastructure: editing them needs a push permission
    # the bot token does not have, so agents never touch them.
    allowed = {
        p for p in allowed
        if SRC_EXT.search(p) and not SCAN_SKIP.search(p) and not p.startswith(".github/workflows/")
    }

    ok = False
    applied_total: set[str] = set(error_applied)
    for round_no in range(1, max_rounds + 1):
        journal += [f"## Round {round_no} of {max_rounds}", ""]
        for pair_index, assignment in enumerate(assignments):
            try:
                guide, worker_reply, worker_model = run_pair(config, pair_index, assignment, hierarchy)
            except RuntimeError as err:
                journal += [f"### Pair {pair_index + 1} - FAILED", str(err), ""]
                continue
            rewrites = parse_rewrites(worker_reply, allowed)
            applied = apply_rewrites(rewrites, backup_dir) if rewrites else []
            applied_total.update(applied)
            journal += [
                f"### Pair {pair_index + 1}: guide (SubQ) + worker ({worker_model['model']})",
                f"- Area: {assignment.get('area', '?')}",
                f"- Guide kept: {guide[:200]}",
                f"- Proposed files: {', '.join(rewrites) or '(none parsed)'}",
                f"- Applied: {', '.join(applied) or '(none)'}",
                "",
            ]

        ok, output = verify(config.get("verify_command") or "npm run check")
        remaining = [s for s in steps if not any(p.split("/")[-1] in s for p in applied_total)]
        journal += [
            f"### Verify (round {round_no})",
            f"- `{config['verify_command']}` -> {'PASSED' if ok else 'FAILED'}",
            f"- Hierarchy items applied: {len(steps) - len(remaining)}/{len(steps) or '?'}",
            f"- Not yet applied: {', '.join(remaining[:6]) or '(none)'}",
            "",
            "```",
            output,
            "```",
            "",
        ]
        if ok and not remaining:
            break
        hierarchy = (
            hierarchy
            + "\n\nCONTINUE - unfinished items:\n"
            + "\n".join(f"- {s}" for s in remaining)
            + "\n\nVerify output:\n```\n"
            + output[-3000:]
            + "\n```\nFix every failure and fill every gap; report first, second, third."
        )

    if not ok and backup_dir.is_dir():
        for backup in backup_dir.rglob("*"):
            if backup.is_file():
                target = ROOT / backup.relative_to(backup_dir)
                target.write_bytes(backup.read_bytes())
        journal += ["Not 100% applied after all rounds - every rewrite reverted from backup.", ""]

    journal += ["## Result", f"- {'100% applied and verified' if ok else 'NOT complete - see the rounds above'}", ""]
    (run_dir / "run.md").write_text("\n".join(journal), encoding="utf-8")
    print(f"wrote {run_dir / 'run.md'}")
    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()
