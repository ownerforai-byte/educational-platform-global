import { describe, expect, test } from "vitest";
import { mergeBookmarks, normalizeBookmarks, type BookmarkItem } from "@/lib/bookmarks";

/**
 * The bookmark store is the one list both surfaces share, so its merge rules
 * decide whether a save survives a second device. These are pure functions —
 * no localStorage, no network — which is exactly why they are worth pinning.
 */
const item = (over: Partial<BookmarkItem> = {}): BookmarkItem => ({
  id: "topic:class-11:physics:kinematics:motion",
  title: "Motion",
  subtitle: "physics · kinematics",
  href: "/chapters/kinematics/topics/motion",
  kind: "topic",
  savedAt: "2026-12-01T00:00:00.000Z",
  ...over,
});

describe("normalizeBookmarks", () => {
  test("drops anything that is not a bookmark", () => {
    expect(normalizeBookmarks(null)).toEqual([]);
    expect(normalizeBookmarks("nope")).toEqual([]);
    expect(normalizeBookmarks([null, 4, {}, { title: "no id" }])).toEqual([]);
  });

  test("keeps one row per id", () => {
    const rows = normalizeBookmarks([
      item({ savedAt: "2026-12-01T00:00:00.000Z" }),
      item({ savedAt: "2026-12-02T00:00:00.000Z" }),
    ]);
    expect(rows).toHaveLength(1);
  });

  test("sorts newest first", () => {
    const rows = normalizeBookmarks([
      item({ id: "a", savedAt: "2026-12-01T00:00:00.000Z" }),
      item({ id: "b", savedAt: "2026-12-03T00:00:00.000Z" }),
      item({ id: "c", savedAt: "2026-12-02T00:00:00.000Z" }),
    ]);
    expect(rows.map((r) => r.id)).toEqual(["b", "c", "a"]);
  });

  test("falls back to a readable title and a safe href", () => {
    const [row] = normalizeBookmarks([{ id: "x" }]);
    expect(row.title).toBe("Saved item");
    expect(row.href).toBe("");
  });
});

describe("mergeBookmarks", () => {
  test("unions both sides", () => {
    const merged = mergeBookmarks([item({ id: "a" })], [item({ id: "b" })]);
    expect(merged.map((r) => r.id).sort()).toEqual(["a", "b"]);
  });

  test("the newer savedAt wins for the same id", () => {
    const local = item({ id: "a", title: "Old", savedAt: "2026-12-01T00:00:00.000Z" });
    const remote = item({ id: "a", title: "New", savedAt: "2026-12-05T00:00:00.000Z" });
    expect(mergeBookmarks([local], [remote])[0].title).toBe("New");
    expect(mergeBookmarks([remote], [local])[0].title).toBe("New");
  });

  test("a stale row never overwrites a newer one", () => {
    const newer = item({ id: "a", savedAt: "2026-12-09T00:00:00.000Z" });
    const older = item({ id: "a", savedAt: "2026-12-01T00:00:00.000Z" });
    expect(mergeBookmarks([newer], [older])[0].savedAt).toBe(newer.savedAt);
    expect(mergeBookmarks([older], [newer])[0].savedAt).toBe(newer.savedAt);
  });

  test("is order-independent", () => {
    const a = [item({ id: "a", savedAt: "2026-12-01T00:00:00.000Z" })];
    const b = [item({ id: "b", savedAt: "2026-12-02T00:00:00.000Z" })];
    expect(mergeBookmarks(a, b).map((r) => r.id)).toEqual(mergeBookmarks(b, a).map((r) => r.id));
  });
});
