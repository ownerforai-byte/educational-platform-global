import { describe, it, expect, vi, beforeEach } from "vitest";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { HomePublic } from "@/components/home/home-public";
import { VisitorGuideWidget } from "@/components/home/visitor-guide-widget";
import { MASTER_BRAND_NAME } from "@/lib/core/platform-brand";
import { SOCIAL_LINKS } from "@/lib/core/social-links";
import { LEGAL_LINKS } from "@/lib/core/legal-links";
import { NAV_SECTIONS, navMinLevel } from "@/lib/core/navigation";
import RootPage from "@/app/page";
import HomePage from "@/app/(app)/home/page";

const session = vi.hoisted(() => ({ user: null as unknown, isLoading: false }));
const replace = vi.hoisted(() => vi.fn());
const postGuide = vi.hoisted(() => vi.fn());

vi.mock("@/lib/api/platform-guide", () => ({ postPlatformGuideMessage: postGuide }));
vi.mock("@/features/auth/hooks/use-session", () => ({ useSession: () => session }));
vi.mock("next/navigation", async () => {
  const actual = await vi.importActual<typeof import("next/navigation")>("next/navigation");
  return { ...actual, useRouter: () => ({ replace }) };
});

const legalHrefs = new Set(LEGAL_LINKS.map(([, href]) => href));
const hiddenNavHrefs = new Set(["/school", "/teachers"]);
const publicHrefs = NAV_SECTIONS.flatMap((section) =>
  section.items
    .filter(
      (item) =>
        !section.ownerOnly &&
        !item.ownerOnly &&
        navMinLevel(item, section) === "guest" &&
        !legalHrefs.has(item.href) &&
        !hiddenNavHrefs.has(item.href),
    )
    .map((item) => item.href),
);
const footerHrefs = publicHrefs.filter((href) => href !== "/plans");

beforeEach(() => {
  session.user = null;
  session.isLoading = false;
  replace.mockReset();
  postGuide.mockReset();
});

describe("public welcome home", () => {
  it("presents the complete public experience and direct account actions", () => {
    render(<HomePublic />);
    expect(screen.getByTestId("public-home")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: MASTER_BRAND_NAME }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: /^create account$/i })[0].getAttribute("href")).toBe("/signup");
    expect(screen.getAllByRole("link", { name: /^sign in$/i })[0].getAttribute("href")).toBe("/login");
    expect(screen.getByRole("navigation", { name: "Primary public navigation" })).toBeInTheDocument();
    expect(screen.getByRole("contentinfo")).toBeInTheDocument();
  });

  it("includes every canonical guest destination except excluded links in mobile nav and footer", () => {
    render(<HomePublic />);
    const header = within(screen.getByRole("banner"));
    fireEvent.click(header.getByRole("button", { name: "Open navigation menu" }));
    fireEvent.click(header.getByRole("button", { name: /Explore/ }));

    const mobile = within(screen.getByRole("navigation", { name: "All public navigation" }));
    const footer = within(screen.getByRole("navigation", { name: "Public site directory" }));
    const mobileLinks = mobile.getAllByRole("link") as HTMLAnchorElement[];
    const footerLinks = footer.getAllByRole("link") as HTMLAnchorElement[];
    for (const group of [mobile, footer]) {
      expect(group.getByText("Follow us")).toBeInTheDocument();
      for (const { label, href } of SOCIAL_LINKS) {
        expect(group.getByRole("link", { name: label })).toHaveAttribute("href", href);
      }
    }

    for (const href of publicHrefs) {
      expect(mobileLinks.some((link) => link.getAttribute("href") === href)).toBe(true);
    }
    for (const href of footerHrefs) {
      expect(footerLinks.some((link) => link.getAttribute("href") === href)).toBe(true);
    }
    for (const excluded of ["/school", "/teachers"]) {
      expect(mobileLinks.some((link) => link.getAttribute("href") === excluded)).toBe(false);
      expect(footerLinks.some((link) => link.getAttribute("href") === excluded)).toBe(false);
    }
    expect(footerLinks.some((link) => link.getAttribute("href") === "/plans")).toBe(false);

    const legal = within(screen.getByRole("navigation", { name: "Legal" }));
    for (const [label, href] of LEGAL_LINKS) {
      expect(legal.getByRole("link", { name: label })).toHaveAttribute("href", href);
    }
  });

  it("keeps locked study routes and retired status pages out of the public page", () => {
    render(<HomePublic />);
    const hrefs = screen.getAllByRole("link").map((link) => link.getAttribute("href"));
    for (const href of [
      "/class-11-notes",
      "/lab",
      "/chat",
      "/dashboard",
      "/welcome/approved",
      "/welcome/rejected",
      "/welcome/pending",
      "/welcome/denied",
    ]) {
      expect(hrefs).not.toContain(href);
    }
    expect(screen.queryByText(/pending approval|account status|awaiting approval/i)).toBeNull();
  });

  it("keeps the simplified public landing focused without teachers or schools links", () => {
    render(<HomePublic />);
    fireEvent.click(screen.getByRole("tab", { name: "Class 12" }));
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Class 12 subject notes");
    const question = screen.getByRole("button", { name: /How do I get started/ });
    fireEvent.click(question);
    expect(question).toHaveAttribute("aria-expanded", "true");
    const hrefs = screen.getAllByRole("link").map((link) => link.getAttribute("href"));
    expect(hrefs).not.toContain("/teachers");
    expect(hrefs).not.toContain("/school");
    expect(screen.queryByRole("img", { name: /diagram/i })).toBeNull();
  });
});

describe("public entry routing", () => {
  it("renders the public landing for a guest at the root", () => {
    render(<RootPage />);
    expect(screen.getByTestId("public-home")).toBeInTheDocument();
    expect(replace).not.toHaveBeenCalled();
  });

  it("keeps guests on the public home at /home", () => {
    render(<HomePage />);
    expect(screen.getByTestId("public-home")).toBeInTheDocument();
    expect(replace).not.toHaveBeenCalled();
  });

  it.each([
    ["member", "/home/member"],
    ["plus", "/home/plus"],
    ["pro", "/home/pro"],
  ])("sends a signed-in %s directly to their study home", (plan, href) => {
    session.user = { email: "student@example.com", plan };
    render(<RootPage />);
    expect(replace).toHaveBeenCalledWith(href);
    expect(screen.queryByTestId("public-home")).toBeNull();
  });
});

describe("visitor guide widget", () => {
  function openGuide() {
    render(<VisitorGuideWidget />);
    fireEvent.click(screen.getByRole("button", { name: "Open Verner AI guide" }));
    return within(screen.getByRole("dialog", { name: "Verner AI public guide" }));
  }

  it("greets only after the visitor asks, without volunteering the creator's name", async () => {
    postGuide.mockResolvedValue({ reply: "Notes, labs and PYQs live in the study sections." });
    const guide = openGuide();
    expect(guide.queryByText(/Ravikisan/)).toBeNull();
    expect(guide.queryByText(/I'm Verner AI/)).toBeNull();
    expect(guide.getByText("Free public guide · quick answers")).toBeInTheDocument();
    expect(guide.getByPlaceholderText("Ask me anything")).toHaveAttribute("maxLength", "500");
    expect(guide.getByRole("button", { name: "Send" })).toBeDisabled();

    fireEvent.change(guide.getByRole("textbox"), { target: { value: "What can I study here?" } });
    fireEvent.click(guide.getByRole("button", { name: "Send" }));
    expect(
      await guide.findByText(/Hi — I'm Verner AI, and this platform's guide\. Ask me anything…/),
    ).toBeInTheDocument();
    expect(guide.queryByText(/Ravikisan/)).toBeNull();
  });

  it("offers suggestion chips that send directly", async () => {
    const reply = "Notes, PYQs, virtual labs, and concept maps — much of it open before you sign in.";
    postGuide.mockResolvedValue({ reply });
    const guide = openGuide();
    fireEvent.click(guide.getByRole("button", { name: "Explain Newton's second law simply" }));
    expect(postGuide).toHaveBeenCalledWith("Explain Newton's second law simply");
    expect(await guide.findByText(reply)).toBeInTheDocument();
  });

  it("names the creator only when the visitor asks who created the platform", async () => {
    const reply = "Ravikisan created this platform. They built it in around three months while continuing their studies.";
    postGuide.mockResolvedValue({ reply });
    const guide = openGuide();
    fireEvent.change(guide.getByRole("textbox"), { target: { value: "Who created this platform?" } });
    fireEvent.click(guide.getByRole("button", { name: "Send" }));
    expect(postGuide).toHaveBeenCalledWith("Who created this platform?");
    expect(await guide.findByText(reply)).toBeInTheDocument();
    expect(guide.queryByText(/Ravikisan/)).toBeInTheDocument();
  });

  it("answers an unrelated question briefly instead of redirecting", async () => {
    const reply = "Gravity is the pull between masses; on Earth it accelerates falling objects at about 9.8 m/s².";
    postGuide.mockResolvedValue({ reply });
    const guide = openGuide();
    fireEvent.change(guide.getByRole("textbox"), { target: { value: "Explain gravity" } });
    fireEvent.click(guide.getByRole("button", { name: "Send" }));
    expect(await guide.findByText(reply)).toBeInTheDocument();
  });

  it("allows another attempt after a request fails", async () => {
    postGuide.mockRejectedValueOnce(new Error("Guide unavailable"));
    const guide = openGuide();
    fireEvent.change(guide.getByRole("textbox"), { target: { value: "Where are the notes?" } });
    fireEvent.click(guide.getByRole("button", { name: "Send" }));
    expect(await guide.findByText("Guide unavailable")).toBeInTheDocument();
    await waitFor(() => expect(guide.getByRole("textbox")).not.toBeDisabled());
    postGuide.mockResolvedValueOnce({ reply: "Use the platform's notes section." });
    fireEvent.change(guide.getByRole("textbox"), { target: { value: "Where are the notes?" } });
    fireEvent.click(guide.getByRole("button", { name: "Send" }));
    expect(await guide.findByText("Use the platform's notes section.")).toBeInTheDocument();
    expect(guide.queryByText("Guide unavailable")).toBeNull();
  });

  it("returns to suggestions and can start fresh after an exchange", async () => {
    postGuide.mockResolvedValue({ reply: "Short answer: force equals mass times acceleration." });
    const guide = openGuide();
    fireEvent.click(guide.getByRole("button", { name: "Explain Newton's second law simply" }));
    await guide.findByText("Short answer: force equals mass times acceleration.");

    fireEvent.click(guide.getByRole("button", { name: "Suggestions" }));
    expect(guide.getByRole("button", { name: "What can I study here?" })).toBeInTheDocument();
    fireEvent.click(guide.getByRole("button", { name: "Resume chat" }));
    expect(guide.getByText("Short answer: force equals mass times acceleration.")).toBeInTheDocument();

    fireEvent.click(guide.getByRole("button", { name: "Start a fresh conversation" }));
    expect(guide.queryByText("Short answer: force equals mass times acceleration.")).toBeNull();
    expect(guide.queryByText(/I'm Verner AI/)).toBeNull();
    expect(guide.getByRole("button", { name: "What can I study here?" })).toBeInTheDocument();
  });

  it("toggles with the trigger button and closes on Escape", () => {
    render(<VisitorGuideWidget />);
    const trigger = screen.getByRole("button", { name: "Open Verner AI guide" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("dialog", { name: "Verner AI public guide" })).toBeNull();

    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("dialog", { name: "Verner AI public guide" })).toBeInTheDocument();

    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("dialog", { name: "Verner AI public guide" })).toBeNull();
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });
});
