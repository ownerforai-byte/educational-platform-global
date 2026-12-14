package com.ravikisan.platform.compose.ui.screens.diagramstudio

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.ravikisan.platform.compose.data.api.ImageHistoryItem
import com.ravikisan.platform.compose.data.repository.DiagramStreamEvent
import com.ravikisan.platform.compose.data.repository.DiagramStudioRepository
import dagger.hilt.android.lifecycle.HiltViewModel
import javax.inject.Inject
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch

/** One fetched related image from the fetch agent. */
data class RelatedImage(val url: String, val title: String?, val page: String?)

/** The drawn vector figure for the current prompt. */
data class DrawnFigure(val svg: String, val caption: String, val kind: String?)

data class DiagramStudioState(
    val prompt: String = "",
    val drawing: Boolean = false,
    val figure: DrawnFigure? = null,
    val figureError: String? = null,
    val related: List<RelatedImage> = emptyList(),
    val relatedTarget: Int = 0,
    val history: List<ImageHistoryItem> = emptyList(),
    val historyFilter: String = "all",
    val error: String? = null,
) {
    val filteredHistory: List<ImageHistoryItem>
        get() = if (historyFilter == "all") history else history.filter { it.kind == historyFilter }
}

@HiltViewModel
class DiagramStudioViewModel @Inject constructor(
    private val repository: DiagramStudioRepository,
) : ViewModel() {

    private val _state = MutableStateFlow(DiagramStudioState())
    val state: StateFlow<DiagramStudioState> = _state.asStateFlow()

    init {
        loadHistory()
    }

    fun onPromptChange(value: String) {
        _state.update { it.copy(prompt = value) }
    }

    fun setFilter(filter: String) {
        _state.update { it.copy(historyFilter = filter) }
    }

    /** Draw agent + fetch agent for the current prompt, streamed. */
    fun draw() {
        val prompt = _state.value.prompt.trim()
        if (prompt.isEmpty() || _state.value.drawing) return
        _state.update {
            it.copy(drawing = true, figure = null, figureError = null, related = emptyList(), error = null)
        }
        viewModelScope.launch {
            val result = repository.drawAgents(prompt, count = 7) { event ->
                when (event) {
                    is DiagramStreamEvent.Diagram -> _state.update {
                        it.copy(figure = DrawnFigure(event.svg, event.caption, event.kind))
                    }
                    is DiagramStreamEvent.DiagramFailed -> _state.update { it.copy(figureError = event.reason) }
                    is DiagramStreamEvent.Image -> _state.update {
                        it.copy(related = it.related + RelatedImage(event.url, event.title, event.page))
                    }
                    is DiagramStreamEvent.Done -> _state.update { it.copy(relatedTarget = event.target) }
                    is DiagramStreamEvent.Failed -> _state.update { it.copy(error = event.message) }
                }
            }
            result.exceptionOrNull()?.let { err ->
                _state.update { it.copy(error = err.message ?: "Drawing failed") }
            }
            _state.update { it.copy(drawing = false) }
            loadHistory()
        }
    }

    fun loadHistory() {
        viewModelScope.launch {
            repository.history().onSuccess { items -> _state.update { it.copy(history = items) } }
        }
    }
}
