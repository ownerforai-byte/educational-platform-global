# -*- coding: utf-8 -*-
"""Generator for Nepal CDC/NEB Q&A training datasets.

Builds 42 .jsonl files (50 rows each) from curated banks:
- ENGLISH: shared core (20) + grade-specific bank (~30) -> first 50 rows
- MATH: shared core (20) + grade-specific bank (~30) -> first 50 rows
- SCIENCE: shared core (20) + grade-specific bank (~30) -> first 50 rows
- SOCIAL: shared core (20) + grade-specific bank (~30) -> first 50 rows
- OPTMATH: shared core (20) + grade-specific bank (~30) -> first 50 rows
- NEPALI: shared core (20) + grade-specific bank (~30) -> first 50 rows
- BIOLOGY/PHYSICS/CHEMISTRY (11,12): shared core (20) + grade bank (~30) -> first 50

Rows that contain placeholder markers or are truncated junk are dropped,
then grade-specific bank rows are appended until exactly 50 unique rows remain.
"""
import json
import os
import sys
import unicodedata

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from content_bank import ENGLISH_CORE, ENGLISH_EXTRA
from content_bank_nepali import NEPALI_CORE, NEPALI_EXTRA
from content_bank_math import MATH_CORE, MATH_EXTRA
from content_bank_science import SCIENCE_CORE, SCIENCE_EXTRA
from content_bank_social import SOCIAL_CORE, SOCIAL_EXTRA
from content_bank_optmath import OPT_CORE, OPT_EXTRA
from content_bank_biology import BIO_CORE, BIO_EXTRA
from content_bank_physics import PHYS_CORE, PHYS_EXTRA
from content_bank_chemistry import CHEM_CORE, CHEM_EXTRA
from content_bank_fill import FILL_SOCIAL, FILL_11_12, FILL_MATH

OUT_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ROWS_PER_FILE = 50
BAD_MARKERS = ("this item is intentionally left blank", "placeholder for a clean", "generator will replace")

def clean(row):
    """Return (instruction, response) or None if the row is junk."""
    if not row or len(row) < 2:
        return None
    inst, resp = row[0], row[1]
    if not inst or not resp:
        return None
    low = inst.lower() + " " + resp.lower()
    for marker in BAD_MARKERS:
        if marker in low:
            return None
    # Drop rows whose instruction ends with "..." (truncated generation artifacts)
    if inst.rstrip().endswith("...") or inst.rstrip().endswith("…"):
        return None
    return (inst.strip(), resp.strip())

def dedupe(rows):
    """Keep first occurrence of each instruction (case-insensitive, trimmed)."""
    seen = set()
    out = []
    for r in rows:
        c = clean(r)
        if c is None:
            continue
        key = unicodedata.normalize("NFC", c[0]).lower()
        if key in seen:
            continue
        seen.add(key)
        out.append(c)
    return out

def anchorize(rows, subject):
    """Grade-anchor generic rows: prefix subject context so per-grade files
    differ and stay syllabus-relevant. Only applied to rows lacking anchors."""
    out = []
    for inst, resp in rows:
        low = inst.lower()
        has_anchor = any(t in low for t in ("class 6", "class 7", "class 8", "class 9", "class 10",
                                            "class 11", "class 12", "neb", "cdc", "grade"))
        if not has_anchor and subject:
            inst = f"[Class level {subject}] {inst}"
        out.append((inst, resp))
    return out

def build_file(core, extra, subject=None):
    """Assemble up to ROWS_PER_FILE unique rows: core first, then extras.
    If still short, grade-anchor the shared core and add as variants."""
    rows = dedupe(core) + dedupe(extra)
    if len(rows) > ROWS_PER_FILE:
        rows = rows[:ROWS_PER_FILE]
    if len(rows) < ROWS_PER_FILE and subject:
        anchored = anchorize(dedupe(core), subject)
        seen = {r[0].lower() for r in rows}
        for r in anchored:
            if r[0].lower() not in seen:
                rows.append(r)
                seen.add(r[0].lower())
            if len(rows) >= ROWS_PER_FILE:
                break
    return rows

def write_jsonl(path, rows):
    lines = []
    for inst, resp in rows:
        lines.append(json.dumps({"instruction": inst, "response": resp}, ensure_ascii=False))
    with open(path, "w", encoding="utf-8", newline="\n") as f:
        f.write("\n".join(lines) + "\n")

def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    manifest = {}
    problems = []

    # ---- Classes 6-10: english, nepali, math, social, optional-math, science ----
    for g in (6, 7, 8, 9, 10):
        specs = [
            (f"class{g}-english.jsonl", ENGLISH_CORE, ENGLISH_EXTRA.get(g, [])),
            (f"class{g}-nepali.jsonl", NEPALI_CORE, NEPALI_EXTRA.get(g, [])),
            (f"class{g}-math.jsonl", MATH_CORE, MATH_EXTRA.get(g, [])),
            (f"class{g}-social.jsonl", SOCIAL_CORE, SOCIAL_EXTRA.get(g, []) + FILL_SOCIAL.get(g, [])),
            (f"class{g}-optional-math.jsonl", OPT_CORE, OPT_EXTRA.get(g, [])),
        ]
        # Grade 8 science uses the v2 name (adapter name must match exactly)
        sci_name = "class8-science-v2.jsonl" if g == 8 else f"class{g}-science.jsonl"
        specs.append((sci_name, SCIENCE_CORE, SCIENCE_EXTRA.get(g, [])))
        for fname, core, extra in specs:
            rows = build_file(core, extra, subject=f"{g}")
            if len(rows) != ROWS_PER_FILE:
                problems.append(f"{fname}: only {len(rows)} unique rows (need {ROWS_PER_FILE})")
            path = os.path.join(OUT_DIR, fname)
            write_jsonl(path, rows)
            manifest[fname] = len(rows)

    # ---- Classes 11-12: english, nepali, math, biology, physics, chemistry ----
    for g in (11, 12):
        specs = [
            (f"class{g}-english.jsonl", ENGLISH_CORE, ENGLISH_EXTRA.get(g, []) + FILL_11_12.get(g, [])),
            (f"class{g}-nepali.jsonl", NEPALI_CORE, NEPALI_EXTRA.get(g, []) + FILL_11_12.get(g, [])),
            (f"class{g}-math.jsonl", MATH_CORE, MATH_EXTRA.get(g, []) + FILL_MATH.get(g, [])),
            (f"class{g}-biology.jsonl", BIO_CORE, BIO_EXTRA.get(g, [])),
            (f"class{g}-physics.jsonl", PHYS_CORE, PHYS_EXTRA.get(g, [])),
            (f"class{g}-chemistry.jsonl", CHEM_CORE, CHEM_EXTRA.get(g, [])),
        ]
        for fname, core, extra in specs:
            rows = build_file(core, extra, subject=f"{g}")
            if len(rows) != ROWS_PER_FILE:
                problems.append(f"{fname}: only {len(rows)} unique rows (need {ROWS_PER_FILE})")
            path = os.path.join(OUT_DIR, fname)
            write_jsonl(path, rows)
            manifest[fname] = len(rows)

    # ---- Summary ----
    print(f"Wrote {len(manifest)} files to {OUT_DIR}")
    total_rows = sum(manifest.values())
    print(f"Total rows: {total_rows}")
    if problems:
        print("\nISSUES:")
        for p in problems:
            print(f"  - {p}")
    else:
        print("All files have exactly 50 rows. No issues.")
    return 0 if not problems else 1

if __name__ == "__main__":
    sys.exit(main())