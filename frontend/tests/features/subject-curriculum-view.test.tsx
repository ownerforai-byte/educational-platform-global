import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";

import { SubjectCurriculumView } from "@/features/syllabus/components/subject-curriculum-view";

/**
 * Subject Curriculum tab: every class-11 / class-12 subject exposes a
 * /curriculum view that renders the official NEB curriculum as one Docs
 * Viewer paper with one section per chapter, straight from syllabus.ts.
 */
describe("SubjectCurriculumView", () => {
  it("renders the curriculum paper with per-chapter sections for a science subject", () => {
    render(<SubjectCurriculumView classSlug="class-11-notes" subjectSlug="physics" />);

    expect(
      screen.getByText("Physics — Curriculum (Class 11)"),
    ).toBeInTheDocument();
    expect(screen.getByText("Curriculum by chapter")).toBeInTheDocument();

    // First official class-11 physics chapter, in syllabus order.
    expect(screen.getByText("Physical Quantities")).toBeInTheDocument();

    // The tab nav exposes the Curriculum tab itself.
    const tab = screen.getByRole("link", { name: "Curriculum" });
    expect(tab).toHaveAttribute("href", "/class-11-notes/physics/curriculum");
  });

  it("renders every subject of BOTH class tracks (all 12 combinations)", () => {
    for (const classSlug of ["class-11-notes", "class-12-notes"]) {
      for (const subjectSlug of [
        "physics",
        "chemistry",
        "biology",
        "mathematics",
        "english",
        "nepali",
      ]) {
        const { unmount } = render(
          <SubjectCurriculumView classSlug={classSlug} subjectSlug={subjectSlug} />,
        );
        const label = classSlug === "class-11-notes" ? "Class 11" : "Class 12";
        const name = subjectSlug.charAt(0).toUpperCase() + subjectSlug.slice(1);
        expect(screen.getByText(`${name} — Curriculum (${label})`)).toBeInTheDocument();
        expect(screen.getByText("Curriculum by chapter")).toBeInTheDocument();
        unmount();
      }
    }
  });

  it("links language-subject topics to the companion-only /pro surface", () => {
    render(<SubjectCurriculumView classSlug="class-12-notes" subjectSlug="nepali" />);

    expect(
      screen.getByText("Nepali — Curriculum (Class 12)"),
    ).toBeInTheDocument();
    const topicLinks = screen
      .getAllByRole("link")
      .filter((a) => a.getAttribute("href")?.includes("/topics/"));
    expect(topicLinks.length).toBeGreaterThan(0);
    for (const link of topicLinks) {
      expect(link.getAttribute("href")).toMatch(/\/pro$/);
    }
  });
});
