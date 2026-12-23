package com.ravikisan.platform.compose.ui.screens.search

import androidx.activity.compose.BackHandler
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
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
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.AutoAwesome
import androidx.compose.material.icons.rounded.BookmarkBorder
import androidx.compose.material.icons.rounded.Clear
import androidx.compose.material.icons.rounded.Description
import androidx.compose.material.icons.rounded.MenuBook
import androidx.compose.material.icons.rounded.Search
import androidx.compose.material3.FilterChip
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.hilt.navigation.compose.hiltViewModel
import com.ravikisan.platform.compose.data.search.InstantItemKind
import com.ravikisan.platform.compose.data.search.InstantSearchEngine
import com.ravikisan.platform.compose.data.search.InstantSearchHit
import com.ravikisan.platform.compose.ui.components.common.RnErrorStateCard

private val searchExamples = listOf("Bi", "Newton", "Cell", "Organic", "Integration", "Optics")

private data class KindStyle(
    val icon: ImageVector,
    val circleBg: Color,
    val iconTint: Color,
    val pillBg: Color,
    val pillFg: Color,
)

private fun styleForKind(kind: InstantItemKind): KindStyle = when (kind) {
    InstantItemKind.CHAPTER -> KindStyle(
        icon = Icons.Rounded.BookmarkBorder,
        circleBg = Color(0xFFFEF3C7),
        iconTint = Color(0xFFD97706),
        pillBg = Color(0xFFFEF3C7),
        pillFg = Color(0xFFB45309),
    )
    InstantItemKind.TOPIC -> KindStyle(
        icon = Icons.Rounded.Description,
        circleBg = Color(0xFFDCFCE7),
        iconTint = Color(0xFF16A34A),
        pillBg = Color(0xFFDCFCE7),
        pillFg = Color(0xFF15803D),
    )
    InstantItemKind.CONCEPT -> KindStyle(
        icon = Icons.Rounded.AutoAwesome,
        circleBg = Color(0xFFE0F2FE),
        iconTint = Color(0xFF0284C7),
        pillBg = Color(0xFFE0F2FE),
        pillFg = Color(0xFF0369A1),
    )
    InstantItemKind.SUBJECT -> KindStyle(
        icon = Icons.Rounded.MenuBook,
        circleBg = Color(0xFFCCFBF1),
        iconTint = Color(0xFF0F766E),
        pillBg = Color(0xFFCCFBF1),
        pillFg = Color(0xFF0F766E),
    )
}

/**
 * Instant curriculum search powered by [InstantSearchEngine] (pre-warmed from
 * bundled `syllabus-tree.json` for < 2ms offline & online results from 1–2 chars)
 * plus live backend fallback via [SearchViewModel].
 */
@Composable
fun SearchScreen(
    onOpenUnit: (unitId: String) -> Unit = {},
    onOpenChapter: (classSlug: String, subjectSlug: String, unitSlug: String) -> Unit = { _, _, _ -> },
    viewModel: SearchViewModel = hiltViewModel(),
    onPapers: (String) -> Unit = {},
) {
    val context = LocalContext.current
    val query by viewModel.query.collectAsState()
    val indexReady by InstantSearchEngine.ready.collectAsState()
    val indexError by viewModel.indexError.collectAsState()
    var activeKind by remember { mutableStateOf<InstantItemKind?>(null) }

    LaunchedEffect(Unit) {
        InstantSearchEngine.warmUp(context)
    }

    BackHandler(enabled = activeKind != null || query.isNotEmpty()) {
        if (activeKind != null) activeKind = null else viewModel.clear()
    }

    val instantHits = remember(query, indexReady, activeKind) {
        if (query.trim().isEmpty()) emptyList()
        else {
            val raw = InstantSearchEngine.search(query, limit = 40)
            if (activeKind == null) raw else raw.filter { it.kind == activeKind }
        }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background)
            .padding(horizontal = 16.dp),
    ) {
        Spacer(Modifier.height(14.dp))

        // Crisp focused instant search box matching the reference screenshot
        OutlinedTextField(
            value = query,
            onValueChange = {
                viewModel.onQueryChanged(it)
            },
            modifier = Modifier.fillMaxWidth(),
            placeholder = { Text("Search chapters, topics, concepts…") },
            leadingIcon = {
                Icon(
                    imageVector = Icons.Rounded.Search,
                    contentDescription = null,
                    tint = Color(0xFF0E6F95),
                )
            },
            trailingIcon = {
                if (query.isNotEmpty()) {
                    IconButton(onClick = { activeKind = null; viewModel.clear() }) {
                        Icon(Icons.Rounded.Clear, contentDescription = "Clear search")
                    }
                }
            },
            singleLine = true,
            shape = RoundedCornerShape(16.dp),
            colors = OutlinedTextFieldDefaults.colors(
                focusedContainerColor = MaterialTheme.colorScheme.surface,
                unfocusedContainerColor = MaterialTheme.colorScheme.surface,
                focusedBorderColor = Color(0xFF2563EB),
                unfocusedBorderColor = Color(0xFFCBD5E1),
            ),
        )

        Spacer(Modifier.height(10.dp))

        // Quick type filter pills
        if (query.trim().isNotEmpty()) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .horizontalScroll(rememberScrollState()),
                horizontalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                FilterChip(
                    selected = activeKind == null,
                    onClick = { activeKind = null },
                    label = { Text("All") },
                )
                FilterChip(false, { onPapers(query) }, label = { Text("Past papers") })
                InstantItemKind.values().forEach { kind ->
                    FilterChip(
                        selected = activeKind == kind,
                        onClick = { activeKind = if (activeKind == kind) null else kind },
                        label = { Text(kind.label) },
                    )
                }
            }
            Spacer(Modifier.height(8.dp))
        }

        if (query.trim().isEmpty()) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(top = 18.dp),
                verticalArrangement = Arrangement.spacedBy(10.dp),
            ) {
                Text(
                    text = "Instant Search",
                    style = MaterialTheme.typography.titleMedium,
                    fontWeight = FontWeight.Bold,
                )
                Text(
                    text = "Type even 2 letters (e.g. \"Bi\") to jump straight to any chapter, topic, or concept — works offline too.",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .horizontalScroll(rememberScrollState()),
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    searchExamples.forEach { example ->
                        FilterChip(
                            selected = false,
                            onClick = {
                                activeKind = null
                                viewModel.onQueryChanged(example)
                            },
                            label = { Text(example) },
                        )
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
        } else if (instantHits.isEmpty()) {
            Surface(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(top = 12.dp),
                shape = RoundedCornerShape(16.dp),
                color = MaterialTheme.colorScheme.surface,
                border = BorderStroke(1.dp, Color(0xFFE2E8F0)),
            ) {
                Column(modifier = Modifier.padding(24.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    Text("No matches for \"$query\"", style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold)
                    Text(
                        "Try a shorter keyword or switch the filter above to All.",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                }
            }
        } else {
            // Instant elevated dropdown card list matching reference screenshot 5
            Surface(
                modifier = Modifier
                    .fillMaxWidth()
                    .weight(1f)
                    .padding(bottom = 16.dp),
                shape = RoundedCornerShape(18.dp),
                color = MaterialTheme.colorScheme.surface,
                border = BorderStroke(1.dp, Color(0xFFE2E8F0)),
                shadowElevation = 4.dp,
            ) {
                LazyColumn(
                    contentPadding = PaddingValues(vertical = 4.dp),
                ) {
                    items(instantHits, key = { it.id }) { hit ->
                        InstantSearchRow(
                            hit = hit,
                            onClick = {
                                if (hit.unitSlug.isNotBlank()) {
                                    onOpenChapter(hit.classSlug, hit.subjectSlug, hit.unitSlug)
                                } else {
                                    onOpenUnit("${hit.classSlug}:${hit.subjectSlug}")
                                }
                            },
                        )
                        HorizontalDivider(
                            color = Color(0xFFF1F5F9),
                            modifier = Modifier.padding(start = 64.dp, end = 14.dp),
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun InstantSearchRow(
    hit: InstantSearchHit,
    onClick: () -> Unit,
) {
    val style = styleForKind(hit.kind)
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .clickable(onClick = onClick)
            .padding(horizontal = 14.dp, vertical = 12.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        Box(
            modifier = Modifier
                .size(40.dp)
                .clip(CircleShape)
                .background(style.circleBg),
            contentAlignment = Alignment.Center,
        ) {
            Icon(
                imageVector = style.icon,
                contentDescription = null,
                tint = style.iconTint,
                modifier = Modifier.size(19.dp),
            )
        }
        Column(
            modifier = Modifier.weight(1f),
            verticalArrangement = Arrangement.spacedBy(2.dp),
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                Text(
                    text = hit.title,
                    style = MaterialTheme.typography.bodyMedium.copy(
                        fontSize = 14.5.sp,
                        fontWeight = FontWeight.Bold,
                    ),
                    color = MaterialTheme.colorScheme.onSurface,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                    modifier = Modifier.weight(1f),
                )
                Surface(
                    shape = RoundedCornerShape(999.dp),
                    color = style.pillBg,
                ) {
                    Text(
                        text = hit.kind.label,
                        color = style.pillFg,
                        style = MaterialTheme.typography.labelSmall.copy(
                            fontSize = 11.sp,
                            fontWeight = FontWeight.Bold,
                        ),
                        maxLines = 1,
                        modifier = Modifier.padding(horizontal = 8.dp, vertical = 2.dp),
                    )
                }
            }
            Text(
                text = hit.breadcrumb,
                style = MaterialTheme.typography.bodySmall.copy(fontSize = 12.sp),
                color = MaterialTheme.colorScheme.onSurfaceVariant,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
            )
        }
    }
}
