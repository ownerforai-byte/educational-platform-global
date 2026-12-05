import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";

vi.mock("next/navigation", () => ({
  usePathname: () => "/exams/cee/biology",
}));
vi.mock("next/link", () => ({
  default: ({ href, children, ...rest }: { href: string; children: React.ReactNode; [key: string]: unknown }) => (
    <a href={href} {...rest}>{children}</a>
  ),
}));
// The stream renderer is server-fed; keep this test on the tab shell.
vi.mock("@/components/content/direct-stream-pdf-blocks", () => ({
  DirectStreamPdfBlocks: () => <div data-testid="stream-blocks" />,
}));

import { ExamStudyHub } from "@/features/exams/components/exam-study-hub";
import { getExamTrack } from "@/lib/core/exam-syllabus";

afterEach(cleanup);

const track = getExamTrack("cee");

describe("ExamStudyHub tabs", () => {
  it("opens on Syllabus and switches through every tab", () => {
    render(<ExamStudyHub track={track} subjectSlug="biology" streamPdfs={[]} />);

    expect(screen.getByRole("heading", { name: "Biology" })).toBeDefined();
    expect(screen.getByRole("tab", { name: /Syllabus/ }).getAttribute("aria-selected")).toBe("true");
    expect(screen.getByText("Cell Biology")).toBeDefined();

    fireEvent.click(screen.getByRole("tab", { name: /Chapters/ }));
    expect(screen.getByRole("tabpanel", { name: /Chapters/ })).toBeDefined();
    expect(screen.getAllByText("Open chapter").length).toBeGreaterThan(0);
    const firstChapter = screen.getAllByRole("link", { name: /Open chapter/ })[0];
    expect(firstChapter.getAttribute("href")).toMatch(/^\/class-(11|12)-notes\/biology\/chapters\//);

    fireEvent.click(screen.getByRole("tab", { name: /Theory/ }));
    expect(screen.getByText(/Mitochondria carry their own DNA/)).toBeDefined();

    fireEvent.click(screen.getByRole("tab", { name: /Mind Maps/ }));
    expect(screen.getByText("Membrane transport")).toBeDefined();

    fireEvent.click(screen.getByRole("tab", { name: /Resources/ }));
    expect(screen.getByText(/No streamed PDFs for this subject yet/)).toBeDefined();
  });

  it("renders stream blocks when PDFs are supplied", () => {
    render(<ExamStudyHub track={track} subjectSlug="biology" streamPdfs={[{ id: "p1", title: "Doc", src: "/pdfs/doc.pdf", sourceLabel: "Platform", scope: "chapter", source: "platform" } as never]} />);
    fireEvent.click(screen.getByRole("tab", { name: /Resources/ }));
    expect(screen.getByTestId("stream-blocks")).toBeDefined();
  });
});
