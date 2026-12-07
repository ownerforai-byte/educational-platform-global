package com.ravikisan.platform.compose.ui.screens.social

import android.content.Context
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.Json

/**
 * 200-mark CEE set templates for the Community screen (app-unique section).
 *
 * Data-driven by design: one card template ([CeeSetCard]) renders every entry
 * in `assets/cee_sets.json`. Adding a new 200-mark set is a one-line JSON edit
 * — no composable, no app-release churn. Each entry opens either a native
 * practice exam (questions + explanations, airplane-mode friendly) or an
 * in-platform web path in the Study View.
 */
@Serializable
data class CeeSetEntry(
    val id: String,
    val title: String,
    val marks: Int = 200,
    val sections: List<String> = emptyList(),
    /** Practice-exam slug — opens natively via Routes.quiz(slug) when set. */
    val practiceSlug: String? = null,
    /** In-platform page path — opens in the Study View (WebView) when set. */
    val webPath: String? = null,
    val note: String? = null,
)

@Serializable
private data class CeeSetsFile(val sets: List<CeeSetEntry> = emptyList())

private val ceeSetsJson = Json { ignoreUnknownKeys = true }

/** Loads the CEE set list from bundled assets; empty list on any failure. */
fun loadCeeSets(context: Context): List<CeeSetEntry> = try {
    context.assets.open("cee_sets.json").bufferedReader().use { reader ->
        ceeSetsJson.decodeFromString(CeeSetsFile.serializer(), reader.readText()).sets
    }
} catch (_: Exception) {
    emptyList()
}
