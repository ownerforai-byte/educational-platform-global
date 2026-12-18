import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
  ClassificationTree,
  parseTheoryAndTree,
} from "@/features/page-agent/components/classification-tree";

describe("parseTheoryAndTree", () => {
  it("parses root title, theory section, multi-level branches, bullets, and multiline math blocks", () => {
    const md = [
      "# Atomic Structure",
      "",
      "## Theory",
      "Electrons occupy quantized energy levels with energy $E = mc^2$.",
      "",
      "## Quantum Numbers",
      "- Principal ($n$): shell size",
      "### Azimuthal ($l$)",
      "- Values: $0$ to $n - 1$",
      "#### Magnetic ($m_l$)",
      "- Orientation in magnetic field",
      "##### Spin ($m_s$)",
      "- Values $\\pm\\frac{1}{2}$",
      "- Formula:",
      "$$",
      "E_n = -\\frac{13.6}{n^2}\\text{ eV}",
      "$$",
      "## Aufbau Principle",
      "- Fill lowest $(n + l)$ orbital first",
    ].join("\n");

    const parsed = parseTheoryAndTree(md);
    expect(parsed.rootTitle).toBe("Atomic Structure");
    expect(parsed.theory).toContain("E = mc^2");
    expect(parsed.branches).toHaveLength(2);
    expect(parsed.branches[0].title).toBe("Quantum Numbers");
    expect(parsed.branches[0].notes).toEqual(["Principal ($n$): shell size"]);
    expect(parsed.branches[0].children[0].title).toBe("Azimuthal ($l$)");
    expect(parsed.branches[0].children[0].children[0].title).toBe("Magnetic ($m_l$)");
    expect(parsed.branches[0].children[0].children[0].children[0].title).toBe("Spin ($m_s$)");
    expect(parsed.branches[0].children[0].children[0].children[0].notes[1]).toContain(
      "E_n = -\\frac{13.6}{n^2}",
    );
    expect(parsed.branches[1].title).toBe("Aufbau Principle");
  });

  it("stays resilient during partial mid-stream markdown", () => {
    const partialOnlyTheory = "# Gravitation\n## Theory\nNewton's law $F = G\\frac{m_1 m_2}{r^2}$";
    const parsed1 = parseTheoryAndTree(partialOnlyTheory);
    expect(parsed1.rootTitle).toBe("Gravitation");
    expect(parsed1.theory).toContain("Newton's law");
    expect(parsed1.branches).toEqual([]);

    const partialOpenBranch = `${partialOnlyTheory}\n## Escape Velocity`;
    const parsed2 = parseTheoryAndTree(partialOpenBranch);
    expect(parsed2.branches).toHaveLength(1);
    expect(parsed2.branches[0].title).toBe("Escape Velocity");
    expect(parsed2.branches[0].notes).toEqual([]);
  });
});

describe("ClassificationTree component", () => {
  it("renders Theory, Classification Tree, KaTeX math, and live Streaming indicator", () => {
    const md = [
      "# Kinematics",
      "## Theory",
      "Motion under constant acceleration follows $v = u + at$.",
      "## Equations",
      "- Displacement: $$s = ut + \\frac{1}{2}at^2$$",
    ].join("\n");

    const { container } = render(<ClassificationTree markdown={md} streaming={true} />);

    expect(screen.getByText("Theory")).toBeTruthy();
    expect(screen.getByText("Classification Tree")).toBeTruthy();
    expect(screen.getByText("Kinematics")).toBeTruthy();
    expect(screen.getByText("Equations")).toBeTruthy();
    expect(screen.getByText("Streaming…")).toBeTruthy();
    expect(container.querySelector(".katex")).not.toBeNull();
  });
});
