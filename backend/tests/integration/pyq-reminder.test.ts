import { describe, expect, test, vi } from "vitest";

/**
 * 15-minute Veer answer digest: one subject per slot in rotation, six solved
 * 8-mark NEB questions with diagrams, saved as a chat session and emailed in
 * full to the configured addresses.
 */

vi.mock("node:fs/promises", () => ({
  readdir: vi.fn(async (dir: string) => {
    const d = String(dir).replace(/\\/g, "/");
    if (d.endsWith("practice/questions")) {
      return ["class-11"].map((name) => ({ name, isDirectory: () => true, isFile: () => false }));
    }
    if (d.endsWith("class-11")) {
      return ["biology", "physics"].map((name) => ({ name, isDirectory: () => true, isFile: () => false }));
    }
    if (d.endsWith("biology") || d.endsWith("physics")) {
      // The content tree (chapter cursor) and the PYQ bank share these folders.
      // Real scoped chapter ids, so the owner scope lets them through.
      return [
        { name: "01-neb-2023.json", isDirectory: () => false, isFile: () => true },
        { name: "kinematics", isDirectory: () => true, isFile: () => false },
        { name: "floral-diversity", isDirectory: () => true, isFile: () => false },
      ];
    }
    if (d.endsWith("kinematics") || d.endsWith("floral-diversity")) return [];
    if (d.endsWith("notes/concepts")) {
      return [{ name: "class-11", isDirectory: () => true, isFile: () => false }];
    }
    if (d.endsWith("notes/concepts/class-11")) {
      return ["biology", "physics"].map((name) => ({ name, isDirectory: () => true, isFile: () => false }));
    }
    return [];
  }),
  readFile: vi.fn(async (file: string) => {
    const subject = String(file).includes("biology") ? "biology" : "physics";
    return JSON.stringify({
      title: "NEB 2023",
      questions: [{ question: `${subject}: State and explain Newton's second law.`, marks: 8 }],
    });
  }),
}));

vi.mock("../../src/utils/paths", () => ({
  resolveDataPath: (...parts: string[]) => parts.join("/"),
}));

const agnes = vi.fn(
  async (_messages: unknown) =>
    "## Q1. (8 marks) Explain Newton's second law.\n**Answer.** F = ma (mass in kg).",
);
vi.mock("../../src/ai/service", () => ({
  agnesComplete: (messages: unknown) => agnes(messages),
}));

vi.mock("../../src/ai/media/diagram-search", () => ({
  fetchDiagrams: vi.fn(async (_question: string, limit: number) =>
    Array.from({ length: limit }, (_, i) => ({
      url: `https://upload.wikimedia.org/x${i}.png`,
      file: `File:Force diagram ${i}.svg`,
      license: "CC BY-SA 4.0",
      width: 900,
      height: 600,
    })),
  ),
}));
vi.mock("../../src/ai/media/google-diagrams", () => ({
  fetchGoogleDiagrams: vi.fn(async (_query: string, _terms: string[], limit: number) =>
    Array.from({ length: limit }, (_, i) => ({
      url: `https://example.org/g${i}.png`,
      page: "",
      title: `force diagram ${i}`,
      snippet: "",
      width: 800,
      height: 600,
    })),
  ),
}));

const saved = vi.fn(async (_userId: string, _session: string, _messages: unknown) => ({ migrated: true as const, saved: 2 }));
vi.mock("../../src/services/chat-history.service", () => ({
  saveChatBatch: (userId: string, session: string, messages: unknown) =>
    saved(userId, session, messages),
}));

const mailed = vi.fn();
vi.mock("../../src/utils/mailer", () => ({
  sendMail: (payload: unknown) => {
    mailed(payload);
    return Promise.resolve({ sent: true });
  },
}));

import {
  isQuietHours,
  renderAnswerHtml,
  subjectForSlot,
} from "../../src/notifications/pyq-reminder.service";
import {
  MIN_DIAGRAMS_PER_SET,
  SLOT_MINUTES,
  sendSubjectAnswerDigest,
  slotOf15,
} from "../../src/notifications/subject-answer-digest.service";

describe("renderAnswerHtml", () => {
  test("renders math with KaTeX, keeps safe SVG, and turns figures into real visuals", async () => {
    const answer = [
      "## Worked answer",
      "Force is $F = ma$ with **mass** $m$.",
      "```svg Diagram\n<svg viewBox=\"0 0 10 10\"><circle cx=\"5\" cy=\"5\" r=\"4\"/></svg>\n```",
      "```svg Bad\n<svg><script>alert(1)</script></svg>\n```",
      "![Ray diagram](https://example.com/ray.png)",
      "![More diagrams](https://www.google.com/search?tbm=isch&q=ray+diagram)",
    ].join("\n\n");

    const html = await renderAnswerHtml(answer);
    // KaTeX output carries its own class, so the TeX was typeset (the
    // expression itself is split across KaTeX spans).
    expect(html).toContain('class="katex"');
    expect(html).toContain("mrel");
    expect(html).toContain("mathnormal");
    expect(html).toContain("<strong>mass</strong>");
    expect(html).toContain("<circle");
    // A drawing with a script never reaches the email.
    expect(html).not.toContain("<script>");
    // A direct image file becomes an <img>; a search link becomes a button.
    expect(html).toContain('<img src="https://example.com/ray.png"');
    expect(html).toContain('href="https://www.google.com/search?tbm=isch&amp;q=ray+diagram"');
  });

  test("bare LaTeX without delimiters is still typeset, not shown as text", async () => {
    // The unreadable case reported from a real email: a fraction of roots.
    const html = await renderAnswerHtml(
      "Distance is \\frac{\\sqrt{a_1^2 + b_1^2}}{\\sqrt{a_2^2 + b_2^2}} (in units).",
    );
    expect(html).toContain('class="katex"');
    // No raw command leaked into the visible text.
    expect(html).not.toContain("\\frac");
  });

  test("chemistry and macro math render: \\ce and \\R", async () => {
    const html = await renderAnswerHtml("Water is $\\ce{H2O}$ and $\\R$ is the reals.");
    expect(html).toContain('class="katex"');
    // mhchem writes the formula as text; the macro expands to a blackboard R.
    expect(html).toContain("H");
    expect(html).toContain("mathbb");
  });

  test("renders tables with highlighted key terms, ==marks== and \\(…\\) math", async () => {
    const answer = [
      "| Quantity | Symbol |",
      "| --- | --- |",
      "| Force | **F** |",
      "| Acceleration | **a = dv/dt** |",
      "",
      "The ==key result== is \\(F = ma\\).",
    ].join("\n");

    const html = await renderAnswerHtml(answer);
    expect(html).toContain("<table");
    expect(html).toContain("<th");
    // A short bold term becomes a highlighted chip; a long one stays plain bold.
    expect(html).toContain("background:#fef3c7");
    expect(html).toContain("<mark");
    expect(html).toContain('class="katex"');
  });
});

describe("quiet hours (23:00–03:30 Nepal)", () => {
  test("blocks the window and allows the edges", () => {
    // Nepal time = UTC + 05:45.
    expect(isQuietHours(new Date("2026-12-05T17:14:59Z"))).toBe(false); // 22:59:59
    expect(isQuietHours(new Date("2026-12-05T17:15:00Z"))).toBe(true); // 23:00
    expect(isQuietHours(new Date("2026-12-05T19:45:00Z"))).toBe(true); // 01:30
    expect(isQuietHours(new Date("2026-12-05T21:29:59Z"))).toBe(true); // 03:14:59
    expect(isQuietHours(new Date("2026-12-05T21:44:59Z"))).toBe(true); // 03:29:59
    expect(isQuietHours(new Date("2026-12-05T21:45:00Z"))).toBe(false); // 03:30
    expect(isQuietHours(new Date("2026-12-05T10:00:00Z"))).toBe(false); // 15:45
  });

  test("the digest keeps running inside quiet hours (email, not a push)", async () => {
    agnes.mockClear();
    const result = await sendSubjectAnswerDigest("user-a", {
      now: new Date("2026-12-05T19:45:00Z"), // 01:30 Nepal
    });
    expect(result.reason ?? "").not.toContain("Quiet hours");
    expect(agnes).toHaveBeenCalledTimes(1);
  });
});

describe("subject rotation", () => {
  test("each subject gets a turn one after another", () => {
    const subjects = ["physics", "biology"];
    expect(subjectForSlot(subjects, 0)).toBe("biology");
    expect(subjectForSlot(subjects, 1)).toBe("physics");
    expect(subjectForSlot(subjects, 2)).toBe("biology");
  });

  test("the slot advances every 15 minutes", () => {
    expect(SLOT_MINUTES).toBe(15);
    expect(slotOf15(new Date("2026-12-05T07:00:00Z"))).toBe(28);
    expect(slotOf15(new Date("2026-12-05T07:14:59Z"))).toBe(28);
    expect(slotOf15(new Date("2026-12-05T07:15:00Z"))).toBe(29);
  });
});

describe("sendSubjectAnswerDigest", () => {
  test("writes six 8-mark questions, saves the session and emails it", async () => {
    const original = { owner: process.env.OWNER_EMAIL, list: process.env.PYQ_ANSWER_EMAILS };
    process.env.OWNER_EMAIL = "owner@example.com";
    process.env.PYQ_ANSWER_EMAILS = "second@example.com, OWNER@example.com";
    try {
      agnes.mockClear();
      saved.mockClear();
      mailed.mockClear();
      const result = await sendSubjectAnswerDigest("owner@example.com", {
        now: new Date("2026-12-05T07:00:00Z"),
      });

      expect(result.sent).toBe(true);
      // One question per subject: the test catalogue has biology + physics.
      expect(result.subject).toBe("biology+physics");
      // Veer was asked for one solved 8-mark question per subject, from the whole subject.
      const prompt = JSON.stringify(agnes.mock.calls[0][0]);
      expect(prompt).toContain("ONE 8-mark question from EACH");
      expect(prompt).toContain("WHOLE subject");
      expect(prompt).toContain("1. biology");
      expect(prompt).toContain("2. physics");
      // The chapter cursor advances: this slot's chapter is named per subject.
      expect(prompt).toContain("this time cover the chapter:");

      // Saved as a real chat session so the app and website can open it.
      expect(saved).toHaveBeenCalledTimes(1);
      const [userId, session] = saved.mock.calls[0] as [string, string];
      expect(userId).toBe("owner@example.com");
      expect(session).toContain("veer-answer-mixed-");

      // Emailed in full to both unique addresses.
      expect(mailed).toHaveBeenCalledTimes(2);
      const sentTo = mailed.mock.calls.map((call) => (call[0] as { to: string }).to).sort();
      expect(sentTo).toEqual(["owner@example.com", "second@example.com"]);
      const mail = mailed.mock.calls[0][0] as { html: string; text: string };
      expect(mail.text).toContain("Newton's second law");
      expect(mail.html).toContain("katex");
      // Diagrams: real image sources for the subjects in the set.
      expect(result.diagrams).toBeGreaterThanOrEqual(MIN_DIAGRAMS_PER_SET);
      // Google fills the quota first; Commons is the fallback below it.
      expect(mail.text).not.toContain("upload.wikimedia.org");
      // Google references embed the real image URL, not a search-page link.
      expect(mail.text).toContain("https://example.org/g0.png");
      expect(mail.text).toContain("Google Images");
    } finally {
      for (const [key, value] of [["OWNER_EMAIL", original.owner], ["PYQ_ANSWER_EMAILS", original.list]] as const) {
        if (value === undefined) delete process.env[key];
        else process.env[key] = value;
      }
    }
  });

  test("is idempotent per user+slot when the caller says it already sent", async () => {
    mailed.mockClear();
    const result = await sendSubjectAnswerDigest("user-a", { alreadySent: true });
    expect(result.sent).toBe(false);
    expect(mailed).not.toHaveBeenCalled();
  });

  test("unattended runs email the owner list even when the holder id is not an address", async () => {
    const original = { owner: process.env.OWNER_EMAIL, list: process.env.PYQ_ANSWER_EMAILS };
    process.env.OWNER_EMAIL = "owner@example.com";
    delete process.env.PYQ_ANSWER_EMAILS;
    try {
      mailed.mockClear();
      // A device-token uid, not an email address.
      const result = await sendSubjectAnswerDigest("firebase-uid-123", { forceEmail: true });
      expect(result.sent).toBe(true);
      expect(mailed).toHaveBeenCalledTimes(1);
      expect((mailed.mock.calls[0][0] as { to: string }).to).toBe("owner@example.com");
    } finally {
      if (original.owner === undefined) delete process.env.OWNER_EMAIL;
      else process.env.OWNER_EMAIL = original.owner;
      if (original.list !== undefined) process.env.PYQ_ANSWER_EMAILS = original.list;
    }
  });
});
