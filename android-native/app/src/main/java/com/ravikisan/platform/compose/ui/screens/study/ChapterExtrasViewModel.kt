package com.ravikisan.platform.compose.ui.screens.study

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.ravikisan.platform.compose.core.contract.MobileTopicResourceDto
import com.ravikisan.platform.compose.data.api.RnApi
import com.ravikisan.platform.compose.data.local.JournalEntry
import com.ravikisan.platform.compose.data.local.JournalStore
import dagger.hilt.android.lifecycle.HiltViewModel
import javax.inject.Inject
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch

/**
 * Per-chapter extras for the chapter screen: the documents filed under this
 * chapter (`/api/mobile/notes/resources`) and this chapter's own journal
 * entries (JournalStore, keyed by the chapter so every chapter has its own).
 */
data class ChapterExtrasState(
    val resourcesLoading: Boolean = false,
    val resources: List<MobileTopicResourceDto> = emptyList(),
    val resourcesError: String? = null,
    val journal: List<JournalEntry> = emptyList(),
)

@HiltViewModel
class ChapterExtrasViewModel @Inject constructor(
    application: Application,
    private val api: RnApi,
) : AndroidViewModel(application) {

    private val _state = MutableStateFlow(ChapterExtrasState())
    val state: StateFlow<ChapterExtrasState> = _state.asStateFlow()

    /** Stable key for this chapter's journal, e.g. "chapter:class-11/chemistry/chemical-bonding". */
    private var journalKey = ""
    private var resourcesKey = ""

    fun open(classSlug: String, subjectSlug: String, unitId: String) {
        val key = "$classSlug/$subjectSlug/$unitId"
        // Always re-read: reopening the chapter shows the CURRENT saved
        // state, not what an earlier visit left in this ViewModel instance.
        journalKey = key
        loadJournal()
        resourcesKey = key
        loadResources(classSlug.removeSuffix("-notes"), subjectSlug, unitId)
    }

    fun loadJournal() {
        _state.update {
            it.copy(journal = JournalStore.forTopic(getApplication(), "chapter:$journalKey"))
        }
    }

    /** Adds a note to THIS chapter's journal; returns false when the text is blank. */
    fun addJournal(body: String, chapterTitle: String): Boolean {
        val entry = JournalStore.add(
            getApplication(),
            body = body,
            topicKey = "chapter:$journalKey",
            topicLabel = chapterTitle,
        ) ?: return false
        _state.update { it.copy(journal = listOf(entry) + it.journal) }
        return true
    }

    fun loadResources(classDir: String, subjectSlug: String, unitId: String) {
        _state.update { it.copy(resourcesLoading = true, resourcesError = null) }
        viewModelScope.launch {
            val result = runCatching {
                api.mobileTopicResources(classSlug = classDir, subjectSlug = subjectSlug, unitId = unitId)
            }
            val response = result.getOrNull()
            if (response != null && response.isSuccessful) {
                _state.update { it.copy(resourcesLoading = false, resources = response.body()?.data?.items.orEmpty()) }
            } else {
                _state.update {
                    it.copy(
                        resourcesLoading = false,
                        resourcesError = when {
                            response != null -> "Could not load chapter documents (${response.code()})."
                            else -> result.exceptionOrNull()?.message ?: "Network error"
                        },
                    )
                }
            }
        }
    }
}
