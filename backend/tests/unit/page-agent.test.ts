import { describe, expect, it, vi } from "vitest";
import {
  buildPageAgentPrompt,
  buildPageSearchQuery,
  getThreeAgentsForTemplate,
  isIoeContext,
  normalizePageTemplate,
  parsePageAgentJson,
  runPageAgent,
  selectNimModelForTemplate,
} from "../../src/ai/page-agent.service.js";

describe("page-agent 3 NVIDIA NIM agents", () => {
  it("routes primary models across the 3 distinct NVIDIA NIM models", () => {
    const mcq = selectNimModelForTemplate("mcq");
    const periodic = selectNimModelForTemplate("periodic_table");
    const study = selectNimModelForTemplate("study_notes");

    expect(mcq.provider).toBe("nvidia-2");
    expect(periodic.provider).toBe("nvidia-3");
    expect(study.provider).toBe("nvidia");
    expect(new Set([mcq.provider, periodic.provider, study.provider]).size).toBe(3);

    for (const template of ["mcq", "periodic_table", "study_notes", "formulas", "lab", "general"] as const) {
      const three = getThreeAgentsForTemplate(template);
      expect(three).toHaveLength(3);
      expect(new Set(three.map((a) => a.model.provider))).toEqual(new Set(["nvidia", "nvidia-2", "nvidia-3"]));
    }
  });

  it("normalizes templates cleanly from routes and explicit inputs", () => {
    expect(normalizePageTemplate("mcq", "/home")).toBe("mcq");
    expect(normalizePageTemplate(undefined, "periodic-table")).toBe("periodic_table");
    expect(normalizePageTemplate(undefined, "practice")).toBe("mcq");
    expect(normalizePageTemplate(undefined, "formulas?subject=physics")).toBe("formulas");
    expect(normalizePageTemplate(undefined, "lab/3d")).toBe("lab");
    expect(normalizePageTemplate(undefined, "study/physics:electrostatics")).toBe("study_notes");
    expect(normalizePageTemplate(undefined, "home")).toBe("general");
  });

  it("parses fenced JSON, fixes out-of-range MCQ index, and falls back gracefully on plain text", () => {
    const fenced = [
      "```json",
      JSON.stringify({
        headline: "Periodic Trends",
        theory: "- **Effective nuclear charge**: rises across a period and pulls electrons inward.",
        summary: "Ionization energy increases across a period.",
        keyFacts: [{ label: "Atomic Radius", detail: "Decreases left to right" }],
        questions: [
          {
            question: "Which element has the highest electronegativity?",
            type: "mcq",
            options: ["Fluorine", "Oxygen", "Nitrogen", "Chlorine"],
            correctIndex: 99,
            answer: "Fluorine",
            explanation: "Smallest halogen with high effective nuclear charge.",
          },
        ],
      }),
      "```",
    ].join("\n");

    const ok = parsePageAgentJson(fenced, "Fallback", "periodic_table");
    expect(ok.headline).toBe("Periodic Trends");
    expect(ok.theory).toContain("Effective nuclear charge");
    expect(ok.keyFacts).toHaveLength(1);
    expect(ok.questions[0]?.correctIndex).toBe(0);
    expect(ok.questions[0]?.options).toHaveLength(4);

    const broken = parsePageAgentJson("Plain text answer about Bernoulli.", "Bernoulli", "study_notes");
    expect(broken.headline).toBe("Bernoulli");
    expect(broken.theory).toBe("");
    expect(broken.summary).toContain("Bernoulli");
    expect(broken.questions).toEqual([]);
  });

  it("runs all 3 NVIDIA NIM agents in parallel for a single page and handles lane failover", async () => {
    const searchMock = vi.fn().mockResolvedValue([
      {
        title: "Oxygen - Periodic Table Data",
        link: "https://iupac.org/oxygen",
        snippet: "Oxygen (Z=8) has high electronegativity and forms oxides.",
        displayLink: "iupac.org",
      },
    ]);

    const tryChatProvider = vi.fn(async (provider: string, messages: Array<{ role: string; content: string }>) => {
      const sys = messages[0]?.content ?? "";
      // Simulate nvidia-3 failing on its own first try when asked by applied_data,
      // forcing failover to another NIM model for that lane!
      if (provider === "nvidia-3" && sys.includes("Element Data, Isotopes & Uses")) {
        return null;
      }
      return JSON.stringify({
        headline: `Oxygen (${provider})`,
        theory: `Theory from ${provider}: root law first.`,
        summary: `Response from ${provider}.`,
        keyFacts: [{ label: `Fact-${provider}`, detail: `Grounded detail from ${provider}` }],
        questions: [
          {
            question: `Question from ${provider} on Oxygen?`,
            type: provider === "nvidia-2" ? "mcq" : "objective",
            ...(provider === "nvidia-2"
              ? { options: ["O2", "N2", "F2", "Cl2"], correctIndex: 0 }
              : {}),
            answer: "Oxygen (Z=8)",
            explanation: `Explained by ${provider}.`,
          },
        ],
      });
    });

    const chatFallback = vi.fn();

    const response = await runPageAgent(
      {
        route: "periodic-table",
        template: "periodic_table",
        pageTitle: "Oxygen (O) — Periodic Table",
        subject: "Chemistry",
        topic: "Oxygen (O, Z=8)",
        frameSummary: "Element Oxygen (O, Z=8, reactive nonmetal)",
        batch: 2,
        excludePrompts: ["What is electronegativity?"],
      },
      {
        aiService: { tryChatProvider, chat: chatFallback },
        searchService: { enabled: true, search: searchMock },
      },
    );

    expect(searchMock).toHaveBeenCalledTimes(3);
    expect(chatFallback).not.toHaveBeenCalled();

    // All 3 agents populated and distinct agentIds preserved
    expect(response.agents).toHaveLength(3);
    expect(response.agents.map((a) => a.agentId)).toEqual(["concepts", "mcq_exam", "applied_data"]);
    expect(response.agents[0]?.assignedModel.provider).toBe("nvidia");
    expect(response.agents[1]?.assignedModel.provider).toBe("nvidia-2");
    // 3rd lane failed over cleanly to nvidia
    expect(response.agents[2]?.assignedModel.provider).toBe("nvidia");

    expect(response.webSearchUsed).toBe(true);
    // Merged theory-first view comes from the concepts lane (nvidia).
    expect(response.theory).toBe("Theory from nvidia: root law first.");
    expect(response.agents[0]?.theory).toContain("Theory from nvidia");
    expect(response.sources).toHaveLength(1);
    expect(response.questions.length).toBeGreaterThanOrEqual(2);
    expect(response.batch).toBe(2);

    const sampleUserPrompt = tryChatProvider.mock.calls[0]?.[1]?.[1]?.content ?? "";
    expect(sampleUserPrompt).toContain("Batch Number: 2");
    expect(sampleUserPrompt).toContain("What is electronegativity?");
    expect(sampleUserPrompt).toContain("Oxygen (O, Z=8)");
  });

  it("includes query context and lens instructions when building search queries & prompts", () => {
    const q = buildPageSearchQuery(
      { route: "practice", pageTitle: "Wave Optics MCQ", subject: "Physics", topic: "Interference" },
      "mcq",
    );
    expect(q).toContain("Physics");
    expect(q).toContain("Interference");
    expect(q).toContain("MCQ");

    const prompt = buildPageAgentPrompt(
      {
        route: "practice",
        pageTitle: "Wave Optics MCQ",
        batch: 3,
        excludePrompts: ["Old Question 1"],
      },
      "mcq",
      "",
    );
    expect(prompt.system).toContain("4-option MCQs");
    // Theory first, then classification tree — in that order in the schema.
    expect(prompt.system).toContain("THEORY FIRST");
    expect(prompt.system).toContain('"theory"');
    expect(prompt.system.indexOf('"theory"')).toBeLessThan(prompt.system.indexOf('"summary"'));
    expect(prompt.system).toContain("classification tree");
    // Education-only scope: NEB + CEE; IOE only on IOE portal/related pages.
    expect(prompt.system).toContain("EDUCATION ONLY (NEB + CEE)");
    expect(prompt.system).toContain("IOE content is OUT of scope here");
    expect(prompt.system).not.toContain("IOE portal/related page): show only");
    expect(prompt.user).toContain("Batch Number: 3");
    expect(prompt.user).toContain("Old Question 1");
  });

  it("forwards multi-turn chat history and follow-up question to all 3 NVIDIA NIM agents", async () => {
    const searchMock = vi.fn().mockResolvedValue([]);
    const tryChatProvider = vi.fn().mockResolvedValue(
      JSON.stringify({
        headline: "Follow-up on Ionization Energy",
        summary: "Nitrogen has higher first IE than Oxygen due to half-filled 2p3 stability.",
        keyFacts: [{ label: "Half-filled 2p3", detail: "Extra exchange energy stabilizes N." }],
        questions: [],
      }),
    );

    const response = await runPageAgent(
      {
        route: "periodic-table",
        template: "periodic_table",
        pageTitle: "Oxygen (O) — Periodic Table",
        userQuery: "Why is ionization energy of Oxygen lower than Nitrogen?",
        history: [
          { role: "assistant", content: "Covered Periodic trends of Oxygen." },
          { role: "user", content: "Tell me about its electronic configuration." },
        ],
      },
      {
        aiService: { tryChatProvider, chat: vi.fn() },
        searchService: { enabled: true, search: searchMock },
      },
    );

    expect(response.agents).toHaveLength(3);
    const firstCallMessages = tryChatProvider.mock.calls[0]?.[1] ?? [];
    // system + 2 history turns + current user turn = 4 messages
    expect(firstCallMessages).toHaveLength(4);
    expect(firstCallMessages[0]?.content).toContain("follow-up / chat question");
    expect(firstCallMessages[1]?.role).toBe("assistant");
    expect(firstCallMessages[2]?.role).toBe("user");
    expect(firstCallMessages[3]?.content).toContain("Why is ionization energy of Oxygen lower than Nitrogen?");
  });

  it("restricts scope to NEB+CEE education, allowing IOE only on IOE portal/related pages", () => {
    expect(isIoeContext({ route: "/ioe", pageTitle: "IOE Portal" })).toBe(true);
    expect(isIoeContext({ route: "/study", pageTitle: "Physics", topic: "IOE entrance mock" })).toBe(true);
    expect(isIoeContext({ route: "/periodic-table", pageTitle: "Oxygen" })).toBe(false);

    const ioePrompt = buildPageAgentPrompt(
      { route: "/ioe", pageTitle: "IOE Portal — Mock Test", template: "mcq" },
      "mcq",
      "",
    );
    expect(ioePrompt.system).toContain("NEB + CEE + IOE on this IOE portal/related page");

    // Default lanes never search IOE; IOE lanes do.
    for (const lane of getThreeAgentsForTemplate("mcq")) {
      expect(lane.searchSuffix).not.toContain("IOE");
      expect(lane.searchSuffix).not.toContain("NEET");
    }
    expect(
      getThreeAgentsForTemplate("mcq", true).some((l) => l.searchSuffix.includes("IOE")),
    ).toBe(true);
  });
});
