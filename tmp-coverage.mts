import fs from "node:fs";
import path from "node:path";
import { SYLLABUS, getUnitTopicEntries } from "./frontend/lib/core/syllabus.ts";
const ROOT = "content/notes/concepts";
for (const cls of SYLLABUS) {
  const dir = path.join(ROOT, cls.slug.replace(/-notes$/, ""));
  if (!fs.existsSync(dir)) continue;
  for (const subj of cls.subjects) {
    const sdir = path.join(dir, subj.slug);
    if (!fs.existsSync(sdir)) continue;
    let missing = 0, total = 0; const rows: string[] = [];
    for (const unit of subj.units) {
      const ents = getUnitTopicEntries(unit);
      const udir = path.join(sdir, unit.id);
      const files = fs.existsSync(udir) ? fs.readdirSync(udir).filter(f => f.endsWith(".json")) : [];
      const have = new Set<string>();
      for (const f of files) { try { const d = JSON.parse(fs.readFileSync(path.join(udir, f), "utf8")); if (d.topicSlug) have.add(d.topicSlug); } catch {} }
      for (const e of ents) { total++; if (!have.has(e.slug)) { missing++; rows.push(`${unit.id}/${e.slug}`); } }
    }
    console.log(`${cls.slug}/${subj.slug}: ${total - missing}/${total} topics have notes; ${missing} missing`);
    if (rows.length && rows.length <= 12) for (const r of rows) console.log("   -", r);
  }
}
