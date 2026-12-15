#!/usr/bin/env python3
"""
Orchestrator for multi-agent code generation.
Coordinates the Architect → Coder → Reviewer loop with error-pass resilience.
"""

import json
import logging
import os
import re
import subprocess
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path
from typing import Any, Dict, List, Optional, Set, Tuple

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)s %(name)s: %(message)s",
    datefmt="%H:%M:%S",
)
log = logging.getLogger("orchestrate")

# Constants
MAX_TURNS = 5
MAX_TOKENS_PER_TURN = 8000
ERROR_PLAN_MAX_CHARS = 40_000
# Context handed to the coder: a few whole files, capped so the call stays in budget.
MAX_CONTEXT_FILES = 4
MAX_CHARS_PER_FILE = 15_000
# Files a coder may rewrite: source and config, never content payloads.
SRC_EXT = re.compile(r"\.(ts|tsx|js|mjs|kt|kts|py|json|md|yml|yaml|rules|toml|gradle|xml|css|scss)$")


def read_text_capped(path: Path, limit: int) -> str:
    """Read at most `limit` chars, noting when the file was cut."""
    text = path.read_text(encoding="utf-8", errors="replace")
    if len(text) <= limit:
        return text
    return text[:limit] + f"\n… (truncated, {len(text)} chars total)"


def _endpoint(role: str) -> Dict[str, str]:
    """SubQ for the architect/reviewer, NVIDIA NIM for the coder, from agent-config.json."""
    config_path = os.getenv("AGENT_CONFIG", "")
    config: Dict[str, Any] = {}
    if config_path and Path(config_path).is_file():
        config = json.loads(Path(config_path).read_text(encoding="utf-8"))
    block = (config.get("coders") or [{}])[0] if role == "coder" else (config.get("architect") or {})
    if not block.get("base_url") or not block.get("api_key"):
        raise RuntimeError(f"no {role} endpoint in agent-config.json (AGENT_CONFIG={config_path or 'unset'})")
    return block


def chat(messages: List[Dict[str, str]], model: str = "", temperature: float = 0.2, role: str = "architect") -> str:
    """
    Call an OpenAI-compatible endpoint (stdlib only, no SDK needed).
    Raises RuntimeError on provider errors, timeouts, or rate limits.
    """
    endpoint = _endpoint(role)
    model = model or endpoint.get("model") or ""
    # SubQ rejects any temperature other than 1.
    if "subq" in endpoint["base_url"].lower():
        temperature = 1
    body = json.dumps(
        {
            "model": model,
            "messages": messages,
            "temperature": temperature,
            "max_tokens": MAX_TOKENS_PER_TURN,
        }
    ).encode("utf-8")
    request = urllib.request.Request(
        endpoint["base_url"].rstrip("/") + "/chat/completions",
        data=body,
        headers={"Content-Type": "application/json", "Authorization": f"Bearer {endpoint['api_key']}"},
        method="POST",
    )
    # A whole-file rewrite on a slow free endpoint can exceed two minutes.
    timeout = int(os.getenv("LLM_TIMEOUT", "420"))
    last = ""
    for attempt in range(3):
        if attempt:
            time.sleep(10 * attempt)
        try:
            with urllib.request.urlopen(request, timeout=timeout) as response:
                data = json.loads(response.read().decode("utf-8"))
            content = ((data.get("choices") or [{}])[0].get("message") or {}).get("content")
            if content and content.strip():
                return content.strip()
            last = "empty content"
        except urllib.error.HTTPError as e:
            last = f"HTTP {e.code}: {e.read().decode('utf-8', 'replace')[:200]}"
        except (urllib.error.URLError, TimeoutError, OSError) as e:
            last = str(e)
        except json.JSONDecodeError as e:
            last = f"JSON decode error: {e}"
    raise RuntimeError(f"LLM request failed after 3 attempts: {last}")


def run_command(cmd: List[str], cwd: Optional[Path] = None, timeout: int = 120) -> Tuple[int, str, str]:
    """Run a command and return (exit_code, stdout, stderr)."""
    try:
        result = subprocess.run(
            cmd,
            cwd=cwd,
            capture_output=True,
            text=True,
            timeout=timeout,
        )
        return result.returncode, result.stdout, result.stderr
    except subprocess.TimeoutExpired as e:
        return -1, e.stdout or "", f"Command timed out after {timeout}s: {e}"
    except Exception as e:
        return -1, "", f"Command failed: {e}"


def extract_files_from_gaps(gaps: str) -> Set[str]:
    """Extract file paths mentioned in the gaps/error text."""
    # Match paths with common source/config extensions, including nested directories
    pattern = r"[\w./-]+\.(?:ts|tsx|kt|kts|mjs|js|py|json|md|yml|yaml|gradle|toml|xml|css|scss|rules)"
    return {m for m in re.findall(pattern, gaps)}


def build_error_plan(errors: List[Dict[str, Any]], repo_root: Path) -> str:
    """Build a structured error plan from the collected errors."""
    lines = ["# Error Plan", ""]
    for i, err in enumerate(errors, 1):
        lines.append(f"## Error {i}")
        lines.append(f"**File:** {err.get('file', 'unknown')}")
        lines.append(f"**Phase:** {err.get('phase', 'unknown')}")
        lines.append(f"**Message:** {err.get('message', 'no message')}")
        lines.append("")
        if "stdout" in err and err["stdout"]:
            lines.append("**Stdout:**")
            lines.append("```")
            lines.append(err["stdout"][:2000])
            lines.append("```")
            lines.append("")
        if "stderr" in err and err["stderr"]:
            lines.append("**Stderr:**")
            lines.append("```")
            lines.append(err["stderr"][:2000])
            lines.append("```")
            lines.append("")
    return "\n".join(lines)


def orchestrate(task: str, repo_root: Path, max_turns: int = MAX_TURNS) -> Dict[str, Any]:
    """
    Main orchestration loop: Architect → Coder → Reviewer.
    Returns a dict with keys: success, turns, files_changed, errors, error_guide.
    """
    errors: List[Dict[str, Any]] = []
    files_changed: Set[str] = set()
    error_guide = ""

    for turn in range(1, max_turns + 1):
        log.info(f"=== Turn {turn}/{max_turns} ===")

        # --- Architect: analyze errors and produce a guide ---
        if errors:
            error_plan = build_error_plan(errors, repo_root)
            log.info(f"Error plan length: {len(error_plan)} chars")

            # Truncate error_plan to budget before sending to LLM
            error_plan_truncated = error_plan[:ERROR_PLAN_MAX_CHARS]
            if len(error_plan) > ERROR_PLAN_MAX_CHARS:
                log.warning(f"Error plan truncated from {len(error_plan)} to {ERROR_PLAN_MAX_CHARS} chars")

            architect_messages = [
                {
                    "role": "system",
                    "content": (
                        "You are an Architect analyzing build/test errors. "
                        "Produce a concise, actionable guide for a Coder to fix the issues. "
                        "Focus on root causes, not symptoms. List specific files and changes needed."
                    ),
                },
                {
                    "role": "user",
                    "content": f"Task: {task}\n\nErrors:\n{error_plan_truncated}",
                },
            ]

            # Call LLM for architect guide
            error_guide = chat(architect_messages, temperature=0.1, role="architect")
            log.info(f"Architect guide received ({len(error_guide)} chars)")

        # --- Coder: apply the guide to the REAL files ---
        # The coder must see the actual content it is changing, or it can only
        # guess. Files named in the errors/guide are read in (capped); on a
        # clean first turn the files changed by the push itself are the target.
        target_paths = list(extract_files_from_gaps(task + "\n" + error_guide + "\n" + "\n".join(str(e) for e in errors)))
        if not target_paths:
            base = os.getenv("DIFF_BASE", "HEAD~1")
            code, out, _ = run_command(["git", "diff", "--name-only", base, "HEAD"], cwd=repo_root, timeout=60)
            if code == 0:
                target_paths = [line.strip() for line in out.splitlines() if line.strip()]
                log.info(f"Turn-1 targets from the push ({base}..HEAD): {len(target_paths)} file(s)")
        targets = sorted(
            p for p in target_paths
            if (repo_root / p).is_file()
            and not p.startswith(".github/workflows/")
            and SRC_EXT.search(p)
        )[:MAX_CONTEXT_FILES]
        file_context = "\n\n".join(
            f"### FILE {p}\n{read_text_capped(repo_root / p, MAX_CHARS_PER_FILE)}" for p in targets
        )
        guide_text = error_guide or "No errors yet; review the pushed files for mistakes, unfinished code and gaps, and fix what you find."
        coder_messages = [
            {
                "role": "system",
                "content": (
                    "You are a Coder making real edits to an existing repository. "
                    "Output ONLY a JSON object: {\"files\": [{\"path\": string, \"content\": string}]}. "
                    "Each entry is the COMPLETE new content of an existing file (never a fragment, never a new file). "
                    "Change as little as possible but always return the whole file. "
                    "When the guide indicates no errors, review the pushed files below for "
                    "mistakes, unfinished code and gaps, and fix what you find. "
                    "Only return {\"files\": []} if they are genuinely correct as they are."
                ),
            },
            {
                "role": "user",
                "content": (
                    f"Task: {task}\n\nArchitect Guide:\n{guide_text}\n\n"
                    f"Current content of the files involved:\n{file_context or '(none resolved)'}"
                ),
            },
        ]

        coder_response = chat(coder_messages, temperature=0.2, role="coder")
        log.info(f"Coder response received ({len(coder_response)} chars)")

        # Parse coder JSON (tolerate prose or fences around the object).
        try:
            # Find the outermost JSON object by balancing braces
            start = coder_response.find("{")
            if start == -1:
                raise json.JSONDecodeError("No opening brace found", coder_response, 0)
            depth = 0
            end = -1
            for i, ch in enumerate(coder_response[start:], start):
                if ch == "{":
                    depth += 1
                elif ch == "}":
                    depth -= 1
                    if depth == 0:
                        end = i
                        break
            if end == -1:
                raise json.JSONDecodeError("No matching closing brace", coder_response, start)
            coder_data = json.loads(coder_response[start:end + 1])
            file_changes = coder_data.get("files", []) or []
        except json.JSONDecodeError as e:
            log.error(f"Coder returned invalid JSON: {e}")
            errors.append({"phase": "coder", "message": f"Invalid JSON: {e}", "raw": coder_response[:500]})
            continue

        if not file_changes:
            log.info("Coder returned no file changes")

        # Apply file changes - only EXISTING source files, never workflows,
        # and never an empty content (that would blank a file).
        for fc in file_changes:
            rel = str(fc.get("path", "")).strip()
            content = fc.get("content")
            if not rel or not isinstance(content, str) or not content.strip():
                log.warning(f"Skipped malformed change: {rel or '(no path)'}")
                continue
            target = (repo_root / rel).resolve()
            allowed = (
                repo_root.resolve() in target.parents
                and target.is_file()
                and SRC_EXT.search(rel)
                and not rel.startswith(".github/workflows/")
            )
            if not allowed:
                log.warning(f"Skipped disallowed path: {rel}")
                continue
            target.write_text(content, encoding="utf-8")
            files_changed.add(rel)
            log.info(f"Written: {rel}")

        # --- Reviewer: run the REAL check command (a model cannot run builds) ---
        verify_command = os.getenv("VERIFY_COMMAND") or "npm run check"
        code, stdout, stderr = run_command(["bash", "-lc", verify_command], cwd=repo_root, timeout=1800)
        success = code == 0
        log.info(f"Reviewer: `{verify_command}` -> exit {code}")

        if success:
            new_errors: List[Any] = []
        else:
            # Keep the tail of the output: the real failure is usually at the end.
            tail = (stdout + "\n" + stderr).strip()[-6000:]
            new_errors = [{"phase": "reviewer", "message": f"`{verify_command}` exited {code}", "file": "", "stdout": tail}]

        if success:
            log.info("Build/test passed!")
            return {
                "success": True,
                "turns": turn,
                "files_changed": sorted(files_changed),
                "errors": errors,
                "error_guide": error_guide,
            }

        # Collect errors for next turn. The reviewer may return dicts or plain
        # strings ("file.ts:12: error ..."), so normalize both shapes.
        for err in new_errors:
            if isinstance(err, dict):
                entry = dict(err)
            else:
                entry = {"message": str(err)}
            entry.setdefault("phase", "reviewer")
            entry["stdout"] = stdout
            entry["stderr"] = stderr
            errors.append(entry)

        # Extract files mentioned in errors for context
        gaps = "\n".join(str(e) for e in errors)
        mentioned_files = extract_files_from_gaps(gaps)
        log.info(f"Files mentioned in errors: {mentioned_files}")

    log.warning(f"Max turns ({max_turns}) reached without success")
    return {
        "success": False,
        "turns": max_turns,
        "files_changed": sorted(files_changed),
        "errors": errors,
        "error_guide": error_guide,
    }


def main():
    import argparse

    parser = argparse.ArgumentParser(description="Multi-agent orchestration")
    parser.add_argument(
        "task",
        nargs="?",
        default="Review the latest push: fix errors first, then fill gaps, following the pipeline.",
        help="Task description (defaults to a review of the latest push)",
    )
    parser.add_argument("--repo-root", type=Path, default=Path.cwd(), help="Repository root")
    parser.add_argument("--max-turns", type=int, default=MAX_TURNS, help="Maximum orchestration turns")
    args = parser.parse_args()

    result = orchestrate(args.task, args.repo_root, args.max_turns)

    print(json.dumps(result, indent=2))
    sys.exit(0 if result["success"] else 1)


if __name__ == "__main__":
    main()
