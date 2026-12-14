import asyncio
import json
import logging
import os
import re
import sys
import time
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

# ─── local imports ───
from scripts.agents.coder import CoderAgent
from scripts.agents.planner import PlannerAgent
from scripts.agents.worker import WorkerAgent
from scripts.agents.guide import GuideAgent
from scripts.agents.verifier import VerifierAgent
from scripts.http_router import HTTPRouter
from scripts.llm_provider import get_llm_client

logger = logging.getLogger(__name__)

# ─── constants ───
MAX_PLAN_CHARS = 120_000
MAX_GUIDE_CHARS = 40_000
MAX_WORKER_CONTEXT = 80_000
MAX_VERIFIER_CONTEXT = 60_000
MAX_RETRIES = 3
RETRY_BACKOFF = 2.0


def _truncate(text: str, limit: int) -> str:
    """Truncate text to limit chars, appending a marker if truncated."""
    if len(text) <= limit:
        return text
    return text[:limit] + "\n\n[...truncated...]"


@dataclass
class OrchestrationResult:
    success: bool
    plan: str = ""
    guide: str = ""
    patches: List[Dict[str, Any]] = field(default_factory=list)
    verification: str = ""
    error: str = ""
    attempts: int = 0
    metadata: Dict[str, Any] = field(default_factory=dict)


class Orchestrator:
    def __init__(
        self,
        repo_root: Path,
        http_router: Optional[HTTPRouter] = None,
        max_retries: int = MAX_RETRIES,
    ):
        self.repo_root = repo_root
        self.http_router = http_router or HTTPRouter()
        self.max_retries = max_retries
        self.llm = get_llm_client()
        self.planner = PlannerAgent(self.llm, self.http_router)
        self.guide = GuideAgent(self.llm, self.http_router)
        self.coder = CoderAgent(self.llm, self.http_router)
        self.worker = WorkerAgent(self.llm, self.http_router)
        self.verifier = VerifierAgent(self.llm, self.http_router)

    async def run(self, issue: str) -> OrchestrationResult:
        """
        Main orchestration loop:
        1. Planner creates a plan from the issue
        2. Guide refines the plan into a guide
        3. Coder produces patches from the guide
        4. Worker applies patches
        5. Verifier checks the result
        Retries on failure up to max_retries.
        """
        attempt = 0
        last_error = ""

        while attempt < self.max_retries:
            attempt += 1
            logger.info(f"Orchestration attempt {attempt}/{self.max_retries}")

            try:
                # ─── 1. PLAN ───
                plan = await self.planner.run(issue)
                plan = _truncate(plan, MAX_PLAN_CHARS)
                logger.debug(f"Plan length: {len(plan)} chars")

                # ─── 2. GUIDE ───
                try:
                    error_plan = plan
                    if last_error:
                        error_plan = f"Previous attempt failed: {last_error}\n\n{plan}"
                    error_guide = await self.guide.run(error_plan)
                    error_guide = _truncate(error_guide, MAX_GUIDE_CHARS)
                except Exception:
                    logger.exception("guide pass failed; falling back to plan")
                    error_guide = _truncate(error_plan, MAX_GUIDE_CHARS)

                logger.debug(f"Guide length: {len(error_guide)} chars")

                # ─── 3. CODER ───
                patches = await self.coder.run(error_guide)
                logger.debug(f"Coder produced {len(patches)} patches")

                # ─── 4. WORKER ───
                worker_context = _truncate(error_guide, MAX_WORKER_CONTEXT)
                result = await self.worker.run(patches, worker_context)
                logger.debug(f"Worker result: {result}")

                # ─── 5. VERIFIER ───
                verifier_context = _truncate(error_guide, MAX_VERIFIER_CONTEXT)
                verification = await self.verifier.run(result, verifier_context)
                logger.debug(f"Verification: {verification[:200]}...")

                if "PASS" in verification.upper():
                    return OrchestrationResult(
                        success=True,
                        plan=plan,
                        guide=error_guide,
                        patches=patches,
                        verification=verification,
                        attempts=attempt,
                    )

                last_error = verification
                logger.warning(f"Verification failed: {verification[:500]}")

            except Exception as e:
                last_error = str(e)
                logger.exception(f"Orchestration attempt {attempt} failed")

            # Backoff before retry
            if attempt < self.max_retries:
                await asyncio.sleep(RETRY_BACKOFF ** attempt)

        return OrchestrationResult(
            success=False,
            plan=plan if "plan" in locals() else "",
            guide=error_guide if "error_guide" in locals() else "",
            patches=patches if "patches" in locals() else [],
            verification=last_error,
            error=last_error,
            attempts=attempt,
        )
