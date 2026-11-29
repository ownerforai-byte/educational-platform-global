import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";

const session = vi.hoisted(() => ({ user: null as unknown, isLoading: true }));
const replace = vi.hoisted(() => vi.fn());

vi.mock("@/features/auth/hooks/use-session", () => ({
  useSession: () => session,
}));

vi.mock("next/navigation", async () => {
  const actual = await vi.importActual<typeof import("next/navigation")>("next/navigation");
  return { ...actual, useRouter: () => ({ replace }) };
});

import { TierHomeRouter } from "@/components/home/tier-home-router";

beforeEach(() => {
  session.user = null;
  session.isLoading = true;
  replace.mockReset();
});

describe("TierHomeRouter", () => {
  it("renders the guest home on the first paint while the session probe loads", () => {
    render(<TierHomeRouter />);

    expect(screen.getByTestId("public-home")).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: /^sign in$/i })[0]).toHaveAttribute("href", "/login");
    expect(replace).not.toHaveBeenCalled();
  });

  it("redirects a guest at /home to the canonical public home", async () => {
    session.isLoading = false;
    render(<TierHomeRouter redirectGuest />);

    expect(screen.getByRole("status", { name: "Opening your study home" })).toBeInTheDocument();
    await waitFor(() => expect(replace).toHaveBeenCalledWith("/"));
    expect(screen.queryByTestId("public-home")).toBeNull();
  });

  it("sends a signed-in viewer directly to the member home", async () => {
    session.user = { email: "student@example.com" };
    session.isLoading = false;
    render(<TierHomeRouter />);

    expect(screen.queryByTestId("public-home")).toBeNull();
    await waitFor(() => expect(replace).toHaveBeenCalledWith("/home/member"));
  });
});
