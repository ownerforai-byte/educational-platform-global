#!/usr/bin/env node
/**
 * Chemistry XI — NEB A4 workbook builder.
 *
 * Renders the white plain-paper A4 sheets under
 * `frontend/public/resources/chemistry-xi/` from the authored unit data in
 * `chemistry-xi-data-*.mjs`:
 *
 *   chapters/index.html                 contents sheet (unit → chapter tabs)
 *   chapters/uNN-<unit-id>.html         12 solved questions, 3 × 4 grid
 *   chapters/concept/uNN-<unit-id>.html 6 conceptual two-mark answers, 2 × 3
 *
 * Answer style contract (every item): state the principle, relate it to the
 * neighbouring concept, contrast it where the paper asks for a contrast, and
 * answer exactly what was asked — in NEB answer style.
 *
 * Run: node content-tools/generators/build-chemistry-xi-workbook.mjs
 */

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { UNITS as P1 } from "./chemistry-xi-data-1.mjs";
import { UNITS as P2 } from "./chemistry-xi-data-2.mjs";
import { UNITS as P3 } from "./chemistry-xi-data-3.mjs";
import { UNITS as P4 } from "./chemistry-xi-data-4.mjs";

const UNITS = [...P1, ...P2, ...P3, ...P4];
const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = join(HERE, "..", "..", "frontend", "public", "resources", "chemistry-xi", "chapters");

const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const page = (title, desc, body) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="stylesheet" href="/resources/chemistry-xi/a4/workbook.css">
</head>
<body>
${body}
</body>
</html>
`;

function solvedSheet(unit) {
  const nn = String(unit.no).padStart(2, "0");
  const cells = unit.solved
    .map(
      (q, i) => `<div class="cell">
<p class="tag">${esc(q.tag)}</p>
<p class="q"><span class="n">Q${i + 1}.</span>${esc(q.q)}&nbsp;<span class="mk">[${q.mk}]</span></p>
<p class="work">${esc(q.work)}</p>
<p class="ans">${esc(q.ans)}</p>
</div>`
    )
    .join("\n");
  const body = `<section class="sheet" aria-label="${esc(unit.title)} — solved sheet 1">
<header class="masthead">
<div class="stream"><span>NEB · Class XI</span><span>Chemistry (Che. 201)</span></div>
<h1>Unit ${unit.no} · ${esc(unit.title)} — solved workbook</h1>
<p class="topics"><b>Chapters</b> ${esc(unit.topics.join(" · "))}</p>
<p class="note">NEB answer style — <b>state</b> the principle → <b>relate</b> it to its neighbours → <b>contrast</b> where the paper asks → answer exactly what is asked. <a class="tablink" href="concept/u${nn}-${unit.id}.html">Two-mark conceptual tab →</a></p>
</header>
<div class="grid" data-cols="3" data-rows="4">
${cells}
</div>
<footer class="foot">
<span>Chemistry XI · Unit ${unit.no} of 16</span>
<span class="mid">${esc(unit.title)}</span>
<span>Sheet 1 of 1 · ${unit.solved.length} solved questions</span>
</footer>
</section>
`;
  return page(
    `Unit ${unit.no} ${unit.title} — Chemistry XI workbook`,
    `${unit.title} — ${unit.solved.length} solved NEB-style questions covering ${unit.topics.join(", ")}.`,
    body,
  );
}

function conceptSheet(unit) {
  const nn = String(unit.no).padStart(2, "0");
  const cells = unit.concept
    .map(
      (q, i) => `<div class="cell">
<p class="tag">${esc(q.tag)}</p>
<p class="q"><span class="n">C${i + 1}.</span>${esc(q.q)}&nbsp;<span class="mk">[2]</span></p>
<p class="ansblock">${esc(q.ans)}</p>
</div>`
    )
    .join("\n");
  const body = `<section class="sheet" aria-label="${esc(unit.title)} — conceptual answers 1">
<header class="masthead">
<div class="stream"><span>NEB Grade 11 · Chemistry (Che. 201)</span><span>Chemistry XI — Workbook · conceptual answers</span></div>
<h1>Unit ${unit.no} · ${esc(unit.title)} — two-mark conceptual answers</h1>
<p class="topics"><b>Chapters</b> ${esc(unit.topics.join(" · "))}</p>
<p class="note">Each question is the two-mark kind NEB asks at the start of the paper; the model answer states the principle, draws the relation and marks the contrast in one or two sentences. <a class="tablink" href="../u${nn}-${unit.id}.html">← Solved tab</a></p>
</header>
<div class="grid concept" data-cols="2" data-rows="3">
${cells}
</div>
<footer class="foot">
<span>Chemistry XI · Unit ${unit.no} of 16</span>
<span class="mid">${esc(unit.title)} · conceptual</span>
<span>Page 1 of 1</span>
</footer>
</section>
`;
  return page(
    `Unit ${unit.no} ${unit.title} — conceptual answers (Chemistry XI)`,
    `${unit.title} conceptual two-mark questions with NEB-style model answers.`,
    body,
  );
}

function indexSheet() {
  const items = UNITS.map((u) => {
    const nn = String(u.no).padStart(2, "0");
    return `<li><a href="u${nn}-${u.id}.html">Unit ${u.no} · ${esc(u.title)}</a> <span>· ${u.solved.length} Q</span> <span>· <a href="concept/u${nn}-${u.id}.html">conceptual</a></span></li>`;
  }).join("\n");
  const qs = UNITS.reduce((n, u) => n + u.solved.length + u.concept.length, 0);
  const body = `<section class="sheet index">
<header class="masthead">
<div class="stream"><span>NEB Grade 11 · Chemistry (Che. 201)</span><span>Chemistry XI — Topic Workbook</span></div>
<h1>Chemistry XI — contents (all units, in curriculum order)</h1>
<p class="topics"><b>Coverage</b> ${UNITS.length} units · ${qs} solved and conceptual items · ${UNITS.length * 2 + 1} A4 sheets</p>
<p class="note">One sheet pair per unit: the solved tab (12 NEB-style questions) and the conceptual tab (6 two-mark answers). White plain-paper layout, print-ready at A4.</p>
</header>
<div class="grid">
<h2>Unit order · Che. 201</h2>
<ol>
${items}
</ol>
</div>
<footer class="foot">
<span>Chemistry XI — Academic Companion</span>
<span class="mid">Topic Workbook · contents</span>
<span>NEB answer style · state → relate → contrast → answer</span>
</footer>
</section>
`;
  return page(
    "Chemistry XI — Topic Workbook",
    "Every unit of the NEB Chemistry XI syllabus, solved and conceptual, in curriculum order.",
    body,
  );
}

mkdirSync(join(OUT, "concept"), { recursive: true });
writeFileSync(join(OUT, "index.html"), indexSheet());
for (const unit of UNITS) {
  const nn = String(unit.no).padStart(2, "0");
  writeFileSync(join(OUT, `u${nn}-${unit.id}.html`), solvedSheet(unit));
  writeFileSync(join(OUT, "concept", `u${nn}-${unit.id}.html`), conceptSheet(unit));
}
console.log(`chemistry-xi: wrote ${UNITS.length * 2 + 1} sheets to frontend/public/resources/chemistry-xi/chapters`);
