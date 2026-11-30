package com.ravikisan.platform.compose.ui.screens.knowledge

import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.material3.Card
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.FilterChip
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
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
import androidx.compose.ui.platform.LocalUriHandler
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.ravikisan.platform.compose.data.repository.CorpusRepository
import com.ravikisan.platform.compose.data.session.SessionStore
import com.ravikisan.platform.compose.ui.components.reader.MathText
import com.ravikisan.platform.compose.ui.screens.corpus.CorpusLine
import com.ravikisan.platform.compose.ui.screens.corpus.array
import com.ravikisan.platform.compose.ui.screens.corpus.corpusLines
import com.ravikisan.platform.compose.ui.screens.corpus.string
import com.ravikisan.platform.compose.ui.screens.progress.ProgressErrorCard
import com.ravikisan.platform.compose.ui.screens.progress.ProgressLockedCard
import com.ravikisan.platform.compose.ui.screens.progress.ProgressOfflineBanner
import com.ravikisan.platform.compose.ui.screens.progress.ProgressSignInCard
import com.ravikisan.platform.compose.ui.screens.study.StudyAccessLevel
import com.ravikisan.platform.compose.ui.screens.study.hasStudyLevel
import com.ravikisan.platform.compose.ui.screens.study.studyAccessLevelFor
import com.ravikisan.platform.compose.ui.theme.RnShapes
import com.ravikisan.platform.compose.ui.theme.subjectVisual
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.contentOrNull
import javax.inject.Inject

data class KnowledgeUiState(
    val access: StudyAccessLevel = StudyAccessLevel.GUEST,
    val loading: Boolean = true,
    val fromCache: Boolean = false,
    val error: String? = null,
    val data: JsonElement? = null,
)

@HiltViewModel
class KnowledgeViewModel @Inject constructor(
    private val repository: CorpusRepository,
    private val session: SessionStore,
) : ViewModel() {
    private val _state = MutableStateFlow(KnowledgeUiState())
    val state: StateFlow<KnowledgeUiState> = _state.asStateFlow()

    fun open() {
        val access = studyAccessLevelFor(session.getUser())
        _state.value = KnowledgeUiState(access = access, loading = hasStudyLevel(access, StudyAccessLevel.PRO))
        if (!hasStudyLevel(access, StudyAccessLevel.PRO)) return
        viewModelScope.launch {
            when (val result = repository.load("knowledge-bank")) {
                is CorpusRepository.Result.Fresh -> _state.value = _state.value.copy(loading = false, data = result.data)
                is CorpusRepository.Result.Cached -> _state.value = _state.value.copy(loading = false, fromCache = true, data = result.data)
                is CorpusRepository.Result.Unavailable -> _state.value = _state.value.copy(loading = false, error = result.message)
            }
        }
    }
}

private val knowledgeKinds = listOf(
    "theory" to "Theory",
    "formulas" to "Formulas",
    "specialCases" to "Special cases",
    "tricks" to "Exam tricks",
    "mistakes" to "Common mistakes",
)

private fun knowledgeRoot(data: JsonElement?): JsonObject? = data as? JsonObject
private fun sections(root: JsonObject?): JsonArray = root?.get("sections") as? JsonArray ?: JsonArray(emptyList())
private fun section(root: JsonObject?, id: String?): JsonElement? = sections(root).firstOrNull { it.string("id") == id }
private fun chapter(root: JsonObject?, sectionId: String?, id: String?): JsonElement? =
    section(root, sectionId)?.array("chapters")?.firstOrNull { it.string("id") == id }
private fun writing(root: JsonObject?, id: String?): JsonElement? =
    (root?.get("writing") as? JsonArray)?.firstOrNull { it.string("id") == id }
private fun legacyObject(root: JsonObject?, sectionId: String?): JsonElement? = when (sectionId) {
    "numerical-physics" -> (root?.get("legacy") as? JsonObject)?.get("numericalPhysics")
    "numerical-chemistry" -> (root?.get("legacy") as? JsonObject)?.get("numericalChemistry")
    "grammar" -> (root?.get("legacy") as? JsonObject)?.get("grammar")
    "byakaran" -> (root?.get("legacy") as? JsonObject)?.get("byakaran")
    "biology-diagrams" -> (root?.get("legacy") as? JsonObject)?.get("biologyDiagrams")
    else -> null
}
private fun slug(value: String): String = value.lowercase().replace(Regex("[^a-z0-9]+"), "-").trim('-')
private fun legacyTopics(root: JsonObject?, sectionId: String?): JsonArray =
    legacyObject(root, sectionId)?.array("topics") ?: JsonArray(emptyList())
private fun legacyTopic(root: JsonObject?, sectionId: String?, id: String?): JsonElement? =
    legacyTopics(root, sectionId).firstOrNull { slug(it.string("title").orEmpty()) == id }
private fun diagramUnit(root: JsonObject?, sectionId: String?, id: String?): JsonElement? =
    legacyObject(root, sectionId)?.array("units")?.firstOrNull { slug(it.string("unit").orEmpty()) == id }

@Composable
fun KnowledgeScreen(
    topic: String? = null,
    chapterId: String? = null,
    kind: String = "theory",
    onBack: () -> Unit = {},
    onOpenTopic: (String) -> Unit = {},
    onOpenChapter: (String, String, String) -> Unit = { _, _, _ -> },
    onOpenPath: (String) -> Unit = {},
    onSignIn: () -> Unit = {},
    onGoHome: () -> Unit = {},
    viewModel: KnowledgeViewModel = hiltViewModel(),
) {
    val state by viewModel.state.collectAsState()
    var refreshKey by remember { mutableStateOf(0) }
    var activeKind by remember(topic, chapterId) { mutableStateOf(kind) }
    LaunchedEffect(refreshKey) { viewModel.open() }
    val root = knowledgeRoot(state.data)
    val currentSection = section(root, topic)
    val currentChapter = chapter(root, topic, chapterId)
    val currentWriting = writing(root, chapterId)
    val title = when {
        chapterId != null -> currentChapter?.string("title") ?: currentWriting?.string("name")
            ?: legacyTopic(root, topic, chapterId)?.string("title")
            ?: diagramUnit(root, topic, chapterId)?.string("unit") ?: "Knowledge"
        topic == "pro" -> "Pro Knowledge Hub"
        currentSection != null -> currentSection.string("title") ?: "Knowledge Hub"
        topic == "analytical-geometry" -> "Analytical Geometry"
        else -> "Knowledge Hub"
    }

    Column(Modifier.fillMaxSize().padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        TextButton(onClick = onBack) { Text("Back") }
        Text(title, style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold)
        when {
            !hasStudyLevel(state.access, StudyAccessLevel.PRO) -> {
                if (state.access == StudyAccessLevel.GUEST) ProgressSignInCard("Sign in to continue", "The Knowledge Hub is available to Pro members.", onSignIn)
                else ProgressLockedCard("Knowledge Hub", "Pro", "Choose Pro to open this library.", onGoHome)
            }
            state.loading -> CircularProgressIndicator()
            state.error != null -> ProgressErrorCard("Knowledge unavailable", state.error.orEmpty()) { refreshKey++ }
            else -> {
                if (state.fromCache) ProgressOfflineBanner()
                when {
                    topic.isNullOrBlank() -> KnowledgeHome(root, onOpenTopic, onOpenPath)
                    topic == "pro" -> KnowledgeSectionList(sections(root), onOpenTopic)
                    topic == "analytical-geometry" && chapterId == null -> AnalyticalGeometryContent(root, onOpenPath)
                    chapterId != null -> {
                        val payload: JsonElement? = currentWriting ?: currentChapter?.array(activeKind)
                            ?: legacyTopic(root, topic, chapterId) ?: diagramUnit(root, topic, chapterId)
                        if (currentChapter != null) {
                            Row(Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                knowledgeKinds.forEach { (key, label) ->
                                    FilterChip(selected = activeKind == key, onClick = { activeKind = key }, label = { Text(label) })
                                }
                            }
                        }
                        if (payload == null) ProgressErrorCard("Entry not found", "This chapter is not in the Knowledge Hub.") { refreshKey++ }
                        else {
                            val examples = if (topic == "grammar" && legacyTopic(root, topic, chapterId) != null) {
                                ((root?.get("legacy") as? JsonObject)?.get("grammar") as? JsonObject)?.get("examples") as? JsonArray
                            } else null
                            CorpusContent(payload, examples)
                        }
                    }
                    currentSection != null -> KnowledgeSectionContent(root, topic, onOpenChapter)
                    else -> ProgressErrorCard("Section not found", "This Knowledge Hub section does not exist.") { refreshKey++ }
                }
            }
        }
    }
}

@Composable
private fun KnowledgeHome(root: JsonObject?, onOpenTopic: (String) -> Unit, onOpenPath: (String) -> Unit) {
    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Text(
            "Practice numerical problems, study labeled diagrams, and master grammar & writing — all in one place. Deep Thoughts: every calculation is a clue to how the universe keeps its balance, and every diagram is a window into the machinery behind a living thing.",
            style = MaterialTheme.typography.bodyMedium,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
        )
        val ids = listOf("numerical-chemistry", "numerical-physics", "biology-diagrams", "grammar", "writing", "byakaran")
        val analytical = JsonObject(mapOf(
            "id" to JsonPrimitive("analytical-geometry"),
            "title" to JsonPrimitive("Analytical Geometry"),
            "subtitle" to JsonPrimitive("Straight lines, slopes & concurrencies — exercise book with 3D visualizations"),
        ))
        val cards: List<JsonElement> = ids.mapNotNull { id -> section(root, id) } + analytical
        LazyColumn(Modifier.fillMaxSize(), contentPadding = PaddingValues(bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            item { KnowledgeCard("Pro Knowledge Pages", "Every chapter has full theory, formula vaults, special cases, tricks and traps.") { onOpenTopic("pro") } }
            items(cards, key = { it.string("id").orEmpty() }) { item ->
                KnowledgeCard(item.string("title").orEmpty(), item.string("subtitle").orEmpty()) { onOpenTopic(item.string("id").orEmpty()) }
            }
            item { KnowledgeCard("Loksewa Knowledge", "Geography, history, and environment openings to curated GK sections.") { onOpenPath("/loksewa") } }
            item { KnowledgeCard("World Knowledge", "General knowledge, current affairs, and global topics.") { onOpenPath("/world-knowledge") } }
        }
    }
}

@Composable
private fun KnowledgeSectionList(entries: JsonArray, onOpenTopic: (String) -> Unit) {
    LazyColumn(Modifier.fillMaxSize(), contentPadding = PaddingValues(bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
        items(entries.toList(), key = { it.string("id").orEmpty() }) { item ->
            KnowledgeCard(item.string("title").orEmpty(), item.string("subtitle").orEmpty()) { onOpenTopic(item.string("id").orEmpty()) }
        }
    }
}

@Composable
private fun KnowledgeSectionContent(root: JsonObject?, topic: String, onOpenChapter: (String, String, String) -> Unit) {
    val sectionElement = section(root, topic)
    val entries = if (topic == "writing") (root?.get("writing") as? JsonArray) ?: JsonArray(emptyList()) else sectionElement?.array("chapters") ?: JsonArray(emptyList())
    val quickTopics = legacyTopics(root, topic)
    val diagramUnits = legacyObject(root, topic)?.array("units") ?: JsonArray(emptyList())
    LazyColumn(Modifier.fillMaxSize(), contentPadding = PaddingValues(bottom = 32.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
        item {
            Text(sectionElement?.string("subtitle").orEmpty(), style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
        }
        items(entries.toList(), key = { it.string("id").orEmpty() }) { item ->
            val name = item.string("name") ?: item.string("title").orEmpty()
            val detail = item.string("marks") ?: item.string("blurb").orEmpty()
            KnowledgeCard(name, detail) { onOpenChapter(topic, item.string("id").orEmpty(), "theory") }
        }
        if (quickTopics.size > 0) {
            item { Text("Quick practice", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold) }
            items(quickTopics.toList(), key = { slug(it.string("title").orEmpty()) }) { item ->
                val id = slug(item.string("title").orEmpty())
                KnowledgeCard(item.string("title").orEmpty(), if (topic == "grammar") "${item.array("items").size} essentials" else "${item.array("problems").size} worked problems") {
                    onOpenChapter(topic, id, "theory")
                }
            }
        }
        if (diagramUnits.size > 0) {
            item { Text("Diagram index", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold) }
            items(diagramUnits.toList(), key = { slug(it.string("unit").orEmpty()) }) { item ->
                KnowledgeCard(item.string("unit").orEmpty(), "${item.array("diagrams").size} diagrams") {
                    onOpenChapter(topic, slug(item.string("unit").orEmpty()), "theory")
                }
            }
        }
    }
}

@Composable
private fun AnalyticalGeometryContent(root: JsonObject?, onOpenPath: (String) -> Unit) {
    val uriHandler = LocalUriHandler.current
    val pdf = (((root?.get("legacy") as? JsonObject)?.get("analyticalGeometry") as? JsonObject)?.get("pdfUrl") as? kotlinx.serialization.json.JsonPrimitive)?.contentOrNull
    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Text("Straight lines, slopes, intercepts and concurrencies — with the full exercise book, worked solutions, and interactive 3D visualizations.")
        Card(Modifier.fillMaxWidth()) {
            Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text("Analytical Geometry Exercises", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                Text("Comprehensive exercise set with solutions and 3D visualizations · 30 pages")
                OutlinedButton(onClick = { pdf?.let { uriHandler.openUri(it) } }, enabled = pdf != null) { Text("Open PDF") }
                OutlinedButton(onClick = { onOpenPath("/lab/math-3d-geometry") }) { Text("3D Geometry Lab") }
            }
        }
    }
}

@Composable
private fun KnowledgeCard(title: String, subtitle: String, onClick: () -> Unit) {
    val accent = subjectVisual(title).accent
    Card(
        Modifier.fillMaxWidth().clickable(onClick = onClick),
        shape = RnShapes.xl,
        colors = androidx.compose.material3.CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
    ) {
        Row(Modifier.padding(16.dp), horizontalArrangement = Arrangement.spacedBy(14.dp)) {
            Card(
                shape = RnShapes.lg,
                colors = androidx.compose.material3.CardDefaults.cardColors(containerColor = accent.copy(alpha = 0.12f)),
            ) {
                Text("📘", modifier = Modifier.padding(12.dp), style = MaterialTheme.typography.titleMedium)
            }
            Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(5.dp)) {
                Text(title, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold)
                if (subtitle.isNotBlank()) Text(subtitle, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
            }
            Text("›", style = MaterialTheme.typography.titleLarge, color = MaterialTheme.colorScheme.onSurfaceVariant)
        }
    }
}

@Composable
private fun CorpusContent(payload: JsonElement, extra: JsonArray? = null) {
    val uriHandler = LocalUriHandler.current
    val lines = remember(payload, extra) { corpusLines(payload) + extra?.let { corpusLines(it) }.orEmpty() }
    LazyColumn(Modifier.fillMaxSize(), contentPadding = PaddingValues(bottom = 32.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
        items(lines.size) { index ->
            when (val line = lines[index]) {
                is CorpusLine.Heading -> Text(line.text, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                is CorpusLine.Math -> MathText(line.text, modifier = Modifier.fillMaxWidth())
                is CorpusLine.Body -> MathText(line.text, style = MaterialTheme.typography.bodyMedium)
                is CorpusLine.Label -> Column(verticalArrangement = Arrangement.spacedBy(3.dp)) {
                    Text(line.label, style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.SemiBold, color = MaterialTheme.colorScheme.primary)
                    MathText(line.text, style = MaterialTheme.typography.bodyMedium)
                }
                is CorpusLine.Link -> TextButton(onClick = { uriHandler.openUri(line.url) }) { Text("${line.label}: Open") }
            }
        }
    }
}
/* END_REPLACEMENT */
            topic == "pro" -> KnowledgeSectionList(sections(root), onOpenTopic)
            topic == "analytical-geometry" && chapterId == null -> AnalyticalGeometryContent(root, onOpenPath)
            chapterId != null -> {
                val payload: JsonElement? = currentWriting ?: currentChapter?.array(activeKind)
                    ?: legacyTopic(root, topic, chapterId) ?: diagramUnit(root, topic, chapterId)
                if (currentChapter != null) {
                    Row(Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        knowledgeKinds.forEach { (key, label) ->
                            FilterChip(selected = activeKind == key, onClick = { activeKind = key }, label = { Text(label) })
                        }
                    }
                }
                if (payload == null) ProgressErrorCard("Entry not found", "This chapter is not in the Knowledge Hub.") { refreshKey++ }
                else {
                    val examples = if (topic == "grammar" && legacyTopic(root, topic, chapterId) != null) {
                        ((root?.get("legacy") as? JsonObject)?.get("grammar") as? JsonObject)?.get("examples") as? JsonArray
                    } else null
                    CorpusContent(payload, examples)
                }
            }
            currentSection != null -> KnowledgeSectionContent(root, topic, onOpenChapter)
            else -> ProgressErrorCard("Section not found", "This Knowledge Hub section does not exist.") { refreshKey++ }
        }
    }
}

@Composable
private fun KnowledgeHome(root: JsonObject?, onOpenTopic: (String) -> Unit) {
    val ids = listOf("numerical-physics", "numerical-chemistry", "biology-diagrams", "grammar", "writing", "byakaran")
    val analytical = JsonObject(mapOf(
        "id" to JsonPrimitive("analytical-geometry"),
        "title" to JsonPrimitive("Analytical Geometry"),
        "subtitle" to JsonPrimitive("Exercise book, worked solutions and interactive 3D geometry."),
    ))
    val cards: List<JsonElement> = ids.mapNotNull { id -> section(root, id) } + analytical
    LazyColumn(Modifier.fillMaxSize(), contentPadding = PaddingValues(bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
        items(cards, key = { it.string("id").orEmpty() }) { item ->
            KnowledgeCard(item.string("title").orEmpty(), item.string("subtitle").orEmpty()) { onOpenTopic(item.string("id").orEmpty()) }
        }
        item { KnowledgeCard("Pro Knowledge Hub", "Full theory, formula vaults, special cases, exam tricks and common mistakes.", onClick = { onOpenTopic("pro") }) }
    }
}

@Composable
private fun KnowledgeSectionList(entries: JsonArray, onOpenTopic: (String) -> Unit) {
    LazyColumn(Modifier.fillMaxSize(), contentPadding = PaddingValues(bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
        items(entries.toList(), key = { it.string("id").orEmpty() }) { item ->
            KnowledgeCard(item.string("title").orEmpty(), item.string("subtitle").orEmpty()) { onOpenTopic(item.string("id").orEmpty()) }
        }
    }
}

@Composable
private fun KnowledgeSectionContent(root: JsonObject?, topic: String, onOpenChapter: (String, String, String) -> Unit) {
    val sectionElement = section(root, topic)
    val entries = if (topic == "writing") (root?.get("writing") as? JsonArray) ?: JsonArray(emptyList()) else sectionElement?.array("chapters") ?: JsonArray(emptyList())
    val quickTopics = legacyTopics(root, topic)
    val diagramUnits = legacyObject(root, topic)?.array("units") ?: JsonArray(emptyList())
    LazyColumn(Modifier.fillMaxSize(), contentPadding = PaddingValues(bottom = 32.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
        item {
            Text(sectionElement?.string("subtitle").orEmpty(), style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
        }
        items(entries.toList(), key = { it.string("id").orEmpty() }) { item ->
            val name = item.string("name") ?: item.string("title").orEmpty()
            val detail = item.string("marks") ?: item.string("blurb").orEmpty()
            KnowledgeCard(name, detail) { onOpenChapter(topic, item.string("id").orEmpty(), "theory") }
        }
        if (quickTopics.size > 0) {
            item { Text("Quick practice", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold) }
            items(quickTopics.toList(), key = { slug(it.string("title").orEmpty()) }) { item ->
                val id = slug(item.string("title").orEmpty())
                KnowledgeCard(item.string("title").orEmpty(), if (topic == "grammar") "${item.array("items").size} essentials" else "${item.array("problems").size} worked problems") {
                    onOpenChapter(topic, id, "theory")
                }
            }
        }
        if (diagramUnits.size > 0) {
            item { Text("Diagram index", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold) }
            items(diagramUnits.toList(), key = { slug(it.string("unit").orEmpty()) }) { item ->
                KnowledgeCard(item.string("unit").orEmpty(), "${item.array("diagrams").size} diagrams") {
                    onOpenChapter(topic, slug(item.string("unit").orEmpty()), "theory")
                }
            }
        }
    }
}

@Composable
private fun AnalyticalGeometryContent(root: JsonObject?, onOpenPath: (String) -> Unit) {
    val uriHandler = LocalUriHandler.current
    val pdf = (((root?.get("legacy") as? JsonObject)?.get("analyticalGeometry") as? JsonObject)?.get("pdfUrl") as? kotlinx.serialization.json.JsonPrimitive)?.contentOrNull
    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Text("Straight lines, slopes, intercepts and concurrencies — with the full exercise book, worked solutions, and interactive 3D visualizations.")
        Card(Modifier.fillMaxWidth()) {
            Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text("Analytical Geometry Exercises", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                Text("Comprehensive exercise set with solutions and 3D visualizations · 30 pages")
                OutlinedButton(onClick = { pdf?.let { uriHandler.openUri(it) } }, enabled = pdf != null) { Text("Open PDF") }
                OutlinedButton(onClick = { onOpenPath("/lab/math-3d-geometry") }) { Text("3D Geometry Lab") }
            }
        }
    }
}

@Composable
private fun KnowledgeCard(title: String, subtitle: String, onClick: () -> Unit) {
    Card(Modifier.fillMaxWidth().clickable(onClick = onClick)) {
        Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(5.dp)) {
            Text(title, style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.SemiBold)
            if (subtitle.isNotBlank()) Text(subtitle, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
        }
    }
}

@Composable
private fun CorpusContent(payload: JsonElement, extra: JsonArray? = null) {
    val uriHandler = LocalUriHandler.current
    val lines = remember(payload, extra) { corpusLines(payload) + extra?.let { corpusLines(it) }.orEmpty() }
    LazyColumn(Modifier.fillMaxSize(), contentPadding = PaddingValues(bottom = 32.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
        items(lines.size) { index ->
            when (val line = lines[index]) {
                is CorpusLine.Heading -> Text(line.text, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                is CorpusLine.Math -> MathText(line.text, modifier = Modifier.fillMaxWidth())
                is CorpusLine.Body -> MathText(line.text, style = MaterialTheme.typography.bodyMedium)
                is CorpusLine.Label -> Column(verticalArrangement = Arrangement.spacedBy(3.dp)) {
                    Text(line.label, style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.SemiBold, color = MaterialTheme.colorScheme.primary)
                    MathText(line.text, style = MaterialTheme.typography.bodyMedium)
                }
                is CorpusLine.Link -> TextButton(onClick = { uriHandler.openUri(line.url) }) { Text("${line.label}: Open") }
            }
        }
    }
}
