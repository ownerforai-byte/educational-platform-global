import { getSubjectSyllabus, getUnitTopicEntries } from "@/lib/core/syllabus";
import { hasLanguageProTrack } from "./language-pro";

/** Follow the syllabus across unit boundaries without switching subjects. */
export function nextSyllabusTopic(classSlug: string, subjectSlug: string, unitId: string, topicSlug: string) {
  const subject = getSubjectSyllabus(classSlug, subjectSlug);
  if (!subject) return null;
  const index = subject.units.findIndex((unit) => unit.id === unitId);
  if (index < 0) return null;

  const topics = getUnitTopicEntries(subject.units[index]);
  const current = topics.findIndex((topic) => topic.slug === topicSlug);
  if (current < 0) return null;

  for (let i = index; i < subject.units.length; i++) {
    const unit = subject.units[i];
    const next = i === index ? topics[current + 1] : getUnitTopicEntries(unit)[0];
    if (!next) continue;
    const suffix = hasLanguageProTrack(subjectSlug) ? "/pro" : "";
    return {
      title: next.title,
      href: `/${classSlug}/${subjectSlug}/chapters/${unit.id}/topics/${next.slug}${suffix}`,
    };
  }
  return null;
}
