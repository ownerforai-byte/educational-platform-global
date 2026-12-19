package com.ravikisan.platform.compose.ui.screens.corpus

import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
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
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.platform.LocalUriHandler
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.ravikisan.platform.compose.data.repository.CorpusRepository
import com.ravikisan.platform.compose.data.session.SessionStore
import com.ravikisan.platform.compose.ui.components.reader.MathText
import com.ravikisan.platform.compose.ui.screens.progress.ProgressErrorCard
import com.ravikisan.platform.compose.ui.screens.progress.ProgressLockedCard
import com.ravikisan.platform.compose.ui.screens.progress.ProgressOfflineBanner
import com.ravikisan.platform.compose.ui.screens.progress.ProgressSignInCard
import com.ravikisan.platform.compose.ui.screens.study.StudyAccessLevel
import com.ravikisan.platform.compose.ui.screens.study.hasStudyLevel
import com.ravikisan.platform.compose.ui.screens.study.studyAccessLevelFor
import com.ravikisan.platform.compose.ui.theme.RnShapes
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import kotlinx.serialization.json.JsonElement
import javax.inject.Inject

data class CorpusUiState(
    val access: StudyAccessLevel = StudyAccessLevel.GUEST,
    val minLevel: StudyAccessLevel = StudyAccessLevel.PLUS,
    val loading: Boolean = true,
    val fromCache: Boolean = false,
    val error: String? = null,
    val data: JsonElement? = null,
)

@HiltViewModel
class CorpusViewModel @Inject constructor(
    private val repository: CorpusRepository,
    private val session: SessionStore,
) : ViewModel() {
    private val _state = MutableStateFlow(CorpusUiState())
    val state: StateFlow<CorpusUiState> = _state.asStateFlow()

    fun open(catalog: String, minLevel: StudyAccessLevel) {
        val access = studyAccessLevelFor(session.getUser())
        _state.value = CorpusUiState(access = access, minLevel = minLevel, loading = hasStudyLevel(access, minLevel))
        if (!hasStudyLevel(access, minLevel)) return
        viewModelScope.launch {
            _state.value = _state.value.copy(loading = true, error = null)
            when (val result = repository.load(catalog)) {
                is CorpusRepository.Result.Fresh -> _state.value = _state.value.copy(loading = false, data = result.data)
                is CorpusRepository.Result.Cached -> _state.value = _state.value.copy(loading = false, fromCache = true, data = result.data)
                is CorpusRepository.Result.Unavailable -> _state.value = _state.value.copy(loading = false, error = result.message)
            }
        }
    }
}

@Composable
fun CorpusScreen(
    catalog: String,
    title: String,
    subtitle: String,
    minLevel: StudyAccessLevel = StudyAccessLevel.PLUS,
    selectedId: String? = null,
    onBack: () -> Unit = {},
    onSignIn: () -> Unit = {},
    onGoHome: () -> Unit = {},
    onOpenItem: (CorpusItem) -> Unit = {},
    viewModel: CorpusViewModel = hiltViewModel(),
) {
    val state by viewModel.state.collectAsState()
    var refreshKey by remember { mutableStateOf(0) }
    var query by remember { mutableStateOf("") }
    LaunchedEffect(catalog, minLevel, refreshKey) { viewModel.open(catalog, minLevel) }

    Column(Modifier.fillMaxSize().padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        TextButton(onClick = onBack) { Text("Back") }
        Text(title, style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold)
        Text(subtitle, style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
        when {
            !hasStudyLevel(state.access, state.minLevel) -> {
                if (state.access == StudyAccessLevel.GUEST) {
                    ProgressSignInCard("Sign in to continue", "Sign in to open this library.", onSignIn)
                } else {
                    ProgressLockedCard(title, "Choose a plan with access to continue.", onGoHome)
                }
            }
            state.loading -> CorpusSkeletonList()
            state.error != null -> ProgressErrorCard("Library unavailable", state.error ?: "Unknown error") { refreshKey++ }
            else -> {
                if (state.fromCache) ProgressOfflineBanner()
                val data = state.data
                if (data == null) {
                    ProgressErrorCard("Nothing to show", "This catalog has no readable records.") { refreshKey++ }
                } else if (selectedId != null) {
                    val item = corpusItems(catalog, data).firstOrNull { it.id == selectedId }
                    if (item == null) ProgressErrorCard("Entry not found", "The requested item is not in this catalog.")
                    else CorpusReader(item)
                } else {
                    val all = corpusItems(catalog, data)
                    // Subject filter chips (the website's per-subject tabs) -
                    // only when the catalog's rows carry a subject-ish section.
                    val subjects = all.map { it.section.substringBefore(" · ") }
                        .filter { it.isNotBlank() }
                        .distinct()
                    var subjectFilter by remember(catalog) { mutableStateOf<String?>(null) }
                    val bySubject = if (subjectFilter == null) all
                        else all.filter { it.section.substringBefore(" · ") == subjectFilter }
                    val filtered = bySubject.filter {
                        query.isBlank() || listOf(it.title, it.subtitle, it.section).any { text -> text.contains(query, ignoreCase = true) }
                    }
                    if (all.size > 8) {
                        OutlinedTextField(
                            value = query,
                            onValueChange = { query = it },
                            modifier = Modifier.fillMaxWidth(),
                            singleLine = true,
                            placeholder = { Text("Search this library") },
                        )
                        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                            Text("${filtered.size} ${if (filtered.size == 1) "entry" else "entries"}", style = MaterialTheme.typography.labelMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
                            if (query.isNotBlank()) TextButton(onClick = { query = "" }) { Text("Clear search") }
                        }
                    }
                    LazyColumn(
                        modifier = Modifier.fillMaxSize(),
                        contentPadding = PaddingValues(bottom = 24.dp),
                        verticalArrangement = Arrangement.spacedBy(10.dp),
                    ) {
                        if (subjects.size > 2) {
                            item(key = "subject-chips") {
                                Row(
                                    Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()),
                                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                                ) {
                                    androidx.compose.material3.FilterChip(
                                        selected = subjectFilter == null,
                                        onClick = { subjectFilter = null },
                                        label = { Text("All") },
                                    )
                                    subjects.forEach { s ->
                                        androidx.compose.material3.FilterChip(
                                            selected = subjectFilter == s,
                                            onClick = { subjectFilter = if (subjectFilter == s) null else s },
                                            label = { Text(s) },
                                        )
                                    }
                                }
                            }
                        }
                        items(filtered, key = { it.id }) { item ->
                            Card(
                                onClick = { onOpenItem(item) },
                                modifier = Modifier.fillMaxWidth(),
                                shape = RnShapes.xl,
                                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                                border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                            ) {
                                Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(5.dp)) {
                                    if (item.section.isNotBlank()) Text(item.section, style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.Bold, color = MaterialTheme.colorScheme.onSurface)
                                    Text(item.title, style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.SemiBold, color = MaterialTheme.colorScheme.onSurface)
                                    if (item.subtitle.isNotBlank()) Text(item.subtitle, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                }
                            }
                        }
                        if (filtered.isEmpty()) item {
                            Text("No entries match your search. Try another title, topic or section.", modifier = Modifier.padding(24.dp), style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun CorpusReader(item: CorpusItem) {
    val uriHandler = LocalUriHandler.current
    val lines = remember(item.id) { corpusLines(item.payload) }
    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(bottom = 32.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp),
    ) {
        items(lines.size) { index ->
            when (val line = lines[index]) {
                is CorpusLine.Heading -> Text(line.text, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold, color = MaterialTheme.colorScheme.onSurface, modifier = Modifier.padding(top = 12.dp))
                is CorpusLine.Math -> MathText(line.text, modifier = Modifier.fillMaxWidth(), color = MaterialTheme.colorScheme.onSurface, highlightTerms = true, highlightBackground = MaterialTheme.colorScheme.surfaceVariant, highlightTextColor = MaterialTheme.colorScheme.onSurface)
                is CorpusLine.Body -> MathText(line.text, style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurface, highlightTerms = true, highlightBackground = MaterialTheme.colorScheme.surfaceVariant, highlightTextColor = MaterialTheme.colorScheme.onSurface)
                is CorpusLine.Label -> Column(verticalArrangement = Arrangement.spacedBy(3.dp)) {
                    Text(line.label, style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.Bold, color = MaterialTheme.colorScheme.onSurface)
                    MathText(line.text, style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurface, highlightTerms = true, highlightBackground = MaterialTheme.colorScheme.surfaceVariant, highlightTextColor = MaterialTheme.colorScheme.onSurface)
                }
                is CorpusLine.Link -> Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    Text(line.label, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurface)
                    TextButton(onClick = { uriHandler.openUri(line.url) }) { Text("Open") }
                }
            }
            HorizontalDivider(color = MaterialTheme.colorScheme.outlineVariant)
        }
    }
}

/** 4-card structural shimmer skeleton displayed while a resource catalog loads. */
@Composable
private fun CorpusSkeletonList() {
    val base = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.55f)
    val highlight = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.22f)
    val transition = rememberInfiniteTransition(label = "corpus-shimmer")
    val shift by transition.animateFloat(
        initialValue = 0f,
        targetValue = 900f,
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = 1100, easing = LinearEasing),
            repeatMode = RepeatMode.Restart,
        ),
        label = "corpus-shimmer-offset",
    )
    val brush = Brush.linearGradient(
        colors = listOf(base, highlight, base),
        start = Offset(shift - 300f, 0f),
        end = Offset(shift, 180f),
    )
    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(bottom = 24.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp),
    ) {
        items(4) {
            Surface(
                shape = RoundedCornerShape(14.dp),
                color = MaterialTheme.colorScheme.surface,
                border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant.copy(alpha = 0.45f)),
                modifier = Modifier.fillMaxWidth(),
            ) {
                Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Box(Modifier.width(88.dp).height(10.dp).clip(RoundedCornerShape(5.dp)).background(brush))
                    Box(Modifier.fillMaxWidth(0.75f).height(15.dp).clip(RoundedCornerShape(6.dp)).background(brush))
                    Box(Modifier.fillMaxWidth().height(11.dp).clip(RoundedCornerShape(5.dp)).background(brush))
                    Box(Modifier.fillMaxWidth(0.6f).height(11.dp).clip(RoundedCornerShape(5.dp)).background(brush))
                }
            }
        }
    }
}
