import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { SrsView } from "@/components/study/srs-view";
import { key } from "@/lib/state/scoped-storage";
import { SRS_KEY } from "@/features/srs";

const generate = vi.hoisted(() => vi.fn());
vi.mock("@/lib/api/ai", () => ({ generateQuestions: generate }));
vi.mock("@/features/auth/hooks/use-session", () => ({ useSession: () => ({ user: { id: "student" } }) }));
vi.mock("@/components/study/use-study-goals", () => ({ useStudyGoals: () => ({ goals: { subjects: [] } }) }));
vi.mock("@/components/study/use-subject-bank", () => ({ useSubjectBank: () => ({ bank: null }) }));
vi.mock("@/lib/study-goals", () => ({ listGoalSubjects: () => [] }));
vi.mock("@/lib/firebase/activity-tracker", () => ({ recordWebActivity: vi.fn() }));
vi.mock("@/lib/core/syllabus", () => ({
  SYLLABUS: [11, 12].map(n => ({ slug: "class-" + n + "-notes", name: "Class " + n,
    subjects: [{ slug: "biology", name: "Biology", units: [{ title: "Cell Division", topics: ["Mitosis"] }] }],
  })),
}));

describe("chapter practice", () => {
  it("uses only the selected chapter's review history and sends the correct class", async () => {
    localStorage.clear();
    const decks = [11, 12].map(n => ({
      id: String(n), title: "Cell Division", subject: "Biology",
      chapterKey: n + "/biology/cell division", cards: [{ id: "card", front: "Missed in " + n, back: "Example" }],
    }));
    localStorage.setItem(key("neb-flashcard-decks:v1"), JSON.stringify(decks));
    localStorage.setItem(key(SRS_KEY), JSON.stringify(Object.fromEntries(decks.map(d => [
      "deck:" + d.id + ":card", { ease: 2.2, reps: 0, interval: 1, lapses: 1, due: "2026-12-25", lastQuality: 1 },
    ]))));
    generate.mockResolvedValue({ questions: [{ prompt: "What is mitosis?", modelAnswer: "Nuclear division." }] });
    render(<SrsView />);
    fireEvent.click(screen.getByLabelText("Generate with AI"));
    fireEvent.click(screen.getByText("Pick App Chapter"));
    fireEvent.click(screen.getByText("Class 12"));
    fireEvent.click(screen.getByText("1. Cell Division"));
    fireEvent.click(screen.getByText("Generate Flashcards"));
    await waitFor(() => expect(generate).toHaveBeenCalledTimes(1));
    expect(generate.mock.calls[0][0]).toMatchObject({
      classSlug: "class-12-notes", subjectSlug: "biology", difficulty: "easy", purpose: "flashcards",
      topic: expect.stringContaining("Missed in 12"),
    });
    expect(generate.mock.calls[0][0].topic).not.toContain("Missed in 11");
    expect(await screen.findByText("Free practice")).toBeTruthy();
  });
});
