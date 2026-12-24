package com.ravikisan.platform.compose.data.analytics

import android.content.Context
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.firestore.FirebaseFirestore
import com.google.firebase.firestore.ListenerRegistration
import com.google.firebase.firestore.SetOptions
import com.ravikisan.platform.compose.core.logic.ProgressEntryLite
import com.ravikisan.platform.compose.core.logic.QuizRowLite
import com.ravikisan.platform.compose.data.db.FieldCipher
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.buildJsonObject
import kotlinx.serialization.json.contentOrNull
import kotlinx.serialization.json.intOrNull
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.put
import java.time.DayOfWeek
import java.time.LocalDate
import java.time.format.TextStyle
import java.util.Locale

data class DailyActivityRecord(
    val date: String,
    val minutes: Int = 0,
    val sessions: Int = 0,
    val quizzes: Int = 0,
    val quizAccuracySum: Int = 0,
    val flashcards: Int = 0,
    val chaptersCompleted: Int = 0,
)

data class LiveAnalyticsSnapshot(
    val currentStreak: Int = 0,
    val bestStreak: Int = 0,
    val activeDays: Int = 0,
    val consistencyPct: Int = 0,
    val last7DaysActive: List<Pair<String, Boolean>> = emptyList(),
    val weeklyBars: List<Pair<String, Int>> = emptyList(),
    val weeklyMinutes: Int = 0,
    val dailyAvgMin: Int = 0,
    val longestSessionMin: Int = 0,
    val totalSessions: Int = 0,
    val bestDayLabel: String = "—",
    val bestDayMin: Int = 0,
    val avgSessionMin: Int = 0,
    val thisWeekQuizzes: Int = 0,
    val thisWeekAvgAccuracy: Int = 0,
    val completedChapters: Int = 0,
    val totalChapters: Int = 1383,
    val completionPct: Int = 0,
)

/**
 * Live individual activity tracker backed by Firebase Firestore
 * (`users/{uid}/analytics/activity`) with instant local SharedPreferences
 * caching so Analytics updates in real time on both online & offline sessions.
 */
object StudyActivityTracker {
    private const val PREFS_PREFIX = "rn_study_activity_v1_"
    private const val KEY_DAYS_JSON = "days_json"
    private const val KEY_LONGEST_MIN = "longest_min"
    private val cipher by lazy { FieldCipher() }

    private val _days = MutableStateFlow<Map<String, DailyActivityRecord>>(emptyMap())
    val days: StateFlow<Map<String, DailyActivityRecord>> = _days.asStateFlow()

    private val _longestSessionMin = MutableStateFlow(0)
    val longestSessionMin: StateFlow<Int> = _longestSessionMin.asStateFlow()

    private var activeListener: ListenerRegistration? = null
    private var listeningUid: String? = null

    private fun resolvedUid(uid: String?): String =
        uid?.trim()?.takeIf { it.isNotEmpty() }
            ?: runCatching { FirebaseAuth.getInstance().currentUser?.uid }.getOrNull()
            ?: "guest"

    private fun prefs(context: Context, uid: String) =
        context.applicationContext.getSharedPreferences("$PREFS_PREFIX$uid", Context.MODE_PRIVATE)

    fun startListening(context: Context, uid: String?) {
        val cleanUid = resolvedUid(uid)
        val cached = readLocal(context, cleanUid)
        _days.value = cached.first
        _longestSessionMin.value = cached.second

        if (cleanUid == "guest") return
        if (listeningUid == cleanUid && activeListener != null) return

        activeListener?.remove()
        listeningUid = cleanUid
        runCatching {
            activeListener = FirebaseFirestore.getInstance()
                .collection("users")
                .document(cleanUid)
                .collection("analytics")
                .document("activity")
                .addSnapshotListener { snapshot, _ ->
                    if (snapshot == null || !snapshot.exists()) return@addSnapshotListener
                    val remoteDays = mutableMapOf<String, DailyActivityRecord>()
                    val rawDays = snapshot.get("days") as? Map<*, *>
                    rawDays?.forEach { (k, v) ->
                        val date = k as? String ?: return@forEach
                        val m = v as? Map<*, *> ?: return@forEach
                        remoteDays[date] = DailyActivityRecord(
                            date = date,
                            minutes = (m["minutes"] as? Number)?.toInt() ?: 0,
                            sessions = (m["sessions"] as? Number)?.toInt() ?: 0,
                            quizzes = (m["quizzes"] as? Number)?.toInt() ?: 0,
                            quizAccuracySum = (m["quizAccuracySum"] as? Number)?.toInt() ?: 0,
                            flashcards = (m["flashcards"] as? Number)?.toInt() ?: 0,
                            chaptersCompleted = (m["chaptersCompleted"] as? Number)?.toInt() ?: 0,
                        )
                    }
                    val remoteLongest = (snapshot.get("longestSessionMin") as? Number)?.toInt() ?: 0
                    val merged = mergeDays(_days.value, remoteDays)
                    val longest = maxOf(_longestSessionMin.value, remoteLongest)
                    _days.value = merged
                    _longestSessionMin.value = longest
                    writeLocal(context, cleanUid, merged, longest)
                }
        }
    }

    fun recordQuiz(
        context: Context,
        uid: String?,
        durationSec: Int,
        accuracyPct: Int,
        subject: String = "",
    ) {
        val mins = (durationSec / 60).coerceAtLeast(1)
        val today = LocalDate.now().toString()
        updateDay(context, uid, today, sessionMin = mins) { rec ->
            rec.copy(
                minutes = rec.minutes + mins,
                sessions = rec.sessions + 1,
                quizzes = rec.quizzes + 1,
                quizAccuracySum = rec.quizAccuracySum + accuracyPct.coerceIn(0, 100),
            )
        }
    }

    fun recordFlashcardReview(
        context: Context,
        uid: String?,
        count: Int = 1,
    ) {
        val today = LocalDate.now().toString()
        updateDay(context, uid, today, sessionMin = 1) { rec ->
            rec.copy(
                minutes = rec.minutes + 1,
                sessions = rec.sessions + 1,
                flashcards = rec.flashcards + count.coerceAtLeast(1),
            )
        }
    }

    fun recordChapterStudy(
        context: Context,
        uid: String?,
        minutes: Int = 5,
        completed: Boolean = false,
    ) {
        val mins = minutes.coerceAtLeast(1)
        val today = LocalDate.now().toString()
        updateDay(context, uid, today, sessionMin = mins) { rec ->
            rec.copy(
                minutes = rec.minutes + mins,
                sessions = rec.sessions + 1,
                chaptersCompleted = rec.chaptersCompleted + if (completed) 1 else 0,
            )
        }
    }

    private fun updateDay(
        context: Context,
        uid: String?,
        date: String,
        sessionMin: Int,
        transform: (DailyActivityRecord) -> DailyActivityRecord,
    ) {
        val cleanUid = resolvedUid(uid)
        val (localMap, localLongest) = readLocal(context, cleanUid)
        val current = localMap[date] ?: DailyActivityRecord(date = date)
        val updated = transform(current)
        val nextMap = localMap + (date to updated)
        val nextLongest = maxOf(localLongest, sessionMin)
        _days.value = mergeDays(_days.value, nextMap)
        _longestSessionMin.value = maxOf(_longestSessionMin.value, nextLongest)
        writeLocal(context, cleanUid, nextMap, nextLongest)

        if (cleanUid == "guest") return
        runCatching {
            val payload = hashMapOf<String, Any>(
                "longestSessionMin" to nextLongest,
                "updatedAt" to System.currentTimeMillis(),
                "days" to hashMapOf(
                    date to hashMapOf(
                        "minutes" to updated.minutes,
                        "sessions" to updated.sessions,
                        "quizzes" to updated.quizzes,
                        "quizAccuracySum" to updated.quizAccuracySum,
                        "flashcards" to updated.flashcards,
                        "chaptersCompleted" to updated.chaptersCompleted,
                    ),
                ),
            )
            FirebaseFirestore.getInstance()
                .collection("users")
                .document(cleanUid)
                .collection("analytics")
                .document("activity")
                .set(payload, SetOptions.merge())
        }
    }

    private fun mergeDays(
        a: Map<String, DailyActivityRecord>,
        b: Map<String, DailyActivityRecord>,
    ): Map<String, DailyActivityRecord> {
        val out = a.toMutableMap()
        b.forEach { (date, rec) ->
            val prev = out[date]
            out[date] = if (prev == null) {
                rec
            } else {
                DailyActivityRecord(
                    date = date,
                    minutes = maxOf(prev.minutes, rec.minutes),
                    sessions = maxOf(prev.sessions, rec.sessions),
                    quizzes = maxOf(prev.quizzes, rec.quizzes),
                    quizAccuracySum = maxOf(prev.quizAccuracySum, rec.quizAccuracySum),
                    flashcards = maxOf(prev.flashcards, rec.flashcards),
                    chaptersCompleted = maxOf(prev.chaptersCompleted, rec.chaptersCompleted),
                )
            }
        }
        return out
    }

    private fun writeLocal(
        context: Context,
        uid: String,
        daysMap: Map<String, DailyActivityRecord>,
        longestMin: Int,
    ) {
        val obj = buildJsonObject {
            daysMap.forEach { (date, rec) ->
                put(
                    date,
                    buildJsonObject {
                        put("minutes", rec.minutes)
                        put("sessions", rec.sessions)
                        put("quizzes", rec.quizzes)
                        put("quizAccuracySum", rec.quizAccuracySum)
                        put("flashcards", rec.flashcards)
                        put("chaptersCompleted", rec.chaptersCompleted)
                    },
                )
            }
        }
        runCatching {
            val sealed = cipher.seal(obj.toString())
            prefs(context, uid).edit()
                .putString(KEY_DAYS_JSON, sealed)
                .putInt(KEY_LONGEST_MIN, longestMin)
                .apply()
        }
    }

    private fun readLocal(
        context: Context,
        uid: String,
    ): Pair<Map<String, DailyActivityRecord>, Int> {
        val sp = prefs(context, uid)
        val stored = sp.getString(KEY_DAYS_JSON, null) ?: return emptyMap<String, DailyActivityRecord>() to sp.getInt(KEY_LONGEST_MIN, 0)
        val raw = cipher.openOrLegacyPlaintext(stored) ?: return emptyMap<String, DailyActivityRecord>() to sp.getInt(KEY_LONGEST_MIN, 0)
        val map = runCatching {
            val root = Json.parseToJsonElement(raw).jsonObject
            root.mapValues { (date, elem) ->
                val o = elem as? JsonObject
                DailyActivityRecord(
                    date = date,
                    minutes = (o?.get("minutes") as? JsonPrimitive)?.intOrNull ?: 0,
                    sessions = (o?.get("sessions") as? JsonPrimitive)?.intOrNull ?: 0,
                    quizzes = (o?.get("quizzes") as? JsonPrimitive)?.intOrNull ?: 0,
                    quizAccuracySum = (o?.get("quizAccuracySum") as? JsonPrimitive)?.intOrNull ?: 0,
                    flashcards = (o?.get("flashcards") as? JsonPrimitive)?.intOrNull ?: 0,
                    chaptersCompleted = (o?.get("chaptersCompleted") as? JsonPrimitive)?.intOrNull ?: 0,
                )
            }
        }.getOrDefault(emptyMap())
        return map to sp.getInt(KEY_LONGEST_MIN, 0)
    }

    fun computeSnapshot(
        daysMap: Map<String, DailyActivityRecord>,
        longestMin: Int,
        quizRows: List<QuizRowLite>,
        progressEntries: List<ProgressEntryLite>,
        today: LocalDate = LocalDate.now(),
    ): LiveAnalyticsSnapshot {
        // Merge backend quiz history & progress entries so every historical action counts too.
        val combined = daysMap.toMutableMap()
        quizRows.forEach { row ->
            val date = row.createdat.take(10)
            if (date.length == 10) {
                val pct = if (row.answered > 0) {
                    ((row.correct * 100f) / row.answered).toInt().coerceIn(0, 100)
                } else {
                    0
                }
                val prev = combined[date] ?: DailyActivityRecord(date = date)
                combined[date] = prev.copy(
                    minutes = maxOf(prev.minutes, 10),
                    sessions = maxOf(prev.sessions, 1),
                    quizzes = maxOf(prev.quizzes, 1),
                    quizAccuracySum = if (prev.quizAccuracySum > 0) prev.quizAccuracySum else pct,
                )
            }
        }
        progressEntries.filter { it.completed }.forEach { entry ->
            val date = (entry.completedAt ?: "").take(10)
            if (date.length == 10) {
                val prev = combined[date] ?: DailyActivityRecord(date = date)
                combined[date] = prev.copy(
                    minutes = maxOf(prev.minutes, 5),
                    sessions = maxOf(prev.sessions, 1),
                    chaptersCompleted = maxOf(prev.chaptersCompleted, 1),
                )
            }
        }

        val activeDates = combined.filterValues {
            it.minutes > 0 || it.sessions > 0 || it.quizzes > 0 || it.flashcards > 0 || it.chaptersCompleted > 0
        }.keys.mapNotNull { runCatching { LocalDate.parse(it) }.getOrNull() }.toSortedSet()

        // Current streak (ending today or yesterday).
        var currentStreak = 0
        var cursor = if (activeDates.contains(today)) today else today.minusDays(1)
        while (activeDates.contains(cursor)) {
            currentStreak++
            cursor = cursor.minusDays(1)
        }

        // Best streak all time.
        var bestStreak = 0
        var run = 0
        var prevDate: LocalDate? = null
        activeDates.forEach { d ->
            run = if (prevDate != null && prevDate!!.plusDays(1) == d) run + 1 else 1
            if (run > bestStreak) bestStreak = run
            prevDate = d
        }

        // Rolling 30-day consistency.
        val last30Start = today.minusDays(29)
        val activeLast30 = activeDates.count { !it.isBefore(last30Start) && !it.isAfter(today) }
        val consistencyPct = ((activeLast30 / 30f) * 100f).toInt().coerceIn(0, 100)

        // Rolling 7-day circle strip.
        val last7DaysActive = (6 downTo 0).map { offset ->
            val d = today.minusDays(offset.toLong())
            val initial = d.dayOfWeek.getDisplayName(TextStyle.NARROW, Locale.ENGLISH)
            initial to activeDates.contains(d)
        }

        // Current calendar week (Mon..Sun) bars.
        val monday = today.with(DayOfWeek.MONDAY)
        val weeklyBars = (0..6).map { offset ->
            val d = monday.plusDays(offset.toLong())
            val label = d.dayOfWeek.getDisplayName(TextStyle.SHORT, Locale.ENGLISH)
            val mins = combined[d.toString()]?.minutes ?: 0
            label to mins
        }
        val weeklyMinutes = weeklyBars.sumOf { it.second }
        val dailyAvgMin = weeklyMinutes / 7
        val bestDayPair = weeklyBars.maxByOrNull { it.second } ?: ("—" to 0)

        val totalSessions = combined.values.sumOf { it.sessions }
        val totalMinutes = combined.values.sumOf { it.minutes }
        val avgSessionMin = if (totalSessions > 0) totalMinutes / totalSessions else 0
        val resolvedLongest = maxOf(longestMin, combined.values.maxOfOrNull { it.minutes } ?: 0)

        val weekRecords = (0..6).mapNotNull { combined[monday.plusDays(it.toLong()).toString()] }
        val thisWeekQuizzes = weekRecords.sumOf { it.quizzes }
        val thisWeekAccSum = weekRecords.sumOf { it.quizAccuracySum }
        val thisWeekAvgAccuracy = if (thisWeekQuizzes > 0) {
            (thisWeekAccSum / thisWeekQuizzes).coerceIn(0, 100)
        } else {
            0
        }

        val completedChapters = progressEntries.count { it.completed }
            .coerceAtLeast(combined.values.sumOf { it.chaptersCompleted })
        val totalChapters = 1383
        val completionPct = ((completedChapters.toFloat() / totalChapters.toFloat()) * 100f).toInt().coerceIn(0, 100)

        return LiveAnalyticsSnapshot(
            currentStreak = currentStreak,
            bestStreak = bestStreak,
            activeDays = activeDates.size,
            consistencyPct = consistencyPct,
            last7DaysActive = last7DaysActive,
            weeklyBars = weeklyBars,
            weeklyMinutes = weeklyMinutes,
            dailyAvgMin = dailyAvgMin,
            longestSessionMin = resolvedLongest,
            totalSessions = totalSessions,
            bestDayLabel = if (bestDayPair.second > 0) bestDayPair.first else "—",
            bestDayMin = bestDayPair.second,
            avgSessionMin = avgSessionMin,
            thisWeekQuizzes = thisWeekQuizzes,
            thisWeekAvgAccuracy = thisWeekAvgAccuracy,
            completedChapters = completedChapters,
            totalChapters = totalChapters,
            completionPct = completionPct,
        )
    }
}
