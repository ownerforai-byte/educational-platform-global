#!/usr/bin/env python3
"""Builds agent-config.json for the multi-agent pipeline from environment variables.

Run inside the GitHub Actions job, where the repository secrets are exposed as
environment variables. The file is written to $RUNNER_TEMP so it never lands in
the repository, and its path is printed as `AGENT_CONFIG=<path>` for
$GITHUB_ENV.

Model blocks are read from <PREFIX>_BASE_URL / _API_KEY / _MODEL plus optional
_TEMPERATURE / _MAX_TOKENS / _TIMEOUT:

    SUBQ_*    architect/planner   (default base https://api.subq.ai/v1)
    NVIDIA_*  coder              (default base https://integrate.api.nvidia.com/v1)
    DPI_*     coder              (base/model from your DPI Code account)
"""
import json
import os
import sys
from datetime import datetime, timezone


def model(prefix: str, defaults: dict) -> dict:
    def get(name: str) -> str:
        return os.environ.get(f"{prefix}_{name}", "").strip()

    base = get("BASE_URL") or defaults.get("base_url", "")
    key = get("API_KEY")
    name = get("MODEL") or defaults.get("model", "")
    missing = [f"{prefix}_{n}" for n, v in (("BASE_URL", base), ("API_KEY", key), ("MODEL", name)) if not v]
    if missing:
        sys.exit(f"make_config: missing {', '.join(missing)}")
    return {
        "name": prefix.lower(),
        "base_url": base,
        "api_key": key,
        "model": name,
        "temperature": float(get("TEMPERATURE") or 0.2),
        "max_tokens": int(get("MAX_TOKENS") or 4000),
        "timeout": int(get("TIMEOUT") or 300),
    }


def main() -> None:
    config = {
        "run_id": datetime.now(timezone.utc).strftime("%Y%m%d-%H%M%S"),
        # Standard OpenAI chat-completions formatting only: system/user/assistant
        # messages, never the newer `developer` role some free endpoints reject.
        "api_style": "chat_completions",
        "disable_developer_role": True,
        "verify_command": os.environ.get("VERIFY_COMMAND", "npm run check"),
        "max_files_per_agent": int(os.environ.get("MAX_FILES_PER_AGENT", "5")),
        "architect": model("SUBQ", {"base_url": "https://api.subq.ai/v1", "model": "subq-savant-1.4"}),
        "coders": [
            model("NVIDIA", {"base_url": "https://integrate.api.nvidia.com/v1", "model": "nvidia/nemotron-3-ultra-550b-a55b"}),
        ],
    }
    # Optional second coder: included only when its secrets are configured,
    # so a missing DPI account never blocks the pipeline.
    if os.environ.get("DPI_BASE_URL") and os.environ.get("DPI_API_KEY") and os.environ.get("DPI_MODEL"):
        config["coders"].append(model("DPI", {}))
    out = os.path.join(os.environ.get("RUNNER_TEMP", "."), "agent-config.json")
    with open(out, "w", encoding="utf-8") as handle:
        json.dump(config, handle, indent=2)
    print(f"AGENT_CONFIG={out}")


if __name__ == "__main__":
    main()
