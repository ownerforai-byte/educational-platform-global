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


def chat(messages: List[Dict[str, str]], model: str = "gpt-4o", temperature: float = 0.2) -> str:
    """
    Call the LLM API with the given messages.
    Raises RuntimeError on provider errors, timeouts, or rate limits.
    """
    import openai

    client = openai.OpenAI(api_key=os.getenv("OPENAI_API_KEY"))
    if not client.api_key:
        raise RuntimeError("OPENAI_API_KEY not set")

    try:
        response = client.chat.completions.create(
            model=model,
            messages=messages,
            temperature=temperature,
            max_tokens=MAX_TOKENS_PER_TURN,
            timeout=60.0,
        )
        content = response.choices[0].message.content
        if content is None:
            raise RuntimeError("Empty response from LLM")
        return content.strip()
    except openai.APITimeoutError as e:
        raise RuntimeError(f"LLM request timed out: {e}") from e
    except openai.RateLimitError as e:
        raise RuntimeError(f"LLM rate limit exceeded: {e}") from e
    except openai.APIError as e:
        raise RuntimeError(f"LLM API error: {e}") from e
    except Exception as e:
        raise RuntimeError(f"Unexpected LLM error: {e}") from e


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
            error_guide = chat(architect_messages, model="gpt-4o", temperature=0.1)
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

        coder_response = chat(coder_messages, model="gpt-4o", temperature=0.2)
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

        reviewer_response = chat(reviewer_messages, model="gpt-4o", temperature=0.1)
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

        # Collect errors for next turn
        for err in new_errors:
            err["phase"] = err.get("phase", "reviewer")
            err["stdout"] = stdout
            err["stderr"] = stderr
            errors.append(err)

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
