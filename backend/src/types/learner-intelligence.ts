/**
 * Shared backend JSON contracts for Unified Learner Intelligence namespaces.
 * Mirrors `frontend/types/learner-intelligence.ts` and
 * `android-native/.../core/contract/LearnerIntelligenceContracts.kt`.
 */

export const EXAM_COUNTDOWNS_NAMESPACE = "exam_countdowns";
export const AI_STUDY_PLANS_NAMESPACE = "ai_study_plans";
export const LEARNER_PROFILE_NAMESPACE = "learner_profile";
export const LEARNING_EVENTS_NAMESPACE = "learning_events";

export interface ErrorTaxonomy {
  conceptual: number;
  formula: number;
  calculation: number;
  time: number;
}

export interface TopicMasteryRecord {
  topic: string;
  subject: string;
  mastery: number;
  status: "needs_attention" | "improving" | "strong";
  attempts: number;
  correct: number;
  repeatedMistakes: number;
  srsRetention: number;
  revisionCount: number;
  lastRevisedAt: string | null;
  updatedAt: string;
}

export interface LearnerProfilePayload {
  schemaVersion?: number;
  updatedAt?: string;
  weakSubjects?: string[];
  weakTopics?: string[];
  errorTaxonomy?: Partial<ErrorTaxonomy>;
  masteryByTopic?: Record<string, Partial<TopicMasteryRecord>>;
  targetExam?: string;
  preferredBoard?: string;
  studyMinutesPerDay?: number;
  lastActiveAt?: string;
  profileAlgorithmVersion?: number;
}

export interface ExamCountdownItemPayload {
  id?: string;
  title?: string;
  examDate?: string;
  examDateAD?: string;
  isActive?: boolean;
  deletedAt?: string | null;
}

export interface ExamCountdownsPayload {
  schemaVersion?: number;
  updatedAt?: string;
  items?: ExamCountdownItemPayload[];
}
