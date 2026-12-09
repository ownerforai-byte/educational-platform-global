import { describe, expect, test, vi, afterEach } from "vitest";
import { buildAnswerPdf } from "../../src/notifications/answer-pdf";

/**
 * The digest's attached document: answers first, diagrams with them, small.
 */

// A 1×1 PNG so the image path is exercised without the network.
const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
  "base64",
);

afterEach(() => {
  vi.restoreAllMocks();
});

describe("buildAnswerPdf", () => {
  test("produces a small, valid PDF with the answer text and its diagram", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(new Uint8Array(PNG), { status: 200 }),
    );

    const markdown = [
      "## Q1. (8 marks) Biology: Explain osmosis.",
      "**Answer.** Osmosis is $\\frac{\\Delta V}{\\Delta t}$ across a membrane (water moves).",
      "![Diagram](https://example.org/osmosis.png)",
      "<sub>Osmosis · CC BY-SA</sub>",
    ].join("\n\n");

    const pdf = await buildAnswerPdf({ title: "Veer NEB Answer Set", subtitle: "Biology · 8 marks", markdown });

    expect(pdf.length).toBeGreaterThan(500);
    // Keep it small: a text + one-image page is well under 300 KB.
    expect(pdf.length).toBeLessThan(300_000);
    // Real PDF envelope.
    expect(pdf.subarray(0, 5).toString()).toBe("%PDF-");
    expect(pdf.toString("latin1")).toContain("%%EOF");
    // The image was fetched (only the diagram URL in the text is remote).
    expect(globalThis.fetch).toHaveBeenCalledTimes(1);
  });

  test("a failed diagram download still yields the document", async () => {
    vi.spyOn(globalThis, "fetch").mockRejectedValue(new Error("offline"));
    const pdf = await buildAnswerPdf({
      title: "Set",
      subtitle: "x",
      markdown: "Answer text only.\n\n![Broken](https://example.org/x.png)",
    });
    expect(pdf.subarray(0, 5).toString()).toBe("%PDF-");
  });
});
