package com.ravikisan.platform.compose.ui.screens.mynotes

import android.app.Activity
import android.content.Intent
import android.speech.RecognizerIntent
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.automirrored.filled.Redo
import androidx.compose.material.icons.automirrored.filled.Sort
import androidx.compose.material.icons.automirrored.filled.Undo
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material.icons.filled.Bookmark
import androidx.compose.material.icons.filled.Check
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.Delete
import androidx.compose.material.icons.filled.Edit
import androidx.compose.material.icons.filled.FilterList
import androidx.compose.material.icons.filled.Mic
import androidx.compose.material.icons.filled.Search
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.ExtendedFloatingActionButton
import androidx.compose.material3.FilterChip
import androidx.compose.material3.FilterChipDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.TopAppBar
import androidx.compose.material3.TopAppBarDefaults
import com.ravikisan.platform.compose.ui.components.common.DiscardChangesDialog
import com.ravikisan.platform.compose.ui.components.common.showEditFeedback
import androidx.compose.runtime.Composable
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
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.hilt.navigation.compose.hiltViewModel
import com.ravikisan.platform.compose.core.logic.PersonalNote

// ── Note colour palette (matches the image colour dots) ──────────────────────
val NOTE_COLORS = listOf(
    Color.White,
    Color(0xFFFFF9C4), // yellow
    Color(0xFFF48FB1), // pink
    Color(0xFFA5D6A7), // green
    Color(0xFF90CAF9), // blue
    Color(0xFFCE93D8), // purple
    Color(0xFFFFCC80), // orange
    Color(0xFF80DEEA), // cyan
    Color(0xFF263238), // dark
)

// ── Note type tabs (matches image: All / Chapter N... / Personal) ─────────────
enum class NoteType { ALL, CHAPTER, PERSONAL }

/**
 * My Notes — redesigned to match the image:
 *   • Top bar with note count + "Last edited" sort indicator
 *   • Type tabs: All / Chapter Notes / Personal
 *   • Search bar
 *   • Colour filter dots row
 *   • LazyColumn of note cards
 *   • + New note FAB (teal, bottom-right)
 *   • Full editor screen with formatting toolbar, voice input, AI enhancer
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun MyNotesScreen(
    viewModel: MyNotesViewModel = hiltViewModel(),
    onBack: () -> Unit = {},
) {
    val state by viewModel.state.collectAsState()
    var showEditor by rememberSaveable { mutableStateOf(false) }
    // Restore the original identity along with the draft after a rotation.
    // A restored edit must never turn into an unrelated new note.
    val noteSaver = remember {
        androidx.compose.runtime.saveable.listSaver<PersonalNote?, String>(
            save = { note -> note?.let { listOf(it.id, it.title, it.body, it.quote, it.subjectKey, it.createdAt, it.updatedAt) }.orEmpty() },
            restore = { if (it.isEmpty()) null else PersonalNote(it[0], it[1], it[2], it[3], it[4], it[5], it[6]) },
        )
    }
    var editingNote by rememberSaveable(stateSaver = noteSaver) { mutableStateOf<PersonalNote?>(null) }

    AnimatedContent(targetState = showEditor) { inEditor ->
        if (inEditor) {
            NoteEditorScreen(
                note = editingNote,
                state = state,
                viewModel = viewModel,
                onBack = {
                    showEditor = false
                    editingNote = null
                },
            )
        } else {
            NotesListScreen(
                state = state,
                viewModel = viewModel,
                onBack = onBack,
                onNewNote = { showEditor = true; editingNote = null },
                onEditNote = { note -> editingNote = note; showEditor = true },
            )
        }
    }
}

// ── Notes list screen ─────────────────────────────────────────────────────────

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun NotesListScreen(
    state: MyNotesUiState,
    viewModel: MyNotesViewModel,
    onBack: () -> Unit,
    onNewNote: () -> Unit,
    onEditNote: (PersonalNote) -> Unit,
) {
    var typeTab by rememberSaveable { mutableStateOf(NoteType.ALL) }
    var selectedColor by rememberSaveable { mutableStateOf<Int?>(null) } // index into NOTE_COLORS

    val filteredNotes = state.shown.filter { note ->
        // Type filter
        val typeOk = when (typeTab) {
            NoteType.ALL -> true
            NoteType.CHAPTER -> note.subjectKey.isNotEmpty()
            NoteType.PERSONAL -> note.subjectKey.isEmpty()
        }
        // Colour filter (stored as hex string in body prefix "__color:#RRGGBB\n")
        val colorOk = if (selectedColor == null) true else {
            val hex = noteColorHex(NOTE_COLORS[selectedColor!!])
            note.body.startsWith("__color:$hex")
        }
        typeOk && colorOk
    }

    var deleteTarget by remember { mutableStateOf<PersonalNote?>(null) }

    Scaffold(
        topBar = {
            TopAppBar(
                title = {
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        Text("My Notes", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                        if (state.notes.isNotEmpty()) {
                            Surface(
                                color = MaterialTheme.colorScheme.primary,
                                shape = CircleShape,
                            ) {
                                Text(
                                    "${state.notes.size}",
                                    modifier = Modifier.padding(horizontal = 7.dp, vertical = 2.dp),
                                    style = MaterialTheme.typography.labelSmall,
                                    color = Color.White,
                                    fontWeight = FontWeight.Bold,
                                )
                            }
                        }
                    }
                },
                navigationIcon = {
                    IconButton(onClick = onBack) {
                        Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back")
                    }
                },
                actions = {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(2.dp),
                    ) {
                        Icon(
                            Icons.AutoMirrored.Filled.Sort,
                            contentDescription = null,
                            modifier = Modifier.size(16.dp),
                            tint = MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                        Text(
                            "Last edited",
                            style = MaterialTheme.typography.labelSmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                        Spacer(Modifier.width(8.dp))
                    }
                },
                colors = TopAppBarDefaults.topAppBarColors(
                    containerColor = MaterialTheme.colorScheme.surface,
                ),
            )
        },
        floatingActionButton = {
            ExtendedFloatingActionButton(
                onClick = onNewNote,
                icon = { Icon(Icons.Filled.Add, contentDescription = null) },
                text = { Text("New note", fontWeight = FontWeight.SemiBold) },
                containerColor = Color(0xFF006A6A),
                contentColor = Color.White,
            )
        },
        containerColor = MaterialTheme.colorScheme.surface,
    ) { inner ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(inner),
        ) {
            // ── Type tabs ────────────────────────────────────────────────────
            LazyRow(
                contentPadding = PaddingValues(horizontal = 12.dp, vertical = 8.dp),
                horizontalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                item {
                    TypeChip(
                        label = "All",
                        selected = typeTab == NoteType.ALL,
                        onClick = { typeTab = NoteType.ALL },
                        icon = { Icon(Icons.Filled.FilterList, contentDescription = null, modifier = Modifier.size(14.dp)) },
                    )
                }
                item {
                    TypeChip(
                        label = "Chapter N...",
                        selected = typeTab == NoteType.CHAPTER,
                        onClick = { typeTab = NoteType.CHAPTER },
                        icon = { Icon(Icons.Filled.Bookmark, contentDescription = null, modifier = Modifier.size(14.dp)) },
                    )
                }
                item {
                    TypeChip(
                        label = "Personal",
                        selected = typeTab == NoteType.PERSONAL,
                        onClick = { typeTab = NoteType.PERSONAL },
                        icon = { Icon(Icons.Filled.Edit, contentDescription = null, modifier = Modifier.size(14.dp)) },
                    )
                }
            }

            // ── Search bar ───────────────────────────────────────────────────
            OutlinedTextField(
                value = state.query,
                onValueChange = viewModel::onQueryChanged,
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 12.dp, vertical = 4.dp),
                placeholder = { Text("Search notes", color = MaterialTheme.colorScheme.onSurfaceVariant) },
                leadingIcon = {
                    Icon(Icons.Filled.Search, contentDescription = null, tint = MaterialTheme.colorScheme.onSurfaceVariant)
                },
                trailingIcon = {
                    if (state.query.isNotEmpty()) {
                        IconButton(onClick = { viewModel.onQueryChanged("") }) {
                            Icon(Icons.Filled.Close, contentDescription = "Clear")
                        }
                    }
                },
                singleLine = true,
                shape = RoundedCornerShape(12.dp),
                colors = OutlinedTextFieldDefaults.colors(
                    unfocusedContainerColor = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.4f),
                    focusedContainerColor = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.4f),
                    unfocusedBorderColor = Color.Transparent,
                    focusedBorderColor = MaterialTheme.colorScheme.primary.copy(alpha = 0.5f),
                ),
            )

            Spacer(Modifier.height(4.dp))

            // ── Colour dot row ───────────────────────────────────────────────
            LazyRow(
                contentPadding = PaddingValues(horizontal = 12.dp, vertical = 6.dp),
                horizontalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                item {
                    ColorDot(
                        color = null,
                        label = "All",
                        selected = selectedColor == null,
                        onClick = { selectedColor = null },
                    )
                }
                items(NOTE_COLORS.size) { idx ->
                    ColorDot(
                        color = NOTE_COLORS[idx],
                        label = null,
                        selected = selectedColor == idx,
                        onClick = { selectedColor = if (selectedColor == idx) null else idx },
                    )
                }
            }

            // ── Notes list / empty state ─────────────────────────────────────
            if (filteredNotes.isEmpty()) {
                Box(
                    modifier = Modifier
                        .weight(1f)
                        .fillMaxWidth(),
                    contentAlignment = Alignment.Center,
                ) {
                    Column(
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.spacedBy(8.dp),
                    ) {
                        // Broken search icon — matches image
                        Icon(
                            imageVector = Icons.Filled.Search,
                            contentDescription = null,
                            modifier = Modifier.size(56.dp),
                            tint = MaterialTheme.colorScheme.onSurfaceVariant.copy(alpha = 0.4f),
                        )
                        Text(
                            "No notes found",
                            style = MaterialTheme.typography.titleMedium,
                            fontWeight = FontWeight.SemiBold,
                            color = MaterialTheme.colorScheme.onSurface,
                        )
                        Text(
                            if (state.query.isNotEmpty() || selectedColor != null)
                                "Try a different search term or clear the filters"
                            else
                                "Tap + New note to create your first note",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                    }
                }
            } else {
                LazyColumn(
                    modifier = Modifier.weight(1f),
                    contentPadding = PaddingValues(horizontal = 12.dp, vertical = 8.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp),
                ) {
                    items(filteredNotes, key = { it.id }) { note ->
                        NoteCard(
                            note = note,
                            subjectName = note.subjectKey.takeIf { it.isNotEmpty() }
                                ?.let { viewModel.subjectName(it) },
                            onEdit = { onEditNote(note) },
                            onDelete = { deleteTarget = note },
                        )
                    }
                    item { Spacer(Modifier.height(72.dp)) } // FAB clearance
                }
            }
        }
    }

    // Delete confirmation dialog
    deleteTarget?.let { note ->
        AlertDialog(
            onDismissRequest = { deleteTarget = null },
            title = { Text("Delete note?") },
            text = { Text("\"${note.title.ifBlank { "Untitled" }}\" will be permanently deleted.") },
            confirmButton = {
                TextButton(
                    onClick = {
                        viewModel.deleteNote(note.id)
                        deleteTarget = null
                    },
                ) { Text("Delete", color = MaterialTheme.colorScheme.error) }
            },
            dismissButton = {
                TextButton(onClick = { deleteTarget = null }) { Text("Cancel") }
            },
        )
    }
}

// ── Note Editor screen ────────────────────────────────────────────────────────

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun NoteEditorScreen(
    note: PersonalNote?,
    state: MyNotesUiState,
    viewModel: MyNotesViewModel,
    onBack: () -> Unit,
) {
    val context = LocalContext.current
    val isEditing = note != null

    var title by rememberSaveable(note?.id) { mutableStateOf(note?.title ?: "") }
    var body by rememberSaveable(note?.id) {
        // Strip the __color: prefix when editing
        val raw = note?.body ?: ""
        mutableStateOf(if (raw.startsWith("__color:")) raw.substringAfter("\n") else raw)
    }
    var tag by rememberSaveable(note?.id) { mutableStateOf(note?.quote ?: "") }
    var selectedColorIdx by rememberSaveable(note?.id) {
        val raw = note?.body ?: ""
        val hex = if (raw.startsWith("__color:")) raw.substringAfter("__color:").substringBefore("\n") else null
        mutableStateOf(NOTE_COLORS.indexOfFirst { noteColorHex(it) == hex }.takeIf { it >= 0 })
    }
    var showPreview by rememberSaveable { mutableStateOf(false) }
    var showColorPicker by rememberSaveable { mutableStateOf(false) }
    var discardPrompt by rememberSaveable { mutableStateOf(false) }
    val leaveEditor: () -> Unit = {
        val prefix = selectedColorIdx?.let { "__color:${noteColorHex(NOTE_COLORS[it])}\n" }.orEmpty()
        when {
            state.saving -> Unit
            showColorPicker -> showColorPicker = false
            showPreview -> showPreview = false
            title != note?.title.orEmpty() || tag != note?.quote.orEmpty() ||
                prefix + body != note?.body.orEmpty() -> discardPrompt = true
            else -> onBack()
        }
    }
    androidx.activity.compose.BackHandler(onBack = leaveEditor)
    if (discardPrompt) {
        DiscardChangesDialog({ discardPrompt = false }) {
            discardPrompt = false
            viewModel.cancelEditing()
            context.showEditFeedback("Changes discarded")
            onBack()
        }
    }
    androidx.compose.runtime.LaunchedEffect(state.saveConfirmed, state.error) {
        if (state.saveConfirmed) {
            viewModel.acknowledgeSave()
            context.showEditFeedback("Saved on this device")
            onBack()
        } else state.error?.let {
            context.showEditFeedback(it)
            if (state.accountChanged) {
                viewModel.acknowledgeSave()
                onBack()
            }
        }
    }
    var error by remember { mutableStateOf<String?>(null) }

    // Voice input launcher
    val voiceLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.StartActivityForResult(),
    ) { result ->
        if (result.resultCode == Activity.RESULT_OK) {
            val words = result.data
                ?.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS)
                ?.firstOrNull() ?: return@rememberLauncherForActivityResult
            body = if (body.isNotEmpty() && !body.endsWith(" ") && !body.endsWith("\n")) "$body $words" else "$body$words"
        }
    }

    val undoStack = remember { androidx.compose.runtime.mutableStateListOf<String>() }
    val redoStack = remember { androidx.compose.runtime.mutableStateListOf<String>() }
    val applyBodyEdit: (String) -> Unit = { next ->
        if (next != body) {
            undoStack.add(body)
            if (undoStack.size > 40) undoStack.removeAt(0)
            redoStack.clear()
            body = next
        }
    }

    val selectedColor = selectedColorIdx?.let { NOTE_COLORS[it] }
    val isDarkCard = selectedColor == Color(0xFF263238)
    val cardBg = selectedColor ?: MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.35f)
    val editorInk = if (isDarkCard) Color.White else MaterialTheme.colorScheme.onSurface
    val editorHint = if (isDarkCard) Color.White.copy(alpha = 0.55f) else MaterialTheme.colorScheme.onSurfaceVariant.copy(alpha = 0.5f)

    Scaffold(
        topBar = {
            TopAppBar(
                title = {},
                navigationIcon = {
                    IconButton(onClick = leaveEditor) {
                        Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back")
                    }
                },
                actions = {
                    // Preview toggle
                    TextButton(onClick = { showPreview = !showPreview }) {
                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                            Icon(
                                imageVector = if (showPreview) Icons.Filled.Edit else Icons.Filled.Bookmark,
                                contentDescription = null,
                                modifier = Modifier.size(16.dp),
                            )
                            Text(if (showPreview) "Edit" else "Preview")
                        }
                    }
                    // AI enhancer button
                    IconButton(
                        enabled = !state.enhancing && body.isNotBlank(),
                        onClick = { viewModel.enhanceWithAi(title, body) { applyBodyEdit(it) } },
                    ) {
                        if (state.enhancing) {
                            androidx.compose.material3.CircularProgressIndicator(
                                modifier = Modifier.size(18.dp),
                                strokeWidth = 2.dp,
                            )
                        } else {
                            Icon(Icons.Filled.AutoAwesome, contentDescription = "AI Enhance", tint = MaterialTheme.colorScheme.primary)
                        }
                    }
                    // Colour picker
                    IconButton(onClick = { showColorPicker = !showColorPicker }) {
                        Box(
                            modifier = Modifier
                                .size(22.dp)
                                .clip(CircleShape)
                                .background(
                                    selectedColorIdx?.let { NOTE_COLORS[it] }
                                        ?: MaterialTheme.colorScheme.onSurfaceVariant.copy(alpha = 0.3f),
                                )
                                .border(1.5.dp, MaterialTheme.colorScheme.outlineVariant, CircleShape),
                        )
                    }
                    if (state.saving) Text("Saving…", style = MaterialTheme.typography.labelMedium)
                    IconButton(enabled = !state.saving, onClick = {
                        error = null
                        val effectiveTitle = title.trim().ifBlank {
                            body.trim().lineSequence().firstOrNull()?.take(60)?.trim().orEmpty()
                        }
                        if (effectiveTitle.isBlank() && body.isBlank()) {
                            error = "Write a title or note first"
                            context.showEditFeedback("Write a title or note first")
                            return@IconButton
                        }
                        val colorPrefix = selectedColorIdx?.let { "__color:${noteColorHex(NOTE_COLORS[it])}\n" } ?: ""
                        val finalBody = "$colorPrefix$body"
                        val now = java.time.Instant.now()
                        if (isEditing && note != null) {
                            viewModel.startEditing(note)
                            viewModel.onDraftChanged(
                                com.ravikisan.platform.compose.core.logic.NoteDraft(
                                    title = effectiveTitle,
                                    body = finalBody,
                                    quote = tag,
                                    subjectKey = note.subjectKey,
                                ),
                            )
                        } else {
                            viewModel.cancelEditing()
                            viewModel.onDraftChanged(
                                com.ravikisan.platform.compose.core.logic.NoteDraft(
                                    title = effectiveTitle,
                                    body = finalBody,
                                    quote = tag,
                                ),
                            )
                        }
                        viewModel.saveDraft(now.toString(), now.toEpochMilli())
                    }) {
                        Icon(
                            imageVector = Icons.Filled.Check,
                            contentDescription = "Save",
                            tint = MaterialTheme.colorScheme.primary,
                        )
                    }
                },
                colors = TopAppBarDefaults.topAppBarColors(containerColor = MaterialTheme.colorScheme.surface),
            )
        },
    ) { inner ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(inner).imePadding(),
        ) {
            // Colour picker row (animated)
            AnimatedVisibility(visible = showColorPicker) {
                LazyRow(
                    contentPadding = PaddingValues(horizontal = 12.dp, vertical = 8.dp),
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    item {
                        ColorDot(
                            color = null, label = "None",
                            selected = selectedColorIdx == null,
                            onClick = { selectedColorIdx = null; showColorPicker = false },
                        )
                    }
                    items(NOTE_COLORS.size) { idx ->
                        ColorDot(
                            color = NOTE_COLORS[idx], label = null,
                            selected = selectedColorIdx == idx,
                            onClick = { selectedColorIdx = idx; showColorPicker = false },
                        )
                    }
                }
            }

            // ── Formatting toolbar ───────────────────────────────────────────
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.4f))
                    .horizontalScroll(rememberScrollState())
                    .padding(horizontal = 8.dp, vertical = 6.dp),
                horizontalArrangement = Arrangement.spacedBy(4.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                FormatButton("B", bold = true) { applyBodyEdit("$body**text**") }
                FormatButton("I", italic = true) { applyBodyEdit("${body}_text_") }
                FormatButton("T") { applyBodyEdit("$body## Heading\n") }
                FormatButton("≡") { applyBodyEdit("$body\n- item\n") }
                FormatButton("≔") { applyBodyEdit("$body\n1. item\n") }
                FormatButton("❝") { applyBodyEdit("$body\n> quote\n") }
                FormatButton("<>") { applyBodyEdit("$body`code`") }
                FormatButton("Σ") { applyBodyEdit("$body\$formula\$") }
                // Voice input
                IconButton(
                    onClick = {
                        val intent = Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).apply {
                            putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
                            putExtra(RecognizerIntent.EXTRA_PROMPT, "Speak your note…")
                        }
                        runCatching { voiceLauncher.launch(intent) }.onFailure {
                            error = "Voice input is not available on this device."
                        }
                    },
                    modifier = Modifier.size(32.dp),
                ) {
                    Icon(
                        Icons.Filled.Mic,
                        contentDescription = "Voice input",
                        tint = Color(0xFF006A6A),
                        modifier = Modifier.size(18.dp),
                    )
                }
                // AI enhancer in toolbar
                IconButton(
                    enabled = !state.enhancing && body.isNotBlank(),
                    onClick = { viewModel.enhanceWithAi(title, body) { applyBodyEdit(it) } },
                    modifier = Modifier.size(32.dp),
                ) {
                    Icon(
                        Icons.Filled.AutoAwesome,
                        contentDescription = "Enhance note",
                        tint = MaterialTheme.colorScheme.primary,
                        modifier = Modifier.size(18.dp),
                    )
                }
                // Undo / Redo
                IconButton(
                    enabled = undoStack.isNotEmpty(),
                    onClick = {
                        val prev = undoStack.removeAt(undoStack.lastIndex)
                        redoStack.add(body)
                        body = prev
                    },
                    modifier = Modifier.size(32.dp),
                ) {
                    Icon(
                        Icons.AutoMirrored.Filled.Undo,
                        contentDescription = "Undo",
                        modifier = Modifier.size(18.dp),
                    )
                }
                IconButton(
                    enabled = redoStack.isNotEmpty(),
                    onClick = {
                        val next = redoStack.removeAt(redoStack.lastIndex)
                        undoStack.add(body)
                        body = next
                    },
                    modifier = Modifier.size(32.dp),
                ) {
                    Icon(
                        Icons.AutoMirrored.Filled.Redo,
                        contentDescription = "Redo",
                        modifier = Modifier.size(18.dp),
                    )
                }
            }

            // ── Editor body ──────────────────────────────────────────────────
            Column(
                modifier = Modifier
                    .weight(1f)
                    .fillMaxWidth()
                    .padding(12.dp)
                    .clip(RoundedCornerShape(16.dp))
                    .background(cardBg)
                    .verticalScroll(rememberScrollState())
                    .padding(16.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                // Title field
                OutlinedTextField(
                    readOnly = state.saving,
                    value = title,
                    onValueChange = { title = it },
                    modifier = Modifier.fillMaxWidth(),
                    placeholder = { Text("Title", fontSize = 22.sp, fontWeight = FontWeight.Bold, color = editorHint) },
                    textStyle = MaterialTheme.typography.headlineSmall.copy(fontWeight = FontWeight.Bold, color = editorInk),
                    singleLine = true,
                    colors = OutlinedTextFieldDefaults.colors(
                        unfocusedContainerColor = Color.Transparent,
                        focusedContainerColor = Color.Transparent,
                        unfocusedBorderColor = Color.Transparent,
                        focusedBorderColor = Color.Transparent,
                        focusedTextColor = editorInk,
                        unfocusedTextColor = editorInk,
                    ),
                )

                // Tag field (the "Add tag…" row in image)
                OutlinedTextField(
                    readOnly = state.saving,
                    value = tag,
                    onValueChange = { tag = it },
                    modifier = Modifier.fillMaxWidth(),
                    placeholder = {
                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                            Icon(Icons.Filled.Bookmark, contentDescription = null, modifier = Modifier.size(14.dp), tint = editorHint)
                            Text("Add tag…", color = editorHint)
                        }
                    },
                    singleLine = true,
                    shape = RoundedCornerShape(100),
                    colors = OutlinedTextFieldDefaults.colors(
                        unfocusedContainerColor = editorInk.copy(alpha = 0.06f),
                        focusedContainerColor = editorInk.copy(alpha = 0.06f),
                        unfocusedBorderColor = Color.Transparent,
                        focusedBorderColor = MaterialTheme.colorScheme.primary.copy(alpha = 0.4f),
                        focusedTextColor = editorInk,
                        unfocusedTextColor = editorInk,
                    ),
                )

                // Body field
                if (showPreview) {
                    // Simple markdown preview — render as plain text with formatting hints
                    Text(
                        text = body.ifBlank { "Nothing to preview yet." },
                        style = MaterialTheme.typography.bodyMedium,
                        color = if (body.isBlank()) editorHint else editorInk,
                    )
                } else {
                    OutlinedTextField(
                        readOnly = state.saving,
                        value = body,
                        onValueChange = { applyBodyEdit(it) },
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(320.dp),
                        textStyle = MaterialTheme.typography.bodyMedium.copy(color = editorInk),
                        placeholder = {
                            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                                Text("Start writing…", color = editorHint)
                                Text(
                                    "Tip: use the toolbar above to format your note.",
                                    color = editorHint,
                                    style = MaterialTheme.typography.bodySmall,
                                )
                            }
                        },
                        colors = OutlinedTextFieldDefaults.colors(
                            unfocusedContainerColor = Color.Transparent,
                            focusedContainerColor = Color.Transparent,
                            unfocusedBorderColor = Color.Transparent,
                            focusedBorderColor = Color.Transparent,
                            focusedTextColor = editorInk,
                            unfocusedTextColor = editorInk,
                        ),
                    )
                }

                error?.let {
                    Text(it, color = MaterialTheme.colorScheme.error, style = MaterialTheme.typography.bodySmall)
                }
            }
        }
    }
}

// ── Shared composables ────────────────────────────────────────────────────────

@Composable
private fun TypeChip(
    label: String,
    selected: Boolean,
    onClick: () -> Unit,
    icon: @Composable (() -> Unit)? = null,
) {
    FilterChip(
        selected = selected,
        onClick = onClick,
        label = { Text(label, style = MaterialTheme.typography.labelMedium) },
        leadingIcon = icon,
        colors = FilterChipDefaults.filterChipColors(
            selectedContainerColor = Color(0xFF006A6A),
            selectedLabelColor = Color.White,
            selectedLeadingIconColor = Color.White,
        ),
    )
}

@Composable
private fun ColorDot(
    color: Color?,
    label: String?,
    selected: Boolean,
    onClick: () -> Unit,
) {
    Box(
        modifier = Modifier
            .size(if (label != null) 32.dp else 28.dp)
            .clip(CircleShape)
            .background(color ?: MaterialTheme.colorScheme.surfaceVariant)
            .border(
                width = if (selected) 2.5.dp else 1.dp,
                color = if (selected) Color(0xFF006A6A) else MaterialTheme.colorScheme.outlineVariant.copy(alpha = 0.5f),
                shape = CircleShape,
            )
            .clickable(onClick = onClick),
        contentAlignment = Alignment.Center,
    ) {
        if (selected) {
            Icon(
                imageVector = Icons.Filled.Check,
                contentDescription = null,
                modifier = Modifier.size(14.dp),
                tint = if (color != null && color != Color.White) Color.White else Color(0xFF006A6A),
            )
        } else if (label != null) {
            Text(label, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurface)
        }
    }
}

@Composable
private fun FormatButton(
    label: String,
    bold: Boolean = false,
    italic: Boolean = false,
    onClick: () -> Unit,
) {
    Box(
        modifier = Modifier
            .size(32.dp)
            .clip(RoundedCornerShape(6.dp))
            .clickable(onClick = onClick),
        contentAlignment = Alignment.Center,
    ) {
        Text(
            text = label,
            style = MaterialTheme.typography.labelLarge.copy(
                fontWeight = if (bold) FontWeight.ExtraBold else FontWeight.Medium,
                fontStyle = if (italic) androidx.compose.ui.text.font.FontStyle.Italic else androidx.compose.ui.text.font.FontStyle.Normal,
            ),
            color = MaterialTheme.colorScheme.onSurface,
        )
    }
}

@Composable
private fun NoteCard(
    note: PersonalNote,
    subjectName: String?,
    onEdit: () -> Unit,
    onDelete: () -> Unit,
) {
    val rawBody = note.body
    val colorHex = if (rawBody.startsWith("__color:")) rawBody.substringAfter("__color:").substringBefore("\n") else null
    val displayBody = if (rawBody.startsWith("__color:")) rawBody.substringAfter("\n") else rawBody
    val cardColor = colorHex?.let { hex ->
        NOTE_COLORS.firstOrNull { noteColorHex(it) == hex }
    }
    val isDarkCard = cardColor == Color(0xFF263238)
    val cardTitleColor = if (isDarkCard) Color.White else MaterialTheme.colorScheme.onSurface
    val cardBodyColor = if (isDarkCard) Color.White.copy(alpha = 0.85f) else MaterialTheme.colorScheme.onSurface.copy(alpha = 0.8f)
    val cardMetaColor = if (isDarkCard) Color.White.copy(alpha = 0.65f) else MaterialTheme.colorScheme.onSurfaceVariant

    Card(
        modifier = Modifier
            .fillMaxWidth()
            .clickable(onClick = onEdit),
        shape = RoundedCornerShape(16.dp),
        colors = CardDefaults.cardColors(
            containerColor = cardColor ?: MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.5f),
        ),
        elevation = CardDefaults.cardElevation(defaultElevation = 0.dp),
    ) {
        Column(
            modifier = Modifier.padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(6.dp),
        ) {
            Text(
                note.title.ifBlank { "Untitled" },
                style = MaterialTheme.typography.titleSmall,
                fontWeight = FontWeight.Bold,
                color = cardTitleColor,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
            )
            if (note.quote.isNotEmpty()) {
                Surface(
                    color = MaterialTheme.colorScheme.primary.copy(alpha = 0.1f),
                    shape = RoundedCornerShape(100),
                ) {
                    Text(
                        note.quote,
                        modifier = Modifier.padding(horizontal = 8.dp, vertical = 2.dp),
                        style = MaterialTheme.typography.labelSmall,
                        color = MaterialTheme.colorScheme.primary,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis,
                    )
                }
            }
            if (displayBody.isNotEmpty()) {
                Text(
                    displayBody,
                    style = MaterialTheme.typography.bodySmall,
                    maxLines = 3,
                    overflow = TextOverflow.Ellipsis,
                    color = cardBodyColor,
                )
            }
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Text(
                    buildString {
                        subjectName?.let { append(it).append(" · ") }
                        append(note.updatedAt.take(10))
                    },
                    style = MaterialTheme.typography.labelSmall,
                    color = cardMetaColor,
                )
                IconButton(onClick = onDelete, modifier = Modifier.size(28.dp)) {
                    Icon(
                        Icons.Filled.Delete,
                        contentDescription = "Delete",
                        modifier = Modifier.size(16.dp),
                        tint = cardMetaColor.copy(alpha = 0.75f),
                    )
                }
            }
        }
    }
}

// ── Helpers ───────────────────────────────────────────────────────────────────

/** Convert a Compose Color to a 6-char hex string (RRGGBB) for storage. */
private fun noteColorHex(color: Color): String {
    return String.format("%06X", color.toArgb() and 0xFFFFFF)
}
