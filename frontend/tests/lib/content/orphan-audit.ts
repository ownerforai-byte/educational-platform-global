import fs from "node:fs";
import path from "node:path";
import { parseContentPath, UNIT_DIR_ALIASES } from "@/lib/content/paths";
import { getSyllabusByClass } from "@/lib/core/syllabus";

const ROOT = path.join(process.cwd(), "..", "content");

export function collectOrphans() {
  const syllabus = new Map<string, string[]>();
  for (const track of ["class-11-notes", "class-12-notes"]) {
    const syl = getSyllabusByClass(track);
    if (!syl) continue;
    for (const subject of syl.subjects) syllabus.set(`${track.replace(/-notes$/, "")}/${subject.slug}`, subject.units.map((u) => u.id));
  }
  // orphan unit dirs: which files live there, and do they share filenames with canonical dirs?
  const orphanDirs = new Map<string, { files: string[]; kinds: Set<string> }>();
  (function walk(dir: string) {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) walk(p);
      else if (e.name.endsWith(".json")) {
        const rel = path.relative(ROOT, p).split(path.sep).join("/");
        const parsed = parseContentPath(rel);
        if (!parsed?.classDir || !parsed.unitSlug) continue;
        const sylKey = `${parsed.classDir}/${parsed.subjectSlug}`;
        const units = syllabus.get(sylKey);
        if (!units) continue;
        const unit = UNIT_DIR_ALIASES[parsed.unitSlug] ?? parsed.unitSlug;
        if (units.includes(unit)) continue;
        const dirKey = `${sylKey}/${parsed.unitSlug}`;
        if (!orphanDirs.has(dirKey)) orphanDirs.set(dirKey, { files: [], kinds: new Set() });
        orphanDirs.get(dirKey)!.files.push(rel);
        orphanDirs.get(dirKey)!.kinds.add(parsed.kind);
      }
    }
  })(ROOT);
  const out = [...orphanDirs].map(([dir, v]) => ({ dir, n: v.files.length, kinds: [...v.kinds], files: v.files }));
  return { orphans: out, syllabus: Object.fromEntries(syllabus) };
}
