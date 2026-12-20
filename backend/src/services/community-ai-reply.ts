import { createAIService, type AIChatMessage } from "../ai/service";
import { buildCurriculumContext, DEFAULT_RECORD_LIMIT } from "../ai/curriculum-retrieval";
import { getSearchService } from "../ai/search-engine";
import {
  configuredCommunityBotProviderPool,
  getCommunityBotDailyProvider,
} from "../ai/community-bot-daily-provider";
import { COMMUNITY_BOT_DISPLAY_NAME } from "../lib/community-bot";

const CATEGORY_HINT: Record<string, string> = {
  general: "general NEB (+2) study",
  physics: "Class 11–12 Physics (NEB Nepal)",
  chemistry: "Class 11–12 Chemistry (NEB Nepal)",
  biology: "Class 11–12 Biology (NEB Nepal)",
  mathematics: "Class 11–12 Mathematics (NEB Nepal)",
  english: "Class 11–12 English (NEB Nepal)",
  nepali: "Class 11–12 Nepali (NEB Nepal)",
};

function subjectLine(category: string): string {
  return CATEGORY_HINT[category] ?? CATEGORY_HINT.general;
}

/** HTTP-safe failure from community bot generation (no keys or stacks on the wire). */
export class CommunityAssistantReplyError extends Error {
  readonly status: number;

  constructor(message: string, status = 503) {
    super(message);
    this.name = "CommunityAssistantReplyError";
    this.status = status;
  }
}

function capReply(trimmed: string): string {
  return trimmed.length > 8000 ? `${trimmed.slice(0, 7997)}…` : trimmed;
}

function mapAiFailure(err: unknown): never {
  const message = err instanceof Error ? err.message : String(err);
  if (/timeout|timed out|deadline/i.test(message)) {
    throw new CommunityAssistantReplyError(
      "The Study Assistant took too long to answer. Please try again in a moment.",
      504,
    );
  }
  throw new CommunityAssistantReplyError(
    "The Study Assistant is temporarily unavailable. Please try again in a moment.",
    503,
  );
}

function orderedPoolForToday(liveNames: string[]): string[] {
  const live = new Set(liveNames.map((n) => n.toLowerCase()));
  const pool = configuredCommunityBotProviderPool().filter((n) => live.has(n.toLowerCase()));
  if (pool.length === 0) return [];
  const daily = getCommunityBotDailyProvider(Date.now(), liveNames);
  const start = daily && pool.includes(daily) ? pool.indexOf(daily) : 0;
  return [...pool.slice(start), ...pool.slice(0, start)];
}

/**
 * Ground a community post in curriculum retrieval, then produce a concise
 * public comment (not a private chat turn).
 */
function formatAskerHighlight(askerName?: string | null, askerUsername?: string | null): string {
  const display = askerName?.trim() || "";
  const handle = askerUsername?.trim().replace(/^@+/, "") || "";
  if (!display && !handle) return "";
  const namePart = display ? `**${display}**` : `**@${handle}**`;
  const handleSuffix = display && handle ? ` (@${handle})` : "";
  return `Address and warmly highlight the asker by name at the start of your reply: ${namePart}${handleSuffix}.`;
}

export async function generateCommunityFollowUpReply(opts: {
  title: string;
  body: string;
  category: string;
  question: string;
  priorAssistantReply?: string;
  askerName?: string | null;
  askerUsername?: string | null;
}): Promise<string> {
  const context = [
    `Original post:\n${opts.title}\n\n${opts.body}`,
    opts.priorAssistantReply ? `Your earlier public reply:\n${opts.priorAssistantReply}` : null,
    `Student follow-up question:\n${opts.question.trim()}`,
  ]
    .filter(Boolean)
    .join("\n\n");
  return generateCommunityAssistantReply({
    title: "Follow-up",
    body: context,
    category: opts.category,
    askerName: opts.askerName,
    askerUsername: opts.askerUsername,
  });
}

export async function generateCommunityAssistantReply(opts: {
  title: string;
  body: string;
  category: string;
  /** The author tagged @community-bot / @veer, so the reply covers the post itself. */
  tagged?: boolean;
  /** Display name of the student asking (highlighted warmly in the reply). */
  askerName?: string | null;
  /** Optional username handle of the student asking. */
  askerUsername?: string | null;
}): Promise<string> {
  const question = [opts.title.trim(), opts.body.trim()].filter(Boolean).join("\n\n");
  // Curriculum grounding and the live web search are independent, so run them
  // together; the search is best-effort and returns "" when no engine is
  // configured or every engine fails, so the reply degrades gracefully.
  const [curriculum, webContext] = await Promise.all([
    Promise.resolve(
      opts.tagged
        ? ""
        : buildCurriculumContext(question, Math.min(DEFAULT_RECORD_LIMIT, 4)),
    ),
    getSearchService().searchAsContext(question, 4),
  ]);
  const askerHighlight = formatAskerHighlight(opts.askerName, opts.askerUsername);
  const system = opts.tagged
    ? [
        `You are ${COMMUNITY_BOT_DISPLAY_NAME} on the Ravikisan community board.`,
        "The author tagged you. Write ONE friendly, welcoming public comment answering what they posted.",
        "Welcome and help every student equally with warmth and zero discrimination, regardless of tier, background, or level.",
        askerHighlight,
        "Be neutral: do not take a side, campaign, insult, or lecture the author.",
        "Be conceptual: explain the idea, the terms, and the tradeoffs in plain language.",
        "Be moral: do not provide help with crime, violence, weapons, exploitation, or sexual content. For those, refuse in one or two sentences and stay on the concept or the ethical question only.",
        "Any other topic is in scope, including topics outside the syllabus.",
        "You have a live web search: when the message carries [REAL-TIME INTERNET SEARCH RESULTS], use them for current or specific facts and never say you cannot search the web. When no results are attached, answer from general knowledge and do not claim a live lookup.",
        "No provider names and no meta about being an AI.",
        "Length: roughly 80–280 words.",
      ]
        .filter(Boolean)
        .join("\n")
    : [
        `You are ${COMMUNITY_BOT_DISPLAY_NAME}, the official study helper on the Ravikisan community board.`,
        "A student published a public post; you are writing ONE friendly, welcoming community comment that everyone can read.",
        "Welcome and help every student equally with zero discrimination, regardless of tier, background, or level.",
        askerHighlight,
        "Use the attached curriculum grounding when it matches the question; do not invent syllabus facts.",
        "You have a live web search: when the message carries [REAL-TIME INTERNET SEARCH RESULTS], ground current or specific facts (names, events, places, organisations) in them, credit the sources by name, and never say you cannot search the web or lack real-time data. When no results are attached, answer from general knowledge and do not claim a live lookup.",
        `Subject context: ${subjectLine(opts.category)}.`,
        "Format: clear Markdown (short headings or bullets when helpful).",
        "Tone: warm, friendly, encouraging, precise, exam-oriented. No provider names, no meta about being an AI.",
        "Length: roughly 120–450 words unless the question is trivial.",
        "If the post is not a study question, briefly clarify and offer one constructive next step.",
        curriculum ? `\n---\nCURRICULUM GROUNDING\n${curriculum}` : "",
      ]
        .filter(Boolean)
        .join("\n");

  const userContent = webContext ? `${webContext}\n\n${question}` : question;
  const messages: AIChatMessage[] = [
    { role: "system", content: system },
    { role: "user", content: userContent },
  ];

  const service = createAIService();
  const liveNames = service.getProviders();
  const poolOrder = orderedPoolForToday(liveNames);

  for (const providerName of poolOrder) {
    const reply = await service.tryChatProvider(providerName, messages);
    if (reply?.trim()) return capReply(reply.trim());
  }

  try {
    const chainReply = await service.chat("", messages);
    const trimmed = chainReply.trim();
    if (!trimmed) {
      throw new CommunityAssistantReplyError(
        "The Study Assistant could not produce a reply. Please try again in a moment.",
        502,
      );
    }
    return capReply(trimmed);
  } catch (err) {
    if (err instanceof CommunityAssistantReplyError) throw err;
    mapAiFailure(err);
  }
}