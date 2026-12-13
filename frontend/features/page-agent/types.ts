/**
 * Wire contract for `POST /api/ai/page-agent`.
 *
 * Mirrors `backend/src/ai/page-agent.service.ts` (`PageAgentResponse`) and the
 * Android DTOs in `PageAgentContracts.kt` exactly, so the web agent and the
 * native agent consume one endpoint with one shape. The merged `agents`
 * lanes are carried for parity but never shown: the overlay presents the
 * merged headline/summary/facts/questions, exactly like Android.
 */

export type PageAgentTemplateWire =
  | "mcq"
  | "periodic_table"
  | "study_notes"
  | "formulas"
  | "lab"
  | "general";

export interface PageAgentChatTurn {
  role: "user" | "assistant";
  content: string;
}

export interface PageAgentRequest {
  route: string;
  template?: PageAgentTemplateWire;
  pageTitle: string;
  subject?: string;
  topic?: string;
  frameSummary?: string;
  userQuery?: string;
  batch?: number;
  excludePrompts?: string[];
  history?: PageAgentChatTurn[];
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

export interface PageAgentLane {
  agentId: string;
  lensTitle: string;
  headline: string;
  /** Theory first, before the lane's classification tree. Empty on older payloads. */
  theory?: string;
  summary: string;
  keyFacts: PageAgentFact[];
  questions: PageAgentQuestion[];
  sources: PageAgentSource[];
  webSearchUsed: boolean;
}

export interface PageAgentResponse {
  template: PageAgentTemplateWire;
  headline: string;
  /** Theory first (root definition/law/mechanism), then the classification tree. Empty on older payloads. */
  theory?: string;
  summary: string;
  keyFacts: PageAgentFact[];
  questions: PageAgentQuestion[];
  sources: PageAgentSource[];
  agents: PageAgentLane[];
  webSearchUsed: boolean;
  batch: number;
}
