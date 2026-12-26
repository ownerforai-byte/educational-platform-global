package com.ravikisan.platform.compose.ui.screens.search

import android.content.Context
import androidx.activity.compose.BackHandler
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.automirrored.filled.KeyboardArrowRight
import androidx.compose.material.icons.rounded.Bolt
import androidx.compose.material.icons.rounded.Check
import androidx.compose.material.icons.rounded.Clear
import androidx.compose.material.icons.rounded.History
import androidx.compose.material.icons.rounded.Mic
import androidx.compose.material.icons.rounded.School
import androidx.compose.material.icons.rounded.Search
import androidx.compose.material.icons.rounded.TrendingUp
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.hilt.navigation.compose.hiltViewModel
import com.ravikisan.platform.compose.data.search.InstantItemKind
import com.ravikisan.platform.compose.data.search.InstantSearchEngine
import com.ravikisan.platform.compose.data.search.InstantSearchHit
import com.ravikisan.platform.compose.ui.components.chat.rememberVoiceInput
import com.ravikisan.platform.compose.ui.components.common.RnErrorStateCard
import com.ravikisan.platform.compose.ui.components.reader.formatInlineMathPlain
import com.ravikisan.platform.compose.ui.components.search.SearchFilterCategory
import com.ravikisan.platform.compose.ui.components.search.highlightSearchQuery
import com.ravikisan.platform.compose.ui.components.search.searchCategoryStyle
import org.json.JSONArray

private val popularSearches = listOf(
    "Physics", "English", "Chemistry", "Biology",
    "Class 8", "Class 10", "Class 11", "Class 12",
    "Algebra", "Trigonometry", "Mechanics", "Organic Chemistry",
)

private data class UnifiedSearchItem(
    val id: String,
    val category: SearchFilterCategory,
    val title: String,
    val breadcrumb: String,
    val badge: String,
    val snippet: String,
    val classSlug: String = "",
    val subjectSlug: String = "",
    val unitSlug: String = "",
    val year: Int = 0,
)

private fun InstantItemKind.toFilterCategory(): SearchFilterCategory = when (this) {
    InstantItemKind.CHAPTER, InstantItemKind.SUBJECT -> SearchFilterCategory.CHAPTERS
    InstantItemKind.TOPIC, InstantItemKind.CONCEPT -> SearchFilterCategory.SOLUTIONS
    InstantItemKind.PRACTICAL -> SearchFilterCategory.PRACTICALS
    InstantItemKind.NOTE -> SearchFilterCategory.NOTES
}

private fun InstantSearchHit.toUnified(): UnifiedSearchItem = UnifiedSearchItem(
    id = id,
    category = kind.toFilterCategory(),
    title = title,
    breadcrumb = breadcrumb,
    badge = badge.ifBlank { classSlug.replace("-", " ").replaceFirstChar { it.uppercase() } },
    snippet = snippet,
    classSlug = classSlug,
    subjectSlug = subjectSlug,
    unitSlug = unitSlug,
)

private fun loadRecentHistory(context: Context): List<String> {
    val raw = context.getSharedPreferences("rn_search_history", Context.MODE_PRIVATE)
        .getString("recent", "[]") ?: "[]"
    return runCatching {
        val arr = JSONArray(raw)
        List(arr.length()) { arr.optString(it) }.filter { it.isNotBlank() }
    }.getOrDefault(emptyList())
}

private fun saveRecentHistory(context: Context, items: List<String>) {
    context.getSharedPreferences("rn_search_history", Context.MODE_PRIVATE)
        .edit()
        .putString("recent", JSONArray(items.take(8)).toString())
        .apply()
}

/**
 * Global instant search across Chapters, Solutions, Past Papers, Practicals,
 * Notes, and Community Posts — with category-accented highlighting, recent
 * history, popular chips, and direct in-app routing.
 */
@OptIn(ExperimentalLayoutApi::class)
@Composable
fun SearchScreen(
    onBack: () -> Unit = {},
    onOpenUnit: (unitId: String) -> Unit = {},
    onOpenChapter: (classSlug: String, subjectSlug: String, unitSlug: String) -> Unit = { _, _, _ -> },
    onOpenPractical: (subjectSlug: String, experiment: String) -> Unit = { _, _ -> },
    onOpenCommunity: () -> Unit = {},
    onFindStudent: (handle: String) -> Unit = {},
    onPapers: (String) -> Unit = {},
    onOpenPaper: (classSlug: String, subjectSlug: String, year: Int) -> Unit = { _, _, _ -> },
    viewModel: SearchViewModel = hiltViewModel(),
    pyqsViewModel: com.ravikisan.platform.compose.ui.screens.pyqs.PyqsViewModel = hiltViewModel(),
) {
    val context = LocalContext.current
    val query by viewModel.query.collectAsState()
    val pyqHub by pyqsViewModel.hub.collectAsState()
    val indexReady by InstantSearchEngine.ready.collectAsState()
    val indexError by viewModel.indexError.collectAsState()
    var activeFilter by rememberSaveable { mutableStateOf(SearchFilterCategory.ALL) }
    var recentTerms by remember { mutableStateOf(loadRecentHistory(context)) }

    val voiceInput = rememberVoiceInput(
        langTag = "en-US",
        onResult = { spoken ->
            viewModel.onQueryChanged(spoken)
        },
        onError = {},
    )

    fun recordRecent(term: String) {
        val clean = term.trim()
        if (clean.length < 2) return
        val updated = (listOf(clean) + recentTerms.filterNot { it.equals(clean, ignoreCase = true) }).take(8)
        recentTerms = updated
        saveRecentHistory(context, updated)
    }

    LaunchedEffect(Unit) {
        InstantSearchEngine.warmUp(context)
        pyqsViewModel.openHub()
    }

    BackHandler(enabled = activeFilter != SearchFilterCategory.ALL || query.isNotEmpty()) {
        if (activeFilter != SearchFilterCategory.ALL) activeFilter = SearchFilterCategory.ALL
        else viewModel.clear()
    }

    val allResults = remember(query, indexReady, pyqHub.subjects) {
        val q = query.trim()
        if (q.isEmpty()) emptyList()
        else {
            val instant = InstantSearchEngine.search(q, limit = 60).map { it.toUnified() }
            val ql = q.lowercase()
            val realPapers = pyqHub.subjects
                .filter { subj ->
                    subj.subjectName.lowercase().contains(ql) ||
                        subj.subjectSlug.lowercase().contains(ql) ||
                        subj.classSlug.lowercase().contains(ql)
                }
                .flatMap { subj ->
                    val grade = subj.classSlug.substringAfter("class-").substringBefore("-").ifBlank { "11" }
                    val board = if (grade in setOf("11", "12")) "NEB " else ""
                    subj.papers.map { paper ->
                        UnifiedSearchItem(
                            id = "pyq-year:${subj.classSlug}:${subj.subjectSlug}:${paper.year}",
                            category = SearchFilterCategory.PAST_PAPERS,
                            title = "${board}${grade} ${paper.year} BS — ${subj.subjectName} (${paper.questionCount} Qs)",
                            breadcrumb = "${subj.subjectName} · ${paper.year} BS · Official CDC / NEB Archive",
                            badge = "Class $grade",
                            snippet = "Full Marks: 75 · Pass Marks: 27 · Time: 3 hrs · ${paper.questionCount} Questions",
                            classSlug = subj.classSlug,
                            subjectSlug = subj.subjectSlug,
                            year = paper.year,
                        )
                    }
                }
            val paperHits = if (realPapers.isNotEmpty()) {
                realPapers.take(15)
            } else {
                instant
                    .filter { it.category == SearchFilterCategory.CHAPTERS || it.category == SearchFilterCategory.SOLUTIONS }
                    .distinctBy { "${it.classSlug}:${it.subjectSlug}" }
                    .take(8)
                    .mapIndexed { idx, hit ->
                        val g = hit.classSlug.substringAfter("class-").substringBefore("-").ifBlank { "11" }
                        val board = if (g in setOf("11", "12")) "NEB " else ""
                        UnifiedSearchItem(
                            id = "pyq:${hit.classSlug}:${hit.subjectSlug}:$idx",
                            category = SearchFilterCategory.PAST_PAPERS,
                            title = "${board}Past Papers — ${hit.title}",
                            breadcrumb = "${hit.badge} · Official CDC / NEB Archive",
                            badge = hit.badge.ifBlank { "Past Papers" },
                            snippet = "Browse past board questions and solutions matching \"$q\".",
                            classSlug = hit.classSlug,
                            subjectSlug = hit.subjectSlug,
                            unitSlug = hit.unitSlug,
                        )
                    }
            }
            val trimmedHandle = q.removePrefix("@").trim()
            val studentHits = if (ql.startsWith("@") && trimmedHandle.length >= 2 && !trimmedHandle.contains(' ')) {
                listOf(
                    UnifiedSearchItem(
                        id = "student:$trimmedHandle",
                        category = SearchFilterCategory.POSTS,
                        title = "View student @$trimmedHandle",
                        breadcrumb = "People · Open native student profile",
                        badge = "Student",
                        snippet = "Open @$trimmedHandle's profile inside the app.",
                        unitSlug = trimmedHandle,
                    ),
                )
            } else emptyList()
            val postHits = if (ql.length >= 2) {
                listOf(
                    UnifiedSearchItem(
                        id = "post:community:$ql",
                        category = SearchFilterCategory.POSTS,
                        title = "Community doubts & discussions on \"$q\"",
                        breadcrumb = "Community Feed · Ask peers & Verner",
                        badge = "Community",
                        snippet = "View student questions, shared notes, and explanations about $q.",
                    ),
                )
            } else emptyList()
            studentHits + instant + paperHits + postHits
        }
    }

    val filteredResults = remember(allResults, activeFilter) {
        if (activeFilter == SearchFilterCategory.ALL) allResults
        else allResults.filter { it.category == activeFilter }
    }

    val groupedResults = remember(filteredResults) {
        val order = listOf(
            SearchFilterCategory.CHAPTERS,
            SearchFilterCategory.SOLUTIONS,
            SearchFilterCategory.PAST_PAPERS,
            SearchFilterCategory.PRACTICALS,
            SearchFilterCategory.NOTES,
            SearchFilterCategory.POSTS,
        )
        order.mapNotNull { cat ->
            val items = filteredResults.filter { it.category == cat }
            if (items.isEmpty()) null else cat to items
        }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFFF4F7FA)),
    ) {
        // Step 1 & 2: Top search bar + floating filter chips
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .background(Color(0xFFF4F7FA))
                .padding(top = 10.dp, bottom = 6.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp),
        ) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 12.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                IconButton(
                    onClick = onBack,
                    modifier = Modifier.size(36.dp),
                ) {
                    Icon(
                        imageVector = Icons.AutoMirrored.Filled.ArrowBack,
                        contentDescription = "Back",
                        tint = Color(0xFF0F172A),
                    )
                }

                Surface(
                    modifier = Modifier
                        .weight(1f)
                        .height(44.dp),
                    shape = RoundedCornerShape(14.dp),
                    color = MaterialTheme.colorScheme.surface,
                    border = BorderStroke(1.5.dp, Color(0xFF0B6B8A)),
                ) {
                    Row(
                        modifier = Modifier
                            .fillMaxSize()
                            .padding(horizontal = 12.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                    ) {
                        Icon(
                            imageVector = Icons.Rounded.Search,
                            contentDescription = null,
                            tint = Color(0xFF64748B),
                            modifier = Modifier.size(18.dp),
                        )
                        Box(
                            modifier = Modifier.weight(1f),
                            contentAlignment = Alignment.CenterStart,
                        ) {
                            if (query.isEmpty()) {
                                Text(
                                    text = "Search questions, chapters, papers…",
                                    style = MaterialTheme.typography.bodyMedium.copy(fontSize = 13.5.sp),
                                    color = Color(0xFF94A3B8),
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis,
                                )
                            }
                            BasicTextField(
                                value = query,
                                onValueChange = viewModel::onQueryChanged,
                                singleLine = true,
                                textStyle = MaterialTheme.typography.bodyMedium.copy(
                                    fontSize = 14.sp,
                                    color = Color(0xFF0F172A),
                                ),
                                cursorBrush = SolidColor(Color(0xFF0B6B8A)),
                                keyboardOptions = KeyboardOptions(imeAction = ImeAction.Search),
                                keyboardActions = KeyboardActions(onSearch = { recordRecent(query) }),
                                modifier = Modifier.fillMaxWidth(),
                            )
                        }
                        if (query.isNotEmpty()) {
                            Icon(
                                imageVector = Icons.Rounded.Clear,
                                contentDescription = "Clear search",
                                tint = Color(0xFF64748B),
                                modifier = Modifier
                                    .size(18.dp)
                                    .clickable {
                                        activeFilter = SearchFilterCategory.ALL
                                        viewModel.clear()
                                    },
                            )
                        }
                        Icon(
                            imageVector = Icons.Rounded.Mic,
                            contentDescription = "Voice search",
                            tint = Color(0xFF475569),
                            modifier = Modifier
                                .size(19.dp)
                                .clickable { voiceInput() },
                        )
                    }
                }
            }

            // Floating filter chips
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .horizontalScroll(rememberScrollState())
                    .padding(horizontal = 16.dp),
                horizontalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                SearchFilterCategory.entries.forEach { category ->
                    val selected = activeFilter == category
                    val style = searchCategoryStyle(category)
                    Surface(
                        onClick = { activeFilter = category },
                        shape = CircleShape,
                        color = if (selected) Color(0xFF0B6B8A) else MaterialTheme.colorScheme.surface,
                        border = BorderStroke(
                            1.dp,
                            if (selected) Color(0xFF0B6B8A) else Color(0xFFE2E8F0),
                        ),
                        shadowElevation = if (selected) 2.dp else 0.dp,
                    ) {
                        Row(
                            modifier = Modifier.padding(horizontal = 12.dp, vertical = 7.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(6.dp),
                        ) {
                            Icon(
                                imageVector = if (selected) Icons.Rounded.Check else style.icon,
                                contentDescription = null,
                                tint = if (selected) Color.White else Color(0xFF475569),
                                modifier = Modifier.size(15.dp),
                            )
                            Text(
                                text = category.label,
                                style = MaterialTheme.typography.labelMedium.copy(fontSize = 12.5.sp),
                                fontWeight = FontWeight.SemiBold,
                                color = if (selected) Color.White else Color(0xFF1E293B),
                                maxLines = 1,
                            )
                        }
                    }
                }
            }
        }

        // Step 3: Body (Normal empty state vs Active highlighted results)
        if (query.trim().isEmpty()) {
            Column(
                modifier = Modifier
                    .weight(1f)
                    .verticalScroll(rememberScrollState())
                    .padding(horizontal = 16.dp, vertical = 8.dp),
                verticalArrangement = Arrangement.spacedBy(16.dp),
            ) {
                Surface(
                    shape = RoundedCornerShape(12.dp),
                    color = Color(0xFFEBF2F7),
                    border = BorderStroke(1.dp, Color(0xFFD5E4EE)),
                    modifier = Modifier.fillMaxWidth(),
                ) {
                    Row(
                        modifier = Modifier.padding(horizontal = 12.dp, vertical = 10.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(10.dp),
                    ) {
                        Icon(
                            imageVector = Icons.Rounded.Bolt,
                            contentDescription = null,
                            tint = Color(0xFF0B6B8A),
                            modifier = Modifier.size(16.dp),
                        )
                        Text(
                            text = "Search any textbook question, chapter, past paper, note, or community doubt.",
                            style = MaterialTheme.typography.bodySmall.copy(fontSize = 12.sp, lineHeight = 17.sp),
                            color = Color(0xFF334155),
                        )
                    }
                }

                if (recentTerms.isNotEmpty()) {
                    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            Text(
                                text = "Recent",
                                style = MaterialTheme.typography.titleSmall.copy(fontSize = 13.5.sp),
                                fontWeight = FontWeight.Bold,
                                color = Color(0xFF0F172A),
                            )
                            Text(
                                text = "Clear all",
                                style = MaterialTheme.typography.labelMedium.copy(fontSize = 12.sp),
                                fontWeight = FontWeight.SemiBold,
                                color = Color(0xFF0B6B8A),
                                modifier = Modifier.clickable {
                                    recentTerms = emptyList()
                                    saveRecentHistory(context, emptyList())
                                },
                            )
                        }
                        FlowRow(
                            horizontalArrangement = Arrangement.spacedBy(8.dp),
                            verticalArrangement = Arrangement.spacedBy(8.dp),
                        ) {
                            recentTerms.forEach { term ->
                                Surface(
                                    onClick = {
                                        activeFilter = SearchFilterCategory.ALL
                                        viewModel.onQueryChanged(term)
                                    },
                                    shape = CircleShape,
                                    color = MaterialTheme.colorScheme.surface,
                                    border = BorderStroke(1.dp, Color(0xFFE2E8F0)),
                                ) {
                                    Row(
                                        modifier = Modifier.padding(horizontal = 11.dp, vertical = 6.dp),
                                        verticalAlignment = Alignment.CenterVertically,
                                        horizontalArrangement = Arrangement.spacedBy(6.dp),
                                    ) {
                                        Icon(
                                            imageVector = Icons.Rounded.History,
                                            contentDescription = null,
                                            tint = Color(0xFF64748B),
                                            modifier = Modifier.size(14.dp),
                                        )
                                        Text(
                                            text = term,
                                            style = MaterialTheme.typography.bodySmall.copy(fontSize = 12.5.sp),
                                            color = Color(0xFF1E293B),
                                        )
                                        Icon(
                                            imageVector = Icons.Rounded.Clear,
                                            contentDescription = "Remove",
                                            tint = Color(0xFF94A3B8),
                                            modifier = Modifier
                                                .size(14.dp)
                                                .clickable {
                                                    val updated = recentTerms.filterNot { it == term }
                                                    recentTerms = updated
                                                    saveRecentHistory(context, updated)
                                                },
                                        )
                                    }
                                }
                            }
                        }
                    }
                }

                Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Text(
                        text = "Popular",
                        style = MaterialTheme.typography.titleSmall.copy(fontSize = 13.5.sp),
                        fontWeight = FontWeight.Bold,
                        color = Color(0xFF0F172A),
                    )
                    FlowRow(
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                        verticalArrangement = Arrangement.spacedBy(8.dp),
                    ) {
                        popularSearches.forEach { term ->
                            Surface(
                                onClick = {
                                    activeFilter = SearchFilterCategory.ALL
                                    viewModel.onQueryChanged(term)
                                    recordRecent(term)
                                },
                                shape = CircleShape,
                                color = Color(0xFFEAF1F6),
                                border = BorderStroke(1.dp, Color(0xFFD5E2EC)),
                            ) {
                                Row(
                                    modifier = Modifier.padding(horizontal = 12.dp, vertical = 7.dp),
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                                ) {
                                    Icon(
                                        imageVector = Icons.Rounded.TrendingUp,
                                        contentDescription = null,
                                        tint = Color(0xFF0B6B8A),
                                        modifier = Modifier.size(14.dp),
                                    )
                                    Text(
                                        text = term,
                                        style = MaterialTheme.typography.bodySmall.copy(fontSize = 12.5.sp),
                                        fontWeight = FontWeight.Medium,
                                        color = Color(0xFF0F172A),
                                    )
                                }
                            }
                        }
                    }
                }

                if (indexError != null && !indexReady) {
                    RnErrorStateCard(
                        title = "Search index unavailable",
                        message = indexError.orEmpty(),
                        onRetry = viewModel::refreshIndex,
                    )
                }
            }
        } else if (filteredResults.isEmpty()) {
            Surface(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(16.dp),
                shape = RoundedCornerShape(16.dp),
                color = MaterialTheme.colorScheme.surface,
                border = BorderStroke(1.dp, Color(0xFFE2E8F0)),
            ) {
                Column(modifier = Modifier.padding(20.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    Text(
                        "No matches for \"$query\"",
                        style = MaterialTheme.typography.titleSmall,
                        fontWeight = FontWeight.Bold,
                    )
                    Text(
                        "Try a shorter keyword or switch the filter above to All.",
                        style = MaterialTheme.typography.bodySmall,
                        color = Color(0xFF64748B),
                    )
                }
            }
        } else {
            LazyColumn(
                modifier = Modifier.weight(1f),
                contentPadding = PaddingValues(horizontal = 16.dp, vertical = 10.dp),
                verticalArrangement = Arrangement.spacedBy(10.dp),
            ) {
                groupedResults.forEach { (category, groupItems) ->
                    val style = searchCategoryStyle(category)
                    item(key = "header-${category.name}") {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(top = 4.dp, bottom = 2.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(8.dp),
                        ) {
                            Box(
                                modifier = Modifier
                                    .size(26.dp)
                                    .clip(RoundedCornerShape(8.dp))
                                    .background(style.softBg),
                                contentAlignment = Alignment.Center,
                            ) {
                                Icon(
                                    imageVector = style.icon,
                                    contentDescription = null,
                                    tint = style.accent,
                                    modifier = Modifier.size(15.dp),
                                )
                            }
                            Text(
                                text = category.sectionTitle,
                                style = MaterialTheme.typography.labelLarge.copy(fontSize = 13.sp),
                                fontWeight = FontWeight.Bold,
                                color = style.accent,
                            )
                            Surface(
                                shape = CircleShape,
                                color = style.softBg,
                            ) {
                                Text(
                                    text = "${groupItems.size}",
                                    style = MaterialTheme.typography.labelSmall.copy(fontSize = 11.sp),
                                    fontWeight = FontWeight.Bold,
                                    color = style.accent,
                                    modifier = Modifier.padding(horizontal = 8.dp, vertical = 2.dp),
                                )
                            }
                        }
                    }

                    itemsIndexed(groupItems, key = { _, it -> it.id }) { idx, item ->
                        val isBestMatch = idx == 0 && groupedResults.firstOrNull()?.first == category
                        SearchResultCard(
                            item = item,
                            query = query,
                            isBestMatch = isBestMatch,
                            onClick = {
                                recordRecent(query)
                                when (item.category) {
                                    SearchFilterCategory.PAST_PAPERS -> {
                                        if (item.year > 0 && item.classSlug.isNotBlank() && item.subjectSlug.isNotBlank()) {
                                            onOpenPaper(item.classSlug, item.subjectSlug, item.year)
                                        } else {
                                            onPapers(query)
                                        }
                                    }
                                    SearchFilterCategory.PRACTICALS -> onOpenPractical(item.subjectSlug, item.unitSlug)
                                    SearchFilterCategory.POSTS -> {
                                        if (item.id.startsWith("student:")) onFindStudent(item.unitSlug)
                                        else onOpenCommunity()
                                    }
                                    else -> {
                                        if (item.unitSlug.isNotBlank()) {
                                            onOpenChapter(item.classSlug, item.subjectSlug, item.unitSlug)
                                        } else {
                                            onOpenUnit("${item.classSlug}:${item.subjectSlug}")
                                        }
                                    }
                                }
                            },
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun SearchResultCard(
    item: UnifiedSearchItem,
    query: String,
    isBestMatch: Boolean,
    onClick: () -> Unit,
) {
    val style = searchCategoryStyle(item.category)
    Surface(
        onClick = onClick,
        shape = RoundedCornerShape(16.dp),
        color = MaterialTheme.colorScheme.surface,
        border = BorderStroke(
            width = if (isBestMatch) 1.5.dp else 1.dp,
            color = if (isBestMatch) Color(0xFF0B6B8A) else Color(0xFFE2E8F0),
        ),
        modifier = Modifier.fillMaxWidth(),
    ) {
        Row(
            modifier = Modifier.padding(horizontal = 12.dp, vertical = 12.dp),
            verticalAlignment = Alignment.Top,
            horizontalArrangement = Arrangement.spacedBy(10.dp),
        ) {
            Box(
                modifier = Modifier
                    .size(36.dp)
                    .clip(RoundedCornerShape(10.dp))
                    .background(style.softBg),
                contentAlignment = Alignment.Center,
            ) {
                Icon(
                    imageVector = style.icon,
                    contentDescription = null,
                    tint = style.accent,
                    modifier = Modifier.size(18.dp),
                )
            }

            Column(
                modifier = Modifier.weight(1f),
                verticalArrangement = Arrangement.spacedBy(4.dp),
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                ) {
                    if (isBestMatch) {
                        Surface(
                            shape = CircleShape,
                            color = Color(0xFFE7F3F8),
                        ) {
                            Row(
                                modifier = Modifier.padding(horizontal = 7.dp, vertical = 2.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(3.dp),
                            ) {
                                Icon(
                                    imageVector = Icons.Rounded.Bolt,
                                    contentDescription = null,
                                    tint = Color(0xFF0B6B8A),
                                    modifier = Modifier.size(11.dp),
                                )
                                Text(
                                    text = "Best match",
                                    style = MaterialTheme.typography.labelSmall.copy(fontSize = 10.5.sp),
                                    fontWeight = FontWeight.Bold,
                                    color = Color(0xFF0B6B8A),
                                    maxLines = 1,
                                )
                            }
                        }
                    }
                    if (item.badge.isNotBlank()) {
                        Surface(
                            shape = CircleShape,
                            color = Color(0xFFF1F5F9),
                        ) {
                            Row(
                                modifier = Modifier.padding(horizontal = 7.dp, vertical = 2.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(4.dp),
                            ) {
                                Icon(
                                    imageVector = Icons.Rounded.School,
                                    contentDescription = null,
                                    tint = Color(0xFF475569),
                                    modifier = Modifier.size(11.dp),
                                )
                                Text(
                                    text = item.badge,
                                    style = MaterialTheme.typography.labelSmall.copy(fontSize = 10.5.sp),
                                    fontWeight = FontWeight.Medium,
                                    color = Color(0xFF334155),
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis,
                                )
                            }
                        }
                    }
                }

                Text(
                    text = highlightSearchQuery(
                        text = formatInlineMathPlain(item.title),
                        query = query,
                        highlightBg = style.highlightBg,
                        highlightFg = style.highlightFg,
                    ),
                    style = MaterialTheme.typography.bodyMedium.copy(
                        fontSize = 13.5.sp,
                        lineHeight = 18.sp,
                        fontWeight = FontWeight.Bold,
                    ),
                    color = Color(0xFF0F172A),
                    maxLines = 2,
                    overflow = TextOverflow.Ellipsis,
                )

                Text(
                    text = formatInlineMathPlain(item.breadcrumb),
                    style = MaterialTheme.typography.bodySmall.copy(fontSize = 11.5.sp),
                    color = Color(0xFF64748B),
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                )

                if (item.snippet.isNotBlank()) {
                    Surface(
                        shape = RoundedCornerShape(10.dp),
                        color = style.softBg.copy(alpha = 0.55f),
                        border = BorderStroke(1.dp, style.accent.copy(alpha = 0.16f)),
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(top = 2.dp),
                    ) {
                        Text(
                            text = highlightSearchQuery(
                                text = formatInlineMathPlain(item.snippet),
                                query = query,
                                highlightBg = style.highlightBg,
                                highlightFg = style.highlightFg,
                            ),
                            style = MaterialTheme.typography.bodySmall.copy(
                                fontSize = 11.5.sp,
                                lineHeight = 16.sp,
                            ),
                            color = Color(0xFF334155),
                            maxLines = 3,
                            overflow = TextOverflow.Ellipsis,
                            modifier = Modifier.padding(horizontal = 10.dp, vertical = 7.dp),
                        )
                    }
                }
            }

            Icon(
                imageVector = Icons.AutoMirrored.Filled.KeyboardArrowRight,
                contentDescription = null,
                tint = Color(0xFF94A3B8),
                modifier = Modifier
                    .padding(top = 6.dp)
                    .size(18.dp),
            )
        }
    }
}
