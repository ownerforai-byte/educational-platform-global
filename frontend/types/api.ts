export type UserRole = "member" | "plus" | "pro" | "owner";

export interface SessionUser {
  id: string;
  email: string;
  fullName: string | null;
  role: UserRole | null;
  credits?: number;
  creditsLimit?: number;
  premiumStatus?: boolean;
  /** Membership plan tier (profiles.plan) — drives the AI-spark allowance. */
  plan?: "member" | "plus" | "pro" | null;
}

export interface AuthLoginRequest {
  email: string;
  password: string;
}

export interface AuthSignupRequest {
  email: string;
  password: string;
  fullName?: string;
  username?: string;
  /** Optional referral code or invite link. Applied at account creation only. */
  referralCode?: string;
}

/** Referral result attached to a signup or login response. */
export interface AuthReferralResult {
  applied: boolean;
  reward: number;
  status: string;
}

export interface AuthLoginResponse {
  user: SessionUser;
  accessToken?: string;
}

export interface OAuthSessionResponse {
  user: SessionUser;
  accessToken?: string;
}

export interface AuthSignupResponse {
  user: SessionUser | null;
  message?: string;
  accessToken?: string;
  code?: string;
  accessStatus?: "PENDING" | "ACTIVE" | "REJECTED";
  referral?: AuthReferralResult;
}

export interface AuthRefreshResponse {
  user: SessionUser;
  accessToken?: string;
}

export interface AuthLogoutResponse {
  ok: true;
}

export interface AuthMeResponse {
  user: SessionUser | null;
}

export interface EducationLevel {
  id: string;
  slug: string;
  name: string;
  description?: string | null;
  is_active: boolean;
  order?: number | null;
  created_at?: string;
  updated_at?: string;
}

export interface Class {
  id: string;
  education_level_id: string;
  slug: string;
  name: string;
  description?: string | null;
  is_active: boolean;
  order?: number | null;
  created_at?: string;
  updated_at?: string;
}

export interface Subject {
  id: string;
  class_id: string;
  slug: string;
  name: string;
  description?: string | null;
  is_active: boolean;
  order?: number | null;
  created_at?: string;
  updated_at?: string;
}

export interface Chapter {
  id: string;
  subject_id: string;
  slug: string;
  title: string;
  description?: string | null;
  is_active: boolean;
  order?: number | null;
  created_at?: string;
  updated_at?: string;
}

export interface Topic {
  id: string;
  chapter_id: string;
  slug: string;
  title: string;
  description?: string | null;
  is_active: boolean;
  order?: number | null;
  created_at?: string;
  updated_at?: string;
}

export interface Resource {
  id: string;
  topic_id: string;
  type: string;
  title: string;
  content: Record<string, unknown>;
  media_url?: string | null;
  metadata?: Record<string, unknown>;
  created_by: string;
  is_published: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface ResourceCreateRequest {
  topic_id: string;
  type: string;
  title: string;
  content?: Record<string, unknown>;
  media_url?: string | null;
  metadata?: Record<string, unknown>;
}

export interface ResourceUpdateRequest {
  topic_id?: string;
  type?: string;
  title?: string;
  content?: Record<string, unknown>;
  media_url?: string | null;
  metadata?: Record<string, unknown>;
  is_published?: boolean;
}

export interface ResourceLinkRequest {
  resource_id: string;
  referenced_id: string;
  reference_type: string;
  attribution?: string | null;
}

export interface ResourceReference {
  id: string;
  resource_id: string;
  referenced_id: string;
  reference_type: string;
  attribution?: string | null;
  created_at?: string;
}

export interface SubjectWithChapters {
  subject: Subject;
  chapters: Chapter[];
}

export interface LevelWithClasses {
  level: EducationLevel;
  classes: Class[];
}

export interface ClassWithSubjects {
  class: Class;
  subjects: Subject[];
}

export interface ChapterWithTopics {
  chapter: Chapter;
  topics: Topic[];
  progress: {
    completed: number;
    total: number;
  };
}

export interface TopicWithResources {
  topic: Topic;
  resources: Resource[];
}

export interface ProgressTopic {
  slug: string;
  title: string;
  chapter?: {
    slug: string;
    title: string;
    subject?: {
      slug: string;
      name: string;
      class?: {
        slug: string;
        name: string;
      };
    };
  };
}

/**
 * State of one syllabus topic in the student's journey.
 *  - `not_started`  → no row yet (the topic has never been opened)
 *  - `in_progress`  → opened at least once, not completed
 *  - `completed`    → explicitly marked complete
 */
export type ProgressStatus = "not_started" | "in_progress" | "completed";

/** Server-side status of a stored journey row (`public.user_journey`). */
export type JourneyStatus = "started" | "completed";

/**
 * Status accepted by `POST /api/progress` — the row status plus the explicit
 * un-complete intent, which is the only value allowed to clear `completedAt`.
 */
export type JourneyTrackStatus = "started" | "completed" | "not_completed";

/**
 * One tracked topic of the learning journey, keyed by the syllabus path
 * (`frontend/lib/syllabus.ts`). Returned by `GET /api/progress` — only topics
 * the user actually touched; the full 696-topic catalogue is merged back in
 * client-side by `lib/progress/catalog.ts`.
 */
export interface JourneyRow {
  id: string;
  classSlug: string;
  subjectSlug: string;
  unitSlug: string;
  topicSlug: string;
  status: JourneyStatus;
  startedAt: string | null;
  lastViewedAt: string | null;
  viewCount: number;
  completedAt: string | null;
  updatedAt: string;
}

export interface ProgressEntry {
  /** Row id, or `new:<path>` for a topic with no journey row yet. */
  id: string;
  /** Syllabus path id: `classSlug/subjectSlug/unitSlug/topicSlug`. */
  topicId: string;
  completed: boolean;
  completedAt: string | null;
  updatedAt: string;
  /** Journey state; `not_started` when the entry is still untracked. */
  status?: ProgressStatus;
  startedAt?: string | null;
  lastViewedAt?: string | null;
  viewCount?: number;
  classSlug?: string;
  subjectSlug?: string;
  unitSlug?: string;
  topicSlug?: string;
  topic?: ProgressTopic;
}

export interface ProgressUpdateRequest {
  topic_id: string;
  completed: boolean;
}

export interface BookmarkResource {
  title: string;
  type: string;
  topic_id: string;
}

export interface Bookmark {
  id: string;
  resource_id: string;
  folder?: string | null;
  notes?: string | null;
  created_at?: string;
  resources?: BookmarkResource;
}

export interface BookmarkCreateRequest {
  resource_id: string;
  folder?: string | null;
  notes?: string | null;
}

export interface BookmarkDeleteResponse {
  success: true;
}

export interface ExamSummary {
  slug: string;
  title: string;
  durationMin: number;
  questionCount: number;
}

export interface ExamQuestion {
  id: string;
  question: string;
  options?: string[];
  answer: string;
  explanation?: string;
  marks?: number;
}

export interface Exam {
  slug: string;
  title: string;
  durationMin: number;
  questions: ExamQuestion[];
}

export interface TestItem {
  id: string;
  title: string;
  type: string;
  topic_id: string;
  metadata?: Record<string, unknown>;
  created_at?: string;
}

export interface PyqItem {
  id: string;
  title: string;
  type: string;
  topic_id: string;
  metadata?: Record<string, unknown>;
  created_at?: string;
}

export interface RNotesResponse {
  subjects: string[];
  chapters: string[];
}

export interface RavikishanNotesResponse {
  [key: string]: unknown;
}

export interface SearchResultItem {
  id: string;
  title: string;
  type: string;
  chapter: string;
  subject: string;
  class: string;
  url: string;
}

export interface SyllabusHint {
  subject: string;
  unit: string;
  topics: string[];
}

export interface SearchResponse {
  query: string;
  results: SearchResultItem[];
  fallbackMessage?: string;
  syllabusHints?: SyllabusHint[];
  officialLink?: string;
}

export interface AIChatMessage {
  /** "developer" carries invisible per-send instructions (reply style) that
   *  ride to the model but are never rendered or persisted. */
  role: "user" | "assistant" | "system" | "developer";
  content: string;
  /**
   * Photo data URLs (camera / gallery) attached to this message. Only the
   * LAST user message's images are forwarded to the model.
   */
  images?: string[];
}

export interface AIChatRequest {
  messages: AIChatMessage[];
  provider?: string;
  stream?: boolean;
  /** Current history session, used to exclude the current thread from related links. */
  session?: string;
  /** Photos for the latest user turn (max 3, data URLs). */
  images?: string[];
  /**
   * Dedicated chat console id ("nepali" = pure-Nepali NEB console,
   * "grammar" = English grammar console). The server appends the console's
   * rule block as the LAST part of the system prompt; unknown ids ignored.
   */
  console?: string;
  /**
   * Work marker for a dedicated AI lane ("diagram" = Diagram Hub). The server
   * resolves it to its own provider/model; the client never names a provider.
   */
  task?: string;
  /** Diagram Hub subject — scopes the per-question knowledge derivation. */
  subject?: string;
}

export interface AIChatResponse {
  response: string;
  /** How many attached photos were accepted / dropped (size or count caps). */
  images?: { accepted: number; rejected: number };
  /** Credits left after this message's 1-credit spend (logged users). */
  credits?: number;
  /** Guest messages left in today's 5-message pool. */
  remaining?: number;
  /** The guest daily pool size (2). */
  limit?: number;
}

export interface AISearchRequest {
  query: string;
  provider?: string;
}

export interface ApiError {
  error: string;
}

/** Quiz formats supported by the dynamic quiz engine (plan.md §11). */
export type QuizFormat =
  | "mcq"
  | "true-false"
  | "fill-blank"
  | "short-answer"
  | "long-answer";

export const QUIZ_FORMATS: QuizFormat[] = [
  "mcq",
  "true-false",
  "fill-blank",
  "short-answer",
  "long-answer",
];

export interface GeneratedQuestion {
  prompt: string;
  options: string[];
  correctIndex: number;
  difficulty: "easy" | "intermediate" | "hard";
  subject: string;
  topic: string;
  explanation: string;
  /** Per-option rationale. `A`..`D`, same order as `options`. Absent fields fall back to the shared `explanation`. */
  optionAnalysis?: Record<string, string>;
  /** Which format this item belongs to (absent → `mcq`). */
  format?: QuizFormat;
  /** `fill-blank`: acceptable answer strings (case-insensitive match). */
  acceptedAnswers?: string[];
  /** Writing formats: the ideal answer the AI grades against. */
  modelAnswer?: string;
  /** Writing formats: marking points the AI grades against. */
  rubric?: string[];
  /** Writing formats: maximum marks for the item. */
  maxScore?: number;
}

export interface GenerateQuestionsRequest {
  purpose?: "flashcards";
  classSlug: string;
  subjectSlug: string;
  topic?: string;
  difficulty?: "easy" | "intermediate" | "hard";
  count?: number;
  /** Question format to generate (absent → `mcq`, back-compat). */
  format?: QuizFormat;
}

/** One learner answer sent to the AI evaluator. */
export interface EvaluateAnswersItem {
  prompt: string;
  userAnswer: string;
  /** Model answer from generation — anchors the grading when present. */
  modelAnswer?: string;
  /** Marking points from generation. */
  rubric?: string[];
  /** `fill-blank` acceptable answers. */
  acceptedAnswers?: string[];
  maxScore?: number;
}

export interface EvaluateAnswersRequest {
  classSlug: string;
  subjectSlug: string;
  topic?: string;
  format: QuizFormat;
  items: EvaluateAnswersItem[];
}

/** Per-item AI evaluation result. */
export interface EvaluatedAnswer {
  /** 0–100. */
  score: number;
  verdict: "correct" | "partial" | "incorrect";
  feedback: string;
  modelAnswer: string;
  improvements: string[];
}

export interface EvaluateAnswersResponse {
  results: EvaluatedAnswer[];
  /** Overall submission summary from the AI. */
  summary: string;
}

export interface QuizResponse {
  selectedIndex?: number;
  answer?: string;
}

export interface GenerateQuestionsResponse {
  questions: GeneratedQuestion[];
  topic?: string;
  /** Guest pool only: messages left AFTER this generation (server-attested). */
  remaining?: number;
  /** Guest pool only: the daily limit the remaining was measured against. */
  limit?: number;
  attemptId?: string;
  expiresAt?: string;
}

/* ------------------------------------------------------------------ *
 * ADDITIVE (perf/resilience pass, 2026-09-27).
 * Types for the new caching + error-normalization layers. Every interface
 * above is unchanged; these are new exports only.
 * ------------------------------------------------------------------ */

/**
 * Generic error envelope the backend returns. Mirrors the fields
 * `lib/api-client.ts` already reads off a failed response body.
 */
export interface ApiErrorEnvelope {
  error: string;
  /** Human-facing explanation ("You've used all 4 credits…"). */
  message?: string;
  /** Correlation id logged server-side and echoed as `x-error-id`. */
  errorId?: string;
  /** Machine-readable reason (e.g. PENDING_APPROVAL / ACCOUNT_REJECTED). */
  code?: string;
  /** Signed token that opens the /welcome status screen. */
  statusToken?: string;
}

/** A value plus the cache metadata the additive layer tracks for it. */
export interface CachedResponse<T> {
  data: T;
  /** Epoch ms when the value was stored. */
  fetchedAt: number;
  /** Age in ms at the time it was read. */
  ageMs: number;
  /** True once the fresh window has elapsed (a background refresh starts). */
  isStale: boolean;
}

/** Conventional paginated payload (used by list endpoints in the docs). */
export interface PaginatedResponse<T> {
  items: T[];
  total?: number;
  page?: number;
  pageSize?: number;
  hasMore?: boolean;
}

/** Transport-level knobs shared by the additive helpers. */
export interface RequestTuning {
  /** Per-request timeout in ms; `0` disables the timeout. */
  timeoutMs?: number;
  /** Caller abort signal (unmount / route change). */
  signal?: AbortSignal;
  /** Retries for transient failures, in addition to the first attempt. */
  retries?: number;
}

/** Options accepted by the additive `apiGet`-style prefetchers. */
export interface PrefetchTuning extends RequestTuning {
  /** Cache key variant (e.g. user id) so scoped reads never collide. */
  variant?: string;
  /** Never touch the cache — always hit the network. */
  noStore?: boolean;
}

