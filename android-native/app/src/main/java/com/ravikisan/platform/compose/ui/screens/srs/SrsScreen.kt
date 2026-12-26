package com.ravikisan.platform.compose.ui.screens.srs

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.tween
import androidx.compose.animation.expandVertically
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.shrinkVertically
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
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
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Add
import androidx.compose.material.icons.rounded.AutoAwesome
import androidx.compose.material.icons.rounded.Layers
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.ExtendedFloatingActionButton
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Surface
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
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import com.ravikisan.platform.compose.ui.components.common.RnFlashcardSkeleton
import com.ravikisan.platform.compose.ui.components.reader.MathText
import com.ravikisan.platform.compose.ui.theme.RnDirectionalContent
import com.ravikisan.platform.compose.ui.theme.RnElevation
import com.ravikisan.platform.compose.ui.theme.RnFlipCard
import com.ravikisan.platform.compose.ui.theme.RnMotion
import com.ravikisan.platform.compose.ui.theme.RnShapes
import java.time.LocalDate

/**
 * `/srs` — My Flashcard Decks, Create Deck Bottom Sheet, AI Flashcard Generator,
 * Custom Deck Study (SM-2), and curriculum Subject Bank SM-2 queue.
 */
@Composable
fun SrsScreen(
    onOpenPyqs: () -> Unit = {},
    onBack: () -> Unit = {},
    viewModel: SrsViewModel = hiltViewModel(),
) {
    val state by viewModel.state.collectAsState()
    val context = androidx.compose.ui.platform.LocalContext.current
    val today = LocalDate.now()
    var dueOnly by androidx.compose.runtime.saveable.rememberSaveable { mutableStateOf(false) }
    var managing by remember(state.activeDeckId, state.screenMode) { mutableStateOf(false) }
    androidx.activity.compose.BackHandler(enabled = state.screenMode != "decks") { viewModel.openDecksHub() }

    if (state.generating) {
        androidx.activity.compose.BackHandler(onBack = viewModel::cancelGeneration)
        com.ravikisan.platform.compose.ui.screens.aiquiz.QuizGenerating(
            state.generatorSubject, state.generatorCount, state.readyCards, viewModel::cancelGeneration, flashcards = true,
        )
        return
    }

    Scaffold(
        containerColor = MaterialTheme.colorScheme.background,
        bottomBar = {
            com.ravikisan.platform.compose.ui.components.ads.BannerAd()
        },
        topBar = {
            when (state.screenMode) {
                "generator" -> FlashcardTopBar(
                    title = "Flashcard Generator",
                    subtitle = "Turn notes into study cards",
                    onBack = viewModel::openDecksHub,
                )
                "deck_study" -> {
                    val active = state.activeDeck
                    FlashcardTopBar(
                        title = active?.title ?: state.session?.mode?.label ?: "Flashcards",
                        subtitle = state.session?.let {
                            if (it.complete) "" else "${it.mode.label} · ${it.remaining} remaining"
                        } ?: active?.subject.orEmpty(),
                        onBack = viewModel::openDecksHub,
                        actions = {
                            if (active != null && active.cards.isNotEmpty()) {
                                IconButton(onClick = { managing = true }) {
                                    Icon(Icons.Rounded.Layers, contentDescription = "Manage cards", tint = Color.White)
                                }
                            }
                            if (active != null) IconButton(onClick = viewModel::openAddCardSheet) {
                                Icon(Icons.Rounded.Add, contentDescription = "Add card", tint = Color.White)
                            }
                        },
                    )
                }
                "subject_bank" -> FlashcardTopBar(
                    title = "Subject Bank Cards",
                    subtitle = "Spaced repetition from notes & PYQs",
                    onBack = viewModel::openDecksHub,
                )
                else -> FlashcardTopBar(
                    title = "My Flashcard Decks",
                    subtitle = "Review cards before you forget them",
                    onBack = onBack,
                    actions = {
                        IconButton(onClick = viewModel::openGenerator) {
                            Icon(Icons.Rounded.AutoAwesome, contentDescription = "Generate with AI", tint = Color.White)
                        }
                        IconButton(onClick = viewModel::openCreateSheet) {
                            Icon(Icons.Rounded.Add, contentDescription = "Create deck", tint = Color.White)
                        }
                    },
                )
            }
        },
        floatingActionButton = {
            if (state.screenMode == "decks") {
                ExtendedFloatingActionButton(
                    onClick = viewModel::openCreateSheet,
                    containerColor = FlashcardTokens.tealPrimary,
                    contentColor = Color.White,
                    shape = RoundedCornerShape(16.dp),
                    icon = { Icon(Icons.Rounded.Add, contentDescription = null) },
                    text = { Text("New Deck", fontWeight = FontWeight.Bold) },
                )
            }
        },
    ) { innerPadding ->
        Box(
            modifier = Modifier
                .fillMaxSize()
                .padding(innerPadding)
                .background(MaterialTheme.colorScheme.background),
        ) {
            when (state.screenMode) {
                "generator" -> FlashcardGeneratorView(
                    state = state,
                    onNotesChange = viewModel::updateGeneratorNotes,
                    onSubjectChange = viewModel::selectGeneratorSubject,
                    onCountChange = viewModel::selectGeneratorCount,
                    onToggleCustomize = viewModel::toggleGeneratorCustomize,
                    onOpenChapterPicker = viewModel::loadChapterOptions,
                    onOpenDownloadsPicker = { viewModel.loadDownloadedSources() },
                    onPickSource = viewModel::applyPickedSource,
                    onGenerate = {
                        com.ravikisan.platform.compose.ui.components.ads.TieredAdGate.runWithAdGate(
                            context = context,
                        ) { viewModel.generateFlashcardsWithAi(today) }
                    },
                )

                "deck_study" -> {
                    val active = state.activeDeck
                    val session = state.session
                    if (session != null) {
                        FlashcardPractice(
                            state, session, today,
                            onFlip = viewModel::flipActiveDeckCard,
                            onGrade = { viewModel.gradeActiveDeckCard(it, today) },
                            onRestart = { viewModel.practiceAgain() },
                            onDone = viewModel::openDecksHub,
                        )
                    }
                    if (active != null && (managing || session == null)) {
                        FlashcardCardManager(
                            active,
                            onAdd = { managing = false; viewModel.openAddCardSheet() },
                            onDelete = { viewModel.deleteCardFromActiveDeck(it, today) },
                            onClose = { managing = false },
                        )
                    }
                }

                "subject_bank" -> SubjectBankView(
                    state = state,
                    onPickSubject = { viewModel.pickSubject(it, today) },
                    onReveal = viewModel::reveal,
                    onGrade = { q -> viewModel.grade(q, today) },
                    onOpenPyqs = onOpenPyqs,
                )

                else -> {
                    if (state.decks.isEmpty()) {
                        FlashcardEmptyState(
                            onCreateDeck = viewModel::openCreateSheet,
                            onGenerateWithAi = viewModel::openGenerator,
                            onOpenSubjectBank = viewModel::openSubjectBank,
                        )
                    } else {
                        val due = remember(state.decks, state.reviewSnapshot, today) {
                            state.decks.associate { it.id to viewModel.dueCountsFor(it, today) }
                        }
                        val dueDecks = state.decks.filter { due.getValue(it.id).let { (d, f) -> d + f > 0 } }
                        LazyColumn(
                            modifier = Modifier.fillMaxSize(),
                            contentPadding = PaddingValues(start = 16.dp, end = 16.dp, top = 16.dp, bottom = 92.dp),
                            verticalArrangement = Arrangement.spacedBy(12.dp),
                        ) {
                            item {
                                PracticeActions(
                                    hasDue = dueDecks.isNotEmpty(),
                                    dueOnly = dueOnly,
                                    hardCount = viewModel.hardCount(),
                                    onToggle = { dueOnly = !dueOnly },
                                    onReview = { viewModel.startSession(ReviewMode.DUE) },
                                    onCram = { viewModel.startSession(ReviewMode.CRAM) },
                                )
                            }
                            if (dueOnly && dueDecks.isEmpty()) item { CaughtUp { dueOnly = false } }
                            items(if (dueOnly) dueDecks else state.decks, key = { it.id }) { deck ->
                                val (dueCount, fresh) = due.getValue(deck.id)
                                FlashcardDeckRowCard(
                                    deck = deck,
                                    dueCount = dueCount,
                                    memory = viewModel.memoryPercent(deck),
                                    onPractice = { viewModel.startSession(ReviewMode.FREE, deck.id) },
                                    freshCount = fresh,
                                    onOpen = { viewModel.openDeck(deck.id, today) },
                                    onAddCard = {
                                        viewModel.openDeck(deck.id, today)
                                        viewModel.openAddCardSheet()
                                    },
                                    onDelete = { viewModel.deleteDeck(deck.id) },
                                )
                            }
                            item {
                                TextButton(onClick = viewModel::openSubjectBank) {
                                    Icon(Icons.Rounded.Layers, null)
                                    Spacer(Modifier.width(6.dp))
                                    Text("Subject Bank")
                                }
                            }
                        }
                    }
                }
            }
        }
    }

    val notice = state.generatorError ?: state.notice
    if (!notice.isNullOrBlank()) {
        com.ravikisan.platform.compose.ui.components.common.StudyNotice(notice, viewModel::clearNotice)
    }
    if (state.showCreateSheet) {
        CreateFlashcardDeckSheet(
            onDismiss = viewModel::dismissCreateSheet,
            onCreate = { title, subject ->
                viewModel.createDeck(title = title, subject = subject, openAddCard = true, today = today)
            },
        )
    }

    val activeDeck = state.activeDeck
    if (state.showAddCardSheet && activeDeck != null) {
        AddFlashcardCardSheet(
            deckTitle = activeDeck.title,
            onDismiss = viewModel::dismissAddCardSheet,
            onSave = { front, back ->
                viewModel.addCardToActiveDeck(front = front, back = back, today = today)
            },
        )
    }
}

@Composable
private fun SubjectBankView(
    state: SrsUiState,
    onPickSubject: (String) -> Unit,
    onReveal: () -> Unit,
    onGrade: (Int) -> Unit,
    onOpenPyqs: () -> Unit,
) {
    Column(
        Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp),
    ) {
        Text(
            "Cards come from concept notes and past questions. Review state stays on this device.",
            style = MaterialTheme.typography.bodySmall,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
        )

        SubjectSelectRow(state, onPick = onPickSubject)

        when {
            state.loadingCards -> Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                RnFlashcardSkeleton()
                Text("Loading cards…", style = MaterialTheme.typography.bodySmall)
            }
            state.bankUnavailable || state.deckSize == 0 -> EmptyDeckCard(onOpenPyqs)
            else -> DeckCard(state, onReveal = onReveal, onGrade = onGrade)
        }
    }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun GradeChoices(onGrade: (Int) -> Unit) {
    FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
        listOf(
            Triple(1, "Again", FlashcardTokens.gradeAgain),
            Triple(3, "Hard", FlashcardTokens.gradeHard),
            Triple(4, "Good", FlashcardTokens.gradeGood),
            Triple(5, "Easy", FlashcardTokens.gradeEasy),
        ).forEach { (quality, label, tint) ->
            OutlinedButton(
                onClick = { onGrade(quality) },
                border = BorderStroke(1.dp, tint.copy(alpha = 0.55f)),
                colors = ButtonDefaults.outlinedButtonColors(contentColor = tint),
            ) { Text(label, fontWeight = FontWeight.SemiBold) }
        }
    }
}

@Composable
private fun SubjectSelectRow(state: SrsUiState, onPick: (String) -> Unit) {
    var expanded by remember { mutableStateOf(false) }
    val selectedName = state.subjects.firstOrNull { it.key == state.subjectKey }
        ?.let { "${it.subjectName} (${it.className})" }
        ?: state.subjectKey.ifEmpty { "No subjects" }
    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        Text("Subject", style = MaterialTheme.typography.labelMedium)
        OutlinedButton(onClick = { expanded = true }) { Text(selectedName) }
        DropdownMenu(expanded = expanded, onDismissRequest = { expanded = false }) {
            state.subjects.forEach { subject ->
                DropdownMenuItem(
                    text = { Text("${subject.subjectName} (${subject.className})") },
                    onClick = {
                        onPick(subject.key)
                        expanded = false
                    },
                )
            }
        }
    }
}

@Composable
private fun EmptyDeckCard(onOpenPyqs: () -> Unit) {
    Card(colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant)) {
        Column(Modifier.padding(20.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Text("Cards for this subject", style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.SemiBold)
            Text(
                "Notes — Under Progress",
                style = MaterialTheme.typography.labelSmall,
                fontWeight = FontWeight.Bold,
                color = FlashcardTokens.tealPrimary,
            )
            Text(
                "No concept notes or past questions are indexed for this subject yet. Cards appear here as the pyq-bank grows.",
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
            TextButton(onClick = onOpenPyqs) { Text("← PYQ bank") }
        }
    }
}

@Composable
private fun DeckCard(state: SrsUiState, onReveal: () -> Unit, onGrade: (Int) -> Unit) {
    val current = state.current
    RnDirectionalContent(
        targetState = current?.id,
        isForward = { _, _ -> true },
        label = "srsCardProgression",
    ) { _ ->
        Card(
            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
            shape = RnShapes.lg,
            elevation = CardDefaults.cardElevation(defaultElevation = RnElevation.Level2),
            border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline.copy(alpha = 0.6f)),
        ) {
            Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                Text(
                    current?.let { c ->
                        when (c.kind) {
                            "concept" -> "Concept"
                            "pyq" -> "Past question"
                            else -> "Drill"
                        }
                    } ?: "All done",
                    style = MaterialTheme.typography.titleSmall,
                    fontWeight = FontWeight.SemiBold,
                )
                Text(
                    "${state.dueCount} due, ${state.freshCount} new today, ${state.deckSize} cards in deck",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
                if (current != null) {
                    RnFlipCard(
                        flipped = state.revealed,
                        modifier = Modifier.fillMaxWidth(),
                        onClick = if (!state.revealed) onReveal else null,
                        front = {
                            Card(
                                modifier = Modifier.fillMaxWidth(),
                                shape = RnShapes.md,
                                colors = CardDefaults.cardColors(
                                    containerColor = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.45f),
                                ),
                            ) {
                                Column(
                                    Modifier.fillMaxWidth().padding(14.dp),
                                    verticalArrangement = Arrangement.spacedBy(8.dp),
                                ) {
                                    MathText(
                                        text = current.front,
                                        style = MaterialTheme.typography.bodyMedium,
                                        color = MaterialTheme.colorScheme.onSurface,
                                    )
                                    Text(
                                        "Tap card to flip",
                                        style = MaterialTheme.typography.labelSmall,
                                        color = FlashcardTokens.tealPrimary,
                                    )
                                }
                            }
                        },
                        back = {
                            Card(
                                modifier = Modifier.fillMaxWidth(),
                                shape = RnShapes.md,
                                colors = CardDefaults.cardColors(
                                    containerColor = FlashcardTokens.tealSoftBg,
                                ),
                                border = BorderStroke(1.dp, FlashcardTokens.tealPrimary.copy(alpha = 0.35f)),
                            ) {
                                Column(
                                    Modifier.fillMaxWidth().padding(14.dp),
                                    verticalArrangement = Arrangement.spacedBy(8.dp),
                                ) {
                                    Text(
                                        current.front,
                                        style = MaterialTheme.typography.labelMedium,
                                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                                    )
                                    MathText(
                                        text = current.back,
                                        style = MaterialTheme.typography.bodyMedium,
                                        color = MaterialTheme.colorScheme.onSurface,
                                    )
                                }
                            }
                        },
                    )
                    AnimatedVisibility(
                        visible = !state.revealed,
                        enter = fadeIn(tween(RnMotion.FAST_MS, easing = RnMotion.EnterEasing)),
                        exit = fadeOut(tween(RnMotion.FAST_MS, easing = RnMotion.ExitEasing)),
                    ) {
                        Button(
                            onClick = onReveal,
                            colors = ButtonDefaults.buttonColors(containerColor = FlashcardTokens.tealPrimary),
                        ) { Text("Show answer") }
                    }
                    AnimatedVisibility(
                        visible = state.revealed,
                        enter = fadeIn(tween(RnMotion.BASE_MS, easing = RnMotion.EnterEasing)) +
                            expandVertically(tween(RnMotion.BASE_MS, easing = RnMotion.EnterEasing)),
                        exit = fadeOut(tween(RnMotion.FAST_MS, easing = RnMotion.ExitEasing)) +
                            shrinkVertically(tween(RnMotion.FAST_MS, easing = RnMotion.ExitEasing)),
                    ) {
                        GradeChoices(onGrade = onGrade)
                    }
                } else {
                    Text(
                        "Nothing due. Come back tomorrow.",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                }
            }
        }
    }
}
