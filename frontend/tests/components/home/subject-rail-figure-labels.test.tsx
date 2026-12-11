import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import type { ReactNode } from "react";

import { SubjectRails } from "@/components/home/subject-rails";
import { HOME_SUBJECT_RAILS, type HomeSubjectRail } from "@/lib/home-subject-slides";

vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    ...rest
  }: {
    href: string;
    children: ReactNode;
    [key: string]: unknown;
  }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

/** A guard-safe drawing: one <svg> block, no defs/ids/script/style. */
const TRIANGLE_SVG =
  '<svg viewBox="0 0 120 80" role="img"><title>Right triangle</title>' +
  '<polygon points="10,70 110,70 10,10" fill="rgba(37,99,235,0.16)" stroke="#0f172a" stroke-width="2"/>' +
  '<text x="20" y="62" font-size="11" fill="#0f172a">θ</text></svg>';

const CIRCLE_SVG =
  '<svg viewBox="0 0 120 80" role="img"><title>Unit circle</title>' +
  '<circle cx="60" cy="40" r="30" fill="rgba(22,163,74,0.12)" stroke="#0f172a" stroke-width="2"/>' +
  '<text x="52" y="44" font-size="11" fill="#0f172a">r</text></svg>';

/**
 * Well-labelled diagrams on the home rails. Every drawing must announce itself
 * as `Figure n · <row label>` and the card must count its diagrams, so a reader
 * (and a screen reader) always knows which row a picture explains.
 */
describe("subject rail figure labels", () => {
  const physics = HOME_SUBJECT_RAILS.find((rail) => rail.slug === "physics");
  if (!physics) throw new Error("physics rail missing from slide data");

  const rail: HomeSubjectRail = {
    ...physics,
    slides: [
      {
        tag: "Trigonometry",
        title: "Compound angles — the picture behind the identity",
        rows: [
          {
            label: "Concept",
            text: "A right triangle fixes every trigonometric ratio.",
            figure: { svg: TRIANGLE_SVG, caption: "Right triangle with angle θ." },
          },
          { label: "Formula", kind: "formula", text: "sin²θ + cos²θ = 1" },
          {
            label: "Special cases",
            text: "At θ = 0 the radius lies on the x-axis.",
            figure: { svg: CIRCLE_SVG, caption: "Unit circle at θ = 0." },
          },
        ],
        href: "/class-11-notes/mathematics",
        icon: physics.icon,
      },
    ],
  };

  it("labels each drawing with its figure number and row", () => {
    const { container } = render(<SubjectRails rails={[rail]} stats={{}} />);

    // One .rail-figure per drawing, per loop copy.
    const figures = Array.from(container.querySelectorAll(".rail-figure"));
    expect(figures.length).toBe(4);

    const kicker = (index: number) =>
      figures[index].querySelector("p")?.textContent?.replace(/\s+/g, " ").trim() ?? "";

    // Numbering follows the rows that actually carry a drawing.
    expect(kicker(0)).toContain("Figure 1");
    expect(kicker(0)).toContain("Concept");
    expect(kicker(1)).toContain("Figure 2");
    expect(kicker(1)).toContain("Special cases");

    // The caption travels with the drawing.
    expect(figures[0].querySelector("figcaption")?.textContent).toContain(
      "Right triangle with angle",
    );
  });

  it("counts the card's diagrams in the card header", () => {
    render(<SubjectRails rails={[rail]} stats={{}} />);
    expect(screen.getAllByText("2 diagrams").length).toBe(2);
  });

  it("draws the guarded svg itself, not a placeholder", () => {
    const { container } = render(<SubjectRails rails={[rail]} stats={{}} />);
    const drawn = container.querySelectorAll(".rail-figure__canvas svg");
    // Two drawings per card, and the rail holds its set twice for the loop.
    expect(drawn.length).toBe(4);
  });
});
