import { createAIService, type AIChatMessage } from "./service.js";
import {
  formatSearchContext,
  getSearchService,
  type WebSearchResult,
} from "./search-engine.js";

export type PageTemplate =
  | "mcq"
  | "periodic_table"
  | "study_notes"
  | "formulas"
  | "lab"
  | "general";

export type PageAgentLaneId = "concepts" | "mcq_exam" | "applied_data";

export interface PageAgentChatTurn {
  role: "user" | "assistant";
  content: string;
}

export interface PageAgentRequest {
  route: string;
  template?: string;
  pageTitle: string;
  subject?: string;
  topic?: string;
  frameSummary?: string;
  userQuery?: string;
  batch?: number;
  excludePrompts?: string[];
  history?: PageAgentChatTurn[];
}

export interface PageAgentModelAssignment {
  provider: "nvidia" | "nvidia-2" | "nvidia-3";
  modelId: string;
  role: string;
}

export interface PageAgentLaneSpec {
  agentId: PageAgentLaneId;
  lensTitle: string;
  searchSuffix: string;
  lensInstruction: string;
  model: PageAgentModelAssignment;
}

export interface PageAgentFact {
  label: string;
  detail: string;
}

export interface PageAgentQuestion {
  question: string;
  type: "mcq" | "objective" | "short";
  options?: string[];
  correctIndex?: number;
  answer: string;
  explanation: string;
}

export interface PageAgentSource {
  title: string;
  url: string;
  displayLink: string;
}

export interface PageAgentLaneResult {
  agentId: PageAgentLaneId;
  lensTitle: string;
  assignedModel: {
    provider: string;
    modelId: string;
    role: string;
  };
  headline: string;
  /** Theory first: root definition/law and the ideas in the order they build. */
  theory: string;
  summary: string;
  keyFacts: PageAgentFact[];
  questions: PageAgentQuestion[];
  sources: PageAgentSource[];
  webSearchUsed: boolean;
}

export interface PageAgentResponse {
  template: PageTemplate;
  assignedModel: {
    provider: string;
    modelId: string;
    role: string;
  };
  headline: string;
  /** Theory first, before the classification tree in `summary`/`keyFacts`. */
  theory: string;
  summary: string;
  keyFacts: PageAgentFact[];
  questions: PageAgentQuestion[];
  sources: PageAgentSource[];
  agents: PageAgentLaneResult[];
  webSearchUsed: boolean;
  batch: number;
}

export interface PageAgentDeps {
  aiService?: {
    tryChatProvider(providerName: string, messages: AIChatMessage[]): Promise<string | null>;
    chat(providerName: string, messages: AIChatMessage[]): Promise<string>;
    getProviders?(): string[];
    getLastAnsweredBy?(): string;
  };
  searchService?: {
    enabled?: boolean;
    search(query: string, numResults?: number): Promise<WebSearchResult[]>;
  };
}

let _defaultAiService: ReturnType<typeof createAIService> | null = null;
function getDefaultAiService() {
  if (!_defaultAiService) _defaultAiService = createAIService();
  return _defaultAiService;
}

const VALID_TEMPLATES = new Set<PageTemplate>([
  "mcq",
  "periodic_table",
  "study_notes",
  "formulas",
  "lab",
  "general",
]);

export function normalizePageTemplate(raw?: string, route = ""): PageTemplate {
  const candidate = raw?.trim().toLowerCase() as PageTemplate | undefined;
  if (candidate && VALID_TEMPLATES.has(candidate)) {
    return candidate;
  }
  const r = route.toLowerCase();
  if (r.includes("periodic-table") || r.includes("ad-p-table")) {
    return "periodic_table";
  }
  if (
    r.includes("practice") ||
    r.includes("quiz") ||
    r.includes("pyq") ||
    r.includes("exam") ||
    r.includes("srs")
  ) {
    return "mcq";
  }
  if (r.includes("formula") || r.includes("theorem") || r.includes("derivation")) {
    return "formulas";
  }
  if (r.includes("lab") || r.includes("practical") || r.includes("graph")) {
    return "lab";
  }
  if (
    r.includes("study") ||
    r.includes("notes") ||
    r.includes("class-hub") ||
    r.includes("syllabus") ||
    r.includes("knowledge") ||
    r.includes("lesson")
  ) {
    return "study_notes";
  }
  return "general";
}

function modelInfoForProvider(
  provider: "nvidia" | "nvidia-2" | "nvidia-3",
): PageAgentModelAssignment {
  switch (provider) {
    case "nvidia-2":
      return {
        provider: "nvidia-2",
        modelId: process.env.NVIDIA_MODEL_2 || "nvidia/nemotron-3.5-lightning-30b-a3b",
        role: "MCQ & Exam Agent (Nemotron 3.5 Lightning)",
      };
    case "nvidia-3":
      return {
        provider: "nvidia-3",
        modelId: process.env.NVIDIA_MODEL_3 || "mistralai/mistral-large-4-1t-a52b",
        role: "Reference & Data Agent (Mistral Large 4)",
      };
    case "nvidia":
    default:
      return {
        provider: "nvidia",
        modelId: process.env.NVIDIA_MODEL || "nvidia/nemotron-3-ultra-550b-a55b",
        role: "Deep Concept Agent (Nemotron 3 Ultra)",
      };
  }
}

export function selectNimModelForTemplate(
  template: PageTemplate,
): PageAgentModelAssignment {
  switch (template) {
    case "mcq":
      return modelInfoForProvider("nvidia-2");
    case "periodic_table":
    case "lab":
    case "general":
      return modelInfoForProvider("nvidia-3");
    case "study_notes":
    case "formulas":
    default:
      return modelInfoForProvider("nvidia");
  }
}

/**
 * Returns the 3 distinct NVIDIA NIM agents wired to every active page/frame:
 *  1. `concepts`     -> `nvidia`   (Nemotron 3 Ultra 550B)
 *  2. `mcq_exam`     -> `nvidia-2` (Nemotron 3.5 Lightning 30B)
 *  3. `applied_data` -> `nvidia-3` (Mistral Large 4)
 */
/**
 * IOE is in scope ONLY on the IOE portal and pages related to it; everywhere
 * else the Page Agent is restricted to NEB + CEE education content.
 */
export function isIoeContext(req: PageAgentRequest): boolean {
  const haystack = [req.route, req.pageTitle, req.subject, req.topic, req.frameSummary]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  return haystack.includes("ioe");
}

export function getThreeAgentsForTemplate(
  template: PageTemplate,
  ioeAllowed = false,
): PageAgentLaneSpec[] {
  const concepts: PageAgentLaneSpec = (() => {
    switch (template) {
      case "periodic_table":
        return {
          agentId: "concepts",
          lensTitle: "Trends & Electronic Structure",
          searchSuffix: "periodic table trends ionization energy electron configuration anomalies",
          lensInstruction:
            'Focus strictly on periodic trends (atomic/ionic radius, ionization enthalpy, electron gain enthalpy, electronegativity, electronic configuration & half/full-filled exceptions) for the active periodic table context/element. Provide 3 keyFacts and 2-3 conceptual/objective questions with full answers & explanations.',
          model: modelInfoForProvider("nvidia"),
        };
      case "mcq":
        return {
          agentId: "concepts",
          lensTitle: "Core Laws & Concepts",
          searchSuffix: "NEB Class 11 12 core laws definitions theorem principles",
          lensInstruction:
            "Focus on the underlying physical/chemical/biological laws, key definitions, and high-yield theory behind the active MCQ topic. Provide 3 crisp keyFacts and 2 concept-check objective questions with answers & explanations.",
          model: modelInfoForProvider("nvidia"),
        };
      case "formulas":
        return {
          agentId: "concepts",
          lensTitle: "Laws, Units & Derivations",
          searchSuffix: "formulas SI units dimensions derivations theorems",
          lensInstruction:
            "Focus on governing equations (in LaTeX $...$), SI units, dimensions, and applicability conditions for the active formula/derivation topic. Provide 3 keyFacts and 2 conceptual/derivation Q&As with answers & explanations.",
          model: modelInfoForProvider("nvidia"),
        };
      case "lab":
        return {
          agentId: "concepts",
          lensTitle: "Theory & Experimental Principle",
          searchSuffix: "science experiment principle working formula theory",
          lensInstruction:
            "Focus on the experimental principle, governing law, and theoretical basis of the active lab/practical topic. Provide 3 keyFacts and 2 viva/theory questions with answers & explanations.",
          model: modelInfoForProvider("nvidia"),
        };
      case "study_notes":
      case "general":
      default:
        return {
          agentId: "concepts",
          lensTitle: "Core Concepts & Mechanisms",
          searchSuffix: "NEB Class 11 12 detailed concepts definitions mechanisms",
          lensInstruction:
            "Focus on foundational concepts, mechanisms, and clear definitions for the currently open study page (use LaTeX $...$ or \\ce{...} where needed). Provide 3 keyFacts and 2 conceptual Q&As with answers & explanations.",
          model: modelInfoForProvider("nvidia"),
        };
    }
  })();

  const mcqExam: PageAgentLaneSpec = (() => {
    switch (template) {
      case "periodic_table":
        return {
          agentId: "mcq_exam",
          lensTitle: "Periodic Table MCQs & Traps",
          searchSuffix: ioeAllowed
            ? "periodic table CEE NEB IOE objective MCQ questions answers"
            : "periodic table CEE NEB objective MCQ questions answers",
          lensInstruction:
            'Write 3-4 entrance/board 4-option MCQs (type: "mcq", 4 options, valid 0..3 correctIndex, answer, explanation) specifically about the currently active element, category, block, or periodic table topic, plus 2 common exam trap keyFacts.',
          model: modelInfoForProvider("nvidia-2"),
        };
      case "mcq":
        return {
          agentId: "mcq_exam",
          lensTitle: "Practice MCQs & Explanations",
          searchSuffix: ioeAllowed
            ? "NEB CEE IOE objective MCQ practice questions answers"
            : "NEB CEE objective MCQ practice questions answers",
          lensInstruction:
            'Write 3-4 fresh exam-grade 4-option MCQs (type: "mcq", 4 options, valid 0..3 correctIndex, answer, step-by-step explanation) matching the active quiz/exam topic/question, plus 2 high-yield distractor traps in keyFacts.',
          model: modelInfoForProvider("nvidia-2"),
        };
      case "formulas":
        return {
          agentId: "mcq_exam",
          lensTitle: "Numerical & Formula MCQs",
          searchSuffix: "physics chemistry mathematics formula numerical MCQ solved",
          lensInstruction:
            'Write 3 numerical/conceptual 4-option MCQs (type: "mcq", 4 options, valid 0..3 correctIndex, answer, worked explanation) testing the active formulas/theorems, plus 2 formula pitfall keyFacts.',
          model: modelInfoForProvider("nvidia-2"),
        };
      case "lab":
        return {
          agentId: "mcq_exam",
          lensTitle: "Viva & Practical MCQs",
          searchSuffix: "physics chemistry biology practical viva MCQ questions",
          lensInstruction:
            'Write 3 viva/practical 4-option MCQs (type: "mcq", 4 options, valid 0..3 correctIndex, answer, explanation) about the active experiment/apparatus, plus 2 common viva error keyFacts.',
          model: modelInfoForProvider("nvidia-2"),
        };
      case "study_notes":
      case "general":
      default:
        return {
          agentId: "mcq_exam",
          lensTitle: "Board & Entrance MCQs",
          searchSuffix: ioeAllowed
            ? "NEB CEE IOE MCQ objective questions answers explanation"
            : "NEB CEE MCQ objective questions answers explanation",
          lensInstruction:
            'Write 3-4 exam-relevant 4-option MCQs (type: "mcq", 4 options, valid 0..3 correctIndex, answer, explanation) grounded directly in the active page topic, plus 2 high-frequency exam trap keyFacts.',
          model: modelInfoForProvider("nvidia-2"),
        };
    }
  })();

  const appliedData: PageAgentLaneSpec = (() => {
    switch (template) {
      case "periodic_table":
        return {
          agentId: "applied_data",
          lensTitle: "Element Data, Isotopes & Uses",
          searchSuffix: "chemical element oxidation states isotopes biological industrial uses facts",
          lensInstruction:
            "Focus on factual chemical/physical data: common oxidation states, standard reduction behavior, key compounds, biological/industrial applications, and notable exceptions for the active periodic element/group. Provide 3 data keyFacts and 2 applied objective Q&As with answers & explanations.",
          model: modelInfoForProvider("nvidia-3"),
        };
      case "mcq":
        return {
          agentId: "applied_data",
          lensTitle: "Shortcut Facts & Elimination",
          searchSuffix: "fast solving tricks dimensional check factual data entrance",
          lensInstruction:
            "Focus on factual reference numbers, option-elimination shortcuts, and dimensional/limiting checks for the active MCQ topic. Provide 3 keyFacts and 2 shortcut/applied objective Q&As with answers & explanations.",
          model: modelInfoForProvider("nvidia-3"),
        };
      case "formulas":
        return {
          agentId: "applied_data",
          lensTitle: "Worked Numericals & Cases",
          searchSuffix: "solved numerical examples boundary cases physical constants",
          lensInstruction:
            "Focus on standard physical/mathematical constants, special limiting cases, and concrete numerical applications of the active formulas. Provide 3 keyFacts and 2 worked numerical Q&As with answers & explanations.",
          model: modelInfoForProvider("nvidia-3"),
        };
      case "lab":
        return {
          agentId: "applied_data",
          lensTitle: "Apparatus, Observations & Safety",
          searchSuffix: "laboratory apparatus precautions sources of error readings",
          lensInstruction:
            "Focus on specific apparatus roles, expected reading ranges, sources of systematic/random error, and lab precautions for the active experiment. Provide 3 keyFacts and 2 observation/precaution Q&As with answers & explanations.",
          model: modelInfoForProvider("nvidia-3"),
        };
      case "study_notes":
      case "general":
      default:
        return {
          agentId: "applied_data",
          lensTitle: "Real-World Facts & Examples",
          searchSuffix: "factual applications real world examples comparisons chemistry physics biology",
          lensInstruction:
            "Focus on verifiable real-world applications, concrete examples, comparisons, and latest factual context from web search for the active page. Provide 3 keyFacts and 2 applied objective Q&As with answers & explanations.",
          model: modelInfoForProvider("nvidia-3"),
        };
    }
  })();

  return [concepts, mcqExam, appliedData];
}

export function buildPageSearchQuery(
  req: PageAgentRequest,
  template: PageTemplate,
  extraSuffix?: string,
): string {
  const parts: string[] = [];
  if (req.userQuery?.trim()) parts.push(req.userQuery.trim());
  if (req.subject?.trim()) parts.push(req.subject.trim());
  if (req.topic?.trim()) parts.push(req.topic.trim());
  if (req.pageTitle?.trim() && !parts.some((p) => p.toLowerCase() === req.pageTitle.trim().toLowerCase())) {
    parts.push(req.pageTitle.trim());
  }

  const suffix =
    extraSuffix ||
    (() => {
      switch (template) {
        case "mcq":
          return "NEB Class 11 12 objective MCQ questions answers explanation";
        case "periodic_table":
          return "periodic table trends properties atomic facts chemistry";
        case "lab":
          return "physics chemistry biology experiment principle apparatus precautions";
        case "formulas":
          return "formulas SI units derivations numerical examples";
        case "study_notes":
          return "NEB Class 11 12 factual concepts key points questions";
        case "general":
        default:
          return "NEB Class 11 12 study facts objective questions";
      }
    })();

  parts.push(suffix);
  return parts.join(" ").replace(/\s+/g, " ").trim().slice(0, 320);
}

export function buildPageAgentPrompt(
  req: PageAgentRequest,
  template: PageTemplate,
  searchContext: string,
  laneSpec?: PageAgentLaneSpec,
): { system: string; user: string } {
  const templateDirective =
    laneSpec?.lensInstruction ??
    (() => {
      switch (template) {
        case "mcq":
          return 'Template MUST match an MCQ screen: provide 4 to 5 fresh 4-option MCQs (type: "mcq", 4 options, 0-3 correctIndex, answer, explanation) PLUS 3 concise exam trap keyFacts.';
        case "periodic_table":
          return 'Template MUST match a Periodic Table interactive reference: provide 4 to 5 periodic-table keyFacts PLUS 3 to 4 objective/MCQ questions with answers & explanations.';
        case "lab":
          return 'Template MUST match a Science Lab & Practical view: provide 4 to 5 structured keyFacts PLUS 3 to 4 viva/objective questions with answers & explanations.';
        case "formulas":
          return 'Template MUST match a Formula & Derivation sheet: provide 4 to 5 formula keyFacts ($...$) PLUS 3 to 4 numerical/objective questions with answers & explanations.';
        case "study_notes":
        case "general":
        default:
          return 'Provide 4 to 5 web-grounded factual highlights in keyFacts PLUS 3 to 4 objective/MCQ questions with answers & explanations.';
      }
    })();

  const followUpDirective = req.userQuery?.trim()
    ? "The user asked a follow-up / chat question about this page or a previous question. Answer their exact question clearly and thoroughly: THEORY FIRST in \"theory\" (root definition/law/mechanism, then each idea in the order it builds, with step-by-step reasoning or worked steps if applicable), THEN the classification tree in \"summary\"/\"keyFacts\", grounded in the conversation history, active page context, and live web search results, PLUS provide related follow-up questions with answers & explanations."
    : "";

  // Mandatory answer order, like the app's tutor: theory first, then the
  // classification tree. The clients render `theory` above the tree built
  // from `summary` + `keyFacts`, so the field order below is the reading order.
  const orderDirective = [
    "ORDER OF ANSWER (mandatory): THEORY FIRST, then CLASSIFICATION TREE — exactly like the app's tutor.",
    '1. "theory": teach the root first — what the topic IS, the law/definition/condition it rests on, then EVERY idea it needs in the order it builds on the previous one (one idea per step: definition, terminology, mechanism/structure, governing formula with units, conditions, exceptions, exam traps). Connected, information-dense notes; never a dump of disconnected facts, and never repeat in the tree what theory already taught.',
    '2. "summary" + "keyFacts": the classification tree of the same topic — "summary" carries the ## main branches with - **Key term**: note lines, and each keyFact is one branch (label) with its connected sub-notes (detail). Classify by the topic\'s natural groups; name every group\'s defining feature before its examples.',
    "Never put the classification tree before the theory, and never merge the two into one field.",
  ].join("\n");

  // Education-only scope: NEB + CEE everywhere; IOE only on IOE-related pages.
  const ioeAllowed = isIoeContext(req);
  const scopeDirective = ioeAllowed
    ? 'SCOPE — EDUCATION ONLY (NEB + CEE + IOE on this IOE portal/related page): show only education info and facts — NEB Class 11/12 curriculum, CEE entrance, and IOE entrance content for this IOE page. Never other boards/exams (NEET, CBSE, …), general trivia, or non-education content. If the page/question is outside education scope, do NOT invent facts: set "theory" to the one-line scope statement "This Page Agent covers education only: NEB, CEE and IOE (on IOE pages).", "summary" to a brief redirect to the closest in-scope study help, "keyFacts" to [] and "questions" to [].'
    : 'SCOPE — EDUCATION ONLY (NEB + CEE): show only education info and facts — NEB Class 11/12 curriculum and CEE entrance content. IOE content is OUT of scope here (IOE only on the IOE portal and IOE-related pages); never other boards/exams (NEET, CBSE, IOE, …), general trivia, or non-education content. If the page/question is outside NEB/CEE education scope, do NOT invent facts: set "theory" to the one-line scope statement "This Page Agent covers education only: NEB Class 11/12 and CEE.", "summary" to a brief redirect to the closest in-scope study help, "keyFacts" to [] and "questions" to [].';

  const system = [
    "You are an autonomous academic Page Agent inside Ravikisan's NEB Class 11/12 & entrance study app.",
    laneSpec ? `Your Assigned Agent Lens: ${laneSpec.lensTitle}` : "",
    "Always ground your response in the live web search snippets below when available, and align strictly to the exact page & frame the user has open.",
    templateDirective,
    followUpDirective,
    scopeDirective,
    orderDirective,
    "Respond ONLY with valid JSON (no markdown commentary outside the JSON object) matching this exact schema:",
    `{
  "headline": "Short title matching the page/frame and your lens",
  "theory": "THEORY FIRST: root definition/law/condition, then each needed idea in building order (mechanism, formula with units, exceptions, exam traps) as connected - **Key term**: note lines",
  "summary": "CLASSIFICATION TREE next: structured overview using ## Branch headings and - **Key term**: note lines grounded in the current page & web facts.",
  "keyFacts": [
    { "label": "Branch / Concept title", "detail": "Concise connected note with **key terms** highlighted (LaTeX $...$ allowed)" }
  ],
  "questions": [
    {
      "question": "Question stem",
      "type": "mcq" | "objective" | "short",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctIndex": 0,
      "answer": "Correct answer text",
      "explanation": "Why this answer is correct and key takeaway"
    }
  ]
}`,
    'Rules: For non-MCQ questions, "options" may be empty and "correctIndex" omitted; for "mcq" questions, ALWAYS include 4 distinct options and a valid 0..3 "correctIndex".',
  ]
    .filter(Boolean)
    .join("\n\n");

  const excludes = (req.excludePrompts ?? [])
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(-15);

  const userLines: string[] = [
    `Active Route: ${req.route}`,
    `Page Template: ${template}`,
    `Page Title: ${req.pageTitle}`,
  ];
  if (laneSpec) userLines.push(`Agent Lens: ${laneSpec.lensTitle}`);
  if (req.subject?.trim()) userLines.push(`Subject: ${req.subject.trim()}`);
  if (req.topic?.trim()) userLines.push(`Topic / Frame Focus: ${req.topic.trim()}`);
  if (req.frameSummary?.trim()) userLines.push(`Visible Frame / Last User Action: ${req.frameSummary.trim()}`);
  userLines.push(`Batch Number: ${Math.max(1, Math.floor(req.batch ?? 1))}`);
  if (req.userQuery?.trim()) {
    userLines.push(`User Specific Request on This Page: ${req.userQuery.trim()}`);
  }
  if (excludes.length > 0) {
    userLines.push(
      `Do NOT repeat these previously generated questions (generate genuinely new ones):\n- ${excludes.join("\n- ")}`,
    );
  }
  if (searchContext.trim()) {
    userLines.push("", searchContext.trim());
  }

  return { system, user: userLines.join("\n") };
}

function stripJsonFences(raw: string): string {
  const trimmed = raw.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced && fenced[1]) return fenced[1].trim();
  const firstBrace = trimmed.indexOf("{");
  const lastBrace = trimmed.lastIndexOf("}");
  if (firstBrace >= 0 && lastBrace > firstBrace) {
    return trimmed.slice(firstBrace, lastBrace + 1);
  }
  return trimmed;
}

export function parsePageAgentJson(
  raw: string,
  fallbackHeadline: string,
  template: PageTemplate,
): {
  headline: string;
  theory: string;
  summary: string;
  keyFacts: PageAgentFact[];
  questions: PageAgentQuestion[];
} {
  const clean = stripJsonFences(raw);
  try {
    const parsed = JSON.parse(clean) as Record<string, unknown>;
    const headline =
      typeof parsed.headline === "string" && parsed.headline.trim()
        ? parsed.headline.trim()
        : fallbackHeadline;
    const theory =
      typeof parsed.theory === "string" && parsed.theory.trim()
        ? parsed.theory.trim()
        : "";
    const summary =
      typeof parsed.summary === "string" && parsed.summary.trim()
        ? parsed.summary.trim()
        : "";

    const keyFacts: PageAgentFact[] = Array.isArray(parsed.keyFacts)
      ? parsed.keyFacts
          .map((item) => {
            if (!item || typeof item !== "object") return null;
            const obj = item as Record<string, unknown>;
            const label = typeof obj.label === "string" ? obj.label.trim() : "";
            const detail = typeof obj.detail === "string" ? obj.detail.trim() : "";
            if (!label && !detail) return null;
            return { label: label || "Key Point", detail: detail || label };
          })
          .filter((x): x is PageAgentFact => x !== null)
      : [];

    const questions: PageAgentQuestion[] = Array.isArray(parsed.questions)
      ? parsed.questions
          .map((item): PageAgentQuestion | null => {
            if (!item || typeof item !== "object") return null;
            const obj = item as Record<string, unknown>;
            const question = typeof obj.question === "string" ? obj.question.trim() : "";
            if (!question) return null;

            const rawOptions = Array.isArray(obj.options)
              ? obj.options
                  .map((o) => (typeof o === "string" ? o.trim() : ""))
                  .filter(Boolean)
              : [];

            const rawType = typeof obj.type === "string" ? obj.type.toLowerCase() : "";
            const inferredType: "mcq" | "objective" | "short" =
              rawOptions.length >= 2 || rawType === "mcq"
                ? "mcq"
                : rawType === "short"
                  ? "short"
                  : template === "mcq" && rawOptions.length >= 2
                    ? "mcq"
                    : "objective";

            let correctIndex =
              typeof obj.correctIndex === "number" && Number.isFinite(obj.correctIndex)
                ? Math.trunc(obj.correctIndex)
                : undefined;

            if (inferredType === "mcq" && rawOptions.length > 0) {
              if (correctIndex === undefined || correctIndex < 0 || correctIndex >= rawOptions.length) {
                correctIndex = 0;
              }
            } else {
              correctIndex = undefined;
            }

            const rawAnswer = typeof obj.answer === "string" ? obj.answer.trim() : "";
            const answer =
              rawAnswer ||
              (correctIndex !== undefined && rawOptions[correctIndex]
                ? rawOptions[correctIndex]
                : "See explanation below.");

            const explanation =
              typeof obj.explanation === "string" && obj.explanation.trim()
                ? obj.explanation.trim()
                : answer;

            return {
              question,
              type: inferredType,
              ...(rawOptions.length > 0 ? { options: rawOptions } : {}),
              ...(correctIndex !== undefined ? { correctIndex } : {}),
              answer,
              explanation,
            };
          })
          .filter((x): x is PageAgentQuestion => x !== null)
      : [];

    return {
      headline,
      theory,
      summary: summary || (keyFacts[0]?.detail ?? ""),
      keyFacts,
      questions,
    };
  } catch {
    return {
      headline: fallbackHeadline,
      theory: "",
      summary: raw.trim().slice(0, 2000),
      keyFacts: [],
      questions: [],
    };
  }
}

async function withTimeout<T>(
  promise: Promise<T>,
  ms: number,
  onTimeout: () => T,
): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<T>((resolve) => {
        timer = setTimeout(() => resolve(onTimeout()), ms);
      }),
    ]);
  } finally {
    if (timer !== undefined) clearTimeout(timer);
  }
}

async function runSingleLane(
  req: PageAgentRequest,
  template: PageTemplate,
  lane: PageAgentLaneSpec,
  deps: {
    aiService: NonNullable<PageAgentDeps["aiService"]>;
    searchService: {
      search(query: string, numResults?: number): Promise<WebSearchResult[]>;
    };
    useSearch: boolean;
  },
): Promise<PageAgentLaneResult> {
  const query = buildPageSearchQuery(req, template, lane.searchSuffix);
  let searchResults: WebSearchResult[] = [];
  if (deps.useSearch) {
    try {
      searchResults = await withTimeout(
        deps.searchService.search(query, 4),
        4_000,
        () => [],
      );
    } catch (err) {
      console.warn(`[page-agent:${lane.agentId}] web search failed:`, err instanceof Error ? err.message : err);
    }
  }

  const searchContext = searchResults.length
    ? formatSearchContext(searchResults, { maxSources: 4 })
    : "";
  const sources: PageAgentSource[] = searchResults.slice(0, 4).map((r) => ({
    title: r.title,
    url: r.link,
    displayLink: r.displayLink,
  }));

  const prompt = buildPageAgentPrompt(req, template, searchContext, lane);
  const priorTurns: AIChatMessage[] = (req.history ?? [])
    .filter((t) => (t.role === "user" || t.role === "assistant") && t.content?.trim())
    .slice(-10)
    .map((t) => ({ role: t.role, content: t.content.trim().slice(0, 1000) }));

  const messages: AIChatMessage[] = [
    { role: "system", content: prompt.system },
    ...priorTurns,
    { role: "user", content: prompt.user },
  ];

  // Try the lane's primary NIM model (10s cap), then at most one fast NIM failover
  // so total server execution stays well inside the 30s gateway budget.
  const firstFailover = (["nvidia", "nvidia-2", "nvidia-3"] as const).find(
    (p) => p !== lane.model.provider,
  );
  const nimOrder: Array<"nvidia" | "nvidia-2" | "nvidia-3"> = firstFailover
    ? [lane.model.provider, firstFailover]
    : [lane.model.provider];

  let rawReply = "";
  let actualAssignment: { provider: string; modelId: string; role: string } = lane.model;

  for (const candidate of nimOrder) {
    const reply = await withTimeout(
      deps.aiService.tryChatProvider(candidate, messages),
      10_000,
      () => null,
    );
    if (reply && reply.trim()) {
      rawReply = reply;
      actualAssignment = modelInfoForProvider(candidate);
      break;
    }
  }

  if (!rawReply.trim()) {
    throw new Error(`[page-agent:${lane.agentId}] NIM providers timed out or returned empty`);
  }

  const parsed = parsePageAgentJson(
    rawReply,
    `${req.pageTitle || "Page Agent"} — ${lane.lensTitle}`,
    template,
  );

  return {
    agentId: lane.agentId,
    lensTitle: lane.lensTitle,
    assignedModel: actualAssignment,
    headline: parsed.headline,
    theory: parsed.theory,
    summary: parsed.summary,
    keyFacts: parsed.keyFacts,
    questions: parsed.questions,
    sources,
    webSearchUsed: searchResults.length > 0,
  };
}

export async function runPageAgent(
  req: PageAgentRequest,
  deps: PageAgentDeps = {},
): Promise<PageAgentResponse> {
  const aiService = deps.aiService ?? getDefaultAiService();
  const searchService = deps.searchService ?? getSearchService();
  const useSearch = deps.searchService?.enabled !== false;

  const template = normalizePageTemplate(req.template, req.route);
  const batch = Math.max(1, Math.floor(req.batch ?? 1));
  const lanes = getThreeAgentsForTemplate(template, isIoeContext(req));

  // Execute all 3 NVIDIA NIM agents in parallel with partial-success tolerance so
  // one slow model never causes the whole request to hit the 30s 500 timeout.
  const settled = await Promise.allSettled(
    lanes.map((lane) =>
      withTimeout<PageAgentLaneResult | null>(
        runSingleLane(req, template, lane, {
          aiService,
          searchService,
          useSearch,
        }),
        16_000,
        () => null,
      ),
    ),
  );
  let agents: PageAgentLaneResult[] = settled
    .map((r) => (r.status === "fulfilled" ? r.value : null))
    .filter((x): x is PageAgentLaneResult => x !== null);

  if (agents.length === 0) {
    const fallbackPrompt = buildPageAgentPrompt(req, template, "", lanes[0]);
    const rawReply = await withTimeout<string>(
      aiService.chat("auto", [
        { role: "system", content: fallbackPrompt.system },
        { role: "user", content: fallbackPrompt.user },
      ]),
      8_000,
      () => "",
    );
    if (!rawReply.trim()) {
      throw new Error("All Page Agent lanes timed out or returned empty");
    }
    const parsed = parsePageAgentJson(
      rawReply,
      `${req.pageTitle || "Page Agent"} — ${lanes[0].lensTitle}`,
      template,
    );
    const answeredBy = aiService.getLastAnsweredBy?.() || "auto";
    agents = [
      {
        agentId: lanes[0].agentId,
        lensTitle: lanes[0].lensTitle,
        assignedModel: {
          provider: answeredBy,
          modelId: answeredBy,
          role: lanes[0].model.role,
        },
        headline: parsed.headline,
        theory: parsed.theory,
        summary: parsed.summary,
        keyFacts: parsed.keyFacts,
        questions: parsed.questions,
        sources: [],
        webSearchUsed: false,
      },
    ];
  }

  // Order questions with MCQ lane first when active template is MCQ.
  const questionLanes =
    template === "mcq"
      ? [
          ...agents.filter((a) => a.agentId === "mcq_exam"),
          ...agents.filter((a) => a.agentId !== "mcq_exam"),
        ]
      : agents;

  const seenFacts = new Set<string>();
  const keyFacts: PageAgentFact[] = [];
  for (const agent of agents) {
    for (const fact of agent.keyFacts) {
      const key = fact.label.trim().toLowerCase();
      if (!seenFacts.has(key)) {
        seenFacts.add(key);
        keyFacts.push(fact);
      }
    }
  }

  const seenQuestions = new Set<string>();
  const questions: PageAgentQuestion[] = [];
  for (const agent of questionLanes) {
    for (const q of agent.questions) {
      const key = q.question.trim().toLowerCase();
      if (!seenQuestions.has(key)) {
        seenQuestions.add(key);
        questions.push(q);
      }
    }
  }

  const seenUrls = new Set<string>();
  const sources: PageAgentSource[] = [];
  for (const agent of agents) {
    for (const src of agent.sources) {
      if (src.url && !seenUrls.has(src.url)) {
        seenUrls.add(src.url);
        sources.push(src);
      }
    }
  }

  const primaryAgent = agents[0];
  // Theory-first merged view: prefer the concepts lane's theory (it owns the
  // root teaching), else the first lane that produced any theory.
  const mergedTheory =
    agents.find((a) => a.agentId === "concepts" && a.theory.trim())?.theory.trim() ||
    agents.find((a) => a.theory.trim())?.theory.trim() ||
    "";
  const mergedSummary = agents
    .map((a) => a.summary.trim())
    .filter(Boolean)
    .slice(0, 2)
    .join(" ");

  return {
    template,
    assignedModel: primaryAgent?.assignedModel ?? selectNimModelForTemplate(template),
    headline: req.pageTitle || primaryAgent?.headline || "Page Agent",
    theory: mergedTheory,
    summary: mergedSummary || primaryAgent?.summary || "",
    keyFacts,
    questions,
    sources: sources.slice(0, 8),
    agents,
    webSearchUsed: agents.some((a) => a.webSearchUsed),
    batch,
  };
}
