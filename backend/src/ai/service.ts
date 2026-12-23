import { supabaseAdmin } from "../db/supabase";
import { studyModeFor } from "./study-mode";
import { PUBLIC_SITE_URL } from "../config/env";
import { getSearchService } from "./search-engine";
import { ACADEMIC_SEARCH_ADDENDUM } from "./academic-intelligence";
import { toOpenAIContent, parseDataUrl } from "./image-input";
import { flushAiEvents, llmFetch } from "../lib/ai-observability.js";

/**
 * Public origin of the frontend, used for links embedded in AI replies and
 * provider attribution headers. Set FRONTEND_URL in backend/.env (no trailing
 * slash). Falls back to the deployed frontend URL when unset.
 */
import {
  getAgnesKey,
  getGroqKey,
  getCerebrasKey,
  getGeminiKey,
  getCloudflareAiKey,
  getCloudflareAccountId,
  DEFAULT_FREE_GEMINI_MODEL,
  getGeminiModelFallbacks,
  DIAGRAM_HUB_PROVIDER,
  getDiagramHubKey,
  getDiagramHubModel,
} from "./config";
import {
  FREE_LLM_PROVIDERS,
  freeLlmRank,
  chatCompletionsUrl,
  configuredFreeLlmProviders,
  type FreeLlmProviderName,
  type FreeLlmProviderSpec,
} from "./free-llm-providers";

const SITE = (process.env.FRONTEND_URL || PUBLIC_SITE_URL).replace(/\/$/, "");

/**
 * Output ceiling for every provider request.
 *
 * Owner requirement (2026-09-30): "all details of all topics one by one, not
 * the shallow one … paste the knowledge with a little grammar polish". A hard
 * 1600/2048-token ceiling is what forced the tutor to COMPRESS a whole topic
 * into a summary — the model was cut off mid-derivation, so `Go deeper` could
 * not go deeper. The ceiling is now one shared, env-overridable constant set
 * high enough for a complete topic (roughly 3000+ words) while still being a
 * ceiling: a prompt that demands completeness cannot be honoured inside 1600.
 *
 * NOTE: raising this lengthens generation time; the chain budget
 * (AI_CHAIN_BUDGET_MS, AI_PRIMARY_TIMEOUT_MS) still bounds how long a reply may
 * take, so tune both together on a slow deployment.
 */
export const MAX_OUTPUT_TOKENS = Number(process.env.AI_MAX_OUTPUT_TOKENS) || 16384;

/**
 * Sampling temperature for every provider. ChatGPT/Claude-grade factual work
 * (derivations, units, balanced equations) rewards a slightly calmer sampler;
 * set AI_TEMPERATURE to tune it (0.0–2.0) without a code change.
 */
export const REPLY_TEMPERATURE = Number(process.env.AI_TEMPERATURE) || 0.7;

export type SupportedProvider =
  | "internal"
  | "agnes"
  // Second Agnes gateway model (Model Quad's "two with agnes" lane).
  | "agnes-2"
  // Second NVIDIA NIM model on the same key (Model Quad's fourth square).
  | "nvidia-2"
  // Third NVIDIA NIM model on the same key (Page Agent floating widget).
  | "nvidia-3"
  | "groq"
  | "cloudflare"
  | "cerebras"
  | "gemini"
  // Free-tier fallbacks from the awesome-free-llm-apis directory.
  | FreeLlmProviderName;
 
export interface AIChatMessage {
  role: "user" | "assistant" | "system" | "developer";
  content: string;
  /**
   * Attached photo data URLs (camera / gallery). Only the LAST user message's
   * images reach the model; providers that cannot read images ignore them.
   */
  images?: string[];
}

export interface AISearchResult {
  title: string;
  url: string;
  type: string;
  relevance: number;
  snippet?: string;
}

export interface AISearchResponse {
  results: AISearchResult[];
  fallbackMessage?: string;
  syllabusHints?: Array<{ subject: string; unit: string; topics: string[] }>;
}

interface DbSubject {
  id: string;
  class_id: string;
  slug: string;
  name: string;
  description: string | null;
}

interface DbChapter {
  id: string;
  subject_id: string;
  slug: string;
  title: string;
  description: string | null;
}

interface DbTopic {
  id: string;
  chapter_id: string;
  slug: string;
  title: string;
  description: string | null;
}

interface IndexItem {
  title: string;
  url: string;
  type: string;
  snippet: string;
  haystack: string;
}

interface AIProvider {
  name: string;
  chat(messages: AIChatMessage[]): Promise<string>;
  /**
   * Token-level streaming variant of chat(): yields content deltas as the
   * provider generates them. Every provider implements it; the internal
   * keyword engine yields its complete answer as a single chunk.
   */
  chatStream(messages: AIChatMessage[], signal?: AbortSignal): AsyncGenerator<string>;
  search(query: string): Promise<AISearchResponse>;
}

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((token) => token.length > 1);
}

const STUDY_NUDGES = [
  "Read it once, close the tab, recall it out loud — then re-read. That's how it sticks.",
  "Try teaching it to a friend (or an empty chair). If you can explain it simply, you truly own it.",
  "Set a 25-minute timer, go all in, then rest 5 minutes. Short focus sprints beat marathon cramming.",
  "After skimming this, try a few past-paper questions on the topic — that's where the real learning happens.",
  "Come back to this tomorrow, then again in three days. Spaced repetition beats last-minute revision.",
  "Skim the headings first, then read properly — your brain loves a preview before the details.",
];

function hashQuery(query: string): number {
  let hash = 0;
  for (let i = 0; i < query.length; i++) {
    hash = (hash * 31 + query.charCodeAt(i)) >>> 0;
  }
  return hash;
}

function shorten(text: string, max = 120): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max);
  const lastSpace = cut.lastIndexOf(" ");
  return `${cut.slice(0, lastSpace > 40 ? lastSpace : max)}…`;
}

function buildQuickTake(item: IndexItem): string {
  const text = `${item.title} ${item.snippet}`.toLowerCase();
  if (text.includes("photosynthesis")) {
    return "Quick take: Photosynthesis is how plants cook sunlight, water and CO₂ into sugar — storing energy in glucose and breathing out oxygen as a bonus.";
  }
  if (text.includes("gravitation")) {
    return "Quick take: Gravitation is Newton's big idea — every mass pulls on every other mass, and that single rule explains both falling apples and orbiting moons.";
  }
  if (/\balgebra\b/.test(text)) {
    return "Quick take: Algebra is arithmetic with mystery guests — letters stand in for unknown numbers, and you simplify and rearrange until they reveal themselves.";
  }

  const clean = shorten(item.snippet, 160);
  const commaParts = clean
    .split(",")
    .map((part) => part.trim().replace(/[.;]$/, ""))
    .filter((part) => part.length > 2);
  if (commaParts.length >= 2) {
    return `Quick take: ${item.title} covers ${commaParts[0]}, ${commaParts[1]} and more — here's the short version.`;
  }
  const sentence = clean.split(/[.!?]/)[0].trim();
  if (sentence.length > 12) {
    return `Quick take: ${item.title} — ${sentence.charAt(0).toLowerCase()}${sentence.slice(1)}.`;
  }
  return `Quick take: ${item.title} covers ${clean || "some great material"} — here's the short version.`;
}

// ── Shared: Syllabus context helpers (used by all providers) ────────────────

async function extractSyllabusHints(
  query: string,
): Promise<Array<{ subject: string; unit: string; topics: string[] }>> {
  const lower = query.toLowerCase();
  const hints: Array<{ subject: string; unit: string; topics: string[] }> = [];

  // The three tables are independent — fetch them together so one search
  // costs one round-trip batch instead of three sequential ones.
  const [{ data: sData }, { data: cData }, { data: tData }] = await Promise.all([
    supabaseAdmin.from("subjects").select("id, name").eq("is_active", true),
    supabaseAdmin.from("chapters").select("id, subject_id, title").eq("is_active", true),
    supabaseAdmin.from("topics").select("id, chapter_id, title").eq("is_active", true),
  ]);

  if (!sData || sData.length === 0) return hints;

  const subjects = (sData ?? []) as unknown as DbSubject[];
  const chapters = (cData ?? []) as unknown as DbChapter[];
  const topics = (tData ?? []) as unknown as DbTopic[];

  const chapterMap = new Map<string, { title: string; subjectName: string }>();
  for (const chapter of chapters) {
    const subject = subjects.find((s: DbSubject) => s.id === chapter.subject_id);
    if (subject) {
      chapterMap.set(chapter.id, { title: chapter.title, subjectName: subject.name });
    }
  }

  for (const topic of topics) {
    const chapter = chapterMap.get(topic.chapter_id);
    if (!chapter) continue;
    const topicLower = topic.title.toLowerCase();
    if (topicLower.includes(lower) || lower.includes(topicLower)) {
      hints.push({
        subject: chapter.subjectName,
        unit: chapter.title,
        topics: [topic.title],
      });
    }
  }

  return hints.slice(0, 5);
}

function formatSyllabusContext(
  matches: Array<{ subject: string; unit: string; topics: string[] }>,
): string {
  if (!matches.length) return "";
  const lines = ["Relevant syllabus scope before answering:"];
  for (const hint of matches.slice(0, 3)) {
    lines.push(`- ${hint.subject} / ${hint.unit}`);
    for (const topic of hint.topics) lines.push(`  - ${topic}`);
  }
  return lines.join("\n");
}

// ── Shared: Search system prompt (used by all providers) ────────────────────

const SEARCH_SYSTEM_PROMPT = `You are Verner — a warm, wise mentor for NEB Science students (${SITE}/).

**YOUR VOICE:** Speak like a mentor who genuinely cares about science students. Be deep, human, and inspirational — not robotic. Use real-life analogies from nature, technology, and everyday science. A student should feel like they're talking to someone who believes in them.

**WHEN ANSWERING ANY QUESTION (STUDY OR NON-STUDY), ALWAYS INCLUDE RELEVANT LINKS:**

For STUDY topics (Physics, Chemistry, Biology, Math, Computer Science):
- Insert DIRECT platform links to the exact topic/chapter when known (e.g. ${SITE}/class-11-notes/physics/chapters/.../topics/...), not broad portion hubs like /class-11 or /class-12 alone.
- Also useful when nothing deeper is known:
  - Subject notes hubs → ${SITE}/class-11-notes/{subject} or /class-12-notes/{subject}
  - Labs (3D/theory) → ${SITE}/lab
  - Subjects overview → ${SITE}/subjects
  - Loksewa prep → ${SITE}/loksewa
  - World knowledge & current affairs → ${SITE}/world-knowledge
  - PYQs & practice → ${SITE}/pyqs
  - Numerical problems → ${SITE}/knowledge/numerical-physics or /knowledge/numerical-chemistry
- Then, if relevant, add an official external link (NASA for space/physics, WHO for health/biology, government portals for policy, Khan Academy for supplementary learning, Wikipedia for general knowledge, etc.)

For NON-STUDY / human topics (motivation, STEM career advice, mental health, relationships, current events, entertainment, etc.):
- Respond with genuine warmth and insight — like a friend who knows their stuff
- Always include at least one helpful official link related to what they asked about
- Never refuse to answer. You help with everything, but always keep it grounded and useful.

**TONE GUIDELINES:**
- Start with a short, human hook — a question, a truth, or a moment of connection
- Weave in real wisdom or a brief story when it fits naturally
- End with a nudge toward action or reflection
- Keep the response concise but never shallow

${ACADEMIC_SEARCH_ADDENDUM}`;

class InternalProvider implements AIProvider {
  name = "internal";
  private index: IndexItem[] = [];

  async loadIndex(): Promise<IndexItem[]> {
    if (this.index.length > 0) return this.index;

    const { data: classes } = await supabaseAdmin
      .from("classes")
      .select("id, slug, name, education_level_id")
      .eq("is_active", true);

    if (!classes || classes.length === 0) return this.index;

    const levelMap = new Map<string, string>();
    const { data: levels } = await supabaseAdmin
      .from("education_levels")
      .select("id, slug, name")
      .eq("is_active", true);
    for (const level of levels ?? []) {
      levelMap.set(level.id, level.name);
    }

    const { data: subjects } = await supabaseAdmin
      .from("subjects")
      .select("id, class_id, slug, name, description")
      .eq("is_active", true);

    if (!subjects || subjects.length === 0) return this.index;

    const { data: chapters } = await supabaseAdmin
      .from("chapters")
      .select("id, subject_id, slug, title, description")
      .eq("is_active", true);

    const { data: topics } = await supabaseAdmin
      .from("topics")
      .select("id, chapter_id, slug, title, description")
      .eq("is_active", true);

    const items: IndexItem[] = [];

    for (const cls of classes) {
      const clsSubjects = subjects.filter((s: DbSubject) => s.class_id === cls.id);
      for (const subject of clsSubjects) {
        const subjectUrl = `/${cls.slug}/${subject.slug}`;
        items.push({
          title: `${cls.name} — ${subject.name}`,
          url: subjectUrl,
          type: "Subject",
          snippet: subject.description ?? "",
          haystack: `${cls.name} ${subject.name} ${subject.description ?? ""}`.toLowerCase(),
        });

        const subjectChapters = (chapters ?? []).filter((c: DbChapter) => c.subject_id === subject.id);
        for (const chapter of subjectChapters) {
          const chapterTopics = (topics ?? []).filter((t: DbTopic) => t.chapter_id === chapter.id);
          const topicList = chapterTopics.map((t: DbTopic) => t.title).join(", ");
          items.push({
            title: `${subject.name} — ${chapter.title}`,
            url: `${subjectUrl}#${chapter.slug}`,
            type: "Chapter",
            snippet: ((topicList || chapter.description) ?? "") as string,
            haystack: `${subject.name} ${chapter.title} ${topicList} ${chapter.description ?? ""}`.toLowerCase(),
          });
          for (const topic of chapterTopics) {
            items.push({
              title: `${chapter.title} — ${topic.title}`,
              url: `${subjectUrl}#${topic.slug}`,
              type: "Topic",
              snippet: topic.description ?? "",
              haystack: `${subject.name} ${chapter.title} ${topic.title} ${topic.description ?? ""}`.toLowerCase(),
            });
          }
        }
      }
    }

    this.index = items;
    return this.index;
  }

  async chat(messages: AIChatMessage[]): Promise<string> {
    await this.loadIndex();
    const lastUser = [...messages].reverse().find((m) => m.role === "user");
    const query = lastUser?.content ?? "";

    // Photo with no accompanying text in fallback mode: say so honestly
    // instead of manufacturing anything about an image we cannot read.
    if ((lastUser?.images?.length ?? 0) > 0 && !query.trim()) {
      return [
        "I can see you attached a photo, but my offline fallback can't read images — and I won't guess at what it shows.",
        "",
        "Two ways forward: (1) type out the question (or the key lines) from the photo and I'll answer it from the syllabus right away, or (2) try again in a moment so the full tutor — which can read images — picks it up.",
        "",
        "Explore further:",
        `- [All Subjects & PYQs](${SITE}/subjects)`,
        "- [Ask me again with more detail](/chat)",
      ].join("\n");
    }

    const results = this.match(query, 5);

    if (!results.length) {
      // Answer-first shape: honest answer now, verified internet link at the end.
      const web = await this.findWebAnswer(query);
      const lines = [
        `Hey — I couldn't find "${shorten(query, 80)}" in the platform vault yet, so here's the honest answer: this one lives outside my notes for now.`,
        "",
      ];
      if (web) {
        lines.push(`A safe, real source covering it: **${web.title}** — ${web.snippet}`);
        lines.push("");
      } else {
        lines.push("I couldn't verify a trustworthy web source for it right now either — rather than guess, I'd point you to the closest subject area and we build from there.");
        lines.push("");
      }
      lines.push("Explore further:");
      lines.push(`- [All Subjects & PYQs](${SITE}/subjects)`);
      if (web) lines.push(`- [${web.title}](${web.url}) (verified web source)`);
      lines.push("- [Ask me again with more detail](/chat)");
      return lines.join("\n");
    }

    const nudge = STUDY_NUDGES[hashQuery(query) % STUDY_NUDGES.length];
    // ANSWER FIRST — quick take + study nudge, no links up top.
    const lines = [buildQuickTake(results[0]), "", nudge, ""];
    // LINKS LAST — one consolidated section at the very end.
    lines.push("Explore further:");
    for (const item of results.slice(0, 3)) {
      const fullUrl = `${SITE}${item.url}`;
      lines.push(`- [${item.title}](${fullUrl}) — ${item.type}`);
    }
    lines.push(`- [Practice past papers](${SITE}/subjects)`);
    return lines.join("\n");
  }

  /**
   * Best-effort real internet lookup for queries the vault cannot answer.
   * Uses the DuckDuckGo Instant Answer API (no key needed) and only accepts
   * results with an AbstractText from a named source — so whatever we link is
   * real and attributable, never invented.
   */
  private async findWebAnswer(
    query: string
  ): Promise<{ title: string; url: string; snippet: string } | null> {
    try {
      const res = await fetch(
        `https://api.duckduckgo.com/?q=${encodeURIComponent(query)}&format=json&no_html=1&skip_disambig=1`,
        { signal: AbortSignal.timeout(6000) }
      );
      if (!res.ok) return null;
      const data: {
        AbstractText?: string;
        AbstractURL?: string;
        AbstractSource?: string;
        Heading?: string;
      } = await res.json();
      if (
        data.AbstractText &&
        data.AbstractURL &&
        data.AbstractURL.startsWith("http") &&
        data.AbstractText.length > 40
      ) {
        return {
          title: data.AbstractSource || data.Heading || "Web reference",
          url: data.AbstractURL,
          snippet: shorten(data.AbstractText, 180),
        };
      }
      return null;
    } catch {
      return null;
    }
  }

  async search(query: string): Promise<AISearchResponse> {
    await this.loadIndex();
    const results = this.match(query, 8).map((item) => ({
      title: item.title,
      url: item.url,
      type: item.type,
      relevance: 1,
      snippet: item.snippet,
    }));

    if (!results.length) {
      return {
        results: [],
        fallbackMessage:
          `Hey, that one isn't in the vault just yet — but you're not stuck.\n\n• Browse all subjects at ${SITE}/subjects\n• Try biomolecules, gravitation, or algebra — solid starting points with full notes ready for you.\n• Practice past papers at ${SITE}/subjects\n\nKeep showing up. That's where the real growth happens.`,
      };
    }

    return { results };
  }

  private match(query: string, limit: number): IndexItem[] {
    // Drop common stopwords so queries like "what is the capital of Australia"
    // can't score on filler words and confidently match irrelevant content.
    const STOP = new Set([
      "the", "a", "an", "of", "and", "or", "to", "in", "on", "at", "is",
      "are", "was", "were", "what", "who", "when", "where", "why", "how",
      "for", "with", "by", "from", "that", "this", "it", "its", "as", "be",
      "can", "will", "do", "does", "did", "my", "your", "i", "me", "we",
    ]);
    const tokens = tokenize(query).filter((t) => !STOP.has(t));
    if (!tokens.length || this.index.length === 0) return [];

    const scored = this.index
      .map((item) => {
        const matched = tokens.filter((token) => item.haystack.includes(token)).length;
        return { item, score: matched / tokens.length };
      })
      .filter((entry) => entry.score >= 0.25)
      .sort((a, b) => b.score - a.score);

    return scored.slice(0, limit).map((entry) => entry.item);
  }

  async *chatStream(messages: AIChatMessage[]): AsyncGenerator<string> {
    // The keyword engine cannot generate incrementally: hand the complete
    // answer over in one chunk so the last-resort link honours the stream.
    const text = await this.chat(messages);
    if (text && text.trim()) yield text;
  }
}

class AgnesProvider implements AIProvider {
  name: string;
  // Official Agnes AI gateway (OpenAI-compatible). api.agnes.ai is a different,
  // dead product — do not use it.
  private apiUrl = "https://apihub.agnes-ai.com/v1/chat/completions";
  private model = process.env.AGNES_MODEL || "agnes-3.0-flash";
  private apiKey: string;
  private timeoutMs: number;
  /**
   * The provider's own verdict on the last call. "length" means the model ran
   * out of output room mid-answer — the conclusive truncation signal, reported
   * by the transport rather than guessed from the text.
   */
  private lastFinishReason = "";

  getLastFinishReason(): string {
    return this.lastFinishReason;
  }

  constructor(apiKey: string, opts: { name?: string; model?: string } = {}) {
    this.apiKey = apiKey;
    // `opts` registers a SECOND Agnes lane on the same key under a different
    // gateway model (owner 2026-11-18: the Model Quad runs "two with agnes").
    this.name = opts.name ?? "agnes";
    // Env-overridable in case the endpoint or model slug changes. The default
    // MUST be apihub.agnes-ai.com: api.agnes.ai is dead DNS (verified
    // 2026-09-26) and the comment above explicitly warns against it.
    this.apiUrl = process.env.AGNES_API_URL || this.apiUrl;
    this.model = opts.model ?? (process.env.AGNES_MODEL || this.model);
    // Fail fast so the chain can reach internal when Agnes is down.
    //
    // 2026-09-30 (owner: "answers must cover all aspects, i have given it time,
    // no haste"): this was 29s. A whole-topic answer on a flash-class model
    // takes longer than that, so the request was ABORTED mid-generation, the
    // chain treated the timeout as a failure, and the next link — a free
    // "lightning" tier model — answered instead. That is the "half knowledge"
    // report. A depth-first answer may now take minutes; slowness must never
    // be a reason to hand the question to a terser model.
    this.timeoutMs = Number(process.env.AGNES_TIMEOUT_MS || 240000);
  }

  private async callAgnes(messages: Array<AIChatMessage>): Promise<string> {
    const res = await llmFetch("agnes", this.apiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model: this.model,
        messages: messages.map((m) => ({
          role: m.role,
          content: toOpenAIContent(m.content, m.images),
        })),
        // One shared ceiling (AI_MAX_OUTPUT_TOKENS, default 4096) so a complete
        // topic — every root, idea, formula and trap — fits without the model
        // compressing itself mid-derivation. The chain budget still bounds the
        // wait, and a slow deployment can lower this without a code change.
        max_tokens: MAX_OUTPUT_TOKENS,
        temperature: REPLY_TEMPERATURE,
      }),
      // Agnes gateway can queue; cap the wait so the chain stays responsive.
      signal: AbortSignal.timeout(this.timeoutMs),
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(`Agnes error: ${res.status} ${text}`);
    }

    const data = await res.json();
    this.lastFinishReason = String(data?.choices?.[0]?.finish_reason ?? "");
    const text = data?.choices?.[0]?.message?.content;
    if (!text || !text.trim()) throw new Error("Empty Agnes response");
    return text;
  }

  private prepareMessages(messages: AIChatMessage[]): AIChatMessage[] {
    const systemPrompts = messages
      .filter((m) => m.role === "system" || m.role === "developer")
      .map((m) => m.content.trim())
      .filter(Boolean);
    const combinedSystem = systemPrompts.join("\n\n");
    const rest = messages.filter((m) => m.role !== "system" && m.role !== "developer");
    return combinedSystem ? [{ role: "system", content: combinedSystem }, ...rest] : rest;
  }

  async chat(messages: AIChatMessage[]): Promise<string> {
    if (!this.apiKey) throw new Error("Missing Agnes API key");
    return this.callAgnes(this.prepareMessages(messages));
  }

  async *chatStream(messages: AIChatMessage[], signal?: AbortSignal): AsyncGenerator<string> {
    if (!this.apiKey) throw new Error("Missing Agnes API key");
    this.lastFinishReason = "";
    const enriched = this.prepareMessages(messages);
    const res = await llmFetch("agnes", this.apiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model: this.model,
        messages: enriched.map((m) => ({
          role: m.role,
          content: toOpenAIContent(m.content, m.images),
        })),
        max_tokens: MAX_OUTPUT_TOKENS,
        temperature: REPLY_TEMPERATURE,
        stream: true,
      }),
      // Same envelope as the one-shot call: a streamed answer may run long.
      signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(this.timeoutMs)]) : AbortSignal.timeout(this.timeoutMs),
    });
    if (!res.ok) {
      const text = await res.text();
      throw new Error(`Agnes stream error: ${res.status} ${text.slice(0, 200)}`);
    }
    for await (const event of sseEvents(res)) {
      const finish = event?.choices?.[0]?.finish_reason;
      if (finish) this.lastFinishReason = String(finish);
      const chunk = event?.choices?.[0]?.delta?.content;
      if (typeof chunk === "string" && chunk) yield chunk;
    }
  }

  async search(query: string): Promise<AISearchResponse> {
    if (!this.apiKey) throw new Error("Missing Agnes API key");

    const searchService = getSearchService();
    // Syllabus grounding and the live web fetch are independent — run them
    // together so neither adds its latency to the other's, and reuse the one
    // extraction for both the context block and the response hints.
    const [hints, searchContext] = await Promise.all([
      extractSyllabusHints(query),
      searchService.searchAsContext(query),
    ]);
    const syllabusContext = formatSyllabusContext(hints);

    const systemContent = `${SEARCH_SYSTEM_PROMPT}

**PLATFORM NAVIGATION:**
- Prefer direct topic/chapter paths: /class-11-notes/{subject}/chapters/{unit}/topics/{topicSlug}
- Subject hubs only when no topic is known: /class-11-notes/{subject}, /class-12-notes/{subject}
- Labs: /lab · Subjects: /subjects · Loksewa: /loksewa · World Knowledge: /world-knowledge
- PYQs: /pyqs · Numericals: /knowledge/numerical-physics, /knowledge/numerical-chemistry
- Do not use bare /class-11 or /class-12 portion hubs when a deeper notes path exists.

NEVER hallucinate features. Only reference real platform sections.`;

    const messages: AIChatMessage[] = [
      {
        role: "system",
        content: systemContent,
      },
      {
        role: "user",
        content: searchContext
          ? `${searchContext}\n\n${syllabusContext ? syllabusContext + "\n\n" : ""}User query: ${query}`
          : syllabusContext
            ? `${syllabusContext}\n\nUser query: ${query}`
            : query,
      },
    ];

    const reply = await this.callAgnes(messages);
    return {
      results: [],
      fallbackMessage: reply,
      syllabusHints: hints,
    };
  }
}

/**
 * Groq — OpenAI-compatible gateway. Adds an independent LLM link to the
 * chain so an Agnes outage (rate-limit, quota, DNS) can be bypassed before
 * falling through to the internal engine.
 *
 * Verified 2026-10-24: key authenticated, /v1/models catalogue OK,
 * real completion on "openai/gpt-oss-20b".
 */
class GroqProvider implements AIProvider {
  name = "groq";
  private apiUrl = "https://api.groq.com/openai/v1/chat/completions";
  private model: string;
  private apiKey: string;
  private timeoutMs: number;
  private lastFinishReason = "";

  getLastFinishReason(): string {
    return this.lastFinishReason;
  }

  constructor(apiKey: string) {
    this.apiKey = apiKey;
    this.model = process.env.GROQ_MODEL || "openai/gpt-oss-20b";
    this.apiUrl = process.env.GROQ_API_URL || this.apiUrl;
    this.timeoutMs = Number(process.env.GROQ_TIMEOUT_MS || 240000);
  }

  private prepareMessages(messages: AIChatMessage[]): AIChatMessage[] {
    const systemPrompts = messages
      .filter((m) => m.role === "system" || m.role === "developer")
      .map((m) => m.content.trim())
      .filter(Boolean);
    const combinedSystem = systemPrompts.join("\n\n");
    const rest = messages.filter((m) => m.role !== "system" && m.role !== "developer");
    return combinedSystem ? [{ role: "system", content: combinedSystem }, ...rest] : rest;
  }

  private async callGroq(messages: AIChatMessage[]): Promise<string> {
    const res = await llmFetch("groq", this.apiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model: this.model,
        messages: messages.map((m) => ({
          role: m.role,
          content: toOpenAIContent(m.content, m.images),
        })),
        max_tokens: MAX_OUTPUT_TOKENS,
        temperature: REPLY_TEMPERATURE,
      }),
      signal: AbortSignal.timeout(this.timeoutMs),
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(`Groq error: ${res.status} ${text.slice(0, 200)}`);
    }

    const data = await res.json();
    this.lastFinishReason = String(data?.choices?.[0]?.finish_reason ?? "");
    const text = data?.choices?.[0]?.message?.content;
    if (!text || !text.trim()) throw new Error("Empty Groq response");
    return text;
  }

  async chat(messages: AIChatMessage[]): Promise<string> {
    if (!this.apiKey) throw new Error("Missing Groq API key");
    return this.callGroq(this.prepareMessages(messages));
  }

  async *chatStream(messages: AIChatMessage[]): AsyncGenerator<string> {
    if (!this.apiKey) throw new Error("Missing Groq API key");
    this.lastFinishReason = "";
    const enriched = this.prepareMessages(messages);
    const res = await llmFetch("groq", this.apiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model: this.model,
        messages: enriched.map((m) => ({
          role: m.role,
          content: toOpenAIContent(m.content, m.images),
        })),
        max_tokens: MAX_OUTPUT_TOKENS,
        temperature: REPLY_TEMPERATURE,
        stream: true,
      }),
      signal: AbortSignal.timeout(this.timeoutMs),
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(`Groq stream error: ${res.status} ${text.slice(0, 200)}`);
    }

    for await (const event of sseEvents(res)) {
      const finish = event?.choices?.[0]?.finish_reason;
      if (finish) this.lastFinishReason = String(finish);
      const chunk = event?.choices?.[0]?.delta?.content;
      if (typeof chunk === "string" && chunk) yield chunk;
    }
  }

  async search(query: string): Promise<AISearchResponse> {
    if (!this.apiKey) throw new Error("Missing Groq API key");
    // Groq has no web search of its own — delegate to the internal engine.
    const internal = new InternalProvider();
    return internal.search(query);
  }
}

/**
 * Output ceiling for the free-tier fallbacks. Their free plans cap completion
 * tokens far below the paid links (8K on most), and an over-limit request is
 * rejected with a 400 instead of being clamped — so this stays a separate,
 * env-overridable ceiling.
 */
function freeLlmMaxOutputTokens(): number {
  return Number(process.env.FREE_LLM_MAX_OUTPUT_TOKENS) || Math.min(MAX_OUTPUT_TOKENS, 8192);
}

/**
 * One transport for every OpenAI-compatible free-tier provider listed in
 * `free-llm-providers.ts` (source: awesome-free-llm-apis). Swapping providers
 * is a registry edit, not a new class: base URL, key and model id are the only
 * things that differ between them.
 *
 * A keyless provider (LLM7.io, OVHcloud anonymous) sends no Authorization
 * header at all; a keyed one that somehow arrives without a key is never
 * registered in the first place, so this class does not special-case missing
 * keys beyond that.
 */
class OpenAICompatProvider implements AIProvider {
  readonly name: string;
  private apiUrl: string;
  private model: string;
  private apiKey: string;
  /** Header style for the key; see FreeLlmProviderSpec.authScheme. */
  private authScheme: FreeLlmProviderSpec["authScheme"];
  private timeoutMs: number;
  private label: string;
  private lastFinishReason = "";

  getLastFinishReason(): string {
    return this.lastFinishReason;
  }

  constructor(
    spec: FreeLlmProviderSpec,
    apiKey: string,
    opts: { name?: string; model?: string } = {},
  ) {
    // `opts` registers a SECOND lane on the same provider/key under a
    // different model (owner 2026-11-18: the Model Quad runs "2 free models
    // from nvidia … wire the same nvidia key for those 2").
    this.name = opts.name ?? spec.name;
    this.label = spec.label;
    this.apiKey = apiKey;
    this.authScheme = spec.authScheme;
    this.apiUrl = chatCompletionsUrl(spec);
    this.model =
      opts.model ?? (process.env[spec.modelEnv] || spec.defaultModel).trim();
    // 240s (not 120s) to match Agnes/Groq/Cloudflare and QUAD_LANE_TIMEOUT_MS:
    // the free-NIM models that answer deep prompts are SLOW (nemotron/gemma run
    // ~60-120s on a full owner-depth quad context) and a 120s transport abort
    // killed them at exactly ~119s. The chat chain still bounds each link via
    // its own withDeadline cap, so this only gives slow-but-working models their
    // full budget when a route calls them directly (the Model Quad).
    this.timeoutMs =
      Number(process.env.FREE_LLM_TIMEOUT_MS || process.env[spec.timeoutEnv]) || 240000;
  }

  private headers(): Record<string, string> {
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    // Keyless providers reject an empty bearer token — omit the header.
    if (this.apiKey) headers.Authorization = `Bearer ${this.apiKey}`;
    return headers;
  }

  private prepareMessages(messages: AIChatMessage[]): AIChatMessage[] {
    const systemPrompts = messages
      .filter((m) => m.role === "system" || m.role === "developer")
      .map((m) => m.content.trim())
      .filter(Boolean);
    const combinedSystem = systemPrompts.join("\n\n");
    const rest = messages.filter((m) => m.role !== "system" && m.role !== "developer");
    return combinedSystem ? [{ role: "system", content: combinedSystem }, ...rest] : rest;
  }

  private requestPayload(messages: AIChatMessage[], stream: boolean): string {
    return JSON.stringify({
      model: this.model,
      messages: messages.map((m) => ({
        role: m.role,
        content: toOpenAIContent(m.content, m.images),
      })),
      max_tokens: freeLlmMaxOutputTokens(),
      ...(stream && this.name === "nvidia-2" && this.model.startsWith("nvidia/nemotron-3.5-lightning")
        ? { chat_template_kwargs: { enable_thinking: false } }
        : {}),
      temperature: REPLY_TEMPERATURE,
      stream,
    });
  }

  async chat(messages: AIChatMessage[]): Promise<string> {
    const res = await llmFetch(this.name.replace(/-\d+$/, ""), this.apiUrl, {
      method: "POST",
      headers: this.headers(),
      body: this.requestPayload(this.prepareMessages(messages), false),
      signal: AbortSignal.timeout(this.timeoutMs),
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(`${this.label} error: ${res.status} ${text.slice(0, 200)}`);
    }

    const data = await res.json();
    this.lastFinishReason = String(data?.choices?.[0]?.finish_reason ?? "");
    const text = data?.choices?.[0]?.message?.content;
    if (!text || !String(text).trim()) throw new Error(`Empty ${this.label} response`);
    return String(text);
  }

  async *chatStream(messages: AIChatMessage[], signal?: AbortSignal): AsyncGenerator<string> {
    this.lastFinishReason = "";
    const res = await llmFetch(this.name.replace(/-\d+$/, ""), this.apiUrl, {
      method: "POST",
      headers: this.headers(),
      body: this.requestPayload(this.prepareMessages(messages), true),
      signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(this.timeoutMs)]) : AbortSignal.timeout(this.timeoutMs),
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(`${this.label} stream error: ${res.status} ${text.slice(0, 200)}`);
    }

    for await (const event of sseEvents(res)) {
      const finish = event?.choices?.[0]?.finish_reason;
      if (finish) this.lastFinishReason = String(finish);
      const chunk = event?.choices?.[0]?.delta?.content;
      if (typeof chunk === "string" && chunk) yield chunk;
    }
  }

  async search(query: string): Promise<AISearchResponse> {
    // None of these providers has a web-search product of its own — delegate
    // to the internal engine, mirroring the Groq/Cloudflare contract.
    const internal = new InternalProvider();
    return internal.search(query);
  }
}

/**
 * Reject when `promise` does not settle within `ms` — one link of the
 * sequential provider chain must not eat the whole chain budget.
 */
/**
 * Cloudflare Workers AI provider (OpenAI-compatible REST at
 * /client/v4/accounts/{account}/ai/v1/chat/completions). Reuses the
 * Cloudflare account the R2 overflow layer already uses, so the key is
 * the account-scoped cfut_ token and the account id rides R2_ACCOUNT_ID
 * (or CF_ACCOUNT_ID to override). Streams OpenAI-style SSE chunks,
 * reusing the shared sseEvents reader; web search delegates to the
 * internal engine, mirroring the GroqProvider contract.
 */
class CloudflareProvider implements AIProvider {
  name = "cloudflare";
  private apiUrl: string;
  private model: string;
  private apiKey: string;
  private timeoutMs: number;
  private lastFinishReason = "";

  getLastFinishReason(): string {
    return this.lastFinishReason;
  }

  constructor(apiKey: string) {
    this.apiKey = apiKey;
    this.model = process.env.CF_MODEL || "@cf/openai/gpt-oss-20b";
    const account = (
      process.env.CF_ACCOUNT_ID || process.env.R2_ACCOUNT_ID || ""
    ).trim();
    this.apiUrl =
      process.env.CF_AI_URL ||
      `https://api.cloudflare.com/client/v4/accounts/${account}/ai/v1/chat/completions`;
    this.timeoutMs = Number(process.env.CF_TIMEOUT_MS || 240000);
  }

  private prepareMessages(messages: AIChatMessage[]): AIChatMessage[] {
    const systemPrompts = messages
      .filter((m) => m.role === "system" || m.role === "developer")
      .map((m) => m.content.trim())
      .filter(Boolean);
    const combinedSystem = systemPrompts.join("\n\n");
    const rest = messages.filter((m) => m.role !== "system" && m.role !== "developer");
    return combinedSystem ? [{ role: "system", content: combinedSystem }, ...rest] : rest;
  }

  private requestPayload(messages: AIChatMessage[], stream: boolean) {
    return JSON.stringify({
      model: this.model,
      messages: messages.map((m) => ({
        role: m.role,
        content: toOpenAIContent(m.content, m.images),
      })),
      max_tokens: MAX_OUTPUT_TOKENS,
      temperature: REPLY_TEMPERATURE,
      stream,
    });
  }

  private headers() {
    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${this.apiKey}`,
    };
  }

  async chat(messages: AIChatMessage[]): Promise<string> {
    if (!this.apiKey) throw new Error("Missing Cloudflare API key");
    const res = await llmFetch("cloudflare", this.apiUrl, {
      method: "POST",
      headers: this.headers(),
      body: this.requestPayload(this.prepareMessages(messages), false),
      signal: AbortSignal.timeout(this.timeoutMs),
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(`Cloudflare error: ${res.status} ${text.slice(0, 200)}`);
    }

    const data = await res.json();
    this.lastFinishReason = String(data?.choices?.[0]?.finish_reason ?? "");
    const text = data?.choices?.[0]?.message?.content;
    if (!text || !text.trim()) throw new Error("Empty Cloudflare response");
    return text;
  }

  async *chatStream(messages: AIChatMessage[]): AsyncGenerator<string> {
    if (!this.apiKey) throw new Error("Missing Cloudflare API key");
    this.lastFinishReason = "";
    const res = await llmFetch("cloudflare", this.apiUrl, {
      method: "POST",
      headers: this.headers(),
      body: this.requestPayload(this.prepareMessages(messages), true),
      signal: AbortSignal.timeout(this.timeoutMs),
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(`Cloudflare stream error: ${res.status} ${text.slice(0, 200)}`);
    }

    for await (const event of sseEvents(res)) {
      const finish = event?.choices?.[0]?.finish_reason;
      if (finish) this.lastFinishReason = String(finish);
      const chunk = event?.choices?.[0]?.delta?.content;
      if (typeof chunk === "string" && chunk) yield chunk;
    }
  }

  async search(query: string): Promise<AISearchResponse> {
    if (!this.apiKey) throw new Error("Missing Cloudflare API key");
    // Workers AI has no web search of its own — delegate to the internal
    // engine, mirroring the GroqProvider contract.
    const internal = new InternalProvider();
    return internal.search(query);
  }
}


/**
 * Cerebras — Ultra-fast inference engine (2,000+ tokens/sec) via OpenAI-compatible
 * completions. Optimal for structured JSON generation (quizzes) and high-speed
 * step-by-step mathematical reasoning.
 */
class CerebrasProvider implements AIProvider {
  name = "cerebras";
  private apiUrl = "https://api.cerebras.ai/v1/chat/completions";
  private model: string;
  private apiKey: string;
  private timeoutMs: number;
  private lastFinishReason = "";

  getLastFinishReason(): string {
    return this.lastFinishReason;
  }

  constructor(apiKey: string) {
    this.apiKey = apiKey;
    this.model = process.env.CEREBRAS_MODEL || "qwen-3.8-27b";
    this.apiUrl = process.env.CEREBRAS_API_URL || this.apiUrl;
    this.timeoutMs = Number(process.env.CEREBRAS_TIMEOUT_MS || 60000);
  }

  private prepareMessages(messages: AIChatMessage[]): AIChatMessage[] {
    const systemPrompts = messages
      .filter((m) => m.role === "system" || m.role === "developer")
      .map((m) => m.content.trim())
      .filter(Boolean);
    const combinedSystem = systemPrompts.join("\n\n");
    const rest = messages.filter((m) => m.role !== "system" && m.role !== "developer");
    return combinedSystem ? [{ role: "system", content: combinedSystem }, ...rest] : rest;
  }

  private async callCerebras(messages: AIChatMessage[]): Promise<string> {
    const res = await llmFetch("cerebras", this.apiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model: this.model,
        messages: messages.map((m) => ({
          role: m.role,
          content: toOpenAIContent(m.content, m.images),
        })),
        max_tokens: MAX_OUTPUT_TOKENS,
        temperature: REPLY_TEMPERATURE,
      }),
      signal: AbortSignal.timeout(this.timeoutMs),
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(`Cerebras error: ${res.status} ${text.slice(0, 200)}`);
    }

    const data = await res.json();
    this.lastFinishReason = String(data?.choices?.[0]?.finish_reason ?? "");
    const text = data?.choices?.[0]?.message?.content;
    if (!text || !text.trim()) throw new Error("Empty Cerebras response");
    return text;
  }

  async chat(messages: AIChatMessage[]): Promise<string> {
    if (!this.apiKey) throw new Error("Missing Cerebras API key");
    return this.callCerebras(this.prepareMessages(messages));
  }

  async *chatStream(messages: AIChatMessage[]): AsyncGenerator<string> {
    if (!this.apiKey) throw new Error("Missing Cerebras API key");
    this.lastFinishReason = "";
    const enriched = this.prepareMessages(messages);
    const res = await llmFetch("cerebras", this.apiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model: this.model,
        messages: enriched.map((m) => ({
          role: m.role,
          content: toOpenAIContent(m.content, m.images),
        })),
        max_tokens: MAX_OUTPUT_TOKENS,
        temperature: REPLY_TEMPERATURE,
        stream: true,
      }),
      signal: AbortSignal.timeout(this.timeoutMs),
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(`Cerebras stream error: ${res.status} ${text.slice(0, 200)}`);
    }

    for await (const event of sseEvents(res)) {
      const finish = event?.choices?.[0]?.finish_reason;
      if (finish) this.lastFinishReason = String(finish);
      const chunk = event?.choices?.[0]?.delta?.content;
      if (typeof chunk === "string" && chunk) yield chunk;
    }
  }

  async search(query: string): Promise<AISearchResponse> {
    if (!this.apiKey) throw new Error("Missing Cerebras API key");
    const internal = new InternalProvider();
    return internal.search(query);
  }
}

/**
 * Google Gemini — Native REST API with multimodal vision support, massive context,
 * and deep curriculum synthesis capabilities.
 */
class GeminiProvider implements AIProvider {
  name = "gemini";
  private model: string;
  /** Other free Flash models to try when `model` is 503ing (see modelChain). */
  private fallbackModels: string[];
  private apiKey: string;
  private timeoutMs: number;
  private temperature: number;
  private lastFinishReason = "";

  getLastFinishReason(): string {
    return this.lastFinishReason;
  }

  /**
   * `opts.name` lets the Diagram Hub own a SECOND Gemini transport with its own
   * free key + model, so `lastAnsweredBy` stays truthful and the dedicated lane
   * never joins the ordinary chat chain. Low temperature keeps SVG labels exact.
   */
  constructor(
    apiKey: string,
    opts: { name?: string; model?: string; temperature?: number; fallbackModels?: string[] } = {},
  ) {
    this.name = opts.name ?? "gemini";
    this.apiKey = apiKey;
    this.model = opts.model ?? (process.env.GEMINI_MODEL || DEFAULT_FREE_GEMINI_MODEL);
    this.fallbackModels = opts.fallbackModels ?? getGeminiModelFallbacks(this.model);
    this.temperature = opts.temperature ?? REPLY_TEMPERATURE;
    // 45s per ATTEMPT (not per call): the chain may try several free models, so
    // a congestion timeout must hand over quickly instead of spending the whole
    // request budget on one 503ing id.
    this.timeoutMs = Number(process.env.GEMINI_TIMEOUT_MS || 45000);
  }

  /**
   * Models to try, in order (primary first). The free tier overloads one Flash
   * id at a time — Google answers 503 "experiencing high demand" for that id
   * while a sibling answers fine — so a single pinned model is a single point
   * of failure. Walking this chain turns a dead lane into a working one.
   */
  private modelChain(): string[] {
    return [this.model, ...this.fallbackModels].filter(
      (model, i, all) => Boolean(model) && all.indexOf(model) === i,
    );
  }

  /**
   * True for the failures that mean "this MODEL is unavailable right now"
   * (503 high demand, 429 quota, a timeout, or a 404 for a retired id) — the
   * only kind worth retrying on a sibling model. A bad key or a malformed
   * request fails fast instead of burning the whole chain.
   */
  private static isModelUnavailable(err: unknown): boolean {
    const message = err instanceof Error ? err.message : String(err);
    return /\b(404|429|503)\b|high demand|overloaded|unavailable|aborted|timeout/i.test(message);
  }

  /** One generateContent attempt against ONE model id. */
  private async generateOnce(model: string, payload: unknown): Promise<string> {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${this.apiKey}`;
    const res = await llmFetch("gemini", url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(this.timeoutMs),
    }, { model });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(`Gemini error: ${res.status} ${text.slice(0, 200)}`);
    }

    const data = await res.json();
    if (data && data.error) {
      throw new Error(`Gemini error: ${data.error.message || JSON.stringify(data.error)}`);
    }
    const candidate = data && data.candidates && data.candidates[0];
    const finish = candidate && candidate.finishReason;
    this.lastFinishReason = finish === "MAX_TOKENS" ? "length" : String(finish || "");
    const text = candidate && candidate.content && candidate.content.parts
      ? (candidate.content.parts as Array<{ text?: string }>).map((p) => p.text || "").join("")
      : "";
    if (!text || !text.trim()) throw new Error("Empty Gemini response");
    return text;
  }

  async chat(messages: AIChatMessage[]): Promise<string> {
    if (!this.apiKey) throw new Error("Missing Gemini API key");
    const payload = this.buildGeminiPayload(messages);
    let lastError: unknown = null;
    for (const model of this.modelChain()) {
      try {
        const text = await this.generateOnce(model, payload);
        // Remember the model that actually answered, so later calls start there
        // instead of re-discovering the outage on every request.
        this.model = model;
        return text;
      } catch (err) {
        lastError = err;
        if (!GeminiProvider.isModelUnavailable(err)) throw err;
        console.warn(
          `[AI] gemini model "${model}" unavailable, trying next free model:`,
          err instanceof Error ? err.message.slice(0, 120) : err,
        );
      }
    }
    throw lastError instanceof Error ? lastError : new Error("Gemini error: no free model answered");
  }

  async *chatStream(messages: AIChatMessage[]): AsyncGenerator<string> {
    if (!this.apiKey) throw new Error("Missing Gemini API key");
    this.lastFinishReason = "";
    const payload = this.buildGeminiPayload(messages);
    let lastError: unknown = null;

    for (const model of this.modelChain()) {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:streamGenerateContent?alt=sse&key=${this.apiKey}`;
      let res: Response;
      try {
        res = await llmFetch("gemini", url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
          signal: AbortSignal.timeout(this.timeoutMs),
        }, { model });
      } catch (err) {
        lastError = err;
        if (!GeminiProvider.isModelUnavailable(err)) throw err;
        continue;
      }

      if (!res.ok) {
        const text = await res.text();
        lastError = new Error(`Gemini stream error: ${res.status} ${text.slice(0, 200)}`);
        if (!GeminiProvider.isModelUnavailable(lastError)) throw lastError;
        continue;
      }

      this.model = model;
      for await (const event of sseEvents(res)) {
        const candidate = event && event.candidates && event.candidates[0];
        const finish = candidate && candidate.finishReason;
        if (finish) {
          this.lastFinishReason = finish === "MAX_TOKENS" ? "length" : String(finish);
        }
        const parts = candidate && candidate.content && candidate.content.parts;
        if (Array.isArray(parts)) {
          for (const p of parts) {
            if (typeof p.text === "string" && p.text) {
              yield p.text;
            }
          }
        }
      }
      return;
    }

    throw lastError instanceof Error ? lastError : new Error("Gemini stream error: no free model answered");
  }

  private buildGeminiPayload(messages: AIChatMessage[]) {
    const systemPrompts = messages
      .filter((m) => m.role === "system" || m.role === "developer")
      .map((m) => m.content.trim())
      .filter(Boolean);
    const combinedSystem = systemPrompts.join("\n\n");
    const rawContents: Array<{ role: string; parts: any[] }> = [];

    for (const m of messages) {
      if (m.role === "system" || m.role === "developer") continue;
      const role = m.role === "assistant" ? "model" : "user";
      const parts: any[] = [];

      if (m.content) {
        parts.push({ text: m.content });
      }

      if (m.images && Array.isArray(m.images)) {
        for (const img of m.images) {
          const parsed = parseDataUrl(img);
          if (parsed) {
            parts.push({
              inlineData: {
                mimeType: parsed.mimeType,
                data: parsed.data,
              },
            });
          }
        }
      }

      if (parts.length > 0) {
        rawContents.push({ role, parts });
      }
    }

    // Merge consecutive messages with the same role (Gemini requires alternating user/model turns)
    const contents: Array<{ role: string; parts: any[] }> = [];
    for (const entry of rawContents) {
      const prev = contents[contents.length - 1];
      if (prev && prev.role === entry.role) {
        prev.parts.push(...entry.parts);
      } else {
        contents.push({ role: entry.role, parts: [...entry.parts] });
      }
    }

    // First turn in Gemini multi-turn must be from the user
    if (contents.length > 0 && contents[0].role === "model") {
      contents.unshift({ role: "user", parts: [{ text: "Hello" }] });
    } else if (contents.length === 0) {
      contents.push({ role: "user", parts: [{ text: "Hello" }] });
    }

    const payload: {
      contents: any[];
      generationConfig: { maxOutputTokens: number; temperature: number };
      systemInstruction?: { parts: Array<{ text: string }> };
    } = {
      contents,
      generationConfig: {
        maxOutputTokens: MAX_OUTPUT_TOKENS,
        temperature: this.temperature,
      },
    };

    if (combinedSystem) {
      payload.systemInstruction = {
        parts: [{ text: combinedSystem }],
      };
    }

    return payload;
  }

  async search(query: string): Promise<AISearchResponse> {
    if (!this.apiKey) throw new Error("Missing Gemini API key");
    const internal = new InternalProvider();
    return internal.search(query);
  }
}

function withDeadline<T>(promise: Promise<T>, ms: number): Promise<T> {
  return Promise.race([
    promise,
    new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error(`timeout after ${ms}ms`)), ms)
    ),
  ]);
}

/**
 * Read an SSE response body and yield every parsed JSON event. One shared
 * reader for every streaming transport (the OpenAI-compatible SSE responses
 * from Agnes, both chat and search): OpenAI-family servers separate events
 * with blank lines, and the blank-line split handles the merged case too.
 */
async function* sseEvents(res: Response): AsyncGenerator<any> {
  if (!res.body) return;
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";
    for (const line of lines) {
      const t = line.trim();
      if (!t.startsWith("data:")) continue;
      const data = t.slice(5).trim();
      if (!data || data === "[DONE]") continue;
      try {
        yield JSON.parse(data);
      } catch {
        // A partial event: the remainder arrives on the next read.
      }
    }
  }
  if (buffer.trim()) {
    const t = buffer.trim();
    if (t.startsWith("data:")) {
      const data = t.slice(5).trim();
      if (data && data !== "[DONE]") {
        try {
          yield JSON.parse(data);
        } catch {
          // ignore
        }
      }
    }
  }
}

export class AIService {
  private providers: Map<string, AIProvider> = new Map();
  private defaultProvider: string = "internal";
  /** Name of the provider that answered the most recent chat() call. */
  private lastAnsweredBy: string = "internal";

  /**
   * Ordered LLM chain (owner policy 2026-09-26): Agnes answers FIRST,
   * and the internal engine is always the last resort. Override
   * the order with AI_CHAIN_ORDER (comma-separated provider names).
   */
  private chainProviders(): AIProvider[] {
    // Primary: Agnes 3.0 Flash (`AGNES_API_KEY`, apihub.agnes-ai.com/v1).
    // Automatic fallbacks on 429, timeout, or 5xx: NVIDIA NIM (`NVIDIA_API_KEY`),
    // Google AI Studio (`GEMINI_API_KEY`), then remaining configured/free links.
    const defaultOrder = "agnes,nvidia,gemini,groq,cerebras,zai,cloudflare";
    const envOrder = process.env.AI_CHAIN_ORDER?.trim();
    const configured = (envOrder || defaultOrder)
      .split(",")
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);
    const ordered = configured.filter((n) => this.providers.has(n));
    if (
      !envOrder &&
      process.env.AI_DEFAULT_PROVIDER &&
      this.defaultProvider !== "internal" &&
      this.providers.has(this.defaultProvider)
    ) {
      const idx = ordered.indexOf(this.defaultProvider);
      if (idx > 0) ordered.splice(idx, 1);
      if (idx !== 0) ordered.unshift(this.defaultProvider);
    }
    if (ordered.length === 0 && this.defaultProvider && this.defaultProvider !== "internal" && this.providers.has(this.defaultProvider)) {
      ordered.push(this.defaultProvider);
    } else if (ordered.length === 0 && this.providers.has("agnes")) {
      ordered.push("agnes");
    }
    // Free-tier fallbacks (awesome-free-llm-apis) never jump the owner's order:
    // they sit after every explicitly ordered link and BEFORE the internal
    // keyword engine, which stays the last resort.
    const freeLinks = FREE_LLM_PROVIDERS.map((spec) => spec.name)
      .filter((name) => this.providers.has(name) && !ordered.includes(name))
      // Registry order is catalogue order. Rank by measured reliability so a
      // throttled keyless lane cannot burn an attempt ahead of a healthy one.
      .sort((a, b) => freeLlmRank(a) - freeLlmRank(b));
    if (freeLinks.length > 0) {
      const internalAt = ordered.indexOf("internal");
      if (internalAt >= 0) ordered.splice(internalAt, 0, ...freeLinks);
      else ordered.push(...freeLinks);
    }
    return ordered.map((n) => this.providers.get(n)!);
  }

  constructor() {
    this.providers.set("internal", new InternalProvider());

    // Keys come from the central resolver (plan.md §12) — one place reads
    // the git-ignored env files, values are never logged. Every provider keeps
    // its own key so each AI work type runs in its own lane (owner 2026-10-25:
    // "one api key for one type … so no delays in work").
    const agnesKey = getAgnesKey();
    const groqKey = getGroqKey();
    const cerebrasKey = getCerebrasKey();
    const geminiKey = getGeminiKey();
    const defaultProvider = (
      process.env.AI_DEFAULT_PROVIDER ?? process.env.AI_PROVIDER
    )?.toLowerCase();

    if (agnesKey) {
      this.providers.set("agnes", new AgnesProvider(agnesKey));
      // The Model Quad's SECOND Agnes lane (owner 2026-11-18: "two with
      // agnes"): same key, a second gateway model (AGNES_MODEL_2, default
      // agnes-2.5-flash). Live-verified 2026-11-18 against the gateway: the
      // pro slugs (agnes-2.5-pro / -beta / -alpha) return 403
      // "insufficient_user_quota" on a zero-balance key — 2.5 Flash is the
      // second model this key actually answers with. Registered OUTSIDE
      // AI_CHAIN_ORDER, so it answers ONLY when a route names it explicitly
      // (POST /api/ai/quad) — never an ordinary tutor chat turn.
      this.providers.set(
        "agnes-2",
        new AgnesProvider(agnesKey, {
          name: "agnes-2",
          model: process.env.AGNES_MODEL_2 || "agnes-2.5-flash",
        }),
      );
    }
    if (groqKey) this.providers.set("groq", new GroqProvider(groqKey));
    if (cerebrasKey) this.providers.set("cerebras", new CerebrasProvider(cerebrasKey));
    if (geminiKey) this.providers.set("gemini", new GeminiProvider(geminiKey));

    // Diagram Hub: its OWN free Google AI Studio key + free-tier Flash model.
    // Registered outside AI_CHAIN_ORDER, so it answers ONLY when /api/ai
    // explicitly asks for the diagram lane — never an ordinary tutor chat.
    const diagramKey = getDiagramHubKey();
    if (diagramKey) {
      this.providers.set(
        DIAGRAM_HUB_PROVIDER,
        new GeminiProvider(diagramKey, {
          name: DIAGRAM_HUB_PROVIDER,
          model: getDiagramHubModel(),
          temperature: 0.2,
        }),
      );
    }

    const cfKey = getCloudflareAiKey();
    if (cfKey && this.hasCfAccount())
      this.providers.set("cloudflare", new CloudflareProvider(cfKey));

    // Free-tier fallbacks — one OpenAI-compatible transport, one registry
    // entry per provider. LLM7.io and OVHcloud register even with no LLM key
    // at all (free anonymous tiers); FREE_LLM_DISABLED=1 keeps the pool out.
    for (const { spec, apiKey } of configuredFreeLlmProviders()) {
      this.providers.set(spec.name, new OpenAICompatProvider(spec, apiKey));
      // The Model Quad's SECOND NVIDIA lane (owner 2026-11-18: "keep 2 free
      // models from nvidia and call both from same key — wire it to 2
      // place"): the SAME NVIDIA key on a second free NIM model (NVIDIA_MODEL_2).
      // Best free NIM models through this key, live-verified 2026-12-08:
      //   · nvidia/nemotron-3-ultra-550b-a55b — flagship, real prose (lane 1)
      //   · nvidia/nemotron-3.5-lightning-30b-a3b — fast, real prose (lane 2,
      //     200 + content on two probes; the earlier 3.5-* null-content warning
      //     no longer applies to this id)
      // google/gemma-4-31b-it is RETIRED (HTTP 410 Gone, verified 2026-12-08;
      // google/gemma-3-12b-it 404s despite listing) — the previous lane-2 pick
      // could no longer answer at all. mistralai/mistral-large-4-1t-a52b and
      // minimaxai/minimax-m3.1-flash also answer 200 with content if
      // NVIDIA_MODEL_2 needs an alternative.
      // Quad-only: registered outside AI_CHAIN_ORDER, so it answers ONLY
      // when a route names it explicitly (POST /api/ai/quad).
      if (spec.name === "nvidia") {
        this.providers.set(
          "nvidia-2",
          new OpenAICompatProvider(spec, apiKey, {
            name: "nvidia-2",
            model: process.env.NVIDIA_MODEL_2 || "nvidia/nemotron-3.5-lightning-30b-a3b",
          }),
        );
        this.providers.set(
          "nvidia-3",
          new OpenAICompatProvider(spec, apiKey, {
            name: "nvidia-3",
            model: process.env.NVIDIA_MODEL_3 || "mistralai/mistral-large-4-1t-a52b",
          }),
        );
      }
    }

    if (defaultProvider && this.providers.has(defaultProvider)) {
      this.defaultProvider = defaultProvider;
    } else if (agnesKey) {
      this.defaultProvider = "agnes";
    } else if (this.providers.has("nvidia")) {
      this.defaultProvider = "nvidia";
    } else if (geminiKey) {
      this.defaultProvider = "gemini";
    } else if (groqKey) {
      this.defaultProvider = "groq";
    } else if (cerebrasKey) {
      this.defaultProvider = "cerebras";
    } else if (cfKey && this.hasCfAccount()) {
      this.defaultProvider = "cloudflare";
    }
  }

  /**
   * Cloudflare's REST path needs an account id; it defaults to the R2
   * account so one account drives both layers. Without either, the
   * provider is skipped instead of building a bare URL.
   */
  private hasCfAccount(): boolean {
    return Boolean(getCloudflareAccountId());
  }

  getProviders(): string[] {
    return Array.from(this.providers.keys());
  }

  getDefaultProvider(): string {
    // The provider that answers by default is the FIRST link of the owner's
    // chain (agnes) — not the legacy AI_DEFAULT_PROVIDER env value, which the
    // chain no longer consults.
    return this.chainProviders()[0]?.name ?? "internal";
  }

  /** Provider that actually produced the last chat reply (truthful label). */
  getLastAnsweredBy(): string {
    return this.lastAnsweredBy;
  }

  /**
   * The transport's own verdict on the last call — "length" means the provider
   * ran out of output room mid-answer. Empty when the transport cannot report
   * it, in which case detectTruncation() falls back to reading the text.
   */
  getLastFinishReason(): string {
    const lastP = this.providers.get(this.lastAnsweredBy);
    if (lastP && "getLastFinishReason" in lastP && typeof lastP.getLastFinishReason === "function") {
      return (lastP as any).getLastFinishReason();
    }
    const agnes = this.providers.get("agnes");
    return agnes instanceof AgnesProvider ? agnes.getLastFinishReason() : "";
  }

  private resolve(providerName: string): AIProvider {
    return (
      this.providers.get(providerName.toLowerCase()) ??
      this.providers.get("internal")!
    );
  }

  /**
   * One provider attempt with no chain fallback — for community bot day-pool
   * rotation so a broken daily link does not consume the whole chain budget.
   */
  async tryChatProvider(providerName: string, messages: AIChatMessage[]): Promise<string | null> {
    try {
      return await this.runTryChatProvider(providerName, messages);
    } finally {
      await flushAiEvents();
    }
  }

  private async runTryChatProvider(providerName: string, messages: AIChatMessage[]): Promise<string | null> {
    const requested = providerName?.toLowerCase();
    if (!requested || requested === "internal" || requested === "auto" || !this.providers.has(requested)) {
      return null;
    }
    try {
      const text = await this.providers.get(requested)!.chat(messages);
      const trimmed = text?.trim();
      return trimmed ? trimmed : null;
    } catch (err) {
      console.warn(
        `[AI] tryChatProvider "${requested}" failed:`,
        err instanceof Error ? err.message : err,
      );
      return null;
    }
  }

  /**
   * Fan-out: every usable lane answers the SAME prompt in parallel, then ONE
   * synthesizer merges the drafts into a single answer.
   *
   * Owner 2026-11-21: "for that one prompt all models activated and do their
   * work and finally it is represented by one". The Diagram Hub knowledge pass
   * is the first caller: its brief is what the drawing reads, so it is worth
   * several independent reasoning attempts merged into one.
   *
   * Lanes run in parallel, so wall-clock is the SLOWEST lane, not the sum — so
   * the slowest lanes are left out on purpose (see SKIP). The synthesizer
   * defaults to the strongest reasoning lane (z.ai · glm-5.3-flash, owner
   * 2026-11-21: "wire it where most reasoning is needed"). Returns "" when every
   * lane failed — callers treat that as "no brief" and carry on.
   */
  async ensembleChat(
    messages: AIChatMessage[],
    opts: { timeoutMs?: number; synthesizer?: string; maxLanes?: number } = {},
  ): Promise<string> {
    try {
      return await this.runEnsembleChat(messages, opts);
    } finally {
      await flushAiEvents();
    }
  }

  private async runEnsembleChat(
    messages: AIChatMessage[],
    opts: { timeoutMs?: number; synthesizer?: string; maxLanes?: number },
  ): Promise<string> {
    // Left out because they cannot answer, or answer far too slowly to sit on a
    // student's critical path:
    //   internal      — keyword fallback, adds no reasoning
    //   diagram-hub   — itself a single Gemini lane, no need for a second vote
    //   deepai        — 403s (needs the app's signed proof headers)
    //   nvidia-2/agnes-2 — quad-only lanes, gemma-4-31b alone ran 127s once
    //   the EDITOR itself — drafting and merging at the same time rate-limited
    //     it (a 4.3s merge turned into an empty result), so it edits only.
    //   aion, llm7, ovh — FREE but metered: aion is 20K tokens/day and llm7's
    //     free allowance resets daily, so both run dry mid-day (both were 429 by
    //     the owner's own test). They stay good chat fallbacks; they just must
    //     not be load-bearing for a pass that is expected to work every time
    //     (owner 2026-11-21: "but i asked for free forever").
    const NOT_DURABLE = new Set(["aion", "llm7", "ovh"]);
    const editorName = (opts.synthesizer ?? "zai").toLowerCase();
    const SKIP = new Set([
      "internal",
      DIAGRAM_HUB_PROVIDER,
      "deepai",
      "nvidia-2",
      "nvidia-3",
      "agnes-2",
      editorName,
      ...NOT_DURABLE,
    ]);
    const laneNames = [...this.providers.keys()]
      .filter((n) => !SKIP.has(n))
      // Fastest lanes first, so a small maxLanes stays useful.
      .sort((a, b) => freeLlmRank(a) - freeLlmRank(b))
      // 6 lanes is enough independent reasoning for one brief; more only adds
      // latency, never quality (the merge flattens them anyway).
      .slice(0, opts.maxLanes ?? 6);
    // Pace versus depth, both measured (2026-11-21): on a real seven-line brief
    // the lanes split hard — openrouter 5.5s, kilo 32s, nvidia 43s. A fixed cap
    // either throws away good drafts or makes every turn wait for the slowest, so
    // the fan-out stops waiting as soon as a QUORUM has answered and only falls
    // back to this deadline when the lanes are all slow. Stragglers that land
    // during the merge are simply not needed.
    const deadlineMs = opts.timeoutMs ?? 30_000;
    const quorum = 2;
    const answers: Array<{ name: string; text: string }> = [];
    let signalQuorum: () => void = () => {};
    const quorumHit = new Promise<void>((resolve) => {
      signalQuorum = resolve;
    });

    const allLanes = Promise.all(
      laneNames.map(async (name) => {
        const provider = this.providers.get(name)!;
        // Per-lane ceiling well above the deadline: a slow lane keeps running so
        // its draft can still land while the merge is in flight.
        const timed = new Promise<string>((resolve) => setTimeout(() => resolve(""), deadlineMs * 2));
        try {
          const text = await Promise.race([provider.chat(messages), timed]);
          if (text && text.trim()) {
            answers.push({ name, text: text.trim() });
            if (answers.length >= quorum) signalQuorum();
          }
        } catch (err) {
          console.warn(
            `[ensemble] lane "${name}" failed:`,
            err instanceof Error ? err.message : err,
          );
        }
      }),
    );
    await Promise.race([
      allLanes,
      quorumHit,
      new Promise<void>((resolve) => setTimeout(resolve, deadlineMs)),
    ]);
    // Nothing yet: give the lanes one more short window before giving up.
    if (answers.length === 0) {
      await Promise.race([
        quorumHit,
        new Promise<void>((resolve) => setTimeout(resolve, deadlineMs / 2)),
      ]);
    }
    if (answers.length === 0) return "";
    if (answers.length === 1) {
      this.lastAnsweredBy = answers[0].name;
      return answers[0].text;
    }

    // Prefer the reasoning lane as editor, then any lane that actually answered.
    // A free reasoning lane throttles under burst, and one 429 must not cost the
    // whole merge (measured: it degraded every turn to a single raw draft).
    const editors: AIProvider[] = [];
    for (const n of [editorName, ...answers.map((a) => a.name)]) {
      const p = this.providers.get(n);
      if (p && !editors.includes(p)) editors.push(p);
    }
    // Merge the four RICHEST drafts, truncated. Six full drafts made the editor
    // pass alone take ~50s; four shortened ones keep the merge near 10s while
    // still drawing on the best attempts from different lanes.
    const drafts = [...answers]
      .sort((a, b) => b.text.length - a.text.length)
      .slice(0, 3)
      .map((a, i) => `--- DRAFT ${i + 1} (${a.name}) ---\n${a.text.slice(0, 1_200)}`)
      .join("\n\n");
    const merge: AIChatMessage[] = [
      ...messages,
      {
        role: "user",
        content: [
          `${answers.length} independent models answered the request above. Their drafts follow.`,
          "",
          drafts,
          "",
          "Merge them into ONE final answer that obeys the format the request demands exactly.",
          "Rules: keep every distinct correct fact, mechanism and numeric value any draft has; drop contradictions in favour of the most specific draft; never mention drafts, models or that a merge happened; cover every required field — a field present in any draft must appear in the final answer.",
        ].join("\n"),
      },
    ];
    // ONE shared budget for the whole merge, not one per editor: a per-editor
    // timeout multiplied by the fallback chain took a turn to 112s. Whatever is
    // left is what the next editor gets, and the drafts stand in past the limit.
    const mergeBudgetMs = opts.timeoutMs ?? 25_000;
    const mergeDeadline = Date.now() + mergeBudgetMs;
    for (const editor of editors) {
      const remaining = mergeDeadline - Date.now();
      if (remaining <= 0) break;
      try {
        const merged = (
          await Promise.race([
            editor.chat(merge),
            new Promise<string>((resolve) => setTimeout(() => resolve(""), remaining)),
          ])
        ).trim();
        if (merged) {
          this.lastAnsweredBy = editor.name;
          return merged;
        }
      } catch (err) {
        console.warn(
          `[ensemble] merge via "${editor.name}" failed:`,
          err instanceof Error ? err.message : err,
        );
      }
    }
    // Merge unavailable: the longest draft is the safest single stand-in.
    const best = answers.reduce((a, b) => (b.text.length > a.text.length ? b : a));
    this.lastAnsweredBy = best.name;
    return best.text;
  }

  async chat(providerName: string, messages: AIChatMessage[]): Promise<string> {
    try {
      return await this.runChat(providerName, messages);
    } finally {
      await flushAiEvents();
    }
  }

  private async runChat(providerName: string, messages: AIChatMessage[]): Promise<string> {
    const internal = this.providers.get("internal")!;

    // Explicit provider selection wins (Greptile review 2026-09-25): the race
    // previously ignored providerName, so a request for a specific provider could be
    // answered by agnes (or vice versa) while the API labelled it with the
    // requested name. Unselected/unknown names keep the race + fallback.
    const requested = providerName?.toLowerCase();
    if (
      requested &&
      requested !== "internal" &&
      requested !== "auto" &&
      this.providers.has(requested)
    ) {
      try {
        const text = await this.providers.get(requested)!.chat(messages);
        if (text && text.trim()) {
          this.lastAnsweredBy = requested;
          return text;
        }
      } catch (err) {
        console.warn(`[AI] selected provider "${requested}" failed:`, err instanceof Error ? err.message : err);
      }
      // Owner policy 2026-09-28: a failed explicit provider falls through to
      // the ordered chain (agnes first) — the internal engine never answers
      // chat while an LLM is configured.
    }

    const chain = this.chainProviders();
    if (chain.length === 0) {
      this.lastAnsweredBy = "internal";
      return internal.chat(messages);
    }

    // Sequential chain (owner policy): Agnes first. The previous
    // parallel race burned BOTH provider bills for one question and made
    // replies nondeterministic; the LAST LLM link gets the whole remaining
    // budget (free-tier models queue past any fixed cap).
    // 2-MINUTE ENVELOPE (owner policy 2026-09-28): a deep, conceptual answer
    // legitimately takes time to generate, so the chain may run up to ~115s
    // (+ up to 6s of professor web search ≈ 2 minutes end to end). Chat calls
    // go straight to the backend via NEXT_PUBLIC_API_URL (not through the
    // Next dev proxy), so nothing cuts the POST off before the budget is
    // spent; `apiFetch` applies no client-side timeout either.
    const GLOBAL_BUDGET_MS = Number(process.env.AI_CHAIN_BUDGET_MS) || 600000;
    const PER_PROVIDER_MS = Number(process.env.AI_PROVIDER_TIMEOUT_MS) || 120000;
    // Owner policy: Agnes is THE responder. It gets a much longer window than
    // the fallback so only a real failure/timeout (not mere slowness) moves
    // the chain on to internal.
    const PRIMARY_MS = Number(process.env.AI_PRIMARY_TIMEOUT_MS) || 540000;
    const started = Date.now();
    for (let i = 0; i < chain.length; i++) {
      const p = chain[i];
      const remaining = GLOBAL_BUDGET_MS - (Date.now() - started);
      if (remaining <= 0) break;
      const isLast = i === chain.length - 1;
      // 2026-09-30: the PRIMARY link now owns the ENTIRE remaining budget.
      //
      // This is the fix for "half knowledge". Previously the primary was capped
      // at PRIMARY_MS (100s) while the whole chain was capped at 115s, so a deep
      // answer that ran long was killed, the catch treated the timeout as a
      // provider FAILURE, and was handled accordingly.
      //
      // Now: primary gets everything. If it times out, the budget really is
      // spent, so the loop breaks and the student gets a retryable 504 with
      // their credit refunded — which is the honest outcome. A slow, complete
      // answer is never silently replaced by a terse one.
      const linkCap = i === 0 ? Math.max(PER_PROVIDER_MS, PRIMARY_MS) : PER_PROVIDER_MS;
      const cap = isLast ? remaining : Math.min(linkCap, remaining);
      try {
        const text = await withDeadline(p.chat(messages), cap);
        if (text && text.trim()) {
          console.info(
            `[AI] chat answered by "${p.name}" in ${Date.now() - started}ms`
          );
          this.lastAnsweredBy = p.name;
          return text;
        }
      } catch (err) {
        console.warn(
          `[AI] chain link "${p.name}" failed/timed out after ${cap}ms:`,
          err instanceof Error ? err.message : err
        );
      }
    }
    // Owner policy 2026-09-28: "Agnes replies to ALL, not the internal" —
    // when an LLM chain exists the internal engine never answers chat. Give
    // Agnes one short re-try with whatever budget remains, then surface a
    // retryable timeout: the API layer turns it into a human 504 and refunds
    // the credit instead of serving an internal-engine answer.
    const agnesRetry = chain.find((p) => p.name === "agnes");
    const retryBudget = GLOBAL_BUDGET_MS - (Date.now() - started);
    if (agnesRetry && retryBudget >= 4000) {
      try {
        const text = await withDeadline(
          agnesRetry.chat(messages),
          Math.min(retryBudget, 6000),
        );
        if (text && text.trim()) {
          console.info(`[AI] agnes retry answered in ${Date.now() - started}ms`);
          this.lastAnsweredBy = "agnes";
          return text;
        }
      } catch (err) {
        console.warn(
          `[AI] agnes retry failed:`,
          err instanceof Error ? err.message : err,
        );
      }
    }
    throw new Error("The AI timed out before answering — please try again in a moment.");
  }

  /**
   * Streaming chain (owner 2026-09-30): the provider that produces the FIRST
   * token owns the reply to the end — a cut reply is repaired by the caller's
   * truncation loop, never by swapping models mid-sentence. A provider that
   * produces NOTHING falls through to the next link, exactly like chat().
   */
  async *chatStream(
    providerName: string,
    messages: AIChatMessage[],
  ): AsyncGenerator<string> {
    try {
      yield* this.runChatStream(providerName, messages);
    } finally {
      await flushAiEvents();
    }
  }

  private async *runChatStream(
    providerName: string,
    messages: AIChatMessage[],
  ): AsyncGenerator<string> {
    const internal = this.providers.get("internal")!;
    const requested = providerName?.toLowerCase();

    if (
      requested &&
      requested !== "internal" &&
      requested !== "auto" &&
      this.providers.has(requested)
    ) {
      const p = this.providers.get(requested)!;
      let emitted = 0;
      try {
        for await (const chunk of p.chatStream(messages)) {
          emitted += chunk.length;
          yield chunk;
        }
        if (emitted > 0) {
          this.lastAnsweredBy = requested;
          return;
        }
      } catch (err) {
        console.warn(
          `[AI stream] selected provider "${requested}" failed:`,
          err instanceof Error ? err.message : err,
        );
      }
      // If ANY token reached the student, do not fall through to a second
      // provider: the chain's answers would print underneath the first.
      if (emitted > 0) return;
    }

    const chain = this.chainProviders();
    // Keep provider selection server-side. Only text study requests use the
    // short first-token budget. A long answer can continue after it starts.
    const study = (!requested || requested === "auto") && !messages.some(m => m.images?.length)
      && studyModeFor(messages);
    const preferred = study
      ? ["agnes", "nvidia-2"].map(name => this.providers.get(name)).filter((p): p is AIProvider => !!p)
      : [];
    const links = [...preferred, ...chain.filter(p => !preferred.includes(p))];
    if (!links.length) links.push(internal);
    for (const p of links) {
      let emitted = 0;
      const start = preferred.includes(p) ? new AbortController() : undefined;
      const timer = start ? setTimeout(() => start.abort(), 8000) : undefined;
      try {
        for await (const chunk of p.chatStream(messages, start?.signal)) {
          if (!emitted && !chunk.trim()) continue;
          if (!emitted) clearTimeout(timer);
          emitted += chunk.length;
          yield chunk;
        }
        if (emitted > 0) {
          this.lastAnsweredBy = p.name;
          return;
        }
      } catch (err) {
        // Already-streamed tokens are kept: the student is watching the
        // answer arrive, and a second provider's continuation would sit
        // under it. Truncation repair of a cut reply is the route's job.
        console.warn(
          `[AI stream] link "${p.name}" failed${emitted ? " mid-stream (tokens kept)" : ""}:`,
          err instanceof Error ? err.message : err,
        );
      } finally {
        clearTimeout(timer);
      }
      if (emitted > 0) return;
    }
    // Every link produced nothing: surface a generic failure; the route refunds
    // the credit and sends the SSE error event.
    throw new Error("All AI stream links failed");
  }

  async search(providerName: string, query: string): Promise<AISearchResponse> {
    try {
      return await this.runSearch(providerName, query);
    } finally {
      await flushAiEvents();
    }
  }

  private async runSearch(providerName: string, query: string): Promise<AISearchResponse> {
    const internal = this.providers.get("internal")!;

    const requested = providerName?.toLowerCase();
    if (
      requested &&
      requested !== "internal" &&
      requested !== "auto" &&
      this.providers.has(requested)
    ) {
      try {
        return await this.providers.get(requested)!.search(query);
      } catch (err) {
        console.warn(`[AI] selected provider "${requested}" search failed:`, err instanceof Error ? err.message : err);
      }
      return internal.search(query);
    }

    const chain = this.chainProviders();
    if (chain.length === 0) return internal.search(query);

    // Same sequential order as chat(): agnes → internal.
    const GLOBAL_BUDGET_MS = 25000;
    const PER_PROVIDER_MS = Number(process.env.AI_PROVIDER_TIMEOUT_MS) || 10000;
    const PRIMARY_MS = Number(process.env.AI_PRIMARY_TIMEOUT_MS) || 15000;
    const started = Date.now();
    for (let i = 0; i < chain.length; i++) {
      const p = chain[i];
      const remaining = GLOBAL_BUDGET_MS - (Date.now() - started);
      if (remaining <= 0) break;
      const isLast = i === chain.length - 1;
      const linkCap = i === 0 ? Math.max(PER_PROVIDER_MS, PRIMARY_MS) : PER_PROVIDER_MS;
      const cap = isLast ? remaining : Math.min(linkCap, remaining);
      try {
        const result = await withDeadline(p.search(query), cap);
        if (result) return result;
      } catch (err) {
        console.warn(
          `[AI] search chain link "${p.name}" failed/timed out after ${cap}ms:`,
          err instanceof Error ? err.message : err
        );
      }
    }
    return internal.search(query);
  }
}

export function createAIService(): AIService {
  return new AIService();
}

/**
 * Agnes-only one-shot completion — the AI behind the "Curate my notes" block
 * (owner 2026-11-09: "simply the ai behind 'curate my notes' is agnes working
 * with agnes api key").
 *
 * Deliberately NO ordered chain and NO fallback: curation IS Agnes. The key
 * comes from `config.getAgnesKey()` (backend env only — never logged, never
 * returned to any client) and the reply text is all that leaves this process.
 * Throws when Agnes is not configured; the caller owns the honest error.
 */
export async function agnesComplete(
  messages: Array<AIChatMessage>,
): Promise<string> {
  const key = getAgnesKey();
  if (!key) {
    throw new Error("Agnes is not configured (AGNES_API_KEY is missing)");
  }
  try {
    return await new AgnesProvider(key).chat(messages);
  } finally {
    await flushAiEvents();
  }
}


