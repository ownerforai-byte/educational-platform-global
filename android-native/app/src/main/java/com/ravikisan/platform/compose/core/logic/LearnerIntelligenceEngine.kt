package com.ravikisan.platform.compose.core.logic

import com.ravikisan.platform.compose.core.contract.AiStudyPlansEnvelope
import com.ravikisan.platform.compose.core.contract.ErrorTaxonomyDto
import com.ravikisan.platform.compose.core.contract.ExamCountdownRecord
import com.ravikisan.platform.compose.core.contract.ExamCountdownsEnvelope
import com.ravikisan.platform.compose.core.contract.LearnerNamespaces
import com.ravikisan.platform.compose.core.contract.LearnerProfileEnvelope
import com.ravikisan.platform.compose.core.contract.LearnerRecommendationDto
import com.ravikisan.platform.compose.core.contract.LearningEventDto
import com.ravikisan.platform.compose.core.contract.LearningEventsEnvelope
import com.ravikisan.platform.compose.core.contract.StudyPlanRecord
import com.ravikisan.platform.compose.core.contract.StudyPlanTask
import com.ravikisan.platform.compose.core.contract.TopicMasteryRecord
import java.time.Instant
import java.time.LocalDate
import java.time.ZoneOffset
import kotlin.math.ceil
import kotlin.math.max
import kotlin.math.min
import kotlin.math.roundToInt

/**
 * Pure Kotlin parity engine for Unified Learner Intelligence (Android).
 *
 * Parity pinned 1-to-1 with:
 * - `frontend/lib/learner/mastery-engine.ts`
 * - `frontend/lib/state/user-state.ts` (conflict-safe mergers)
 */
object LearnerIntelligenceEngine {
    const val DECAY_GRACE_DAYS = 7.0
    const val DECAY_POINTS_PER_DAY = 1.5
    const val DECAY_MAX_PENALTY = 25.0
    const val DECAY_FLOOR = 15
    private const val MS_PER_DAY = 86_400_000.0

    data class ExamReadiness(
        val score: Int,
        val averageMastery: Int,
        val averageSrsRetention: Int,
        val daysToNearestExam: Int?,
        val nearestExamTitle: String?,
        val urgencyLabel: String,
        val assessedTopics: Int,
    )

    data class NearestExam(
        val title: String,
        val date: String,
        val daysLeft: Int,
    )

    fun topicKey(subject: String, topic: String): String =
        "${subject.trim().lowercase()}::${topic.trim().lowercase()}"

    fun applyForgettingCurveDecay(
        rawMastery: Double,
        lastRevisedAt: String?,
        nowMs: Long = System.currentTimeMillis(),
    ): Int {
        val clamped = rawMastery.coerceIn(0.0, 100.0)
        val lastMs = parseEpochMs(lastRevisedAt) ?: return clamped.roundToInt()
        val daysSince = max(0.0, (nowMs - lastMs) / MS_PER_DAY)
        if (daysSince <= DECAY_GRACE_DAYS) return clamped.roundToInt()
        val penalty = min(DECAY_MAX_PENALTY, (daysSince - DECAY_GRACE_DAYS) * DECAY_POINTS_PER_DAY)
        if (clamped <= DECAY_FLOOR) return clamped.roundToInt()
        return max(DECAY_FLOOR.toDouble(), clamped - penalty).roundToInt()
    }

    fun masteryStatus(mastery: Int): String = when {
        mastery >= 75 -> "strong"
        mastery >= 50 -> "improving"
        else -> "needs_attention"
    }

    fun computeTopicMastery(
        subject: String,
        topic: String,
        attempts: Int,
        correct: Int,
        repeatedMistakes: Int,
        srsRetention: Double,
        revisionCount: Int,
        lastRevisedAt: String?,
        nowMs: Long = System.currentTimeMillis(),
    ): TopicMasteryRecord {
        val safeAttempts = max(0, attempts)
        val safeCorrect = correct.coerceIn(0, safeAttempts)
        val safeMistakes = max(0, repeatedMistakes)
        val safeRetention = srsRetention.coerceIn(0.0, 1.0)
        val safeRevisions = max(0, revisionCount)

        val accuracy = if (safeAttempts > 0) safeCorrect.toDouble() / safeAttempts else 0.0
        val confidence = when {
            safeAttempts > 0 -> min(1.0, safeAttempts / 5.0)
            safeRevisions > 0 -> 0.35
            else -> 0.0
        }
        val repeatPenalty = min(18.0, safeMistakes * 4.0)
        val revisionBonus = min(15.0, safeRevisions * 3.0)

        val rawScore = if (safeAttempts == 0 && safeRevisions == 0) {
            0.0
        } else {
            accuracy * 55.0 * (0.4 + 0.6 * confidence) +
                safeRetention * 30.0 +
                revisionBonus -
                repeatPenalty
        }

        val decayed = if (safeAttempts == 0 && safeRevisions == 0) {
            0
        } else {
            applyForgettingCurveDecay(rawScore, lastRevisedAt, nowMs)
        }

        return TopicMasteryRecord(
            topic = topic.trim().ifEmpty { subject.trim() },
            subject = subject.trim().ifEmpty { "General" },
            mastery = decayed,
            status = masteryStatus(decayed),
            attempts = safeAttempts,
            correct = safeCorrect,
            repeatedMistakes = safeMistakes,
            srsRetention = safeRetention,
            revisionCount = safeRevisions,
            lastRevisedAt = lastRevisedAt,
            updatedAt = Instant.ofEpochMilli(nowMs).toString(),
        )
    }

    fun recalculateProfile(
        profile: LearnerProfileEnvelope,
        nowMs: Long = System.currentTimeMillis(),
    ): LearnerProfileEnvelope {
        val updatedMap = mutableMapOf<String, TopicMasteryRecord>()
        val bySubject = mutableMapOf<String, MutableList<Int>>()

        profile.masteryByTopic.forEach { (k, rec) ->
            val updated = computeTopicMastery(
                subject = rec.subject,
                topic = rec.topic,
                attempts = rec.attempts,
                correct = rec.correct,
                repeatedMistakes = rec.repeatedMistakes,
                srsRetention = rec.srsRetention,
                revisionCount = rec.revisionCount,
                lastRevisedAt = rec.lastRevisedAt,
                nowMs = nowMs,
            )
            updatedMap[k] = updated
            bySubject.getOrPut(updated.subject.ifBlank { "General" }) { mutableListOf() }
                .add(updated.mastery)
        }

        val weakTopics = updatedMap.values
            .filter { it.mastery < 70 }
            .sortedWith(compareBy<TopicMasteryRecord> { it.mastery }.thenByDescending { it.repeatedMistakes })
            .take(5)
            .map { it.topic }

        val weakSubjects = bySubject.entries
            .map { (subj, list) -> subj to list.average() }
            .filter { it.second < 75.0 }
            .sortedBy { it.second }
            .take(3)
            .map { it.first }

        return profile.copy(
            masteryByTopic = updatedMap,
            weakTopics = weakTopics,
            weakSubjects = weakSubjects,
            profileAlgorithmVersion = LearnerNamespaces.PROFILE_ALGORITHM_VERSION,
        )
    }

    fun findNearestActiveExam(
        countdowns: ExamCountdownsEnvelope?,
        nowMs: Long = System.currentTimeMillis(),
    ): NearestExam? {
        val items = countdowns?.items.orEmpty()
        return items
            .filter { it.deletedAt == null && it.isActive && it.examDateAD.length >= 10 }
            .mapNotNull { item ->
                val date = item.examDateAD.take(10)
                val ts = runCatching {
                    LocalDate.parse(date).atStartOfDay().toInstant(ZoneOffset.UTC).toEpochMilli()
                }.getOrNull() ?: return@mapNotNull null
                if (ts < nowMs - MS_PER_DAY) return@mapNotNull null
                Triple(item.title, date, ts)
            }
            .minByOrNull { it.third }
            ?.let { (title, date, ts) ->
                NearestExam(
                    title = title,
                    date = date,
                    daysLeft = max(0, ceil((ts - nowMs) / MS_PER_DAY).toInt()),
                )
            }
    }

    fun computeExamReadiness(
        profile: LearnerProfileEnvelope,
        countdowns: ExamCountdownsEnvelope?,
        nowMs: Long = System.currentTimeMillis(),
    ): ExamReadiness {
        val records = profile.masteryByTopic.values.toList()
        val assessed = records.size
        val avgMastery = if (assessed > 0) {
            records.map { applyForgettingCurveDecay(it.mastery.toDouble(), it.lastRevisedAt, nowMs) }
                .average()
                .roundToInt()
        } else 0
        val avgRetention = if (assessed > 0) {
            (records.map { it.srsRetention }.average() * 100.0).roundToInt()
        } else 0
        val nearest = findNearestActiveExam(countdowns, nowMs)
        val urgency = when {
            nearest == null -> "no_exam"
            nearest.daysLeft <= 14 -> "critical"
            nearest.daysLeft <= 45 -> "upcoming"
            else -> "steady"
        }
        val timeFactor = when {
            nearest == null -> 60.0
            nearest.daysLeft >= 30 -> min(100.0, avgMastery + 15.0)
            else -> (avgMastery * (0.65 + nearest.daysLeft / 100.0)).coerceIn(0.0, 100.0)
        }
        val score = if (assessed == 0) 0 else {
            (avgMastery * 0.55 + avgRetention * 0.25 + timeFactor * 0.2).roundToInt().coerceIn(0, 100)
        }
        return ExamReadiness(
            score = score,
            averageMastery = avgMastery,
            averageSrsRetention = avgRetention,
            daysToNearestExam = nearest?.daysLeft,
            nearestExamTitle = nearest?.title,
            urgencyLabel = urgency,
            assessedTopics = assessed,
        )
    }

    fun buildRecommendations(
        profile: LearnerProfileEnvelope,
        countdowns: ExamCountdownsEnvelope?,
        overdueSrsCount: Int = 0,
        nowMs: Long = System.currentTimeMillis(),
    ): List<LearnerRecommendationDto> {
        val recs = mutableListOf<LearnerRecommendationDto>()
        val nearest = findNearestActiveExam(countdowns, nowMs)
        val urgencyBoost = when {
            nearest == null -> 0
            nearest.daysLeft <= 14 -> 25
            nearest.daysLeft <= 30 -> 15
            else -> 5
        }

        if (overdueSrsCount > 0) {
            recs.add(
                LearnerRecommendationDto(
                    id = "rec:srs-overdue",
                    kind = "srs_review",
                    title = "Review $overdueSrsCount overdue flashcard${if (overdueSrsCount == 1) "" else "s"}",
                    reason = "Clearing overdue spaced-repetition cards delivers the highest retention gain per minute.",
                    subject = "All Subjects",
                    topic = "Spaced Repetition",
                    href = "srs",
                    priority = 85 + min(15, overdueSrsCount),
                ),
            )
        }

        val effectiveTopics = profile.masteryByTopic.values.map { rec ->
            rec to applyForgettingCurveDecay(rec.mastery.toDouble(), rec.lastRevisedAt, nowMs)
        }
        val weakest = effectiveTopics
            .filter { it.second < 55 }
            .minWithOrNull(compareBy<Pair<TopicMasteryRecord, Int>> { it.second }.thenByDescending { it.first.repeatedMistakes })
        if (weakest != null) {
            val (rec, eff) = weakest
            val reason = if (eff < rec.mastery) {
                "Mastery faded from ${rec.mastery}% due to time since last revision in ${rec.subject}."
            } else {
                "Low accuracy with ${rec.repeatedMistakes} repeated mistake(s) in ${rec.subject}."
            }
            recs.add(
                LearnerRecommendationDto(
                    id = "rec:concept:${topicKey(rec.subject, rec.topic)}",
                    kind = "concept_explainer",
                    title = "Revise ${rec.topic} ($eff% mastery)",
                    reason = reason,
                    subject = rec.subject,
                    topic = rec.topic,
                    href = "ai-tools",
                    priority = (80 + urgencyBoost + ((55 - eff) * 0.3).toInt()),
                ),
            )
        }

        val tax = profile.errorTaxonomy
        val dominant = listOf(
            "conceptual" to tax.conceptual,
            "formula" to tax.formula,
            "calculation" to tax.calculation,
            "time" to tax.time,
        ).filter { it.second >= 2 }.maxByOrNull { it.second }
        if (dominant?.first == "formula") {
            recs.add(
                LearnerRecommendationDto(
                    id = "rec:formula-errors",
                    kind = "formula_revision",
                    title = "Drill Formula Sheets",
                    reason = "You have ${dominant.second} recorded formula errors — sheet revision gives fast marks.",
                    subject = profile.weakSubjects.firstOrNull() ?: "Physics",
                    topic = "Key Formulas",
                    href = "formulas",
                    priority = 76 + urgencyBoost,
                ),
            )
        }

        if (nearest != null && nearest.daysLeft <= 21) {
            recs.add(
                LearnerRecommendationDto(
                    id = "rec:mock:${nearest.date}",
                    kind = "mock_exam",
                    title = "Timed Mock for ${nearest.title}",
                    reason = "${nearest.daysLeft} day(s) left — timed simulation sharpens pacing.",
                    subject = "All Subjects",
                    topic = nearest.title,
                    href = "mock-exams",
                    priority = 82 + urgencyBoost,
                ),
            )
        }

        val strongest = effectiveTopics
            .filter { it.second >= 80 && it.first.attempts >= 3 }
            .maxByOrNull { it.second }
        if (strongest != null) {
            val (rec, eff) = strongest
            recs.add(
                LearnerRecommendationDto(
                    id = "rec:adv:${topicKey(rec.subject, rec.topic)}",
                    kind = "advanced_practice",
                    title = "Challenge yourself on ${rec.topic}",
                    reason = "Strong mastery ($eff%) — ready for entrance-level problems.",
                    subject = rec.subject,
                    topic = rec.topic,
                    href = "practice",
                    priority = 45,
                ),
            )
        }

        return recs.sortedByDescending { it.priority }
    }

    fun regenerateTodayPlan(
        plan: StudyPlanRecord,
        profile: LearnerProfileEnvelope,
        countdowns: ExamCountdownsEnvelope?,
        nowMs: Long = System.currentTimeMillis(),
    ): StudyPlanRecord {
        val nowIso = Instant.ofEpochMilli(nowMs).toString()
        val today = nowIso.take(10)
        val nearest = findNearestActiveExam(countdowns, nowMs)
        val budget = profile.studyMinutesPerDay.coerceIn(30, 240)

        val preserved = plan.tasks.filter { it.scheduledDate != today || it.status != "pending" }
        val ranked = profile.masteryByTopic.values
            .map { rec ->
                Triple(
                    rec,
                    applyForgettingCurveDecay(rec.mastery.toDouble(), rec.lastRevisedAt, nowMs),
                    rec.repeatedMistakes,
                )
            }
            .sortedWith(compareBy<Triple<TopicMasteryRecord, Int, Int>> { it.second }.thenByDescending { it.third })

        val newTasks = mutableListOf<StudyPlanTask>()
        var remaining = budget
        val slots = ranked.take(3)
        if (slots.isNotEmpty()) {
            for ((rec, eff, _) in slots) {
                if (remaining < 20) break
                val dur = min(remaining, max(20, (budget.toDouble() / slots.size).roundToInt()))
                val safeSlug = "${rec.subject}_${rec.topic}".lowercase().replace(Regex("[^a-z0-9]+"), "_")
                newTasks.add(
                    StudyPlanTask(
                        id = "task_${today}_$safeSlug".take(64),
                        subject = rec.subject,
                        topic = rec.topic,
                        scheduledDate = today,
                        durationMinutes = dur,
                        status = "pending",
                        priority = when {
                            eff < 50 -> "high"
                            eff < 75 -> "medium"
                            else -> "low"
                        },
                        completedAt = null,
                        updatedAt = nowIso,
                    ),
                )
                remaining -= dur
            }
        } else {
            newTasks.add(
                StudyPlanTask(
                    id = "task_${today}_core_revision",
                    subject = profile.weakSubjects.firstOrNull() ?: "Physics",
                    topic = nearest?.let { "${it.title} Core Revision" } ?: "Core Concepts & Formula Review",
                    scheduledDate = today,
                    durationMinutes = min(60, budget),
                    status = "pending",
                    priority = if (nearest != null && nearest.daysLeft <= 14) "high" else "medium",
                    completedAt = null,
                    updatedAt = nowIso,
                ),
            )
        }

        return plan.copy(updatedAt = nowIso, tasks = preserved + newTasks)
    }

    // ── Conflict-safe namespace mergers (parity with frontend/lib/state/user-state.ts) ──

    fun mergeExamCountdowns(
        local: ExamCountdownsEnvelope,
        remote: ExamCountdownsEnvelope?,
    ): ExamCountdownsEnvelope {
        if (remote == null) return local
        val byId = local.items.associateBy { it.id }.toMutableMap()
        for (incoming in remote.items) {
            val existing = byId[incoming.id]
            if (existing == null) {
                byId[incoming.id] = incoming
                continue
            }
            val exDel = existing.deletedAt
            val inDel = incoming.deletedAt
            if (exDel != null && inDel == null && exDel >= incoming.updatedAt) continue
            if (inDel != null && exDel == null && inDel >= existing.updatedAt) {
                byId[incoming.id] = incoming
                continue
            }
            if (incoming.updatedAt > existing.updatedAt ||
                (incoming.updatedAt == existing.updatedAt && inDel != null && exDel == null)
            ) {
                byId[incoming.id] = incoming
            }
        }
        return ExamCountdownsEnvelope(
            schemaVersion = maxOf(local.schemaVersion, remote.schemaVersion, LearnerNamespaces.SCHEMA_VERSION),
            updatedAt = maxIso(local.updatedAt, remote.updatedAt),
            items = byId.values.sortedBy { it.id },
        )
    }

    private fun taskRank(status: String): Int = when (status) {
        "completed" -> 3
        "skipped" -> 2
        else -> 1
    }

    fun mergeStudyPlans(
        local: AiStudyPlansEnvelope,
        remote: AiStudyPlansEnvelope?,
    ): AiStudyPlansEnvelope {
        if (remote == null) return local
        val byId = local.plans.associateBy { it.id }.toMutableMap()
        for (incoming in remote.plans) {
            val existing = byId[incoming.id]
            if (existing == null) {
                byId[incoming.id] = incoming
                continue
            }
            if (existing.deletedAt != null && incoming.deletedAt == null && existing.deletedAt >= incoming.updatedAt) {
                continue
            }
            val tasks = existing.tasks.associateBy { it.id }.toMutableMap()
            for (t in incoming.tasks) {
                val prev = tasks[t.id]
                if (prev == null || t.updatedAt > prev.updatedAt ||
                    (t.updatedAt == prev.updatedAt && taskRank(t.status) > taskRank(prev.status))
                ) {
                    tasks[t.id] = t
                }
            }
            val pick = if (incoming.updatedAt > existing.updatedAt) incoming else existing
            val mergedDel = when {
                incoming.deletedAt != null && (existing.deletedAt == null || incoming.deletedAt >= existing.deletedAt) -> incoming.deletedAt
                else -> existing.deletedAt
            }
            byId[incoming.id] = pick.copy(
                tasks = tasks.values.sortedWith(compareBy({ it.scheduledDate }, { it.id })),
                deletedAt = mergedDel,
                updatedAt = maxIso(existing.updatedAt, incoming.updatedAt),
            )
        }
        return AiStudyPlansEnvelope(
            schemaVersion = maxOf(local.schemaVersion, remote.schemaVersion, LearnerNamespaces.SCHEMA_VERSION),
            updatedAt = maxIso(local.updatedAt, remote.updatedAt),
            plans = byId.values.sortedByDescending { it.updatedAt },
        )
    }

    fun mergeLearnerProfile(
        local: LearnerProfileEnvelope,
        remote: LearnerProfileEnvelope?,
    ): LearnerProfileEnvelope {
        if (remote == null) return local
        val winner = if (remote.updatedAt > local.updatedAt) remote else local
        val mastery = local.masteryByTopic.toMutableMap()
        remote.masteryByTopic.forEach { (k, incoming) ->
            val existing = mastery[k]
            if (existing == null) {
                mastery[k] = incoming
            } else {
                val newer = if (incoming.updatedAt >= existing.updatedAt) incoming else existing
                mastery[k] = newer.copy(
                    attempts = max(existing.attempts, incoming.attempts),
                    correct = max(existing.correct, incoming.correct),
                    repeatedMistakes = max(existing.repeatedMistakes, incoming.repeatedMistakes),
                    revisionCount = max(existing.revisionCount, incoming.revisionCount),
                    lastRevisedAt = maxIsoOrNull(existing.lastRevisedAt, incoming.lastRevisedAt),
                    updatedAt = maxIso(existing.updatedAt, incoming.updatedAt),
                )
            }
        }
        val weakTopics = mastery.values
            .filter { it.mastery < 70 }
            .sortedBy { it.mastery }
            .take(5)
            .map { it.topic }
        return LearnerProfileEnvelope(
            schemaVersion = maxOf(local.schemaVersion, remote.schemaVersion, LearnerNamespaces.SCHEMA_VERSION),
            updatedAt = maxIso(local.updatedAt, remote.updatedAt),
            weakSubjects = winner.weakSubjects,
            weakTopics = weakTopics.ifEmpty { winner.weakTopics },
            errorTaxonomy = ErrorTaxonomyDto(
                conceptual = max(local.errorTaxonomy.conceptual, remote.errorTaxonomy.conceptual),
                formula = max(local.errorTaxonomy.formula, remote.errorTaxonomy.formula),
                calculation = max(local.errorTaxonomy.calculation, remote.errorTaxonomy.calculation),
                time = max(local.errorTaxonomy.time, remote.errorTaxonomy.time),
            ),
            masteryByTopic = mastery,
            targetExam = winner.targetExam,
            preferredBoard = winner.preferredBoard,
            studyMinutesPerDay = winner.studyMinutesPerDay,
            lastActiveAt = maxIso(local.lastActiveAt, remote.lastActiveAt),
            profileAlgorithmVersion = maxOf(
                local.profileAlgorithmVersion,
                remote.profileAlgorithmVersion,
                LearnerNamespaces.PROFILE_ALGORITHM_VERSION,
            ),
        )
    }

    fun mergeLearningEvents(
        local: LearningEventsEnvelope,
        remote: LearningEventsEnvelope?,
    ): LearningEventsEnvelope {
        if (remote == null) return local
        val byId = LinkedHashMap<String, LearningEventDto>()
        local.events.forEach { byId[it.eventId] = it }
        remote.events.forEach { if (!byId.containsKey(it.eventId)) byId[it.eventId] = it }
        val sorted = byId.values.sortedBy { it.timestamp }
        val capped = if (sorted.size > LearnerNamespaces.MAX_LEARNING_EVENTS) {
            sorted.takeLast(LearnerNamespaces.MAX_LEARNING_EVENTS)
        } else sorted
        return LearningEventsEnvelope(
            schemaVersion = maxOf(local.schemaVersion, remote.schemaVersion, LearnerNamespaces.SCHEMA_VERSION),
            updatedAt = maxIso(local.updatedAt, remote.updatedAt),
            events = capped,
        )
    }

    private fun parseEpochMs(iso: String?): Long? =
        if (iso.isNullOrBlank()) null else runCatching { Instant.parse(iso).toEpochMilli() }.getOrNull()

    private fun maxIso(a: String, b: String): String = when {
        a >= b && a.isNotEmpty() -> a
        b.isNotEmpty() -> b
        else -> Instant.now().toString()
    }

    private fun maxIsoOrNull(a: String?, b: String?): String? = when {
        a == null -> b
        b == null -> a
        a >= b -> a
        else -> b
    }
}
