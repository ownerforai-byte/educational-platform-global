#!/usr/bin/env python3
"""Completes incomplete (EMPTY or THIN) concept notes under content/notes/concepts/.

Uses the same verified free-model provider pool as `community_model_set.py`:
  1. Z.AI GLM Free   (ZAI_API_KEY / GLM_API_KEY / ZHIPU_API_KEY)
  2. Sybil Hub       (SYBIL_API_KEY)
  3. NVIDIA NIM Free (NVIDIA_API_KEY / NIM_API_KEY)
  4. SubQ fallback   (SUBQ_API_KEY, temperature=1)

Selection rules match `frontend/lib/content/placeholders.ts` and
`frontend/scripts/content/validate.ts`:
  - EMPTY: raw file matches any PLACEHOLDER_MARKERS entry
  - THIN:  `notes` is missing or has fewer than 3 entries

Priority order:
  1. class-11 & class-12 EMPTY notes first
  2. class-11 & class-12 THIN notes
  3. class-10 down to class-6 EMPTY & THIN notes

Env:
    ROUNDS        1..50 (default 25)
    CLASS_FILTER  "all" (default) or comma-separated class dirs like "class-11,class-12"
"""
import json
import os
import re
import sys
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent.parent
CONCEPTS_DIR = ROOT / "content" / "notes" / "concepts"

# Exact mirror of frontend/lib/content/placeholders.ts
PLACEHOLDER_MARKERS = (
    "class 11 concept",
    "key point 1",
    "key formula 1",
    "[insert",
    "placeholder — run content generation",
    "mindmap placeholder",
)

MIN_NOTES_FOR_BODY = 3
TARGET_MIN_NOTES = 5

# Reuse provider pool setup from sibling script.
SCRIPT_DIR = Path(__file__).resolve().parent
if str(SCRIPT_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPT_DIR))

from community_model_set import build_provider_pool  # noqa: E402

ALLOWED_MERGE_KEYS = (
    "notes",
    "keyPoints",
    "formulas",
    "examples",
    "examNotes",
    "confusion",
    "mcs",
)


def is_placeholder_text(raw: str) -> bool:
    low = raw.lower()
    return any(marker in low for marker in PLACEHOLDER_MARKERS)


def classify_note(path: Path) -> tuple[str, dict | None]:
    """Return ('EMPTY' | 'THIN' | 'BODY' | 'INVALID', parsed_json)."""
    try:
        raw = path.read_text(encoding="utf-8")
        data = json.loads(raw)
    except Exception:
        return "INVALID", None
    if not isinstance(data, dict):
        return "INVALID", None
    if is_placeholder_text(raw):
        return "EMPTY", data
    notes = data.get("notes")
    if not isinstance(notes, list) or len(notes) < MIN_NOTES_FOR_BODY:
        return "THIN", data
    return "BODY", data


def class_rank(class_dir: str) -> int:
    m = re.match(r"class-(\d+)$", class_dir)
    if not m:
        return 99
    num = int(m.group(1))
    if num == 11:
        return 0
    if num == 12:
        return 1
    # Then 10, 9, 8, 7, 6...
    return 20 - num


def find_incomplete_notes(class_filter: set[str] | None) -> list[tuple[int, int, str, Path, str, dict]]:
    """Return sorted queue: (state_rank, class_rank, rel_path, path, state, data)."""
    queue: list[tuple[int, int, str, Path, str, dict]] = []
    if not CONCEPTS_DIR.is_dir():
        return queue

    for file in sorted(CONCEPTS_DIR.rglob("*.json")):
        if file.name == "plan.json" or file.name.startswith("_"):
            continue
        rel = file.relative_to(CONCEPTS_DIR)
        parts = rel.parts
        if len(parts) < 3:
            continue
        class_dir = parts[0]
        if class_filter and class_dir not in class_filter:
            continue
        state, data = classify_note(file)
        if state not in ("EMPTY", "THIN") or data is None:
            continue
        state_rank = 0 if state == "EMPTY" else 1
        c_rank = class_rank(class_dir)
        # Keep Class 11 & 12 strictly ahead of everything else.
        bucket = 0 if class_dir in ("class-11", "class-12") else 1
        queue.append((bucket * 10 + state_rank, c_rank, str(rel).replace("\\", "/"), file, state, data))

    queue.sort(key=lambda item: (item[0], item[1], item[2]))
    return queue


def _is_language_subject(subject_dir: str) -> bool:
    low = subject_dir.lower()
    return "english" in low or "nepali" in low


def _is_nepali_subject(subject_dir: str) -> bool:
    return "nepali" in subject_dir.lower()


def _request_json(provider: str, base: str, key: str, model: str, system: str, user: str, use_json_mode: bool) -> str:
    payload = {
        "model": model,
        "messages": [
            {"role": "system", "content": system},
            {"role": "user", "content": user},
        ],
        "temperature": 1 if provider == "subq" else 0.7,
        "max_tokens": 5000,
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
    return content if content.strip() else (msg.get("reasoning_content") or "")


def parse_and_validate(raw: str, is_language: bool) -> dict:
    cleaned = raw.strip()
    cleaned = re.sub(r"^```(?:json)?\s*", "", cleaned, flags=re.IGNORECASE)
    cleaned = re.sub(r"\s*```$", "", cleaned)
    start, end = cleaned.find("{"), cleaned.rfind("}")
    if start == -1 or end <= start:
        raise ValueError("no JSON object in reply")
    chunk = cleaned[start : end + 1]
    try:
        data = json.loads(chunk, strict=False)
    except json.JSONDecodeError:
        sanitized = re.sub(r'\\(?![\\\"/bfnrtu])', r"\\\\", chunk)
        data = json.loads(sanitized, strict=False)
    if not isinstance(data, dict):
        raise ValueError("reply is not a JSON object")

    def clean_str_list(val: object, max_items: int = 20) -> list[str]:
        if not isinstance(val, list):
            return []
        out = []
        for entry in val:
            s = str(entry).strip()
            if s and not is_placeholder_text(s):
                out.append(s[:4000])
            if len(out) >= max_items:
                break
        return out

    notes = clean_str_list(data.get("notes"), 16)
    if len(notes) < TARGET_MIN_NOTES:
        raise ValueError(f"notes has only {len(notes)} clean items (need >= {TARGET_MIN_NOTES})")

    result: dict = {
        "notes": notes,
        "keyPoints": clean_str_list(data.get("keyPoints"), 10),
        "examples": clean_str_list(data.get("examples"), 8),
        "examNotes": clean_str_list(data.get("examNotes"), 8),
        "confusion": clean_str_list(data.get("confusion"), 8),
    }

    formulas = clean_str_list(data.get("formulas"), 10)
    if formulas and not is_language:
        result["formulas"] = formulas
    elif not is_language:
        result["formulas"] = []

    raw_mcs = data.get("mcs")
    clean_mcs = []
    if isinstance(raw_mcs, list):
        for m in raw_mcs[:6]:
            if not isinstance(m, dict):
                continue
            q = str(m.get("question", "")).strip()
            opts = [str(o).strip() for o in (m.get("options") or []) if str(o).strip()][:4]
            ans = str(m.get("answer", "")).strip().upper()[:1]
            exp = str(m.get("explanation", "")).strip()
            if not q or len(opts) != 4 or ans not in ("A", "B", "C", "D"):
                continue
            if is_placeholder_text(q) or any(is_placeholder_text(o) for o in opts):
                continue
            item = {"question": q[:2000], "options": [o[:1000] for o in opts], "answer": ans}
            if exp and not is_placeholder_text(exp):
                item["explanation"] = exp[:2000]
            clean_mcs.append(item)
    if clean_mcs:
        result["mcs"] = clean_mcs

    return result


def generate_with_pool(
    pool: list[dict],
    system: str,
    user: str,
    start_idx: int,
    is_language: bool,
    dead_entries: set[tuple[str, str]],
) -> tuple[dict, str, str]:
    n = len(pool)
    errors: list[str] = []
    for offset in range(n):
        entry = pool[(start_idx + offset) % n]
        provider, base, key, model = entry["provider"], entry["base"], entry["key"], entry["model"]
        if (provider, model) in dead_entries:
            continue
        use_json_mode = True
        for _attempt in range(2):
            try:
                raw = _request_json(provider, base, key, model, system, user, use_json_mode)
                if not raw.strip():
                    raise ValueError("empty content")
                parsed = parse_and_validate(raw, is_language)
                return parsed, provider, model
            except urllib.error.HTTPError as err:
                body = ""
                try:
                    body = " ".join(err.read().decode("utf-8", "replace").split())[:180]
                except Exception:
                    pass
                errors.append(f"{provider}/{model}: HTTP {err.code} {body}")
                if err.code in (404, 410):
                    dead_entries.add((provider, model))
                    break
                if use_json_mode and err.code in (400, 422):
                    use_json_mode = False
                    continue
                break
            except (urllib.error.URLError, TimeoutError) as err:
                errors.append(f"{provider}/{model}: {err}")
                break
            except (ValueError, json.JSONDecodeError) as err:
                errors.append(f"{provider}/{model}: {err}")
                use_json_mode = False
    raise RuntimeError("all providers failed -> " + " | ".join(errors[-6:]))


def main() -> None:
    pool = build_provider_pool()
    if not pool:
        sys.exit(
            "complete_notes: no provider API key configured "
            "(set ZAI_API_KEY, SYBIL_API_KEY, NVIDIA_API_KEY, or SUBQ_API_KEY)"
        )

    try:
        rounds_raw = int(os.environ.get("ROUNDS", "25").strip() or "25")
    except ValueError:
        rounds_raw = 25
    rounds = max(1, min(50, rounds_raw))

    cf_raw = os.environ.get("CLASS_FILTER", "all").strip().lower()
    class_filter = None if cf_raw in ("", "all") else {c.strip() for c in cf_raw.split(",") if c.strip()}

    queue = find_incomplete_notes(class_filter)
    print(f"complete_notes: found {len(queue)} incomplete concept notes (rounds={rounds}, filter={cf_raw or 'all'})")
    if not queue:
        print("complete_notes: all matching concept notes are already complete.")
        return

    targets = queue[:rounds]
    completed = 0
    failed = 0
    dead_entries: set[tuple[str, str]] = set()

    for idx, (_prio, _crank, rel_path, file_path, state, existing) in enumerate(targets):
        parts = Path(rel_path).parts
        class_dir = parts[0]
        subject_dir = parts[1]
        unit_dir = parts[2]
        title = str(existing.get("title") or existing.get("topicTitle") or file_path.stem).strip()
        topic_title = str(existing.get("topicTitle") or title).strip()
        is_language = _is_language_subject(subject_dir)
        is_nepali = _is_nepali_subject(subject_dir)

        lang_rule = (
            "Write in clear, accurate Nepali (Devanagari script) matching the official Nepal CDC curriculum."
            if is_nepali
            else "Write in clear, accurate English matching the official Nepal CDC / NEB curriculum."
        )
        formula_rule = (
            "Set \"formulas\" to []."
            if is_language
            else "Provide 2-6 key formulas using $...$ LaTeX notation inside \"formulas\"."
        )

        system = (
            "You are Verner, an expert Nepal CDC/NEB curriculum author. "
            "Complete ONE syllabus concept note with accurate, publication-grade content. "
            f"{lang_rule} "
            "Reply with STRICT JSON only (no markdown fences, no commentary) with keys: "
            '{"notes": [6-10 rich paragraph/bullet strings], "keyPoints": [4-6 concise strings], '
            '"formulas": [strings], "examples": [2-4 worked examples], '
            '"examNotes": [3-5 board exam tips], "confusion": [2-4 common mistakes and fixes], '
            '"mcs": [{"question": str, "options": [4 strings], "answer": "A"|"B"|"C"|"D", "explanation": str}]}. '
            f"{formula_rule} "
            "NEVER emit placeholder text like 'Key point 1', 'Key formula 1', 'Class 11 concept', or '[insert ...]'."
        )
        user = (
            f"Complete this {state} concept note:\n"
            f"- Class: {class_dir}\n"
            f"- Subject: {subject_dir}\n"
            f"- Unit: {unit_dir}\n"
            f"- Title: {title}\n"
            f"- Topic: {topic_title}\n"
            f"- Existing notes preview: {json.dumps(existing.get('notes', []), ensure_ascii=False)[:500]}"
        )

        try:
            generated, provider, model = generate_with_pool(
                pool, system, user, idx, is_language, dead_entries
            )
        except Exception as err:
            failed += 1
            print(f"complete_notes: [{idx + 1}/{len(targets)}] {rel_path} FAILED: {err}", file=sys.stderr)
            continue

        updated = dict(existing)
        for key in ALLOWED_MERGE_KEYS:
            if key in generated:
                updated[key] = generated[key]

        tmp_path = file_path.with_suffix(".json.tmp")
        tmp_path.write_text(json.dumps(updated, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        tmp_path.replace(file_path)
        completed += 1
        print(f"complete_notes: [{idx + 1}/{len(targets)}] completed {rel_path} ({state}) via {provider}:{model}")

    remaining = max(0, len(queue) - completed)
    print(f"complete_notes: done completed={completed} failed={failed} remaining={remaining}")
    if len(targets) > 0 and completed == 0:
        sys.exit(1)


if __name__ == "__main__":
    main()
