import { expect, test } from "vitest";
import { readQuizStream } from "@/lib/api/ai";

function response(...frames: string[]) {
  return { body: new ReadableStream({
    start(controller) {
      for (const frame of frames) controller.enqueue(new TextEncoder().encode(frame));
      controller.close();
    },
  }) } as Response;
}

test("waits for the final attempt after progress frames", async () => {
  const counts: number[] = [];
  const result = await readQuizStream(response(
    'data: {"rea', 'dy":1}\r\n\r\n',
    'data: {"attemptId":"saved","questions":[{"prompt":"Q","modelAnswer":"A"}]}\n\n',
  ), n => counts.push(n));
  expect(counts).toEqual([1]);
  expect(result.attemptId).toBe("saved");
  expect(result.questions[0].modelAnswer).toBe("A");
});

test("never starts a quiz from progress alone", async () => {
  await expect(readQuizStream(response('data: {"ready":2}\n'), () => {})).rejects.toThrow("interrupted");
  await expect(readQuizStream(response('data: {"error":"Try again","status":503}\n'), () => {}))
    .rejects.toMatchObject({ status: 503, message: "Try again" });
});
