# -*- coding: utf-8 -*-
"""Validate all 42 .jsonl files in training-datasets/.

Checks per file:
- Exactly 50 lines, no blank lines
- Each line is valid JSON with non-empty 'instruction' and 'response' strings
- No duplicate instructions (case-insensitive) per file
- UTF-8 encoding
"""
import json
import os
import sys

OUT_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

EXPECTED_FILES = set()
for g in (6, 7, 8, 9, 10):
    for subj in ("english", "nepali", "math", "social", "optional-math"):
        EXPECTED_FILES.add(f"class{g}-{subj}.jsonl")
    EXPECTED_FILES.add("class8-science-v2.jsonl" if g == 8 else f"class{g}-science.jsonl")
for g in (11, 12):
    for subj in ("english", "nepali", "math", "biology", "physics", "chemistry"):
        EXPECTED_FILES.add(f"class{g}-{subj}.jsonl")

def validate_file(path):
    issues = []
    try:
        with open(path, "r", encoding="utf-8") as f:
            lines = f.readlines()
    except Exception as e:
        return [f"Cannot read file: {e}"]

    if len(lines) != 50:
        issues.append(f"Expected 50 lines, got {len(lines)}")

    seen = set()
    for i, line in enumerate(lines, 1):
        stripped = line.strip()
        if not stripped:
            issues.append(f"Line {i}: blank line")
            continue
        try:
            obj = json.loads(stripped)
        except json.JSONDecodeError as e:
            issues.append(f"Line {i}: invalid JSON: {e}")
            continue
        if not isinstance(obj, dict):
            issues.append(f"Line {i}: not a JSON object")
            continue
        inst = obj.get("instruction")
        resp = obj.get("response")
        if not isinstance(inst, str) or not inst.strip():
            issues.append(f"Line {i}: 'instruction' missing or empty")
        if not isinstance(resp, str) or not resp.strip():
            issues.append(f"Line {i}: 'response' missing or empty")
        if isinstance(inst, str):
            key = inst.strip().lower()
            if key in seen:
                issues.append(f"Line {i}: duplicate instruction: {inst[:60]}...")
            seen.add(key)
    return issues

def main():
    actual_files = set(f for f in os.listdir(OUT_DIR) if f.endswith(".jsonl"))
    missing = EXPECTED_FILES - actual_files
    extra = actual_files - EXPECTED_FILES
    if missing:
        print(f"MISSING {len(missing)} files:")
        for m in sorted(missing):
            print(f"  - {m}")
    if extra:
        print(f"EXTRA {len(extra)} files (not in expected set):")
        for e in sorted(extra):
            print(f"  - {e}")

    total_rows = 0
    all_issues = []
    for fname in sorted(EXPECTED_FILES):
        path = os.path.join(OUT_DIR, fname)
        if not os.path.exists(path):
            continue
        issues = validate_file(path)
        with open(path, "r", encoding="utf-8") as f:
            rows = len(f.readlines())
        total_rows += rows
        if issues:
            all_issues.append((fname, issues))

    print(f"\n=== Validation Summary ===")
    print(f"Files checked: {len(EXPECTED_FILES)}")
    print(f"Total rows: {total_rows}")
    if not all_issues and not missing and not extra:
        print("All files valid. No issues found.")
        return 0
    else:
        print(f"\nIssues in {len(all_issues)} file(s):")
        for fname, issues in all_issues:
            print(f"\n  {fname}:")
            for iss in issues:
                print(f"    - {iss}")
        return 1

if __name__ == "__main__":
    sys.exit(main())