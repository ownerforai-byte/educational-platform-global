package com.ravikisan.platform.compose.ui.screens.bookmarks

import androidx.compose.foundation.background
import com.ravikisan.platform.compose.ui.components.common.RnListCardSkeleton
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.KeyboardArrowRight
import com.ravikisan.platform.compose.ui.icons.BookOpen
import androidx.compose.material.icons.filled.Bookmark
import androidx.compose.material.icons.filled.Delete
import androidx.compose.material.icons.filled.VideoLibrary
import androidx.compose.material3.Button
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Card
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.ravikisan.platform.compose.core.contract.MobileBookmarkDto
import com.ravikisan.platform.compose.data.repository.ProgressRepository
import com.ravikisan.platform.compose.data.session.SessionStore
import com.ravikisan.platform.compose.ui.screens.progress.ProgressErrorCard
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
    val nextCursor: String? = null,
    val loadingMore: Boolean = false,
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
            nextCursor = payload.page.nextCursor,
        )
    }

    /** Append the next cursor page (the website keeps scrolling the list). */
    fun loadMore() {
        val cursor = _state.value.nextCursor ?: return
        if (_state.value.loadingMore || _state.value.loading) return
        _state.value = _state.value.copy(loadingMore = true)
        viewModelScope.launch {
            when (val result = repository.loadBookmarks(cursor = cursor)) {
                is ProgressRepository.Result.Unavailable ->
                    _state.value = _state.value.copy(loadingMore = false, error = result.message)
                is ProgressRepository.Result.Fresh -> {
                    val page = result.payload as ProgressRepository.Payload.BookmarksPage
                    _state.value = _state.value.copy(
                        loadingMore = false,
                        items = _state.value.items + page.page.items,
                        nextCursor = page.page.nextCursor,
                    )
                }
                is ProgressRepository.Result.Cached ->
                    _state.value = _state.value.copy(loadingMore = false)
            }
        }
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
    onOpen: () -> Unit,
) {
    val isVideo = item.resources?.type == "video"
    Card(onClick = onOpen, modifier = Modifier.fillMaxWidth()) {
        Row(
            Modifier.padding(16.dp).fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(12.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            // Web: 40dp rounded-lg primary/10 tile with BookOpen/Video.
            Box(
                Modifier
                    .size(40.dp)
                    .clip(RoundedCornerShape(8.dp))
                    .background(MaterialTheme.colorScheme.primary.copy(alpha = 0.1f)),
                contentAlignment = Alignment.Center,
            ) {
                Icon(
                    if (isVideo) Icons.Filled.VideoLibrary else Icons.Filled.BookOpen,
                    contentDescription = null,
                    modifier = Modifier.size(20.dp),
                    tint = MaterialTheme.colorScheme.primary,
                )
            }
            Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                Text(
                    item.resources?.title?.takeIf { it.isNotBlank() } ?: "Untitled Resource",
                    style = MaterialTheme.typography.bodySmall,
                    fontWeight = FontWeight.Medium,
                    maxLines = 1,
                    color = MaterialTheme.colorScheme.onSurface,
                )
                Text(
                    (item.resources?.type?.takeIf { it.isNotBlank() } ?: "resource") +
                        (item.folder?.takeIf { it.isNotBlank() }?.let { " · $it" } ?: ""),
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
                item.notes?.takeIf { it.isNotBlank() }?.let {
                    Text(
                        it,
                        style = MaterialTheme.typography.bodySmall,
                        maxLines = 1,
                        color = MaterialTheme.colorScheme.onSurfaceVariant.copy(alpha = 0.7f),
                    )
                }
            }
            IconButton(onClick = onDelete, enabled = !deleting) {
                Icon(
                    Icons.Filled.Delete,
                    contentDescription = if (deleting) "Removing…" else "Remove bookmark",
                    tint = if (deleting) MaterialTheme.colorScheme.error
                    else MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
            Icon(
                Icons.AutoMirrored.Filled.KeyboardArrowRight,
                contentDescription = "Open bookmarked resource",
                tint = MaterialTheme.colorScheme.onSurfaceVariant,
            )
        }
    }
}

@OptIn(androidx.compose.material3.ExperimentalMaterial3Api::class)
/**
 * Owns the shared-bookmarks sync so the screen can pull the account copy
 * without doing network work in a composable body.
 */
@HiltViewModel
class BookmarkSyncViewModel @Inject constructor(
    private val sync: com.ravikisan.platform.compose.data.local.BookmarkSync,
) : ViewModel() {
    suspend fun sync(context: android.content.Context) = sync.sync(context)

    /** Push the device list to the account after a save/remove. */
    fun push(context: android.content.Context) {
        viewModelScope.launch { sync.push(context) }
    }

    fun syncAsync(
        context: android.content.Context,
        onResult: (List<com.ravikisan.platform.compose.data.local.LocalBookmark>) -> Unit,
    ) {
        viewModelScope.launch { onResult(sync.sync(context)) }
    }
}

@OptIn(androidx.compose.material3.ExperimentalMaterial3Api::class)
@Composable
fun BookmarksScreen(
    onSignIn: () -> Unit = {},
    onGoHome: () -> Unit = {},
    onBrowseSubjects: () -> Unit = {},
    onOpenBookmark: (MobileBookmarkDto) -> Unit = {},
    onOpenLocalBookmark: (com.ravikisan.platform.compose.data.local.LocalBookmark) -> Unit = {},
    viewModel: BookmarksViewModel = hiltViewModel(),
) {
    val state by viewModel.state.collectAsState()
    // Device cache of the account-backed `bookmarks` store — the same list the
    // website reads and writes. Rendered above the legacy server list.
    val localContext = androidx.compose.ui.platform.LocalContext.current
    val bookmarkSync = androidx.hilt.navigation.compose.hiltViewModel<BookmarkSyncViewModel>()
    var localBookmarks by remember {
        mutableStateOf(
            com.ravikisan.platform.compose.data.local.BookmarkStore.all(localContext),
        )
    }
    // Pull the account copy once on open so a note saved on the website appears
    // here without waiting for the next app start.
    LaunchedEffect(Unit) {
        localBookmarks = bookmarkSync.sync(localContext)
    }
    val refreshState = androidx.compose.material3.pulltorefresh.rememberPullToRefreshState()
    androidx.compose.material3.pulltorefresh.PullToRefreshBox(
        isRefreshing = state.loading,
        onRefresh = {
            viewModel.refresh()
            bookmarkSync.syncAsync(localContext) { localBookmarks = it }
        },
        state = refreshState,
        modifier = Modifier.fillMaxSize(),
    ) {
    LazyColumn(
        modifier = Modifier.fillMaxSize().padding(horizontal = 16.dp),
        contentPadding = PaddingValues(vertical = 16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        item {
            // Web page title: primary Bookmark icon + "Bookmarks" + lede.
            Row(
                horizontalArrangement = Arrangement.spacedBy(12.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Box(
                    Modifier
                        .size(38.dp)
                        .clip(RoundedCornerShape(12.dp))
                        .background(MaterialTheme.colorScheme.primary.copy(alpha = 0.12f)),
                    contentAlignment = Alignment.Center,
                ) {
                    Icon(
                        Icons.Filled.Bookmark,
                        contentDescription = null,
                        modifier = Modifier.size(19.dp),
                        tint = MaterialTheme.colorScheme.primary,
                    )
                }
                Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                    Text(
                        "Bookmarks",
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.Bold,
                        color = MaterialTheme.colorScheme.onSurface,
                    )
                    Text(
                        "Your saved resources and study materials.",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                }
            }
        }
        if (localBookmarks.isNotEmpty()) {
            item {
                Text(
                    "Saved on this device",
                    style = MaterialTheme.typography.titleSmall,
                    fontWeight = FontWeight.SemiBold,
                    color = MaterialTheme.colorScheme.onSurface,
                )
            }
            items(localBookmarks, key = { "local-${it.id}" }) { local ->
                Card(onClick = { onOpenLocalBookmark(local) }, modifier = Modifier.fillMaxWidth()) {
                    androidx.compose.foundation.layout.Row(
                        Modifier.padding(16.dp).fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(12.dp),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Box(
                            Modifier
                                .size(40.dp)
                                .clip(RoundedCornerShape(8.dp))
                                .background(MaterialTheme.colorScheme.primary.copy(alpha = 0.1f)),
                            contentAlignment = Alignment.Center,
                        ) {
                            Icon(
                                Icons.Filled.BookOpen,
                                contentDescription = null,
                                modifier = Modifier.size(20.dp),
                                tint = MaterialTheme.colorScheme.primary,
                            )
                        }
                        Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                            Text(
                                local.title,
                                style = MaterialTheme.typography.bodySmall,
                                fontWeight = FontWeight.Medium,
                                maxLines = 1,
                                color = MaterialTheme.colorScheme.onSurface,
                            )
                            Text(
                                local.subtitle?.takeIf { it.isNotBlank() } ?: "chapter",
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                            )
                        }
                        IconButton(onClick = {
                            com.ravikisan.platform.compose.data.local.BookmarkStore.remove(localContext, local.id)
                            localBookmarks = com.ravikisan.platform.compose.data.local.BookmarkStore.all(localContext)
                        }) {
                            Icon(
                                Icons.Filled.Delete,
                                contentDescription = "Remove saved chapter",
                                tint = MaterialTheme.colorScheme.onSurfaceVariant,
                            )
                        }
                    }
                }
            }
        }
        when {
            state.needsSignIn -> item {
                ProgressSignInCard(
                    "Sign in to see your bookmarks",
                    "Your saved resources are tied to your account.",
                    onSignIn,
                )
            }
            !hasStudyLevel(state.access, StudyAccessLevel.MEMBER) -> item {
                ProgressLockedCard("Bookmarks", "Sign in to save and revisit resources.", onGoHome)
            }
            else -> {
                if (state.fromCache) item { ProgressOfflineBanner() }
                state.error?.let { item { ProgressErrorCard(if (localBookmarks.isEmpty()) "Bookmarks could not load" else "Account sync paused", it, viewModel::refresh) } }
                if (state.loading) {
                    // Web loading: three h-24 skeleton cards.
                    items(3) {
                        Box(
                            Modifier
                                .fillMaxWidth()
                                .height(96.dp)
                                .clip(RoundedCornerShape(12.dp))
                                .background(MaterialTheme.colorScheme.surfaceVariant),
                        )
                    }
                }
                if (!state.loading && state.error == null && state.items.isEmpty()) {
                    item {
                        Card(modifier = Modifier.fillMaxWidth()) {
                            Column(
                                Modifier.fillMaxWidth().padding(24.dp),
                                horizontalAlignment = Alignment.CenterHorizontally,
                                verticalArrangement = Arrangement.spacedBy(12.dp),
                            ) {
                                Icon(
                                    Icons.Filled.Bookmark,
                                    contentDescription = null,
                                    modifier = Modifier.size(48.dp),
                                    tint = MaterialTheme.colorScheme.onSurfaceVariant.copy(alpha = 0.5f),
                                )
                                Text(
                                    "No bookmarks yet",
                                    style = MaterialTheme.typography.titleMedium,
                                    fontWeight = FontWeight.SemiBold,
                                )
                                Text(
                                    "Start exploring and bookmark your favorite resources.",
                                    style = MaterialTheme.typography.bodySmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                                )
                                Button(onClick = onBrowseSubjects) { Text("Browse Subjects") }
                            }
                        }
                    }
                }
                items(state.items, key = { it.id }) { item ->
                    BookmarkCard(
                        item,
                        deleting = item.id in state.deleting,
                        onDelete = { viewModel.delete(item) },
                        onOpen = { onOpenBookmark(item) },
                    )
                }
                if (state.nextCursor != null) {
                    item(key = "load-more") {
                        if (state.loadingMore) {
                            RnListCardSkeleton(count = 2, showBottomBar = false)
                        } else {
                            Button(
                                onClick = viewModel::loadMore,
                                modifier = Modifier.fillMaxWidth().padding(8.dp),
                            ) { Text("Load more bookmarks") }
                        }
                    }
                }
            }
        }
    }
    }
}
