package com.ravikisan.platform.compose.data.repository

import android.content.Context
import com.google.firebase.auth.FirebaseAuth
import com.ravikisan.platform.compose.core.contract.AiStudyPlansEnvelope
import com.ravikisan.platform.compose.core.contract.ExamCountdownRecord
import com.ravikisan.platform.compose.core.contract.ExamCountdownsEnvelope
import com.ravikisan.platform.compose.core.contract.LearnerNamespaces
import com.ravikisan.platform.compose.core.contract.LearnerProfileEnvelope
import com.ravikisan.platform.compose.core.contract.LearningEventDto
import com.ravikisan.platform.compose.core.contract.LearningEventsEnvelope
import com.ravikisan.platform.compose.core.contract.StudyPlanRecord
import com.ravikisan.platform.compose.core.logic.LearnerIntelligenceEngine
import com.ravikisan.platform.compose.data.api.RnApi
import com.ravikisan.platform.compose.data.db.FieldCipher
import com.ravikisan.platform.compose.data.session.SessionStore
import com.ravikisan.platform.compose.ui.screens.srs.FlashcardCard
import com.ravikisan.platform.compose.ui.screens.srs.FlashcardDeck
import com.ravikisan.platform.compose.ui.screens.srs.decodeFlashcardDecks
import com.ravikisan.platform.compose.ui.screens.srs.encodeFlashcardDecks
import com.ravikisan.platform.compose.ui.screens.srs.local.FlashcardDeckStore
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.encodeToJsonElement
import java.time.Instant

/**
 * Unified offline-first repository for the 4 Learner Intelligence namespaces:
 * `exam_countdowns`, `ai_study_plans`, `learner_profile`, `learning_events`.
 *
 * Reuses [UserStateSyncClient] (zero duplicate sync layers) and [FieldCipher]
 * for encrypted account-scoped local persistence. Exposes live [lastSyncedAt]
 * and [pendingSyncCount] for UI sync indicators.
 */
object LearnerIntelligenceRepository {
    private const val PREFS_PREFIX = "rn_learner_intel_v1_"
    private const val KEY_COUNTDOWNS = "countdowns"
    private const val KEY_PLANS = "plans"
    private const val KEY_PROFILE = "profile"
    private const val KEY_EVENTS = "events"
    private const val KEY_AUTO_SRS_IDS = "auto_srs_ids"
    private const val KEY_PENDING_SRS = "pending_auto_srs"
    private const val KEY_LAST_SYNC = "last_synced_at"
    private const val KEY_PENDING_COUNT = "pending_sync_count"
    private const val AUTO_SRS_DECK_ID = "auto-srs-mistakes"

    private val json = Json { ignoreUnknownKeys = true; encodeDefaults = true }
    private val cipher by lazy { FieldCipher() }
    private val syncMutex = Mutex()
    private var sessionAutoSrsCount = 0

    @Volatile
    private var deckStoreRef: FlashcardDeckStore? = null

    fun bindDeckStore(store: FlashcardDeckStore) {
        deckStoreRef = store
    }

    data class AutoSrsCandidate(
        val questionId: String,
        val subject: String,
        val topic: String,
        val front: String,
        val back: String,
        val errorType: String = "conceptual",
    )

    private val _profile = MutableStateFlow(LearnerProfileEnvelope())
    val profile: StateFlow<LearnerProfileEnvelope> = _profile.asStateFlow()

    private val _countdowns = MutableStateFlow(ExamCountdownsEnvelope())
    val countdowns: StateFlow<ExamCountdownsEnvelope> = _countdowns.asStateFlow()

    private val _plans = MutableStateFlow(AiStudyPlansEnvelope())
    val plans: StateFlow<AiStudyPlansEnvelope> = _plans.asStateFlow()

    private val _events = MutableStateFlow(LearningEventsEnvelope())
    val events: StateFlow<LearningEventsEnvelope> = _events.asStateFlow()

    private val _lastSyncedAt = MutableStateFlow<String?>(null)
    val lastSyncedAt: StateFlow<String?> = _lastSyncedAt.asStateFlow()

    private val _pendingSyncCount = MutableStateFlow(0)
    val pendingSyncCount: StateFlow<Int> = _pendingSyncCount.asStateFlow()

    private fun resolvedUid(uid: String?): String =
        uid?.trim()?.takeIf { it.isNotEmpty() }
            ?: runCatching { FirebaseAuth.getInstance().currentUser?.uid }.getOrNull()
            ?: "guest"

    private fun prefs(context: Context, uid: String) =
        context.applicationContext.getSharedPreferences("$PREFS_PREFIX$uid", Context.MODE_PRIVATE)

    fun loadLocal(context: Context, uid: String? = null) {
        val cleanUid = resolvedUid(uid)
        val p = prefs(context, cleanUid)
        _countdowns.value = readSealed(p.getString(KEY_COUNTDOWNS, null)) ?: ExamCountdownsEnvelope()
        _plans.value = readSealed(p.getString(KEY_PLANS, null)) ?: AiStudyPlansEnvelope()
        _profile.value = LearnerIntelligenceEngine.recalculateProfile(
            readSealed(p.getString(KEY_PROFILE, null)) ?: LearnerProfileEnvelope(),
        )
        _events.value = readSealed(p.getString(KEY_EVENTS, null)) ?: LearningEventsEnvelope()
        _lastSyncedAt.value = p.getString(KEY_LAST_SYNC, null)
        _pendingSyncCount.value = p.getInt(KEY_PENDING_COUNT, 0)
    }

    fun recordEvent(
        context: Context,
        uid: String? = null,
        event: LearningEventDto,
        autoSrsCandidate: AutoSrsCandidate? = null,
    ): Boolean {
        val cleanUid = resolvedUid(uid)
        val curEvents = _events.value
        if (curEvents.events.any { it.eventId == event.eventId }) return false

        val nowIso = event.timestamp.ifBlank { Instant.now().toString() }
        val normalizedEvent = event.copy(timestamp = nowIso)
        val nextList = (curEvents.events + normalizedEvent)
            .sortedBy { it.timestamp }
            .takeLast(LearnerNamespaces.MAX_LEARNING_EVENTS)
        val nextEvents = LearningEventsEnvelope(
            schemaVersion = LearnerNamespaces.SCHEMA_VERSION,
            updatedAt = nowIso,
            events = nextList,
        )
        _events.value = nextEvents
        writeSealed(context, cleanUid, KEY_EVENTS, nextEvents)

        val curProfile = _profile.value
        val tKey = LearnerIntelligenceEngine.topicKey(event.subject, event.topic.ifBlank { event.subject })
        val prev = curProfile.masteryByTopic[tKey]
        var attempts = prev?.attempts ?: 0
        var correct = prev?.correct ?: 0
        var repeatedMistakes = prev?.repeatedMistakes ?: 0
        var revisionCount = prev?.revisionCount ?: 0
        var srsRetention = prev?.srsRetention ?: 0.0
        var lastRevisedAt = prev?.lastRevisedAt
        var tax = curProfile.errorTaxonomy

        when (event.eventType) {
            "question_correct" -> {
                attempts += 1
                correct += 1
                lastRevisedAt = nowIso
            }
            "question_wrong" -> {
                attempts += 1
                repeatedMistakes += 1
                lastRevisedAt = nowIso
                tax = when (event.errorType ?: "conceptual") {
                    "formula" -> tax.copy(formula = tax.formula + 1)
                    "calculation" -> tax.copy(calculation = tax.calculation + 1)
                    "time" -> tax.copy(time = tax.time + 1)
                    else -> tax.copy(conceptual = tax.conceptual + 1)
                }
            }
            "flashcard_reviewed" -> {
                revisionCount += 1
                srsRetention = (srsRetention + 0.12).coerceAtMost(1.0)
                lastRevisedAt = nowIso
            }
            "topic_completed" -> {
                revisionCount += 1
                lastRevisedAt = nowIso
            }
        }

        val updatedMastery = LearnerIntelligenceEngine.computeTopicMastery(
            subject = event.subject,
            topic = event.topic.ifBlank { event.subject },
            attempts = attempts,
            correct = correct,
            repeatedMistakes = repeatedMistakes,
            srsRetention = srsRetention,
            revisionCount = revisionCount,
            lastRevisedAt = lastRevisedAt,
        )
        val nextProfile = LearnerIntelligenceEngine.recalculateProfile(
            curProfile.copy(
                updatedAt = nowIso,
                lastActiveAt = nowIso,
                errorTaxonomy = tax,
                masteryByTopic = curProfile.masteryByTopic + (tKey to updatedMastery),
            ),
        )
        _profile.value = nextProfile
        writeSealed(context, cleanUid, KEY_PROFILE, nextProfile)
        bumpPending(context, cleanUid, 1)

        if (event.eventType == "question_wrong" && autoSrsCandidate != null) {
            queueAutoSrs(context, cleanUid, autoSrsCandidate)
        }
        return true
    }

    private fun queueAutoSrs(context: Context, uid: String, candidate: AutoSrsCandidate) {
        if (sessionAutoSrsCount >= LearnerNamespaces.AUTO_SRS_SESSION_CAP) return
        val qid = candidate.questionId.trim()
        if (qid.isEmpty() || candidate.front.isBlank() || candidate.back.isBlank()) return
        val p = prefs(context, uid)
        val seen: MutableSet<String> = readSealed<List<String>>(p.getString(KEY_AUTO_SRS_IDS, null))
            ?.toMutableSet() ?: mutableSetOf()
        if (!seen.add(qid)) return

        val pending: MutableList<PendingAutoSrsCard> =
            readSealed<List<PendingAutoSrsCard>>(p.getString(KEY_PENDING_SRS, null))?.toMutableList()
                ?: mutableListOf()
        pending.add(
            PendingAutoSrsCard(
                questionId = qid,
                subject = candidate.subject.ifBlank { "General" },
                front = candidate.front.trim(),
                back = candidate.back.trim(),
                createdAt = Instant.now().toString(),
            ),
        )
        sessionAutoSrsCount += 1
        writeSealed(context, uid, KEY_AUTO_SRS_IDS, seen.toList().takeLast(1000))
        writeSealed(context, uid, KEY_PENDING_SRS, pending.takeLast(100))
    }

    @kotlinx.serialization.Serializable
    private data class PendingAutoSrsCard(
        val questionId: String,
        val subject: String,
        val front: String,
        val back: String,
        val createdAt: String,
    )

    suspend fun flushAutoSrsToDecks(context: Context, uid: String? = null) {
        val store = deckStoreRef ?: return
        val cleanUid = resolvedUid(uid)
        val p = prefs(context, cleanUid)
        val pending = readSealed<List<PendingAutoSrsCard>>(p.getString(KEY_PENDING_SRS, null))
            ?.takeIf { it.isNotEmpty() } ?: return
        runCatching {
            val decks = decodeFlashcardDecks(store.readRaw()).toMutableList()
            val nowIso = Instant.now().toString()
            val existingIdx = decks.indexOfFirst { it.id == AUTO_SRS_DECK_ID }
            val existingDeck = if (existingIdx >= 0) decks[existingIdx] else null
            val cards = existingDeck?.cards?.toMutableList() ?: mutableListOf()
            var changed = false
            pending.forEach { item ->
                val cardId = "auto:${item.questionId}"
                if (cards.none { it.id == cardId }) {
                    cards.add(
                        FlashcardCard(
                            id = cardId,
                            front = item.front,
                            back = item.back,
                            createdAt = item.createdAt,
                        ),
                    )
                    changed = true
                }
            }
            if (changed) {
                val updatedDeck = FlashcardDeck(
                    id = AUTO_SRS_DECK_ID,
                    title = "Auto-Review Mistakes",
                    subject = pending.firstOrNull()?.subject ?: "General",
                    cards = cards,
                    createdAt = existingDeck?.createdAt ?: nowIso,
                    updatedAt = nowIso,
                    source = "ai",
                )
                if (existingIdx >= 0) decks[existingIdx] = updatedDeck else decks.add(updatedDeck)
                if (store.writeRaw(encodeFlashcardDecks(decks))) {
                    p.edit().remove(KEY_PENDING_SRS).apply()
                }
            } else {
                p.edit().remove(KEY_PENDING_SRS).apply()
            }
        }
    }

    fun upsertCountdown(context: Context, uid: String? = null, record: ExamCountdownRecord) {
        val cleanUid = resolvedUid(uid)
        val nowIso = Instant.now().toString()
        val updatedRecord = record.copy(updatedAt = nowIso)
        val list = _countdowns.value.items.filterNot { it.id == record.id } + updatedRecord
        val next = ExamCountdownsEnvelope(
            schemaVersion = LearnerNamespaces.SCHEMA_VERSION,
            updatedAt = nowIso,
            items = list.sortedBy { it.id },
        )
        _countdowns.value = next
        writeSealed(context, cleanUid, KEY_COUNTDOWNS, next)
        bumpPending(context, cleanUid, 1)
    }

    fun removeCountdown(context: Context, uid: String? = null, id: String) {
        val cleanUid = resolvedUid(uid)
        val nowIso = Instant.now().toString()
        val list = _countdowns.value.items.map {
            if (it.id == id) it.copy(deletedAt = nowIso, updatedAt = nowIso, isActive = false) else it
        }
        val next = ExamCountdownsEnvelope(
            schemaVersion = LearnerNamespaces.SCHEMA_VERSION,
            updatedAt = nowIso,
            items = list,
        )
        _countdowns.value = next
        writeSealed(context, cleanUid, KEY_COUNTDOWNS, next)
        bumpPending(context, cleanUid, 1)
    }

    fun upsertPlan(context: Context, uid: String? = null, plan: StudyPlanRecord) {
        val cleanUid = resolvedUid(uid)
        val nowIso = Instant.now().toString()
        val updated = plan.copy(updatedAt = nowIso)
        val next = AiStudyPlansEnvelope(
            schemaVersion = LearnerNamespaces.SCHEMA_VERSION,
            updatedAt = nowIso,
            plans = (listOf(updated) + _plans.value.plans.filterNot { it.id == plan.id })
                .sortedByDescending { it.updatedAt },
        )
        _plans.value = next
        writeSealed(context, cleanUid, KEY_PLANS, next)
        bumpPending(context, cleanUid, 1)
    }

    fun regenerateToday(context: Context, uid: String? = null, planId: String) {
        val target = _plans.value.plans.firstOrNull { it.id == planId } ?: return
        val regenerated = LearnerIntelligenceEngine.regenerateTodayPlan(
            plan = target,
            profile = _profile.value,
            countdowns = _countdowns.value,
        )
        upsertPlan(context, uid, regenerated)
    }

    suspend fun syncAll(
        context: Context,
        api: RnApi?,
        session: SessionStore,
    ): Boolean = syncMutex.withLock {
        val cleanUid = resolvedUid(session.getUser()?.id)
        loadLocal(context, cleanUid)
        flushAutoSrsToDecks(context, cleanUid)
        if (api == null || cleanUid == "guest") return false

        UserStateSyncClient.flushPending(context, api, session)
        var allOk = true

        // 1. exam_countdowns
        val (remCdObj, cdVer) = UserStateSyncClient.pullJsonObject(api, session, LearnerNamespaces.EXAM_COUNTDOWNS)
        val remCd = remCdObj?.let { runCatching { json.decodeFromJsonElement(ExamCountdownsEnvelope.serializer(), it) }.getOrNull() }
        val mergedCd = LearnerIntelligenceEngine.mergeExamCountdowns(_countdowns.value, remCd)
        _countdowns.value = mergedCd
        writeSealed(context, cleanUid, KEY_COUNTDOWNS, mergedCd)
        val cdOk = UserStateSyncClient.pushJson(api, session, LearnerNamespaces.EXAM_COUNTDOWNS, json.encodeToJsonElement(mergedCd), cdVer, context)
        if (!cdOk) allOk = false

        // 2. ai_study_plans
        val (remPlObj, plVer) = UserStateSyncClient.pullJsonObject(api, session, LearnerNamespaces.AI_STUDY_PLANS)
        val remPl = remPlObj?.let { runCatching { json.decodeFromJsonElement(AiStudyPlansEnvelope.serializer(), it) }.getOrNull() }
        val mergedPl = LearnerIntelligenceEngine.mergeStudyPlans(_plans.value, remPl)
        _plans.value = mergedPl
        writeSealed(context, cleanUid, KEY_PLANS, mergedPl)
        val plOk = UserStateSyncClient.pushJson(api, session, LearnerNamespaces.AI_STUDY_PLANS, json.encodeToJsonElement(mergedPl), plVer, context)
        if (!plOk) allOk = false

        // 3. learner_profile
        val (remPrObj, prVer) = UserStateSyncClient.pullJsonObject(api, session, LearnerNamespaces.LEARNER_PROFILE)
        val remPr = remPrObj?.let { runCatching { json.decodeFromJsonElement(LearnerProfileEnvelope.serializer(), it) }.getOrNull() }
        val mergedPr = LearnerIntelligenceEngine.recalculateProfile(
            LearnerIntelligenceEngine.mergeLearnerProfile(_profile.value, remPr),
        )
        _profile.value = mergedPr
        writeSealed(context, cleanUid, KEY_PROFILE, mergedPr)
        val prOk = UserStateSyncClient.pushJson(api, session, LearnerNamespaces.LEARNER_PROFILE, json.encodeToJsonElement(mergedPr), prVer, context)
        if (!prOk) allOk = false

        // 4. learning_events
        val (remEvObj, evVer) = UserStateSyncClient.pullJsonObject(api, session, LearnerNamespaces.LEARNING_EVENTS)
        val remEv = remEvObj?.let { runCatching { json.decodeFromJsonElement(LearningEventsEnvelope.serializer(), it) }.getOrNull() }
        val mergedEv = LearnerIntelligenceEngine.mergeLearningEvents(_events.value, remEv)
        _events.value = mergedEv
        writeSealed(context, cleanUid, KEY_EVENTS, mergedEv)
        val evOk = UserStateSyncClient.pushJson(api, session, LearnerNamespaces.LEARNING_EVENTS, json.encodeToJsonElement(mergedEv), evVer, context)
        if (!evOk) allOk = false

        if (allOk) {
            val nowIso = Instant.now().toString()
            _lastSyncedAt.value = nowIso
            _pendingSyncCount.value = 0
            prefs(context, cleanUid).edit()
                .putString(KEY_LAST_SYNC, nowIso)
                .putInt(KEY_PENDING_COUNT, 0)
                .apply()
        }
        return allOk
    }

    private fun bumpPending(context: Context, uid: String, delta: Int) {
        val next = (_pendingSyncCount.value + delta).coerceAtLeast(0)
        _pendingSyncCount.value = next
        prefs(context, uid).edit().putInt(KEY_PENDING_COUNT, next).apply()
    }

    private inline fun <reified T> writeSealed(context: Context, uid: String, key: String, value: T) {
        runCatching {
            val encoded = json.encodeToString(value)
            val sealed = cipher.seal(encoded)
            prefs(context, uid).edit().putString(key, sealed).apply()
        }
    }

    private inline fun <reified T> readSealed(stored: String?): T? {
        if (stored.isNullOrBlank()) return null
        val plain = cipher.openOrLegacyPlaintext(stored) ?: return null
        return runCatching { json.decodeFromString<T>(plain) }.getOrNull()
    }
}
