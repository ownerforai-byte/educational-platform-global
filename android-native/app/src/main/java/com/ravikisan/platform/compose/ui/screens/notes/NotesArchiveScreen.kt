package com.ravikisan.platform.compose.ui.screens.notes

import androidx.compose.foundation.BorderStroke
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
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.CloudOff
import androidx.compose.material.icons.filled.Science
import androidx.compose.material.icons.filled.Search
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.hilt.navigation.compose.hiltViewModel
import com.ravikisan.platform.compose.ui.components.common.DictionaryBottomSheet
import com.ravikisan.platform.compose.ui.components.common.LearnTealHeader
import com.ravikisan.platform.compose.ui.components.reader.NoteReader
import com.ravikisan.platform.compose.ui.components.reader.NoteSection
import com.ravikisan.platform.compose.ui.theme.RnAccent

/**
 * `/notes` — the searchable notes archive, native counterpart of the website
 * page: banner, practical-lab cross-link, one search box, subject chips and
 * the grouped results, each row opening the note reader (`/notes/view`).
 * Matching the web means: 30 rows per subject then a "more notes" hint, the
 * "No notes match your search" card, and the query result counter.
 */
@Composable
fun NotesArchiveScreen(
    onOpenPractical: () -> Unit = {},
    onOpenPracticalSubject: (String) -> Unit = { onOpenPractical() },
    onOpenSearch: () -> Unit = {},
    modifier: Modifier = Modifier,
    viewModel: NotesArchiveViewModel = hiltViewModel(),
) {
    val state by viewModel.state.collectAsState()
    var showDictionary by remember { mutableStateOf(false) }

    LaunchedEffect(Unit) { viewModel.load() }

    if (showDictionary) {
        DictionaryBottomSheet(onDismiss = { showDictionary = false })
    }

    val reader = state.reader
    Column(modifier = modifier.fillMaxSize()) {
        LearnTealHeader(
            title = "Notes Archive",
            subtitle = "Searchable archive · Imported notes",
            onOpenSearch = onOpenSearch,
            onOpenDictionary = { showDictionary = true },
        )
        when {
            reader != null -> NoteReaderPane(
                reader = reader,
                onBack = viewModel::closeNote,
                modifier = Modifier.weight(1f),
            )
            else -> ArchiveList(
                state = state,
                onQueryChanged = viewModel::onQueryChanged,
                onSubjectSelected = viewModel::onSubjectSelected,
                onOpenNote = viewModel::openNote,
                onLoadMore = viewModel::loadMore,
                onOpenPractical = onOpenPractical,
                onOpenPracticalSubject = onOpenPracticalSubject,
                onRetry = viewModel::load,
                modifier = Modifier.weight(1f),
            )
        }
    }
}

@Composable
private fun NoteReaderPane(reader: ArchiveReader, onBack: () -> Unit, modifier: Modifier = Modifier) {
    LazyColumn(
        modifier = modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
    ) {
        item {
            Row(verticalAlignment = Alignment.CenterVertically) {
                IconButton(onClick = onBack) {
                    Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back to notes")
                }
                Column(Modifier.weight(1f)) {
                    Text(reader.title, style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
                    Text(
                        buildString {
                            append(reader.subject)
                            if (reader.chapter.isNotBlank()) append(" · ${reader.chapter}")
                            append(" · imported note")
                            if (reader.fromCache) append(" · offline copy")
                        },
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                }
            }
            Spacer(Modifier.height(12.dp))
        }
        item {
            NoteReader(
                title = reader.title,
                intro = reader.intro,
                sections = reader.sections.map { NoteSection(it.heading, it.paragraphs) },
            )
        }
    }
}

@Composable
private fun ArchiveList(
    state: NotesArchiveUiState,
    onQueryChanged: (String) -> Unit,
    onSubjectSelected: (String?) -> Unit,
    onOpenNote: (String) -> Unit,
    onLoadMore: () -> Unit,
    onOpenPractical: () -> Unit,
    onOpenPracticalSubject: (String) -> Unit,
    onRetry: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val groups = state.groups

    LazyColumn(
        modifier = modifier.fillMaxSize().background(Color(0xFFF4F7FA)),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        item {
            Surface(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(16.dp),
                color = Color.White,
                border = BorderStroke(1.dp, Color(0xFFE2E8F0)),
            ) {
                Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    Text(
                        "Notes Library",
                        fontSize = 16.sp,
                        fontWeight = FontWeight.Bold,
                        color = Color(0xFF0F172A),
                    )
                    Text(
                        "One searchable archive for imported notes. Each result opens its canonical class, subject, and unit destination.",
                        style = MaterialTheme.typography.bodySmall,
                        color = Color(0xFF475569),
                    )
                }
            }
        }

        item {
            val practicalAccent = RnAccent.emerald
            Surface(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(16.dp),
                color = Color(0xFFECFDF5),
                border = BorderStroke(1.dp, practicalAccent.copy(alpha = 0.35f)),
            ) {
                Column(Modifier.padding(16.dp)) {
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        Icon(
                            Icons.Filled.Science,
                            contentDescription = null,
                            tint = practicalAccent,
                            modifier = Modifier.size(16.dp),
                        )
                        Text(
                            "Hands-On Science Practicals & Viva Voce",
                            style = MaterialTheme.typography.labelSmall,
                            fontWeight = FontWeight.Bold,
                            color = practicalAccent,
                        )
                    }
                    Spacer(Modifier.height(6.dp))
                    Text(
                        "Complete NEB Practical Lab Manuals & Videos",
                        fontSize = 14.5.sp,
                        fontWeight = FontWeight.Bold,
                        color = Color(0xFF0F172A),
                    )
                    Spacer(Modifier.height(4.dp))
                    Text(
                        "Physics, Chemistry, or Biology practical experiments with observation sheets and viva Q&As.",
                        style = MaterialTheme.typography.bodySmall,
                        color = Color(0xFF475569),
                    )
                    Spacer(Modifier.height(10.dp))
                    Row(
                        modifier = Modifier.horizontalScroll(rememberScrollState()),
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                    ) {
                        FilterChip(label = "Physics Practical", selected = false, onClick = { onOpenPracticalSubject("physics") })
                        FilterChip(label = "Chemistry Practical", selected = false, onClick = { onOpenPracticalSubject("chemistry") })
                        FilterChip(label = "Biology Practical", selected = false, onClick = { onOpenPracticalSubject("biology") })
                    }
                    Spacer(Modifier.height(10.dp))
                    Button(
                        onClick = onOpenPractical,
                        shape = RoundedCornerShape(12.dp),
                        colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF0B6B8A)),
                    ) {
                        Text("Open Practical Hub", fontSize = 13.sp, fontWeight = FontWeight.SemiBold)
                    }
                }
            }
        }

        item {
            OutlinedTextField(
                value = state.query,
                onValueChange = onQueryChanged,
                modifier = Modifier.fillMaxWidth(),
                singleLine = true,
                shape = RoundedCornerShape(14.dp),
                leadingIcon = {
                    Icon(Icons.Filled.Search, contentDescription = null, tint = Color(0xFF64748B), modifier = Modifier.size(20.dp))
                },
                placeholder = { Text("Search notes by title, subject, or unit…", color = Color(0xFF94A3B8)) },
                colors = OutlinedTextFieldDefaults.colors(
                    focusedContainerColor = Color.White,
                    unfocusedContainerColor = Color.White,
                    focusedBorderColor = Color(0xFF0B6B8A),
                    unfocusedBorderColor = Color(0xFFE2E8F0),
                ),
                keyboardOptions = KeyboardOptions(imeAction = ImeAction.Search),
                keyboardActions = KeyboardActions(onSearch = { }),
            )
        }

        item {
            Row(
                modifier = Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()),
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                FilterChip(
                    label = "All Subjects",
                    selected = state.activeSubject == null,
                    onClick = { onSubjectSelected(null) },
                )
                state.subjectChips.forEach { (subject, count) ->
                    FilterChip(
                        label = "${subject.replaceFirstChar { it.uppercase() }} ($count)",
                        selected = state.activeSubject == subject,
                        onClick = {
                            onSubjectSelected(if (state.activeSubject == subject) null else subject)
                        },
                    )
                }
            }
            if (state.query.isNotBlank()) {
                Text(
                    "${state.resultCount} result${if (state.resultCount == 1) "" else "s"}",
                    style = MaterialTheme.typography.labelSmall,
                    color = Color(0xFF64748B),
                    modifier = Modifier.padding(top = 6.dp),
                )
            }
        }

        state.error?.let { message ->
            item {
                Column {
                    Text(message, style = MaterialTheme.typography.titleSmall, color = MaterialTheme.colorScheme.error)
                    TextButton(onClick = onRetry) { Text("Retry") }
                }
            }
        }

        if (state.loading) {
            item { Text("Loading notes…", style = MaterialTheme.typography.bodyMedium) }
        }

        if (state.fromCache) {
            item {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Icon(
                        Icons.Filled.CloudOff,
                        contentDescription = null,
                        tint = MaterialTheme.colorScheme.onSurfaceVariant,
                        modifier = Modifier.height(16.dp),
                    )
                    Text(
                        "  Offline — showing saved archive",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                }
            }
        }

        item(key = "materials-ad") {
            com.ravikisan.platform.compose.ui.components.ads.BannerAd()
        }

        if (!state.loading && groups.isEmpty()) {
            item {
                Surface(
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(16.dp),
                    color = Color.White,
                    border = BorderStroke(1.dp, Color(0xFFE2E8F0)),
                ) {
                    Text(
                        "No notes match your search. Try another keyword or subject filter.",
                        style = MaterialTheme.typography.bodySmall,
                        color = Color(0xFF64748B),
                        modifier = Modifier.padding(24.dp),
                    )
                }
            }
        }

        groups.forEach { group ->
            item(key = "subject:${group.subject}") {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text(
                        group.subject.replaceFirstChar { it.uppercase() },
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.SemiBold,
                    )
                    Text(
                        "  (${group.total} note${if (group.total == 1) "" else "s"})",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                }
            }
            items(group.notes, key = { "note:${it.id}" }) { note ->
                NoteCard(note = note, onClick = { onOpenNote(note.id) })
            }
            if (group.hidden > 0) {
                item {
                    Text(
                        "+ ${group.hidden} more notes in ${group.subject}. Refine your search query to see specific topics.",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                }
            }
        }

        if (!state.endReached) {
            item {
                if (state.loadingMore) {
                    Text("Loading more notes…", style = MaterialTheme.typography.bodySmall)
                } else {
                    TextButton(onClick = onLoadMore) { Text("Load more notes") }
                }
            }
        }
    }
}

@Composable
private fun FilterChip(label: String, selected: Boolean, onClick: () -> Unit) {
    Surface(
        onClick = onClick,
        shape = CircleShape,
        color = if (selected) Color(0xFF0B6B8A) else Color.White,
        border = BorderStroke(1.dp, if (selected) Color(0xFF0B6B8A) else Color(0xFFE2E8F0)),
    ) {
        Text(
            text = label,
            fontSize = 12.sp,
            fontWeight = FontWeight.SemiBold,
            color = if (selected) Color.White else Color(0xFF334155),
            modifier = Modifier.padding(horizontal = 12.dp, vertical = 7.dp),
        )
    }
}

@Composable
private fun NoteCard(note: ArchiveNote, onClick: () -> Unit) {
    Surface(
        onClick = onClick,
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(16.dp),
        color = Color.White,
        border = BorderStroke(1.dp, Color(0xFFE2E8F0)),
    ) {
        Column(Modifier.padding(14.dp)) {
            Text(
                note.title,
                fontSize = 14.5.sp,
                fontWeight = FontWeight.SemiBold,
                color = Color(0xFF0F172A),
            )
            if (note.chapter.isNotBlank()) {
                Text(
                    "Unit: ${note.chapter}",
                    fontSize = 12.sp,
                    color = Color(0xFF64748B),
                    modifier = Modifier.padding(top = 2.dp),
                )
            }
            Spacer(Modifier.height(8.dp))
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Surface(shape = CircleShape, color = Color(0xFFF1F5F9)) {
                    Text(
                        "R-EXPORT",
                        fontSize = 10.sp,
                        fontWeight = FontWeight.Bold,
                        color = Color(0xFF475569),
                        modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp),
                    )
                }
                Text(
                    "Read →",
                    fontSize = 12.sp,
                    fontWeight = FontWeight.Bold,
                    color = Color(0xFF0B6B8A),
                )
            }
        }
    }
}
