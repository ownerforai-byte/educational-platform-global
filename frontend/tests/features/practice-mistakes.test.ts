import { describe, expect, it } from "vitest";
import { buildMistakeEntries } from "@/features/practice/mistakes";
import type { PracticeAttempt } from "@/features/practice/history";

const attempt = (over: Partial<PracticeAttempt>): PracticeAttempt =>
  ({
    id: "a1",
    createdAt: "2026-12-20T00:00:00.000Z",
    mode: "mcq",
    subjectSlug: "physics",
    subjectLabel: "Physics",
    classSlug: "class-11",
    topic: "Kinematics",
    difficulty: null,
    timed: false,
    seconds: 0,
    answered: 2,
    correct: 1,
    scorePct: 50,
    xp: 0,
    review: [],
    ...over,
  }) as PracticeAttempt;

describe("buildMistakeEntries", () => {
  it("keeps only wrong items with their answer and explanation", () => {
    const entries = buildMistakeEntries([
      attempt({
        review: [
          { id: "r1", prompt: "v = u + at?", topic: "Motion", chosen: "v = u - at", answer: "v = u + at", correct: false, explanation: "Acceleration adds." },
          { id: "r2", prompt: "Unit of force?", topic: "Motion", chosen: "N", answer: "N", correct: true, explanation: "" },
        ],
      }),
    ]);
    expect(entries).toHaveLength(1);
    expect(entries[0]).toMatchObject({
      prompt: "v = u + at?",
      chosen: "v = u - at",
      answer: "v = u + at",
      explanation: "Acceleration adds.",
      subjectLabel: "Physics",
    });
  });

  it("dedupes by prompt, keeping the newest attempt's version first", () => {
    const newer = attempt({
      id: "new",
      createdAt: "2026-12-20T10:00:00.000Z",
      review: [{ id: "r1", prompt: "Same question", topic: "T", chosen: "B", answer: "C", correct: false, explanation: "new" }],
    });
    const older = attempt({
      id: "old",
      createdAt: "2026-12-19T10:00:00.000Z",
      review: [{ id: "r2", prompt: "Same question", topic: "T", chosen: "A", answer: "C", correct: false, explanation: "old" }],
    });
    const entries = buildMistakeEntries([newer, older]);
    expect(entries).toHaveLength(1);
    expect(entries[0].explanation).toBe("new");
  });

  it("skips blank prompts and falls back to attempt topic", () => {
    const entries = buildMistakeEntries([
      attempt({
        topic: "Fallback topic",
        review: [
          { id: "r1", prompt: "   ", topic: "", chosen: "A", answer: "B", correct: false, explanation: "" },
          { id: "r2", prompt: "Real question", topic: "", chosen: "A", answer: "B", correct: false, explanation: "" },
        ],
      }),
    ]);
    expect(entries).toHaveLength(1);
    expect(entries[0].topic).toBe("Fallback topic");
  });

  it("returns an empty bank for no attempts", () => {
    expect(buildMistakeEntries([])).toEqual([]);
  });
});
