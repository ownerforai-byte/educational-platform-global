import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { renderNoteHtml } from "@/lib/content/pipeline";

describe("debug one string", () => {
  it("prints output", () => {
    const files = [
      ["notes/concepts/class-11/mathematics/calculus/01-limits-of-function.json", "numericals", 0],
      ["formulas/class-12/chemistry/amines/01-amines-formulas.json", "notes", 0],
    ];
    for (const [f, key, idx] of files as Array<[string, string, number]>) {
      const data = JSON.parse(readFileSync(join(process.cwd(), "..", "content", f), "utf8"));
      const s: string = data[key][idx];
      const html = renderNoteHtml(s);
      const visible = html.replace(/<annotation[\s\S]*?<\/annotation>/g, "").replace(/<[^>]+>/g, " ");
      const m = /\\[a-zA-Z]{2,}/.exec(visible);
      console.log(`\n==== ${f} [${key}][${idx}]`);
      console.log("INPUT:", JSON.stringify(s.slice(0, 320)));
      console.log("RAW MATCH:", JSON.stringify(m ? visible.slice(Math.max(0, (m.index ?? 0) - 120), (m.index ?? 0) + 160) : null));
      console.log("katex-error:", html.includes("katex-error"));
      if (html.includes("katex-error")) {
        const i = html.indexOf("katex-error");
        console.log("ERR CTX:", JSON.stringify(html.slice(i - 200, i + 400)));
      }
    }
    expect("done").toBe("force-log");
  });
});
