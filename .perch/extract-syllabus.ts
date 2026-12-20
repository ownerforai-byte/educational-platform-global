import { SYLLABUS } from "../frontend/lib/core/syllabus";
import { writeFileSync } from "fs";
const out: Record<string, Record<string, { id: string; title: string; topics: number }[]>> = {};
for (const cls of SYLLABUS) {
  out[cls.slug] = {};
  for (const subj of cls.subjects) {
    out[cls.slug][subj.slug] = subj.units.map((u) => ({ id: u.id, title: u.title, topics: u.topics.length }));
  }
}
writeFileSync(".perch/syllabus-units.json", JSON.stringify(out, null, 1));
for (const [cls, subjs] of Object.entries(out)) {
  for (const [subj, units] of Object.entries(subjs)) console.log(cls, subj, units.length);
}
