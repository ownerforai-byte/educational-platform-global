import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { Header } from "@/features/navigation/components/header";

// Mock next/navigation
vi.mock("next/navigation", () => ({
  usePathname: vi.fn(() => "/"),
}));

describe("Header Component", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders the header element", () => {
    const { container } = render(<Header />);
    const header = container.querySelector("header");
    expect(header).toBeInTheDocument();
  });

  it("displays the brand name", () => {
    render(<Header />);
    expect(screen.getByText(/Ravikisan's Platform/)).toBeInTheDocument();
  });

  it("has fixed positioning with proper z-index", () => {
    const { container } = render(<Header />);
    const header = container.querySelector("header");
    expect(header).toHaveClass("fixed", "top-0", "left-0", "right-0", "z-50");
  });

  it("has responsive layout with logo hidden on mobile", () => {
    render(<Header />);
    const brandName = screen.getByText(/Ravikisan's Platform/);
    expect(brandName).toHaveClass("hidden", "sm:inline");
  });

  it("has proper styling for professional appearance", () => {
    const { container } = render(<Header />);
    const header = container.querySelector("header");
    expect(header).toHaveClass(
      "border-b",
      "border-border/60",
      "bg-background/85",
      "backdrop-blur-xl"
    );
  });

  it("has navigation area with proper aria-label", () => {
    const { container } = render(<Header />);
    const nav = container.querySelector('[role="navigation"]');
    expect(nav).toBeInTheDocument();
    expect(nav).toHaveAttribute("aria-label", "Header navigation items");
  });

  it("links to home page", () => {
    render(<Header />);
    const homeLink = screen.getByRole("link", { name: /Ravikisan's Platform/i });
    expect(homeLink).toHaveAttribute("href", "/");
  });

  it("has height of h-16 (64px)", () => {
    const { container } = render(<Header />);
    const contentDiv = container.querySelector("header > div");
    expect(contentDiv).toHaveClass("h-16");
  });

  it("has responsive padding", () => {
    const { container } = render(<Header />);
    const contentDiv = container.querySelector("header > div");
    expect(contentDiv).toHaveClass("px-4", "sm:px-6", "lg:px-8");
  });

  it("has logo icon with proper styling", () => {
    const { container } = render(<Header />);
    const logoIcon = container.querySelector("header .text-white");
    expect(logoIcon).toBeInTheDocument();
  });
});
