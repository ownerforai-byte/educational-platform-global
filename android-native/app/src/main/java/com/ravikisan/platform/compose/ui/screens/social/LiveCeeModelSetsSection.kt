package com.ravikisan.platform.compose.ui.screens.social

import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Card
import androidx.compose.material3.FilterChip
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.ViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewModelScope
import com.ravikisan.platform.compose.core.contract.CommunityModelSetDto
import com.ravikisan.platform.compose.data.api.RnApi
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

    fun load(kind: String, subject: String? = null, limit: Int = 50) {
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
    limit: Int = 40,
    modifier: Modifier = Modifier,
    viewModel: CommunityModelSetsViewModel = hiltViewModel(),
) {
    val state by viewModel.state.collectAsStateWithLifecycle()
    var selectedSubject by remember(fixedSubject) { mutableStateOf(fixedSubject ?: "all") }
    var expandedIds by remember { mutableStateOf(setOf<String>()) }

    LaunchedEffect(kind, selectedSubject, limit) {
        viewModel.load(kind = kind, subject = selectedSubject, limit = limit)
    }

    Column(
        modifier = modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 12.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp),
    ) {
        Text(
            text = title,
            style = MaterialTheme.typography.titleMedium,
            fontWeight = FontWeight.Bold,
        )
        if (fixedSubject == null) {
            Row(
                modifier = Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()),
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
            else -> {
                state.items.forEachIndexed { index, item ->
                    val expanded = item.id in expandedIds
                    Card(modifier = Modifier.fillMaxWidth()) {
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
                            OutlinedButton(
                                onClick = {
                                    expandedIds = if (expanded) expandedIds - item.id else expandedIds + item.id
                                },
                            ) {
                                Text(if (expanded) "Hide Answer" else "Show Answer & Explanation")
                            }
                            if (expanded) {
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
                                            text = "Answer: ${item.answer}",
                                            style = MaterialTheme.typography.bodySmall.copy(fontWeight = FontWeight.SemiBold),
                                        )
                                        if (item.explanation.isNotBlank()) {
                                            MathText(
                                                text = item.explanation,
                                                style = MaterialTheme.typography.bodySmall,
                                            )
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}
