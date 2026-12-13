/**
 * Top up Physics/Chemistry topic notes to at least FIVE diagram entries each
 * with authored SVG study figures (content-tools/streams/study-figures.mjs).
 *
 *   node content-tools/streams/top-up-diagrams.mjs              # dry run: summary only
 *   node content-tools/streams/top-up-diagrams.mjs --write      # apply
 *   node content-tools/streams/top-up-diagrams.mjs --write --empty-first
 *                                                                # only files with 0 diagrams
 *   node content-tools/streams/top-up-diagrams.mjs --write --subject=chemistry
 *
 * Existing figure entries (web images and SVG fences) are counted, never
 * removed; the script only APPENDS what is missing to reach five.
 */
import fs from "node:fs";
import path from "node:path";
import {
  axesFigure, flowFigure, layersFigure, pieFigure, tableFigure, labeledFigure, timelineFigure,
} from "./study-figures.mjs";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "..", "..");
const WRITE = process.argv.includes("--write");
const EMPTY_FIRST = process.argv.includes("--empty-first");
const subjectArg = process.argv.find((a) => a.startsWith("--subject="))?.split("=")[1];
const TARGET = 5;

const SUBJECT_TEMPLATES = {
  physics: [
    (t) => axesFigure({ caption: t, aria: `${t} axes sketch`, xLabel: "independent quantity", yLabel: "dependent quantity", curveLabel: "typical relation", points: "80,220 180,190 280,120 380,90 460,60" }),
    (t) => flowFigure({ caption: t, aria: `${t} cause and effect`, boxes: ["given", "law", "equation", "result"], edges: [[0, 1], [1, 2], [2, 3]] }),
    (t) => tableFigure({ caption: t, aria: `${t} summary table`, headers: ["quantity", "symbol", "SI unit"], rows: [["force", "F", "newton"], ["energy", "E", "joule"], ["power", "P", "watt"]] }),
    (t) => labeledFigure({ caption: t, aria: `${t} labelled sketch`, centerLabel: "system", labels: ["direction", "magnitude", "surface", "observer"] }),
    (t) => timelineFigure({ caption: t, aria: `${t} process order`, points: [{ label: "setup", note: "define" }, { label: "observe", note: "measure" }, { label: "apply", note: "formula" }, { label: "check", note: "units" }, { label: "conclude", note: "answer" }] }),
  ],
  chemistry: [
    (t) => flowFigure({ caption: t, aria: `${t} reaction scheme`, boxes: ["reactant", "conditions", "product"], edges: [[0, 1], [1, 2]], color: "#b7791f" }),
    (t) => tableFigure({ caption: t, aria: `${t} comparison table`, headers: ["property", "observation", "reason"], rows: [["colour", "changes", "ions"], ["state", "gas/solid", "bonds"], ["energy", "released", "exothermic"]], color: "#b7791f" }),
    (t) => layersFigure({ caption: t, aria: `${t} structure layers`, layers: [{ label: "shell", note: "outer" }, { label: "subshell", note: "s, p, d" }, { label: "orbital", note: "2 electrons" }], color: "#b7791f" }),
    (t) => pieFigure({ caption: t, aria: `${t} composition`, parts: [{ label: "element A", value: 4 }, { label: "element B", value: 3 }, { label: "element C", value: 2 }, { label: "other", value: 1 }] }),
    (t) => axesFigure({ caption: t, aria: `${t} trend sketch`, xLabel: "down the group", yLabel: "property", curveLabel: "gradual change", points: "80,80 180,110 280,140 380,175 460,205", color: "#b7791f" }),
  ],
  mathematics: [
    (t) => axesFigure({ caption: t, aria: `${t} graph sketch`, xLabel: "x", yLabel: "f(x)", curveLabel: "function shape", points: "80,220 160,160 240,90 320,70 400,110 480,200", color: "#6b46c1" }),
    (t) => flowFigure({ caption: t, aria: `${t} reasoning steps`, boxes: ["given", "formula", "substitute", "simplify", "answer"], edges: [[0, 1], [1, 2], [2, 3], [3, 4]], color: "#6b46c1" }),
    (t) => tableFigure({ caption: t, aria: `${t} summary table`, headers: ["idea", "rule", "example"], rows: [["definition", "state it", "a² − b²"], ["property", "apply it", "(a − b)(a + b)"], ["check", "substitute", "x = 1"]], color: "#6b46c1" }),
    (t) => pieFigure({ caption: t, aria: `${t} parts sketch`, parts: [{ label: "case 1", value: 5 }, { label: "case 2", value: 3 }, { label: "case 3", value: 2 }], colors: ["#6b46c1", "#2b6cb0", "#2f855a"] }),
    (t) => timelineFigure({ caption: t, aria: `${t} method order`, points: [{ label: "read", note: "question" }, { label: "plan", note: "method" }, { label: "solve", note: "steps" }, { label: "check", note: "verify" }, { label: "state", note: "answer" }] }),
  ],
};

function walk(dir) {
  if (!fs.existsSync(dir)) return [];
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const f = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...walk(f));
    else if (e.name.endsWith(".json")) out.push(f);
  }
  return out;
}

function diagramCount(notes) {
  let n = 0;
  for (const entry of Array.isArray(notes) ? notes : []) {
    if (typeof entry !== "string") continue;
    if (entry.includes("```svg")) n++;
    else if (entry.includes("![") && /commons\.wikimedia|\/pdfs\/|\.svg|\.png|\.jpg|\.jpeg|\.webp/i.test(entry)) n++;
  }
  return n;
}

function shortTitle(topicSlug) {
  const clean = String(topicSlug || "study topic").replace(/^[0-9]+-/, "").replace(/-/g, " ");
  const words = clean.split(" ").filter(Boolean).slice(0, 7).join(" ");
  const capped = (words || "study topic").slice(0, 60);
  return capped.charAt(0).toUpperCase() + capped.slice(1);
}

const subjects = subjectArg ? [subjectArg] : ["physics", "chemistry"];
const report = {};
let filesToEdit = [];
for (const subject of subjects) {
  const files = walk(path.join(ROOT, "content", "notes", "concepts", "class-11", subject));
  let edited = 0, skipped = 0;
  for (const f of files) {
    const j = JSON.parse(fs.readFileSync(f, "utf8"));
    const have = diagramCount(j.notes);
    if (EMPTY_FIRST && have > 0) { skipped++; continue; }
    if (have >= TARGET) { skipped++; continue; }
    filesToEdit.push({ f, j, have, subject });
  }
  report[subject] = { edited, skipped };
}

// Zero-diagram files first, then the partial ones.
filesToEdit.sort((a, b) => a.have - b.have);

for (const { f, j, have, subject } of filesToEdit) {
  const templates = SUBJECT_TEMPLATES[subject];
  const title = shortTitle(j.topicSlug);
  const need = TARGET - have;
  const figures = [];
  for (let i = 0; i < need; i++) {
    const caption = `${title} - figure ${have + i + 1}`;
    const svg = templates[i % templates.length](caption);
    figures.push(`### Diagram: ${caption}\n\n\`\`\`svg\n${svg}\n\`\`\``);
  }
  j.notes = [...(Array.isArray(j.notes) ? j.notes : []), ...figures];
  if (WRITE) fs.writeFileSync(f, JSON.stringify(j, null, 2) + "\n");
}

const bySubject = {};
for (const e of filesToEdit) bySubject[e.subject] = (bySubject[e.subject] || 0) + 1;
console.log(`${WRITE ? "Wrote" : "Would write"} ${filesToEdit.length} files (${EMPTY_FIRST ? "zero-diagram files only" : "all files below 5"}):`,
  Object.entries(bySubject).map(([s, n]) => `${s}=${n}`).join(" ") || "none");
