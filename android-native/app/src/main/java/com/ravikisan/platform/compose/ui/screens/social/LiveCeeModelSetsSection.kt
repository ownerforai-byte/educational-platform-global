package com.ravikisan.platform.compose.ui.screens.social

import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.ViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewModelScope
import com.ravikisan.platform.compose.core.contract.CommunityModelSetDto
import com.ravikisan.platform.compose.data.api.RnApi
import com.ravikisan.platform.compose.ui.components.ads.CeeSetAdGate
import com.ravikisan.platform.compose.ui.components.reader.MathText
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

data class CommunityModelSetsUiState(
    val loading: Boolean = false,
    val items: List<CommunityModelSetDto> = emptyList(),
    val error: String? = null,
)

@HiltViewModel
class CommunityModelSetsViewModel @Inject constructor(
    private val api: RnApi,
) : ViewModel() {
    private val _state = MutableStateFlow(CommunityModelSetsUiState())
    val state: StateFlow<CommunityModelSetsUiState> = _state.asStateFlow()

    fun load(kind: String, subject: String? = null, limit: Int = 100) {
        _state.value = _state.value.copy(loading = true, error = null)
        viewModelScope.launch {
            runCatching {
                val res = api.communityModelSets(
                    kind = kind,
                    subject = subject?.takeIf { it.isNotBlank() && it != "all" },
                    limit = limit,
                )
                if (!res.isSuccessful) error("Could not load model sets (${res.code()}).")
                res.body()?.items.orEmpty()
            }.onSuccess { items ->
                _state.value = CommunityModelSetsUiState(loading = false, items = items)
            }.onFailure { err ->
                _state.value = CommunityModelSetsUiState(
                    loading = false,
                    items = emptyList(),
                    error = err.message ?: "Offline — showing cached sets only.",
                )
            }
        }
    }
}

private val MODEL_SET_SUBJECTS = listOf(
    "all" to "All",
    "physics" to "Physics",
    "chemistry" to "Chemistry",
    "biology" to "Biology",
    "mathematics" to "Math",
    "english" to "English",
)

@Composable
fun LiveModelSetsSection(
    kind: String = "cee",
    title: String = "Live CEE Model Sets",
    fixedSubject: String? = null,
    limit: Int = 100,
    modifier: Modifier = Modifier,
    viewModel: CommunityModelSetsViewModel = hiltViewModel(),
    isProOrOwner: Boolean = false,
) {
    val context = LocalContext.current
    val state by viewModel.state.collectAsStateWithLifecycle()
    var selectedSubject by remember(fixedSubject) { mutableStateOf(fixedSubject ?: "all") }
    val showAllExplanations = false
    var toggledExplanationIds by remember { mutableStateOf(setOf<String>()) }
    var activeSetOpen by remember(kind, selectedSubject) { mutableStateOf(false) }
    var currentIndex by remember(kind, selectedSubject) { mutableIntStateOf(0) }
    var setCompleted by remember(kind, selectedSubject) { mutableStateOf(false) }
    var showCourseExplanation by remember(kind, selectedSubject) { mutableStateOf(false) }
    val adSession = remember(kind, selectedSubject) { CeeSetAdGate.CeeSetAdSession() }

    LaunchedEffect(kind, selectedSubject, limit) {
        viewModel.load(kind = kind, subject = selectedSubject, limit = limit)
    }

    fun openCourseAt(startIdx: Int) {
        adSession.reset()
        adSession.onOpen(context) {
            currentIndex = startIdx.coerceIn(0, (state.items.size - 1).coerceAtLeast(0))
            setCompleted = false
            showCourseExplanation = false
            activeSetOpen = true
        }
    }

    Column(
        modifier = modifier
            .fillMaxWidth()
            .padding(horizontal = 16.dp, vertical = 12.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp),
    ) {
        Text(
            text = title,
            style = MaterialTheme.typography.titleMedium,
            fontWeight = FontWeight.Bold,
        )
        if (fixedSubject == null && !activeSetOpen) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .horizontalScroll(rememberScrollState()),
                horizontalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                MODEL_SET_SUBJECTS.forEach { (slug, label) ->
                    FilterChip(
                        selected = selectedSubject == slug,
                        onClick = { selectedSubject = slug },
                        label = { Text(label) },
                    )
                }
            }
        }
        when {
            state.loading -> Text(
                text = "Loading live sets…",
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
            state.error != null && state.items.isEmpty() -> Text(
                text = state.error.orEmpty(),
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
            state.items.isEmpty() -> Text(
                text = "No generated sets published for this filter yet.",
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
            activeSetOpen && setCompleted -> {
                Card(
                    modifier = Modifier.fillMaxWidth(),
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.primaryContainer.copy(alpha = 0.35f)),
                ) {
                    Column(
                        modifier = Modifier.padding(18.dp),
                        verticalArrangement = Arrangement.spacedBy(10.dp),
                    ) {
                        Text(
                            text = "CEE Set Completed!",
                            style = MaterialTheme.typography.titleMedium,
                            fontWeight = FontWeight.Bold,
                        )
                        Text(
                            text = "Reviewed all ${state.items.size} questions with explanations.",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            Button(onClick = { openCourseAt(0) }) {
                                Text("Review Again")
                            }
                            OutlinedButton(onClick = { activeSetOpen = false; setCompleted = false }) {
                                Text("Back to CEE Sets")
                            }
                        }
                    }
                }
            }
            activeSetOpen -> {
                val safeIndex = currentIndex.coerceIn(0, state.items.lastIndex)
                val item = state.items[safeIndex]
                val total = state.items.size
                val isLast = safeIndex + 1 >= total
                val classBadge = when (item.classLevel) {
                    "class-11" -> "Class 11"
                    "class-12" -> "Class 12"
                    else -> "NEB +2"
                }

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    TextButton(onClick = { activeSetOpen = false }) {
                        Text("← All CEE Sets")
                    }
                    Surface(
                        color = MaterialTheme.colorScheme.primaryContainer,
                        shape = RoundedCornerShape(50),
                    ) {
                        Text(
                            text = "Question ${safeIndex + 1} / $total",
                            style = MaterialTheme.typography.labelMedium,
                            fontWeight = FontWeight.Bold,
                            color = MaterialTheme.colorScheme.onPrimaryContainer,
                            modifier = Modifier.padding(horizontal = 12.dp, vertical = 4.dp),
                        )
                    }
                }
                LinearProgressIndicator(
                    progress = { (safeIndex + 1).toFloat() / total.coerceAtLeast(1).toFloat() },
                    modifier = Modifier.fillMaxWidth(),
                )
                // Horizontal numbered jumper strip
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .horizontalScroll(rememberScrollState()),
                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                ) {
                    state.items.indices.forEach { targetIdx ->
                        FilterChip(
                            selected = targetIdx == safeIndex,
                            onClick = {
                                adSession.onQuestionReached(context, targetIdx + 1, total) {
                                    currentIndex = targetIdx
                                    showCourseExplanation = false
                                }
                            },
                            label = { Text("${targetIdx + 1}") },
                        )
                    }
                }
                Card(modifier = Modifier.fillMaxWidth()) {
                    Column(
                        modifier = Modifier.padding(16.dp),
                        verticalArrangement = Arrangement.spacedBy(10.dp),
                    ) {
                        Text(
                            text = "${item.kind.uppercase()} · ${item.subject.replaceFirstChar { it.uppercase() }} · $classBadge · #${safeIndex + 1}",
                            style = MaterialTheme.typography.labelSmall,
                            fontWeight = FontWeight.Bold,
                            color = MaterialTheme.colorScheme.primary,
                        )
                        MathText(
                            text = item.question,
                            style = MaterialTheme.typography.bodyMedium.copy(fontWeight = FontWeight.Medium),
                        )
                        OutlinedButton(
                            onClick = {
                                if (showCourseExplanation) {
                                    showCourseExplanation = false
                                } else {
                                    adSession.onExplanationClicked(context, safeIndex + 1) {
                                        showCourseExplanation = true
                                    }
                                }
                            },
                        ) {
                            Text(if (showCourseExplanation) "Hide Explanation" else "Show Answer & Explanation")
                        }
                        if (showCourseExplanation) {
                            ModelSetExplanationBox(
                                answer = item.answer,
                                explanation = item.explanation,
                                extraSolution = if (isProOrOwner) item.extraSolution else "",
                            )
                        }
                    }
                }
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(10.dp),
                ) {
                    OutlinedButton(
                        onClick = {
                            if (safeIndex > 0) {
                                currentIndex = safeIndex - 1
                                showCourseExplanation = false
                            }
                        },
                        enabled = safeIndex > 0,
                        modifier = Modifier.weight(1f),
                    ) {
                        Text("Previous")
                    }
                    Button(
                        onClick = {
                            if (isLast) {
                                adSession.onComplete(context) {
                                    setCompleted = true
                                }
                            } else {
                                val nextIdx = safeIndex + 1
                                adSession.onQuestionReached(context, nextIdx + 1, total) {
                                    currentIndex = nextIdx
                                    showCourseExplanation = false
                                }
                            }
                        },
                        modifier = Modifier.weight(1f),
                    ) {
                        Text(if (isLast) "Finish Set" else "Next")
                    }
                }
            }
            else -> {
                val subjectLabel = MODEL_SET_SUBJECTS
                    .firstOrNull { it.first == selectedSubject }
                    ?.second
                    ?: selectedSubject.replaceFirstChar { it.uppercase() }

                Card(
                    modifier = Modifier.fillMaxWidth(),
                    colors = CardDefaults.cardColors(
                        containerColor = MaterialTheme.colorScheme.primaryContainer.copy(alpha = 0.4f),
                    ),
                ) {
                    Column(
                        modifier = Modifier.padding(14.dp),
                        verticalArrangement = Arrangement.spacedBy(8.dp),
                    ) {
                        Text(
                            text = "${kind.uppercase()} Set · ${state.items.size} Questions with Explanations",
                            style = MaterialTheme.typography.titleSmall,
                            fontWeight = FontWeight.Bold,
                        )
                        Text(
                            text = "$subjectLabel · Step-by-step solved answers ready for course mode.",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                        Row(
                            horizontalArrangement = Arrangement.spacedBy(8.dp),
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            Button(onClick = { openCourseAt(0) }) {
                                Text("Open CEE Set")
                            }
                        }
                    }
                }

                state.items.forEachIndexed { index, item ->
                    val expanded = if (showAllExplanations) {
                        item.id !in toggledExplanationIds
                    } else {
                        item.id in toggledExplanationIds
                    }
                    Card(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clickable { openCourseAt(index) },
                    ) {
                        Column(
                            modifier = Modifier.padding(14.dp),
                            verticalArrangement = Arrangement.spacedBy(8.dp),
                        ) {
                            val classBadge = when (item.classLevel) {
                                "class-11" -> "Class 11"
                                "class-12" -> "Class 12"
                                else -> "NEB +2"
                            }
                            Text(
                                text = "${item.kind.uppercase()} · ${item.subject.replaceFirstChar { it.uppercase() }} · $classBadge · #${index + 1}",
                                style = MaterialTheme.typography.labelSmall,
                                fontWeight = FontWeight.Bold,
                                color = MaterialTheme.colorScheme.primary,
                            )
                            MathText(
                                text = item.question,
                                style = MaterialTheme.typography.bodyMedium.copy(fontWeight = FontWeight.Medium),
                            )
                            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                OutlinedButton(
                                    onClick = {
                                        if (expanded) {
                                            toggledExplanationIds = if (showAllExplanations) {
                                                toggledExplanationIds + item.id
                                            } else {
                                                toggledExplanationIds - item.id
                                            }
                                        } else {
                                            adSession.onExplanationClicked(context, index + 1) {
                                                toggledExplanationIds = if (showAllExplanations) {
                                                    toggledExplanationIds - item.id
                                                } else {
                                                    toggledExplanationIds + item.id
                                                }
                                            }
                                        }
                                    },
                                ) {
                                    Text(if (expanded) "Hide Answer" else "Show Answer & Explanation")
                                }
                                TextButton(onClick = { openCourseAt(index) }) {
                                    Text("Practice from here")
                                }
                            }
                            if (expanded) {
                                ModelSetExplanationBox(
                                answer = item.answer,
                                explanation = item.explanation,
                                extraSolution = if (isProOrOwner) item.extraSolution else "",
                            )
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun ModelSetExplanationBox(
    answer: String,
    explanation: String,
    extraSolution: String = "",
) {
    Surface(
        color = MaterialTheme.colorScheme.primaryContainer.copy(alpha = 0.35f),
        shape = RoundedCornerShape(10.dp),
        modifier = Modifier.fillMaxWidth(),
    ) {
        Column(
            modifier = Modifier.padding(12.dp),
            verticalArrangement = Arrangement.spacedBy(4.dp),
        ) {
            MathText(
                text = "Answer: $answer",
                style = MaterialTheme.typography.bodySmall.copy(fontWeight = FontWeight.SemiBold),
            )
            if (explanation.isNotBlank()) {
                MathText(
                    text = explanation,
                    style = MaterialTheme.typography.bodySmall,
                )
            }
            if (extraSolution.isNotBlank()) {
                MathText(
                    text = "Extra solution (Pro & Owner): $extraSolution",
                    style = MaterialTheme.typography.bodySmall,
                )
            }
        }
    }
}
