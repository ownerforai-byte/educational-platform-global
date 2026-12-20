package com.ravikisan.platform.compose.ui.screens.knowledge

import com.ravikisan.platform.compose.ui.components.common.RnHeroAndCardsSkeleton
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
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.ravikisan.platform.compose.core.contract.LessonDto
import com.ravikisan.platform.compose.data.repository.LessonRepository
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
import javax.inject.Inject

data class LessonsUiState(
    val access: StudyAccessLevel = StudyAccessLevel.GUEST,
    val loading: Boolean = true,
    val detailLoading: Boolean = false,
    val fromCache: Boolean = false,
    val error: String? = null,
    val lessons: List<LessonDto> = emptyList(),
    val lesson: LessonDto? = null,
)

@HiltViewModel
class LessonsViewModel @Inject constructor(
    private val repository: LessonRepository,
    private val session: SessionStore,
) : ViewModel() {
    private val _state = MutableStateFlow(LessonsUiState())
    val state: StateFlow<LessonsUiState> = _state.asStateFlow()

    fun open(slug: String?) {
        val access = studyAccessLevelFor(session.getUser())
        _state.value = LessonsUiState(access = access, loading = hasStudyLevel(access, StudyAccessLevel.PRO))
        if (!hasStudyLevel(access, StudyAccessLevel.PRO)) return
        viewModelScope.launch {
            if (slug == null) {
                when (val result = repository.list()) {
                    is LessonRepository.Result.Fresh -> _state.value = _state.value.copy(loading = false, lessons = result.value)
                    is LessonRepository.Result.Cached -> _state.value = _state.value.copy(loading = false, fromCache = true, lessons = result.value)
                    is LessonRepository.Result.Unavailable -> _state.value = _state.value.copy(loading = false, error = result.message)
                }
            } else {
                _state.value = _state.value.copy(loading = false, detailLoading = true)
                when (val result = repository.detail(slug)) {
                    is LessonRepository.Result.Fresh -> _state.value = _state.value.copy(detailLoading = false, lesson = result.value)
                    is LessonRepository.Result.Cached -> _state.value = _state.value.copy(detailLoading = false, fromCache = true, lesson = result.value)
                    is LessonRepository.Result.Unavailable -> _state.value = _state.value.copy(detailLoading = false, error = result.message)
                }
            }
        }
    }
}

private data class MarkdownLine(val heading: Boolean, val math: Boolean, val text: String)

private fun markdownLines(markdown: String): List<MarkdownLine> {
    val lines = mutableListOf<MarkdownLine>()
    var inMath = false
    for (raw in markdown.lineSequence()) {
        val value = raw.trim()
        if (value == "$$" || value == "\\[") {
            inMath = !inMath
            continue
        }
        if (value == "\\]") {
            inMath = false
            continue
        }
        if (value.isBlank()) continue
        val clean = value.replace(Regex("\\[([^]]+)]\\([^)]+\\)"), "$1").replace("**", "").replace("`", "")
        lines += MarkdownLine(
            heading = !inMath && value.startsWith("#"),
            math = inMath,
            text = when {
                inMath -> value
                value.startsWith("#") -> clean.trimStart('#').trim()
                value.startsWith("- ") || value.startsWith("* ") -> "• ${clean.drop(2)}"
                else -> clean
            },
        )
    }
    return lines
}

@Composable
fun LessonsScreen(
    slug: String? = null,
    onBack: () -> Unit = {},
    onOpenLesson: (String) -> Unit = {},
    onSignIn: () -> Unit = {},
    onGoHome: () -> Unit = {},
    viewModel: LessonsViewModel = hiltViewModel(),
) {
    val state by viewModel.state.collectAsState()
    var refreshKey by remember { mutableStateOf(0) }
    var query by remember { mutableStateOf("") }
    var subject by remember { mutableStateOf("all") }
    LaunchedEffect(slug, refreshKey) { viewModel.open(slug) }

    Column(Modifier.fillMaxSize().padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        TextButton(onClick = onBack) { Text("Back") }
        Text(state.lesson?.title ?: "Classic Lessons Library", style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold)
        when {
            !hasStudyLevel(state.access, StudyAccessLevel.PRO) -> {
                if (state.access == StudyAccessLevel.GUEST) ProgressSignInCard("Sign in to continue", "Sign in to open the Lessons Library.", onSignIn)
                else ProgressLockedCard("Lessons Library", "Choose a plan with access to open full chapter lessons.", onGoHome)
            }
            state.loading || state.detailLoading -> RnHeroAndCardsSkeleton(cardCount = 3)
            state.error != null -> ProgressErrorCard("Lessons unavailable", state.error.orEmpty()) { refreshKey++ }
            slug != null -> {
                val lesson = state.lesson
                if (lesson == null) ProgressErrorCard("Lesson not found", "This lesson is not available.") { refreshKey++ }
                else {
                    if (state.fromCache) ProgressOfflineBanner()
                    Text("${lesson.subjectTitle} · ${lesson.classTitle} · ${lesson.wordCount} words", style = MaterialTheme.typography.labelMedium, color = MaterialTheme.colorScheme.primary)
                    Text(lesson.description, style = MaterialTheme.typography.bodyMedium)
                    val lines = remember(lesson.markdown) { markdownLines(lesson.markdown.orEmpty()) }
                    LazyColumn(Modifier.fillMaxSize(), contentPadding = PaddingValues(bottom = 32.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        items(lines) { line ->
                            if (line.math) MathText(line.text, modifier = Modifier.fillMaxWidth())
                            else if (line.heading) Text(line.text, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold, modifier = Modifier.padding(top = 10.dp))
                            else MathText(line.text, style = MaterialTheme.typography.bodyMedium)
                        }
                    }
                }
            }
            else -> {
                if (state.fromCache) ProgressOfflineBanner()
                val subjects = listOf("all", "physics", "chemistry", "mathematics", "biology")
                Row(Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    subjects.forEach { value ->
                        FilterChip(selected = subject == value, onClick = { subject = value }, label = { Text(if (value == "all") "All" else value.replaceFirstChar { it.uppercase() }) })
                    }
                }
                OutlinedTextField(
                    value = query,
                    onValueChange = { query = it },
                    modifier = Modifier.fillMaxWidth(),
                    singleLine = true,
                    placeholder = { Text("Search lessons") },
                    trailingIcon = { if (query.isNotBlank()) TextButton(onClick = { query = "" }) { Text("Clear") } },
                )
                val filtered = state.lessons.filter { lesson ->
                    (subject == "all" || lesson.subject == subject) && listOf(lesson.title, lesson.description, lesson.subjectTitle, lesson.slug).any { it.contains(query, ignoreCase = true) }
                }
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    Text("${filtered.size} ${if (filtered.size == 1) "lesson" else "lessons"}", style = MaterialTheme.typography.labelMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    if (query.isNotBlank()) Text("Searches title, subject and description", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                }
                LazyColumn(Modifier.fillMaxSize(), contentPadding = PaddingValues(bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    items(filtered, key = { it.slug }) { lesson ->
                        Card(Modifier.fillMaxWidth().clickable { onOpenLesson(lesson.slug) }, shape = RnShapes.xl) {
                            Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(5.dp)) {
                                Text("${lesson.icon} ${lesson.title}", style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.SemiBold)
                                Text("${lesson.subjectTitle} · ${lesson.classTitle} · ${lesson.wordCount} words", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.primary)
                                Text(lesson.description, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                            }
                        }
                    }
                    if (filtered.isEmpty()) item {
                        Text("No lessons match these filters. Try a different subject or search phrase.", modifier = Modifier.padding(24.dp), style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                }
            }
        }
    }
}
