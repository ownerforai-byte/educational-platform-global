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
import sys
import urllib.error
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent.parent
OUT_DIR = ROOT / "content" / "community" / "model-sets"
SUBJECTS = ["physics", "chemistry", "biology", "mathematics", "english", "nepali"]
TOTAL_MARKS_HINT = "NEB (+2) board style, 4-6 marks"


def chat(system: str, user: str) -> str:
    base = os.environ.get("SUBQ_BASE_URL", "https://api.subq.ai/v1").rstrip("/")
    key = os.environ.get("SUBQ_API_KEY", "").strip()
    model = os.environ.get("SUBQ_MODEL", "subq-savant-1.4").strip()
    if not key:
        sys.exit("community_model_set: SUBQ_API_KEY is not set")
    body = json.dumps(
        {
            "model": model,
            "messages": [
                {"role": "system", "content": system},
                {"role": "user", "content": user},
            ],
            "temperature": 1,
            "max_tokens": 2000,
        }
    ).encode("utf-8")
    req = urllib.request.Request(
        base + "/chat/completions",
        data=body,
        headers={"Content-Type": "application/json", "Authorization": f"Bearer {key}"},
        method="POST",
    )
    last = ""
    for attempt in range(3):
        try:
            with urllib.request.urlopen(req, timeout=300) as res:
                data = json.loads(res.read().decode("utf-8"))
            content = (data.get("choices") or [{}])[0].get("message", {}).get("content") or ""
            if content.strip():
                return content
            last = "empty content"
        except (urllib.error.URLError, urllib.error.HTTPError, TimeoutError) as err:
            last = str(err)
    sys.exit(f"community_model_set: SubQ failed after 3 attempts: {last}")


def parse_set(raw: str) -> dict:
    start, end = raw.find("{"), raw.rfind("}")
    if start == -1 or end <= start:
        sys.exit("community_model_set: no JSON object in the reply")
    data = json.loads(raw[start : end + 1])
    missing = [k for k in ("question", "answer", "explanation") if not str(data.get(k, "")).strip()]
    if missing:
        sys.exit(f"community_model_set: reply missing {', '.join(missing)}")
    return {k: str(data[k]).strip() for k in ("question", "answer", "explanation")}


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
    subject = SUBJECTS[day % len(SUBJECTS)]
    system = (
        f"You are Veer, {spec['system_intro'].format(subject=subject)} of the Ravikishan learning platform, "
        "writing one community model set for students. Standard of the best education platforms: "
        "exact, syllabus-accurate, complete. Reply with STRICT JSON only: "
        '{"question": string, "answer": string, "explanation": string}. '
        f"The question is {spec['marks']}. {spec['answer_rule']} "
        "The explanation says why it is right, step by step, first, second, third."
    )
    raw = chat(system, spec["ask"].format(subject=subject))
    item = parse_set(raw)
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
