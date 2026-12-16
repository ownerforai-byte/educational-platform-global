import { getSubjectSyllabus } from "./lib/core/syllabus";
const s = getSubjectSyllabus("class-11-notes", "physics");
if (s) { for (const u of s.units) { console.log(u.id + " | " + u.title + " | hours " + (u.hours ?? "-") + " | intro " + (u.introducedIn ?? "-")); } } else { console.log("no subject"); }
