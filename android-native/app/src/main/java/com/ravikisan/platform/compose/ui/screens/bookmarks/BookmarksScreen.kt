package com.ravikisan.platform.compose.ui.screens.bookmarks

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.Card
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.ravikisan.platform.compose.core.contract.MobileBookmarkDto
import com.ravikisan.platform.compose.data.repository.ProgressRepository
import com.ravikisan.platform.compose.data.session.SessionStore
import com.ravikisan.platform.compose.ui.screens.progress.ProgressErrorCard
import com.ravikisan.platform.compose.ui.screens.progress.ProgressHeader
import com.ravikisan.platform.compose.ui.screens.progress.ProgressLockedCard
import com.ravikisan.platform.compose.ui.screens.progress.ProgressOfflineBanner
import com.ravikisan.platform.compose.ui.screens.progress.ProgressSignInCard
import com.ravikisan.platform.compose.ui.screens.study.StudyAccessLevel
import com.ravikisan.platform.compose.ui.screens.study.hasStudyLevel
import com.ravikisan.platform.compose.ui.screens.study.studyAccessLevelFor
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

data class BookmarksUiState(
    val access: StudyAccessLevel = StudyAccessLevel.GUEST,
    val loading: Boolean = true,
    val fromCache: Boolean = false,
    val needsSignIn: Boolean = false,
    val error: String? = null,
    val items: List<MobileBookmarkDto> = emptyList(),
    val deleting: Set<String> = emptySet(),
)

@HiltViewModel
class BookmarksViewModel @Inject constructor(
    private val repository: ProgressRepository,
    private val session: SessionStore,
) : ViewModel() {
    private val _state = MutableStateFlow(BookmarksUiState())
    val state: StateFlow<BookmarksUiState> = _state.asStateFlow()

    init {
        val access = studyAccessLevelFor(session.getUser())
        _state.value = _state.value.copy(access = access, loading = hasStudyLevel(access, StudyAccessLevel.MEMBER))
        if (hasStudyLevel(access, StudyAccessLevel.MEMBER)) refresh()
    }

    fun refresh() {
        viewModelScope.launch {
            _state.value = _state.value.copy(loading = true, error = null, needsSignIn = false)
            when (val result = repository.loadBookmarks()) {
                is ProgressRepository.Result.Unavailable -> {
                    val signIn = result.message == ProgressRepository.SIGN_IN_BOOKMARKS
                    _state.value = _state.value.copy(
                        loading = false,
                        needsSignIn = signIn,
                        error = if (signIn) null else result.message,
                    )
                }
                is ProgressRepository.Result.Fresh ->
                    apply(result.payload as ProgressRepository.Payload.BookmarksPage, false)
                is ProgressRepository.Result.Cached ->
                    apply(result.payload as ProgressRepository.Payload.BookmarksPage, true)
            }
        }
    }

    private fun apply(payload: ProgressRepository.Payload.BookmarksPage, fromCache: Boolean) {
        _state.value = _state.value.copy(
            loading = false,
            fromCache = fromCache,
            items = payload.page.items,
        )
    }

    fun delete(item: MobileBookmarkDto) {
        if (item.id in _state.value.deleting) return
        viewModelScope.launch {
            _state.value = _state.value.copy(deleting = _state.value.deleting + item.id)
            when (val result = repository.deleteBookmark(item.id)) {
                is ProgressRepository.WriteResult.Failed ->
                    _state.value = _state.value.copy(error = result.message)
                is ProgressRepository.WriteResult.Done -> {
                    _state.value = _state.value.copy(
                        items = _state.value.items.filterNot { it.id == item.id },
                        error = null,
                    )
                }
            }
            _state.value = _state.value.copy(deleting = _state.value.deleting - item.id)
        }
    }
}

@Composable
private fun BookmarkCard(
    item: MobileBookmarkDto,
    deleting: Boolean,
    onDelete: () -> Unit,
) {
    Card(modifier = Modifier.fillMaxWidth()) {
        Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
            Text(
                item.resources?.title?.takeIf { it.isNotBlank() } ?: item.resource_id,
                style = MaterialTheme.typography.titleSmall,
                fontWeight = FontWeight.SemiBold,
            )
            item.resources?.type?.takeIf { it.isNotBlank() }?.let {
                Text(it, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
            }
            item.folder?.takeIf { it.isNotBlank() }?.let {
                Text("Folder: $it", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
            }
            item.notes?.takeIf { it.isNotBlank() }?.let {
                Text(it, style = MaterialTheme.typography.bodySmall)
            }
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.End) {
                TextButton(onClick = onDelete, enabled = !deleting) {
                    Text(if (deleting) "Removing…" else "Remove")
                }
            }
        }
    }
}

@Composable
fun BookmarksScreen(
    onSignIn: () -> Unit = {},
    onGoHome: () -> Unit = {},
    onBrowseSubjects: () -> Unit = {},
    viewModel: BookmarksViewModel = hiltViewModel(),
) {
    val state by viewModel.state.collectAsState()
    LazyColumn(
        modifier = Modifier.fillMaxSize().padding(horizontal = 16.dp),
        contentPadding = PaddingValues(vertical = 16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        item { ProgressHeader("Saved bookmarks", "Resources you saved for quick reference.") }
        when {
            state.needsSignIn -> item {
                ProgressSignInCard(
                    "Sign in to see your bookmarks",
                    "Your saved resources are tied to your account.",
                    onSignIn,
                )
            }
            !hasStudyLevel(state.access, StudyAccessLevel.MEMBER) -> item {
                ProgressLockedCard("Bookmarks", "Member", "Sign in to save and revisit resources.", onGoHome)
            }
            else -> {
                if (state.fromCache) item { ProgressOfflineBanner() }
                state.error?.let { item { ProgressErrorCard("Bookmarks could not load", it, viewModel::refresh) } }
                if (state.loading) item { CircularProgressIndicator(Modifier.padding(16.dp)) }
                if (!state.loading && state.error == null && state.items.isEmpty()) {
                    item {
                        Card(modifier = Modifier.fillMaxWidth()) {
                            Column(
                                Modifier.fillMaxWidth().padding(24.dp),
                                horizontalAlignment = Alignment.CenterHorizontally,
                                verticalArrangement = Arrangement.spacedBy(12.dp),
                            ) {
                                Text("No bookmarks yet", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold)
                                Text("Save a resource while studying and it will appear here.", style = MaterialTheme.typography.bodySmall)
                                TextButton(onClick = onBrowseSubjects) { Text("Browse subjects") }
                            }
                        }
                    }
                }
                items(state.items, key = { it.id }) { item ->
                    BookmarkCard(item, item.id in state.deleting) { viewModel.delete(item) }
                }
            }
        }
    }
}
