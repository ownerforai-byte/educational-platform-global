/**
 * Unified Learning Event System, Local Stores, Live Sync Status & Auto-SRS Bridge (Web).
 *
 * LocalStorage (account-scoped via `key()`) is the render source of truth.
 * Durable sync rides `/api/user-state/:namespace` via `user-state.ts`.
 * Guests never queue writes for another account.
 */

import { key } from "@/lib/state/scoped-storage";
import {
  AI_STUDY_PLANS_NAMESPACE,
  EXAM_COUNTDOWNS_NAMESPACE,
  LEARNER_PROFILE_NAMESPACE,
  LEARNING_EVENTS_NAMESPACE,
  mergeExamCountdowns,
  mergeLearnerProfile,
  mergeLearningEvents,
  mergeStudyPlans,
  scheduleNamespacePush,
  syncJsonNamespace,
} from "@/lib/state/user-state";
import {
  AUTO_SRS_SESSION_CAP,
  LEARNER_SCHEMA_VERSION,
  MAX_LEARNING_EVENTS,
  defaultAiStudyPlans,
  defaultExamCountdowns,
  defaultLearnerProfile,
  defaultLearningEvents,
  normalizeAiStudyPlans,
  normalizeExamCountdowns,
  normalizeLearnerProfile,
  normalizeLearningEvents,
  topicMasteryKey,
  type AiStudyPlansEnvelope,
  type ErrorCategory,
  type ExamCountdownsEnvelope,
  type LearnerProfileEnvelope,
  type LearningEvent,
  type LearningEventsEnvelope,
} from "@/types/learner-intelligence";
import { computeTopicMastery, recalculateLearnerProfile } from "./mastery-engine";

const EVENTS_KEY = "neb-learner-events:v1";
const PROFILE_KEY = "neb-learner-profile:v1";
const COUNTDOWNS_KEY = "neb-exam-countdowns:v1";
const PLANS_KEY = "neb-ai-study-plans:v1";
const AUTO_SRS_IDS_KEY = "neb-auto-srs-ids:v1";
const SYNC_META_KEY = "neb-learner-sync-meta:v1";
const DECKS_KEY = "neb-flashcard-decks:v1";
const AUTO_SRS_DECK_ID = "auto-srs-mistakes";

export interface LearnerSyncStatus {
  lastSyncedAt: string | null;
  pendingSyncCount: number;
}

export interface AutoSrsCandidate {
  questionId: string;
  subject: string;
  topic: string;
  front: string;
  back: string;
  errorType: ErrorCategory;
}

let sessionAutoSrsCount = 0;

export function resetAutoSrsSessionCapForTest(): void {
  sessionAutoSrsCount = 0;
}

function readJson<T>(baseKey: string, fallback: () => T, normalize: (raw: unknown) => T): T {
  if (typeof window === "undefined") return fallback();
  try {
    const raw = window.localStorage.getItem(key(baseKey));
    return raw ? normalize(JSON.parse(raw)) : fallback();
  } catch {
    return fallback();
  }
}

function writeJson(baseKey: string, value: unknown): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key(baseKey), JSON.stringify(value));
  } catch {
    /* storage full or blocked */
  }
}

export function readLearnerEvents(): LearningEventsEnvelope {
  return readJson(EVENTS_KEY, defaultLearningEvents, normalizeLearningEvents);
}

export function writeLearnerEvents(env: LearningEventsEnvelope): void {
  writeJson(EVENTS_KEY, normalizeLearningEvents(env));
}

export function readLearnerProfile(): LearnerProfileEnvelope {
  return readJson(PROFILE_KEY, defaultLearnerProfile, normalizeLearnerProfile);
}

export function writeLearnerProfile(env: LearnerProfileEnvelope): void {
  writeJson(PROFILE_KEY, normalizeLearnerProfile(env));
}

export function readExamCountdowns(): ExamCountdownsEnvelope {
  return readJson(COUNTDOWNS_KEY, defaultExamCountdowns, normalizeExamCountdowns);
}

export function writeExamCountdowns(env: ExamCountdownsEnvelope): void {
  writeJson(COUNTDOWNS_KEY, normalizeExamCountdowns(env));
}

export function readAiStudyPlans(): AiStudyPlansEnvelope {
  return readJson(PLANS_KEY, defaultAiStudyPlans, normalizeAiStudyPlans);
}

export function writeAiStudyPlans(env: AiStudyPlansEnvelope): void {
  writeJson(PLANS_KEY, normalizeAiStudyPlans(env));
}

export function readLearnerSyncStatus(): LearnerSyncStatus {
  if (typeof window === "undefined") return { lastSyncedAt: null, pendingSyncCount: 0 };
  try {
    const raw = window.localStorage.getItem(key(SYNC_META_KEY));
    if (!raw) return { lastSyncedAt: null, pendingSyncCount: 0 };
    const parsed = JSON.parse(raw) as Partial<LearnerSyncStatus>;
    return {
      lastSyncedAt: typeof parsed.lastSyncedAt === "string" ? parsed.lastSyncedAt : null,
      pendingSyncCount:
        typeof parsed.pendingSyncCount === "number" && Number.isFinite(parsed.pendingSyncCount)
          ? Math.max(0, Math.round(parsed.pendingSyncCount))
          : 0,
    };
  } catch {
    return { lastSyncedAt: null, pendingSyncCount: 0 };
  }
}

function writeLearnerSyncStatus(meta: LearnerSyncStatus): void {
  writeJson(SYNC_META_KEY, meta);
}

function incrementPendingSync(): void {
  const cur = readLearnerSyncStatus();
  writeLearnerSyncStatus({ ...cur, pendingSyncCount: cur.pendingSyncCount + 1 });
}

function readAutoSrsIds(): Set<string> {
  if (typeof window === "undefined") return new Set();
  try {
    const raw = window.localStorage.getItem(key(AUTO_SRS_IDS_KEY));
    const parsed = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === "string") : []);
  } catch {
    return new Set();
  }
}

function writeAutoSrsIds(ids: Set<string>): void {
  writeJson(AUTO_SRS_IDS_KEY, Array.from(ids).slice(-1000));
}

function errorPriority(errorType: ErrorCategory): number {
  if (errorType === "conceptual") return 3;
  if (errorType === "formula") return 2;
  return 1;
}

/**
 * Pure, testable Auto-SRS filter that applies dedupe by `questionId`,
 * prioritizes conceptual/formula errors, and enforces `AUTO_SRS_SESSION_CAP`.
 */
export function selectAutoSrsCards(
  candidates: AutoSrsCandidate[],
  existingQuestionIds: ReadonlySet<string>,
  remainingCap = AUTO_SRS_SESSION_CAP,
): AutoSrsCandidate[] {
  if (remainingCap <= 0) return [];
  const seen = new Set(existingQuestionIds);
  const eligible: AutoSrsCandidate[] = [];
  for (const c of candidates) {
    const qid = c.questionId.trim();
    if (!qid || seen.has(qid) || !c.front.trim() || !c.back.trim()) continue;
    seen.add(qid);
    eligible.push({ ...c, questionId: qid });
  }
  eligible.sort((a, b) => errorPriority(b.errorType) - errorPriority(a.errorType));
  return eligible.slice(0, remainingCap);
}

/**
 * Enqueue a wrong-answer flashcard into the dedicated Auto-SRS deck (`auto-srs-mistakes`)
 * without ever overwriting manually created flashcards or decks.
 */
export function enqueueAutoSrsFromMistake(candidate: AutoSrsCandidate): boolean {
  if (typeof window === "undefined") return false;
  if (sessionAutoSrsCount >= AUTO_SRS_SESSION_CAP) return false;
  const existingIds = readAutoSrsIds();
  const picked = selectAutoSrsCards([candidate], existingIds, AUTO_SRS_SESSION_CAP - sessionAutoSrsCount);
  if (picked.length === 0) return false;

  const chosen = picked[0];
  const nowIso = new Date().toISOString();
  const cardId = `auto:${chosen.questionId}`;

  try {
    const decksKey = key(DECKS_KEY);
    const raw = window.localStorage.getItem(decksKey);
    const decks: Array<{
      id: string;
      title: string;
      subject: string;
      cards: Array<{ id: string; front: string; back: string; createdAt: string }>;
      createdAt: string;
      updatedAt: string;
      source: "manual" | "ai" | "offline_notes";
    }> = raw ? JSON.parse(raw) : [];

    const existingDeck = decks.find((d) => d.id === AUTO_SRS_DECK_ID);
    if (existingDeck) {
      if (existingDeck.cards.some((c) => c.id === cardId)) return false;
      existingDeck.cards.push({
        id: cardId,
        front: chosen.front.trim(),
        back: chosen.back.trim(),
        createdAt: nowIso,
      });
      existingDeck.updatedAt = nowIso;
    } else {
      decks.push({
        id: AUTO_SRS_DECK_ID,
        title: "Auto-Review Mistakes",
        subject: chosen.subject || "General",
        cards: [
          {
            id: cardId,
            front: chosen.front.trim(),
            back: chosen.back.trim(),
            createdAt: nowIso,
          },
        ],
        createdAt: nowIso,
        updatedAt: nowIso,
        source: "ai",
      });
    }
    window.localStorage.setItem(decksKey, JSON.stringify(decks));
    existingIds.add(chosen.questionId);
    writeAutoSrsIds(existingIds);
    sessionAutoSrsCount += 1;
    return true;
  } catch {
    return false;
  }
}

/**
 * Record an idempotent learning event, update `learner_profile`, optionally
 * enqueue Auto-SRS on wrong answers, and schedule non-blocking cloud sync.
 */
export function recordLearningEvent(
  event: LearningEvent,
  options?: {
    srsCard?: Omit<AutoSrsCandidate, "questionId" | "subject" | "topic" | "errorType">;
    skipRemotePush?: boolean;
  },
): { recorded: boolean; autoSrsEnqueued: boolean; profile: LearnerProfileEnvelope } {
  const eventsEnv = readLearnerEvents();
  const profile = readLearnerProfile();
  if (eventsEnv.events.some((e) => e.eventId === event.eventId)) {
    return { recorded: false, autoSrsEnqueued: false, profile };
  }

  const nowIso = event.timestamp || new Date().toISOString();
  const nextEvents = [...eventsEnv.events, { ...event, timestamp: nowIso }].sort((a, b) =>
    a.timestamp.localeCompare(b.timestamp),
  );
  const cappedEvents =
    nextEvents.length > MAX_LEARNING_EVENTS ? nextEvents.slice(-MAX_LEARNING_EVENTS) : nextEvents;

  const updatedEventsEnv: LearningEventsEnvelope = {
    schemaVersion: LEARNER_SCHEMA_VERSION,
    updatedAt: nowIso,
    events: cappedEvents,
  };
  writeLearnerEvents(updatedEventsEnv);

  const topicKey = topicMasteryKey(event.subject, event.topic || event.subject);
  const prevTopic = profile.masteryByTopic[topicKey];
  const nextTax = { ...profile.errorTaxonomy };
  let attempts = prevTopic?.attempts ?? 0;
  let correct = prevTopic?.correct ?? 0;
  let repeatedMistakes = prevTopic?.repeatedMistakes ?? 0;
  let revisionCount = prevTopic?.revisionCount ?? 0;
  let srsRetention = prevTopic?.srsRetention ?? 0;
  let lastRevisedAt = prevTopic?.lastRevisedAt ?? null;

  if (event.eventType === "question_correct") {
    attempts += 1;
    correct += 1;
    lastRevisedAt = nowIso;
  } else if (event.eventType === "question_wrong") {
    attempts += 1;
    repeatedMistakes += 1;
    const cat: ErrorCategory = event.errorType ?? "conceptual";
    nextTax[cat] = (nextTax[cat] ?? 0) + 1;
    lastRevisedAt = nowIso;
  } else if (event.eventType === "flashcard_reviewed") {
    revisionCount += 1;
    srsRetention = Math.min(1, srsRetention + 0.12);
    lastRevisedAt = nowIso;
  } else if (event.eventType === "topic_completed") {
    revisionCount += 1;
    lastRevisedAt = nowIso;
  }

  const nextMastery = computeTopicMastery({
    subject: event.subject,
    topic: event.topic || event.subject,
    attempts,
    correct,
    repeatedMistakes,
    srsRetention,
    revisionCount,
    lastRevisedAt,
  });

  const nextProfile = recalculateLearnerProfile({
    ...profile,
    updatedAt: nowIso,
    lastActiveAt: nowIso,
    errorTaxonomy: nextTax,
    masteryByTopic: {
      ...profile.masteryByTopic,
      [topicKey]: nextMastery,
    },
  });
  writeLearnerProfile(nextProfile);

  let autoSrsEnqueued = false;
  if (event.eventType === "question_wrong" && event.questionId && options?.srsCard) {
    autoSrsEnqueued = enqueueAutoSrsFromMistake({
      questionId: event.questionId,
      subject: event.subject,
      topic: event.topic,
      front: options.srsCard.front,
      back: options.srsCard.back,
      errorType: event.errorType ?? "conceptual",
    });
  }

  if (!options?.skipRemotePush) {
    incrementPendingSync();
    scheduleNamespacePush(LEARNING_EVENTS_NAMESPACE, updatedEventsEnv);
    scheduleNamespacePush(LEARNER_PROFILE_NAMESPACE, nextProfile);
  }

  return { recorded: true, autoSrsEnqueued, profile: nextProfile };
}

/**
 * Pull + conflict-safe merge + push all 4 Learner Intelligence namespaces.
 * Updates live `lastSyncedAt` and `pendingSyncCount`.
 */
export async function syncAllLearnerState(): Promise<{
  status: "synced" | "offline" | "guest" | "conflict";
  syncMeta: LearnerSyncStatus;
}> {
  const [countdownsRes, plansRes, profileRes, eventsRes] = await Promise.all([
    syncJsonNamespace(
      EXAM_COUNTDOWNS_NAMESPACE,
      readExamCountdowns,
      writeExamCountdowns,
      mergeExamCountdowns,
    ),
    syncJsonNamespace(
      AI_STUDY_PLANS_NAMESPACE,
      readAiStudyPlans,
      writeAiStudyPlans,
      mergeStudyPlans,
    ),
    syncJsonNamespace(
      LEARNER_PROFILE_NAMESPACE,
      readLearnerProfile,
      writeLearnerProfile,
      mergeLearnerProfile,
    ),
    syncJsonNamespace(
      LEARNING_EVENTS_NAMESPACE,
      readLearnerEvents,
      writeLearnerEvents,
      mergeLearningEvents,
    ),
  ]);

  const statuses = [countdownsRes.status, plansRes.status, profileRes.status, eventsRes.status];
  if (statuses.every((s) => s === "synced")) {
    const syncMeta = { lastSyncedAt: new Date().toISOString(), pendingSyncCount: 0 };
    writeLearnerSyncStatus(syncMeta);
    return { status: "synced", syncMeta };
  }
  if (statuses.includes("guest")) {
    return { status: "guest", syncMeta: readLearnerSyncStatus() };
  }
  if (statuses.includes("offline")) {
    const cur = readLearnerSyncStatus();
    const pendingSyncCount = Math.max(cur.pendingSyncCount, statuses.filter((s) => s === "offline").length);
    const syncMeta = { ...cur, pendingSyncCount };
    writeLearnerSyncStatus(syncMeta);
    return { status: "offline", syncMeta };
  }
  return { status: "conflict", syncMeta: readLearnerSyncStatus() };
}
