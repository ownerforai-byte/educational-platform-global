import { describe, expect, test } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import {
  advanceRoundPosition,
  buildRoundCatalogue,
  chapterClassSlug,
  chapterPostKey,
  isSafeSvg,
  parseChapterScope,
  rotateBatch,
  CHAPTER_POST_EXTRA_MARKS,
  CHAPTER_POST_NEB_MARKS,
  CHAPTER_POST_TOTAL_MARKS,
  nebGroupTotals,
  shapeNebPart,
  validateNebStructure,
} from "../../src/api/ai/chapter-post.service.js";
import {
  isLanguageSubject,
  isNonDiagramSubject,
  parseJsonLeniently,
  repairExtraMarks,
  repairMarks,
} from "../../src/api/ai/chapter-post.controller.js";

describe("lenient JSON parsing", () => {
  test("a complete reply parses as-is", () => {
    const parsed = parseJsonLeniently('```json\n{"questions": [{"prompt": "a"}, {"prompt": "b"}]}\n```') as {
      questions: Array<{ prompt: string }>;
    };
    expect(parsed.questions).toHaveLength(2);
  });

  test("a truncated reply keeps its complete entries", () => {
    // Cut off mid-way through the third entry.
    const parsed = parseJsonLeniently(
      '{"questions": [{"prompt": "a", "marks": 1}, {"prompt": "b", "marks": 5}, {"prompt": "c", "mar',
    ) as { questions: Array<{ prompt: string }> };
    expect(parsed.questions.map((q) => q.prompt)).toEqual(["a", "b"]);
  });

  test("garbage without an object is null", () => {
    expect(parseJsonLeniently("Sorry, I cannot write that.")).toBeNull();
  });
});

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

  test("100 is the one paper total (75 NEB + 25 extra)", () => {
    expect(CHAPTER_POST_NEB_MARKS).toBe(75);
    expect(CHAPTER_POST_EXTRA_MARKS).toBe(25);
    expect(CHAPTER_POST_TOTAL_MARKS).toBe(100);
  });
});

describe("NEB paper structure", () => {
  const neb = (mcq: number, short: number, long: number) => [
    ...Array.from({ length: mcq }, () => ({ format: "mcq", marks: 1 })),
    ...Array.from({ length: short }, () => ({ format: "short-answer", marks: 5 })),
    ...Array.from({ length: long }, () => ({ format: "long-answer", marks: 8 })),
  ];

  test("the official board groups pass (11×1 + 8×5 + 3×8 = 75)", () => {
    expect(validateNebStructure(neb(11, 8, 3))).toEqual([]);
    expect(neb(11, 8, 3).reduce((sum, q) => sum + q.marks, 0)).toBe(75);
  });

  test("shaping assigns the exact board marks and keeps the extra part", () => {
    const questions = [
      ...Array.from({ length: 12 }, (_, i) => ({ id: `m${i}`, format: "mcq", marks: 2 })),
      ...Array.from({ length: 9 }, (_, i) => ({ id: `s${i}`, format: "short-answer", marks: 6 })),
      ...Array.from({ length: 7 }, (_, i) => ({ id: `l${i}`, format: "long-answer", marks: 9 })),
    ];
    const { neb, extra } = shapeNebPart(questions);
    expect(validateNebStructure(neb)).toEqual([]);
    // 22 board items (11 + 8 + 3), each with its exact NEB marks.
    expect(neb).toHaveLength(22);
    expect(neb.reduce((sum, q) => sum + q.marks, 0)).toBe(75);
    // Unused items keep their original marks as extra.
    expect(extra).toHaveLength(6);
    expect(extra.find((q) => q.id === "l6")?.marks).toBe(9);
  });

  test("nebGroupTotals counts board questions first even when the paper is interleaved", () => {
    // Regression: extra-practice shorts/longs placed BEFORE board ones used to
    // be counted as board marks, reporting a total of 95 instead of 75.
    const board = neb(11, 8, 3);
    const extraPractice = [
      { format: "short-answer", marks: 5 },
      { format: "long-answer", marks: 10 },
    ];
    const interleaved = [...extraPractice, ...board];
    const { neb: shapedNeb, extra } = shapeNebPart(interleaved);
    expect(validateNebStructure(shapedNeb)).toEqual([]);
    expect(extra).toHaveLength(2);
    expect(nebGroupTotals(shapedNeb).total).toBe(75);
  });

  test("a wrong NEB part is rejected with the group that drifted", () => {
    const problems = validateNebStructure(neb(15, 3, 2)).join(" ");
    expect(problems).toContain("Group B");
    expect(problems).toContain("Group C");
    expect(problems).toContain("not 75");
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

  test("tops a short set up to exactly 100", () => {
    const questions = [q(1, "mcq"), q(5), q(64, "long-answer")];
    repairMarks(questions);
    expect(questions.reduce((sum, question) => sum + question.marks, 0)).toBe(100);
  });

  test("trims an over-total set down to exactly 100", () => {
    const questions = [q(1, "mcq"), q(5), q(80, "long-answer")];
    repairMarks(questions);
    expect(questions.reduce((sum, question) => sum + question.marks, 0)).toBe(100);
  });

  test("never raises one question past the 20-mark cap", () => {
    const questions = [q(1, "mcq"), q(5), q(60, "long-answer")];
    repairMarks(questions);
    expect(Math.max(...questions.map((question) => question.marks))).toBeLessThanOrEqual(20);
    expect(questions.reduce((sum, question) => sum + question.marks, 0)).toBe(100);
  });

  test("leaves an exact set untouched", () => {
    const questions = [q(20, "mcq"), q(20), q(20), q(20), q(20, "long-answer")];
    const before = questions.map((question) => question.marks);
    repairMarks(questions);
    expect(questions.map((question) => question.marks)).toEqual(before);
  });

  test("an empty set is a no-op", () => {
    expect(() => repairMarks([])).not.toThrow();
  });

  test("repairExtraMarks fixes 20-mark extra (which caused 95-mark total) to 25", () => {
    const extra = [q(5), q(5), q(10, "long-answer")];
    const repaired = repairExtraMarks(extra);
    expect(repaired.reduce((sum, item) => sum + item.marks, 0)).toBe(25);
  });

  test("repairExtraMarks drops extra cleanly to [] (75 total) when cap prevents 25", () => {
    const repaired = repairExtraMarks([q(20, "long-answer")]);
    expect(repaired).toEqual([]);
  });

  test("isLanguageSubject detects English and Nepali subjects", () => {
    expect(isLanguageSubject("english")).toBe(true);
    expect(isLanguageSubject("nepali-11")).toBe(true);
    expect(isLanguageSubject("physics")).toBe(false);
    expect(isLanguageSubject("biology")).toBe(false);
  });

  test("isNonDiagramSubject skips diagram requirements for language and humanities/commerce subjects", () => {
    expect(isNonDiagramSubject("english")).toBe(true);
    expect(isNonDiagramSubject("nepali-11")).toBe(true);
    expect(isNonDiagramSubject("social-studies-10")).toBe(true);
    expect(isNonDiagramSubject("economics-11")).toBe(true);
    expect(isNonDiagramSubject("accounting-12")).toBe(true);
    expect(isNonDiagramSubject("business-studies")).toBe(true);
    expect(isNonDiagramSubject("physics")).toBe(false);
    expect(isNonDiagramSubject("chemistry")).toBe(false);
    expect(isNonDiagramSubject("biology")).toBe(false);
    expect(isNonDiagramSubject("mathematics")).toBe(false);
    expect(isNonDiagramSubject("computer-science")).toBe(false);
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

  test("the chapter-post scheduler lives in GitHub Actions, not Firebase Functions", () => {
    const workflow = readFileSync(
      path.resolve(__dirname, "../../../.github/workflows/chapter-post.yml"),
      "utf8",
    );
    expect(workflow).toContain("/api/ai/chapter-post/cron?");
    expect(workflow).toContain("classes=class-11-notes,class-12-notes");
    expect(workflow).toContain('cron: "0 0 * * *"'); // 00:00 UTC daily, every chapter
    const fnSrc = readFileSync(
      path.resolve(__dirname, "../../../firebase/functions/src/index.ts"),
      "utf8",
    );
    expect(fnSrc).not.toContain("export const chapterPostDaily");
  });
});

describe("round-based chapter scheduling (unequal subject lengths)", () => {
  const item = (classSlug: string, subjectSlug: string, unitId: string) => ({
    classSlug,
    subjectSlug,
    unitId,
  });

  test("interleaves Lesson 1 of every subject, skips finished shorter subjects, and finishes all chapters in 1 round", () => {
    const raw = [
      item("class-11-notes", "biology", "bio-1"),
      item("class-11-notes", "biology", "bio-2"),
      item("class-11-notes", "physics", "phy-1"),
      item("class-11-notes", "physics", "phy-2"),
      item("class-11-notes", "physics", "phy-3"),
      item("class-11-notes", "physics", "phy-4"),
      item("class-11-notes", "chemistry", "chem-1"),
      item("class-11-notes", "chemistry", "chem-2"),
      item("class-11-notes", "chemistry", "chem-3"),
      // Duplicate scope should be ignored cleanly.
      item("class-11-notes", "biology", "bio-1"),
    ];

    const roundOrder = buildRoundCatalogue(raw);
    expect(roundOrder.map((x) => x.unitId)).toEqual([
      "bio-1",
      "phy-1",
      "chem-1",
      "bio-2",
      "phy-2",
      "chem-2",
      "phy-3",
      "chem-3",
      "phy-4",
    ]);
  });

  test("re-continues from Lesson 1 of each subject and increments round after completing all chapters", () => {
    const total = 9;
    const step1 = advanceRoundPosition(0, 1, total, 5);
    expect(step1).toEqual({ nextCursor: 5, nextRound: 1, roundsCompleted: 0 });

    const step2 = advanceRoundPosition(step1.nextCursor, step1.nextRound, total, 4);
    expect(step2).toEqual({ nextCursor: 0, nextRound: 2, roundsCompleted: 1 });

    // Even an uneven batch crossing the round boundary wraps cleanly into Round 3 Lesson 1..2.
    const step3 = advanceRoundPosition(7, 2, total, 4);
    expect(step3).toEqual({ nextCursor: 2, nextRound: 3, roundsCompleted: 1 });
  });
});
