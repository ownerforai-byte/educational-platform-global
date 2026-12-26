package com.ravikisan.platform.compose.ui.screens.bookmarks

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.ExperimentalFoundationApi
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.combinedClickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.automirrored.filled.KeyboardArrowRight
import androidx.compose.material.icons.automirrored.filled.MenuBook
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.Bookmark
import androidx.compose.material.icons.filled.Check
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.ContentCopy
import androidx.compose.material.icons.filled.CreateNewFolder
import androidx.compose.material.icons.filled.Delete
import androidx.compose.material.icons.filled.DeleteOutline
import androidx.compose.material.icons.filled.Description
import androidx.compose.material.icons.filled.DriveFileMove
import androidx.compose.material.icons.filled.Edit
import androidx.compose.material.icons.filled.Forum
import androidx.compose.material.icons.filled.OpenInNew
import androidx.compose.material.icons.filled.Quiz
import androidx.compose.material.icons.filled.Search
import androidx.compose.material.icons.filled.Translate
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.pulltorefresh.PullToRefreshBox
import androidx.compose.material3.pulltorefresh.rememberPullToRefreshState
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.ravikisan.platform.compose.core.contract.MobileBookmarkDto
import com.ravikisan.platform.compose.data.local.BookmarkFolder
import com.ravikisan.platform.compose.data.local.BookmarkStore
import com.ravikisan.platform.compose.data.local.BookmarkSync
import com.ravikisan.platform.compose.data.local.LocalBookmark
import com.ravikisan.platform.compose.data.repository.ProgressRepository
import com.ravikisan.platform.compose.data.session.SessionStore
import com.ravikisan.platform.compose.ui.screens.study.StudyAccessLevel
import com.ravikisan.platform.compose.ui.screens.study.hasStudyLevel
import com.ravikisan.platform.compose.ui.screens.study.studyAccessLevelFor
import dagger.hilt.android.lifecycle.HiltViewModel
import javax.inject.Inject
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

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
        _state.value = _state.value.copy(
            access = access,
            loading = hasStudyLevel(access, StudyAccessLevel.MEMBER),
        )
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

@HiltViewModel
class BookmarkSyncViewModel @Inject constructor(
    private val sync: BookmarkSync,
) : ViewModel() {
    suspend fun sync(context: android.content.Context) = sync.sync(context)

    fun push(context: android.content.Context) {
        viewModelScope.launch { sync.push(context) }
    }

    fun syncAsync(
        context: android.content.Context,
        onResult: (List<LocalBookmark>) -> Unit,
    ) {
        viewModelScope.launch { onResult(sync.sync(context)) }
    }
}

private data class BookmarkTabDef(
    val key: String,
    val label: String,
    val icon: ImageVector,
    val emptyTitle: String,
    val emptySubtitle: String,
)

private val BOOKMARK_TABS = listOf(
    BookmarkTabDef(
        key = "meaning",
        label = "Meanings",
        icon = Icons.AutoMirrored.Filled.MenuBook,
        emptyTitle = "No meaning bookmarks yet",
        emptySubtitle = "Tap the bookmark icon on any dictionary word to save it here.",
    ),
    BookmarkTabDef(
        key = "translation",
        label = "Translations",
        icon = Icons.Filled.Translate,
        emptyTitle = "No translation bookmarks yet",
        emptySubtitle = "Tap the bookmark icon on any translation result to save it here.",
    ),
    BookmarkTabDef(
        key = "material",
        label = "Materials",
        icon = Icons.Filled.Description,
        emptyTitle = "No material bookmarks yet",
        emptySubtitle = "Tap the bookmark icon on any chapter, note, or material to save it here.",
    ),
    BookmarkTabDef(
        key = "paper",
        label = "Papers",
        icon = Icons.Filled.Quiz,
        emptyTitle = "No paper bookmarks yet",
        emptySubtitle = "Tap the bookmark icon on any past paper or quiz to save it here.",
    ),
    BookmarkTabDef(
        key = "post",
        label = "Posts",
        icon = Icons.Filled.Forum,
        emptyTitle = "No post bookmarks yet",
        emptySubtitle = "Tap Save on any community post to view it here.",
    ),
)

private val FOLDER_EMOJIS = listOf("📚", "⚡", "🧪", "📐", "📝", "🔥", "🎯", "🌙")

private fun tabKeyForBookmark(kind: String): String = when (kind.lowercase()) {
    "meaning", "dictionary", "word" -> "meaning"
    "translation", "translate" -> "translation"
    "paper", "pyq", "exam", "quiz" -> "paper"
    "post", "community" -> "post"
    else -> "material"
}

@OptIn(ExperimentalMaterial3Api::class, ExperimentalFoundationApi::class)
@Composable
fun BookmarksScreen(
    onBack: () -> Unit = {},
    onSignIn: () -> Unit = {},
    onGoHome: () -> Unit = {},
    onBrowseSubjects: () -> Unit = {},
    onOpenBookmark: (MobileBookmarkDto) -> Unit = {},
    onOpenLocalBookmark: (LocalBookmark) -> Unit = {},
    viewModel: BookmarksViewModel = hiltViewModel(),
) {
    val state by viewModel.state.collectAsState()
    val context = LocalContext.current
    val bookmarkSync = hiltViewModel<BookmarkSyncViewModel>()

    var localBookmarks by remember { mutableStateOf(BookmarkStore.all(context)) }
    var folders by remember { mutableStateOf(BookmarkStore.folders(context)) }

    var activeTabIdx by rememberSaveable { mutableIntStateOf(0) }
    var searchQuery by rememberSaveable { mutableStateOf("") }
    var selectedFolderId by rememberSaveable { mutableStateOf<String?>(null) }

    var showFolderEditor by remember { mutableStateOf(false) }
    var renamingFolder by remember { mutableStateOf<BookmarkFolder?>(null) }
    var folderNameInput by remember { mutableStateOf("") }
    var folderEmojiInput by remember { mutableStateOf(FOLDER_EMOJIS.first()) }

    var longPressedFolder by remember { mutableStateOf<BookmarkFolder?>(null) }
    var movingBookmark by remember { mutableStateOf<LocalBookmark?>(null) }
    var viewingLocalBookmark by remember { mutableStateOf<LocalBookmark?>(null) }
    var viewingServerBookmark by remember { mutableStateOf<MobileBookmarkDto?>(null) }
    var toastMessage by remember { mutableStateOf<String?>(null) }
    val clipboard = androidx.compose.ui.platform.LocalClipboardManager.current

    LaunchedEffect(toastMessage) {
        if (toastMessage != null) {
            delay(2400)
            toastMessage = null
        }
    }

    LaunchedEffect(Unit) {
        localBookmarks = bookmarkSync.sync(context)
        folders = BookmarkStore.folders(context)
    }

    val tealPrimary = Color(0xFF0B6B8A)
    val currentTab = BOOKMARK_TABS[activeTabIdx.coerceIn(0, BOOKMARK_TABS.lastIndex)]

    val filteredLocals = remember(localBookmarks, currentTab.key, searchQuery, selectedFolderId) {
        val q = searchQuery.trim().lowercase()
        localBookmarks.filter { item ->
            tabKeyForBookmark(item.kind) == currentTab.key &&
                (selectedFolderId == null || item.folderId == selectedFolderId) &&
                (q.isEmpty() || item.title.lowercase().contains(q) || (item.subtitle?.lowercase()?.contains(q) == true))
        }
    }

    val filteredServer = remember(state.items, currentTab.key, searchQuery, selectedFolderId) {
        if (selectedFolderId != null || currentTab.key != "material") emptyList()
        else {
            val q = searchQuery.trim().lowercase()
            state.items.filter { item ->
                val title = item.resources?.title.orEmpty().lowercase()
                val type = item.resources?.type.orEmpty().lowercase()
                q.isEmpty() || title.contains(q) || type.contains(q)
            }
        }
    }

    val refreshState = rememberPullToRefreshState()

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFFF4F7FA)),
    ) {
        Column(modifier = Modifier.fillMaxSize()) {
            // Teal Header + 5-tab bar in one frame
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(tealPrimary)
                    .statusBarsPadding(),
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 4.dp, vertical = 6.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    IconButton(onClick = onBack) {
                        Icon(
                            imageVector = Icons.AutoMirrored.Filled.ArrowBack,
                            contentDescription = "Back",
                            tint = Color.White,
                        )
                    }
                    Text(
                        text = "Bookmarks",
                        modifier = Modifier.weight(1f),
                        textAlign = TextAlign.Center,
                        fontSize = 18.sp,
                        fontWeight = FontWeight.Bold,
                        color = Color.White,
                    )
                    IconButton(
                        onClick = {
                            renamingFolder = null
                            folderNameInput = ""
                            folderEmojiInput = FOLDER_EMOJIS.first()
                            showFolderEditor = true
                        },
                    ) {
                        Icon(
                            imageVector = Icons.Filled.CreateNewFolder,
                            contentDescription = "New Folder",
                            tint = Color.White,
                        )
                    }
                }

                // 5 tabs in one frame: Meanings | Translations | Materials | Papers | Posts
                Row(modifier = Modifier.fillMaxWidth()) {
                    BOOKMARK_TABS.forEachIndexed { idx, tab ->
                        val selected = idx == activeTabIdx
                        Column(
                            modifier = Modifier
                                .weight(1f)
                                .clickable { activeTabIdx = idx }
                                .padding(top = 6.dp),
                            horizontalAlignment = Alignment.CenterHorizontally,
                        ) {
                            Icon(
                                imageVector = tab.icon,
                                contentDescription = tab.label,
                                tint = if (selected) Color.White else Color.White.copy(alpha = 0.7f),
                                modifier = Modifier.size(19.dp),
                            )
                            Spacer(Modifier.height(3.dp))
                            Text(
                                text = tab.label,
                                fontSize = 11.sp,
                                fontWeight = if (selected) FontWeight.Bold else FontWeight.Medium,
                                color = if (selected) Color.White else Color.White.copy(alpha = 0.75f),
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis,
                            )
                            Spacer(Modifier.height(6.dp))
                            Box(
                                modifier = Modifier
                                    .fillMaxWidth(0.68f)
                                    .height(2.5.dp)
                                    .background(
                                        if (selected) Color.White else Color.Transparent,
                                        CircleShape,
                                    ),
                            )
                        }
                    }
                }
            }

            PullToRefreshBox(
                isRefreshing = state.loading,
                onRefresh = {
                    viewModel.refresh()
                    bookmarkSync.syncAsync(context) {
                        localBookmarks = it
                        folders = BookmarkStore.folders(context)
                    }
                },
                state = refreshState,
                modifier = Modifier.fillMaxSize(),
            ) {
                LazyColumn(
                    modifier = Modifier.fillMaxSize(),
                    contentPadding = PaddingValues(16.dp),
                    verticalArrangement = Arrangement.spacedBy(12.dp),
                ) {
                    // Search field
                    item(key = "search") {
                        OutlinedTextField(
                            value = searchQuery,
                            onValueChange = { searchQuery = it },
                            placeholder = {
                                Text(
                                    "Search meanings, translations, materials...",
                                    fontSize = 13.5.sp,
                                    color = Color(0xFF64748B),
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis,
                                )
                            },
                            leadingIcon = {
                                Icon(
                                    imageVector = Icons.Filled.Search,
                                    contentDescription = null,
                                    tint = Color(0xFF64748B),
                                    modifier = Modifier.size(20.dp),
                                )
                            },
                            trailingIcon = {
                                if (searchQuery.isNotEmpty()) {
                                    IconButton(onClick = { searchQuery = "" }) {
                                        Icon(
                                            imageVector = Icons.Filled.Close,
                                            contentDescription = "Clear",
                                            tint = Color(0xFF64748B),
                                        )
                                    }
                                }
                            },
                            singleLine = true,
                            shape = RoundedCornerShape(16.dp),
                            colors = OutlinedTextFieldDefaults.colors(
                                focusedContainerColor = Color.White,
                                unfocusedContainerColor = Color.White,
                                focusedBorderColor = Color(0xFFCBD5E1),
                                unfocusedBorderColor = Color(0xFFE2E8F0),
                            ),
                            modifier = Modifier.fillMaxWidth(),
                        )
                    }

                    // Folder chips row: All Saved · Custom folders (hold to rename/delete) · + New Folder
                    item(key = "folders") {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .horizontalScroll(rememberScrollState()),
                            horizontalArrangement = Arrangement.spacedBy(8.dp),
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            val allSelected = selectedFolderId == null
                            Surface(
                                onClick = { selectedFolderId = null },
                                shape = RoundedCornerShape(10.dp),
                                color = if (allSelected) Color(0xFFD6E6EE) else Color.White,
                                border = BorderStroke(
                                    1.dp,
                                    if (allSelected) Color(0xFF93C5FD) else Color(0xFFE2E8F0),
                                ),
                            ) {
                                Row(
                                    modifier = Modifier.padding(horizontal = 12.dp, vertical = 7.dp),
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(5.dp),
                                ) {
                                    if (allSelected) {
                                        Icon(
                                            imageVector = Icons.Filled.Check,
                                            contentDescription = null,
                                            tint = Color(0xFF0F172A),
                                            modifier = Modifier.size(14.dp),
                                        )
                                    }
                                    Text(
                                        text = "All Saved",
                                        fontSize = 12.5.sp,
                                        fontWeight = if (allSelected) FontWeight.SemiBold else FontWeight.Medium,
                                        color = Color(0xFF0F172A),
                                    )
                                }
                            }

                            folders.forEach { folder ->
                                val selected = selectedFolderId == folder.id
                                val count = localBookmarks.count { it.folderId == folder.id }
                                Surface(
                                    shape = RoundedCornerShape(10.dp),
                                    color = if (selected) Color(0xFFD6E6EE) else Color.White,
                                    border = BorderStroke(
                                        1.dp,
                                        if (selected) Color(0xFF93C5FD) else Color(0xFFE2E8F0),
                                    ),
                                    modifier = Modifier
                                        .clip(RoundedCornerShape(10.dp))
                                        .combinedClickable(
                                            onClick = {
                                                selectedFolderId = if (selected) null else folder.id
                                            },
                                            onLongClick = { longPressedFolder = folder },
                                        ),
                                ) {
                                    Row(
                                        modifier = Modifier.padding(horizontal = 12.dp, vertical = 7.dp),
                                        verticalAlignment = Alignment.CenterVertically,
                                        horizontalArrangement = Arrangement.spacedBy(5.dp),
                                    ) {
                                        if (selected) {
                                            Icon(
                                                imageVector = Icons.Filled.Check,
                                                contentDescription = null,
                                                tint = Color(0xFF0F172A),
                                                modifier = Modifier.size(14.dp),
                                            )
                                        }
                                        Text(
                                            text = "${folder.icon} ${folder.name} ($count)",
                                            fontSize = 12.5.sp,
                                            fontWeight = if (selected) FontWeight.SemiBold else FontWeight.Medium,
                                            color = Color(0xFF0F172A),
                                        )
                                    }
                                }
                            }

                            Surface(
                                onClick = {
                                    renamingFolder = null
                                    folderNameInput = ""
                                    folderEmojiInput = FOLDER_EMOJIS.first()
                                    showFolderEditor = true
                                },
                                shape = RoundedCornerShape(10.dp),
                                color = Color.White,
                                border = BorderStroke(1.dp, Color(0xFFE2E8F0)),
                            ) {
                                Row(
                                    modifier = Modifier.padding(horizontal = 12.dp, vertical = 7.dp),
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(4.dp),
                                ) {
                                    Icon(
                                        imageVector = Icons.Filled.Add,
                                        contentDescription = null,
                                        tint = Color(0xFF0F172A),
                                        modifier = Modifier.size(15.dp),
                                    )
                                    Text(
                                        text = "New Folder",
                                        fontSize = 12.5.sp,
                                        fontWeight = FontWeight.Medium,
                                        color = Color(0xFF0F172A),
                                    )
                                }
                            }
                        }
                    }

                    // Bookmark items list
                    if (filteredLocals.isEmpty() && filteredServer.isEmpty()) {
                        item(key = "empty") {
                            val filtering = searchQuery.isNotBlank() || selectedFolderId != null
                            Column(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(vertical = 56.dp, horizontal = 24.dp),
                                horizontalAlignment = Alignment.CenterHorizontally,
                                verticalArrangement = Arrangement.spacedBy(10.dp),
                            ) {
                                Box(
                                    modifier = Modifier
                                        .size(72.dp)
                                        .clip(CircleShape)
                                        .background(Color(0xFFE8EEF3)),
                                    contentAlignment = Alignment.Center,
                                ) {
                                    Icon(
                                        imageVector = currentTab.icon,
                                        contentDescription = null,
                                        tint = Color(0xFF94A3B8),
                                        modifier = Modifier.size(34.dp),
                                    )
                                }
                                Text(
                                    text = if (filtering) "No matching ${currentTab.label.lowercase()}" else currentTab.emptyTitle,
                                    fontSize = 16.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = Color(0xFF0F172A),
                                    textAlign = TextAlign.Center,
                                )
                                Text(
                                    text = if (filtering) "Try clearing your search or switching folders." else currentTab.emptySubtitle,
                                    fontSize = 13.sp,
                                    color = Color(0xFF64748B),
                                    textAlign = TextAlign.Center,
                                )
                            }
                        }
                    } else {
                        items(filteredLocals, key = { "local-${it.id}" }) { local ->
                            Surface(
                                shape = RoundedCornerShape(14.dp),
                                color = Color.White,
                                border = BorderStroke(1.dp, Color(0xFFE2E8F0)),
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clip(RoundedCornerShape(14.dp))
                                    .combinedClickable(
                                        onClick = {
                                            val tabKey = tabKeyForBookmark(local.kind)
                                            if (tabKey == "meaning" || tabKey == "translation") {
                                                viewingLocalBookmark = local
                                            } else {
                                                onOpenLocalBookmark(local)
                                            }
                                        },
                                        onLongClick = {
                                            if (folders.isNotEmpty()) movingBookmark = local
                                        },
                                    ),
                            ) {
                                Row(
                                    modifier = Modifier.padding(14.dp).fillMaxWidth(),
                                    horizontalArrangement = Arrangement.spacedBy(12.dp),
                                    verticalAlignment = Alignment.CenterVertically,
                                ) {
                                    Box(
                                        modifier = Modifier
                                            .size(40.dp)
                                            .clip(RoundedCornerShape(10.dp))
                                            .background(Color(0xFFEBF5F8)),
                                        contentAlignment = Alignment.Center,
                                    ) {
                                        Icon(
                                            imageVector = currentTab.icon,
                                            contentDescription = null,
                                            tint = tealPrimary,
                                            modifier = Modifier.size(20.dp),
                                        )
                                    }
                                    Column(
                                        modifier = Modifier.weight(1f),
                                        verticalArrangement = Arrangement.spacedBy(2.dp),
                                    ) {
                                        Text(
                                            text = local.title,
                                            fontSize = 14.sp,
                                            fontWeight = FontWeight.SemiBold,
                                            color = Color(0xFF0F172A),
                                            maxLines = 1,
                                            overflow = TextOverflow.Ellipsis,
                                        )
                                        Text(
                                            text = local.subtitle?.takeIf { it.isNotBlank() } ?: local.kind,
                                            fontSize = 12.sp,
                                            color = Color(0xFF64748B),
                                            maxLines = 2,
                                            overflow = TextOverflow.Ellipsis,
                                        )
                                    }
                                    IconButton(
                                        onClick = {
                                            BookmarkStore.remove(context, local.id)
                                            localBookmarks = BookmarkStore.all(context)
                                            bookmarkSync.push(context)
                                        },
                                    ) {
                                        Icon(
                                            imageVector = Icons.Filled.DeleteOutline,
                                            contentDescription = "Remove bookmark",
                                            tint = Color(0xFF64748B),
                                        )
                                    }
                                }
                            }
                        }

                        items(filteredServer, key = { "srv-${it.id}" }) { item ->
                            val deleting = item.id in state.deleting
                            Surface(
                                onClick = { viewingServerBookmark = item },
                                shape = RoundedCornerShape(14.dp),
                                color = Color.White,
                                border = BorderStroke(1.dp, Color(0xFFE2E8F0)),
                                modifier = Modifier.fillMaxWidth(),
                            ) {
                                Row(
                                    modifier = Modifier.padding(14.dp).fillMaxWidth(),
                                    horizontalArrangement = Arrangement.spacedBy(12.dp),
                                    verticalAlignment = Alignment.CenterVertically,
                                ) {
                                    Box(
                                        modifier = Modifier
                                            .size(40.dp)
                                            .clip(RoundedCornerShape(10.dp))
                                            .background(Color(0xFFEBF5F8)),
                                        contentAlignment = Alignment.Center,
                                    ) {
                                        Icon(
                                            imageVector = Icons.Filled.Bookmark,
                                            contentDescription = null,
                                            tint = tealPrimary,
                                            modifier = Modifier.size(20.dp),
                                        )
                                    }
                                    Column(modifier = Modifier.weight(1f)) {
                                        Text(
                                            text = item.resources?.title?.takeIf { it.isNotBlank() } ?: "Saved Material",
                                            fontSize = 14.sp,
                                            fontWeight = FontWeight.SemiBold,
                                            color = Color(0xFF0F172A),
                                            maxLines = 1,
                                            overflow = TextOverflow.Ellipsis,
                                        )
                                        Text(
                                            text = item.resources?.type?.takeIf { it.isNotBlank() } ?: "material",
                                            fontSize = 12.sp,
                                            color = Color(0xFF64748B),
                                        )
                                    }
                                    IconButton(
                                        onClick = { viewModel.delete(item) },
                                        enabled = !deleting,
                                    ) {
                                        Icon(
                                            imageVector = Icons.Filled.DeleteOutline,
                                            contentDescription = "Remove bookmark",
                                            tint = Color(0xFF64748B),
                                        )
                                    }
                                    Icon(
                                        imageVector = Icons.AutoMirrored.Filled.KeyboardArrowRight,
                                        contentDescription = null,
                                        tint = Color(0xFF94A3B8),
                                    )
                                }
                            }
                        }
                    }
                }
            }
        }

        // Top floating confirmation toast ("Folder "r" created")
        toastMessage?.let { msg ->
            Surface(
                shape = CircleShape,
                color = Color(0xFF1E293B),
                shadowElevation = 6.dp,
                modifier = Modifier
                    .align(Alignment.TopCenter)
                    .statusBarsPadding()
                    .padding(top = 12.dp),
            ) {
                Row(
                    modifier = Modifier.padding(horizontal = 16.dp, vertical = 9.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    Box(
                        modifier = Modifier
                            .size(20.dp)
                            .clip(CircleShape)
                            .background(Color(0xFF10B981).copy(alpha = 0.2f)),
                        contentAlignment = Alignment.Center,
                    ) {
                        Icon(
                            imageVector = Icons.Filled.Check,
                            contentDescription = null,
                            tint = Color(0xFF34D399),
                            modifier = Modifier.size(13.dp),
                        )
                    }
                    Text(
                        text = msg,
                        fontSize = 13.sp,
                        fontWeight = FontWeight.Medium,
                        color = Color.White,
                    )
                }
            }
        }
    }

    // New / Rename Revision Folder bottom sheet
    if (showFolderEditor) {
        val sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)
        ModalBottomSheet(
            onDismissRequest = { showFolderEditor = false },
            sheetState = sheetState,
            containerColor = Color.White,
            shape = RoundedCornerShape(topStart = 24.dp, topEnd = 24.dp),
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .imePadding()
                    .padding(horizontal = 20.dp)
                    .padding(bottom = 24.dp),
                verticalArrangement = Arrangement.spacedBy(14.dp),
            ) {
                Text(
                    text = if (renamingFolder != null) "Rename Revision Folder" else "New Revision Folder",
                    fontSize = 18.sp,
                    fontWeight = FontWeight.Bold,
                    color = Color(0xFF0F172A),
                )
                OutlinedTextField(
                    value = folderNameInput,
                    onValueChange = { folderNameInput = it },
                    placeholder = {
                        Text(
                            "e.g., Night Before Physics Exam",
                            color = Color(0xFF64748B),
                        )
                    },
                    singleLine = true,
                    shape = RoundedCornerShape(14.dp),
                    colors = OutlinedTextFieldDefaults.colors(
                        focusedBorderColor = tealPrimary,
                        unfocusedBorderColor = Color(0xFFCBD5E1),
                    ),
                    modifier = Modifier.fillMaxWidth(),
                )

                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    FOLDER_EMOJIS.chunked(5).forEach { rowEmojis ->
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            rowEmojis.forEach { emoji ->
                                val picked = folderEmojiInput == emoji
                                Surface(
                                    onClick = { folderEmojiInput = emoji },
                                    shape = RoundedCornerShape(10.dp),
                                    color = if (picked) Color(0xFFD6E6EE) else Color(0xFFF8FAFC),
                                    border = BorderStroke(
                                        1.dp,
                                        if (picked) Color(0xFF93C5FD) else Color(0xFFE2E8F0),
                                    ),
                                ) {
                                    Row(
                                        modifier = Modifier.padding(horizontal = 12.dp, vertical = 8.dp),
                                        verticalAlignment = Alignment.CenterVertically,
                                        horizontalArrangement = Arrangement.spacedBy(5.dp),
                                    ) {
                                        if (picked) {
                                            Icon(
                                                imageVector = Icons.Filled.Check,
                                                contentDescription = null,
                                                tint = Color(0xFF0F172A),
                                                modifier = Modifier.size(14.dp),
                                            )
                                        }
                                        Text(text = emoji, fontSize = 16.sp)
                                    }
                                }
                            }
                        }
                    }
                }

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(10.dp),
                ) {
                    OutlinedButton(
                        onClick = { showFolderEditor = false },
                        shape = RoundedCornerShape(12.dp),
                        border = BorderStroke(1.dp, Color(0xFFCBD5E1)),
                        modifier = Modifier.weight(1f).height(46.dp),
                    ) {
                        Text("Cancel", fontWeight = FontWeight.SemiBold, color = tealPrimary)
                    }
                    Button(
                        onClick = {
                            val clean = folderNameInput.trim()
                            if (clean.isEmpty()) return@Button
                            val editing = renamingFolder
                            if (editing != null) {
                                BookmarkStore.renameFolder(context, editing.id, clean, folderEmojiInput)
                                toastMessage = "Folder \"$clean\" renamed"
                            } else {
                                BookmarkStore.createFolder(context, clean, folderEmojiInput)
                                toastMessage = "Folder \"$clean\" created"
                            }
                            folders = BookmarkStore.folders(context)
                            showFolderEditor = false
                        },
                        enabled = folderNameInput.trim().isNotEmpty(),
                        shape = RoundedCornerShape(12.dp),
                        colors = ButtonDefaults.buttonColors(
                            containerColor = tealPrimary,
                            contentColor = Color.White,
                        ),
                        modifier = Modifier.weight(1f).height(46.dp),
                    ) {
                        Text(
                            text = if (renamingFolder != null) "Save" else "Create",
                            fontWeight = FontWeight.SemiBold,
                        )
                    }
                }
            }
        }
    }

    // Long-press folder menu: Rename / Delete Folder
    longPressedFolder?.let { folder ->
        val sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)
        ModalBottomSheet(
            onDismissRequest = { longPressedFolder = null },
            sheetState = sheetState,
            containerColor = Color.White,
            shape = RoundedCornerShape(topStart = 24.dp, topEnd = 24.dp),
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp)
                    .padding(bottom = 24.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                Text(
                    text = "${folder.icon} ${folder.name}",
                    fontSize = 17.sp,
                    fontWeight = FontWeight.Bold,
                    color = Color(0xFF0F172A),
                )
                Surface(
                    shape = RoundedCornerShape(16.dp),
                    color = Color(0xFFF8FAFC),
                    border = BorderStroke(1.dp, Color(0xFFE2E8F0)),
                    modifier = Modifier.fillMaxWidth(),
                ) {
                    Column {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clickable {
                                    renamingFolder = folder
                                    folderNameInput = folder.name
                                    folderEmojiInput = folder.icon
                                    longPressedFolder = null
                                    showFolderEditor = true
                                }
                                .padding(horizontal = 16.dp, vertical = 14.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(12.dp),
                        ) {
                            Box(
                                modifier = Modifier
                                    .size(34.dp)
                                    .clip(CircleShape)
                                    .background(Color(0xFFE0F2FE)),
                                contentAlignment = Alignment.Center,
                            ) {
                                Icon(
                                    imageVector = Icons.Filled.Edit,
                                    contentDescription = null,
                                    tint = tealPrimary,
                                    modifier = Modifier.size(17.dp),
                                )
                            }
                            Text(
                                text = "Rename \"${folder.name}\"",
                                fontSize = 15.sp,
                                fontWeight = FontWeight.SemiBold,
                                color = Color(0xFF0F172A),
                            )
                        }
                        HorizontalDivider(color = Color(0xFFE2E8F0))
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clickable {
                                    BookmarkStore.deleteFolder(context, folder.id)
                                    if (selectedFolderId == folder.id) selectedFolderId = null
                                    folders = BookmarkStore.folders(context)
                                    localBookmarks = BookmarkStore.all(context)
                                    toastMessage = "Folder \"${folder.name}\" deleted"
                                    longPressedFolder = null
                                }
                                .padding(horizontal = 16.dp, vertical = 14.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(12.dp),
                        ) {
                            Box(
                                modifier = Modifier
                                    .size(34.dp)
                                    .clip(CircleShape)
                                    .background(Color(0xFFFEE2E2)),
                                contentAlignment = Alignment.Center,
                            ) {
                                Icon(
                                    imageVector = Icons.Filled.Delete,
                                    contentDescription = null,
                                    tint = Color(0xFFDC2626),
                                    modifier = Modifier.size(17.dp),
                                )
                            }
                            Text(
                                text = "Delete Folder",
                                fontSize = 15.sp,
                                fontWeight = FontWeight.SemiBold,
                                color = Color(0xFFDC2626),
                            )
                        }
                    }
                }
            }
        }
    }

    // Long-press bookmark -> move to folder
    movingBookmark?.let { target ->
        val sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)
        ModalBottomSheet(
            onDismissRequest = { movingBookmark = null },
            sheetState = sheetState,
            containerColor = Color.White,
            shape = RoundedCornerShape(topStart = 24.dp, topEnd = 24.dp),
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp)
                    .padding(bottom = 24.dp),
                verticalArrangement = Arrangement.spacedBy(10.dp),
            ) {
                Text(
                    text = "Move to Folder",
                    fontSize = 16.sp,
                    fontWeight = FontWeight.Bold,
                    color = Color(0xFF0F172A),
                )
                folders.forEach { folder ->
                    Surface(
                        onClick = {
                            BookmarkStore.assignFolder(context, target.id, folder.id)
                            localBookmarks = BookmarkStore.all(context)
                            toastMessage = "Moved to \"${folder.name}\""
                            movingBookmark = null
                        },
                        shape = RoundedCornerShape(12.dp),
                        color = Color(0xFFF8FAFC),
                        border = BorderStroke(1.dp, Color(0xFFE2E8F0)),
                        modifier = Modifier.fillMaxWidth(),
                    ) {
                        Text(
                            text = "${folder.icon} ${folder.name}",
                            fontSize = 14.sp,
                            fontWeight = FontWeight.Medium,
                            color = Color(0xFF0F172A),
                            modifier = Modifier.padding(14.dp),
                        )
                    }
                }
            }
        }
    }

    // Native in-app detail viewer for local bookmarks (meanings, translations, etc.)
    viewingLocalBookmark?.let { local ->
        val sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)
        val tabDef = BOOKMARK_TABS.firstOrNull { it.key == tabKeyForBookmark(local.kind) } ?: BOOKMARK_TABS[2]
        ModalBottomSheet(
            onDismissRequest = { viewingLocalBookmark = null },
            sheetState = sheetState,
            containerColor = Color.White,
            shape = RoundedCornerShape(topStart = 24.dp, topEnd = 24.dp),
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp)
                    .padding(bottom = 26.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(10.dp),
                ) {
                    Box(
                        modifier = Modifier
                            .size(40.dp)
                            .clip(RoundedCornerShape(10.dp))
                            .background(Color(0xFFEBF5F8)),
                        contentAlignment = Alignment.Center,
                    ) {
                        Icon(
                            imageVector = tabDef.icon,
                            contentDescription = null,
                            tint = tealPrimary,
                            modifier = Modifier.size(20.dp),
                        )
                    }
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = local.title,
                            fontSize = 17.sp,
                            fontWeight = FontWeight.Bold,
                            color = Color(0xFF0F172A),
                        )
                        val meta = buildList {
                            add(tabDef.label.removeSuffix("s"))
                            local.savedAt.substringBefore('T').takeIf { it.isNotBlank() }?.let { add(it) }
                        }.joinToString(" · ")
                        Text(text = meta, fontSize = 12.sp, color = Color(0xFF64748B))
                    }
                }

                local.subtitle?.takeIf { it.isNotBlank() }?.let { bodyText ->
                    Surface(
                        shape = RoundedCornerShape(14.dp),
                        color = Color(0xFFF8FAFC),
                        border = BorderStroke(1.dp, Color(0xFFE2E8F0)),
                        modifier = Modifier.fillMaxWidth(),
                    ) {
                        Text(
                            text = bodyText,
                            fontSize = 14.sp,
                            lineHeight = 20.sp,
                            color = Color(0xFF1E293B),
                            modifier = Modifier.padding(14.dp),
                        )
                    }
                }

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    OutlinedButton(
                        onClick = {
                            val textToCopy = buildString {
                                append(local.title)
                                local.subtitle?.takeIf { it.isNotBlank() }?.let {
                                    append("\n")
                                    append(it)
                                }
                            }
                            clipboard.setText(androidx.compose.ui.text.AnnotatedString(textToCopy))
                            toastMessage = "Copied to clipboard"
                        },
                        shape = RoundedCornerShape(12.dp),
                        border = BorderStroke(1.dp, Color(0xFFCBD5E1)),
                        modifier = Modifier.weight(1f),
                    ) {
                        Icon(Icons.Filled.ContentCopy, contentDescription = null, modifier = Modifier.size(16.dp), tint = tealPrimary)
                        Spacer(Modifier.width(6.dp))
                        Text("Copy", color = tealPrimary, fontWeight = FontWeight.SemiBold)
                    }
                    if (folders.isNotEmpty()) {
                        OutlinedButton(
                            onClick = {
                                val target = local
                                viewingLocalBookmark = null
                                movingBookmark = target
                            },
                            shape = RoundedCornerShape(12.dp),
                            border = BorderStroke(1.dp, Color(0xFFCBD5E1)),
                            modifier = Modifier.weight(1f),
                        ) {
                            Icon(Icons.Filled.DriveFileMove, contentDescription = null, modifier = Modifier.size(16.dp), tint = tealPrimary)
                            Spacer(Modifier.width(6.dp))
                            Text("Folder", color = tealPrimary, fontWeight = FontWeight.SemiBold)
                        }
                    }
                }

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    OutlinedButton(
                        onClick = {
                            BookmarkStore.remove(context, local.id)
                            localBookmarks = BookmarkStore.all(context)
                            bookmarkSync.push(context)
                            viewingLocalBookmark = null
                            toastMessage = "Bookmark removed"
                        },
                        shape = RoundedCornerShape(12.dp),
                        border = BorderStroke(1.dp, Color(0xFFFECACA)),
                        modifier = Modifier.weight(1f),
                    ) {
                        Icon(Icons.Filled.DeleteOutline, contentDescription = null, modifier = Modifier.size(16.dp), tint = Color(0xFFDC2626))
                        Spacer(Modifier.width(6.dp))
                        Text("Remove", color = Color(0xFFDC2626), fontWeight = FontWeight.SemiBold)
                    }
                    Button(
                        onClick = {
                            val target = local
                            viewingLocalBookmark = null
                            onOpenLocalBookmark(target)
                        },
                        shape = RoundedCornerShape(12.dp),
                        colors = ButtonDefaults.buttonColors(containerColor = tealPrimary, contentColor = Color.White),
                        modifier = Modifier.weight(1f),
                    ) {
                        Icon(Icons.Filled.OpenInNew, contentDescription = null, modifier = Modifier.size(16.dp))
                        Spacer(Modifier.width(6.dp))
                        Text("Open in App", fontWeight = FontWeight.SemiBold)
                    }
                }
            }
        }
    }

    // Native in-app detail viewer for server-synced bookmarks
    viewingServerBookmark?.let { item ->
        val sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)
        val title = item.resources?.title?.takeIf { it.isNotBlank() } ?: "Saved Material"
        val type = item.resources?.type?.takeIf { it.isNotBlank() } ?: "material"
        ModalBottomSheet(
            onDismissRequest = { viewingServerBookmark = null },
            sheetState = sheetState,
            containerColor = Color.White,
            shape = RoundedCornerShape(topStart = 24.dp, topEnd = 24.dp),
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp)
                    .padding(bottom = 26.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(10.dp),
                ) {
                    Box(
                        modifier = Modifier
                            .size(40.dp)
                            .clip(RoundedCornerShape(10.dp))
                            .background(Color(0xFFEBF5F8)),
                        contentAlignment = Alignment.Center,
                    ) {
                        Icon(
                            imageVector = Icons.Filled.Bookmark,
                            contentDescription = null,
                            tint = tealPrimary,
                            modifier = Modifier.size(20.dp),
                        )
                    }
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = title,
                            fontSize = 17.sp,
                            fontWeight = FontWeight.Bold,
                            color = Color(0xFF0F172A),
                        )
                        val meta = buildList {
                            add(type.replaceFirstChar { it.uppercase() })
                            item.created_at.substringBefore('T').takeIf { it.isNotBlank() }?.let { add(it) }
                        }.joinToString(" · ")
                        Text(text = meta, fontSize = 12.sp, color = Color(0xFF64748B))
                    }
                }

                item.notes?.takeIf { it.isNotBlank() }?.let { note ->
                    Surface(
                        shape = RoundedCornerShape(14.dp),
                        color = Color(0xFFF8FAFC),
                        border = BorderStroke(1.dp, Color(0xFFE2E8F0)),
                        modifier = Modifier.fillMaxWidth(),
                    ) {
                        Text(
                            text = note,
                            fontSize = 14.sp,
                            lineHeight = 20.sp,
                            color = Color(0xFF1E293B),
                            modifier = Modifier.padding(14.dp),
                        )
                    }
                }

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    OutlinedButton(
                        onClick = {
                            viewModel.delete(item)
                            viewingServerBookmark = null
                            toastMessage = "Bookmark removed"
                        },
                        shape = RoundedCornerShape(12.dp),
                        border = BorderStroke(1.dp, Color(0xFFFECACA)),
                        modifier = Modifier.weight(1f),
                    ) {
                        Icon(Icons.Filled.DeleteOutline, contentDescription = null, modifier = Modifier.size(16.dp), tint = Color(0xFFDC2626))
                        Spacer(Modifier.width(6.dp))
                        Text("Remove", color = Color(0xFFDC2626), fontWeight = FontWeight.SemiBold)
                    }
                    Button(
                        onClick = {
                            val target = item
                            viewingServerBookmark = null
                            onOpenBookmark(target)
                        },
                        shape = RoundedCornerShape(12.dp),
                        colors = ButtonDefaults.buttonColors(containerColor = tealPrimary, contentColor = Color.White),
                        modifier = Modifier.weight(1f),
                    ) {
                        Icon(Icons.Filled.OpenInNew, contentDescription = null, modifier = Modifier.size(16.dp))
                        Spacer(Modifier.width(6.dp))
                        Text("Open in App", fontWeight = FontWeight.SemiBold)
                    }
                }
            }
        }
    }
}
