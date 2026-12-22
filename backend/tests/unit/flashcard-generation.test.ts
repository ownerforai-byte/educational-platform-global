import type { Request, Response } from "express";
import { describe, expect, test, vi } from "vitest";
import router, { collectQuestionStream, parseGeneratedItems } from "../../src/api/ai/generate.controller";

const chunks = vi.hoisted(() => [] as string[]);
vi.mock("../../src/ai/service", () => ({
  createAIService: () => ({ async *chatStream() { yield chunks.shift() ?? ""; } }),
}));
vi.mock("../../src/lib/posthog.js", () => ({ captureEvent: vi.fn(), runAsPostHogUser: vi.fn() }));

async function generateCards(...responses: string[]) {
  chunks.splice(0, chunks.length, ...responses);
  const req = {
    query: { progress: "1" }, get: () => "text/event-stream",
    body: { purpose: "flashcards", classSlug: "class-11-notes", subjectSlug: "biology",
      topic: "Cells", count: 2, format: "short-answer" },
  } as unknown as Request;
  const frames: string[] = [];
  const write = (frame: string) => { frames.push(frame); };
  const res = { set: vi.fn(), write, end: write, locals: {}, get headersSent() { return frames.length > 0; } };
  const route = router.stack.find(layer => layer.route?.path === "/")!.route!;
  await route.stack.at(-1)!.handle(req, res as unknown as Response, vi.fn());
  return { frames: frames.map(frame => JSON.parse(frame.slice(6))), locals: res.locals };
}

describe("question generation output", () => {
  test("fills a short set before sending answers", async () => {
    const { frames } = await generateCards('[{"front":"A","back":"One"}]', '[{"front":"B","back":"Two"}]');
    expect(frames.slice(0, -1)).toEqual([{ ready: 0 }, { ready: 1 }, { ready: 1 }, { ready: 2 }]);
    expect(frames.at(-1).questions).toMatchObject([{ modelAnswer: "One" }, { modelAnswer: "Two" }]);
  });
  test("flags incomplete sets for refund after one retry", async () => {
    const { frames, locals } = await generateCards('[{"front":"A","back":"One"}]', "invalid");
    expect(frames.at(-1)).toMatchObject({ status: 502, error: expect.stringContaining("incomplete") });
    expect(locals).toMatchObject({ generationFailed: true });
  });
  test("reports only complete answer pairs across chunk boundaries", async () => {
    const counts: number[] = [];
    async function* chunks() {
      yield '{"questions":[{"question":"A","answer":"{a}';
      expect(counts).toEqual([]);
      yield '"},{"question":"Incomplete"},{"question":"B",';
      expect(counts).toEqual([1]);
      yield '"answer":"Two"}]}';
    }
    const raw = await collectQuestionStream(chunks(), "short-answer", 3, n => counts.push(n), () => false);
    expect(counts).toEqual([1, 2]);
    expect(parseGeneratedItems(raw, "short-answer")).toHaveLength(2);
  });
  test("stops consuming chunks on cancellation", async () => {
    async function* chunks() {
      yield '[]';
      throw new Error("stream kept running");
    }
    expect(await collectQuestionStream(chunks(), "mcq", 1, () => {}, () => true)).toBe("");
  });
  test("accepts fenced flashcards and preserves braces in answers", () => {
    const raw = 'Here are your cards:\n```json\n{"cards":[{"front":"Set?","back":"{a,b}"}]}\n```';
    expect(parseGeneratedItems(raw, "short-answer")).toMatchObject([{ prompt: "Set?", modelAnswer: "{a,b}" }]);
  });
  test("reads a complete array instead of just the first item", () => {
    const raw = '[{"question":"A","answer":"One"},{"question":"B","answer":"Two"}]';
    expect(parseGeneratedItems(raw, "short-answer")).toHaveLength(2);
  });
  test("rejects unusable answers and never guesses option zero", () => {
    expect(parseGeneratedItems("broken", "mcq")).toEqual([]);
    expect(parseGeneratedItems('{"questions":[{"prompt":"A"}]}', "short-answer")).toEqual([]);
    const raw = JSON.stringify({ questions: [undefined, -1, 2, 0].map(correctIndex => ({
      prompt: "Choose", options: ["Yes","No"], correctIndex,
    })) });
    expect(parseGeneratedItems(raw, "mcq")).toHaveLength(1);
  });
});
