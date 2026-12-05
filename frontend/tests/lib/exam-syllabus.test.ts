import { describe, it, expect } from "vitest";
import {
  EXAM_TRACK_IDS,
  EXAM_TRACKS,
  getExamSubject,
  getExamUnit,
  isExamTrackId,
  syllabusChapterHref,
  syllabusSubjectHref,
} from "@/lib/core/exam-syllabus";
import { getSubjectSyllabus } from "@/lib/core/syllabus";
import { collectRoutes, isResolvable } from "../helpers/route-tree";

describe("exam study map", () => {
  it("lists CEE and IOE with unique subjects and units", () => {
    expect(EXAM_TRACK_IDS).toEqual(["cee", "ioe"]);
    expect(isExamTrackId("cee")).toBe(true);
    expect(isExamTrackId("neb")).toBe(false);

    for (const id of EXAM_TRACK_IDS) {
      const track = EXAM_TRACKS[id];
      const subjectSlugs = track.subjects.map((s) => s.slug);
      expect(new Set(subjectSlugs).size).toBe(subjectSlugs.length);
      for (const subject of track.subjects) {
        const unitIds = subject.units.map((u) => u.id);
        expect(new Set(unitIds).size).toBe(unitIds.length);
        expect(subject.units.length).toBeGreaterThan(0);
      }
    }
  });

  it("has subject routes for every track subject", () => {
    const routes = collectRoutes();
    for (const id of EXAM_TRACK_IDS) {
      for (const subject of EXAM_TRACKS[id].subjects) {
        expect(isResolvable(`/exams/${id}/${subject.slug}`, routes), `/exams/${id}/${subject.slug}`).toBe(true);
      }
    }
  });

  it("maps every chapter link onto a real NEB syllabus unit", () => {
    for (const id of EXAM_TRACK_IDS) {
      for (const subject of EXAM_TRACKS[id].subjects) {
        for (const unit of subject.units) {
          const href = syllabusChapterHref(unit);
          if (!href) continue;
          const neb = getSubjectSyllabus(unit.syllabusClassSlug!, unit.syllabusSubjectSlug!);
          expect(neb, `${unit.id}: subject ${unit.syllabusSubjectSlug}`).toBeDefined();
          expect(neb?.units.some((u) => u.id === unit.syllabusUnitId), `${unit.id} -> ${href}`).toBe(true);
          expect(syllabusSubjectHref(unit)).toBe(`/${unit.syllabusClassSlug}/${unit.syllabusSubjectSlug}`);
        }
      }
    }
  });

  it("does not link a unit without a syllabus mapping", () => {
    expect(syllabusChapterHref({
      id: "x", title: "X", topics: [],
    })).toBeNull();
  });

  it("resolves subjects and units by slug", () => {
    expect(getExamSubject("cee", "biology")?.name).toBe("Biology");
    expect(getExamSubject("cee", "mathematics")).toBeUndefined();
    expect(getExamUnit("ioe", "mathematics", "calculus")?.unit.title).toBe("Calculus");
    expect(getExamUnit("ioe", "mathematics", "missing")).toBeUndefined();
  });
});
