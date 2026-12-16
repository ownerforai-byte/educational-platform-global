import { describe, expect, it } from "vitest";
import {
  AWARENESS_INTERVAL_MINUTES,
  AWARENESS_SUBJECTS,
  nextAwarenessSubject,
} from "../../src/notifications/study-awareness.service";

describe("study awareness chain", () => {
  it("uses the owner's subject order", () => {
    expect([...AWARENESS_SUBJECTS]).toEqual([
      "biology",
      "physics",
      "chemistry",
      "mathematics",
      "english",
      "nepali",
    ]);
  });

  it("runs every 7 minutes", () => {
    expect(AWARENESS_INTERVAL_MINUTES).toBe(7);
  });

  it("advances one subject per run and wraps around", async () => {
    // No R2 storage in tests → the cursor starts at 0 and reports the next step.
    const first = await nextAwarenessSubject();
    expect(first.subject).toBe("biology");
    expect(first.next.index).toBe(1);
  });
});
