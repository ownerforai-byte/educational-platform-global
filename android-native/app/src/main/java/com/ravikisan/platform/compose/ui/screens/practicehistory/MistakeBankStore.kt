package com.ravikisan.platform.compose.ui.screens.practicehistory

import android.content.Context
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.firestore.FirebaseFirestore
import com.google.firebase.firestore.ListenerRegistration
import com.google.firebase.firestore.SetOptions
import com.ravikisan.platform.compose.data.db.FieldCipher
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.buildJsonArray
import kotlinx.serialization.json.buildJsonObject
import kotlinx.serialization.json.contentOrNull
import kotlinx.serialization.json.intOrNull
import kotlinx.serialization.json.jsonArray
import kotlinx.serialization.json.put
import java.time.Instant

val ALL_MISTAKE_SUBJECTS: List<String> = listOf(
    "Physics",
    "Chemistry",
    "Biology",
    "Mathematics",
    "English",
    "Nepali",
    "Computer Science",
    "Physics Practical",
    "Chemistry Practical",
    "Biology Practical",
)

data class StoredMistakeItem(
    val id: String,
    val prompt: String,
    val options: List<String> = emptyList(),
    val chosen: String = "",
    val correctAnswer: String,
    val explanation: String = "",
    val subject: String = "General",
    val source: String = "Quiz",
    val topic: String = "",
    val errorType: String = "conceptual",
    val streak: Int = 0,
    val createdAt: String = "",
    val updatedAt: String = "",
) {
    val mastered: Boolean get() = streak >= 2
}

/**
 * All-subject Mistake Bank store with 2-in-a-Row Mastery Graduation:
 * - Persists offline in SharedPreferences (`rn_mistake_bank_v2_{uid}`)
 * - Syncs live to Firebase Firestore (`users/{uid}/analytics/mistakes`)
 */
object MistakeBankStore {
    private const val PREFS_PREFIX = "rn_mistake_bank_v2_"
    private const val KEY_ITEMS = "items_json"
    private val cipher by lazy { FieldCipher() }

    private val _items = MutableStateFlow<List<StoredMistakeItem>>(emptyList())
    val items: StateFlow<List<StoredMistakeItem>> = _items.asStateFlow()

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
        _items.value = readLocal(context, cleanUid)

        if (cleanUid == "guest") return
        if (listeningUid == cleanUid && activeListener != null) return

        activeListener?.remove()
        listeningUid = cleanUid
        runCatching {
            activeListener = FirebaseFirestore.getInstance()
                .collection("users")
                .document(cleanUid)
                .collection("analytics")
                .document("mistakes")
                .addSnapshotListener { snapshot, _ ->
                    if (snapshot == null || !snapshot.exists()) return@addSnapshotListener
                    val rawList = snapshot.get("items") as? List<*> ?: return@addSnapshotListener
                    val remote = rawList.mapNotNull { entry ->
                        val m = entry as? Map<*, *> ?: return@mapNotNull null
                        val prompt = (m["prompt"] as? String)?.trim().orEmpty()
                        if (prompt.isEmpty()) return@mapNotNull null
                        StoredMistakeItem(
                            id = (m["id"] as? String)?.ifBlank { mistakeIdFor(prompt) } ?: mistakeIdFor(prompt),
                            prompt = prompt,
                            options = (m["options"] as? List<*>)?.mapNotNull { it as? String }.orEmpty(),
                            chosen = (m["chosen"] as? String).orEmpty(),
                            correctAnswer = (m["correctAnswer"] as? String).orEmpty(),
                            explanation = (m["explanation"] as? String).orEmpty(),
                            subject = (m["subject"] as? String)?.ifBlank { "General" } ?: "General",
                            source = (m["source"] as? String)?.ifBlank { "Quiz" } ?: "Quiz",
                            topic = (m["topic"] as? String).orEmpty(),
                            errorType = (m["errorType"] as? String)?.ifBlank { "conceptual" } ?: "conceptual",
                            streak = (m["streak"] as? Number)?.toInt() ?: 0,
                            createdAt = (m["createdAt"] as? String).orEmpty(),
                            updatedAt = (m["updatedAt"] as? String).orEmpty(),
                        )
                    }
                    val merged = mergeMistakes(_items.value, remote)
                    _items.value = merged
                    writeLocal(context, cleanUid, merged)
                }
        }
    }

    fun mistakeIdFor(prompt: String): String =
        "mk-${prompt.trim().lowercase().hashCode().toUInt().toString(16)}"

    fun loadMistakes(context: Context, uid: String?): List<StoredMistakeItem> =
        readLocal(context, resolvedUid(uid))

    fun recordMistakes(context: Context, uid: String?, newItems: List<StoredMistakeItem>) {
        if (newItems.isEmpty()) return
        val cleanUid = resolvedUid(uid)
        val nowIso = Instant.now().toString()
        val currentMap = readLocal(context, cleanUid).associateBy { it.id }.toMutableMap()
        newItems.forEach { raw ->
            val prompt = raw.prompt.trim()
            if (prompt.isEmpty()) return@forEach
            val id = raw.id.ifBlank { mistakeIdFor(prompt) }
            val existing = currentMap[id]
            currentMap[id] = raw.copy(
                id = id,
                prompt = prompt,
                subject = raw.subject.ifBlank { "General" },
                source = raw.source.ifBlank { "Quiz" },
                streak = 0, // Missing a question resets its 2-in-a-row streak.
                createdAt = existing?.createdAt?.ifBlank { nowIso } ?: nowIso,
                updatedAt = nowIso,
            )
        }
        val next = currentMap.values.sortedByDescending { it.updatedAt }
        saveAll(context, cleanUid, next)
    }

    fun markDrillResult(context: Context, uid: String?, mistakeId: String, correct: Boolean) {
        val cleanUid = resolvedUid(uid)
        val nowIso = Instant.now().toString()
        val next = readLocal(context, cleanUid).map { item ->
            if (item.id == mistakeId) {
                item.copy(
                    streak = if (correct) (item.streak + 1).coerceAtMost(2) else 0,
                    updatedAt = nowIso,
                )
            } else {
                item
            }
        }
        saveAll(context, cleanUid, next)
    }

    fun deleteMistake(context: Context, uid: String?, mistakeId: String) {
        val cleanUid = resolvedUid(uid)
        val next = readLocal(context, cleanUid).filterNot { it.id == mistakeId }
        saveAll(context, cleanUid, next)
    }

    private fun saveAll(context: Context, uid: String, list: List<StoredMistakeItem>) {
        _items.value = list
        writeLocal(context, uid, list)
        if (uid == "guest") return
        runCatching {
            val serialized = list.take(250).map { item ->
                hashMapOf(
                    "id" to item.id,
                    "prompt" to item.prompt,
                    "options" to item.options,
                    "chosen" to item.chosen,
                    "correctAnswer" to item.correctAnswer,
                    "explanation" to item.explanation,
                    "subject" to item.subject,
                    "source" to item.source,
                    "topic" to item.topic,
                    "errorType" to item.errorType,
                    "streak" to item.streak,
                    "createdAt" to item.createdAt,
                    "updatedAt" to item.updatedAt,
                )
            }
            FirebaseFirestore.getInstance()
                .collection("users")
                .document(uid)
                .collection("analytics")
                .document("mistakes")
                .set(
                    hashMapOf("items" to serialized, "updatedAt" to System.currentTimeMillis()),
                    SetOptions.merge(),
                )
        }
    }

    private fun mergeMistakes(
        local: List<StoredMistakeItem>,
        remote: List<StoredMistakeItem>,
    ): List<StoredMistakeItem> {
        val map = local.associateBy { it.id }.toMutableMap()
        remote.forEach { r ->
            val prev = map[r.id]
            if (prev == null || r.updatedAt >= prev.updatedAt) {
                map[r.id] = r
            }
        }
        return map.values.sortedByDescending { it.updatedAt }
    }

    private fun writeLocal(context: Context, uid: String, list: List<StoredMistakeItem>) {
        val arr = buildJsonArray {
            list.forEach { item ->
                add(
                    buildJsonObject {
                        put("id", item.id)
                        put("prompt", item.prompt)
                        put("options", buildJsonArray { item.options.forEach { add(JsonPrimitive(it)) } })
                        put("chosen", item.chosen)
                        put("correctAnswer", item.correctAnswer)
                        put("explanation", item.explanation)
                        put("subject", item.subject)
                        put("source", item.source)
                        put("topic", item.topic)
                        put("errorType", item.errorType)
                        put("streak", item.streak)
                        put("createdAt", item.createdAt)
                        put("updatedAt", item.updatedAt)
                    },
                )
            }
        }
        runCatching {
            val sealed = cipher.seal(arr.toString())
            prefs(context, uid).edit().putString(KEY_ITEMS, sealed).apply()
        }
    }

    private fun readLocal(context: Context, uid: String): List<StoredMistakeItem> {
        val stored = prefs(context, uid).getString(KEY_ITEMS, null) ?: return emptyList()
        val raw = cipher.openOrLegacyPlaintext(stored) ?: return emptyList()
        return runCatching {
            val arr = Json.parseToJsonElement(raw) as? JsonArray ?: return emptyList()
            arr.mapNotNull { elem ->
                val o = elem as? JsonObject ?: return@mapNotNull null
                val prompt = (o["prompt"] as? JsonPrimitive)?.contentOrNull?.trim().orEmpty()
                if (prompt.isEmpty()) return@mapNotNull null
                val opts = runCatching {
                    o["options"]?.jsonArray?.mapNotNull { (it as? JsonPrimitive)?.contentOrNull }.orEmpty()
                }.getOrDefault(emptyList())
                StoredMistakeItem(
                    id = (o["id"] as? JsonPrimitive)?.contentOrNull ?: mistakeIdFor(prompt),
                    prompt = prompt,
                    options = opts,
                    chosen = (o["chosen"] as? JsonPrimitive)?.contentOrNull.orEmpty(),
                    correctAnswer = (o["correctAnswer"] as? JsonPrimitive)?.contentOrNull.orEmpty(),
                    explanation = (o["explanation"] as? JsonPrimitive)?.contentOrNull.orEmpty(),
                    subject = (o["subject"] as? JsonPrimitive)?.contentOrNull ?: "General",
                    source = (o["source"] as? JsonPrimitive)?.contentOrNull ?: "Quiz",
                    topic = (o["topic"] as? JsonPrimitive)?.contentOrNull.orEmpty(),
                    errorType = (o["errorType"] as? JsonPrimitive)?.contentOrNull?.ifBlank { "conceptual" } ?: "conceptual",
                    streak = (o["streak"] as? JsonPrimitive)?.intOrNull ?: 0,
                    createdAt = (o["createdAt"] as? JsonPrimitive)?.contentOrNull.orEmpty(),
                    updatedAt = (o["updatedAt"] as? JsonPrimitive)?.contentOrNull.orEmpty(),
                )
            }
        }.getOrDefault(emptyList())
    }
}
