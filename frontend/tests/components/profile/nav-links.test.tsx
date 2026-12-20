import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";

// ─── Mocks ──────────────────────────────────────────────────────────────────

vi.mock("@/lib/hooks/use-section-tiers", () => ({ useSectionTierOverrides: () => ({}) }));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }),
  usePathname: () => "/home",
}));

vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    ...rest
  }: {
    href: string;
    children: React.ReactNode;
    [key: string]: unknown;
  }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

const sessionState: { user: unknown } = { user: null };

// Stable refs so a test can assert WHICH logout path the sidebar uses.
const logoutUser = vi.fn();
const logoutAction = vi.fn();

vi.mock("@/features/auth/hooks/use-session", () => ({
  useSession: () => ({
    user: sessionState.user,
    isLoading: false,
    refresh: vi.fn(),
    logoutUser,
  }),
}));

vi.mock("@/features/auth/actions", () => ({
  logoutAction,
}));

import { SidebarNavigation } from "@/components/layout/sidebar-navigation";
import { MobileNav } from "@/components/layout/mobile-nav";
import { InfoOverviewBoard } from "@/features/profile/info-boards";
import { UserNav } from "@/components/layout/user-nav";

const ownerUser = {
  id: "u1",
  email: "ravikisan1814@gmail.com",
  fullName: "Harindra Sah",
  role: "owner" as const,
  credits: 42,
  creditsLimit: 100,
  premiumStatus: true,
};

const studentUser = {
  id: "u2",
  email: "student@example.com",
  fullName: "Sita Student",
  role: "member" as const,
  credits: 5,
  creditsLimit: 50,
};

beforeEach(() => {
  vi.clearAllMocks();
  sessionState.user = ownerUser;
});

// ─── Sidebar ────────────────────────────────────────────────────────────────

describe("SidebarNavigation", () => {
  it("keeps the private record separate from the workspace and groups the personal desk", () => {
    sessionState.user = studentUser;
    render(<SidebarNavigation />);
    expect(screen.queryByRole("link", { name: /my profile/i })).toBeNull();
    expect(screen.getByText("My Space")).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /my progress/i })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Expand Plan & progress" }));
    expect(screen.getByRole("link", { name: /my progress/i })).toHaveAttribute("href", "/progress");
  });

  it("never links stale /admin routes in the sidebar", () => {
    render(<SidebarNavigation />);

    // No stale admin link anywhere in the sidebar (the Owner console lives in
    // the footer / profile, not the slimmed sidebar).
    const hrefs = screen
      .getAllByRole("link")
      .map((a) => a.getAttribute("href"));
    expect(hrefs).not.toContain("/admin");
  });

  it("hides the owner section from non-owner users", () => {
    sessionState.user = studentUser;
    render(<SidebarNavigation />);

    expect(screen.queryByRole("link", { name: /owner console/i })).toBeNull();
  });

  it("logs out through the instant logoutUser path, never logoutAction", async () => {
    // INSTANT LOGOUT: the sidebar must clear the local session first (the UI
    // becomes a customer in the same click) instead of awaiting the backend
    // logoutAction round-trip before anything happens on screen.
    render(<SidebarNavigation />);

    fireEvent.click(screen.getByRole("button", { name: /log out/i }));

    await waitFor(() => expect(logoutUser).toHaveBeenCalledTimes(1));
    expect(logoutAction).not.toHaveBeenCalled();
  });
});

// ─── Mobile nav ─────────────────────────────────────────────────────────────

describe("MobileNav", () => {
  it("shows My Space just once in the drawer", () => {
    render(<MobileNav />);

    // Slide-in panel is closed initially — open it.
    fireEvent.click(screen.getByRole("button", { name: /open navigation/i }));

    const profileLinks = screen.getAllByRole("link", { name: /my space/i });
    expect(profileLinks).toHaveLength(1);
    for (const link of profileLinks) {
      expect(link).toHaveAttribute("href", "/profile");
    }
    // Secondary destinations are folded until requested.
    expect(screen.queryByRole("link", { name: /my progress/i })).toBeNull();
  });
});

// ─── Header user menu ───────────────────────────────────────────────────────

describe("UserNav", () => {
  it("dropdown exposes My Space → /profile", async () => {
    render(<UserNav />);

    // Open the dropdown.
    const trigger = screen.getByRole("button", { name: /user profile menu/i });
    fireEvent.click(trigger);

    const profileLink = screen.getByRole("link", { name: /my space/i });
    expect(profileLink).toHaveAttribute("href", "/profile");
    expect(screen.getByRole("link", { name: /spark wallet/i })).toHaveAttribute(
      "href",
      "/credits"
    );
  });
});

describe("My Space", () => {
  it("starts with saved work and shows the required plan for restricted tools", () => {
    sessionState.user = { ...studentUser, role: "plus", credits: 0 };
    render(<InfoOverviewBoard />);
    expect(screen.getAllByRole("heading").map(el => el.textContent)).toEqual([
      "Personal library", "Study progress", "People", "Profile and account",
    ]);
    expect(screen.getByRole("link", { name: /Bookmarks/ })).toHaveAttribute("href", "/bookmarks");
    expect(screen.getByRole("link", { name: /My notes/ })).toHaveAttribute("href", "/my-notes");
    expect(screen.getByText("Study journal").closest("li")).toHaveTextContent("Requires Pro");
    expect(screen.queryByRole("link", { name: /Study journal/ })).toBeNull();
    expect(screen.queryByText("Offline study")).toBeNull();
  });

  it("keeps offline packs reachable for eligible owners", () => {
    render(<InfoOverviewBoard />);
    expect(screen.getByRole("link", { name: /Offline study/ })).toHaveAttribute("href", "/downloads");
  });
});
