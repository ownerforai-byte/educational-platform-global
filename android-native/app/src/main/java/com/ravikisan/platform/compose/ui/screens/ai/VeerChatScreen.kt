package com.ravikisan.platform.compose.ui.screens.ai

import android.app.Activity
import android.content.Intent
import android.speech.RecognizerIntent
import com.ravikisan.platform.compose.ui.components.chat.rememberChatAttachments
import com.ravikisan.platform.compose.ui.components.chat.rememberVoiceInput
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.ime
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material.icons.filled.ChevronRight
import androidx.compose.material.icons.filled.DeleteOutline
import androidx.compose.material.icons.filled.History
import androidx.compose.material.icons.outlined.Warning
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import androidx.lifecycle.compose.LocalLifecycleOwner
import com.ravikisan.platform.compose.navigation.Routes
import com.ravikisan.platform.compose.ui.components.chat.ChatBubble
import com.ravikisan.platform.compose.ui.components.chat.ChatComposer
import com.ravikisan.platform.compose.ui.components.chat.ChatThinkingBubble
import com.ravikisan.platform.compose.ui.components.chat.VeerChip
import com.ravikisan.platform.compose.ui.components.chat.VeerScroll
import com.ravikisan.platform.compose.ui.components.chat.VeerSection
import com.ravikisan.platform.compose.ui.components.chat.encodeImageUriToDataUrl
import com.ravikisan.platform.compose.ui.theme.RnAccent

/**
 * Veer chat — native counterpart of `/chat` (`TutorConsole` + `ChatHome`):
 * - Gradient header with live [AiStatusDot], spark badge, and New Chat (`+`)
 * - Mode picker rail (`General`, `Physics`, `Chemistry`, `Biology`, `Mathematics`, `नेपाली`, `Grammar`)
 * - Opening `ChatHome`: greeting card, Recent Chats strip with `"See all ›"`,
 *   Knowledge / Ideas / Derivations lenses, and mode starters
 * - Live SSE streaming bubbles with Copy / Regenerate / Deeper / Shorter / Summarize / Quiz me
 * - Full [ChatComposer] with photo attachments, voice input, and prompt enhancer
 */

const val GO_DEEPER_INSTRUCTION =
    "Go deeper on your last answer: add the underlying intuition, the full step-by-step working, " +
        "the derivation where it applies, a worked example, and the exam angle — keep everything you already said correct."

const val KEEP_IT_SHORT_INSTRUCTION =
    "Keep it short now: same topic, same correctness, but compress it to the essentials — the core " +
        "definition, the key formula(e), and one exam-ready line. Drop repetition, keep the 250-word minimum."

/**
 * The inline Curated Notes chat in the topic screen sends the topic-scoped
 * overview request as a normal Veer turn (owner 2026-12-16: "trigger the veer
 * chat directly there … just save it inside as history"). Exposed here so the
 * tab composes the same sentence the standalone chat would.
 */
fun curatedNotesPrompt(
    classLabel: String,
    subjectLabel: String,
    chapterLabel: String,
    topicTitle: String,
): String =
    "Write curated revision notes for $topicTitle — $chapterLabel · $subjectLabel · $classLabel. " +
        "Give a short overview of the topic, then 20–40 exam-focused bullet notes: key definitions, " +
        "core formulas, one worked example where it helps, common mistakes and quick self-checks. " +
        "Keep it exam-ready and compact."

val VEER_CHAT_SUGGESTIONS: List<Pair<String, String>> = listOf(
    "Today's deep plan" to "Build today's deepest study plan from our chat and the NEB Class 11–12 syllabus: subject order, proofs to attempt, misconceptions to kill, and one exam-grade check per focus.",
    "Deep learning map" to "Map my learning history from this chat subject by subject at full depth: what I understand, what is half-formed, and the exact next concept chain to climb.",
    "Mastery check" to "Audit my progress from chat history like a strict professor: strengths, weak mechanisms, missing derivations, and the next three deep moves with why each matters.",
    "Scholar habits" to "Design elite daily scholar habits (reading, writing, derivation practice, revision) as timed tasks grounded in our chat — concrete, hard enough to grow.",
    "Root weaknesses" to "Dig out my weak points from chat history to their syllabus roots. For each: the misconception, the correct mechanism, and one tough practice that proves the fix.",
    "Concept forge" to "Forge the key terms from our recent topics: precise definition, contrast with the nearest neighbour, one derivation or law link, and a trap students fall into.",
    "Deep 20-min sprint" to "Give a 20-minute deep revision sprint from our history: re-derive one result, rewrite one explanation, answer one hard check. No fluff.",
    "Board-level ideas" to "Give board-exam style ideas for topics we've touched: mark-worthy structure, common examiner traps, and one full model answer outline at depth.",
    // Nepali-medium and Nepal-context ideas, so the pool is not only English examples.
    "नेपालीमा पढाउनुहोस्" to "Explain the last topic we discussed entirely in Nepali (नेपाली), with NEB-style terminology and one example.",
    "कविता व्याख्या" to "Pick one Nepali poem from the NEB syllabus and analyse it fully: theme, rasa, alankar, metre and a model answer.",
    "नेपालको विज्ञान" to "Connect what we're studying to Nepal: hydropower, Himalayan climate, biodiversity of the Terai vs the mountains - with numbers.",
    "छन्द पहिचान" to "Identify and explain the metre (छन्द) of a Nepali verse, then write one line of your own in the same metre.",
    "इतिहास र संस्कृति" to "Teach the historical or cultural background of a topic we've touched from a Nepali perspective, with dates and sources.",
    "मौसम र ऋतु" to "Explain the science behind Nepal's seasons (मनसुन, हिमपात, तापक्रम) and how they shape study and health.",
    "परीक्षाको रणनीति" to "Build a NEB exam strategy for my subjects: time per section, which questions to attempt first, and how to gain marks fast.",
    "दैनिक अभ्यास" to "Give me a daily practice routine in both English and Nepali for the subjects I'm weakest in, with time boxes.",
)

private val LENS_PROMPTS = listOf(
    "Knowledge" to "Teach the deepest core knowledge for this subject: precise definitions, syllabus anchors, contrasts, and one hard check that proves mastery.",
    "Ideas" to "Open the richest idea-space for this subject: mechanisms, mental models, cross-links, and exam-grade intuition.",
    "Derivations" to "Derive the central result for this subject from first principles with full working, reasons on every line, and the exam form of the result.",
)

@Composable
fun VeerChatScreen(
    onNavigate: (String) -> Unit = {},
    viewModel: VeerChatViewModel = hiltViewModel(),
) {
    val messages by viewModel.messages.collectAsState()
    val isStreaming by viewModel.isStreaming.collectAsState()
    val phase by viewModel.phase.collectAsState()
    val error by viewModel.error.collectAsState()
    val errorStatus by viewModel.errorStatus.collectAsState()
    val mode by viewModel.mode.collectAsState()
    val lens by viewModel.lens.collectAsState()
    val online by viewModel.online.collectAsState()
    val spark by viewModel.spark.collectAsState()
    val sessions by viewModel.sessions.collectAsState()
    val enhancing by viewModel.enhancing.collectAsState()
    val enhancedDraft by viewModel.enhancedDraft.collectAsState()
    val attachments by viewModel.attachments.collectAsState()
    var input by remember { mutableStateOf("") }
    var pendingDeleteSession by remember { mutableStateOf<String?>(null) }
    val listState = rememberLazyListState()
    val context = LocalContext.current
    // Verner AI is ad-funded: EVERY send plays a rewarded ad before the reply.
    // Reward earned -> send; ad unavailable (offline/no fill) -> preload + send
    // with a toast so chat never dead-ends; dismissed early without reward ->
    // no reply and the typed question stays in the composer.
    fun sendWithAdGate(prompt: String, onSent: (() -> Unit)? = null) {
        val proceedFlag = java.util.concurrent.atomic.AtomicBoolean(false)
        val proceedOnce = {
            if (proceedFlag.compareAndSet(false, true)) {
                viewModel.send(prompt)
                onSent?.invoke()
            }
        }
        com.ravikisan.platform.compose.ui.components.ads.RewardedAdManager.showRewardedOrInterstitial(
            context = context,
            onRewarded = { _, _ -> proceedOnce() },
            onUnavailable = {
                com.ravikisan.platform.compose.ui.components.ads.RewardedAdManager.preloadAll(context)
                android.widget.Toast.makeText(
                    context,
                    "Ad not ready yet — sending your question.",
                    android.widget.Toast.LENGTH_SHORT,
                ).show()
                proceedOnce()
            },
            onDismissed = {
                if (!proceedFlag.get()) {
                    android.widget.Toast.makeText(
                        context,
                        "Watch the ad to get Verner's reply.",
                        android.widget.Toast.LENGTH_SHORT,
                    ).show()
                }
            },
        )
    }

    val imagePicker = rememberLauncherForActivityResult(ActivityResultContracts.PickVisualMedia()) { uri ->
        if (uri != null) {
            encodeImageUriToDataUrl(uri, context.contentResolver).fold(
                onSuccess = { viewModel.addAttachment(it) },
                onFailure = { err -> viewModel.setLocalError(err.message ?: "Couldn't read image.") },
            )
        }
    }

    // Owner 2026-12-08: rich attachment sources (camera / gallery / files) +
    // a working mic (SpeechRecognizer with runtime permission, intent fallback).
    val attachSources = rememberChatAttachments(
        onImages = { urls -> urls.forEach(viewModel::addAttachment) },
        onText = { fileName, content ->
            input = ("$input\n\n[Attached file: $fileName]\n$content").trim()
        },
        onError = viewModel::setLocalError,
    )
    val voiceInput = rememberVoiceInput(
        langTag = if (mode == "नेपाली") "ne-NP" else "en-US",
        onResult = { spoken -> input = if (input.isBlank()) spoken else "${input.trimEnd()} $spoken" },
        onError = viewModel::setLocalError,
    )

    LaunchedEffect(enhancedDraft) {
        enhancedDraft?.let {
            input = it
            viewModel.consumeEnhancedDraft()
        }
    }

    LaunchedEffect(Unit) {
        com.ravikisan.platform.compose.ui.components.ads.RewardedAdManager.preloadAll(context)
        viewModel.refresh()
        AiDraftHandoff.consumeChatAttachments().forEach(viewModel::addAttachment)
        AiDraftHandoff.consumeChatPrompt()?.let { sendWithAdGate(it) }
        // History handoff: opening a saved conversation from the history screen
        // lands here and loads that thread (owner 2026-12-08).
        AiDraftHandoff.consumeOpenSession()?.let { viewModel.openSession(it) }
    }

    val lifecycleOwner = LocalLifecycleOwner.current
    DisposableEffect(lifecycleOwner) {
        val observer = LifecycleEventObserver { _, event ->
            if (event == Lifecycle.Event.ON_RESUME) viewModel.refresh()
        }
        lifecycleOwner.lifecycle.addObserver(observer)
        onDispose { lifecycleOwner.lifecycle.removeObserver(observer) }
    }

    val hasConversation = messages.any { it.role == ChatRole.USER } ||
        messages.size > 1
    val lastAssistantIndex = messages.indexOfLast { it.role == ChatRole.ASSISTANT }
    val thinking = isStreaming && (
        messages.lastOrNull()?.let { it.role == ChatRole.ASSISTANT && it.text.isEmpty() } == true || phase != null
        )

    val density = LocalDensity.current
    val imeVisible = WindowInsets.ime.getBottom(density) > 0
    LaunchedEffect(imeVisible, messages.size) {
        if (imeVisible && messages.isNotEmpty()) {
            listState.scrollToItem(messages.lastIndex)
        }
    }

    // Include Veer's reply in the notification feed once a stream finishes:
    // the completed answer (every subject) is posted with a short excerpt.
    var wasStreaming by remember { mutableStateOf(false) }
    LaunchedEffect(isStreaming) {
        if (wasStreaming && !isStreaming) {
            val reply = messages.lastOrNull { it.role == ChatRole.ASSISTANT && !it.isStreaming }
            if (reply != null && reply.text.isNotBlank()) {
                com.ravikisan.platform.compose.data.fcm.AppNotificationHelper.showSequenceNotification(
                    context = context,
                    id = 5500,
                    kind = "ai_reply",
                    title = "Verner answered",
                    body = reply.text.lineSequence().filter { it.isNotBlank() }
                        .take(4).joinToString(" ").take(280),
                    navigateTo = "/chat",
                )
            }
        }
        wasStreaming = isStreaming
    }

    Column(Modifier.fillMaxSize()) {
        // ── Gradient Header Strip ─────────────────────────────────────────
        Row(
            Modifier
                .fillMaxWidth()
                .background(
                    Brush.horizontalGradient(
                        listOf(
                            MaterialTheme.colorScheme.primary.copy(alpha = 0.08f),
                            MaterialTheme.colorScheme.background,
                            RnAccent.violet.copy(alpha = 0.08f),
                        ),
                    ),
                )
                .padding(horizontal = 12.dp, vertical = 8.dp),
            horizontalArrangement = Arrangement.spacedBy(8.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Box(
                Modifier
                    .size(32.dp)
                    .clip(RoundedCornerShape(10.dp))
                    .background(
                        Brush.linearGradient(
                            listOf(MaterialTheme.colorScheme.primary, RnAccent.violet),
                        ),
                    ),
                contentAlignment = Alignment.Center,
            ) {
                Icon(
                    Icons.Filled.AutoAwesome,
                    contentDescription = null,
                    modifier = Modifier.size(18.dp),
                    tint = MaterialTheme.colorScheme.onPrimary,
                )
            }
            Column(Modifier.weight(1f)) {
                Row(
                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Text(
                        "Verner",
                        style = MaterialTheme.typography.titleSmall,
                        fontWeight = FontWeight.ExtraBold,
                        color = MaterialTheme.colorScheme.onSurface,
                    )
                    AiStatusDot(online = online)
                }
                Text(
                    if (!spark.signedIn) "Sign in for private Verner Study chat"
                    else if (!spark.metered) "Unlimited AI sparks"
                    else "Watch an ad for each reply",
                    style = MaterialTheme.typography.labelSmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                )
            }
            if (hasConversation && !isStreaming && spark.signedIn) {
                IconButton(
                    onClick = { pendingDeleteSession = viewModel.activeSession.value },
                    enabled = !isStreaming,
                ) {
                    Icon(
                        Icons.Filled.DeleteOutline,
                        contentDescription = "Delete conversation",
                        tint = MaterialTheme.colorScheme.error,
                    )
                }
            }
            IconButton(
                onClick = viewModel::newConversation,
                enabled = !isStreaming,
            ) {
                Icon(Icons.Filled.Add, contentDescription = "New conversation")
            }
        }

        // ── Subject Mode Rail ─────────────────────────────────────────────
        Column(Modifier.padding(horizontal = 12.dp, vertical = 4.dp)) {
            VeerSection(title = "Subjects", scroll = VeerScroll.X) {
                AI_CONSOLE_MODES.forEach { m ->
                    VeerChip(
                        label = m.id,
                        active = mode == m.id,
                        onClick = { viewModel.selectMode(m.id) },
                    )
                }
            }
        }

        // ── Message Stream / ChatHome ─────────────────────────────────────
        Box(Modifier.weight(1f).fillMaxWidth(), contentAlignment = Alignment.TopCenter) {
            LazyColumn(
                state = listState,
                modifier = Modifier.widthIn(max = 768.dp),
                contentPadding = PaddingValues(horizontal = 12.dp, vertical = 12.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                if (!hasConversation && !isStreaming) {
                    item {
                        Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                            // ChatHome greeting card
                            Card(
                                colors = CardDefaults.cardColors(
                                    containerColor = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.45f),
                                ),
                                shape = RoundedCornerShape(18.dp),
                            ) {
                                Column(
                                    Modifier.padding(16.dp),
                                    verticalArrangement = Arrangement.spacedBy(4.dp),
                                ) {
                                    Text(
                                        "Hey! I'm Verner",
                                        style = MaterialTheme.typography.titleLarge,
                                        fontWeight = FontWeight.ExtraBold,
                                    )
                                    Text(
                                        "Grounded in the NEB Class 11 & 12 syllabus — and I remember our conversations. Ask anything for a complete step-by-step briefing.",
                                        style = MaterialTheme.typography.bodySmall,
                                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                                    )
                                }
                            }

                            // Recent chats strip (web ChatHome)
                            if (sessions.isNotEmpty()) {
                                Row(
                                    Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically,
                                ) {
                                    Row(
                                        horizontalArrangement = Arrangement.spacedBy(6.dp),
                                        verticalAlignment = Alignment.CenterVertically,
                                    ) {
                                        Icon(
                                            Icons.Filled.History,
                                            contentDescription = null,
                                            modifier = Modifier.size(16.dp),
                                            tint = MaterialTheme.colorScheme.primary,
                                        )
                                        Text(
                                            "Recent Chats",
                                            style = MaterialTheme.typography.titleSmall,
                                            fontWeight = FontWeight.Bold,
                                        )
                                    }
                                    TextButton(onClick = { onNavigate(Routes.AI_HISTORY) }) {
                                        Text("See all ›")
                                    }
                                }
                                sessions.take(3).forEach { s ->
                                    Row(
                                        Modifier
                                            .fillMaxWidth()
                                            .clip(RoundedCornerShape(14.dp))
                                            .border(
                                                1.dp,
                                                MaterialTheme.colorScheme.outlineVariant,
                                                RoundedCornerShape(14.dp),
                                            )
                                            .background(MaterialTheme.colorScheme.surface)
                                            .clickable { viewModel.openSession(s.session) }
                                            .padding(start = 12.dp, end = 6.dp, top = 8.dp, bottom = 8.dp),
                                        horizontalArrangement = Arrangement.spacedBy(4.dp),
                                        verticalAlignment = Alignment.CenterVertically,
                                    ) {
                                        Column(Modifier.weight(1f)) {
                                            Text(
                                                s.preview.ifBlank { "Conversation" },
                                                style = MaterialTheme.typography.bodySmall,
                                                fontWeight = FontWeight.SemiBold,
                                                maxLines = 1,
                                                overflow = TextOverflow.Ellipsis,
                                            )
                                            Text(
                                                "${s.messages} message${if (s.messages == 1) "" else "s"}",
                                                style = MaterialTheme.typography.labelSmall,
                                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                                            )
                                        }
                                        IconButton(
                                            onClick = { pendingDeleteSession = s.session },
                                            enabled = !isStreaming,
                                            modifier = Modifier.size(32.dp),
                                        ) {
                                            Icon(
                                                Icons.Filled.DeleteOutline,
                                                contentDescription = "Delete conversation",
                                                modifier = Modifier.size(18.dp),
                                                tint = MaterialTheme.colorScheme.onSurfaceVariant,
                                            )
                                        }
                                        Icon(
                                            Icons.Filled.ChevronRight,
                                            contentDescription = null,
                                            modifier = Modifier.size(16.dp),
                                            tint = MaterialTheme.colorScheme.onSurfaceVariant,
                                        )
                                    }
                                }
                            }

                            // Lens chips: Knowledge / Ideas / Derivations
                            VeerSection(title = "Focus", scroll = VeerScroll.X) {
                                LENS_PROMPTS.forEach { (label, prompt) ->
                                    VeerChip(
                                        label = label,
                                        active = lens == label,
                                        onClick = {
                                            viewModel.selectLens(label)
                                            val subjectTag = if (mode == "General") "" else " for $mode"
                                            sendWithAdGate("$prompt$subjectTag")
                                        },
                                    )
                                }
                            }

                            // Mode-specific starter cards
                            val starters = AI_CONSOLE_STARTERS[mode].orEmpty()
                            if (starters.isNotEmpty()) {
                                Text(
                                    "$mode starters",
                                    style = MaterialTheme.typography.labelMedium,
                                    fontWeight = FontWeight.Bold,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                                )
                                starters.take(4).forEach { starter ->
                                    Row(
                                        Modifier
                                            .fillMaxWidth()
                                            .clip(RoundedCornerShape(14.dp))
                                            .border(
                                                1.dp,
                                                MaterialTheme.colorScheme.outlineVariant,
                                                RoundedCornerShape(14.dp),
                                            )
                                            .background(MaterialTheme.colorScheme.surface)
                                            .clickable { sendWithAdGate(starter.text) }
                                            .padding(horizontal = 12.dp, vertical = 10.dp),
                                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                                        verticalAlignment = Alignment.CenterVertically,
                                    ) {
                                        Text(
                                            starter.text,
                                            style = MaterialTheme.typography.bodySmall,
                                            modifier = Modifier.weight(1f),
                                        )
                                        Icon(
                                            Icons.Filled.ChevronRight,
                                            contentDescription = null,
                                            modifier = Modifier.size(16.dp),
                                            tint = MaterialTheme.colorScheme.onSurfaceVariant,
                                        )
                                    }
                                }
                            }

                            VeerSection(
                                title = "Suggestions",
                                scroll = VeerScroll.WRAP,
                            ) {
                                // Eight of the pool, rotated daily and by subject, so the
                                // suggestions are diverse instead of always the same eight.
                                remember(mode) {
                                    val day = java.time.LocalDate.now().toEpochDay().toInt()
                                    val start = ((day * 7) + mode.hashCode()).mod(VEER_CHAT_SUGGESTIONS.size)
                                    (0 until 8).map { VEER_CHAT_SUGGESTIONS[(start + it) % VEER_CHAT_SUGGESTIONS.size] }
                                }.forEach { (label, prompt) ->
                                    VeerChip(label = label, onClick = { sendWithAdGate(prompt) })
                                }
                            }
                        }
                    }
                } else {
                    itemsIndexed(messages, key = { index, message -> "$index-${message.hashCode()}" }) { index, message ->
                        val isLatestAssistant = message.role == ChatRole.ASSISTANT && index == lastAssistantIndex
                        val modeSlug = AI_CONSOLE_MODES.find { it.id == mode }?.subjectSlug
                        ChatBubble(
                            message = message,
                            onRegenerate = if (isLatestAssistant && !isStreaming) {
                                {
                                    messages.lastOrNull { it.role == ChatRole.USER }?.let { sendWithAdGate(it.text) }
                                }
                            } else null,
                            onDeeper = if (isLatestAssistant && !isStreaming) {
                                { sendWithAdGate(GO_DEEPER_INSTRUCTION) }
                            } else null,
                            onShorter = if (isLatestAssistant && !isStreaming) {
                                { sendWithAdGate(KEEP_IT_SHORT_INSTRUCTION) }
                            } else null,
                            onSummarize = if (isLatestAssistant && !isStreaming) {
                                { sendWithAdGate(VeerChatViewModel.SUMMARIZE_INSTRUCTION) }
                            } else null,
                            onQuizMe = if (isLatestAssistant && !isStreaming) {
                                {
                                    val lastPrompt = messages.lastOrNull { it.role == ChatRole.USER }?.text ?: message.text
                                    val subject = modeSlug ?: AiDraftHandoff.inferSubjectSlug(lastPrompt)
                                    AiDraftHandoff.setQuizSeed(subject, lastPrompt)
                                    onNavigate(Routes.AI_QUIZ)
                                }
                            } else null,
                        )
                    }
                }

                if (thinking) {
                    item { ChatThinkingBubble(phase = phase) }
                }

                error?.let { message ->
                    item {
                        Column(
                            Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(16.dp))
                                .background(MaterialTheme.colorScheme.error.copy(alpha = 0.1f))
                                .border(
                                    1.dp,
                                    MaterialTheme.colorScheme.error.copy(alpha = 0.3f),
                                    RoundedCornerShape(16.dp),
                                )
                                .padding(14.dp),
                            verticalArrangement = Arrangement.spacedBy(8.dp),
                        ) {
                            Row(
                                horizontalArrangement = Arrangement.spacedBy(8.dp),
                                verticalAlignment = Alignment.CenterVertically,
                            ) {
                                Icon(
                                    Icons.Outlined.Warning,
                                    contentDescription = null,
                                    modifier = Modifier.size(16.dp),
                                    tint = MaterialTheme.colorScheme.error,
                                )
                                Text(
                                    message,
                                    style = MaterialTheme.typography.labelMedium,
                                    color = MaterialTheme.colorScheme.error,
                                    modifier = Modifier.weight(1f),
                                )
                            }
                            if (errorStatus == 401 || !spark.signedIn) {
                                Button(onClick = { onNavigate(Routes.AUTH_LOGIN) }) {
                                    Text("Sign in")
                                }
                            }
                        }
                    }
                }
            }
        }

        // Follow the system IME animation once, after the scaffold consumes its insets.
        Box(Modifier.fillMaxWidth()) {
            ChatComposer(
                value = input,
                onValueChange = { input = it },
                onSend = {
                    sendWithAdGate(input) { input = "" }
                },
                onStop = viewModel::stopStreaming,
                isStreaming = isStreaming,
                placeholder = if (mode == "नेपाली") "नेपालीमा प्रश्न सोध्नुहोस्…" else "Ask me anything…",
                onEnhance = { viewModel.enhance(input) },
                enhancing = enhancing,
                attachments = attachments,
                onAttach = attachSources.open,
                onRemoveAttachment = viewModel::removeAttachment,
                onVoiceInput = voiceInput,
                footerHint = "Each conversation is saved as its own chat history.",
            )
        }

        pendingDeleteSession?.let { targetSession ->
            AlertDialog(
                onDismissRequest = { pendingDeleteSession = null },
                title = { Text("Delete conversation?") },
                text = { Text("This removes the saved conversation from your account history.") },
                confirmButton = {
                    Button(
                        onClick = {
                            pendingDeleteSession = null
                            viewModel.deleteSession(targetSession)
                        },
                        colors = ButtonDefaults.buttonColors(containerColor = MaterialTheme.colorScheme.error),
                    ) { Text("Delete") }
                },
                dismissButton = {
                    TextButton(onClick = { pendingDeleteSession = null }) { Text("Cancel") }
                },
            )
        }
    }
}
