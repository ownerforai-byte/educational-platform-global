import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";

import {
  allowedStudyWidgetsForUser,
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

  it("renders all 3 study widgets (Understanding, Subjective, Objective) with pressed states", () => {
    render(<StudyWidgetSelector value="understanding" onChange={onChange} />);

    const understanding = screen.getByRole("button", { name: "Understanding" });
    const subjective = screen.getByRole("button", { name: "Subjective" });
    const objective = screen.getByRole("button", { name: "Objective" });

    expect(understanding).toHaveAttribute("aria-pressed", "true");
    expect(subjective).toHaveAttribute("aria-pressed", "false");
    expect(objective).toHaveAttribute("aria-pressed", "false");

    fireEvent.click(subjective);
    expect(onChange).toHaveBeenCalledWith("theory");

    fireEvent.click(objective);
    expect(onChange).toHaveBeenCalledWith("objective");
  });

  it("restricts Member (even with referral sparks) to Subjective only without mentioning plans", () => {
    expect(
      allowedStudyWidgetsForUser({ email: "m@example.com", plan: "member", credits: 100 }),
    ).toEqual(["theory"]);
    expect(
      allowedStudyWidgetsForUser({ email: "p@example.com", plan: "plus" }),
    ).toEqual(["understanding", "theory", "objective"]);
    expect(
      allowedStudyWidgetsForUser({ email: "pro@example.com", plan: "pro" }),
    ).toEqual(["understanding", "theory", "objective"]);
    expect(
      allowedStudyWidgetsForUser({ email: "o@example.com", role: "owner" }),
    ).toEqual(["understanding", "theory", "objective"]);

    render(
      <StudyWidgetSelector
        value="understanding"
        onChange={onChange}
        allowedWidgets={["theory"]}
      />,
    );

    const group = screen.getByRole("group", { name: "Study mode widgets" });
    expect(screen.getByRole("button", { name: "Subjective" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.queryByRole("button", { name: "Understanding" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Objective" })).toBeNull();
    expect(group.textContent ?? "").not.toMatch(/plan|plus|pro|tier|upgrade/i);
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
