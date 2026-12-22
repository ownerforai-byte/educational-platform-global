import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { ReviewSession, memoryPercent } from "@/features/srs/review-session";
import type { SrsCard } from "@/features/srs";

const cards: SrsCard[] = ["First", "Second"].map(front => ({
  id: front, subjectKey: "physics", kind: "concept", front, back: front + " answer",
}));

describe("flashcard ratings", () => {
  it.each([true, false])("requires a flip, requeues misses and respects scheduled=%s", scheduled => {
    const save = vi.fn();
    render(<ReviewSession plan={{ cards, scheduled, title: "Physics" }} store={{}} onGrade={save} onDone={() => {}}/>);
    expect(screen.getByText("Good").closest("button")?.disabled).toBe(true);
    fireEvent.click(screen.getByText("First"));
    fireEvent.click(screen.getByText("Again"));
    fireEvent.click(screen.getByText("Second"));
    fireEvent.click(screen.getByText("Easy"));
    expect(screen.getByText("Reviewing again")).toBeTruthy();
    fireEvent.click(screen.getByText("First"));
    fireEvent.click(screen.getByText("Good"));
    expect(screen.getByText("1 missed and re-queued during session")).toBeTruthy();
    expect(save).toHaveBeenCalledTimes(scheduled ? 2 : 0);
    fireEvent.click(screen.getByText("Practice Again"));
    fireEvent.click(screen.getByText("First"));
    fireEvent.click(screen.getByText("Hard"));
    expect(save).toHaveBeenCalledTimes(scheduled ? 2 : 0);
  });

  it("includes unseen cards in memory estimates", () => {
    expect(memoryPercent(cards, { First: { ease: 2.5, reps: 1, interval: 1, lapses: 0, due: "2026-12-23" } })).toBe(31);
  });
});
