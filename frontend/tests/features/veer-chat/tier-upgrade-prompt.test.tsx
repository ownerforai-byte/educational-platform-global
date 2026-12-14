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

  it("renders the member prompt without plan or pricing content", () => {
    (useSession as any).mockReturnValue({
      user: { email: "test@example.com", tier: "member" },
      isLoading: false,
    });
    (hasLevel as any).mockReturnValue(false);
    (accessLevelFor as any).mockReturnValue("member");

    render(<TierUpgradePrompt />);

    // Owner request 2026-12-09: members never see plan/pricing surfaces.
    expect(screen.getByText("Veer Chat opens on a higher plan")).toBeInTheDocument();
    expect(screen.getByText(/not part of the Member plan/)).toBeInTheDocument();
    expect(screen.queryByText(/Explore Plans|Upgrade/i)).toBeNull();
    expect(screen.queryByRole("link", { name: /plans/i })).toBeNull();
  });

  it("routes the member CTA to Community", () => {
    (useSession as any).mockReturnValue({
      user: { email: "test@example.com", tier: "member" },
      isLoading: false,
    });
    (hasLevel as any).mockReturnValue(false);
    (accessLevelFor as any).mockReturnValue("member");

    render(<TierUpgradePrompt />);

    expect(screen.getByRole("link", { name: /Go to Community/ })).toHaveAttribute("href", "/ai/community");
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
