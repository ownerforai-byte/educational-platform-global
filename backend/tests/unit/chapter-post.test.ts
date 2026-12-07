import { describe, expect, test } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import {
  chapterClassSlug,
  chapterPostKey,
  isSafeSvg,
  parseChapterScope,
  rotateBatch,
  CHAPTER_POST_TOTAL_MARKS,
} from "../../src/api/ai/chapter-post.service.js";
import { repairMarks } from "../../src/api/ai/chapter-post.controller.js";

describe("chapter-post scope safety", () => {
  test("builds a private per-chapter R2 key", () => {
    expect(chapterPostKey("class-11-notes", "physics", "kinematics")).toBe(
      "chapter-posts/class-11-notes/physics/kinematics.json",
    );
  });

  test("rejects traversal and separators in any segment", () => {
    expect(() => chapterPostKey("..", "physics", "kinematics")).toThrow("Invalid chapter scope");
    expect(() => chapterPostKey("class-11-notes", "a/b", "kinematics")).toThrow("Invalid chapter scope");
    expect(() => chapterPostKey("class-11-notes", "physics", "..")).toThrow("Invalid chapter scope");
    expect(() => chapterPostKey("class-11-notes", "physics", "")).toThrow("Invalid chapter scope");
  });

  test("parses exactly class/subject/chapter", () => {
    expect(parseChapterScope("class-11-notes/physics/kinematics")).toEqual({
      classSlug: "class-11-notes",
      subjectSlug: "physics",
      unitId: "kinematics",
    });
    expect(parseChapterScope("class-11-notes/physics")).toBeNull();
    expect(parseChapterScope("class-11-notes/physics/../x")).toBeNull();
    expect(parseChapterScope("a/b/c/d")).toBeNull();
  });

  test("maps the DB class dir to the website track slug", () => {
    expect(chapterClassSlug("class-11")).toBe("class-11-notes");
    expect(chapterClassSlug("class-6")).toBe("class-6-notes");
    expect(chapterClassSlug("class-11-notes")).toBe("class-11-notes");
  });

  test("75 is the one paper total", () => {
    expect(CHAPTER_POST_TOTAL_MARKS).toBe(75);
  });
});

describe("nightly rotation", () => {
  const chapters = ["a", "b", "c", "d", "e"];

  test("walks every chapter across runs and wraps", () => {
    let cursor = 0;
    const seen: string[] = [];
    for (let run = 0; run < 4; run += 1) {
      const rotated = rotateBatch(chapters, cursor, 2);
      seen.push(...rotated.batch);
      cursor = rotated.nextCursor;
    }
    expect(seen).toEqual(["a", "b", "c", "d", "e", "a", "b", "c"]);
  });

  test("a stale oversized cursor still lands inside the list", () => {
    expect(rotateBatch(chapters, 99, 1).batch).toEqual(["e"]);
  });

  test("an empty catalogue is a no-op", () => {
    expect(rotateBatch([], 3, 3)).toEqual({ batch: [], nextCursor: 0 });
  });
});

describe("diagram SVG guard", () => {
  const safe =
    '<svg viewBox="0 0 640 400"><title>Mitochondrion</title><ellipse cx="320" cy="200" rx="240" ry="120" stroke="#333" fill="#ffe"/>' +
    '<path d="M 100 200 q 40 -60 80 0 q 40 60 80 0" fill="none" stroke="#a33"/>' +
    '<text x="320" y="370" text-anchor="middle">Cristae</text></svg>';

  test("keeps plain labelled shape drawings", () => {
    expect(isSafeSvg(safe)).toBe(true);
  });

  test.each([
    ["script", '<svg viewBox="0 0 1 1"><script>alert(1)</script></svg>'],
    ["onclick", '<svg viewBox="0 0 1 1"><rect onclick="x()" width="1" height="1"/></svg>'],
    ["foreignObject", '<svg viewBox="0 0 1 1"><foreignObject><div/></foreignObject></svg>'],
    ["image", '<svg viewBox="0 0 1 1"><image href="https://x/y.png"/></svg>'],
    ["defs gradient", '<svg viewBox="0 0 1 1"><defs><linearGradient id="g"/></defs></svg>'],
    ["id reference", '<svg viewBox="0 0 1 1"><rect fill="url(#g)" width="1" height="1"/></svg>'],
    ["use", '<svg viewBox="0 0 1 1"><use href="#g"/></svg>'],
    ["link", '<svg viewBox="0 0 1 1"><a href="javascript:x()">x</a></svg>'],
    ["not svg", '<div>hello</div>'],
    ["unclosed", '<svg viewBox="0 0 1 1"><rect width="1" height="1"/>'],
  ])("refuses %s", (_name, svg) => {
    expect(isSafeSvg(svg)).toBe(false);
  });
});

describe("mark repair", () => {
  const q = (marks: number, format: "mcq" | "short-answer" | "long-answer" = "short-answer") => ({
    id: `q-${marks}-${format}`,
    format,
    prompt: "p",
    marks,
    options: [],
    correctAnswer: "",
    explanation: "",
    modelAnswer: "a",
    diagrams: [],
  });

  test("tops a short set up to exactly 75", () => {
    const questions = [q(1, "mcq"), q(5), q(64, "long-answer")];
    repairMarks(questions);
    expect(questions.reduce((sum, question) => sum + question.marks, 0)).toBe(75);
  });

  test("trims an over-total set down to exactly 75", () => {
    const questions = [q(1, "mcq"), q(5), q(80, "long-answer")];
    repairMarks(questions);
    expect(questions.reduce((sum, question) => sum + question.marks, 0)).toBe(75);
  });

  test("never raises one question past the 20-mark cap", () => {
    const questions = [q(1, "mcq"), q(5), q(60, "long-answer")];
    repairMarks(questions);
    expect(Math.max(...questions.map((question) => question.marks))).toBeLessThanOrEqual(20);
    expect(questions.reduce((sum, question) => sum + question.marks, 0)).toBe(75);
  });

  test("leaves an exact set untouched", () => {
    const questions = [q(15, "mcq"), q(20), q(20), q(20, "long-answer")];
    const before = questions.map((question) => question.marks);
    repairMarks(questions);
    expect(questions.map((question) => question.marks)).toEqual(before);
  });

  test("an empty set is a no-op", () => {
    expect(() => repairMarks([])).not.toThrow();
  });
});

describe("chapter-post route pins", () => {
  const src = readFileSync(
    path.resolve(__dirname, "../../src/api/ai/chapter-post.controller.ts"),
    "utf8",
  );

  test("owner routes are owner-gated; the cron route is key-gated", () => {
    expect(src).toMatch(/router\.get\(\s*"\/",\s*requireAuth,\s*requireOwnerEmail/);
    expect(src).toMatch(/router\.post\(\s*"\/generate",\s*requireAuth,\s*requireOwnerEmail/);
    const cronIdx = src.indexOf('router.post("/cron"');
    expect(cronIdx).toBeGreaterThan(-1);
    expect(src.slice(cronIdx, cronIdx + 400)).toContain("cronKeyOk(req)");
    expect(src.slice(cronIdx, cronIdx + 400)).not.toContain("requireOwnerEmail");
  });

  test("validates marks and diagrams before storing", () => {
    expect(src).toContain("validatePaper");
    expect(src).toContain("isSafeSvg");
    expect(src).toContain("writeChapterPost");
    expect(src).toContain("fillDiagramGap");
  });

  test("is mounted before the /api/ai chat catch-all", () => {
    const routes = readFileSync(
      path.resolve(__dirname, "../../src/api/ai/ai.routes.ts"),
      "utf8",
    );
    const postIdx = routes.indexOf('router.use("/chapter-post"');
    const chatIdx = routes.indexOf('router.use("/", chatRouter)');
    expect(postIdx).toBeGreaterThan(-1);
    expect(chatIdx).toBeGreaterThan(-1);
    expect(postIdx).toBeLessThan(chatIdx);
  });
});
