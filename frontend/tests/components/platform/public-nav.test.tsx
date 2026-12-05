import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";

vi.mock("next/navigation", () => ({
  usePathname: () => "/how-it-works",
}));
vi.mock("next/link", () => ({
  default: ({ href, children, ...rest }: { href: string; children: React.ReactNode; [key: string]: unknown }) => (
    <a href={href} {...rest}>{children}</a>
  ),
}));

import { PublicNav } from "@/components/platform/public-nav";

afterEach(cleanup);

describe("PublicNav drawer", () => {
  it("opens the information menu and lists every platform link", () => {
    render(<PublicNav current="/how-it-works" />);
    const trigger = screen.getByRole("button", { name: "Open information menu" });
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryByRole("dialog")).toBeNull();

    fireEvent.click(trigger);

    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    const dialog = screen.getByRole("dialog", { name: "Platform information" });
    const nav = dialog.querySelector("nav");
    for (const label of ["About", "What it has", "Blog", "How It Works", "Contact", "Help", "Site Map"]) {
      expect(nav?.textContent).toContain(label);
    }
    expect(nav?.querySelector('[aria-current="page"]')?.textContent).toContain("How It Works");
  });

  it("closes from the close button and Escape", () => {
    render(<PublicNav current="/about" />);
    fireEvent.click(screen.getByRole("button", { name: "Open information menu" }));
    fireEvent.click(screen.getByRole("button", { name: "Close information menu" }));
    expect(screen.queryByRole("dialog")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Open information menu" }));
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("closes after a link is followed", () => {
    render(<PublicNav current="/about" />);
    fireEvent.click(screen.getByRole("button", { name: "Open information menu" }));
    const dialog = screen.getByRole("dialog");
    fireEvent.click(dialog.querySelector('a[href="/help"]') as HTMLAnchorElement);
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});
