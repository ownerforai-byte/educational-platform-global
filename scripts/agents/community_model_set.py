#!/usr/bin/env python3
"""Writes community model sets (question, answer, explanation) using a free-model pool.

Primary pool (round-robin + automatic failover per round):
  1. Z.AI GLM Free  (`ZAI_API_KEY` / `GLM_API_KEY` / `ZHIPU_API_KEY`)
       - Base URL: `ZAI_BASE_URL` (default https://api.z.ai/api/paas/v4)
       - Model:    `ZAI_MODEL`    (default glm-4.7-flash)
  2. Sybil Hub      (`SYBIL_API_KEY`)
       - Base URL: `SYBIL_BASE_URL` (default https://api.hub.sybil.com/v1)
       - Models:   `SYBIL_MODELS` (comma-separated), defaulting to verified
                   open-weight models
  3. NVIDIA NIM Free (`NVIDIA_API_KEY` / `NIM_API_KEY`)
       - Base URL: `NVIDIA_BASE_URL` (default https://integrate.api.nvidia.com/v1)
       - Models:   `NVIDIA_MODELS` (comma-separated) or `NVIDIA_MODEL`
  4. SubQ fallback (`SUBQ_API_KEY`, only when configured)
       - Base URL: `SUBQ_BASE_URL` (default https://api.subq.ai/v1)
       - Model:    `SUBQ_MODEL`    (default subq-savant-1.4)

Each round appends a set to `content/community/model-sets/<subject>.json` (NEB) or
`cee-<subject>.json` (CEE), deduplicating against existing questions and writing
incrementally after every successful round.

Env:
    SET_KIND       neb | cee (default neb)
    ROUNDS         1..25 (default 1; workflows pass 25)
    ZAI_BASE_URL, ZAI_API_KEY (or GLM_API_KEY / ZHIPU_API_KEY), ZAI_MODEL
    SYBIL_BASE_URL, SYBIL_API_KEY, SYBIL_MODELS
    NVIDIA_BASE_URL, NVIDIA_API_KEY (or NIM_API_KEY), NVIDIA_MODEL, NVIDIA_MODELS
    SUBQ_BASE_URL, SUBQ_API_KEY, SUBQ_MODEL
"""
import json
import os
import re
import sys
import urllib.error
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent.parent
OUT_DIR = ROOT / "content" / "community" / "model-sets"
SUBJECTS = ["physics", "chemistry", "biology", "mathematics", "english", "nepali"]
CLASSES = ["class-11", "class-12"]
TOTAL_MARKS_HINT = "NEB (+2) board style, 4-6 marks"
STRICT_JSON_REMINDER = (
    "\n\nIMPORTANT: Reply with ONLY a single raw JSON object containing keys "
    "question, answer, explanation. Do not include markdown or any text outside the JSON braces."
)

DEFAULT_ZAI_BASE_URL = "https://api.z.ai/api/paas/v4"
DEFAULT_ZAI_MODEL = "glm-4.7-flash"
DEFAULT_SYBIL_BASE_URL = "https://api.hub.sybil.com/v1"
DEFAULT_SYBIL_MODELS = [
    "RecursiveSI/flint-v1.1",
    "zai-org/GLM-5.3-Flash",
    "deepseek-ai/DeepSeek-V4.1-Flash-1214",
    "Qwen/Qwen3.6-35B-A3B-FP8",
    "openai/gpt-oss-20b",
]
DEFAULT_NVIDIA_BASE_URL = "https://integrate.api.nvidia.com/v1"
DEFAULT_NVIDIA_MODELS = [
    "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning",
]
DEFAULT_SUBQ_BASE_URL = "https://api.subq.ai/v1"
DEFAULT_SUBQ_MODEL = "subq-savant-1.4"


def _env_first(*names: str) -> str:
    for name in names:
        val = os.environ.get(name, "").strip()
        if val:
            return val
    return ""


def build_provider_pool() -> list[dict]:
    """Build the ordered pool of configured free providers (+ optional SubQ fallback)."""
    pool: list[dict] = []

    zai_key = _env_first("ZAI_API_KEY", "GLM_API_KEY", "ZHIPU_API_KEY")
    if zai_key:
        zai_base = (_env_first("ZAI_BASE_URL", "ZAI_API_URL") or DEFAULT_ZAI_BASE_URL).rstrip("/")
        zai_model = _env_first("ZAI_MODEL") or DEFAULT_ZAI_MODEL
        pool.append({"provider": "zai", "base": zai_base, "key": zai_key, "model": zai_model})

    sybil_key = _env_first("SYBIL_API_KEY")
    if sybil_key:
        sybil_base = (_env_first("SYBIL_BASE_URL") or DEFAULT_SYBIL_BASE_URL).rstrip("/")
        sybil_models_env = _env_first("SYBIL_MODELS")
        sybil_models = (
            [m.strip() for m in sybil_models_env.split(",") if m.strip()]
            if sybil_models_env
            else list(DEFAULT_SYBIL_MODELS)
        )
        for m in sybil_models:
            pool.append({"provider": "sybil", "base": sybil_base, "key": sybil_key, "model": m})

    nvidia_key = _env_first("NVIDIA_API_KEY", "NIM_API_KEY")
    if nvidia_key:
        nv_base = (_env_first("NVIDIA_BASE_URL", "NVIDIA_API_URL") or DEFAULT_NVIDIA_BASE_URL).rstrip("/")
        models_env = _env_first("NVIDIA_MODELS")
        if models_env:
            nv_models = [m.strip() for m in models_env.split(",") if m.strip()]
        else:
            single = _env_first("NVIDIA_MODEL")
            nv_models = [single] + [m for m in DEFAULT_NVIDIA_MODELS if m != single] if single else list(DEFAULT_NVIDIA_MODELS)
        for m in nv_models:
            pool.append({"provider": "nvidia", "base": nv_base, "key": nvidia_key, "model": m})

    subq_key = _env_first("SUBQ_API_KEY")
    if subq_key:
        subq_base = (_env_first("SUBQ_BASE_URL") or DEFAULT_SUBQ_BASE_URL).rstrip("/")
        subq_model = _env_first("SUBQ_MODEL") or DEFAULT_SUBQ_MODEL
        pool.append({"provider": "subq", "base": subq_base, "key": subq_key, "model": subq_model})

    return pool


def _request_completion(
    provider: str,
    base: str,
    key: str,
    model: str,
    system: str,
    user: str,
    use_json_mode: bool,
) -> str:
    payload = {
        "model": model,
        "messages": [
            {"role": "system", "content": system},
            {"role": "user", "content": user},
        ],
        "temperature": 1 if provider == "subq" else 0.9,
        "max_tokens": 4000,
    }
    if use_json_mode:
        payload["response_format"] = {"type": "json_object"}
    req = urllib.request.Request(
        base + "/chat/completions",
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json", "Authorization": f"Bearer {key}"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=180) as res:
        data = json.loads(res.read().decode("utf-8"))
    msg = (data.get("choices") or [{}])[0].get("message") or {}
    content = msg.get("content") or ""
    if content.strip():
        return content
    return msg.get("reasoning_content") or ""


def parse_set(raw: str) -> dict:
    cleaned = raw.strip()
    cleaned = re.sub(r"^```(?:json)?\s*", "", cleaned, flags=re.IGNORECASE)
    cleaned = re.sub(r"\s*```$", "", cleaned)
    start, end = cleaned.find("{"), cleaned.rfind("}")
    if start == -1 or end <= start:
        raise ValueError("no JSON object in the reply")
    chunk = cleaned[start : end + 1]
    try:
        data = json.loads(chunk, strict=False)
    except json.JSONDecodeError:
        sanitized = re.sub(r'\\(?![\\\"/bfnrtu])', r"\\\\", chunk)
        data = json.loads(sanitized, strict=False)
    if not isinstance(data, dict):
        raise ValueError("reply JSON is not an object")
    missing = [k for k in ("question", "answer", "explanation") if not str(data.get(k, "")).strip()]
    if missing:
        raise ValueError(f"reply missing {', '.join(missing)}")
    out = {k: str(data[k]).strip() for k in ("question", "answer", "explanation")}
    extra = str(data.get("extraSolution") or "").strip()
    if extra:
        out["extraSolution"] = extra
    return out


def _normalize_question(text: str) -> str:
    return re.sub(r"\s+", " ", str(text or "").strip().lower())


def generate_set_with_pool(
    pool: list[dict],
    system: str,
    user: str,
    start_idx: int,
    dead_entries: set[tuple[str, str]] | None = None,
) -> tuple[dict, str, str]:
    """Try providers starting at `start_idx` (round-robin) and fail over automatically."""
    n = len(pool)
    errors: list[str] = []
    dead = dead_entries if dead_entries is not None else set()
    for offset in range(n):
        entry = pool[(start_idx + offset) % n]
        provider = entry["provider"]
        base = entry["base"]
        key = entry["key"]
        model = entry["model"]
        if (provider, model) in dead:
            continue
        use_json_mode = True
        prompt = user
        for attempt in range(2):
            try:
                raw = _request_completion(provider, base, key, model, system, prompt, use_json_mode)
                if not raw.strip():
                    raise ValueError("empty content")
                parsed = parse_set(raw)
                return parsed, provider, model
            except urllib.error.HTTPError as err:
                body_preview = ""
                try:
                    body_preview = " ".join(err.read().decode("utf-8", "replace").split())[:180]
                except Exception:
                    pass
                errors.append(f"{provider}/{model}: HTTP {err.code} {body_preview}")
                if err.code in (404, 410):
                    dead.add((provider, model))
                    break
                if use_json_mode and err.code in (400, 422):
                    use_json_mode = False
                    continue
                # Rate limit / auth / server error -> fail over to next model right away.
                break
            except (urllib.error.URLError, TimeoutError) as err:
                errors.append(f"{provider}/{model}: {err}")
                break
            except (ValueError, json.JSONDecodeError) as err:
                errors.append(f"{provider}/{model}: {err}")
                prompt = user + STRICT_JSON_REMINDER
                use_json_mode = False
    raise RuntimeError("all providers failed -> " + " | ".join(errors[-6:]))


# Each kind writes its own file family: <subject>.json (NEB) and cee-<subject>.json
# (CEE entrance, single-best-response MCQ).
KINDS = {
    "neb": {
        "system_intro": "the NEB (+2) {subject} teacher",
        "ask": "Write ONE {subject} model set now, a topic not yet covered this month.",
        "marks": TOTAL_MARKS_HINT,
        "answer_rule": "The answer is complete with working, units and the final result.",
        "file": lambda subject: f"{subject}.json",
    },
    "cee": {
        "system_intro": "the CEE (MEC Common Entrance) {subject} examiner",
        "ask": "Write ONE CEE entrance single-best-response MCQ now for {subject}, a topic not yet covered this month.",
        "marks": "CEE format: one MCQ with options A-D, recall/understanding/application mix",
        "answer_rule": "The answer states the correct option letter and its text.",
        "file": lambda subject: f"cee-{subject}.json",
    },
}


def main() -> None:
    kind = os.environ.get("SET_KIND", "neb").strip().lower()
    if kind not in KINDS:
        sys.exit(f"community_model_set: unknown SET_KIND {kind!r} (use {' or '.join(KINDS)})")

    pool = build_provider_pool()
    if not pool:
        sys.exit(
            "community_model_set: no provider API key configured "
            "(set ZAI_API_KEY, SYBIL_API_KEY, NVIDIA_API_KEY, or SUBQ_API_KEY)"
        )

    try:
        rounds_raw = int(os.environ.get("ROUNDS", "1").strip() or "1")
    except ValueError:
        rounds_raw = 1
    rounds = max(1, min(25, rounds_raw))

    spec = KINDS[kind]
    subjects = [s for s in SUBJECTS if s != "nepali"] if kind == "cee" else list(SUBJECTS)
    day = datetime.now(timezone.utc).timetuple().tm_yday

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    generated = 0
    failed = 0
    skipped_dups = 0
    dead_entries: set[tuple[str, str]] = set()

    provider_summary = ", ".join(f"{p['provider']}:{p['model']}" for p in pool)
    print(f"community_model_set: kind={kind} rounds={rounds} pool=[{provider_summary}]")

    for round_idx in range(rounds):
        subject = subjects[(day + round_idx) % len(subjects)]
        class_level = CLASSES[(day + round_idx) % len(CLASSES)]
        class_label = "Class 11" if class_level == "class-11" else "Class 12"
        path = OUT_DIR / spec["file"](subject)
        existing = json.loads(path.read_text(encoding="utf-8")) if path.is_file() else []
        seen_questions = {_normalize_question(row.get("question", "")) for row in existing if isinstance(row, dict)}

        avoid_snippets = [
            str(row.get("question", "")).strip().replace("\n", " ")[:90]
            for row in existing[-6:]
            if isinstance(row, dict) and row.get("question")
        ]
        avoid_note = (
            "\nAvoid repeating these recent questions:\n- " + "\n- ".join(avoid_snippets)
            if avoid_snippets
            else ""
        )

        extra_rules = os.environ.get("EXTRA_CREATOR_RULES", "").strip()
        system = (
            f"You are Verner, {spec['system_intro'].format(subject=subject)} of the Verner learning platform, "
            f"writing one {class_label} NEB syllabus community model set for students. Standard of the best education platforms: "
            "exact, syllabus-accurate, complete. Reply with STRICT JSON only: "
            '{"question": string, "answer": string, "explanation": string, "extraSolution": string}. '
            f"The question is {spec['marks']} ({class_label} scope). {spec['answer_rule']} "
            "The explanation says why it is right, step by step, first, second, third. "
            "Write solutions normally without exposing extra details or advanced English vocabulary lessons. "
            "For Math, do each step simply. Keep extraordinary/extra extended solutions out of the normal fields and "
            "put them only in extraSolution (reserved for Pro & Owner tier; empty string if none)."
            + (f" {extra_rules}" if extra_rules else "")
        )
        user_prompt = (
            spec["ask"].format(subject=subject)
            + f" (Class: {class_label}; Round {round_idx + 1}/{rounds}; pick a distinct {class_label} syllabus topic.)"
            + avoid_note
        )

        try:
            item, provider, model = generate_set_with_pool(
                pool, system, user_prompt, round_idx, dead_entries
            )
        except Exception as err:
            failed += 1
            print(
                f"community_model_set: [round {round_idx + 1}/{rounds}] {kind}/{subject} FAILED: {err}",
                file=sys.stderr,
            )
            continue

        norm_q = _normalize_question(item["question"])
        if norm_q in seen_questions:
            skipped_dups += 1
            print(
                f"community_model_set: [round {round_idx + 1}/{rounds}] {kind}/{subject} skipped duplicate from {provider}:{model}"
            )
            continue

        item.update(
            kind=kind,
            subject=subject,
            classLevel=class_level,
            provider=provider,
            model=model,
            createdAt=datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        )
        existing.append(item)
        path.write_text(json.dumps(existing, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        generated += 1
        print(
            f"community_model_set: [round {round_idx + 1}/{rounds}] appended 1 {kind} set "
            f"to {path.relative_to(ROOT)} via {provider}:{model} (total {len(existing)})"
        )

    print(
        f"community_model_set: done kind={kind} generated={generated} "
        f"duplicates={skipped_dups} failed={failed}"
    )
    if generated == 0 and skipped_dups == 0:
        sys.exit(f"community_model_set: 0 sets generated across {rounds} round(s)")


if __name__ == "__main__":
    main()
