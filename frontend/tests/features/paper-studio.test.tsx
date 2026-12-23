import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { PaperStudio } from "@/features/pyqs/paper-studio";
import { readBookmarks } from "@/lib/bookmarks";

const { fetchBank, chat } = vi.hoisted(() => ({ fetchBank: vi.fn(), chat: vi.fn() }));
vi.mock("@/lib/api-client", () => ({ apiFetch: fetchBank }));
vi.mock("@/lib/api/ai", () => ({ chat }));
vi.mock("@/components/content/math-markdown", () => ({ MathMarkdown: ({ content }: { content: string }) => <div>{content}</div> }));

const subject = { slug: "chemistry", name: "Chemistry", description: "", units: [{ id: "atomic", title: "Atomic structure", topics: ["Atoms"] }] };
const props = { grade: "class-11-notes", tracks: [{ slug: "class-11-notes", subjects: [subject] }], subject, initial: { year: "2080" } };
const bank = { pyqs: [{ title: "Test paper", year: 2080, units: ["atomic"], questions: [
  { question: "Question one?", marks: "1", solution: "Stored answer" },
  { question: "Question two?", marks: "5" },
] }] };

afterEach(() => { cleanup(); localStorage.clear(); vi.clearAllMocks(); });

describe("Paper studio", () => {
  it("opens a supplied solution and carries unsolved questions into AI Paper", async () => {
    fetchBank.mockResolvedValue(bank);
    chat.mockResolvedValue({ response: "Generated solution" });
    render(<PaperStudio {...props}/>);
    const solve = await screen.findAllByText("Solve with AI");
    fireEvent.click(solve[0]);
    expect(await screen.findByText("Stored answer")).toBeTruthy();
    fireEvent.click(screen.getByText("Close"));
    fireEvent.click(solve[1]);
    expect(screen.getByDisplayValue(/Question two/)).toBeTruthy();
    expect(chat).not.toHaveBeenCalled();
    fireEvent.click(screen.getByText(/Ask Veer.*Solve/));
    expect(await screen.findByText("Generated solution")).toBeTruthy();
    expect(chat.mock.calls[0][0][0].content).toContain("Question two?");
  });

  it("saves a year, reopens its bookmark and removes it", async () => {
    fetchBank.mockResolvedValue(bank);
    const view = render(<PaperStudio {...props}/>);
    fireEvent.click((await screen.findAllByText("Save"))[0]);
    expect(readBookmarks()[0].href).toContain("year=2080");
    view.unmount();
    render(<PaperStudio {...props}/>);
    fireEvent.click((await screen.findAllByText("Remove bookmark"))[0]);
    expect(readBookmarks()).toHaveLength(0);
    expect(screen.getByText("Removed from Bookmarks")).toBeTruthy();
  });

  it("distinguishes a failed request from unpublished content", async () => {
    fetchBank.mockRejectedValueOnce(new Error("offline")).mockResolvedValue({ pyqs: [] });
    render(<PaperStudio {...props}/>);
    fireEvent.click(await screen.findByText("Retry"));
    expect(await screen.findByText(/Past questions coming soon/)).toBeTruthy();
  });
});
