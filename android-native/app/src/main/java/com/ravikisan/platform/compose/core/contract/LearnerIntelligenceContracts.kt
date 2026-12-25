package com.ravikisan.platform.compose.core.contract

import kotlinx.serialization.Serializable

/**
 * Shared Kotlin JSON contracts for Unified Learner Intelligence (Android).
 *
 * Parity pinned 1-to-1 with:
 * - `frontend/types/learner-intelligence.ts`
 * - `backend/src/types/learner-intelligence.ts`
 *
 * All four namespaces ride `/api/user-state/{namespace}` via [UserStateSyncClient].
 */
object LearnerNamespaces {
    const val EXAM_COUNTDOWNS = "exam_countdowns"
    const val AI_STUDY_PLANS = "ai_study_plans"
    const val LEARNER_PROFILE = "learner_profile"
    const val LEARNING_EVENTS = "learning_events"
    const val SCHEMA_VERSION = 1
    const val PROFILE_ALGORITHM_VERSION = 1
    const val MAX_LEARNING_EVENTS = 500
    const val AUTO_SRS_SESSION_CAP = 10
}

@Serializable
data class ExamCountdownRecord(
    val id: String,
    val title: String,
    val subject: String = "All Subjects",
    val examType: String = "board",
    val calendar: String = "BS",
    val examDate: String,
    val examDateAD: String,
    val timezone: String = "Asia/Kathmandu",
    val colorHex: Long = 0xFF0B6B8AL,
    val isActive: Boolean = true,
    val createdAt: String = "",
    val updatedAt: String = "",
    val deletedAt: String? = null,
)

@Serializable
data class ExamCountdownsEnvelope(
    val schemaVersion: Int = LearnerNamespaces.SCHEMA_VERSION,
    val updatedAt: String = "",
    val items: List<ExamCountdownRecord> = emptyList(),
)

@Serializable
data class StudyPlanTask(
    val id: String,
    val subject: String,
    val topic: String,
    val scheduledDate: String,
    val durationMinutes: Int = 45,
    val status: String = "pending",
    val priority: String = "medium",
    val completedAt: String? = null,
    val updatedAt: String = "",
)

@Serializable
data class StudyPlanRecord(
    val id: String,
    val title: String,
    val targetExam: String = "",
    val examId: String? = null,
    val markdown: String = "",
    val createdAt: String = "",
    val updatedAt: String = "",
    val status: String = "active",
    val tasks: List<StudyPlanTask> = emptyList(),
    val deletedAt: String? = null,
)

@Serializable
data class AiStudyPlansEnvelope(
    val schemaVersion: Int = LearnerNamespaces.SCHEMA_VERSION,
    val updatedAt: String = "",
    val plans: List<StudyPlanRecord> = emptyList(),
)

@Serializable
data class ErrorTaxonomyDto(
    val conceptual: Int = 0,
    val formula: Int = 0,
    val calculation: Int = 0,
    val time: Int = 0,
)

@Serializable
data class TopicMasteryRecord(
    val topic: String,
    val subject: String,
    val mastery: Int = 0,
    val status: String = "needs_attention",
    val attempts: Int = 0,
    val correct: Int = 0,
    val repeatedMistakes: Int = 0,
    val srsRetention: Double = 0.0,
    val revisionCount: Int = 0,
    val lastRevisedAt: String? = null,
    val updatedAt: String = "",
)

@Serializable
data class LearnerProfileEnvelope(
    val schemaVersion: Int = LearnerNamespaces.SCHEMA_VERSION,
    val updatedAt: String = "",
    val weakSubjects: List<String> = emptyList(),
    val weakTopics: List<String> = emptyList(),
    val errorTaxonomy: ErrorTaxonomyDto = ErrorTaxonomyDto(),
    val masteryByTopic: Map<String, TopicMasteryRecord> = emptyMap(),
    val targetExam: String = "",
    val preferredBoard: String = "neb-nepal",
    val studyMinutesPerDay: Int = 60,
    val lastActiveAt: String = "",
    val profileAlgorithmVersion: Int = LearnerNamespaces.PROFILE_ALGORITHM_VERSION,
)

@Serializable
data class LearningEventDto(
    val eventId: String,
    val eventType: String,
    val questionId: String? = null,
    val subject: String = "General",
    val topic: String = "",
    val source: String = "interactive_quiz",
    val errorType: String? = null,
    val timestamp: String = "",
)

@Serializable
data class LearningEventsEnvelope(
    val schemaVersion: Int = LearnerNamespaces.SCHEMA_VERSION,
    val updatedAt: String = "",
    val events: List<LearningEventDto> = emptyList(),
)

@Serializable
data class LearnerRecommendationDto(
    val id: String,
    val kind: String,
    val title: String,
    val reason: String,
    val subject: String,
    val topic: String,
    val href: String,
    val priority: Int = 0,
)
