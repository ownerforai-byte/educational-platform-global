"""Generate the offline A4-styled NEB English solution book from the enriched
content JSONs — one page per unit, plus an index. Output: artifacts/english-neb/
"""
import json, os, re, html as htmlmod

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = [
    ("SECTION I · LANGUAGE DEVELOPMENT", "content/notes/concepts/class-11/english/language-development", "unit"),
    ("SECTION II · LITERATURE — SHORT STORIES", "content/notes/concepts/class-11/english/reading-and-comprehension", "story"),
    ("SECTION II · LITERATURE — POEMS", "content/notes/concepts/class-11/english/reading-and-comprehension", "poem"),
    ("SECTION II · LITERATURE — ESSAYS", "content/notes/concepts/class-11/english/literature-essays-plays", "essay"),
    ("SECTION II · LITERATURE — ONE-ACT PLAYS", "content/notes/concepts/class-11/english/literature-essays-plays", "play"),
]
OUT = os.path.join(ROOT, "artifacts", "english-neb")
os.makedirs(OUT, exist_ok=True)

CSS = """
 body{font-family:Georgia,serif;max-width:820px;margin:0 auto;padding:30px 40px;background:#fdfcf8;color:#1d1f24;line-height:1.75}
 h1{font-size:1.7em;border-bottom:4px double #333;padding-bottom:8px}
 h2{font-size:1.25em;background:#1a2a4a;color:#fff;padding:6px 14px;margin-top:40px;border-left:8px solid #c9a227}
 h3{color:#a41e2f;margin-top:26px}
 .page{border-top:2px dashed #999;margin-top:36px;padding-top:6px;text-align:center;font-size:.8em;color:#777;letter-spacing:2px}
 table{border-collapse:collapse;width:100%;margin:10px 0;font-size:.92em}
 th{background:#1a2a4a;color:#fff;padding:6px 10px;text-align:left}
 td{border:1px solid #ddd;padding:6px 10px}
 tr:nth-child(even) td{background:#f6f3ea}
 a{color:#1a2a4a}
 nav{background:#f3efe4;border:1.5px solid #c9a227;border-radius:8px;padding:14px 20px;margin:14px 0}
 nav h2{background:none;color:#1a2a4a;border:none;padding:0;margin:10px 0 4px}
 nav ol{margin:4px 0 12px 20px}
"""

def md_to_html(md: str) -> str:
    out = []
    in_table = False
    in_svg = False
    for raw in md.split("\n"):
        line = raw.rstrip()
        if line.startswith("```"):
            in_svg = not in_svg
            continue
        if in_svg:
            continue
        if line.startswith("|"):
            cells = [c.strip() for c in line.strip("|").split("|")]
            if all(re.fullmatch(r":?-{2,}:?", c) for c in cells):
                continue
            if not in_table:
                out.append("<table>")
                in_table = True
                out.append("<tr>" + "".join(f"<th>{htmlmod.escape(c)}</th>" for c in cells) + "</tr>")
            else:
                out.append("<tr>" + "".join(f"<td>{inline(c)}</td>" for c in cells) + "</tr>")
            continue
        if in_table:
            out.append("</table>")
            in_table = False
        if line.startswith("### "):
            out.append("<h3>" + inline(line[4:]) + "</h3>")
        elif line.startswith("## "):
            out.append("<h2>" + inline(line[3:]) + "</h2>")
        elif line.startswith("# "):
            out.append("<h1>" + inline(line[2:]) + "</h1>")
        elif line.startswith("- "):
            out.append("<li>" + inline(line[2:]) + "</li>")
        elif line.strip():
            out.append("<p>" + inline(line) + "</p>")
    if in_table:
        out.append("</table>")
    return "\n".join(out)

def inline(s: str) -> str:
    s = htmlmod.escape(s)
    s = re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", s)
    s = re.sub(r"\*(.+?)\*", r"<i>\1</i>", s)
    return s

def page(title: str, body: str, footer: str = "") -> str:
    return f"""<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8"><title>{htmlmod.escape(title)} | NEB Grade 11 English</title>
<style>{CSS}</style></head><body>
{body}
<div class="page">{footer}</div>
</body></html>"""

index_groups = []

for section_title, src_dir, _kind in SRC:
    files = sorted(f for f in os.listdir(os.path.join(ROOT, src_dir)) if f.endswith(".json"))
    # A file without generatedAt is a stale duplicate ONLY when another file
    # with the same topicSlug carries generatedAt.
    fresh_slugs = set()
    for f in files:
        try:
            dd = json.load(open(os.path.join(ROOT, src_dir, f), encoding="utf-8"))
            if dd.get("generatedAt"):
                fresh_slugs.add(dd.get("topicSlug", f[:-5]))
        except Exception:
            pass
    group = {"title": section_title, "items": []}
    for f in files:
        d = json.load(open(os.path.join(ROOT, src_dir, f), encoding="utf-8"))
        title = d.get("title", f)
        if not d.get("generatedAt") and d.get("topicSlug", f[:-5]) in fresh_slugs:
            continue
        # legacy overview files that predate the per-unit pages
        if d.get("topicSlug") in {"reading-comprehension", "short-story-and-poetry", "drama-and-novel"}:
            continue
        if _kind == "story" and not d.get("topicSlug", "").startswith("short-story"):
            continue
        if _kind == "poem" and not d.get("topicSlug", "").startswith("poem"):
            continue
        notes = d.get("notes", [])
        body = [f"<h1>{htmlmod.escape(title)}</h1>"]
        for n in notes:
            body.append(md_to_html(n))
        slug = d.get("topicSlug", f[:-5])
        fname = slug + ".html"
        body.append(f'<p style="text-align:center"><a href="index.html">← Back to the book index</a></p>')
        open(os.path.join(OUT, fname), "w", encoding="utf-8", newline="\n").write(
            page(title, "\n".join(body), "NEB Grade 11 Compulsory English · CDC 2077 · offline solution book")
        )
        group["items"].append((title, fname))
    if group["items"]:
        index_groups.append(group)

# Build index
parts = ["""<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8"><title>NEB Grade 11 English — Complete Solution Book</title>
<style>""" + CSS + """</style></head><body>
<h1>NEB GRADE 11 · COMPULSORY ENGLISH — COMPLETE SOLUTION BOOK</h1>
<p><b>CDC Sanothimi Bhaktapur · Edition 2077 BS (2020 AD)</b> · Every unit solved: comprehension,
critical thinking, keywords with synonyms and antonyms, grammar boxes — the same content that
appears inside the app, rendered here as printable A4 pages.</p>"""]
for g in index_groups:
    parts.append(f"<nav><h2>{htmlmod.escape(g['title'])}</h2><ol>")
    for title, fname in g["items"]:
        parts.append(f'<li><a href="{fname}">{htmlmod.escape(title)}</a></li>')
    parts.append("</ol></nav>")
parts.append('<div class="page">END OF BOOK · 37 units · generated from the app content so the two never drift apart</div>')
open(os.path.join(OUT, "index.html"), "w", encoding="utf-8", newline="\n").write("".join(parts))

count = sum(len(g["items"]) for g in index_groups)
print("pages written:", count, "| index updated")
