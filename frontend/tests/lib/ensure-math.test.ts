import { describe, expect, it } from "vitest";
import { ensureMathDelimiters } from "@/lib/content/katex";
import { renderNoteHtml } from "@/lib/content/pipeline";

const BS = String.fromCharCode(92); // literal backslash, shell-safe

/**
 * Agent-solution safety net — the chapter Post answer key (Veer-solved) must
 * render math even when the model writes LaTeX commands bare (no $...$).
 * Delimited math passes through untouched; prose without LaTeX commands stays
 * plain text.
 */
const cases: Array<[string, boolean]> = [
  ["Force: $F = ma$ applies.", true],
  ["Using " + BS + "(E = mc^2" + BS + ") we get energy.", true],
  ["The answer is " + BS + "frac{1}{2} of the total value.", true],
  ["So v = " + BS + "frac{d}{t} = 5 m/s when t = 2 s.", true],
  [
    "In " + BS + "triangle ABC, " + BS + "sin 30" + BS + "circ = " + BS + "frac{1}{2} so the height is 5 cm.",
    true,
  ],
  ["Wavelength " + BS + "lambda = " + BS + "frac{v}{f} gives 0.5 m.", true],
  ["The answer follows from the definition of work done.", false],
];

describe("ensureMathDelimiters (agent-solution safety net)", () => {
  it("wraps bare LaTeX runs; delimited math and prose pass through", () => {
    for (const [input, expectKatex] of cases) {
      const wrapped = ensureMathDelimiters(input);
      expect(renderNoteHtml(wrapped).includes("katex"), `input: ${input}`).toBe(expectKatex);
    }
  });

  it("never alters already-delimited input", () => {
    const delimited = "Area " + BS + "(A" + BS + ") equals " + BS + "[A = " + BS + "pi r^2" + BS + "]";
    expect(ensureMathDelimiters(delimited)).toBe(delimited);
  });
});
