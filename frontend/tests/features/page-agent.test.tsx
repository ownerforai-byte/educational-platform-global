import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";

/**
 * Web Page Agent: the Android agent interface on the website.
 * The endpoint contract is backend-tested (`backend/tests/unit/page-agent.test.ts`);
 * here we pin the resolver templates and the overlay behaviour: closed pill,
 * open fetches the active page briefing, MCQ selection reveals the answer,
 * and guests get the login gate without any fetch.
 */

let pathname = "/periodic-table";

vi.mock("next/navigation", () => ({
  usePathname: () => pathname,
}));

// Agent mode is Pro-and-Owner only, so the default viewer is a Pro account.
const sessionState: { user: { id: string; plan?: string | null } | null } = {
  user: { id: "u1", plan: "pro" },
};

vi.mock("@/features/auth/hooks/use-session", () => ({
  useSession: () => ({ user: sessionState.user, isLoading: false }),
}));

vi.mock("@/components/content/interactive-markdown", () => ({
  InteractiveMarkdown: ({ content }: { content: string }) => (
    <div data-testid="md">{content}</div>
  ),
}));

const fetchPageAgentMock = vi.fn();

vi.mock("../../features/page-agent/api", () => ({
  fetchPageAgent: (...args: unknown[]) => fetchPageAgentMock(...args),
  errorStatus: (error: unknown) =>
    error && typeof error === "object" && "status" in error
      ? (error as { status?: number }).status
      : undefined,
}));

vi.mock("@/lib/api/ai", () => ({
  saveChatHistory: vi.fn().mockResolvedValue(undefined),
  streamChat: vi.fn(async function* () {
    yield [
      "# Periodic Trends",
      "## Theory",
      "- **Effective nuclear charge**: rises across a period and pulls electrons inward.",
      "## Periodic Trends & Element Data",
      "### Atomic radius",
      "- Decreases left to right",
    ].join("\n");
  }),
}));

import { PageAgentOverlay } from "@/features/page-agent/components/page-agent-overlay";
import { resolvePageAgentContext } from "@/features/page-agent/context";

const BRIEFING = {
  template: "periodic_table",
  headline: "Periodic Trends",
  theory: "- **Effective nuclear charge**: rises across a period and pulls electrons inward.",
  summary: "Atomic radius decreases across a period.",
  keyFacts: [{ label: "Atomic radius", detail: "Decreases left to right" }],
  questions: [
    {
      question: "What happens to atomic radius across a period?",
      type: "mcq",
      options: ["It increases", "It decreases"],
      correctIndex: 1,
      answer: "It decreases",
      explanation: "Nuclear charge rises while shells stay the same.",
    },
  ],
  sources: [
    { title: "IUPAC periodic table", url: "https://iupac.org/table", displayLink: "iupac.org" },
  ],
  agents: [],
  webSearchUsed: true,
  batch: 1,
};

beforeEach(() => {
  vi.clearAllMocks();
  pathname = "/periodic-table";
  sessionState.user = { id: "u1", plan: "pro" };
  fetchPageAgentMock.mockResolvedValue(BRIEFING);
});

describe("resolvePageAgentContext (web routes)", () => {
  it("classifies templates like the Android resolver", () => {
    expect(resolvePageAgentContext({ pathname: "/periodic-table" }).template).toBe("periodic_table");
    expect(resolvePageAgentContext({ pathname: "/practice" }).template).toBe("mcq");
    expect(resolvePageAgentContext({ pathname: "/formulas" }).template).toBe("formulas");
    expect(resolvePageAgentContext({ pathname: "/lab" }).template).toBe("lab");
    expect(
      resolvePageAgentContext({ pathname: "/chapters/unit-1/topics/newtons-laws" }).template,
    ).toBe("study_notes");
    expect(resolvePageAgentContext({ pathname: "/dashboard" }).template).toBe("general");
  });

  it("infers subject and topic from the URL", () => {
    const ctx = resolvePageAgentContext({
      pathname: "/chapters/mechanics/topics/newtons-laws-of-motion",
    });
    expect(ctx.topic).toBe("Newtons Laws Of Motion");
    const chem = resolvePageAgentContext({ pathname: "/notes/class-11/chemistry/atomic-structure" });
    expect(chem.subject).toBe("Chemistry");
  });
});

describe("PageAgentOverlay (web)", () => {
  it("shows the Agent pill closed, then fetches and renders the page briefing on open", async () => {
    render(<PageAgentOverlay />);

    fireEvent.click(screen.getByRole("button", { name: /open agent/i }));

    await waitFor(() =>
      expect(fetchPageAgentMock).toHaveBeenCalledWith(
        expect.objectContaining({
          route: "/periodic-table",
          template: "periodic_table",
        }),
        expect.anything(),
      ),
    );
    expect(await screen.findByText(/Periodic Table Mode/i)).toBeTruthy();
    expect(await screen.findByText(/Live Web/i)).toBeTruthy();
    expect(screen.getAllByText(/Decreases left to right/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/iupac\.org/i)).toBeTruthy();
    // Theory first, then the classification tree: the theory section must
    // render above the facts branch heading in the tree output.
    const bodyText = document.body.textContent ?? "";
    const theoryIdx = bodyText.indexOf("Theory");
    const factsIdx = bodyText.indexOf("Atomic radius");
    expect(theoryIdx).toBeGreaterThan(-1);
    expect(theoryIdx).toBeLessThan(factsIdx);
    expect(bodyText).toContain("Effective nuclear charge");
  });

  it("reveals the answer and explanation when an MCQ option is picked", async () => {
    render(<PageAgentOverlay />);
    fireEvent.click(screen.getByRole("button", { name: /open agent/i }));
    await screen.findByText(/What happens to atomic radius/i);

    fireEvent.click(screen.getByRole("button", { name: /It decreases/ }));

    expect(await screen.findByText(/Answer: It decreases/i)).toBeTruthy();
    expect(screen.getByText(/Nuclear charge rises/i)).toBeTruthy();
  });

  it("hides Agent mode from guests without fetching", () => {
    sessionState.user = null;
    render(<PageAgentOverlay />);
    expect(screen.queryByRole("button", { name: /open agent/i })).toBeNull();
    expect(fetchPageAgentMock).not.toHaveBeenCalled();
  });

  it.each([{ plan: "member" }, { plan: "plus" }])(
    "hides Agent mode from the $plan tier (AI tools only)",
    ({ plan }) => {
      sessionState.user = { id: "u1", plan };
      render(<PageAgentOverlay />);
      expect(screen.queryByRole("button", { name: /open agent/i })).toBeNull();
      expect(fetchPageAgentMock).not.toHaveBeenCalled();
    },
  );
});
