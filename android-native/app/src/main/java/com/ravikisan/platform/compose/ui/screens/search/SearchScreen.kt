package com.ravikisan.platform.compose.ui.screens.search

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Clear
import androidx.compose.material.icons.filled.Search
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import com.ravikisan.platform.compose.core.logic.ResultKind
import com.ravikisan.platform.compose.core.logic.SearchResult
import com.ravikisan.platform.compose.ui.components.common.RnListCardSkeleton
import com.ravikisan.platform.compose.ui.theme.RnAccent
import com.ravikisan.platform.compose.ui.theme.RnShapes

private val searchExamples = listOf(
    "projectile motion", "atomic structure", "cell division", "integration",
)

@Composable
fun SearchScreen(
    onOpenUnit: (unitId: String) -> Unit = {},
    onOpenChapter: (classSlug: String, subjectSlug: String, unitSlug: String) -> Unit = { _, _, _ -> },
    viewModel: SearchViewModel = hiltViewModel(),
) {
    val query by viewModel.query.collectAsState()
    val results by viewModel.results.collectAsState()
    val indexLoading by viewModel.indexLoading.collectAsState()
    val indexError by viewModel.indexError.collectAsState()
    val indexedEntryCount by viewModel.indexedEntryCount.collectAsState()
    var activeKind by remember { mutableStateOf<ResultKind?>(null) }
    androidx.activity.compose.BackHandler(enabled = activeKind != null || query.isNotEmpty()) {
        if (activeKind != null) activeKind = null else viewModel.clear()
    }
    val filtered = results.filter { activeKind == null || it.kind == activeKind }
    val groups = ResultKind.values().toList()
        .mapNotNull { kind -> filtered.filter { it.kind == kind }.takeIf { it.isNotEmpty() }?.let { kind to it } }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(horizontal = 16.dp, vertical = 20.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp),
    ) {
        item {
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    Card(shape = RnShapes.lg, colors = CardDefaults.cardColors(containerColor = RnAccent.emerald.copy(alpha = 0.12f))) {
                        Icon(Icons.Filled.Search, contentDescription = null, tint = RnAccent.emerald, modifier = Modifier.padding(12.dp))
                    }
                    Column {
                        Text("Search the curriculum", style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold)
                        Text("Find units, topics and notes across your syllabus.", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                }
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    SearchFeatureCard("Syllabus", "Search curriculum units", Modifier.weight(1f))
                    SearchFeatureCard("Topics", "Find syllabus topics", Modifier.weight(1f))
                    SearchFeatureCard("Notes", "Search saved study text", Modifier.weight(1f))
                }
            }
        }

        item {
            Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                Text("Curriculum Search", style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
                Text("Search the available syllabus index and open a matching unit.", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                OutlinedTextField(
                    value = query,
                    onValueChange = viewModel::onQueryChanged,
                    modifier = Modifier.fillMaxWidth(),
                    placeholder = { Text("Search notes, topics, units…") },
                    leadingIcon = { Icon(Icons.Filled.Search, contentDescription = null) },
                    trailingIcon = {
                        if (query.isNotEmpty()) {
                            IconButton(onClick = { activeKind = null; viewModel.clear() }) {
                                Icon(Icons.Filled.Clear, contentDescription = "Clear search")
                            }
                        }
                    },
                    singleLine = true,
                    shape = RnShapes.xl,
                )
                if (viewModel.hasSearched) {
                    Button(onClick = { viewModel.onQueryChanged(query.trim()) }, enabled = !indexLoading) {
                        if (indexLoading) CircularProgressIndicator()
                        else {
                            Icon(Icons.Filled.Search, contentDescription = null)
                            Spacer(Modifier.width(8.dp))
                            Text("Search")
                        }
                    }
                }
            }
        }

        if (!viewModel.hasSearched && !indexLoading && indexError == null) {
            item {
                Column(horizontalAlignment = Alignment.CenterHorizontally, modifier = Modifier.fillMaxWidth()) {
                    Text("Try a search", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold)
                    Text("Choose an example or enter at least two characters.", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    Row(Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.Center) {
                        searchExamples.forEach { example ->
                            FilterChip(
                                selected = false,
                                onClick = { activeKind = null; viewModel.onQueryChanged(example) },
                                label = { Text(example) },
                                modifier = Modifier.padding(horizontal = 3.dp),
                            )
                        }
                    }
                }
            }
        }

        if (indexLoading) {
            item { SearchStatus(title = "Loading curriculum index…", message = "Preparing the available syllabus entries.", loading = true) }
        } else if (indexError != null) {
            item {
                SearchStatus(title = "Search unavailable", message = indexError.orEmpty())
                TextButton(onClick = viewModel::refreshIndex) { Text("Retry") }
            }
        } else if (viewModel.hasSearched) {
            if (results.isNotEmpty()) {
                item {
                    Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.SpaceBetween) {
                        Text("${results.size} results", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                        Text("$indexedEntryCount indexed", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                }
                item {
                    Row(Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        (listOf<ResultKind?>(null) + ResultKind.values().toList()).forEach { kind ->
                            FilterChip(
                                selected = activeKind == kind,
                                onClick = { activeKind = kind },
                                label = { Text(kind?.label() ?: "All") },
                            )
                        }
                    }
                }
                if (filtered.isEmpty()) {
                    item { SearchStatus("No results in this group", "Choose another result type or select All.") }
                } else {
                    groups.forEach { (kind, entries) ->
                        item(key = "group-${kind.name}") {
                            Text(kind.label(), style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                        }
                        items(entries, key = { "${it.kind}:${it.unitId}:${it.matchText}" }) { result ->
                            SearchResultCard(
                                result = result,
                                onClick = {
                                    // "<class>:<subject>:<unit>" -> the chapter screen
                                    // (a unit result used to navigate to a dead id).
                                    val parts = result.unitId.split(":")
                                    if (parts.size == 3) onOpenChapter(parts[0], parts[1], parts[2])
                                    else onOpenUnit(result.unitId)
                                },
                            )
                        }
                    }
                }
            } else {
                item {
                    SearchStatus(
                        title = "No matches",
                        message = "Try a shorter or different phrase — for example ‘vectors’, ‘cell division’ or ‘projectile’.",
                    )
                }
            }
        }
    }
}

private fun ResultKind.label(): String = when (this) {
    ResultKind.UNIT -> "Units"
    ResultKind.CHAPTER -> "Chapters"
    ResultKind.TOPIC -> "Topics"
    ResultKind.CONCEPT -> "Concepts"
    ResultKind.EXAMPLE -> "Examples"
    ResultKind.PRACTICAL -> "Practicals"
    ResultKind.NOTE -> "Notes"
}

@Composable
private fun SearchFeatureCard(title: String, subtitle: String, modifier: Modifier = Modifier) {
    Card(modifier, shape = RnShapes.lg, colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant)) {
        Column(Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
            Text(title, style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold)
            Text(subtitle, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
        }
    }
}

@Composable
private fun SearchStatus(title: String, message: String, loading: Boolean = false) {
    if (loading) {
        Column(
            Modifier.fillMaxWidth(),
            verticalArrangement = Arrangement.spacedBy(10.dp),
        ) {
            Text(
                title,
                style = MaterialTheme.typography.titleSmall,
                fontWeight = FontWeight.SemiBold,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
            RnListCardSkeleton(count = 4, showBottomBar = false)
        }
        return
    }
    Card(Modifier.fillMaxWidth(), shape = RnShapes.xl, colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant)) {
        Column(
            Modifier.fillMaxWidth().padding(24.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(6.dp),
        ) {
            Text(title, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold)
            Text(message, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
        }
    }
}

@Composable
private fun SearchResultCard(result: SearchResult, onClick: () -> Unit) {
    Card(
        modifier = Modifier.fillMaxWidth().clickable(onClick = onClick),
        shape = RnShapes.xl,
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        elevation = CardDefaults.cardElevation(defaultElevation = 1.dp),
    ) {
        Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                KindBadge(result.kind)
                Spacer(Modifier.width(8.dp))
                Text(
                    "${result.kind.label().removeSuffix("s")} · ${result.className} · ${result.subjectName} · ${result.unitTitle}",
                    style = MaterialTheme.typography.labelSmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    maxLines = 1,
                )
            }
            Text(
                result.matchText,
                style = MaterialTheme.typography.titleSmall,
                fontWeight = FontWeight.SemiBold,
                maxLines = 2,
                overflow = androidx.compose.ui.text.style.TextOverflow.Ellipsis,
            )
            Text(result.snippet, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant, maxLines = 2)
        }
    }
}

@Composable
private fun KindBadge(kind: ResultKind) {
    Text(
        kind.label().removeSuffix("s"),
        modifier = Modifier
            .background(MaterialTheme.colorScheme.primary.copy(alpha = 0.1f), CircleShape)
            .padding(horizontal = 9.dp, vertical = 4.dp),
        style = MaterialTheme.typography.labelSmall,
        color = MaterialTheme.colorScheme.primary,
        fontWeight = FontWeight.Bold,
    )
}
