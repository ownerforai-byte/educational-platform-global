/**
 * bio-notes-fill — NEB fill pass for scaffolded biology concept notes.
 * Replaces scaffold placeholder slots inside the <h2>Notes</h2> section:
 *   S1  §1 intro placeholder        -> authored intro paragraph
 *   S2  §2 "Fill order…" lead       -> authored lead sentence
 *   S3  §3 three empty <tbody>      -> authored rows (t1, t2, t3)
 *   S3b §3 table-note boilerplate   -> authored table note
 *   S4  §4 figure-slot boilerplate  -> authored figure note
 *   S5  §5 worked-examples placeholder -> authored worked examples (<ul>)
 *   S6  §6 terms lead boilerplate   -> authored terms lead
 *   S7  §7 exam-zone placeholder    -> authored NEB past-question map
 *   S8  §8 summary placeholder      -> authored self-check block
 * Idempotent: skips files whose slots are already filled.
 * Usage: node content-tools/bio-notes-fill/fill.cjs [--check]
 */
const fs = require("fs");
const path = require("path");

const data11 = require("./data-11.cjs");
const data12 = [
  require("./data-12-1.cjs"),
  require("./data-12-2.cjs"),
  require("./data-12-3.cjs"),
  require("./data-12-4.cjs"),
  require("./data-12-5.cjs"),
].reduce((a, m) => Object.assign(a, m), {});
const DATA = Object.assign({}, data11, data12);

const ROOT = path.resolve(__dirname, "..", "..");

function esc(s) { return s; } // content is authored HTML, trusted

function fillFile(rel, d, checkOnly) {
  const abs = path.join(ROOT, rel);
  let s = fs.readFileSync(abs, "utf8");
  const i = s.indexOf("<h2>Notes</h2>");
  if (i === -1) return { rel, ok: false, why: "no Notes section" };
  const head = s.slice(0, i);
  let seg = s.slice(i);
  const segEnd = seg.indexOf("</section>");
  const tail = seg.slice(segEnd);
  seg = seg.slice(0, segEnd);
  const misses = [];

  // S1 intro
  const s1re = /<p>Opening frame for[\s\S]*?fill pass\.<\/p>/;
  if (s1re.test(seg)) {
    if (!checkOnly) seg = seg.replace(s1re, "<p>" + esc(d.intro) + "</p>");
  } else misses.push("S1");

  // S2 lead (unclosed <p> ... </li>)
  const s2re = /<p>Fill order per concept:[\s\S]*?Pioneer style\.<\/li>/;
  if (s2re.test(seg)) {
    if (!checkOnly) seg = seg.replace(s2re, "<p>" + esc(d.lead) + "</p></li>");
  } else misses.push("S2");

  // S3 empty tbodies inside §3 only
  const h3 = seg.indexOf("<h3>3. Classified tables");
  const h4 = seg.indexOf("<h3>4. Diagrams");
  if (h3 !== -1 && h4 !== -1) {
    let tsec = seg.slice(h3, h4);
    const empties = (tsec.match(/<tbody>\s*<\/tbody>/g) || []).length;
    if (empties === 3) {
      if (!checkOnly) {
        const rows = (rowsArr) => "<tbody>" + rowsArr.map(r => "<tr>" + r.map(c => "<td>" + esc(c) + "</td>").join("") + "</tr>").join("") + "</tbody>";
        let n = 0;
        tsec = tsec.replace(/<tbody>\s*<\/tbody>/g, () => rows([d.t1rows, d.t2rows, d.t3rows][n++]));
        seg = seg.slice(0, h3) + tsec + seg.slice(h4);
      }
    } else misses.push("S3(" + empties + ")");
  } else misses.push("S3-scope");

  // S3b table note
  const s3re = /<p>Tables carry examples in every classification and characteristics row[^<]*\(§3\.3\)\.<\/li>/;
  if (s3re.test(seg)) {
    if (!checkOnly) seg = seg.replace(s3re, "<p>" + esc(d.tableNote) + "</p></li>");
  } else misses.push("S3b");

  // S4 figure note
  const s4re = /<p>Figure slots are declared up front \(§3\.4\):[\s\S]*?license-recorded at fill\.<\/li>/;
  if (s4re.test(seg)) {
    if (!checkOnly) seg = seg.replace(s4re, "<p>" + esc(d.figs) + "</p></li>");
  } else misses.push("S4");

  // S5 worked examples
  const s5re = /<p>≥ 6 worked examples with solved steps[\s\S]*?written in the unit fill pass\.<\/p>/;
  if (s5re.test(seg)) {
    if (!checkOnly) {
      const ul = "<ul>" + d.examples.map(e => "<li>" + esc(e) + "</li>").join("") + "</ul>";
      seg = seg.replace(s5re, "<p>" + esc(d.examplesLead) + "</p>" + ul);
    }
  } else misses.push("S5");

  // S6 terms lead
  const s6re = /<p>Every new term defined once; exam-grade definitions live here and in keyPoints \(block VI\)\.<\/li>/;
  if (s6re.test(seg)) {
    if (!checkOnly) seg = seg.replace(s6re, "<p>" + esc(d.termsLead) + "</p></li>");
  } else misses.push("S6");

  // S7 exam zone
  const s7re = /<p>NEB past-question map \(long\/short\)[\s\S]*?seeded exam fields of this file when present\.<\/li>/;
  if (s7re.test(seg)) {
    if (!checkOnly) seg = seg.replace(s7re, "<p>" + esc(d.exam) + "</p></li>");
  } else misses.push("S7");

  // S8 summary/self-check
  const s8re = /<p>5–10 line chapter summary, self-check questions and the common-confusions list \(block VIII\) — completed in the unit fill pass\.<\/li>/;
  if (s8re.test(seg)) {
    if (!checkOnly) seg = seg.replace(s8re, "<p>" + esc(d.selfcheck) + "</p></li>");
  } else misses.push("S8");

  if (!checkOnly && misses.length === 0) {
    fs.writeFileSync(abs, head + seg + tail, "utf8");
  }
  return { rel, ok: misses.length === 0, misses };
}

function main() {
  const checkOnly = process.argv.includes("--check");
  let done = 0, failed = 0;
  for (const [rel, d] of Object.entries(DATA)) {
    const abs = path.join(ROOT, rel);
    if (!fs.existsSync(abs)) { console.log("MISSING FILE: " + rel); failed++; continue; }
    const r = fillFile(rel, d, checkOnly);
    if (r.ok) done++; else { failed++; console.log("SKIP " + rel + " -> " + r.misses.join(",") + (r.why ? " " + r.why : "")); }
  }
  console.log((checkOnly ? "checked" : "filled") + ": " + done + ", skipped: " + failed);
}
main();
