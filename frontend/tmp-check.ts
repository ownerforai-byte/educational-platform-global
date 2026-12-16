import { getSubjectSyllabus } from "./lib/core/syllabus";
const loose = (v: string) => v.toLowerCase().replace(/[^a-z0-9]+/g, "");
function findUnit(classDir: string, subjectSlug: string, unitId: string, chapterTitle = "") {
  const data = getSubjectSyllabus(`class-${classDir}-notes`, subjectSlug);
  if (!data) return undefined;
  const units = data.units;
  const byTitle = () => {
    const wanted = loose(chapterTitle);
    if (!wanted) return undefined;
    const hits = units.filter((u) => { const have = loose(u.id); return have === wanted || have.startsWith(wanted) || wanted.startsWith(have); });
    return hits.length === 1 ? hits[0] : undefined;
  };
  return units.find((u) => u.id === unitId) ?? byTitle();
}
const cases: Array<[string,string,string,string]> = [["11","chemistry","classification-elements","Classification of Elements"],["11","chemistry","chemical-bonding","Chemical Bonding"],["11","physics","laws-of-motion","Laws of Motion"],["11","biology","plant-kingdom","Plant Kingdom"],["11","mathematics","sets","Sets"],["11","physics","kinematics","Kinematics"]];
for (const [cd, sub, slug, title] of cases) { const u = findUnit(cd, sub, slug, title); console.log(`${cd}/${sub}/${slug}  ->  ${u ? u.id : "NO MATCH"}`); }
