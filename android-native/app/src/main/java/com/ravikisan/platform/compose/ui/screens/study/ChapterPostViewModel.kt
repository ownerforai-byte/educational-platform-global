package com.ravikisan.platform.compose.ui.screens.study

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.ravikisan.platform.compose.core.contract.ChapterPostPaper
import com.ravikisan.platform.compose.data.api.AiApi
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import org.json.JSONObject
import javax.inject.Inject

/**
 * Owner-only chapter Post tab loader — `GET /api/ai/chapter-post?scope=`
 * (the daily saved 75-mark model paper + solved key for one chapter,
 * `backend/src/api/ai/chapter-post.controller.ts`). The endpoint itself is
 * owner-gated server-side (`requireOwnerEmail`); the tab's OWNER rung in
 * [TopicTabs] keeps non-owners on the locked card, so this loader only runs
 * for accounts that can pass that gate.
 */
data class ChapterPostUiState(
    val loading: Boolean = false,
    val paper: ChapterPostPaper? = null,
    val error: String? = null,
) {
    /** Loaded successfully with no paper yet — the web's "queued" state. */
    val queued: Boolean get() = !loading && error == null && paper == null
}

@HiltViewModel
class ChapterPostViewModel @Inject constructor(
    private val aiApi: AiApi,
) : ViewModel() {

    private val _state = MutableStateFlow(ChapterPostUiState())
    val state: StateFlow<ChapterPostUiState> = _state.asStateFlow()

    private var loadedScope: String? = null
    private var inFlight = false

    fun load(scope: String, force: Boolean = false) {
        // Reload on every open: the paper is a daily-generated document, so a
        // re-open must show the CURRENT saved paper, not one cached by an
        // earlier visit. The in-flight guard only stops duplicate concurrent
        // loads for the same scope (retry storms, tab flicker).
        if (scope == loadedScope && inFlight) return
        loadedScope = scope
        inFlight = true
        _state.value = ChapterPostUiState(loading = true)
        viewModelScope.launch {
            runCatching {
                val response = aiApi.chapterPost(scope)
                if (!response.isSuccessful) {
                    val message = runCatching {
                        JSONObject(response.errorBody()?.string().orEmpty())
                            .optString("error")
                    }.getOrDefault("")
                    error(message.ifBlank { "Could not load the saved paper." })
                }
                response.body()?.paper
            }.onSuccess { paper ->
                _state.value = ChapterPostUiState(loading = false, paper = paper)
            }.onFailure { throwable ->
                _state.value = ChapterPostUiState(
                    loading = false,
                    error = throwable.message?.takeIf { it.isNotBlank() }
                        ?: "Could not load the saved paper.",
                )
            }
            inFlight = false
        }
    }
}
