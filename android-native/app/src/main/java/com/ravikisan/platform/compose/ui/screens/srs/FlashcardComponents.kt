package com.ravikisan.platform.compose.ui.screens.srs

import androidx.compose.animation.animateContentSize
import androidx.compose.animation.core.tween
import androidx.compose.animation.expandVertically
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.shrinkVertically
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.RowScope
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowBack
import androidx.compose.material.icons.rounded.Add
import androidx.compose.material.icons.rounded.AutoAwesome
import androidx.compose.material.icons.rounded.Check
import androidx.compose.material.icons.rounded.Close
import androidx.compose.material.icons.rounded.ContentPaste
import androidx.compose.material.icons.rounded.CreateNewFolder
import androidx.compose.material.icons.rounded.DeleteOutline
import androidx.compose.material.icons.rounded.ExpandLess
import androidx.compose.material.icons.rounded.ExpandMore
import androidx.compose.material.icons.rounded.KeyboardArrowDown
import androidx.compose.material.icons.rounded.MenuBook
import androidx.compose.material.icons.rounded.Notes
import androidx.compose.material.icons.rounded.Style
import androidx.compose.material.icons.rounded.Tune
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalClipboardManager
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.ravikisan.platform.compose.core.logic.SrsCard
import com.ravikisan.platform.compose.ui.components.reader.MathText
import com.ravikisan.platform.compose.ui.theme.RnFlipCard
import com.ravikisan.platform.compose.ui.theme.RnMotion

/** Branded deep-teal tokens matching the Flashcard Decks reference UI. */
internal object FlashcardTokens {
    val tealPrimary = Color(0xFF1B7AA3)
    val tealDeep = Color(0xFF0E6A92)
    val tealSoftBg = Color(0xFFE6F1F6)
    val fieldFill = Color(0xFFF3F6FA)
    val disabledBg = Color(0xFFE2E8F0)
    val disabledFg = Color(0xFF94A3B8)
    val borderSubtle = Color(0xFFDCE6EE)
    val gradeAgain = Color(0xFFDC2626)
    val gradeHard = Color(0xFFD97706)
    val gradeGood = Color(0xFF16A34A)
    val gradeEasy = Color(0xFF0284C7)
}

@Composable
fun FlashcardTopBar(
    title: String,
    subtitle: String,
    onBack: () -> Unit,
    actions: @Composable RowScope.() -> Unit = {},
) {
    Box(
        modifier = Modifier
            .fillMaxWidth()
            .background(
                Brush.verticalGradient(
                    colors = listOf(Color(0xFF1A7EA8), FlashcardTokens.tealDeep),
                ),
            )
            .statusBarsPadding()
            .padding(horizontal = 6.dp, vertical = 10.dp),
    ) {
        IconButton(
            onClick = onBack,
            modifier = Modifier.align(Alignment.CenterStart),
        ) {
            Icon(
                imageVector = Icons.AutoMirrored.Rounded.ArrowBack,
                contentDescription = "Back",
                tint = Color.White,
            )
        }
        Column(
            modifier = Modifier
                .align(Alignment.Center)
                .padding(horizontal = 76.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
        ) {
            Text(
                text = title,
                color = Color.White,
                style = MaterialTheme.typography.titleMedium,
                fontWeight = FontWeight.Bold,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
            )
            if (subtitle.isNotBlank()) {
                Text(
                    text = subtitle,
                    color = Color.White.copy(alpha = 0.85f),
                    style = MaterialTheme.typography.labelMedium,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                )
            }
        }
        Row(
            modifier = Modifier.align(Alignment.CenterEnd),
            verticalAlignment = Alignment.CenterVertically,
            content = actions,
        )
    }
}

@Composable
fun FlashcardEmptyState(
    onCreateDeck: () -> Unit,
    onGenerateWithAi: () -> Unit,
    onOpenSubjectBank: () -> Unit,
    modifier: Modifier = Modifier,
) {
    Column(
        modifier = modifier
            .fillMaxSize()
            .padding(horizontal = 32.dp),
        verticalArrangement = Arrangement.Center,
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        Box(
            modifier = Modifier
                .size(84.dp)
                .clip(CircleShape)
                .background(FlashcardTokens.tealSoftBg),
            contentAlignment = Alignment.Center,
        ) {
            Icon(
                imageVector = Icons.Rounded.Style,
                contentDescription = null,
                tint = FlashcardTokens.tealPrimary,
                modifier = Modifier.size(36.dp),
            )
        }
        Spacer(Modifier.height(22.dp))
        Text(
            text = "No flashcard decks yet",
            style = MaterialTheme.typography.titleLarge,
            fontWeight = FontWeight.Bold,
            color = MaterialTheme.colorScheme.onBackground,
            textAlign = TextAlign.Center,
        )
        Spacer(Modifier.height(8.dp))
        Text(
            text = "Build your own flashcards manually or generate a deck\nfrom your notes with AI.",
            style = MaterialTheme.typography.bodyMedium,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
            textAlign = TextAlign.Center,
            lineHeight = 20.sp,
        )
        Spacer(Modifier.height(26.dp))
        Button(
            onClick = onCreateDeck,
            shape = RoundedCornerShape(14.dp),
            colors = ButtonDefaults.buttonColors(
                containerColor = FlashcardTokens.tealPrimary,
                contentColor = Color.White,
            ),
            contentPadding = PaddingValues(horizontal = 26.dp, vertical = 13.dp),
        ) {
            Icon(Icons.Rounded.Add, contentDescription = null, modifier = Modifier.size(18.dp))
            Spacer(Modifier.width(8.dp))
            Text("Create Deck", fontWeight = FontWeight.SemiBold, style = MaterialTheme.typography.labelLarge)
        }
        Spacer(Modifier.height(12.dp))
        OutlinedButton(
            onClick = onGenerateWithAi,
            shape = RoundedCornerShape(14.dp),
            border = BorderStroke(1.2.dp, FlashcardTokens.tealPrimary),
            colors = ButtonDefaults.outlinedButtonColors(
                contentColor = FlashcardTokens.tealPrimary,
                containerColor = MaterialTheme.colorScheme.surface,
            ),
            contentPadding = PaddingValues(horizontal = 24.dp, vertical = 13.dp),
        ) {
            Icon(Icons.Rounded.Add, contentDescription = null, modifier = Modifier.size(18.dp))
            Spacer(Modifier.width(8.dp))
            Text("Generate with AI", fontWeight = FontWeight.SemiBold, style = MaterialTheme.typography.labelLarge)
        }
        Spacer(Modifier.height(18.dp))
        TextButton(onClick = onOpenSubjectBank) {
            Text(
                text = "Browse Subject Bank Cards →",
                color = MaterialTheme.colorScheme.onSurfaceVariant,
                style = MaterialTheme.typography.labelMedium,
            )
        }
    }
}

@Composable
fun FlashcardDeckRowCard(
    deck: FlashcardDeck,
    dueCount: Int,
    freshCount: Int,
    onOpen: () -> Unit,
    onAddCard: () -> Unit,
    onDelete: () -> Unit,
) {
    val total = deck.cards.size
    val reviewed = (total - dueCount - freshCount).coerceAtLeast(0)
    val mastery = if (total > 0) reviewed.toFloat() / total.toFloat() else 0f

    Surface(
        modifier = Modifier
            .fillMaxWidth()
            .clickable(onClick = onOpen),
        shape = RoundedCornerShape(18.dp),
        color = MaterialTheme.colorScheme.surface,
        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant.copy(alpha = 0.7f)),
        shadowElevation = 2.dp,
    ) {
        Column(
            modifier = Modifier.padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp),
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(10.dp),
            ) {
                Box(
                    modifier = Modifier
                        .size(40.dp)
                        .clip(RoundedCornerShape(12.dp))
                        .background(FlashcardTokens.tealSoftBg),
                    contentAlignment = Alignment.Center,
                ) {
                    Icon(
                        imageVector = if (deck.source == "ai") Icons.Rounded.AutoAwesome else Icons.Rounded.Style,
                        contentDescription = null,
                        tint = FlashcardTokens.tealPrimary,
                        modifier = Modifier.size(20.dp),
                    )
                }
                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        text = deck.title,
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.Bold,
                        color = MaterialTheme.colorScheme.onSurface,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis,
                    )
                    Text(
                        text = "${deck.subject} · $total ${if (total == 1) "card" else "cards"}",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                }
                IconButton(onClick = onAddCard, modifier = Modifier.size(34.dp)) {
                    Icon(
                        imageVector = Icons.Rounded.Add,
                        contentDescription = "Add card",
                        tint = FlashcardTokens.tealPrimary,
                        modifier = Modifier.size(20.dp),
                    )
                }
                IconButton(onClick = onDelete, modifier = Modifier.size(34.dp)) {
                    Icon(
                        imageVector = Icons.Rounded.DeleteOutline,
                        contentDescription = "Delete deck",
                        tint = MaterialTheme.colorScheme.onSurfaceVariant,
                        modifier = Modifier.size(19.dp),
                    )
                }
            }

            Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                if (dueCount > 0) {
                    DeckStatusPill("$dueCount due", Color(0xFFFEF3C7), Color(0xFFB45309))
                }
                if (freshCount > 0) {
                    DeckStatusPill("$freshCount new", FlashcardTokens.tealSoftBg, FlashcardTokens.tealPrimary)
                }
                if (total > 0 && dueCount == 0 && freshCount == 0) {
                    DeckStatusPill("All caught up", Color(0xFFDCFCE7), Color(0xFF15803D))
                }
                if (deck.source == "ai") {
                    DeckStatusPill("AI", Color(0xFFEDE9FE), Color(0xFF6D28D9))
                }
            }

            if (total > 0) {
                LinearProgressIndicator(
                    progress = { mastery },
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(5.dp)
                        .clip(RoundedCornerShape(999.dp)),
                    color = FlashcardTokens.tealPrimary,
                    trackColor = FlashcardTokens.tealSoftBg,
                )
            }
        }
    }
}

@Composable
private fun DeckStatusPill(label: String, bg: Color, fg: Color) {
    Surface(
        shape = RoundedCornerShape(999.dp),
        color = bg,
    ) {
        Text(
            text = label,
            color = fg,
            style = MaterialTheme.typography.labelSmall,
            fontWeight = FontWeight.SemiBold,
            modifier = Modifier.padding(horizontal = 9.dp, vertical = 3.dp),
        )
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun CreateFlashcardDeckSheet(
    onDismiss: () -> Unit,
    onCreate: (title: String, subject: String) -> Unit,
) {
    val sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)
    var title by remember { mutableStateOf("") }
    var subject by remember { mutableStateOf("General") }
    var subjectExpanded by remember { mutableStateOf(false) }

    ModalBottomSheet(
        onDismissRequest = onDismiss,
        sheetState = sheetState,
        shape = RoundedCornerShape(topStart = 24.dp, topEnd = 24.dp),
        containerColor = MaterialTheme.colorScheme.surface,
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 20.dp)
                .padding(bottom = 26.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp),
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                Box(
                    modifier = Modifier
                        .size(40.dp)
                        .clip(RoundedCornerShape(12.dp))
                        .background(FlashcardTokens.tealSoftBg),
                    contentAlignment = Alignment.Center,
                ) {
                    Icon(
                        imageVector = Icons.Rounded.CreateNewFolder,
                        contentDescription = null,
                        tint = FlashcardTokens.tealPrimary,
                        modifier = Modifier.size(22.dp),
                    )
                }
                Text(
                    text = "Create Flashcard Deck",
                    style = MaterialTheme.typography.titleMedium,
                    fontWeight = FontWeight.Bold,
                    color = MaterialTheme.colorScheme.onSurface,
                    modifier = Modifier.weight(1f),
                )
                IconButton(onClick = onDismiss) {
                    Icon(
                        imageVector = Icons.Rounded.Close,
                        contentDescription = "Close",
                        tint = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                }
            }

            OutlinedTextField(
                value = title,
                onValueChange = { title = it },
                placeholder = { Text("Deck title", color = MaterialTheme.colorScheme.onSurfaceVariant) },
                singleLine = true,
                shape = RoundedCornerShape(14.dp),
                colors = OutlinedTextFieldDefaults.colors(
                    focusedContainerColor = FlashcardTokens.fieldFill,
                    unfocusedContainerColor = FlashcardTokens.fieldFill,
                    focusedBorderColor = FlashcardTokens.tealPrimary,
                    unfocusedBorderColor = Color.Transparent,
                ),
                modifier = Modifier.fillMaxWidth(),
            )

            Box(modifier = Modifier.fillMaxWidth()) {
                OutlinedTextField(
                    value = subject,
                    onValueChange = {},
                    readOnly = true,
                    label = { Text("Subject") },
                    trailingIcon = {
                        Icon(
                            imageVector = Icons.Rounded.KeyboardArrowDown,
                            contentDescription = "Pick subject",
                            tint = MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                    },
                    shape = RoundedCornerShape(14.dp),
                    colors = OutlinedTextFieldDefaults.colors(
                        focusedBorderColor = FlashcardTokens.tealPrimary,
                        unfocusedBorderColor = FlashcardTokens.tealPrimary,
                        focusedLabelColor = FlashcardTokens.tealPrimary,
                        unfocusedLabelColor = FlashcardTokens.tealPrimary,
                    ),
                    modifier = Modifier.fillMaxWidth(),
                )
                // Overlay clickable box so tapping anywhere opens the subject menu.
                Box(
                    modifier = Modifier
                        .matchParentSize()
                        .clickable { subjectExpanded = true },
                )
                DropdownMenu(
                    expanded = subjectExpanded,
                    onDismissRequest = { subjectExpanded = false },
                ) {
                    FLASHCARD_SUBJECTS.forEach { option ->
                        DropdownMenuItem(
                            text = { Text(option) },
                            onClick = {
                                subject = option
                                subjectExpanded = false
                            },
                        )
                    }
                }
            }

            Button(
                onClick = {
                    val clean = title.trim()
                    if (clean.isNotEmpty()) onCreate(clean, subject)
                },
                enabled = title.trim().isNotEmpty(),
                shape = RoundedCornerShape(14.dp),
                colors = ButtonDefaults.buttonColors(
                    containerColor = FlashcardTokens.tealPrimary,
                    contentColor = Color.White,
                    disabledContainerColor = FlashcardTokens.disabledBg,
                    disabledContentColor = FlashcardTokens.disabledFg,
                ),
                modifier = Modifier
                    .fillMaxWidth()
                    .height(50.dp),
            ) {
                Text(
                    text = "Create & Add Cards",
                    style = MaterialTheme.typography.labelLarge,
                    fontWeight = FontWeight.Bold,
                )
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun AddFlashcardCardSheet(
    deckTitle: String,
    onDismiss: () -> Unit,
    onSave: (front: String, back: String) -> Unit,
) {
    val sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)
    var front by remember { mutableStateOf("") }
    var back by remember { mutableStateOf("") }
    var addedCount by remember { mutableStateOf(0) }

    ModalBottomSheet(
        onDismissRequest = onDismiss,
        sheetState = sheetState,
        shape = RoundedCornerShape(topStart = 24.dp, topEnd = 24.dp),
        containerColor = MaterialTheme.colorScheme.surface,
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 20.dp)
                .padding(bottom = 26.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Column(modifier = Modifier.weight(1f)) {
                    Text("Add Flashcard", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                    Text(
                        text = if (addedCount > 0) "$deckTitle · $addedCount added" else deckTitle,
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                }
                IconButton(onClick = onDismiss) {
                    Icon(Icons.Rounded.Close, contentDescription = "Close")
                }
            }
            OutlinedTextField(
                value = front,
                onValueChange = { front = it },
                label = { Text("Front (Question / Term)") },
                minLines = 2,
                shape = RoundedCornerShape(14.dp),
                colors = OutlinedTextFieldDefaults.colors(
                    focusedContainerColor = FlashcardTokens.fieldFill,
                    unfocusedContainerColor = FlashcardTokens.fieldFill,
                    focusedBorderColor = FlashcardTokens.tealPrimary,
                ),
                modifier = Modifier.fillMaxWidth(),
            )
            OutlinedTextField(
                value = back,
                onValueChange = { back = it },
                label = { Text("Back (Answer / Definition)") },
                minLines = 3,
                shape = RoundedCornerShape(14.dp),
                colors = OutlinedTextFieldDefaults.colors(
                    focusedContainerColor = FlashcardTokens.fieldFill,
                    unfocusedContainerColor = FlashcardTokens.fieldFill,
                    focusedBorderColor = FlashcardTokens.tealPrimary,
                ),
                modifier = Modifier.fillMaxWidth(),
            )
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(10.dp),
            ) {
                OutlinedButton(
                    onClick = onDismiss,
                    shape = RoundedCornerShape(14.dp),
                    modifier = Modifier.weight(1f).height(48.dp),
                ) {
                    Text("Done", fontWeight = FontWeight.SemiBold)
                }
                Button(
                    onClick = {
                        if (front.isNotBlank() && back.isNotBlank()) {
                            onSave(front.trim(), back.trim())
                            front = ""
                            back = ""
                            addedCount += 1
                        }
                    },
                    enabled = front.isNotBlank() && back.isNotBlank(),
                    shape = RoundedCornerShape(14.dp),
                    colors = ButtonDefaults.buttonColors(containerColor = FlashcardTokens.tealPrimary),
                    modifier = Modifier.weight(1.4f).height(48.dp),
                ) {
                    Text("Save & Add Another", fontWeight = FontWeight.Bold, maxLines = 1)
                }
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun FlashcardGeneratorView(
    state: SrsUiState,
    onNotesChange: (String) -> Unit,
    onSubjectChange: (String) -> Unit,
    onCountChange: (Int) -> Unit,
    onToggleCustomize: () -> Unit,
    onOpenChapterPicker: () -> Unit,
    onOpenDownloadsPicker: () -> Unit,
    onPickSource: (title: String, body: String, subjectHint: String?) -> Unit,
    onGenerate: () -> Unit,
) {
    val clipboard = LocalClipboardManager.current
    var showChapterSheet by remember { mutableStateOf(false) }
    var showDownloadsSheet by remember { mutableStateOf(false) }
    var subjectMenuOpen by remember { mutableStateOf(false) }
    var countMenuOpen by remember { mutableStateOf(false) }

    val canGenerate = state.generatorNotes.trim().isNotEmpty() && !state.generating

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp),
    ) {
        // Card 1: Your Notes / Topic
        Surface(
            modifier = Modifier.fillMaxWidth(),
            shape = RoundedCornerShape(20.dp),
            color = MaterialTheme.colorScheme.surface,
            border = BorderStroke(1.dp, FlashcardTokens.borderSubtle),
            shadowElevation = 2.dp,
        ) {
            Column(
                modifier = Modifier.padding(16.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Icon(
                        imageVector = Icons.Rounded.Notes,
                        contentDescription = null,
                        tint = FlashcardTokens.tealPrimary,
                        modifier = Modifier.size(20.dp),
                    )
                    Spacer(Modifier.width(8.dp))
                    Text(
                        text = "Your Notes / Topic",
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.Bold,
                        color = FlashcardTokens.tealPrimary,
                        modifier = Modifier.weight(1f),
                    )
                    Surface(
                        shape = RoundedCornerShape(10.dp),
                        color = FlashcardTokens.tealSoftBg,
                        modifier = Modifier.clickable {
                            val pasted = clipboard.getText()?.text?.trim().orEmpty()
                            if (pasted.isNotEmpty()) {
                                val merged = if (state.generatorNotes.isBlank()) pasted else "${state.generatorNotes}\n$pasted"
                                onNotesChange(merged)
                            }
                        },
                    ) {
                        Row(
                            modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(4.dp),
                        ) {
                            Icon(
                                imageVector = Icons.Rounded.ContentPaste,
                                contentDescription = "Paste",
                                tint = FlashcardTokens.tealPrimary,
                                modifier = Modifier.size(15.dp),
                            )
                            Text(
                                text = "Paste",
                                color = FlashcardTokens.tealPrimary,
                                style = MaterialTheme.typography.labelMedium,
                                fontWeight = FontWeight.SemiBold,
                            )
                        }
                    }
                }

                OutlinedTextField(
                    value = state.generatorNotes,
                    onValueChange = onNotesChange,
                    placeholder = {
                        Text(
                            "Notes or topic",
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                            style = MaterialTheme.typography.bodyLarge,
                        )
                    },
                    minLines = 6,
                    maxLines = 12,
                    shape = RoundedCornerShape(14.dp),
                    colors = OutlinedTextFieldDefaults.colors(
                        focusedContainerColor = FlashcardTokens.fieldFill,
                        unfocusedContainerColor = FlashcardTokens.fieldFill,
                        focusedBorderColor = FlashcardTokens.tealPrimary,
                        unfocusedBorderColor = FlashcardTokens.borderSubtle,
                    ),
                    modifier = Modifier
                        .fillMaxWidth()
                        .heightIn(min = 160.dp),
                )

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(10.dp),
                ) {
                    Surface(
                        shape = RoundedCornerShape(12.dp),
                        color = FlashcardTokens.tealSoftBg,
                        border = BorderStroke(1.dp, FlashcardTokens.tealPrimary.copy(alpha = 0.25f)),
                        modifier = Modifier.clickable {
                            onOpenChapterPicker()
                            showChapterSheet = true
                        },
                    ) {
                        Row(
                            modifier = Modifier.padding(horizontal = 14.dp, vertical = 10.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(6.dp),
                        ) {
                            Icon(
                                imageVector = Icons.Rounded.MenuBook,
                                contentDescription = null,
                                tint = FlashcardTokens.tealPrimary,
                                modifier = Modifier.size(18.dp),
                            )
                            Text(
                                text = "Pick App Chapter",
                                color = FlashcardTokens.tealPrimary,
                                style = MaterialTheme.typography.labelLarge,
                                fontWeight = FontWeight.SemiBold,
                            )
                        }
                    }
                    Surface(
                        shape = RoundedCornerShape(12.dp),
                        color = MaterialTheme.colorScheme.surface,
                        border = BorderStroke(1.dp, FlashcardTokens.borderSubtle),
                        modifier = Modifier.clickable {
                            onOpenDownloadsPicker()
                            showDownloadsSheet = true
                        },
                    ) {
                        Row(
                            modifier = Modifier.padding(horizontal = 14.dp, vertical = 10.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(6.dp),
                        ) {
                            Icon(
                                imageVector = Icons.Rounded.Check,
                                contentDescription = null,
                                tint = FlashcardTokens.tealPrimary,
                                modifier = Modifier.size(17.dp),
                            )
                            Text(
                                text = "Downloads",
                                color = FlashcardTokens.tealPrimary,
                                style = MaterialTheme.typography.labelLarge,
                                fontWeight = FontWeight.SemiBold,
                            )
                        }
                    }
                }
            }
        }

        // Card 2: Collapsible Customize card ("General · 10 cards" + Customize / Hide)
        Surface(
            modifier = Modifier
                .fillMaxWidth()
                .animateContentSize(tween(RnMotion.BASE_MS)),
            shape = RoundedCornerShape(16.dp),
            color = MaterialTheme.colorScheme.surface,
            border = BorderStroke(1.dp, FlashcardTokens.borderSubtle),
            shadowElevation = 1.dp,
        ) {
            Column(modifier = Modifier.padding(horizontal = 16.dp, vertical = 14.dp)) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clickable(onClick = onToggleCustomize),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Icon(
                        imageVector = Icons.Rounded.Tune,
                        contentDescription = null,
                        tint = FlashcardTokens.tealPrimary,
                        modifier = Modifier.size(18.dp),
                    )
                    Spacer(Modifier.width(10.dp))
                    Text(
                        text = "${state.generatorSubject} · ${state.generatorCount} cards",
                        style = MaterialTheme.typography.bodyMedium,
                        fontWeight = FontWeight.SemiBold,
                        color = MaterialTheme.colorScheme.onSurface,
                        modifier = Modifier.weight(1f),
                    )
                    Text(
                        text = if (state.generatorCustomizeExpanded) "Hide" else "Customize",
                        style = MaterialTheme.typography.labelLarge,
                        fontWeight = FontWeight.SemiBold,
                        color = FlashcardTokens.tealPrimary,
                    )
                    Icon(
                        imageVector = if (state.generatorCustomizeExpanded) Icons.Rounded.ExpandLess else Icons.Rounded.ExpandMore,
                        contentDescription = null,
                        tint = FlashcardTokens.tealPrimary,
                        modifier = Modifier.size(18.dp),
                    )
                }

                androidx.compose.animation.AnimatedVisibility(
                    visible = state.generatorCustomizeExpanded,
                    enter = fadeIn(tween(RnMotion.FAST_MS)) + expandVertically(),
                    exit = fadeOut(tween(RnMotion.FAST_MS)) + shrinkVertically(),
                ) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(top = 14.dp),
                        horizontalArrangement = Arrangement.spacedBy(12.dp),
                    ) {
                        Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                            Text(
                                text = "Subject",
                                style = MaterialTheme.typography.labelMedium,
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                                fontWeight = FontWeight.Medium,
                            )
                            Box(modifier = Modifier.fillMaxWidth()) {
                                OutlinedTextField(
                                    value = state.generatorSubject,
                                    onValueChange = {},
                                    readOnly = true,
                                    singleLine = true,
                                    trailingIcon = {
                                        Icon(Icons.Rounded.KeyboardArrowDown, contentDescription = null)
                                    },
                                    shape = RoundedCornerShape(12.dp),
                                    colors = OutlinedTextFieldDefaults.colors(
                                        focusedBorderColor = FlashcardTokens.tealPrimary,
                                        unfocusedBorderColor = FlashcardTokens.tealPrimary,
                                    ),
                                    modifier = Modifier.fillMaxWidth(),
                                )
                                Box(modifier = Modifier.matchParentSize().clickable { subjectMenuOpen = true })
                                DropdownMenu(
                                    expanded = subjectMenuOpen,
                                    onDismissRequest = { subjectMenuOpen = false },
                                ) {
                                    FLASHCARD_SUBJECTS.forEach { subj ->
                                        DropdownMenuItem(
                                            text = { Text(subj) },
                                            onClick = {
                                                onSubjectChange(subj)
                                                subjectMenuOpen = false
                                            },
                                        )
                                    }
                                }
                            }
                        }

                        Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                            Text(
                                text = "Card Count",
                                style = MaterialTheme.typography.labelMedium,
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                                fontWeight = FontWeight.Medium,
                            )
                            Box(modifier = Modifier.fillMaxWidth()) {
                                OutlinedTextField(
                                    value = state.generatorCount.toString(),
                                    onValueChange = {},
                                    readOnly = true,
                                    singleLine = true,
                                    trailingIcon = {
                                        Icon(Icons.Rounded.KeyboardArrowDown, contentDescription = null)
                                    },
                                    shape = RoundedCornerShape(12.dp),
                                    colors = OutlinedTextFieldDefaults.colors(
                                        focusedBorderColor = FlashcardTokens.tealPrimary,
                                        unfocusedBorderColor = FlashcardTokens.borderSubtle,
                                    ),
                                    modifier = Modifier.fillMaxWidth(),
                                )
                                Box(modifier = Modifier.matchParentSize().clickable { countMenuOpen = true })
                                DropdownMenu(
                                    expanded = countMenuOpen,
                                    onDismissRequest = { countMenuOpen = false },
                                ) {
                                    FLASHCARD_COUNTS.forEach { n ->
                                        DropdownMenuItem(
                                            text = { Text("$n cards") },
                                            onClick = {
                                                onCountChange(n)
                                                countMenuOpen = false
                                            },
                                        )
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }

        state.generatorError?.let { err ->
            Surface(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(12.dp),
                color = Color(0xFFFEE2E2),
                border = BorderStroke(1.dp, Color(0xFFFECACA)),
            ) {
                Text(
                    text = err,
                    color = Color(0xFF991B1B),
                    style = MaterialTheme.typography.bodySmall,
                    modifier = Modifier.padding(12.dp),
                )
            }
        }

        Button(
            onClick = onGenerate,
            enabled = canGenerate,
            shape = RoundedCornerShape(14.dp),
            colors = ButtonDefaults.buttonColors(
                containerColor = FlashcardTokens.tealPrimary,
                contentColor = Color.White,
                disabledContainerColor = FlashcardTokens.disabledBg,
                disabledContentColor = FlashcardTokens.disabledFg,
            ),
            modifier = Modifier
                .fillMaxWidth()
                .height(54.dp),
        ) {
            if (state.generating) {
                CircularProgressIndicator(
                    modifier = Modifier.size(20.dp),
                    strokeWidth = 2.2.dp,
                    color = Color.White,
                )
                Spacer(Modifier.width(10.dp))
                Text("Generating Flashcards…", fontWeight = FontWeight.Bold)
            } else {
                Icon(Icons.Rounded.Style, contentDescription = null, modifier = Modifier.size(20.dp))
                Spacer(Modifier.width(8.dp))
                Text("Generate Flashcards", style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold)
            }
        }
    }

    if (showChapterSheet) {
        SourcePickerBottomSheet(
            title = "Pick App Chapter",
            emptyMessage = "No syllabus chapters available offline yet.",
            loading = state.chaptersLoading,
            items = state.chapterOptions,
            onDismiss = { showChapterSheet = false },
            onSelect = { (t, subj, body) ->
                onPickSource(t, body, subj)
                showChapterSheet = false
            },
        )
    }

    if (showDownloadsSheet) {
        SourcePickerBottomSheet(
            title = "Downloads & Saved Notes",
            emptyMessage = "No offline packs or personal notes saved yet.",
            loading = false,
            items = state.downloadedSources,
            onDismiss = { showDownloadsSheet = false },
            onSelect = { (t, _, body) ->
                onPickSource(t, body, null)
                showDownloadsSheet = false
            },
        )
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun SourcePickerBottomSheet(
    title: String,
    emptyMessage: String,
    loading: Boolean,
    items: List<Triple<String, String, String>>,
    onDismiss: () -> Unit,
    onSelect: (Triple<String, String, String>) -> Unit,
) {
    val sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)
    ModalBottomSheet(
        onDismissRequest = onDismiss,
        sheetState = sheetState,
        shape = RoundedCornerShape(topStart = 24.dp, topEnd = 24.dp),
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .heightIn(max = 460.dp)
                .padding(horizontal = 20.dp)
                .padding(bottom = 24.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text(
                    text = title,
                    style = MaterialTheme.typography.titleMedium,
                    fontWeight = FontWeight.Bold,
                    modifier = Modifier.weight(1f),
                )
                IconButton(onClick = onDismiss) {
                    Icon(Icons.Rounded.Close, contentDescription = "Close")
                }
            }
            when {
                loading -> Box(
                    modifier = Modifier.fillMaxWidth().padding(28.dp),
                    contentAlignment = Alignment.Center,
                ) { CircularProgressIndicator(color = FlashcardTokens.tealPrimary) }
                items.isEmpty() -> Text(
                    text = emptyMessage,
                    style = MaterialTheme.typography.bodyMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    modifier = Modifier.padding(vertical = 20.dp),
                )
                else -> LazyColumn(
                    verticalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    items(items) { item ->
                        Surface(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clickable { onSelect(item) },
                            shape = RoundedCornerShape(14.dp),
                            color = FlashcardTokens.fieldFill,
                            border = BorderStroke(1.dp, FlashcardTokens.borderSubtle),
                        ) {
                            Column(modifier = Modifier.padding(14.dp)) {
                                Text(
                                    text = item.first,
                                    style = MaterialTheme.typography.bodyMedium,
                                    fontWeight = FontWeight.SemiBold,
                                )
                                Text(
                                    text = item.second,
                                    style = MaterialTheme.typography.labelSmall,
                                    color = FlashcardTokens.tealPrimary,
                                )
                            }
                        }
                    }
                }
            }
        }
    }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun FlashcardDeckStudyView(
    deck: FlashcardDeck,
    currentCard: SrsCard?,
    dueCount: Int,
    freshCount: Int,
    revealed: Boolean,
    notice: String?,
    onReveal: () -> Unit,
    onGrade: (Int) -> Unit,
    onAddCard: () -> Unit,
    onDeleteCard: (String) -> Unit,
) {
    var showCardList by remember { mutableStateOf(false) }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp),
    ) {
        if (!notice.isNullOrBlank()) {
            Surface(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(12.dp),
                color = FlashcardTokens.tealSoftBg,
            ) {
                Text(
                    text = notice,
                    color = FlashcardTokens.tealPrimary,
                    style = MaterialTheme.typography.bodySmall,
                    fontWeight = FontWeight.Medium,
                    modifier = Modifier.padding(12.dp),
                )
            }
        }

        Row(
            modifier = Modifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween,
        ) {
            Text(
                text = "$dueCount due · $freshCount new · ${deck.cards.size} total",
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
                fontWeight = FontWeight.Medium,
            )
            if (deck.cards.isNotEmpty()) {
                TextButton(onClick = { showCardList = !showCardList }) {
                    Text(
                        text = if (showCardList) "Hide cards" else "All cards (${deck.cards.size})",
                        color = FlashcardTokens.tealPrimary,
                    )
                }
            }
        }

        if (deck.cards.isEmpty()) {
            Surface(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(18.dp),
                color = MaterialTheme.colorScheme.surface,
                border = BorderStroke(1.dp, FlashcardTokens.borderSubtle),
            ) {
                Column(
                    modifier = Modifier.padding(28.dp),
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.spacedBy(12.dp),
                ) {
                    Text("No cards in this deck yet", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                    Text(
                        "Tap below to add your first question & answer card.",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                        textAlign = TextAlign.Center,
                    )
                    Button(
                        onClick = onAddCard,
                        shape = RoundedCornerShape(14.dp),
                        colors = ButtonDefaults.buttonColors(containerColor = FlashcardTokens.tealPrimary),
                    ) {
                        Icon(Icons.Rounded.Add, contentDescription = null, modifier = Modifier.size(18.dp))
                        Spacer(Modifier.width(6.dp))
                        Text("Add First Card", fontWeight = FontWeight.Bold)
                    }
                }
            }
        } else if (currentCard != null) {
            RnFlipCard(
                flipped = revealed,
                modifier = Modifier.fillMaxWidth(),
                onClick = if (!revealed) onReveal else null,
                front = {
                    Card(
                        modifier = Modifier.fillMaxWidth().heightIn(min = 210.dp),
                        shape = RoundedCornerShape(20.dp),
                        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                        elevation = CardDefaults.cardElevation(defaultElevation = 3.dp),
                        border = BorderStroke(1.dp, FlashcardTokens.borderSubtle),
                    ) {
                        Column(
                            modifier = Modifier.fillMaxWidth().padding(22.dp),
                            verticalArrangement = Arrangement.spacedBy(14.dp),
                        ) {
                            DeckStatusPill("Question", FlashcardTokens.tealSoftBg, FlashcardTokens.tealPrimary)
                            MathText(
                                text = currentCard.front,
                                style = MaterialTheme.typography.titleMedium,
                                color = MaterialTheme.colorScheme.onSurface,
                            )
                            Spacer(Modifier.height(8.dp))
                            Text(
                                text = "Tap card to flip",
                                style = MaterialTheme.typography.labelMedium,
                                color = FlashcardTokens.tealPrimary,
                                fontWeight = FontWeight.Medium,
                            )
                        }
                    }
                },
                back = {
                    Card(
                        modifier = Modifier.fillMaxWidth().heightIn(min = 210.dp),
                        shape = RoundedCornerShape(20.dp),
                        colors = CardDefaults.cardColors(containerColor = FlashcardTokens.tealSoftBg),
                        elevation = CardDefaults.cardElevation(defaultElevation = 3.dp),
                        border = BorderStroke(1.2.dp, FlashcardTokens.tealPrimary.copy(alpha = 0.45f)),
                    ) {
                        Column(
                            modifier = Modifier.fillMaxWidth().padding(22.dp),
                            verticalArrangement = Arrangement.spacedBy(12.dp),
                        ) {
                            DeckStatusPill("Answer", Color.White, FlashcardTokens.tealPrimary)
                            Text(
                                text = currentCard.front,
                                style = MaterialTheme.typography.labelMedium,
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                            )
                            MathText(
                                text = currentCard.back,
                                style = MaterialTheme.typography.bodyLarge,
                                color = MaterialTheme.colorScheme.onSurface,
                            )
                        }
                    }
                },
            )

            if (!revealed) {
                Button(
                    onClick = onReveal,
                    shape = RoundedCornerShape(14.dp),
                    colors = ButtonDefaults.buttonColors(containerColor = FlashcardTokens.tealPrimary),
                    modifier = Modifier.fillMaxWidth().height(50.dp),
                ) {
                    Text("Show Answer", fontWeight = FontWeight.Bold)
                }
            } else {
                FlowRow(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    verticalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    listOf(
                        Triple(1, "Again", FlashcardTokens.gradeAgain),
                        Triple(3, "Hard", FlashcardTokens.gradeHard),
                        Triple(4, "Good", FlashcardTokens.gradeGood),
                        Triple(5, "Easy", FlashcardTokens.gradeEasy),
                    ).forEach { (q, label, tint) ->
                        OutlinedButton(
                            onClick = { onGrade(q) },
                            shape = RoundedCornerShape(12.dp),
                            border = BorderStroke(1.2.dp, tint.copy(alpha = 0.6f)),
                            colors = ButtonDefaults.outlinedButtonColors(
                                containerColor = tint.copy(alpha = 0.08f),
                                contentColor = tint,
                            ),
                            modifier = Modifier.weight(1f),
                        ) {
                            Text(label, fontWeight = FontWeight.Bold)
                        }
                    }
                }
            }
        } else {
            Surface(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(18.dp),
                color = Color(0xFFF0FDF4),
                border = BorderStroke(1.dp, Color(0xFFBBF7D0)),
            ) {
                Column(
                    modifier = Modifier.padding(24.dp),
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    Text("All caught up!", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold, color = Color(0xFF166534))
                    Text(
                        "You reviewed every due card in this deck. Come back tomorrow or add more cards.",
                        style = MaterialTheme.typography.bodySmall,
                        color = Color(0xFF15803D),
                        textAlign = TextAlign.Center,
                    )
                }
            }
        }

        if (showCardList && deck.cards.isNotEmpty()) {
            Spacer(Modifier.height(6.dp))
            Text("Cards in deck", style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold)
            deck.cards.forEach { card ->
                Surface(
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(14.dp),
                    color = MaterialTheme.colorScheme.surface,
                    border = BorderStroke(1.dp, FlashcardTokens.borderSubtle),
                ) {
                    Row(
                        modifier = Modifier.padding(14.dp),
                        verticalAlignment = Alignment.Top,
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                    ) {
                        Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                            Text(card.front, style = MaterialTheme.typography.bodyMedium, fontWeight = FontWeight.SemiBold)
                            Text(card.back, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        }
                        IconButton(onClick = { onDeleteCard(card.id) }, modifier = Modifier.size(32.dp)) {
                            Icon(Icons.Rounded.DeleteOutline, contentDescription = "Delete card", modifier = Modifier.size(18.dp))
                        }
                    }
                }
            }
        }
    }
}
