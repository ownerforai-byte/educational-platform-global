import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { TierUpgradePrompt } from "@/features/veer-chat/components/tier-upgrade-prompt";

// Mock the useSession hook
vi.mock("@/features/auth/hooks/use-session", () => ({
  useSession: vi.fn(),
}));

// Mock the access level functions
vi.mock("@/lib/core/access-level", () => ({
  accessLevelFor: vi.fn(),
  hasLevel: vi.fn(),
}));

import { useSession } from "@/features/auth/hooks/use-session";
import { accessLevelFor, hasLevel } from "@/lib/core/access-level";

describe("TierUpgradePrompt", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders nothing when loading", () => {
    (useSession as any).mockReturnValue({
      user: null,
      isLoading: true,
    });

    const { container } = render(<TierUpgradePrompt />);
    expect(container.firstChild).toBeNull();
  });

  it("renders nothing for Plus tier users", () => {
    (useSession as any).mockReturnValue({
      user: { email: "test@example.com", tier: "plus" },
      isLoading: false,
    });
    (hasLevel as any).mockReturnValue(true);

    const { container } = render(<TierUpgradePrompt />);
    expect(container.firstChild).toBeNull();
  });

  it("renders upgrade prompt for Member tier users", () => {
    (useSession as any).mockReturnValue({
      user: { email: "test@example.com", tier: "member" },
      isLoading: false,
    });
    (hasLevel as any).mockReturnValue(false);
    (accessLevelFor as any).mockReturnValue("member");

    render(<TierUpgradePrompt />);

    expect(screen.getByText("Upgrade to Access Veer Chat")).toBeInTheDocument();
    expect(screen.getByText(/Veer chat opens at/)).toBeInTheDocument();
    expect(screen.getByText("Plus")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Explore Plans/ })).toHaveAttribute("href", "/plans");
  });

  it("displays features list for Member users", () => {
    (useSession as any).mockReturnValue({
      user: { email: "test@example.com", tier: "member" },
      isLoading: false,
    });
    (hasLevel as any).mockReturnValue(false);
    (accessLevelFor as any).mockReturnValue("member");

    render(<TierUpgradePrompt />);

    expect(screen.getByText("25 Veer messages per day")).toBeInTheDocument();
    expect(screen.getByText("Access to all study materials")).toBeInTheDocument();
    expect(screen.getByText("Veer AI Studio and tools")).toBeInTheDocument();
  });

  it("renders upgrade button with correct link", () => {
    (useSession as any).mockReturnValue({
      user: { email: "test@example.com", tier: "member" },
      isLoading: false,
    });
    (hasLevel as any).mockReturnValue(false);
    (accessLevelFor as any).mockReturnValue("member");

    render(<TierUpgradePrompt />);

    const upgradeLink = screen.getByRole("link", { name: /Explore Plans/ });
    expect(upgradeLink).toHaveAttribute("href", "/plans");
  });

  it("hides component when no user is signed in", () => {
    (useSession as any).mockReturnValue({
      user: null,
      isLoading: false,
    });

    const { container } = render(<TierUpgradePrompt />);
    expect(container.firstChild).toBeNull();
  });

  it("hides component for Pro tier users", () => {
    (useSession as any).mockReturnValue({
      user: { email: "test@example.com", tier: "pro" },
      isLoading: false,
    });
    (hasLevel as any).mockReturnValue(true);

    const { container } = render(<TierUpgradePrompt />);
    expect(container.firstChild).toBeNull();
  });

  it("hides component for Owner tier users", () => {
    (useSession as any).mockReturnValue({
      user: { email: "test@example.com", tier: "owner" },
      isLoading: false,
    });
    (hasLevel as any).mockReturnValue(true);

    const { container } = render(<TierUpgradePrompt />);
    expect(container.firstChild).toBeNull();
  });
});
