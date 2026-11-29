import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { readFileSync } from "node:fs";
import path from "node:path";
import { GuestSignInNote } from "@/features/auth/components/guest-signin-note";
import { ACCESS_NOTICE } from "@/features/auth/components/access-notice";
import { PLATFORM_DISPLAY_NAME } from "@/lib/core/platform-brand";

describe("GuestSignInNote", () => {
  it("shows neutral create-account and sign-in actions", () => {
    render(<GuestSignInNote variant="page" />);
    expect(screen.getByTestId("guest-signin-note")).toBeInTheDocument();
    expect(screen.getByText(PLATFORM_DISPLAY_NAME)).toBeInTheDocument();
    expect(screen.queryByText(/Ravikisan/i)).toBeNull();
    expect(screen.getByTestId("guest-note-create")).toHaveAttribute("href", "/signup");
    expect(screen.getByTestId("guest-note-signin")).toHaveAttribute("href", "/login");
    expect(screen.getByText(ACCESS_NOTICE)).toBeInTheDocument();
    expect(screen.queryByText(/review|pending|approval/i)).toBeNull();
  });

  it("renders compactly inside the account gate", () => {
    render(<GuestSignInNote variant="embedded" />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Your NEB desk is here.");
    expect(screen.getAllByRole("link").map((link) => link.getAttribute("href"))).toEqual(
      expect.arrayContaining(["/", "/signup", "/login"]),
    );
  });

  it("wires the dedicated public route", () => {
    const source = readFileSync(path.resolve("app/welcome/join/page.tsx"), "utf8");
    expect(source).toContain("GuestSignInNote");
  });
});
