import { readFileSync, readdirSync } from "node:fs";
import { join, sep } from "node:path";
const ROOT = "C:/Users/ASUS/desktop/rn/content/notes/concepts";
const SUBJ = process.argv[2];
const MAX = parseInt(process.argv[3] || "80");
const rel = (p) => p.split("concepts" + sep)[1] || p;
const FIELDS = ["importantConcepts","importantTasks","keyPoints","practice","practiceQuestions","examples","formulas","importantNotes","examShortTricks","specialNotes","universalFacts","importantStatements","examNotes","confusion"];
const walk = (dir, out) => {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (e.name.endsWith(".json") && e.name !== "_placeholder.json") {
      try {
        const j = JSON.parse(readFileSync(p, "utf8"));
        for (const f of FIELDS) {
          if (Array.isArray(j[f])) for (const it of j[f]) {
            const s = String(it).replace(/\s+/g, " ").trim();
            if (s.length < MAX) out.push([rel(p), f, s]);
          }
        }
      } catch {}
    }
  }
  return out;
};
const all = walk(ROOT, []).filter(([p]) => p.includes("/" + SUBJ));
all.sort((a, b) => a[2].length - b[2].length);
for (const [p, f, s] of all.slice(0, 60)) console.log(s.length + "\t" + f + "\t" + p + "\t" + s);
console.error("TOTAL SHORT(<" + MAX + "):", all.length);
