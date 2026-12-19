import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";

import {
  formatObjectiveSpacing,
  getStudyWidgetInfo,
  loadStudyWidget,
  saveStudyWidget,
  STUDY_WIDGET_OPTIONS,
  StudyWidgetSelector,
} from "@/features/ai/study-widgets";

describe("StudyWidgetSelector & study widgets", () => {
  const onChange = vi.fn();

  beforeEach(() => {
    cleanup();
    localStorage.clear();
    onChange.mockClear();
  });

  it("renders all 3 study widgets (Understanding, Theory, Objective) with pressed states", () => {
    render(<StudyWidgetSelector value="understanding" onChange={onChange} />);

    const understanding = screen.getByRole("button", { name: "Understanding" });
    const theory = screen.getByRole("button", { name: "Theory" });
    const objective = screen.getByRole("button", { name: "Objective" });

    expect(understanding).toHaveAttribute("aria-pressed", "true");
    expect(theory).toHaveAttribute("aria-pressed", "false");
    expect(objective).toHaveAttribute("aria-pressed", "false");

    fireEvent.click(theory);
    expect(onChange).toHaveBeenCalledWith("theory");

    fireEvent.click(objective);
    expect(onChange).toHaveBeenCalledWith("objective");
  });

  it("persists and restores study widget selection via localStorage", () => {
    expect(loadStudyWidget()).toBe("understanding");
    saveStudyWidget("objective");
    expect(loadStudyWidget()).toBe("objective");
    saveStudyWidget("theory");
    expect(loadStudyWidget()).toBe("theory");
  });

  it("provides dedicated instructions for simple classification tree, theory learning, and MCQs with 2-line spacing", () => {
    expect(STUDY_WIDGET_OPTIONS).toHaveLength(3);
    expect(getStudyWidgetInfo("understanding").instruction).toContain("classification tree");
    expect(getStudyWidgetInfo("theory").instruction).toContain("COMPLETE SUBJECT LEARNING");
    const objectiveInstr = getStudyWidgetInfo("objective").instruction;
    expect(objectiveInstr).toContain("Hint:");
    expect(objectiveInstr).toContain("Explanation");
    expect(objectiveInstr).toContain("TWO blank lines");
  });

  it("inserts --- separators between Objective MCQ questions for 2-line spacing", () => {
    const raw = [
      "**Q1.** What is SI unit of force?",
      "A) Joule",
      "B) Newton",
      "**Hint:** Mass times acceleration.",
      "**Answer:** B — Newton ($\\text{kg}\\cdot\\text{m/s}^2$).",
      "**Q2.** What is SI unit of work?",
      "A) Joule",
      "B) Watt",
    ].join("\n");

    const formatted = formatObjectiveSpacing(raw);
    expect(formatted).toContain("\n---\n");
    expect(formatted.indexOf("---")).toBeLessThan(formatted.indexOf("**Q2.**"));
  });
});
