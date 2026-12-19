#!/usr/bin/env python3
"""Writes ONE community model set (question, answer, explanation) with SubQ Savant 1.4.

Each run appends a single set to content/community/model-sets/<subject>.json and
the workflow commits it. Subject rotates by UTC date across SUBJECTS, so every
run covers the next subject in the cycle - a continuing pipeline, not a batch.

Env:
    SUBQ_BASE_URL  (default https://api.subq.ai/v1)
    SUBQ_API_KEY   (required)
    SUBQ_MODEL     (default subq-savant-1.4)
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
TOTAL_MARKS_HINT = "NEB (+2) board style, 4-6 marks"
STRICT_JSON_REMINDER = (
    "\n\nIMPORTANT: Reply with ONLY a single raw JSON object containing keys "
    "question, answer, explanation. Do not include markdown or any text outside the JSON braces."
)


def _request_completion(base: str, key: str, model: str, system: str, user: str, use_json_mode: bool) -> str:
    payload = {
        "model": model,
        "messages": [
            {"role": "system", "content": system},
            {"role": "user", "content": user},
        ],
        "temperature": 1,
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
    with urllib.request.urlopen(req, timeout=300) as res:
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
    return {k: str(data[k]).strip() for k in ("question", "answer", "explanation")}


def generate_set(system: str, user: str) -> dict:
    base = os.environ.get("SUBQ_BASE_URL", "https://api.subq.ai/v1").rstrip("/")
    key = os.environ.get("SUBQ_API_KEY", "").strip()
    model = os.environ.get("SUBQ_MODEL", "subq-savant-1.4").strip()
    if not key:
        sys.exit("community_model_set: SUBQ_API_KEY is not set")
    use_json_mode = True
    prompt = user
    last_err = ""
    last_preview = ""
    for attempt in range(4):
        try:
            raw = _request_completion(base, key, model, system, prompt, use_json_mode)
            if not raw.strip():
                raise ValueError("empty content")
            last_preview = " ".join(raw.split())[:240]
            return parse_set(raw)
        except urllib.error.HTTPError as err:
            body_preview = ""
            try:
                body_preview = " ".join(err.read().decode("utf-8", "replace").split())[:240]
            except Exception:
                pass
            last_err = f"{err} ({body_preview})" if body_preview else str(err)
            if use_json_mode and err.code in (400, 422):
                use_json_mode = False
                try:
                    raw = _request_completion(base, key, model, system, prompt, False)
                    if not raw.strip():
                        raise ValueError("empty content")
                    last_preview = " ".join(raw.split())[:240]
                    return parse_set(raw)
                except urllib.error.HTTPError as inner_http:
                    inner_body = ""
                    try:
                        inner_body = " ".join(inner_http.read().decode("utf-8", "replace").split())[:240]
                    except Exception:
                        pass
                    last_err = f"{inner_http} ({inner_body})" if inner_body else str(inner_http)
                except (urllib.error.URLError, TimeoutError, ValueError, json.JSONDecodeError) as inner:
                    last_err = str(inner)
                    if isinstance(inner, (ValueError, json.JSONDecodeError)):
                        prompt = user + STRICT_JSON_REMINDER
        except (urllib.error.URLError, TimeoutError) as err:
            last_err = str(err)
        except (ValueError, json.JSONDecodeError) as err:
            last_err = str(err)
            prompt = user + STRICT_JSON_REMINDER
    suffix = f" (last reply preview: {last_preview!r})" if last_preview else ""
    sys.exit(f"community_model_set: failed after 4 attempts: {last_err}{suffix}")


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
    spec = KINDS[kind]
    day = datetime.now(timezone.utc).timetuple().tm_yday
    if kind == "cee":
        cee_subjects = [s for s in SUBJECTS if s != "nepali"]
        subject = cee_subjects[day % len(cee_subjects)]
    else:
        subject = SUBJECTS[day % len(SUBJECTS)]
    system = (
        f"You are Veer, {spec['system_intro'].format(subject=subject)} of the Ravikishan learning platform, "
        "writing one community model set for students. Standard of the best education platforms: "
        "exact, syllabus-accurate, complete. Reply with STRICT JSON only: "
        '{"question": string, "answer": string, "explanation": string}. '
        f"The question is {spec['marks']}. {spec['answer_rule']} "
        "The explanation says why it is right, step by step, first, second, third."
    )
    item = generate_set(system, spec["ask"].format(subject=subject))
    item.update(
        kind=kind,
        subject=subject,
        model=os.environ.get("SUBQ_MODEL", "subq-savant-1.4"),
        createdAt=datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
    )

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    path = OUT_DIR / spec["file"](subject)
    existing = json.loads(path.read_text(encoding="utf-8")) if path.is_file() else []
    existing.append(item)
    path.write_text(json.dumps(existing, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"community_model_set: appended 1 {kind} set to {path.relative_to(ROOT)} (total {len(existing)})")


if __name__ == "__main__":
    main()
