import { describe, expect, it, vi, beforeEach } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";

const mockFetch = vi.fn();

vi.mock("@/lib/api/community", () => ({
  fetchCommunityModelSets: (...args: unknown[]) => mockFetch(...args),
}));

vi.mock("@/features/community/community-subnav", () => ({
  CommunitySubnav: ({ active }: { active: string }) => <nav data-testid="subnav">{active}</nav>,
}));

vi.mock("@/lib/content/pipeline", () => ({
  renderNoteHtml: (s: string) => `<p>${s}</p>`,
}));

vi.mock("@/lib/content/katex", () => ({
  ensureMathDelimiters: (s: string) => s,
}));

import { CommunityModelSetsView } from "@/features/community/community-model-sets-view";

describe("CommunityModelSetsView", () => {
  beforeEach(() => {
    mockFetch.mockReset();
    mockFetch.mockResolvedValue({
      items: [
        {
          id: "cee-physics-0-abc",
          kind: "cee",
          subject: "physics",
          classLevel: "class-11",
          question: "What is the SI unit of impulse?",
          answer: "B) N·s",
          explanation: "Impulse equals force times time, so its unit is N·s.",
          provider: "zai",
          model: "glm-4.7-flash",
          createdAt: "2026-12-25T10:00:00Z",
        },
      ],
      total: 1,
      subjects: ["physics"],
      kinds: ["cee"],
      updatedAt: "2026-12-25T10:00:00Z",
    });
  });

  it("loads CEE sets by default and reveals answer on click", async () => {
    render(<CommunityModelSetsView />);
    expect(screen.getByTestId("subnav")).toHaveTextContent("sets");

    await waitFor(() => {
      expect(screen.getByText("What is the SI unit of impulse?")).toBeInTheDocument();
    });
    expect(mockFetch).toHaveBeenCalledWith(
      expect.objectContaining({ kind: "cee", subject: "all", classLevel: "all" }),
    );
    expect(screen.queryByText("B) N·s")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /show answer/i }));
    expect(screen.getByText("B) N·s")).toBeInTheDocument();
    expect(screen.getByText(/Impulse equals force times time/i)).toBeInTheDocument();
  });

  it("filters by subject when a subject chip is clicked", async () => {
    render(<CommunityModelSetsView />);
    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledTimes(1);
    });

    fireEvent.click(screen.getByRole("button", { name: "Biology" }));
    await waitFor(() => {
      expect(mockFetch).toHaveBeenLastCalledWith(
        expect.objectContaining({ kind: "cee", subject: "biology" }),
      );
    });
  });
});
