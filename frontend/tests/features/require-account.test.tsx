import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { readFileSync } from "node:fs";
import path from "node:path";

const session = vi.hoisted(() => ({ user: null as unknown, isLoading: false }));
const pathname = vi.hoisted(() => ({ value: "/class-11-notes" }));

vi.mock("@/features/auth/hooks/use-session", () => ({ useSession: () => session }));

vi.mock("next/navigation", async () => {
  const actual = await vi.importActual<typeof import("next/navigation")>("next/navigation");
  return { ...actual, usePathname: () => pathname.value };
});

import { RequireAccount } from "@/features/auth/components/require-account";
import { ACCESS_NOTICE } from "@/features/auth/components/access-notice";

const CONTENT = <div data-testid="route-content">the library</div>;

beforeEach(() => {
  session.user = null;
  session.isLoading = false;
  pathname.value = "/class-11-notes";
});

describe("RequireAccount", () => {
  it.each([
    "/class-11-notes",
    "/periodic-table",
    "/notice",
    "/ai/community/new",
    "/ai/community/chat",
    "/ai/community/me",
    "/ai/community/notifications",
    "/ai/community/posts/post-1/edit",
  ])(
    "locks %s for a signed-out visitor",
    (route) => {
      pathname.value = route;
      render(<RequireAccount>{CONTENT}</RequireAccount>);
      expect(screen.getByTestId("account-lock")).toBeInTheDocument();
      expect(screen.queryByTestId("route-content")).toBeNull();
    },
  );

  it("offers only neutral account access actions", () => {
    render(<RequireAccount>{CONTENT}</RequireAccount>);
    const hrefs = screen.getAllByRole("link").map((link) => link.getAttribute("href"));
    expect(hrefs).toEqual(expect.arrayContaining(["/", "/signup", "/login"]));
    expect(hrefs).not.toEqual(expect.arrayContaining([expect.stringMatching(/^\/welcome/)]));
    expect(screen.getByText(ACCESS_NOTICE)).toBeInTheDocument();
    expect(screen.queryByText(/review|pending|approval/i)).toBeNull();
  });

  it("renders protected content for a signed-in account", () => {
    session.user = { id: "u1", email: "student@example.com" };
    render(<RequireAccount>{CONTENT}</RequireAccount>);
    expect(screen.getByTestId("route-content")).toBeInTheDocument();
    expect(screen.queryByTestId("account-lock")).toBeNull();
  });

  it.each(["/home", "/plans", "/onboarding", "/ai/community", "/ai/community/posts/post-1"])(
    "keeps %s public",
    (route) => {
      pathname.value = route;
      render(<RequireAccount>{CONTENT}</RequireAccount>);
      expect(screen.getByTestId("route-content")).toBeInTheDocument();
    },
  );

  it("does not flash the lock while the session resolves", () => {
    session.isLoading = true;
    render(<RequireAccount>{CONTENT}</RequireAccount>);
    expect(screen.getByTestId("account-pending")).toBeInTheDocument();
    expect(screen.queryByTestId("route-content")).toBeNull();
    expect(screen.queryByTestId("account-lock")).toBeNull();
  });
});

describe("account gate wiring", () => {
  const read = (file: string) => readFileSync(path.resolve(file), "utf8");

  it("wraps the spark gate in the app layout", () => {
    const layout = read("app/(app)/layout.tsx");
    expect(layout).toContain(
      'import { RequireAccount } from "@/features/auth/components/require-account"',
    );
    expect(layout.indexOf("<RequireAccount>")).toBeLessThan(layout.indexOf("<SparkGate>"));
  });

  it("keeps the public list aligned with the guest surfaces", () => {
    const gate = read("features/auth/components/require-account.tsx");
    expect(gate).toContain('const PUBLIC_PATHS = ["/home", "/plans", "/onboarding", "/ai/community"] as const;');
    expect(gate).not.toContain('"/notice"');
    expect(gate).not.toContain('"/periodic-table"');
  });
});
