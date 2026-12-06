import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
const ROOT = "C:/Users/ASUS/desktop/rn/content/notes/concepts";
const CORE = ["confusion","exercises","examNotes","mcs","mcqs","practice","practiceQuestions","specialNotes","importantTasks","importantNotes","numericals"];
const OPT = ["formulas","keyPoints","importantConcepts","examples","examShortTricks","universalFacts","importantStatements","languageStudy"];
const FIELDS = [...CORE, ...OPT];
const walk = (dir, out) => {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name).replace(/\\/g, "/");
    if (e.isDirectory()) walk(p, out);
    else if (e.name.endsWith(".json") && e.name !== "_placeholder.json") {
      try {
        const j = JSON.parse(readFileSync(p, "utf8"));
        const rel = p.split("concepts/")[1];
        for (const f of FIELDS) if (!Array.isArray(j[f]) || j[f].length === 0) out.push(rel + "\t" + f);
      } catch {}
    }
  }
  return out;
};
const all = walk(ROOT, []);
const agg = {};
for (const line of all) {
  const parts = line.split("\t");
  const f = parts.pop();
  const seg = parts[0].split("/");
  const cls = seg[0], subj = (seg[1] || "").replace(/-[0-9]+$/, "");
  const isMEN = ["mathematics","english","nepali"].includes(subj);
  const key = (isMEN ? cls + " " + subj : "OTHER") + "\t" + f;
  agg[key] = (agg[key] || 0) + 1;
}
const rows = Object.entries(agg).sort();
for (const [k, v] of rows) console.log(String(v).padStart(5) + "\t" + k);
