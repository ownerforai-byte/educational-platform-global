import { describe, expect, test, vi } from "vitest";

/**
 * PYQ-aware Veer reminder: every 30 minutes, pick one previous-year question
 * from the current subject in rotation, pre-generate the answer with Veer,
 * THEN push it. The push must always carry an answer that already exists.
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
      return [{ name: "01-neb-2023.json", isDirectory: () => false, isFile: () => true }];
    }
    return [];
  }),
  readFile: vi.fn(async (file: string) => {
    const subject = String(file).includes("biology") ? "biology" : "physics";
    return JSON.stringify({
      title: "NEB 2023",
      questions: [{ question: `${subject}: State and explain Newton's second law.`, marks: 4 }],
    });
  }),
}));

vi.mock("../../src/utils/paths", () => ({
  resolveDataPath: (...parts: string[]) => parts.join("/"),
}));

const agnes = vi.fn(async (_messages: unknown) => "Newton's second law: F = ma. Full worked answer …");
vi.mock("../../src/ai/service", () => ({
  agnesComplete: (messages: unknown) => agnes(messages),
}));

const pushed = vi.fn();
vi.mock("../../src/notifications/notification.service", () => ({
  sendNotification: (userId: string, payload: unknown) => {
    pushed(userId, payload);
    return Promise.resolve({ sent: true, kind: "study_reminder" });
  },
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
  sendPyqAwareReminder,
  slotOf,
  subjectForSlot,
} from "../../src/notifications/pyq-reminder.service";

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

  test("sendPyqAwareReminder sends nothing during quiet hours", async () => {
    pushed.mockClear();
    const result = await sendPyqAwareReminder("user-a", { now: new Date("2026-12-05T19:45:00Z") });
    expect(result.sent).toBe(false);
    expect(result.reason).toContain("Quiet hours");
    expect(pushed).not.toHaveBeenCalled();
  });
});

describe("subject rotation", () => {
  test("each subject gets a turn one after another", () => {
    const subjects = ["physics", "biology"];
    expect(subjectForSlot(subjects, 0)).toBe("biology");
    expect(subjectForSlot(subjects, 1)).toBe("physics");
    expect(subjectForSlot(subjects, 2)).toBe("biology");
  });

  test("a 30-minute slot changes twice per hour", () => {
    expect(slotOf(new Date("2026-12-05T07:00:00Z"))).toBe(14);
    expect(slotOf(new Date("2026-12-05T07:29:59Z"))).toBe(14);
    expect(slotOf(new Date("2026-12-05T07:30:00Z"))).toBe(15);
  });
});

describe("sendPyqAwareReminder", () => {
  test("pre-generates the answer, then pushes it with the question and subject", async () => {
    agnes.mockClear();
    pushed.mockClear();
    const result = await sendPyqAwareReminder("user-a", { now: new Date("2026-12-05T07:00:00Z") });
    expect(result.sent).toBe(true);
    expect(result.subject).toBe("biology");
    expect(result.questionKey).toBeTruthy();
    // The AI ran BEFORE the push, and the push carries its exact output.
    expect(agnes).toHaveBeenCalledTimes(1);
    expect(pushed).toHaveBeenCalledTimes(1);
    const [userId, payload] = pushed.mock.calls[0] as [
      string,
      { title: string; body: string; deepLink: string; metadata: { answer: string; question: string; subject: string } },
    ];
    expect(userId).toBe("user-a");
    expect(payload.title).toContain("Biology");
    expect(payload.metadata.subject).toBe("biology");
    expect(payload.metadata.answer).toContain("F = ma");
    expect(payload.metadata.question).toContain("Newton");
    expect(payload.deepLink).toContain("/chat?session=pyq-aware-biology-2026-12-05-14");
  });

  test("the next 30-minute slot moves to the next subject", async () => {
    pushed.mockClear();
    const result = await sendPyqAwareReminder("user-a", { now: new Date("2026-12-05T07:30:00Z") });
    expect(result.subject).toBe("physics");
  });

  test("is idempotent per user+slot when the caller says it already sent", async () => {
    pushed.mockClear();
    const result = await sendPyqAwareReminder("user-a", { alreadySent: true });
    expect(result.sent).toBe(false);
    expect(pushed).not.toHaveBeenCalled();
  });

  test("every configured address gets the FULL answer by Gmail, not a push", async () => {
    const original = { owner: process.env.OWNER_EMAIL, list: process.env.PYQ_ANSWER_EMAILS };
    process.env.OWNER_EMAIL = "owner@example.com";
    process.env.PYQ_ANSWER_EMAILS = "second@example.com, OWNER@example.com";
    try {
      pushed.mockClear();
      mailed.mockClear();
      const result = await sendPyqAwareReminder("owner@example.com", {
        now: new Date("2026-12-05T07:00:00Z"),
      });
      expect(result.sent).toBe(true);
      expect(pushed).not.toHaveBeenCalled();
      // Two unique addresses (the duplicate owner entry is folded).
      expect(mailed).toHaveBeenCalledTimes(2);
      const sentTo = mailed.mock.calls.map((call) => (call[0] as { to: string }).to);
      expect([...sentTo].sort()).toEqual(["owner@example.com", "second@example.com"]);
      // Untruncated: the whole generated answer is in each email.
      const mail = mailed.mock.calls[0][0] as { html: string; text: string };
      expect(mail.text).toContain("Newton's second law: F = ma. Full worked answer …");
      expect(mail.html).toContain("F = ma");
    } finally {
      for (const [key, value] of [["OWNER_EMAIL", original.owner], ["PYQ_ANSWER_EMAILS", original.list]] as const) {
        if (value === undefined) delete process.env[key];
        else process.env[key] = value;
      }
    }
  });

  test("never pushes without an answer", async () => {
    pushed.mockClear();
    agnes.mockRejectedValueOnce(new Error("AI down"));
    const result = await sendPyqAwareReminder("user-b", { now: new Date("2026-12-05T07:00:00Z") });
    // The bank has no authored solution for this question, so nothing is sent.
    expect(result.sent).toBe(false);
    expect(pushed).not.toHaveBeenCalled();
  });
});
