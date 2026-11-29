import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import {
  UniversalWelcome,
  MemberWelcome,
  PlusWelcome,
  ProWelcome,
  OwnerWelcome,
} from "@/components/home/tier-welcome-interfaces";
import { TierWelcomeGate } from "@/components/home/tier-home-gate";
import { TierHomeRouter } from "@/components/home/tier-home-router";
import { OWNER_EMAILS } from "@/lib/owner";

const session = vi.hoisted(() => ({ user: null as unknown, isLoading: false }));
const replace = vi.hoisted(() => vi.fn());

vi.mock("@/features/auth/hooks/use-session", () => ({ useSession: () => session }));
vi.mock("@/lib/api/platform-guide", () => ({ postPlatformGuideMessage: vi.fn() }));
vi.mock("next/navigation", async () => {
  const actual = await vi.importActual<typeof import("next/navigation")>("next/navigation");
  return { ...actual, useRouter: () => ({ replace }) };
});

beforeEach(() => {
  session.user = null;
  session.isLoading = false;
  replace.mockReset();
});

describe("TierWelcomeGate — one welcome page per viewer", () => {
  it("renders the public landing for a signed-out guest", () => {
    render(
      <TierWelcomeGate tier="guest">
        <UniversalWelcome />
      </TierWelcomeGate>,
    );
    expect(screen.getByRole("heading", { name: /One calm place to learn/i })).toBeInTheDocument();
    const signupLinks = screen.getAllByRole("link", { name: /^create account$/i }) as HTMLAnchorElement[];
    const signinLinks = screen.getAllByRole("link", { name: /^sign in$/i }) as HTMLAnchorElement[];
    expect(signupLinks[0].getAttribute("href")).toBe("/signup");
    expect(signinLinks[0].getAttribute("href")).toBe("/login");
    expect(screen.getByRole("banner")).toBeInTheDocument();
    expect(screen.getByRole("main")).toBeInTheDocument();
    expect(screen.getByRole("contentinfo")).toBeInTheDocument();
    expect(screen.queryByRole("searchbox")).toBeNull();
    expect(screen.queryByRole("navigation", { name: /quick navigation/i })).toBeNull();
    expect(replace).not.toHaveBeenCalled();
  });

  it("never shows the public landing to a signed-in viewer", () => {
    session.user = { email: "student@example.com" };
    render(
      <TierWelcomeGate tier="guest">
        <UniversalWelcome />
      </TierWelcomeGate>,
    );
    expect(screen.queryByRole("heading", { name: /One calm place to learn/i })).toBeNull();
    expect(replace).toHaveBeenCalledWith("/welcome/member");
  });

  it("moves a guest off a member welcome to the public guest page", () => {
    render(
      <TierWelcomeGate tier="member">
        <MemberWelcome />
      </TierWelcomeGate>,
    );
    expect(replace).toHaveBeenCalledWith("/welcome/guest");
  });

  it("shows each signed-in rung its own welcome", () => {
    session.user = { email: "student@example.com", plan: "plus" };
    const { unmount: unmountPlus } = render(
      <TierWelcomeGate tier="plus"><PlusWelcome /></TierWelcomeGate>,
    );
    expect(screen.getByRole("heading", { name: /exam-ready/i })).toBeInTheDocument();
    unmountPlus();

    session.user = { email: "student@example.com", plan: "pro" };
    const { unmount: unmountPro } = render(
      <TierWelcomeGate tier="pro"><ProWelcome /></TierWelcomeGate>,
    );
    expect(screen.getByRole("heading", { name: /no caps/i })).toBeInTheDocument();
    unmountPro();

    session.user = { email: [...OWNER_EMAILS][0] };
    render(
      <TierWelcomeGate tier="owner"><OwnerWelcome /></TierWelcomeGate>,
    );
    expect(screen.getByRole("heading", { name: /plus the controls/i })).toBeInTheDocument();
    expect(replace).not.toHaveBeenCalled();
  });
});

describe("welcome links", () => {
  it("keeps direct tier-home links on signed-in welcomes", () => {
    session.user = { email: "student@example.com" };
    const { unmount: unmountMember } = render(<MemberWelcome />);
    expect(screen.getByRole("link", { name: /go to my study desk/i })).toHaveAttribute("href", "/home/member");
    unmountMember();

    session.user = { email: "student@example.com", plan: "plus" };
    render(<PlusWelcome />);
    expect(screen.getByRole("link", { name: /go to my plus home/i })).toHaveAttribute("href", "/home/plus");
  });

  it("gives guests direct signup and login actions instead of status links", () => {
    render(<UniversalWelcome />);
    const signupLinks = screen.getAllByRole("link", { name: /^create account$/i }) as HTMLAnchorElement[];
    const signinLinks = screen.getAllByRole("link", { name: /^sign in$/i }) as HTMLAnchorElement[];
    expect(signupLinks[0].getAttribute("href")).toBe("/signup");
    expect(signinLinks[0].getAttribute("href")).toBe("/login");
    expect(screen.queryByRole("link", { name: /go to my study desk/i })).toBeNull();
    expect(screen.queryByText(/pending approval|account status/i)).toBeNull();
  });
});

describe("entry routing and retired routes", () => {
  it("renders the public landing for a root guest", () => {
    render(<TierHomeRouter />);
    expect(screen.getByRole("heading", { name: /One calm place to learn/i })).toBeInTheDocument();
    expect(replace).not.toHaveBeenCalled();
  });

  it("sends signed-in viewers directly to their tier home", () => {
    session.user = { email: "student@example.com" };
    render(<TierHomeRouter />);
    expect(replace).toHaveBeenCalledWith("/home/member");
  });

  it("redirects a guest visiting /home to the public root", async () => {
    render(<TierHomeRouter redirectGuest />);
    await waitFor(() => expect(replace).toHaveBeenCalledWith("/"));
    expect(screen.queryByTestId("public-home")).toBeNull();
  });

  it("uses the canonical router on both entry pages", () => {
    expect(readFileSync(path.resolve("app/page.tsx"), "utf8")).toContain("<TierHomeRouter />");
    expect(readFileSync(path.resolve("app/(app)/home/page.tsx"), "utf8")).toContain("<TierHomeRouter redirectGuest />");
  });

  it("keeps the five tier welcome routes available", () => {
    for (const [tier, route] of [
      ["guest", "guest"], ["member", "member"], ["plus", "plus"], ["pro", "pro"], ["owner", "owner"],
    ] as const) {
      const source = readFileSync(path.resolve(`app/welcome/${route}/page.tsx`), "utf8");
      expect(source, `${route} welcome misses its gate`).toContain(`<TierWelcomeGate tier="${tier}">`);
    }
    expect(readFileSync(path.resolve("app/welcome/guest/page.tsx"), "utf8")).toContain("UniversalWelcome");
  });

  it("removes every retired approval-status route", () => {
    for (const route of ["approved", "rejected", "pending", "denied"]) {
      expect(existsSync(path.resolve(`app/welcome/${route}/page.tsx`))).toBe(false);
    }
    expect(readFileSync(path.resolve("app/welcome/page.tsx"), "utf8")).toContain('redirect("/")');
    expect(readFileSync(path.resolve("app/welcome/no-account/page.tsx"), "utf8")).toContain('redirect("/welcome/join")');
  });

  it("routes every successful authentication entry directly to the tier home", () => {
    for (const file of [
      "app/auth/callback/page.tsx",
      "features/auth/components/login-form.tsx",
      "features/auth/components/signup-form.tsx",
      "features/auth/components/social-auth-buttons.tsx",
      "app/login/logged-in-redirect.tsx",
    ]) {
      const source = readFileSync(path.resolve(file), "utf8");
      expect(source, file).toContain("tierHomePathFor");
      expect(source, file).not.toContain("tierWelcomePathFor");
      expect(source, file).not.toContain("/welcome/pending");
    }
  });
});
