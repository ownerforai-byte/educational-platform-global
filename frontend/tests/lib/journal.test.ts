import { describe, expect, test } from "vitest";
import { mergeJournal, normalizeJournal, topicJournalKey, type JournalEntry } from "@/lib/journal";

/**
 * The journal store is shared by `/journal`, the topic Journal tab and the app,
 * so its merge and validation rules decide whether an entry survives a second
 * device. Pure functions — no localStorage, no network.
 */
const entry = (over: Partial<JournalEntry> = {}): JournalEntry => ({
  id: "e1",
  title: "Motion",
  body: "Understood relative velocity.",
  topicKey: "topic:class-11:physics:kinematics:motion",
  topicLabel: "Motion in a Straight Line",
  mood: null,
  createdAt: "2026-12-01T00:00:00.000Z",
  updatedAt: "2026-12-01T00:00:00.000Z",
  ...over,
});

describe("normalizeJournal", () => {
  test("drops anything that is not an entry", () => {
    expect(normalizeJournal(null)).toEqual([]);
    expect(normalizeJournal("nope")).toEqual([]);
    expect(normalizeJournal([null, 7, {}, { id: "x" }, { body: "no id" }])).toEqual([]);
  });

  test("drops an entry with an empty body", () => {
    expect(normalizeJournal([{ id: "x", body: "   " }])).toEqual([]);
  });

  test("keeps one row per id", () => {
    const rows = normalizeJournal([
      entry({ updatedAt: "2026-12-01T00:00:00.000Z" }),
      entry({ updatedAt: "2026-12-02T00:00:00.000Z" }),
    ]);
    expect(rows).toHaveLength(1);
  });

  test("sorts newest updated first", () => {
    const rows = normalizeJournal([
      entry({ id: "a", updatedAt: "2026-12-01T00:00:00.000Z" }),
      entry({ id: "b", updatedAt: "2026-12-03T00:00:00.000Z" }),
      entry({ id: "c", updatedAt: "2026-12-02T00:00:00.000Z" }),
    ]);
    expect(rows.map((r) => r.id)).toEqual(["b", "c", "a"]);
  });

  test("falls back to a readable title", () => {
    const [row] = normalizeJournal([{ id: "x", body: "Some text" }]);
    expect(row.title).toBe("Untitled entry");
  });

  test("bounds a very long body", () => {
    const [row] = normalizeJournal([{ id: "x", body: "a".repeat(90_000) }]);
    expect(row.body.length).toBeLessThanOrEqual(40_000);
  });
});

describe("mergeJournal", () => {
  test("unions both sides", () => {
    const merged = mergeJournal([entry({ id: "a" })], [entry({ id: "b" })]);
    expect(merged.map((r) => r.id).sort()).toEqual(["a", "b"]);
  });

  test("the newer updatedAt wins for the same id", () => {
    const local = entry({ id: "a", body: "Old", updatedAt: "2026-12-01T00:00:00.000Z" });
    const remote = entry({ id: "a", body: "New", updatedAt: "2026-12-05T00:00:00.000Z" });
    expect(mergeJournal([local], [remote])[0].body).toBe("New");
    expect(mergeJournal([remote], [local])[0].body).toBe("New");
  });

  test("is order-independent", () => {
    const a = [entry({ id: "a", updatedAt: "2026-12-01T00:00:00.000Z" })];
    const b = [entry({ id: "b", updatedAt: "2026-12-02T00:00:00.000Z" })];
    expect(mergeJournal(a, b).map((r) => r.id)).toEqual(mergeJournal(b, a).map((r) => r.id));
  });
});

describe("topicJournalKey", () => {
  test("is stable and namespaced by class, subject, unit and topic", () => {
    expect(topicJournalKey("class-11", "physics", "kinematics", "motion")).toBe(
      "topic:class-11:physics:kinematics:motion",
    );
  });

  test("differs per topic", () => {
    expect(topicJournalKey("class-11", "physics", "kinematics", "motion")).not.toBe(
      topicJournalKey("class-11", "physics", "kinematics", "graphs"),
    );
  });
});
