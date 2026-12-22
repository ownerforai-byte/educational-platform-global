package com.ravikisan.platform.compose.ui.screens.practice

import org.json.JSONObject
import org.json.JSONArray

internal data class FreeQuestion(val prompt: String, val options: List<String>, val correct: Int,
    val explanation: String, val concept: String, val chapter: Int) {
    val rightOption get() = "${'A' + correct}. ${options[correct]}"
}

internal fun JSONArray.strings() = List(length()) { getString(it) }

internal class QuizSet(val data: JSONObject) {
    val id = data.getString("id")
    val subject = data.getString("subject")
    val title = "Class ${data.getInt("grade")} · $subject"
    val chapters = data.getJSONArray("chapters").strings()
    val stages = data.getJSONArray("stages").strings()
    val questions = data.getJSONArray("questions").let { rows ->
        List(rows.length()) {
            val q = rows.getJSONObject(it)
            FreeQuestion(q.getString("prompt"), q.getJSONArray("options").strings(), q.getInt("correct"),
                q.getString("explanation"), q.getString("concept"), q.getInt("chapter"))
        }
    }
}
