package com.ravikisan.platform.compose.ui.screens.practicehistory

import android.content.Context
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
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowBack
import androidx.compose.material.icons.rounded.Check
import androidx.compose.material.icons.rounded.CreateNewFolder
import androidx.compose.material.icons.rounded.DeleteOutline
import androidx.compose.material.icons.rounded.Layers
import androidx.compose.material.icons.rounded.PlayArrow
import androidx.compose.material.icons.rounded.Psychology
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.ravikisan.platform.compose.data.analytics.StudyActivityTracker
import com.ravikisan.platform.compose.data.session.SessionStore
import com.ravikisan.platform.compose.ui.components.reader.MathText
import com.ravikisan.platform.compose.ui.screens.practicehistory.local.PracticeAttempt
import com.ravikisan.platform.compose.ui.screens.practicehistory.local.PracticeLogStore
import com.ravikisan.platform.compose.ui.screens.practicehistory.local.parsePracticeLog
import com.ravikisan.platform.compose.ui.screens.srs.FlashcardCard
import com.ravikisan.platform.compose.ui.screens.srs.FlashcardDeck
import com.ravikisan.platform.compose.ui.screens.srs.decodeFlashcardDecks
import com.ravikisan.platform.compose.ui.screens.srs.encodeFlashcardDecks
import com.ravikisan.platform.compose.ui.screens.srs.local.FlashcardDeckStore
import com.ravikisan.platform.compose.ui.screens.study.StudyAccessLevel
import com.ravikisan.platform.compose.ui.screens.study.studyAccessLevelFor
import dagger.hilt.android.lifecycle.HiltViewModel
import dagger.hilt.android.qualifiers.ApplicationContext
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import java.time.Instant
import java.util.UUID
import javax.inject.Inject

/** Back-compatible model kept for PracticeHistory callers & tests. */
data class MistakeEntry(
    val prompt: String,
    val topic: String,
    val chosen: String,
    val answer: String,
    val explanation: String,
    val subjectLabel: String,
    val createdAt: String,
)

/** Flatten wrong review items across attempts (newest first, one per prompt). */
fun buildMistakeEntries(attempts: List<PracticeAttempt>): List<MistakeEntry> {
    val seen = mutableSetOf<String>()
    val entries = mutableListOf<MistakeEntry>()
    for (attempt in attempts) {
        for (item in attempt.review) {
            if (item.correct) continue
            val prompt = item.prompt.trim()
            if (prompt.isEmpty() || !seen.add(prompt)) continue
            entries += MistakeEntry(
                prompt = prompt,
                topic = item.topic.ifBlank { attempt.topic.orEmpty() },
                chosen = item.chosen,
                answer = item.answer,
                explanation = item.explanation,
                subjectLabel = attempt.subjectLabel.ifBlank { attempt.subjectSlug },
                createdAt = attempt.createdAt,
            )
        }
    }
    return entries
}

private val TealTop = Color(0xFF0E7490)
private val TealDeep = Color(0xFF095873)
private val RoseSoft = Color(0xFFFFF1F2)
private val RoseBorder = Color(0xFFFECDD3)
private val RoseFg = Color(0xFFBE123C)
private val GreenFg = Color(0xFF15803D)
private val GreenSoft = Color(0xFFDCFCE7)
private val AmberSoft = Color(0xFFFEF3C7)
private val AmberFg = Color(0xFFB45309)

data class MistakeBankUiState(
    val access: StudyAccessLevel = StudyAccessLevel.GUEST,
    val loading: Boolean = true,
    val items: List<StoredMistakeItem> = emptyList(),
    val entries: List<MistakeEntry> = emptyList(),
    val tab: String = "to_fix", // "to_fix" | "mastered"
    val selectedSubject: String = "All",
    val drilling: Boolean = false,
    val drillQueue: List<StoredMistakeItem> = emptyList(),
    val drillIndex: Int = 0,
    val drillRevealed: Boolean = false,
    val showSaveDeckSheet: Boolean = false,
    val savedDeckNotice: String? = null,
)

@HiltViewModel
class MistakeBankViewModel @Inject constructor(
    private val store: PracticeLogStore,
    private val session: SessionStore,
    private val flashcardDeckStore: FlashcardDeckStore,
    @ApplicationContext private val appContext: Context,
) : ViewModel() {
    private val _state = MutableStateFlow(MistakeBankUiState())
    val state: StateFlow<MistakeBankUiState> = _state.asStateFlow()

    init {
        val user = session.getUser()
        val access = studyAccessLevelFor(user)
        _state.value = _state.value.copy(access = access)
        MistakeBankStore.startListening(appContext, user?.id)

        viewModelScope.launch {
            MistakeBankStore.items.collect { liveItems ->
                _state.value = _state.value.copy(items = liveItems, loading = false)
            }
        }
        refresh()
    }

    fun refresh() {
        val user = session.getUser()
        val uid = user?.id
        MistakeBankStore.startListening(appContext, uid)
        viewModelScope.launch {
            val legacyEntries = buildMistakeEntries(parsePracticeLog(store.readRaw()))
            // Seed legacy practice-log mistakes into the all-subject Firebase Mistake Bank.
            val converted = legacyEntries.map { e ->
                StoredMistakeItem(
                    id = MistakeBankStore.mistakeIdFor(e.prompt),
                    prompt = e.prompt,
                    chosen = e.chosen,
                    correctAnswer = e.answer,
                    explanation = e.explanation,
                    subject = e.subjectLabel.ifBlank { "General" },
                    source = "Quiz",
                    topic = e.topic,
                    createdAt = e.createdAt,
                )
            }
            val existingIds = MistakeBankStore.loadMistakes(appContext, uid).map { it.id }.toSet()
            val missing = converted.filterNot { it.id in existingIds }
            if (missing.isNotEmpty()) {
                MistakeBankStore.recordMistakes(appContext, uid, missing)
            }
            _state.value = _state.value.copy(
                loading = false,
                entries = legacyEntries,
                items = MistakeBankStore.loadMistakes(appContext, uid),
            )
        }
    }

    fun selectTab(tab: String) {
        _state.value = _state.value.copy(tab = tab)
    }

    fun selectSubject(subject: String) {
        _state.value = _state.value.copy(selectedSubject = subject)
    }

    fun deleteMistake(id: String) {
        MistakeBankStore.deleteMistake(appContext, session.getUser()?.id, id)
    }

    fun startDrill(targets: List<StoredMistakeItem>) {
        if (targets.isEmpty()) return
        _state.value = _state.value.copy(
            drilling = true,
            drillQueue = targets,
            drillIndex = 0,
            drillRevealed = false,
            savedDeckNotice = null,
        )
    }

    fun exitDrill() {
        _state.value = _state.value.copy(drilling = false, drillQueue = emptyList(), drillIndex = 0, drillRevealed = false)
    }

    fun revealDrillAnswer() {
        _state.value = _state.value.copy(drillRevealed = true)
    }

    fun gradeDrillItem(correct: Boolean) {
        val s = _state.value
        val item = s.drillQueue.getOrNull(s.drillIndex) ?: return
        val uid = session.getUser()?.id
        MistakeBankStore.markDrillResult(appContext, uid, item.id, correct)
        StudyActivityTracker.recordQuiz(
            context = appContext,
            uid = uid,
            durationSec = 60,
            accuracyPct = if (correct) 100 else 0,
            subject = item.subject,
        )
        val nextIdx = s.drillIndex + 1
        if (nextIdx >= s.drillQueue.size) {
            _state.value = s.copy(drilling = false, drillQueue = emptyList(), drillIndex = 0, drillRevealed = false)
        } else {
            _state.value = s.copy(drillIndex = nextIdx, drillRevealed = false)
        }
    }

    fun openSaveDeckSheet() {
        _state.value = _state.value.copy(showSaveDeckSheet = true)
    }

    fun dismissSaveDeckSheet() {
        _state.value = _state.value.copy(showSaveDeckSheet = false)
    }

    fun saveFilteredToMyDecks(deckName: String, cardsSource: List<StoredMistakeItem>) {
        val cleanName = deckName.trim().ifBlank { "Mistake Bank Revision" }
        if (cardsSource.isEmpty()) {
            _state.value = _state.value.copy(showSaveDeckSheet = false)
            return
        }
        viewModelScope.launch {
            val nowIso = Instant.now().toString()
            val existing = decodeFlashcardDecks(flashcardDeckStore.readRaw())
            val newDeck = FlashcardDeck(
                id = "deck-${UUID.randomUUID()}",
                title = cleanName,
                subject = _state.value.selectedSubject.takeIf { it != "All" } ?: "General",
                cards = cardsSource.map { m ->
                    FlashcardCard(
                        id = "fc-${UUID.randomUUID()}",
                        front = m.prompt,
                        back = buildString {
                            append(m.correctAnswer)
                            if (m.explanation.isNotBlank()) append("\n\n").append(m.explanation)
                        },
                        createdAt = nowIso,
                    )
                },
                createdAt = nowIso,
                updatedAt = nowIso,
                source = "manual",
            )
            flashcardDeckStore.writeRaw(encodeFlashcardDecks(listOf(newDeck) + existing))
            _state.value = _state.value.copy(
                showSaveDeckSheet = false,
                savedDeckNotice = "Saved ${newDeck.cards.size} cards to \"$cleanName\".",
            )
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun MistakeBankScreen(
    onGoHome: () -> Unit = {},
    onStartPractice: () -> Unit = {},
    onBack: () -> Unit = onGoHome,
    onOpenFlashcards: () -> Unit = {},
    viewModel: MistakeBankViewModel = hiltViewModel(),
) {
    val state by viewModel.state.collectAsState()

    val toFixAll = remember(state.items) { state.items.filter { !it.mastered } }
    val masteredAll = remember(state.items) { state.items.filter { it.mastered } }
    val activeList = if (state.tab == "mastered") masteredAll else toFixAll
    val availableSubjects = remember(state.items) {
        val extras = state.items.map { it.subject }.filter { it.isNotBlank() && it !in ALL_MISTAKE_SUBJECTS }.distinct()
        listOf("All") + ALL_MISTAKE_SUBJECTS + extras
    }
    val filtered = remember(activeList, state.selectedSubject) {
        if (state.selectedSubject == "All") activeList
        else activeList.filter { it.subject.equals(state.selectedSubject, ignoreCase = true) }
    }

    Scaffold(
        containerColor = MaterialTheme.colorScheme.background,
        topBar = {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(Brush.verticalGradient(listOf(TealTop, TealDeep)))
                    .statusBarsPadding()
                    .padding(horizontal = 6.dp, vertical = 10.dp),
            ) {
                IconButton(
                    onClick = if (state.drilling) viewModel::exitDrill else onBack,
                    modifier = Modifier.align(Alignment.CenterStart),
                ) {
                    Icon(Icons.AutoMirrored.Rounded.ArrowBack, contentDescription = "Back", tint = Color.White)
                }
                Text(
                    text = if (state.drilling) "Fix Mistakes" else "Mistake Bank",
                    color = Color.White,
                    style = MaterialTheme.typography.titleMedium,
                    fontWeight = FontWeight.Bold,
                    modifier = Modifier.align(Alignment.Center),
                )
                IconButton(
                    onClick = { if (filtered.isNotEmpty()) viewModel.openSaveDeckSheet() else onOpenFlashcards() },
                    modifier = Modifier.align(Alignment.CenterEnd),
                ) {
                    Icon(Icons.Rounded.Layers, contentDescription = "Save to Flashcards", tint = Color.White)
                }
            }
        },
    ) { innerPadding ->
        if (state.drilling) {
            val item = state.drillQueue.getOrNull(state.drillIndex)
            if (item != null) {
                MistakeDrillView(
                    item = item,
                    position = state.drillIndex + 1,
                    total = state.drillQueue.size,
                    revealed = state.drillRevealed,
                    onReveal = viewModel::revealDrillAnswer,
                    onGrade = viewModel::gradeDrillItem,
                    modifier = Modifier.padding(innerPadding),
                )
            }
            return@Scaffold
        }

        LazyColumn(
            modifier = Modifier
                .fillMaxSize()
                .padding(innerPadding),
            contentPadding = PaddingValues(16.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            // 2-in-a-Row Mastery Graduation Banner
            item {
                Surface(
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(18.dp),
                    color = RoseSoft,
                    border = BorderStroke(1.dp, RoseBorder),
                ) {
                    Row(
                        modifier = Modifier.padding(14.dp),
                        horizontalArrangement = Arrangement.spacedBy(12.dp),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Box(
                            modifier = Modifier
                                .size(44.dp)
                                .clip(RoundedCornerShape(14.dp))
                                .background(Color(0xFFFFE4E6)),
                            contentAlignment = Alignment.Center,
                        ) {
                            Icon(Icons.Rounded.Psychology, contentDescription = null, tint = RoseFg, modifier = Modifier.size(24.dp))
                        }
                        Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
                            Text(
                                "2-in-a-Row Mastery Graduation",
                                style = MaterialTheme.typography.titleSmall,
                                fontWeight = FontWeight.Bold,
                                color = Color(0xFF0F172A),
                            )
                            Text(
                                "Missed questions from Quizzes, Practicals & Mock Exams auto-save across all subjects here and clear once you answer them right twice in a row.",
                                style = MaterialTheme.typography.bodySmall,
                                color = Color(0xFF475569),
                            )
                        }
                    }
                }
            }

            state.savedDeckNotice?.let { notice ->
                item {
                    Surface(
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(12.dp),
                        color = GreenSoft,
                        border = BorderStroke(1.dp, Color(0xFF86EFAC)),
                    ) {
                        Row(
                            modifier = Modifier.padding(12.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.SpaceBetween,
                        ) {
                            Text(notice, color = GreenFg, style = MaterialTheme.typography.bodySmall, fontWeight = FontWeight.SemiBold, modifier = Modifier.weight(1f))
                            Text(
                                "Open",
                                color = TealDeep,
                                style = MaterialTheme.typography.labelMedium,
                                fontWeight = FontWeight.Bold,
                                modifier = Modifier.clickable(onClick = onOpenFlashcards).padding(start = 10.dp),
                            )
                        }
                    }
                }
            }

            // Segmented Tabs: To Fix (N) | Mastered (M)
            item {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(10.dp),
                ) {
                    MistakeTabPill(
                        label = "To Fix (${toFixAll.size})",
                        selected = state.tab == "to_fix",
                        onClick = { viewModel.selectTab("to_fix") },
                        modifier = Modifier.weight(1f),
                    )
                    MistakeTabPill(
                        label = "Mastered (${masteredAll.size})",
                        selected = state.tab == "mastered",
                        onClick = { viewModel.selectTab("mastered") },
                        modifier = Modifier.weight(1f),
                    )
                }
            }

            // All-subjects horizontal filter chips
            item {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .horizontalScroll(rememberScrollState()),
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    availableSubjects.forEach { subj ->
                        val selected = state.selectedSubject == subj
                        Surface(
                            shape = RoundedCornerShape(12.dp),
                            color = if (selected) Color(0xFFE0F2FE) else MaterialTheme.colorScheme.surface,
                            border = BorderStroke(1.dp, if (selected) TealDeep else Color(0xFFDDE5EE)),
                            modifier = Modifier.clickable { viewModel.selectSubject(subj) },
                        ) {
                            Row(
                                modifier = Modifier.padding(horizontal = 12.dp, vertical = 7.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(4.dp),
                            ) {
                                if (selected) {
                                    Icon(Icons.Rounded.Check, contentDescription = null, tint = TealDeep, modifier = Modifier.size(14.dp))
                                }
                                Text(
                                    text = subj,
                                    style = MaterialTheme.typography.labelMedium,
                                    fontWeight = if (selected) FontWeight.Bold else FontWeight.Medium,
                                    color = if (selected) TealDeep else MaterialTheme.colorScheme.onSurface,
                                    maxLines = 1,
                                )
                            }
                        }
                    }
                }
            }

            // Primary actions: Fix N Mistakes + Flashcards
            item {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(10.dp),
                ) {
                    Button(
                        onClick = { viewModel.startDrill(filtered) },
                        enabled = filtered.isNotEmpty(),
                        shape = RoundedCornerShape(14.dp),
                        colors = ButtonDefaults.buttonColors(containerColor = TealDeep),
                        modifier = Modifier.weight(1.35f).height(46.dp),
                    ) {
                        Icon(Icons.Rounded.PlayArrow, contentDescription = null, modifier = Modifier.size(18.dp))
                        Spacer(Modifier.width(4.dp))
                        Text(
                            "Fix ${filtered.size} ${if (filtered.size == 1) "Mistake" else "Mistakes"}",
                            fontWeight = FontWeight.Bold,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                        )
                    }
                    OutlinedButton(
                        onClick = { if (filtered.isNotEmpty()) viewModel.openSaveDeckSheet() else onOpenFlashcards() },
                        shape = RoundedCornerShape(14.dp),
                        border = BorderStroke(1.2.dp, TealDeep.copy(alpha = 0.65f)),
                        colors = ButtonDefaults.outlinedButtonColors(contentColor = TealDeep),
                        modifier = Modifier.weight(1f).height(46.dp),
                    ) {
                        Icon(Icons.Rounded.Layers, contentDescription = null, modifier = Modifier.size(17.dp))
                        Spacer(Modifier.width(6.dp))
                        Text("Flashcards", fontWeight = FontWeight.Bold)
                    }
                }
            }

            if (filtered.isEmpty()) {
                item {
                    Surface(
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(18.dp),
                        color = MaterialTheme.colorScheme.surface,
                        border = BorderStroke(1.dp, Color(0xFFE2E8F0)),
                    ) {
                        Column(
                            modifier = Modifier.padding(28.dp),
                            horizontalAlignment = Alignment.CenterHorizontally,
                            verticalArrangement = Arrangement.spacedBy(8.dp),
                        ) {
                            Text(
                                if (state.tab == "mastered") "No mastered questions yet" else "No mistakes recorded yet",
                                style = MaterialTheme.typography.titleMedium,
                                fontWeight = FontWeight.Bold,
                            )
                            Text(
                                if (state.tab == "mastered") "Answer missed questions right twice in a row to graduate them here."
                                else "Wrong answers from any subject or practical quiz automatically appear here.",
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                            )
                        }
                    }
                }
            } else {
                items(filtered, key = { it.id }) { item ->
                    MistakeItemCard(item = item, onDelete = { viewModel.deleteMistake(item.id) })
                }
            }
        }
    }

    if (state.showSaveDeckSheet) {
        SaveMistakesToDeckSheet(
            count = filtered.size,
            onDismiss = viewModel::dismissSaveDeckSheet,
            onSave = { name -> viewModel.saveFilteredToMyDecks(name, filtered) },
        )
    }
}

@Composable
private fun MistakeTabPill(label: String, selected: Boolean, onClick: () -> Unit, modifier: Modifier = Modifier) {
    Surface(
        modifier = modifier.clickable(onClick = onClick),
        shape = RoundedCornerShape(12.dp),
        color = if (selected) Color(0xFFDFEDF4) else Color(0xFFF1F5F9),
    ) {
        Row(
            modifier = Modifier.padding(vertical = 10.dp),
            horizontalArrangement = Arrangement.Center,
            verticalAlignment = Alignment.CenterVertically,
        ) {
            if (selected) {
                Icon(Icons.Rounded.Check, contentDescription = null, tint = Color(0xFF0F172A), modifier = Modifier.size(16.dp))
                Spacer(Modifier.width(4.dp))
            }
            Text(
                text = label,
                style = MaterialTheme.typography.labelLarge,
                fontWeight = FontWeight.Bold,
                color = if (selected) Color(0xFF0F172A) else Color(0xFF475569),
            )
        }
    }
}

@Composable
private fun MistakeItemCard(item: StoredMistakeItem, onDelete: () -> Unit) {
    val streakBg = when {
        item.mastered -> GreenSoft
        item.streak == 1 -> AmberSoft
        else -> RoseSoft
    }
    val streakFg = when {
        item.mastered -> GreenFg
        item.streak == 1 -> AmberFg
        else -> RoseFg
    }
    val streakLabel = if (item.mastered) "2/2 Mastered" else "${item.streak}/2 streak"

    Surface(
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(18.dp),
        color = MaterialTheme.colorScheme.surface,
        border = BorderStroke(1.dp, Color(0xFFE2E8F0)),
        shadowElevation = 2.dp,
    ) {
        Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Surface(shape = RoundedCornerShape(999.dp), color = Color(0xFFE0F2FE)) {
                    Text(
                        item.subject,
                        color = TealDeep,
                        style = MaterialTheme.typography.labelSmall,
                        fontWeight = FontWeight.Bold,
                        modifier = Modifier.padding(horizontal = 9.dp, vertical = 3.dp),
                    )
                }
                Spacer(Modifier.width(8.dp))
                Text(item.source, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant, modifier = Modifier.weight(1f))
                Surface(shape = RoundedCornerShape(999.dp), color = streakBg) {
                    Text(
                        streakLabel,
                        color = streakFg,
                        style = MaterialTheme.typography.labelSmall,
                        fontWeight = FontWeight.Bold,
                        modifier = Modifier.padding(horizontal = 9.dp, vertical = 3.dp),
                    )
                }
                IconButton(onClick = onDelete, modifier = Modifier.size(30.dp)) {
                    Icon(Icons.Rounded.DeleteOutline, contentDescription = "Delete mistake", modifier = Modifier.size(18.dp))
                }
            }

            MathText(
                text = item.prompt,
                style = MaterialTheme.typography.bodyLarge.copy(fontWeight = FontWeight.Bold),
                color = MaterialTheme.colorScheme.onSurface,
            )

            Text(
                text = "Correct Answer: ${item.correctAnswer}",
                style = MaterialTheme.typography.bodyMedium,
                fontWeight = FontWeight.SemiBold,
                color = GreenFg,
            )

            if (item.explanation.isNotBlank()) {
                MathText(
                    text = item.explanation,
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
        }
    }
}

@Composable
private fun MistakeDrillView(
    item: StoredMistakeItem,
    position: Int,
    total: Int,
    revealed: Boolean,
    onReveal: () -> Unit,
    onGrade: (Boolean) -> Unit,
    modifier: Modifier = Modifier,
) {
    Column(
        modifier = modifier.fillMaxSize().padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp),
    ) {
        Text(
            "Question $position of $total · ${item.subject} · ${item.streak}/2 streak",
            style = MaterialTheme.typography.labelMedium,
            color = TealDeep,
            fontWeight = FontWeight.Bold,
        )
        Surface(
            modifier = Modifier.fillMaxWidth(),
            shape = RoundedCornerShape(18.dp),
            color = MaterialTheme.colorScheme.surface,
            border = BorderStroke(1.dp, Color(0xFFE2E8F0)),
        ) {
            Column(modifier = Modifier.padding(20.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                MathText(
                    text = item.prompt,
                    style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold),
                    color = MaterialTheme.colorScheme.onSurface,
                )
                if (revealed) {
                    Surface(shape = RoundedCornerShape(12.dp), color = GreenSoft) {
                        Column(modifier = Modifier.fillMaxWidth().padding(14.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                            Text("Correct Answer", style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.Bold, color = GreenFg)
                            MathText(text = item.correctAnswer, style = MaterialTheme.typography.bodyMedium, color = GreenFg)
                        }
                    }
                    if (item.explanation.isNotBlank()) {
                        MathText(text = item.explanation, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                }
            }
        }
        if (!revealed) {
            Button(
                onClick = onReveal,
                shape = RoundedCornerShape(14.dp),
                colors = ButtonDefaults.buttonColors(containerColor = TealDeep),
                modifier = Modifier.fillMaxWidth().height(50.dp),
            ) { Text("Reveal Answer", fontWeight = FontWeight.Bold) }
        } else {
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                OutlinedButton(
                    onClick = { onGrade(false) },
                    shape = RoundedCornerShape(14.dp),
                    border = BorderStroke(1.2.dp, RoseFg),
                    colors = ButtonDefaults.outlinedButtonColors(contentColor = RoseFg),
                    modifier = Modifier.weight(1f).height(50.dp),
                ) { Text("Missed Again", fontWeight = FontWeight.Bold) }
                Button(
                    onClick = { onGrade(true) },
                    shape = RoundedCornerShape(14.dp),
                    colors = ButtonDefaults.buttonColors(containerColor = GreenFg),
                    modifier = Modifier.weight(1f).height(50.dp),
                ) { Text("Got It Right!", fontWeight = FontWeight.Bold) }
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun SaveMistakesToDeckSheet(
    count: Int,
    onDismiss: () -> Unit,
    onSave: (String) -> Unit,
) {
    val sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)
    var deckName by remember { mutableStateOf("Mistake Bank Revision") }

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
            verticalArrangement = Arrangement.spacedBy(14.dp),
        ) {
            Text(
                "Save $count ${if (count == 1) "card" else "cards"} to My Decks",
                style = MaterialTheme.typography.titleMedium,
                fontWeight = FontWeight.Bold,
            )
            OutlinedTextField(
                value = deckName,
                onValueChange = { deckName = it },
                label = { Text("New deck name") },
                singleLine = true,
                shape = RoundedCornerShape(14.dp),
                colors = OutlinedTextFieldDefaults.colors(
                    focusedContainerColor = Color(0xFFF1F5F9),
                    unfocusedContainerColor = Color(0xFFF1F5F9),
                    focusedBorderColor = TealDeep,
                ),
                modifier = Modifier.fillMaxWidth(),
            )
            Button(
                onClick = { onSave(deckName) },
                enabled = deckName.trim().isNotEmpty(),
                shape = RoundedCornerShape(14.dp),
                colors = ButtonDefaults.buttonColors(containerColor = TealDeep),
                modifier = Modifier.fillMaxWidth().height(50.dp),
            ) {
                Icon(Icons.Rounded.CreateNewFolder, contentDescription = null, modifier = Modifier.size(18.dp))
                Spacer(Modifier.width(8.dp))
                Text("Create new deck", fontWeight = FontWeight.Bold)
            }
        }
    }
}
