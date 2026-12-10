import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { DirectStreamPdfBlocks } from "@/components/content/direct-stream-pdf-blocks";
import type { ChapterStreamPdf } from "@/lib/chapter-resources";
import { UPCOMING_STREAM_SLOTS } from "@/lib/streams/upcoming-stream-slots";

afterEach(cleanup);

const makePdfs = (count: number): ChapterStreamPdf[] =>
  Array.from({ length: count }, (_, index) => ({
    id: `doc-${index}`,
    title: `Chapter document ${index + 1}`,
    src: `/pdfs/doc-${index}.pdf`,
    sourceLabel: "Platform document",
    scope: "chapter" as const,
    source: "platform" as const,
  }));

describe("DirectStreamPdfBlocks", () => {
  /**
   * IMPORTANT — owner request 2026-11-08: block count follows the real doc/PDF
   * count for the chapter. There is deliberately NO fixed two-block cap. All
   * three sources stay live; only the small source badge is hidden. Synthetic
   * entries prove the renderer scales with the document count.
   */
  it.each([1, 2, 3, 5, 8])("renders one large stream block per document (%i docs) plus 10 Coming slots", (count) => {
    const { container } = render(
      <DirectStreamPdfBlocks pdfs={makePdfs(count)} unitTitle="Kinematics" />,
    );

    const frames = screen.getAllByTitle(/Chapter document/).filter((el) => el.tagName === "IFRAME");
    expect(frames).toHaveLength(count);
    for (const frame of frames) {
      expect(frame.getAttribute("src")).toBeTruthy();
      expect(frame.getAttribute("loading")).toBe("lazy");
      // Large, full-width rectangular blocks — not the small h-72 card previews.
      expect(frame.className).toContain("w-full");
      expect(frame.className).toMatch(/min-h-\[480px\]/);
    }

    const comingSlots = container.querySelectorAll('[data-stream-slot="coming"]');
    expect(comingSlots).toHaveLength(10);

    expect(screen.getByText("Direct stream")).toBeInTheDocument();
    expect(screen.getByText(/no download/i)).toBeInTheDocument();
    expect(screen.getByText(new RegExp(`${count} streams?`))).toBeInTheDocument();
    expect(screen.getByText(/10 coming/i)).toBeInTheDocument();
    // Only the small source badge is hidden (SHOW_SOURCE_BADGE = false).
    expect(screen.queryByText("Platform document")).toBeNull();
    expect(screen.queryByRole("button", { name: /download/i })).toBeNull();
    expect(screen.queryByRole("link", { name: /download/i })).toBeNull();
  });

  it("renders 10 Coming placeholder stream slots even when a chapter has 0 live streams", () => {
    const { container } = render(<DirectStreamPdfBlocks pdfs={[]} />);
    expect(container.querySelectorAll("iframe")).toHaveLength(0);
    expect(container.querySelectorAll('[data-stream-slot="coming"]')).toHaveLength(10);
  });

  it("promotes a Coming slot into a live iframe stream as soon as src is filled", () => {
    const customSlots = UPCOMING_STREAM_SLOTS.map((slot, index) =>
      index === 0
        ? {
            ...slot,
            title: "Future Unit Solution PDF",
            src: "https://drive.google.com/file/d/abc123/view",
          }
        : slot,
    );

    const { container } = render(
      <DirectStreamPdfBlocks pdfs={[]} upcomingSlots={customSlots} />,
    );

    const frames = container.querySelectorAll("iframe");
    expect(frames).toHaveLength(1);
    expect(frames[0].getAttribute("src")).toBe("https://drive.google.com/file/d/abc123/preview");
    expect(frames[0].getAttribute("title")).toBe("Future Unit Solution PDF");
    expect(container.querySelectorAll('[data-stream-slot="coming"]')).toHaveLength(9);
  });

  it("labels each stream as Book, Exercise or Note from its own title", () => {
    const mixed: ChapterStreamPdf[] = [
      { ...makePdfs(1)[0], id: "ex", title: "Physics Exercise Solutions" },
      { ...makePdfs(1)[0], id: "bk", title: "Physics Grade 11 CDC Textbook" },
      { ...makePdfs(1)[0], id: "nt", title: "Ideal & Real Gases Notes" },
    ];
    const { container } = render(<DirectStreamPdfBlocks pdfs={mixed} />);

    const labels = [...container.querySelectorAll("[data-stream-kind]")].map((el) =>
      el.getAttribute("data-stream-kind"),
    );
    expect(labels).toEqual(["book", "exercise", "note"]);
  });

  it("puts every book first and marks where books end before exercises", () => {
    const mixed: ChapterStreamPdf[] = [
      { ...makePdfs(1)[0], id: "ex1", title: "Chapter Exercise Set" },
      { ...makePdfs(1)[0], id: "bk1", title: "CDC Textbook" },
      { ...makePdfs(1)[0], id: "nt1", title: "Concept Notes" },
      { ...makePdfs(1)[0], id: "bk2", title: "Teacher Guide" },
    ];
    const { container } = render(<DirectStreamPdfBlocks pdfs={mixed} />);

    const iframeTitles = [...container.querySelectorAll("iframe")].map((el) => el.getAttribute("title"));
    expect(iframeTitles.slice(0, 2)).toEqual(["CDC Textbook", "Teacher Guide"]);

    const separator = container.querySelector('[role="separator"]');
    expect(separator).not.toBeNull();
    expect(separator?.textContent).toMatch(/Books end here/);
    // The boundary sits directly after the last book block.
    const blocks = [...container.querySelectorAll("iframe")];
    const separatorIndex = [...container.querySelectorAll("iframe, [role=separator]")].indexOf(separator!);
    expect(separatorIndex).toBe(2);
    expect(blocks).toHaveLength(4);
  });
});
