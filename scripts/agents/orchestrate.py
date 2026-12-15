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
    last = ""
    for attempt in range(3):
        if attempt:
            time.sleep(10 * attempt)
        try:
            with urllib.request.urlopen(request, timeout=120) as response:
                data = json.loads(response.read().decode("utf-8"))
            content = ((data.get("choices") or [{}])[0].get("message") or {}).get("content")
            if content and content.strip():
                return content.strip()
            last = "empty content"
        except urllib.error.HTTPError as e:
            last = f"HTTP {e.code}: {e.read().decode('utf-8', 'replace')[:200]}"
        except (urllib.error.URLError, TimeoutError, OSError) as e:
            last = str(e)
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
    pattern = r"[\w./-]+\.(?:ts|tsx|kt|kts|mjs|js|py|json|md|yml|yaml|gradle)"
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

        # --- Coder: apply the guide ---
        coder_messages = [
            {
                "role": "system",
                "content": (
                    "You are a Coder implementing fixes based on the Architect's guide. "
                    "Output ONLY a JSON object with 'files' array: each entry has 'path' and 'content'."
                ),
            },
            {
                "role": "user",
                "content": f"Task: {task}\n\nArchitect Guide:\n{error_guide or 'No errors yet; implement the task from scratch.'}",
            },
        ]

        coder_response = chat(coder_messages, temperature=0.2, role="coder")
        log.info(f"Coder response received ({len(coder_response)} chars)")

        # Parse coder JSON
        try:
            coder_data = json.loads(coder_response)
            file_changes = coder_data.get("files", [])
        except json.JSONDecodeError as e:
            log.error(f"Coder returned invalid JSON: {e}")
            errors.append({"phase": "coder", "message": f"Invalid JSON: {e}", "raw": coder_response[:500]})
            continue

        # Apply file changes
        for fc in file_changes:
            path = repo_root / fc["path"]
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text(fc["content"])
            files_changed.add(fc["path"])
            log.info(f"Written: {fc['path']}")

        # --- Reviewer: run build/test ---
        reviewer_messages = [
            {
                "role": "system",
                "content": (
                    "You are a Reviewer running build and test commands. "
                    "Output ONLY a JSON object with 'success' (bool), 'errors' (array), 'stdout', 'stderr'."
                ),
            },
            {
                "role": "user",
                "content": f"Task: {task}\n\nRun the build/test commands for this project and report results.",
            },
        ]

        reviewer_response = chat(reviewer_messages, temperature=0.1, role="architect")
        log.info(f"Reviewer response received ({len(reviewer_response)} chars)")

        try:
            reviewer_data = json.loads(reviewer_response)
            success = reviewer_data.get("success", False)
            new_errors = reviewer_data.get("errors", [])
            stdout = reviewer_data.get("stdout", "")
            stderr = reviewer_data.get("stderr", "")
        except json.JSONDecodeError as e:
            log.error(f"Reviewer returned invalid JSON: {e}")
            errors.append({"phase": "reviewer", "message": f"Invalid JSON: {e}", "raw": reviewer_response[:500]})
            continue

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
