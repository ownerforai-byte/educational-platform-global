/**
 * Shared JSON contracts for the Unified Learner Intelligence Engine (Web).
 *
 * Parity pinned 1-to-1 with:
 * - `backend/src/types/learner-intelligence.ts`
 * - `android-native/.../core/contract/LearnerIntelligenceContracts.kt`
 *
 * All four namespaces ride `/api/user-state/:namespace` (Supabase + R2).
 * Every envelope includes `schemaVersion` and ISO-8601 UTC `updatedAt`.
 */

export const EXAM_COUNTDOWNS_NAMESPACE = "exam_countdowns";
export const AI_STUDY_PLANS_NAMESPACE = "ai_study_plans";
export const LEARNER_PROFILE_NAMESPACE = "learner_profile";
export const LEARNING_EVENTS_NAMESPACE = "learning_events";

export const LEARNER_SCHEMA_VERSION = 1;
export const PROFILE_ALGORITHM_VERSION = 1;
export const MAX_LEARNING_EVENTS = 500;
export const AUTO_SRS_SESSION_CAP = 10;

export type ExamType = "board" | "entrance" | "internal" | "unit_test" | "custom";
export type CalendarKind = "BS" | "AD";

export interface ExamCountdownRecord {
  id: string;
  title: string;
  subject?: string;
  examType: ExamType;
  calendar: CalendarKind;
  examDate: string;
  examDateAD: string;
  timezone: string;
  colorHex?: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string | null;
}

export interface ExamCountdownsEnvelope {
  schemaVersion: number;
  updatedAt: string;
  items: ExamCountdownRecord[];
}

export type StudyPlanStatus = "active" | "paused" | "completed" | "archived";
export type StudyTaskStatus = "pending" | "completed" | "skipped";
export type StudyTaskPriority = "high" | "medium" | "low";

export interface StudyPlanTask {
  id: string;
  subject: string;
  topic: string;
  scheduledDate: string;
  durationMinutes: number;
  status: StudyTaskStatus;
  priority?: StudyTaskPriority;
  completedAt?: string | null;
  updatedAt?: string;
}

export interface StudyPlanRecord {
  id: string;
  title: string;
  targetExam: string;
  examId?: string | null;
  markdown?: string;
  createdAt: string;
  updatedAt: string;
  status: StudyPlanStatus;
  tasks: StudyPlanTask[];
  deletedAt?: string | null;
}

export interface AiStudyPlansEnvelope {
  schemaVersion: number;
  updatedAt: string;
  plans: StudyPlanRecord[];
}

export type ErrorCategory = "conceptual" | "formula" | "calculation" | "time";

export interface ErrorTaxonomy {
  conceptual: number;
  formula: number;
  calculation: number;
  time: number;
}

export type TopicMasteryStatus = "needs_attention" | "improving" | "strong";

export interface TopicMasteryRecord {
  topic: string;
  subject: string;
  mastery: number;
  status: TopicMasteryStatus;
  attempts: number;
  correct: number;
  repeatedMistakes: number;
  srsRetention: number;
  revisionCount: number;
  lastRevisedAt: string | null;
  updatedAt: string;
}

export interface LearnerProfileEnvelope {
  schemaVersion: number;
  updatedAt: string;
  weakSubjects: string[];
  weakTopics: string[];
  errorTaxonomy: ErrorTaxonomy;
  masteryByTopic: Record<string, TopicMasteryRecord>;
  targetExam: string;
  preferredBoard: string;
  studyMinutesPerDay: number;
  lastActiveAt: string;
  profileAlgorithmVersion: number;
}

export type LearningEventType =
  | "question_correct"
  | "question_wrong"
  | "flashcard_reviewed"
  | "topic_completed"
  | "quiz_completed"
  | "exam_completed"
  | "study_plan_completed";

export type LearningEventSource =
  | "interactive_quiz"
  | "mock_exam"
  | "past_question"
  | "srs"
  | "topic_notes"
  | "study_plan";

export interface LearningEvent {
  eventId: string;
  eventType: LearningEventType;
  questionId?: string | null;
  subject: string;
  topic: string;
  source: LearningEventSource;
  errorType?: ErrorCategory | null;
  timestamp: string;
}

export interface LearningEventsEnvelope {
  schemaVersion: number;
  updatedAt: string;
  events: LearningEvent[];
}

export interface LearnerRecommendation {
  id: string;
  kind:
    | "concept_explainer"
    | "formula_revision"
    | "mock_exam"
    | "srs_review"
    | "advanced_practice";
  title: string;
  reason: string;
  subject: string;
  topic: string;
  href: string;
  priority: number;
}

export function emptyErrorTaxonomy(): ErrorTaxonomy {
  return { conceptual: 0, formula: 0, calculation: 0, time: 0 };
}

export function defaultExamCountdowns(nowIso = new Date().toISOString()): ExamCountdownsEnvelope {
  return { schemaVersion: LEARNER_SCHEMA_VERSION, updatedAt: nowIso, items: [] };
}

export function defaultAiStudyPlans(nowIso = new Date().toISOString()): AiStudyPlansEnvelope {
  return { schemaVersion: LEARNER_SCHEMA_VERSION, updatedAt: nowIso, plans: [] };
}

export function defaultLearnerProfile(nowIso = new Date().toISOString()): LearnerProfileEnvelope {
  return {
    schemaVersion: LEARNER_SCHEMA_VERSION,
    updatedAt: nowIso,
    weakSubjects: [],
    weakTopics: [],
    errorTaxonomy: emptyErrorTaxonomy(),
    masteryByTopic: {},
    targetExam: "",
    preferredBoard: "neb-nepal",
    studyMinutesPerDay: 60,
    lastActiveAt: nowIso,
    profileAlgorithmVersion: PROFILE_ALGORITHM_VERSION,
  };
}

export function defaultLearningEvents(nowIso = new Date().toISOString()): LearningEventsEnvelope {
  return { schemaVersion: LEARNER_SCHEMA_VERSION, updatedAt: nowIso, events: [] };
}

export function topicMasteryKey(subject: string, topic: string): string {
  return `${subject.trim().toLowerCase()}::${topic.trim().toLowerCase()}`;
}

export function normalizeExamCountdowns(raw: unknown): ExamCountdownsEnvelope {
  const now = new Date().toISOString();
  if (!raw || typeof raw !== "object") return defaultExamCountdowns(now);
  const obj = raw as Record<string, unknown>;
  const rawItems = Array.isArray(obj.items) ? obj.items : [];
  const items: ExamCountdownRecord[] = rawItems
    .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === "object"))
    .map((item) => ({
      id: typeof item.id === "string" && item.id.trim() ? item.id.trim() : "",
      title: typeof item.title === "string" ? item.title.trim().slice(0, 120) : "",
      subject: typeof item.subject === "string" && item.subject.trim() ? item.subject.trim() : "All Subjects",
      examType: isExamType(item.examType) ? item.examType : "board",
      calendar: (item.calendar === "AD" ? "AD" : "BS") as CalendarKind,
      examDate: typeof item.examDate === "string" ? item.examDate.trim() : "",
      examDateAD: typeof item.examDateAD === "string" ? item.examDateAD.trim() : "",
      timezone: typeof item.timezone === "string" && item.timezone.trim() ? item.timezone.trim() : "Asia/Kathmandu",
      colorHex: typeof item.colorHex === "number" && Number.isFinite(item.colorHex) ? item.colorHex : 0xff0b6b8a,
      isActive: typeof item.isActive === "boolean" ? item.isActive : true,
      createdAt: typeof item.createdAt === "string" && item.createdAt ? item.createdAt : now,
      updatedAt: typeof item.updatedAt === "string" && item.updatedAt ? item.updatedAt : now,
      deletedAt: typeof item.deletedAt === "string" ? item.deletedAt : null,
    }))
    .filter((item) => item.id.length > 0 && item.title.length > 0);
  return {
    schemaVersion: typeof obj.schemaVersion === "number" ? obj.schemaVersion : LEARNER_SCHEMA_VERSION,
    updatedAt: typeof obj.updatedAt === "string" && obj.updatedAt ? obj.updatedAt : now,
    items,
  };
}

export function normalizeAiStudyPlans(raw: unknown): AiStudyPlansEnvelope {
  const now = new Date().toISOString();
  if (!raw || typeof raw !== "object") return defaultAiStudyPlans(now);
  const obj = raw as Record<string, unknown>;
  const rawPlans = Array.isArray(obj.plans) ? obj.plans : [];
  const plans: StudyPlanRecord[] = rawPlans
    .filter((p): p is Record<string, unknown> => Boolean(p && typeof p === "object"))
    .map((p) => {
      const tasksRaw = Array.isArray(p.tasks) ? p.tasks : [];
      const tasks: StudyPlanTask[] = tasksRaw
        .filter((t): t is Record<string, unknown> => Boolean(t && typeof t === "object"))
        .map((t) => ({
          id: typeof t.id === "string" ? t.id.trim() : "",
          subject: typeof t.subject === "string" ? t.subject.trim() : "General",
          topic: typeof t.topic === "string" ? t.topic.trim() : "",
          scheduledDate: typeof t.scheduledDate === "string" ? t.scheduledDate.trim() : now.slice(0, 10),
          durationMinutes: clampInt(t.durationMinutes, 5, 480, 45),
          status: isStudyTaskStatus(t.status) ? t.status : "pending",
          priority: (t.priority === "high" || t.priority === "low" ? t.priority : "medium") as StudyTaskPriority,
          completedAt: typeof t.completedAt === "string" ? t.completedAt : null,
          updatedAt: typeof t.updatedAt === "string" && t.updatedAt ? t.updatedAt : now,
        }))
        .filter((t) => t.id.length > 0);
      return {
        id: typeof p.id === "string" ? p.id.trim() : "",
        title: typeof p.title === "string" ? p.title.trim().slice(0, 140) : "Study Plan",
        targetExam: typeof p.targetExam === "string" ? p.targetExam.trim() : "",
        examId: typeof p.examId === "string" ? p.examId : null,
        markdown: typeof p.markdown === "string" ? p.markdown : "",
        createdAt: typeof p.createdAt === "string" && p.createdAt ? p.createdAt : now,
        updatedAt: typeof p.updatedAt === "string" && p.updatedAt ? p.updatedAt : now,
        status: isStudyPlanStatus(p.status) ? p.status : "active",
        tasks,
        deletedAt: typeof p.deletedAt === "string" ? p.deletedAt : null,
      };
    })
    .filter((p) => p.id.length > 0);
  return {
    schemaVersion: typeof obj.schemaVersion === "number" ? obj.schemaVersion : LEARNER_SCHEMA_VERSION,
    updatedAt: typeof obj.updatedAt === "string" && obj.updatedAt ? obj.updatedAt : now,
    plans,
  };
}

export function normalizeLearnerProfile(raw: unknown): LearnerProfileEnvelope {
  const now = new Date().toISOString();
  if (!raw || typeof raw !== "object") return defaultLearnerProfile(now);
  const obj = raw as Record<string, unknown>;
  const tax = (obj.errorTaxonomy && typeof obj.errorTaxonomy === "object"
    ? obj.errorTaxonomy
    : {}) as Record<string, unknown>;
  const rawMastery = (obj.masteryByTopic && typeof obj.masteryByTopic === "object"
    ? obj.masteryByTopic
    : {}) as Record<string, unknown>;
  const masteryByTopic: Record<string, TopicMasteryRecord> = {};
  for (const [k, v] of Object.entries(rawMastery)) {
    if (!v || typeof v !== "object") continue;
    const m = v as Record<string, unknown>;
    const mastery = clampInt(m.mastery, 0, 100, 0);
    masteryByTopic[k] = {
      topic: typeof m.topic === "string" ? m.topic.trim() : k,
      subject: typeof m.subject === "string" ? m.subject.trim() : "General",
      mastery,
      status:
        m.status === "strong" || m.status === "improving" || m.status === "needs_attention"
          ? m.status
          : mastery >= 75
            ? "strong"
            : mastery >= 50
              ? "improving"
              : "needs_attention",
      attempts: clampInt(m.attempts, 0, 100000, 0),
      correct: clampInt(m.correct, 0, 100000, 0),
      repeatedMistakes: clampInt(m.repeatedMistakes, 0, 100000, 0),
      srsRetention: clampFloat(m.srsRetention, 0, 1, 0),
      revisionCount: clampInt(m.revisionCount, 0, 100000, 0),
      lastRevisedAt: typeof m.lastRevisedAt === "string" ? m.lastRevisedAt : null,
      updatedAt: typeof m.updatedAt === "string" && m.updatedAt ? m.updatedAt : now,
    };
  }
  return {
    schemaVersion: typeof obj.schemaVersion === "number" ? obj.schemaVersion : LEARNER_SCHEMA_VERSION,
    updatedAt: typeof obj.updatedAt === "string" && obj.updatedAt ? obj.updatedAt : now,
    weakSubjects: normalizeStringList(obj.weakSubjects, 10),
    weakTopics: normalizeStringList(obj.weakTopics, 20),
    errorTaxonomy: {
      conceptual: clampInt(tax.conceptual, 0, 100000, 0),
      formula: clampInt(tax.formula, 0, 100000, 0),
      calculation: clampInt(tax.calculation, 0, 100000, 0),
      time: clampInt(tax.time, 0, 100000, 0),
    },
    masteryByTopic,
    targetExam: typeof obj.targetExam === "string" ? obj.targetExam.trim().slice(0, 120) : "",
    preferredBoard: typeof obj.preferredBoard === "string" && obj.preferredBoard.trim()
      ? obj.preferredBoard.trim().toLowerCase()
      : "neb-nepal",
    studyMinutesPerDay: clampInt(obj.studyMinutesPerDay, 10, 720, 60),
    lastActiveAt: typeof obj.lastActiveAt === "string" && obj.lastActiveAt ? obj.lastActiveAt : now,
    profileAlgorithmVersion:
      typeof obj.profileAlgorithmVersion === "number" ? obj.profileAlgorithmVersion : PROFILE_ALGORITHM_VERSION,
  };
}

export function normalizeLearningEvents(raw: unknown): LearningEventsEnvelope {
  const now = new Date().toISOString();
  if (!raw || typeof raw !== "object") return defaultLearningEvents(now);
  const obj = raw as Record<string, unknown>;
  const rawEvents = Array.isArray(obj.events) ? obj.events : [];
  const seen = new Set<string>();
  const events: LearningEvent[] = [];
  for (const item of rawEvents) {
    if (!item || typeof item !== "object") continue;
    const e = item as Record<string, unknown>;
    const eventId = typeof e.eventId === "string" ? e.eventId.trim() : "";
    if (!eventId || seen.has(eventId) || !isLearningEventType(e.eventType)) continue;
    seen.add(eventId);
    events.push({
      eventId,
      eventType: e.eventType,
      questionId: typeof e.questionId === "string" ? e.questionId : null,
      subject: typeof e.subject === "string" && e.subject.trim() ? e.subject.trim() : "General",
      topic: typeof e.topic === "string" ? e.topic.trim() : "",
      source: isLearningEventSource(e.source) ? e.source : "interactive_quiz",
      errorType: isErrorCategory(e.errorType) ? e.errorType : null,
      timestamp: typeof e.timestamp === "string" && e.timestamp ? e.timestamp : now,
    });
  }
  events.sort((a, b) => a.timestamp.localeCompare(b.timestamp));
  const capped = events.length > MAX_LEARNING_EVENTS ? events.slice(-MAX_LEARNING_EVENTS) : events;
  return {
    schemaVersion: typeof obj.schemaVersion === "number" ? obj.schemaVersion : LEARNER_SCHEMA_VERSION,
    updatedAt: typeof obj.updatedAt === "string" && obj.updatedAt ? obj.updatedAt : now,
    events: capped,
  };
}

function isExamType(v: unknown): v is ExamType {
  return v === "board" || v === "entrance" || v === "internal" || v === "unit_test" || v === "custom";
}
function isStudyPlanStatus(v: unknown): v is StudyPlanStatus {
  return v === "active" || v === "paused" || v === "completed" || v === "archived";
}
function isStudyTaskStatus(v: unknown): v is StudyTaskStatus {
  return v === "pending" || v === "completed" || v === "skipped";
}
function isErrorCategory(v: unknown): v is ErrorCategory {
  return v === "conceptual" || v === "formula" || v === "calculation" || v === "time";
}
function isLearningEventType(v: unknown): v is LearningEventType {
  return (
    v === "question_correct" ||
    v === "question_wrong" ||
    v === "flashcard_reviewed" ||
    v === "topic_completed" ||
    v === "quiz_completed" ||
    v === "exam_completed" ||
    v === "study_plan_completed"
  );
}
function isLearningEventSource(v: unknown): v is LearningEventSource {
  return (
    v === "interactive_quiz" ||
    v === "mock_exam" ||
    v === "past_question" ||
    v === "srs" ||
    v === "topic_notes" ||
    v === "study_plan"
  );
}
function normalizeStringList(raw: unknown, max: number): string[] {
  if (!Array.isArray(raw)) return [];
  const out: string[] = [];
  const seen = new Set<string>();
  for (const v of raw) {
    if (typeof v !== "string") continue;
    const trimmed = v.trim();
    if (!trimmed) continue;
    const key = trimmed.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(trimmed.slice(0, 120));
    if (out.length >= max) break;
  }
  return out;
}
function clampInt(v: unknown, min: number, max: number, fallback: number): number {
  const n = typeof v === "number" ? v : Number(v);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, Math.round(n)));
}
function clampFloat(v: unknown, min: number, max: number, fallback: number): number {
  const n = typeof v === "number" ? v : Number(v);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}
