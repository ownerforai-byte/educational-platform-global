import { describe, expect, it } from "vitest";
import { formatLearnerContextBlock } from "../../src/services/learner-context.service.js";
import type {
  ExamCountdownsPayload,
  LearnerProfilePayload,
} from "../../src/types/learner-intelligence.js";

describe("formatLearnerContextBlock", () => {
  it("returns null when profile and countdowns are missing or empty", () => {
    expect(formatLearnerContextBlock(null, null)).toBeNull();
    expect(formatLearnerContextBlock(undefined, undefined)).toBeNull();
    expect(formatLearnerContextBlock({}, { items: [] })).toBeNull();
  });

  it("formats board, target exam, top 3 weak topics, top 2 errors, and nearest exam", () => {
    const nowMs = Date.parse("2026-12-25T00:00:00Z");
    const profile: LearnerProfilePayload = {
      preferredBoard: "neb-nepal",
      targetExam: "NEB Class 12",
      weakTopics: ["Kinematics", "Optics", "Thermodynamics", "Waves"],
      errorTaxonomy: { conceptual: 12, formula: 8, calculation: 5, time: 3 },
    };
    const countdowns: ExamCountdownsPayload = {
      items: [
        { id: "past", title: "Old Exam", examDateAD: "2026-12-01", isActive: true },
        { id: "deleted", title: "Removed Exam", examDateAD: "2026-12-27", isActive: true, deletedAt: "2026-12-20T00:00:00Z" },
        { id: "later", title: "Final Mock", examDateAD: "2027-02-15", isActive: true },
        { id: "soon", title: "Physics Pre-Board", examDateAD: "2027-01-04", isActive: true },
      ],
    };

    const block = formatLearnerContextBlock(profile, countdowns, nowMs);
    expect(block).not.toBeNull();
    expect(block).toContain("Board: neb-nepal");
    expect(block).toContain("Target exam: NEB Class 12");
    expect(block).toContain("Top weak topics: Kinematics, Optics, Thermodynamics");
    expect(block).not.toContain("Waves");
    expect(block).toContain("Frequent errors: conceptual(12), formula(8)");
    expect(block).not.toContain("calculation");
    expect(block).toContain("Nearest exam: Physics Pre-Board on 2027-01-04 (10d left)");
    expect(block).not.toContain("Old Exam");
    expect(block).not.toContain("Removed Exam");
    expect(block!.length).toBeLessThanOrEqual(480);
  });

  it("excludes PII fields even if present on raw runtime payload", () => {
    const rawProfile = {
      preferredBoard: "cbse",
      targetExam: "JEE Main",
      weakTopics: ["Electrostatics"],
      email: "student@example.com",
      fullName: "Secret Student",
      userId: "uid-secret-123",
    } as LearnerProfilePayload & Record<string, unknown>;

    const block = formatLearnerContextBlock(rawProfile, null);
    expect(block).not.toBeNull();
    expect(block).not.toContain("student@example.com");
    expect(block).not.toContain("Secret Student");
    expect(block).not.toContain("uid-secret-123");
  });

  it("enforces strict 480-character token budget cap", () => {
    const profile: LearnerProfilePayload = {
      preferredBoard: "a".repeat(80),
      targetExam: "b".repeat(120),
      weakTopics: ["c".repeat(100), "d".repeat(100), "e".repeat(100)],
      errorTaxonomy: { conceptual: 999, formula: 888, calculation: 777, time: 666 },
    };
    const countdowns: ExamCountdownsPayload = {
      items: [{ id: "e1", title: "f".repeat(120), examDateAD: "2027-01-10", isActive: true }],
    };

    const block = formatLearnerContextBlock(profile, countdowns, Date.parse("2026-12-25T00:00:00Z"));
    expect(block).not.toBeNull();
    expect(block!.length).toBeLessThanOrEqual(480);
  });
});
