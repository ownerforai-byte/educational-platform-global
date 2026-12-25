package com.ravikisan.platform.compose.ui.screens.corpus

import com.ravikisan.platform.compose.ui.components.common.DictionaryBottomSheet
import com.ravikisan.platform.compose.ui.components.common.LearnTealHeader
import com.ravikisan.platform.compose.ui.components.common.RnHeroAndCardsSkeleton
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.Card
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.ravikisan.platform.compose.ui.theme.RnShapes
import androidx.hilt.navigation.compose.hiltViewModel
import com.ravikisan.platform.compose.ui.screens.progress.ProgressErrorCard
import com.ravikisan.platform.compose.ui.screens.progress.ProgressLockedCard
import com.ravikisan.platform.compose.ui.screens.progress.ProgressOfflineBanner
import com.ravikisan.platform.compose.ui.screens.progress.ProgressSignInCard
import com.ravikisan.platform.compose.ui.screens.study.StudyAccessLevel
import com.ravikisan.platform.compose.ui.screens.study.hasStudyLevel
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonElement

@Composable
fun LegendScreen(
    subjectKey: String? = null,
    onBack: () -> Unit = {},
    onOpenSubject: (String) -> Unit = {},
    onOpenUnit: (String) -> Unit = {},
    onSignIn: () -> Unit = {},
    onGoHome: () -> Unit = {},
    onOpenSearch: () -> Unit = {},
    viewModel: CorpusViewModel = hiltViewModel(),
) {
    val state by viewModel.state.collectAsState()
    var refreshKey by remember { mutableStateOf(0) }
    var query by remember { mutableStateOf("") }
    var showDictionary by remember { mutableStateOf(false) }
    LaunchedEffect(refreshKey) { viewModel.open("legend-index", StudyAccessLevel.PLUS) }
    val subjects = state.data as? JsonArray ?: JsonArray(emptyList())
    val subject = subjectKey?.let { key -> subjects.firstOrNull { "${it.string("classSlug")}-${it.string("subjectSlug")}" == key } }

    if (showDictionary) {
        DictionaryBottomSheet(onDismiss = { showDictionary = false })
    }

    Column(Modifier.fillMaxSize()) {
        LearnTealHeader(
            title = subject?.string("subjectName") ?: "Concept Legends",
            subtitle = "Definitions, formulas & exam shortcuts",
            onOpenSearch = onOpenSearch,
            onOpenDictionary = { showDictionary = true },
        )
        Column(Modifier.fillMaxSize().padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Text(
            subject?.string("description") ?: "Definitions, formulas, confusions and exam shortcuts from the complete concept index.",
            style = MaterialTheme.typography.bodyMedium,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
        )
        when {
            !hasStudyLevel(state.access, state.minLevel) -> {
                if (state.access == StudyAccessLevel.GUEST) ProgressSignInCard("Sign in to continue", "Sign in to open Concept Legends.", onSignIn)
                else ProgressLockedCard("Concept Legends", "Choose a plan with access to continue.", onGoHome)
            }
            state.loading -> RnHeroAndCardsSkeleton(cardCount = 3)
            state.error != null -> ProgressErrorCard("Library unavailable", state.error.orEmpty()) { refreshKey++ }
            subjectKey != null && subject == null -> ProgressErrorCard("Subject not found", "This legend subject is not in the catalog.") { refreshKey++ }
            else -> {
                if (state.fromCache) ProgressOfflineBanner()
                val entries: List<JsonElement> = if (subject == null) subjects.toList() else subject.array("units").toList()
                val filtered = entries.filter { element ->
                    val title = element.string(if (subject == null) "subjectName" else "unitTitle").orEmpty()
                    val detail = element.string(if (subject == null) "description" else "hours").orEmpty()
                    title.contains(query, ignoreCase = true) || detail.contains(query, ignoreCase = true)
                }
                OutlinedTextField(
                    value = query,
                    onValueChange = { query = it },
                    modifier = Modifier.fillMaxWidth(),
                    singleLine = true,
                    placeholder = { Text(if (subject == null) "Search subjects" else "Search units") },
                    trailingIcon = { if (query.isNotBlank()) TextButton(onClick = { query = "" }) { Text("Clear") } },
                )
                Text("${filtered.size} ${if (subject == null) "subjects" else "units"}", style = MaterialTheme.typography.labelMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
                LazyColumn(Modifier.fillMaxSize(), contentPadding = PaddingValues(bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    items(filtered, key = { if (subject == null) "${it.string("classSlug")}-${it.string("subjectSlug")}" else it.string("unitId").orEmpty() }) { element ->
                        val isSubject = subject == null
                        val title = element.string(if (isSubject) "subjectName" else "unitTitle").orEmpty()
                        val detail = if (isSubject) element.string("description").orEmpty()
                        else "${element.array("topics").size} topics · ${element.string("hours") ?: "—"} hours"
                        Card(
                            Modifier.fillMaxWidth().clickable {
                                if (isSubject) onOpenSubject("${element.string("classSlug")}-${element.string("subjectSlug")}")
                                else element.string("catalog")?.let(onOpenUnit)
                            },
                            shape = RnShapes.xl,
                        ) {
                            Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(5.dp)) {
                                if (isSubject) Text(element.string("classSlug").orEmpty(), style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.primary)
                                Text(title, style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.SemiBold)
                                if (detail.isNotBlank()) Text(detail, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                            }
                        }
                    }
                    if (filtered.isEmpty()) item { Text("No entries match your search.", modifier = Modifier.padding(24.dp), style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant) }
                }
            }
        }
        }
    }
}
