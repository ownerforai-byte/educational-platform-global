/**
 * Centralized Mastery Calculation, Forgetting-Curve Decay, Exam Readiness,
 * ROI-Ordered Recommendations & Dynamic Study Plan Adjuster (Web).
 *
 * Parity pinned 1-to-1 with:
 * - `android-native/.../core/logic/LearnerIntelligenceEngine.kt`
 */

import {
  PROFILE_ALGORITHM_VERSION,
  topicMasteryKey,
  type ErrorCategory,
  type ExamCountdownsEnvelope,
  type LearnerProfileEnvelope,
  type LearnerRecommendation,
  type StudyPlanRecord,
  type StudyPlanTask,
  type TopicMasteryRecord,
  type TopicMasteryStatus,
} from "@/types/learner-intelligence";

export const MASTERY_ALGORITHM_VERSION = PROFILE_ALGORITHM_VERSION;
export const DECAY_GRACE_DAYS = 7;
export const DECAY_POINTS_PER_DAY = 1.5;
export const DECAY_MAX_PENALTY = 25;
export const DECAY_FLOOR = 15;
const MS_PER_DAY = 86_400_000;

export interface TopicMasteryInput {
  subject: string;
  topic: string;
  attempts: number;
  correct: number;
  repeatedMistakes: number;
  srsRetention: number;
  revisionCount: number;
  lastRevisedAt: string | null;
}

export interface ExamReadinessResult {
  score: number;
  averageMastery: number;
  averageSrsRetention: number;
  daysToNearestExam: number | null;
  nearestExamTitle: string | null;
  urgencyLabel: "critical" | "upcoming" | "steady" | "no_exam";
  assessedTopics: number;
}

/**
 * Forgetting-curve mastery decay:
 * - No penalty for the first 7 unrevised days.
 * - After 7 days, lose 1.5 pts/day, capped at -25 pts, floored at 15.
 */
export function applyForgettingCurveDecay(
  rawMastery: number,
  lastRevisedAt: string | null,
  nowMs = Date.now(),
): number {
  const clamped = Math.max(0, Math.min(100, rawMastery));
  if (!lastRevisedAt) return Math.round(clamped);
  const lastMs = Date.parse(lastRevisedAt);
  if (!Number.isFinite(lastMs)) return Math.round(clamped);
  const daysSince = Math.max(0, (nowMs - lastMs) / MS_PER_DAY);
  if (daysSince <= DECAY_GRACE_DAYS) return Math.round(clamped);
  const penalty = Math.min(DECAY_MAX_PENALTY, (daysSince - DECAY_GRACE_DAYS) * DECAY_POINTS_PER_DAY);
  if (clamped <= DECAY_FLOOR) return Math.round(clamped);
  return Math.round(Math.max(DECAY_FLOOR, clamped - penalty));
}

export function masteryStatusFor(mastery: number): TopicMasteryStatus {
  if (mastery >= 75) return "strong";
  if (mastery >= 50) return "improving";
  return "needs_attention";
}

export function computeTopicMastery(
  input: TopicMasteryInput,
  nowMs = Date.now(),
): TopicMasteryRecord {
  const attempts = Math.max(0, Math.round(input.attempts));
  const correct = Math.max(0, Math.min(attempts, Math.round(input.correct)));
  const repeatedMistakes = Math.max(0, Math.round(input.repeatedMistakes));
  const srsRetention = Math.max(0, Math.min(1, input.srsRetention));
  const revisionCount = Math.max(0, Math.round(input.revisionCount));

  const accuracy = attempts > 0 ? correct / attempts : 0;
  // Confidence ramps smoothly so a single lucky guess cannot yield 100% mastery.
  const confidence = attempts > 0 ? Math.min(1, attempts / 5) : revisionCount > 0 ? 0.35 : 0;
  const repeatPenalty = Math.min(18, repeatedMistakes * 4);
  const revisionBonus = Math.min(15, revisionCount * 3);

  const rawScore =
    attempts === 0 && revisionCount === 0
      ? 0
      : accuracy * 55 * (0.4 + 0.6 * confidence) +
        srsRetention * 30 +
        revisionBonus -
        repeatPenalty;

  const decayed =
    attempts === 0 && revisionCount === 0
      ? 0
      : applyForgettingCurveDecay(rawScore, input.lastRevisedAt, nowMs);

  const nowIso = new Date(nowMs).toISOString();
  return {
    topic: input.topic.trim() || input.subject.trim(),
    subject: input.subject.trim() || "General",
    mastery: decayed,
    status: masteryStatusFor(decayed),
    attempts,
    correct,
    repeatedMistakes,
    srsRetention,
    revisionCount,
    lastRevisedAt: input.lastRevisedAt,
    updatedAt: nowIso,
  };
}

export function recalculateLearnerProfile(
  profile: LearnerProfileEnvelope,
  nowMs = Date.now(),
): LearnerProfileEnvelope {
  const masteryByTopic: Record<string, TopicMasteryRecord> = {};
  const bySubject = new Map<string, number[]>();

  for (const [k, rec] of Object.entries(profile.masteryByTopic)) {
    const updated = computeTopicMastery(rec, nowMs);
    masteryByTopic[k] = updated;
    const subjKey = updated.subject.trim() || "General";
    const list = bySubject.get(subjKey) ?? [];
    list.push(updated.mastery);
    bySubject.set(subjKey, list);
  }

  const weakTopics = Object.values(masteryByTopic)
    .filter((m) => m.mastery < 70)
    .sort((a, b) => a.mastery - b.mastery || b.repeatedMistakes - a.repeatedMistakes)
    .slice(0, 5)
    .map((m) => m.topic);

  const weakSubjects = Array.from(bySubject.entries())
    .map(([subject, scores]) => ({
      subject,
      avg: scores.reduce((acc, s) => acc + s, 0) / scores.length,
    }))
    .filter((s) => s.avg < 75)
    .sort((a, b) => a.avg - b.avg)
    .slice(0, 3)
    .map((s) => s.subject);

  return {
    ...profile,
    masteryByTopic,
    weakTopics,
    weakSubjects,
    profileAlgorithmVersion: MASTERY_ALGORITHM_VERSION,
  };
}

export function findNearestActiveExam(
  countdowns: ExamCountdownsEnvelope | null | undefined,
  nowMs = Date.now(),
): { title: string; date: string; daysLeft: number } | null {
  if (!countdowns?.items?.length) return null;
  const upcoming = countdowns.items
    .filter((item) => item && !item.deletedAt && item.isActive && item.examDateAD)
    .map((item) => {
      const ts = Date.parse(`${item.examDateAD.slice(0, 10)}T00:00:00Z`);
      return {
        title: item.title,
        date: item.examDateAD.slice(0, 10),
        ts,
      };
    })
    .filter((item) => Number.isFinite(item.ts) && item.ts >= nowMs - MS_PER_DAY)
    .sort((a, b) => a.ts - b.ts)[0];
  if (!upcoming) return null;
  return {
    title: upcoming.title,
    date: upcoming.date,
    daysLeft: Math.max(0, Math.ceil((upcoming.ts - nowMs) / MS_PER_DAY)),
  };
}

/**
 * Exam Readiness Score (0–100):
 * Combines decayed topic mastery (55%), SRS retention (25%), and time-readiness buffer (20%).
 */
export function computeExamReadiness(
  profile: LearnerProfileEnvelope,
  countdowns: ExamCountdownsEnvelope | null | undefined,
  nowMs = Date.now(),
): ExamReadinessResult {
  const records = Object.values(profile.masteryByTopic);
  const assessedTopics = records.length;
  const averageMastery =
    assessedTopics > 0
      ? Math.round(
          records.reduce(
            (sum, r) => sum + applyForgettingCurveDecay(r.mastery, r.lastRevisedAt, nowMs),
            0,
          ) / assessedTopics,
        )
      : 0;
  const averageSrsRetention =
    assessedTopics > 0
      ? Math.round((records.reduce((sum, r) => sum + r.srsRetention, 0) / assessedTopics) * 100)
      : 0;

  const nearest = findNearestActiveExam(countdowns, nowMs);
  const urgencyLabel: ExamReadinessResult["urgencyLabel"] = !nearest
    ? "no_exam"
    : nearest.daysLeft <= 14
      ? "critical"
      : nearest.daysLeft <= 45
        ? "upcoming"
        : "steady";

  const timeFactor = !nearest
    ? 60
    : nearest.daysLeft >= 30
      ? Math.min(100, averageMastery + 15)
      : Math.max(0, Math.min(100, averageMastery * (0.65 + nearest.daysLeft / 100)));

  const score =
    assessedTopics === 0
      ? 0
      : Math.round(Math.max(0, Math.min(100, averageMastery * 0.55 + averageSrsRetention * 0.25 + timeFactor * 0.2)));

  return {
    score,
    averageMastery,
    averageSrsRetention,
    daysToNearestExam: nearest?.daysLeft ?? null,
    nearestExamTitle: nearest?.title ?? null,
    urgencyLabel,
    assessedTopics,
  };
}

/**
 * Explainable, Study-ROI-ordered recommendations using mastery decay,
 * error taxonomy, overdue flashcards, and upcoming exam proximity.
 */
export function buildRecommendations(
  profile: LearnerProfileEnvelope,
  countdowns: ExamCountdownsEnvelope | null | undefined,
  overdueSrsCount = 0,
  dismissedIds: ReadonlySet<string> = new Set(),
  nowMs = Date.now(),
): LearnerRecommendation[] {
  const recs: LearnerRecommendation[] = [];
  const nearest = findNearestActiveExam(countdowns, nowMs);
  const urgencyBoost = nearest ? (nearest.daysLeft <= 14 ? 25 : nearest.daysLeft <= 30 ? 15 : 5) : 0;

  if (overdueSrsCount > 0) {
    const id = "rec:srs-overdue";
    if (!dismissedIds.has(id)) {
      recs.push({
        id,
        kind: "srs_review",
        title: `Review ${overdueSrsCount} overdue flashcard${overdueSrsCount === 1 ? "" : "s"}`,
        reason: "Clearing overdue spaced-repetition cards delivers the highest retention gain per minute.",
        subject: "All Subjects",
        topic: "Spaced Repetition",
        href: "/srs",
        priority: 85 + Math.min(15, overdueSrsCount),
      });
    }
  }

  const topics = Object.values(profile.masteryByTopic).map((m) => ({
    ...m,
    effectiveMastery: applyForgettingCurveDecay(m.mastery, m.lastRevisedAt, nowMs),
  }));

  const weakest = [...topics]
    .filter((m) => m.effectiveMastery < 55)
    .sort((a, b) => a.effectiveMastery - b.effectiveMastery || b.repeatedMistakes - a.repeatedMistakes)[0];

  if (weakest) {
    const id = `rec:concept:${topicMasteryKey(weakest.subject, weakest.topic)}`;
    if (!dismissedIds.has(id)) {
      const decayed = weakest.effectiveMastery < weakest.mastery;
      recs.push({
        id,
        kind: "concept_explainer",
        title: `Revise ${weakest.topic} (${weakest.effectiveMastery}% mastery)`,
        reason: decayed
          ? `Mastery has faded from ${weakest.mastery}% due to time since last revision in ${weakest.subject}.`
          : `Low accuracy with ${weakest.repeatedMistakes} repeated mistake(s) in ${weakest.subject}.`,
        subject: weakest.subject,
        topic: weakest.topic,
        href: "/ai-tools",
        priority: 80 + urgencyBoost + (55 - weakest.effectiveMastery) * 0.3,
      });
    }
  }

  const dominantError = (Object.entries(profile.errorTaxonomy) as Array<[ErrorCategory, number]>)
    .filter(([, count]) => count >= 2)
    .sort((a, b) => b[1] - a[1])[0];

  if (dominantError && dominantError[0] === "formula") {
    const id = "rec:formula-errors";
    if (!dismissedIds.has(id)) {
      recs.push({
        id,
        kind: "formula_revision",
        title: "Drill Formula Sheets",
        reason: `You have ${dominantError[1]} recorded formula errors — focused sheet revision gives quick marks.`,
        subject: profile.weakSubjects[0] ?? "Physics",
        topic: "Key Formulas",
        href: "/formulas",
        priority: 76 + urgencyBoost,
      });
    }
  }

  if (nearest && nearest.daysLeft <= 21) {
    const id = `rec:mock:${nearest.date}`;
    if (!dismissedIds.has(id)) {
      recs.push({
        id,
        kind: "mock_exam",
        title: `Timed Mock for ${nearest.title}`,
        reason: `${nearest.daysLeft} day(s) remaining — exam simulation sharpens pacing and highlights gaps.`,
        subject: "All Subjects",
        topic: nearest.title,
        href: "/exams",
        priority: 82 + urgencyBoost,
      });
    }
  }

  const strongest = [...topics]
    .filter((m) => m.effectiveMastery >= 80 && m.attempts >= 3)
    .sort((a, b) => b.effectiveMastery - a.effectiveMastery)[0];

  if (strongest) {
    const id = `rec:adv:${topicMasteryKey(strongest.subject, strongest.topic)}`;
    if (!dismissedIds.has(id)) {
      recs.push({
        id,
        kind: "advanced_practice",
        title: `Challenge yourself on ${strongest.topic}`,
        reason: `Strong mastery (${strongest.effectiveMastery}%) — ready for entrance-level problems.`,
        subject: strongest.subject,
        topic: strongest.topic,
        href: "/practice",
        priority: 45,
      });
    }
  }

  return recs.sort((a, b) => b.priority - a.priority);
}

/**
 * Dynamic Study Plan Adjuster:
 * Preserves completed/skipped tasks and plan history; rebuilds today's pending
 * tasks prioritizing decayed/weak topics and exam proximity.
 */
export function regenerateTodayPlan(
  plan: StudyPlanRecord,
  profile: LearnerProfileEnvelope,
  countdowns: ExamCountdownsEnvelope | null | undefined,
  nowMs = Date.now(),
): StudyPlanRecord {
  const nowIso = new Date(nowMs).toISOString();
  const today = nowIso.slice(0, 10);
  const nearest = findNearestActiveExam(countdowns, nowMs);
  const budget = Math.max(30, Math.min(240, profile.studyMinutesPerDay || 60));

  const preserved = plan.tasks.filter(
    (t) => t.scheduledDate !== today || t.status !== "pending",
  );

  const rankedTopics = Object.values(profile.masteryByTopic)
    .map((m) => ({
      subject: m.subject,
      topic: m.topic,
      effective: applyForgettingCurveDecay(m.mastery, m.lastRevisedAt, nowMs),
      mistakes: m.repeatedMistakes,
    }))
    .sort((a, b) => a.effective - b.effective || b.mistakes - a.mistakes);

  const newTasks: StudyPlanTask[] = [];
  let remaining = budget;
  const slots = rankedTopics.slice(0, 3);

  if (slots.length > 0) {
    for (const slot of slots) {
      if (remaining < 20) break;
      const dur = Math.min(remaining, Math.max(20, Math.round(budget / Math.max(1, slots.length))));
      newTasks.push({
        id: `task_${today}_${slot.subject.toLowerCase().replace(/[^a-z0-9]+/g, "_")}_${slot.topic.toLowerCase().replace(/[^a-z0-9]+/g, "_")}`.slice(0, 64),
        subject: slot.subject,
        topic: slot.topic,
        scheduledDate: today,
        durationMinutes: dur,
        status: "pending",
        priority: slot.effective < 50 ? "high" : slot.effective < 75 ? "medium" : "low",
        completedAt: null,
        updatedAt: nowIso,
      });
      remaining -= dur;
    }
  } else {
    const fallbackSubject = profile.weakSubjects[0] ?? "Physics";
    newTasks.push({
      id: `task_${today}_core_revision`,
      subject: fallbackSubject,
      topic: nearest ? `${nearest.title} Core Revision` : "Core Concepts & Formula Review",
      scheduledDate: today,
      durationMinutes: Math.min(60, budget),
      status: "pending",
      priority: nearest && nearest.daysLeft <= 14 ? "high" : "medium",
      completedAt: null,
      updatedAt: nowIso,
    });
  }

  return {
    ...plan,
    updatedAt: nowIso,
    tasks: [...preserved, ...newTasks],
  };
}
