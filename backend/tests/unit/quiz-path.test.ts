import { expect, test } from "vitest";
import { advance, parseQuiz, quizPrompt, selection } from "../../src/services/quiz-path.js";

test("progress stays within the five stages", () => {
  expect(advance(0, 3, 5)).toBe(0);
  expect(advance(0, 4, 5)).toBe(1);
  expect(advance(4, 5, 5)).toBe(4);
  const input = selection.parse({ grade: 11, subject: "Physics", chapters: ["A", "B"], count: 5, difficulty: "Hard" });
  expect(quizPrompt(input, [0, 4])).toContain('["Basics","Mastery"]');
});

test("invalid responses never reach a learner", () => {
  const q = { prompt: "?", options: ["a","b","c","d"], correct: 0, explanation: "why", chapter: 0, concept: "x" };
  const parse = (change = {}) => parseQuiz(JSON.stringify({questions:[{...q,...change}]}), 1, 1);
  expect(parse()).toEqual([q]);
  for (const change of [{correct:4}, {chapter:1}, {options:["a","A","b","c"]}, {explanation:""}])
    expect(() => parse(change)).toThrow();
});
