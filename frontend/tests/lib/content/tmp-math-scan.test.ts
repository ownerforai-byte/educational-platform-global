import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";
import { renderNoteHtml } from "@/lib/content/pipeline";

const ROOT = join(process.cwd(), "..", "content");
const SKIP_DIRS = new Set(["archive", "resources", "_assets", "community", "journal"]);
const MATH = /\$|\\\(|\\\[/;

function strings(v: unknown, file: string, key: string, out: Array<{ file: string; key: string; s: string }>) {
  if (typeof v === "string") {
    if (MATH.test(v)) out.push({ file, key, s: v });
  } else if (Array.isArray(v)) v.forEach((x) => strings(x, file, key + "[]", out));
  else if (v && typeof v === "object")
    for (const [k, x] of Object.entries(v)) strings(x, file, key ? `${key}.${k}` : k, out);
  return out;
}
const hits: Array<{ file: string; key: string; s: string }> = [];
function walk(dir: string) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) {
      if (SKIP_DIRS.has(e.name)) continue;
      walk(p);
    } else if (e.name.endsWith(".json")) {
      const rel = relative(ROOT, p).split("\\").join("/");
      try {
        strings(JSON.parse(readFileSync(p, "utf8")), rel, "", hits);
      } catch {
        /* skip unparseable */
      }
    }
  }
}
walk(ROOT);
strings(JSON.parse(readFileSync(join(ROOT, "_index.json"), "utf8")), "_index.json", "", hits);

describe("content math renders through the real pipeline", () => {
  it("no string produces a KaTeX error box or raw LaTeX", () => {
    const bad: Array<{ file: string; key: string; why: string; raw: string; s: string }> = [];
    for (const h of hits) {
      const html = renderNoteHtml(h.s);
      const visible = html.replace(/<annotation[\s\S]*?<\/annotation>/g, "").replace(/<[^>]+>/g, " ");
      const reasons: string[] = [];
      let raw = "";
      if (html.includes("katex-error")) reasons.push("katex-error");
      const m = /\\[a-zA-Z]{2,}/.exec(visible);
      if (m) {
        reasons.push("raw-latex-text");
        raw = visible.slice(Math.max(0, (m.index ?? 0) - 60), (m.index ?? 0) + 80);
      }
      if (/\\\(|\\\[/.test(visible)) reasons.push("raw-paren-delim");
      if (reasons.length) bad.push({ file: h.file, key: h.key, why: reasons.join(","), raw, s: h.s });
    }
    writeFileSync("C:/Users/ASUS/AppData/Local/Temp/neb/realscan-bad.json", JSON.stringify(bad, null, 1));
    const byCmd: Record<string, number> = {};
    for (const b of bad) {
      const m = /\\([a-zA-Z]{2,})/.exec(b.raw);
      const k = `${b.why}:${m ? "\\" + m[1] : "?"}`;
      byCmd[k] = (byCmd[k] || 0) + 1;
    }
    // eslint-disable-next-line no-console
    console.log(`scanned ${hits.length} · problems ${bad.length}`);
    console.log(byCmd);
    expect(bad.length).toBe(0);
  }, 1_800_000);
});
