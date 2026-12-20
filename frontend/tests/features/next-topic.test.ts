import { describe, expect, it } from "vitest";
import { getSubjectSyllabus, getUnitTopicEntries } from "@/lib/core/syllabus";
import { nextSyllabusTopic } from "@/features/syllabus/next-topic";

describe("next syllabus topic", () => {
  it.each([
    ["class-6-notes", "science-6", ""],
    ["class-11-notes", "physics", ""],
    ["class-12-notes", "english", "/pro"],
  ])("follows %s %s in order through the last unit", (grade, subject, suffix) => {
    const units = getSubjectSyllabus(grade, subject)!.units;
    const topics = units.flatMap((unit) =>
      getUnitTopicEntries(unit).map((topic) => ({ ...topic, unitId: unit.id })),
    );
    expect(topics.length).toBeGreaterThan(1);
    for (const [index, topic] of topics.entries()) {
      const next = topics[index + 1];
      expect(nextSyllabusTopic(grade, subject, topic.unitId, topic.slug)).toEqual(next ? {
        title: next.title,
        href: `/${grade}/${subject}/chapters/${next.unitId}/topics/${next.slug}${suffix}`,
      } : null);
    }
    expect(nextSyllabusTopic(grade, subject, topics[0].unitId, "unknown-topic")).toBeNull();
  });
});
