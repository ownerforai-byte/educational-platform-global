/**
 * bio-tabs-fill — fills/enriches the content tabs (Confusion-family sections) of
 * biology concept notes with real, topic-specific NEB-style content.
 * Modes: "replace" — section currently holds generic boilerplate → full swap.
 *        "enrich"  — section is real but thin → append authored items.
 * Idempotent: skips when authored items are already present.
 * Usage: node content-tools/bio-tabs-fill/fill.cjs [--check]
 */
const fs = require("fs");
const path = require("path");
const DATA = [
  "data-11-a.cjs", "data-11-b.cjs", "data-11-c.cjs", "data-11-d.cjs", "data-11-e.cjs", "data-12.cjs",
].filter(f => fs.existsSync(path.join(__dirname, f)))
 .map(f => require("./" + f))
 .reduce((a, m) => Object.assign(a, m), {});
const ROOT = path.resolve(__dirname, "..", "..");
const GENERIC_FAMILIES = [
  "Worked: identify given", "Give the character and one example", "State the contrast",
  "Name a use or a limit", "Order in a sequence is part of the answer", "Write the table",
  "Write the contrast", "Match the organism to the character", "Match the example to the category",
  "Do not swap classes", "A sequence has an order", "Do not swap the two sides",
  "No verified PYQ in the bank", "Contrast Example Limit", "CharacterExampleContrastUse", "IUPAC", "locant",
];
const strip = (s) => s.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const sig = (s) => strip(s).toLowerCase().slice(0, 45);

function fillSection(html, title, spec) {
  // find the <section class="field"><h2>title</h2> ... </section> containing this h2
  const hIdx = html.indexOf("<h2>" + title + "</h2>");
  if (hIdx === -1) return { html, why: "no h2" };
  const sIdx = html.lastIndexOf("<section", hIdx);
  const eIdx = html.indexOf("</section>", hIdx);
  if (sIdx === -1 || eIdx === -1) return { html, why: "no section" };
  const openEnd = html.indexOf(">", sIdx) + 1;
  let seg = html.slice(openEnd, eIdx);
  const before = html.slice(0, openEnd), after = html.slice(eIdx);
  const cur = strip(seg);
  if (spec.mode === "replace") {
    if (!GENERIC_FAMILIES.some(g => cur.toLowerCase().includes(g.toLowerCase())))
      return { html, why: "not boilerplate (safety skip)" };
    const items = spec.items.map(i => "<li>" + i + "</li>").join("");
    return { html: before + "\n<h2>" + title + "</h2><ul>" + items + "</ul>\n" + after, why: null };
  }
  // enrich: append items to the first <ul> in the section
  if (spec.items.some(i => cur.toLowerCase().includes(sig(i)))) return { html, why: null }; // already present
  const ulStart = seg.indexOf("<ul>");
  const ulEnd = seg.lastIndexOf("</ul>");
  if (ulStart === -1 || ulEnd === -1) return { html, why: "no ul" };
  const add = spec.items.map(i => "<li>" + i + "</li>").join("");
  seg = seg.slice(0, ulEnd) + add + seg.slice(ulEnd);
  return { html: before + seg + after, why: null };
}

function main() {
  const checkOnly = process.argv.includes("--check");
  let done = 0, skip = 0;
  const skips = [];
  for (const [rel, tabs] of Object.entries(DATA)) {
    const abs = path.join(ROOT, rel);
    if (!fs.existsSync(abs)) { skips.push(rel + " MISSING"); skip++; continue; }
    let html = fs.readFileSync(abs, "utf8");
    let ok = true;
    for (const [title, spec] of Object.entries(tabs)) {
      const r = fillSection(html, title, spec);
      if (r.why) { ok = false; skips.push(rel + " [" + title + "] " + r.why); }
      else html = r.html;
    }
    if (ok && !checkOnly) fs.writeFileSync(abs, html, "utf8");
    ok ? done++ : skip++;
  }
  console.log((checkOnly ? "checked ok" : "filled") + ": " + done + ", skipped: " + skip);
  skips.slice(0, 20).forEach(s => console.log("  " + s));
}
main();
