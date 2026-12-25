package com.ravikisan.platform.compose.data.fcm

import android.content.Context
import com.ravikisan.platform.compose.data.session.SessionManager
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.asStateFlow
import org.json.JSONArray
import org.json.JSONObject

internal data class InboxEntry(
    val key: String, val title: String, val body: String, val group: String,
    val time: Long, val unread: Boolean,
)

internal fun alertGroup(kind: String): String {
    val k = kind.lowercase()
    return when {
        "sign_in" in k || "sign_out" in k || "login" in k || "logout" in k ||
            "password" in k || "billing" in k || "payment" in k || "policy" in k ||
            "security" in k || "alert" in k -> "Alerts"
        "chat" in k || "message" in k || "social" in k || "community" in k ||
            "comment" in k || "like" in k || "follow" in k || "mention" in k ||
            "reply" in k -> "Social"
        "progress" in k || "quiz" in k || "score" in k || "badge" in k ||
            "rank" in k || "weekly" in k || "streak" in k || "achievement" in k ||
            "award" in k || "chapter" in k || "unit" in k || "completion" in k -> "Progress"
        "study_awareness" in k || "verner" in k || "veer" in k || "knowledge" in k ||
            "concept" in k || "suggestion" in k || k == "ai" || "ai_" in k -> "Verner AI"
        "remind" in k || "session" in k || "unfinished" in k || "revision" in k ||
            "exam" in k || "countdown" in k || "assignment" in k || "schedule" in k -> "Reminders"
        "feature" in k || "release" in k || "changelog" in k || "whats_new" in k ||
            "update" in k -> "Updates"
        else -> "Verner AI"
    }
}

// Use the existing encrypted account store. Sign-out clears the on-device history.
internal object DeviceInbox {
    private val changes = MutableStateFlow(0L)
    val revision = changes.asStateFlow()

    @Synchronized
    fun entries(context: Context, owner: String?): List<InboxEntry> {
        if (owner == null) return emptyList()
        return runCatching {
            val rows = JSONArray(SessionManager(context).inboxData(owner))
            List(rows.length()) { index ->
                val row = rows.getJSONObject(index)
                InboxEntry(row.getString("id"), row.getString("title"), row.getString("body"),
                    row.getString("group"), row.getLong("time"), row.getBoolean("unread"))
            }
        }.getOrDefault(emptyList())
    }

    @Synchronized
    fun record(context: Context, kind: String, title: String, body: String) {
        runCatching {
            val session = SessionManager(context)
            val owner = session.getUser()?.id ?: return
            if (!session.isSignedIn) return
            val rows = entries(context, owner)
            val now = System.currentTimeMillis()
            val item = InboxEntry("device-" + java.util.UUID.randomUUID(), title.take(160), body.take(512),
                alertGroup(kind), now, true)
            if (rows.any { now - it.time in 0..30000L && it.title == item.title && it.body == item.body }) return
            save(session, owner, listOf(item) + rows.take(99))
        }
    }

    @Synchronized
    fun read(context: Context, owner: String, keys: Set<String>) {
        val rows = entries(context, owner)
        save(SessionManager(context), owner, rows.map { if (it.key in keys) it.copy(unread = false) else it })
    }

    @Synchronized
    fun remove(context: Context, owner: String, key: String) {
        val rows = entries(context, owner).filterNot { it.key == key }
        save(SessionManager(context), owner, rows)
    }

    private fun save(session: SessionManager, owner: String, rows: List<InboxEntry>) {
        val data = JSONArray()
        rows.forEach {
            data.put(JSONObject().put("id", it.key).put("title", it.title).put("body", it.body)
                .put("group", it.group).put("time", it.time).put("unread", it.unread))
        }
        session.saveInbox(owner, data.toString())
        changes.value++
    }
}
