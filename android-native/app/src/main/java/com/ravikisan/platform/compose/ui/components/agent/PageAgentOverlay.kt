package com.ravikisan.platform.compose.ui.components.agent

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.slideOutVertically
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.isSystemInDarkTheme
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
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.automirrored.filled.OpenInNew
import androidx.compose.material.icons.automirrored.filled.Send
import androidx.compose.material.icons.filled.AttachFile
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.DeleteOutline
import androidx.compose.material.icons.filled.History
import androidx.compose.material.icons.filled.Language
import androidx.compose.material.icons.filled.Mic
import androidx.compose.material.icons.filled.Palette
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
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
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import com.ravikisan.platform.compose.core.contract.PageAgentFactDto
import com.ravikisan.platform.compose.core.contract.PageAgentQuestionDto
import com.ravikisan.platform.compose.core.contract.PageAgentSourceDto
import com.ravikisan.platform.compose.core.theme.ThemeIntensity
import com.ravikisan.platform.compose.core.theme.ThemeMode
import com.ravikisan.platform.compose.core.theme.ThemePreference
import com.ravikisan.platform.compose.ui.components.chat.ChatMarkdown
import com.ravikisan.platform.compose.ui.components.chat.ChatRichText
import com.ravikisan.platform.compose.ui.components.common.RnListCardSkeleton
import com.ravikisan.platform.compose.ui.components.chat.rememberChatAttachments
import com.ravikisan.platform.compose.ui.components.chat.rememberVoiceInput
import com.ravikisan.platform.compose.ui.components.shell.ThemeQuickControls
import com.ravikisan.platform.compose.ui.theme.LocalRnPalette
import com.ravikisan.platform.compose.ui.theme.RnAccent

/**
 * Unified single-widget Page Agent overlay.
 *
 * - Collapsed: compact "Agent" pill clearing AppBottomBar.
 * - Opening runs 3 background models + live web search in parallel strictly for
 *   the active page & frame where the user opened it, merging and presenting
 *   the result directly without exposing backend model details.
 * - Supports interactive MCQs/Q&A with explanations & answers, one-tap follow-up
 *   on any question, and multi-turn follow-up chat with attachment & voice inputs.
 */
@Composable
fun PageAgentOverlay(
    currentContext: PageAgentContext,
    visible: Boolean,
    modifier: Modifier = Modifier,
    isSignedIn: Boolean = true,
    themeMode: ThemeMode = ThemeMode.SYSTEM,
    themesEnabled: Boolean = true,
    themeIntensity: ThemeIntensity = ThemeIntensity.MID,
    onToggleThemesEnabled: (() -> Unit)? = null,
    onSelectIntensity: ((ThemeIntensity) -> Unit)? = null,
    onSelectTheme: ((ThemeMode) -> Unit)? = null,
    onSignIn: (() -> Unit)? = null,
    viewModel: PageAgentViewModel = hiltViewModel(),
) {
    val state by viewModel.state.collectAsState()
    val context = LocalContext.current
    val palette = LocalRnPalette.current
    val selectGlobalTheme: (ThemeMode) -> Unit = { chosen ->
        if (onSelectTheme != null) {
            onSelectTheme(chosen)
        } else {
            ThemePreference(context).setThemeMode(chosen)
        }
    }
    val toggleGlobalThemesEnabled: () -> Unit = {
        if (onToggleThemesEnabled != null) {
            onToggleThemesEnabled()
        } else {
            ThemePreference(context).toggleThemesEnabled()
        }
    }
    val selectGlobalIntensity: (ThemeIntensity) -> Unit = { level ->
        if (onSelectIntensity != null) {
            onSelectIntensity(level)
        } else {
            ThemePreference(context).setThemeIntensity(level)
        }
    }

    LaunchedEffect(currentContext.signature) {
        viewModel.onContextChanged(currentContext)
    }

    LaunchedEffect(isSignedIn) {
        viewModel.onAuthChanged(isSignedIn)
    }

    if (!visible) return

    Box(
        modifier = modifier.fillMaxSize(),
        contentAlignment = Alignment.BottomEnd,
    ) {
        AnimatedVisibility(
            visible = !state.isOpen,
            enter = fadeIn(),
            exit = fadeOut(),
        ) {
            Surface(
                onClick = viewModel::open,
                shape = RoundedCornerShape(999.dp),
                color = Color.Transparent,
                contentColor = Color.White,
                shadowElevation = 8.dp,
                border = BorderStroke(1.dp, palette.cardBorder),
                modifier = Modifier
                    .navigationBarsPadding()
                    .padding(end = 14.dp, bottom = 78.dp),
            ) {
                Row(
                    modifier = Modifier
                        .background(Brush.horizontalGradient(palette.highlightGradient.takeIf { palette.isHeroVibrant } ?: palette.pillGradient))
                        .padding(horizontal = 15.dp, vertical = 10.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    Icon(
                        imageVector = Icons.Filled.AutoAwesome,
                        contentDescription = "Open Agent",
                        tint = Color.White,
                        modifier = Modifier.size(16.dp),
                    )
                    Text(
                        text = "Agent",
                        style = MaterialTheme.typography.labelLarge,
                        fontWeight = FontWeight.Bold,
                        color = Color.White,
                    )
                    Box(
                        modifier = Modifier
                            .size(7.dp)
                            .clip(CircleShape)
                            .background(Color.White.copy(alpha = 0.9f)),
                    )
                }
            }
        }

        AnimatedVisibility(
            visible = state.isOpen,
            enter = fadeIn() + slideInVertically { it / 3 },
            exit = fadeOut() + slideOutVertically { it / 3 },
        ) {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .navigationBarsPadding()
                    .imePadding()
                    .padding(horizontal = 10.dp, vertical = 10.dp),
                contentAlignment = Alignment.BottomCenter,
            ) {
                PageAgentPanel(
                    state = state,
                    activeThemeMode = themeMode,
                    themesEnabled = themesEnabled,
                    themeIntensity = themeIntensity,
                    onToggleThemesEnabled = toggleGlobalThemesEnabled,
                    onSelectIntensity = selectGlobalIntensity,
                    onSelectTheme = selectGlobalTheme,
                    needsLogin = !isSignedIn || state.requiresLogin,
                    onSignIn = onSignIn,
                    onRefresh = viewModel::refresh,
                    onClose = viewModel::close,
                    onToggleHistory = viewModel::toggleHistory,
                    onRefreshHistory = viewModel::loadHistory,
                    onOpenHistorySession = viewModel::openHistorySession,
                    onCloseHistorySession = viewModel::closeHistorySession,
                    onDeleteHistorySession = viewModel::deleteHistorySession,
                    onSelectOption = viewModel::selectMcqOption,
                    onToggleReveal = viewModel::toggleRevealAnswer,
                    onAskQuestionFollowUp = viewModel::askFollowUpOnQuestion,
                    onFollowUpSelectOption = viewModel::selectFollowUpMcqOption,
                    onFollowUpToggleReveal = viewModel::toggleFollowUpReveal,
                    onQueryChange = viewModel::updateCustomQuery,
                    onAskCustom = { viewModel.askCustom() },
                )
            }
        }
    }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun PageAgentPanel(
    state: PageAgentUiState,
    activeThemeMode: ThemeMode,
    themesEnabled: Boolean,
    themeIntensity: ThemeIntensity,
    onToggleThemesEnabled: () -> Unit,
    onSelectIntensity: (ThemeIntensity) -> Unit,
    onSelectTheme: (ThemeMode) -> Unit,
    needsLogin: Boolean,
    onSignIn: (() -> Unit)?,
    onRefresh: () -> Unit,
    onClose: () -> Unit,
    onToggleHistory: () -> Unit,
    onRefreshHistory: () -> Unit,
    onOpenHistorySession: (String) -> Unit,
    onCloseHistorySession: () -> Unit,
    onDeleteHistorySession: (String) -> Unit,
    onSelectOption: (Int, Int) -> Unit,
    onToggleReveal: (Int) -> Unit,
    onAskQuestionFollowUp: (String) -> Unit,
    onFollowUpSelectOption: (Int, Int, Int) -> Unit,
    onFollowUpToggleReveal: (Int, Int) -> Unit,
    onQueryChange: (String) -> Unit,
    onAskCustom: () -> Unit,
) {
    val palette = LocalRnPalette.current
    val scrollState = rememberScrollState()
    val context = LocalContext.current
    val openSite: (String) -> Unit = { rawUrl -> openExternalSite(context, rawUrl) }
    var inputToolNotice by remember { mutableStateOf<String?>(null) }
    var themePickerOpen by remember { mutableStateOf(false) }
    val maxPanelHeight = (LocalConfiguration.current.screenHeightDp.dp * 0.78f).coerceIn(300.dp, 560.dp)
    val attachSources = rememberChatAttachments(
        onImages = { urls ->
            inputToolNotice = null
            val note = "[Attached ${urls.size} camera/PDF image source${if (urls.size == 1) "" else "s"}]"
            val next = if (state.customQuery.isBlank()) note else "${state.customQuery.trimEnd()}\n$note"
            onQueryChange(next)
        },
        onText = { fileName, content ->
            inputToolNotice = null
            onQueryChange(("${state.customQuery}\n\n[Attached file: $fileName]\n$content").trim())
        },
        onError = { msg -> inputToolNotice = msg },
    )
    val voiceInput = rememberVoiceInput(
        langTag = "en-US",
        onResult = { spoken ->
            inputToolNotice = null
            onQueryChange(if (state.customQuery.isBlank()) spoken else "${state.customQuery.trimEnd()} $spoken")
        },
        onError = { msg -> inputToolNotice = msg },
    )

    LaunchedEffect(
        state.followUps.size,
        state.followUps.lastOrNull()?.loading,
        state.followUps.lastOrNull()?.summary?.length,
    ) {
        if (state.followUps.isNotEmpty()) {
            scrollState.animateScrollTo(scrollState.maxValue)
        }
    }

    val displayHeadline = state.headline.ifBlank { state.context.pageTitle }
    val displayTheory = state.theory
    val displaySummary = state.summary
    val displayFacts = state.facts
    val displayQuestions = state.questions
    val displaySources = state.sources
    val displayWebUsed = state.webSearchUsed

    Surface(
        modifier = Modifier
            .fillMaxWidth()
            .heightIn(min = 260.dp, max = maxPanelHeight),
        shape = RoundedCornerShape(20.dp),
        color = MaterialTheme.colorScheme.surface,
        tonalElevation = 4.dp,
        shadowElevation = 12.dp,
        border = BorderStroke(1.dp, palette.cardBorder),
    ) {
        Column(Modifier.fillMaxWidth()) {
            // Top highlight accent strip when custom themes are enabled
            if (palette.themesEnabled) {
                Box(
                    Modifier
                        .fillMaxWidth()
                        .height(3.dp)
                        .background(Brush.horizontalGradient(palette.highlightGradient)),
                )
            }
            // ── Header ──
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(palette.cardFill)
                    .padding(horizontal = 14.dp, vertical = 10.dp),
                verticalArrangement = Arrangement.spacedBy(6.dp),
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    Icon(
                        imageVector = Icons.Filled.AutoAwesome,
                        contentDescription = null,
                        modifier = Modifier.size(18.dp),
                        tint = MaterialTheme.colorScheme.primary,
                    )
                    Column(Modifier.weight(1f)) {
                        Text(
                            text = displayHeadline,
                            style = MaterialTheme.typography.titleSmall,
                            fontWeight = FontWeight.Bold,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                        )
                        val subtitle = listOfNotNull(
                            state.context.subject,
                            state.context.topic,
                            state.context.frameSummary?.takeIf { it.length <= 42 },
                        ).joinToString(" · ")
                        if (subtitle.isNotBlank()) {
                            Text(
                                text = subtitle,
                                style = MaterialTheme.typography.labelSmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis,
                            )
                        }
                    }
                    IconButton(onClick = onToggleHistory) {
                        Icon(
                            imageVector = Icons.Filled.History,
                            contentDescription = "Agent History",
                            tint = if (state.historyOpen) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.onSurfaceVariant,
                            modifier = Modifier.size(18.dp),
                        )
                    }
                    IconButton(onClick = { themePickerOpen = !themePickerOpen }) {
                        Icon(
                            imageVector = Icons.Filled.Palette,
                            contentDescription = "Change Agent theme",
                            tint = if (themePickerOpen) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.onSurfaceVariant,
                            modifier = Modifier.size(18.dp),
                        )
                    }
                    IconButton(onClick = onRefresh, enabled = !state.loading && !state.loadingMore && !state.streaming) {
                        Icon(
                            imageVector = Icons.Filled.Refresh,
                            contentDescription = "Refresh for current page",
                            modifier = Modifier.size(18.dp),
                        )
                    }
                    IconButton(onClick = onClose) {
                        Icon(
                            imageVector = Icons.Filled.Close,
                            contentDescription = "Close Agent",
                            modifier = Modifier.size(18.dp),
                        )
                    }
                }

                FlowRow(
                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                    verticalArrangement = Arrangement.spacedBy(4.dp),
                ) {
                    AgentBadge(text = state.context.template.badge, highlight = true)
                    if (displayWebUsed) {
                        AgentBadge(text = "Live Web", isWeb = true)
                    }
                }

                AnimatedVisibility(visible = themePickerOpen) {
                    ThemeQuickControls(
                        themeMode = activeThemeMode,
                        themesEnabled = themesEnabled,
                        themeIntensity = themeIntensity,
                        onToggleThemesEnabled = onToggleThemesEnabled,
                        onSelectIntensity = onSelectIntensity,
                        onSelectTheme = onSelectTheme,
                        modifier = Modifier.padding(top = 4.dp),
                    )
                }
            }

            HorizontalDivider(color = MaterialTheme.colorScheme.outlineVariant)

            // ── Scrollable Unified Body (Page Context + Follow-up & Chat Thread) ──
            Column(
                modifier = Modifier
                    .weight(1f, fill = false)
                    .fillMaxWidth()
                    .verticalScroll(scrollState)
                    .padding(horizontal = 14.dp, vertical = 12.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                when {
                    state.historyOpen -> {
                        AgentHistorySection(
                            state = state,
                            onRefresh = onRefreshHistory,
                            onOpenSession = onOpenHistorySession,
                            onCloseSession = onCloseHistorySession,
                            onDeleteSession = onDeleteHistorySession,
                        )
                    }
                    needsLogin -> {
                        Card(
                            colors = CardDefaults.cardColors(
                                containerColor = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.6f),
                            ),
                            modifier = Modifier.fillMaxWidth(),
                        ) {
                            Column(
                                Modifier
                                    .fillMaxWidth()
                                    .padding(16.dp),
                                verticalArrangement = Arrangement.spacedBy(10.dp),
                            ) {
                                Text(
                                    text = "Please login",
                                    style = MaterialTheme.typography.titleSmall,
                                    fontWeight = FontWeight.Bold,
                                    color = MaterialTheme.colorScheme.onSurface,
                                )
                                if (onSignIn != null) {
                                    Button(
                                        onClick = {
                                            onClose()
                                            onSignIn()
                                        },
                                    ) {
                                        Text("Sign in")
                                    }
                                }
                            }
                        }
                    }

                    state.loading -> {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(vertical = 20.dp),
                            horizontalArrangement = Arrangement.spacedBy(12.dp),
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            CircularProgressIndicator(modifier = Modifier.size(20.dp), strokeWidth = 2.dp)
                            Text(
                                text = "Loading insights for \"${state.context.pageTitle}\"…",
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                            )
                        }
                    }

                    state.error != null && displaySummary.isBlank() && displayFacts.isEmpty() && displayQuestions.isEmpty() -> {
                        Card(
                            colors = CardDefaults.cardColors(
                                containerColor = MaterialTheme.colorScheme.errorContainer.copy(alpha = 0.45f),
                            ),
                            modifier = Modifier.fillMaxWidth(),
                        ) {
                            Column(
                                Modifier.padding(12.dp),
                                verticalArrangement = Arrangement.spacedBy(8.dp),
                            ) {
                                Text(
                                    text = state.error,
                                    style = MaterialTheme.typography.bodySmall,
                                    color = MaterialTheme.colorScheme.onErrorContainer,
                                )
                                Button(onClick = onRefresh) {
                                    Text("Retry")
                                }
                            }
                        }
                    }

                    else -> {
                        if (state.error != null) {
                            Text(
                                text = state.error,
                                style = MaterialTheme.typography.labelSmall,
                                color = MaterialTheme.colorScheme.error,
                            )
                        }

                        if (state.context.template == PageAgentTemplate.MCQ) {
                            AgentKnowledgeTree(
                                title = displayHeadline,
                                theory = displayTheory,
                                summary = displaySummary,
                                factsHeading = "Exam Traps & Quick Facts",
                                facts = displayFacts,
                            )
                            LiveCombinationStatus(
                                streaming = state.streaming,
                                structuredPending = state.structuredPending,
                            )
                            QuestionsSection(
                                questions = displayQuestions,
                                selectedOptions = state.selectedOptions,
                                revealedAnswers = state.revealedAnswers,
                                onSelectOption = onSelectOption,
                                onToggleReveal = onToggleReveal,
                                onAskFollowUp = onAskQuestionFollowUp,
                            )
                        } else {
                            val factsHeading = when {
                                state.context.template == PageAgentTemplate.PERIODIC_TABLE -> "Periodic Trends & Element Data"
                                state.context.template == PageAgentTemplate.FORMULAS -> "Core Formulas, Units & Cases"
                                state.context.template == PageAgentTemplate.LAB -> "Principle, Apparatus & Precautions"
                                else -> "Live Knowledge & Key Facts"
                            }
                            AgentKnowledgeTree(
                                title = displayHeadline,
                                theory = displayTheory,
                                summary = displaySummary,
                                factsHeading = factsHeading,
                                facts = displayFacts,
                            )
                            LiveCombinationStatus(
                                streaming = state.streaming,
                                structuredPending = state.structuredPending,
                            )
                            QuestionsSection(
                                questions = displayQuestions,
                                selectedOptions = state.selectedOptions,
                                revealedAnswers = state.revealedAnswers,
                                onSelectOption = onSelectOption,
                                onToggleReveal = onToggleReveal,
                                onAskFollowUp = onAskQuestionFollowUp,
                            )
                        }

                        if (displaySources.isNotEmpty()) {
                            SourcesSection(
                                sources = displaySources,
                                onOpenUrl = openSite,
                            )
                        }

                        if (state.followUps.isNotEmpty()) {
                            HorizontalDivider(color = MaterialTheme.colorScheme.outlineVariant)
                            Text(
                                text = "Follow-Up",
                                style = MaterialTheme.typography.labelLarge,
                                fontWeight = FontWeight.Bold,
                                color = MaterialTheme.colorScheme.primary,
                            )
                            state.followUps.forEachIndexed { fIdx, entry ->
                                FollowUpThreadItem(
                                    followUpIndex = fIdx,
                                    entry = entry,
                                    selectedOptions = state.followUpSelectedOptions,
                                    revealedAnswers = state.followUpRevealedAnswers,
                                    onSelectOption = { qIdx, optIdx ->
                                        onFollowUpSelectOption(fIdx, qIdx, optIdx)
                                    },
                                    onToggleReveal = { qIdx ->
                                        onFollowUpToggleReveal(fIdx, qIdx)
                                    },
                                    onAskFollowUp = onAskQuestionFollowUp,
                                    onOpenUrl = openSite,
                                )
                            }
                        }
                    }
                }
            }

            HorizontalDivider(color = MaterialTheme.colorScheme.outlineVariant)

            // ── Footer: Follow-Up / Chat Input + Unlimited Fetch More ──
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 12.dp, vertical = 10.dp),
                verticalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                inputToolNotice?.let { msg ->
                    Text(
                        text = msg,
                        style = MaterialTheme.typography.labelSmall,
                        color = MaterialTheme.colorScheme.error,
                    )
                }
                val activeStudyWidget by com.ravikisan.platform.compose.ui.components.chat.ChatStudyWidgetStore.selected.collectAsState()
                com.ravikisan.platform.compose.ui.components.chat.ChatStudyWidgetBar(
                    selected = activeStudyWidget,
                    onSelect = com.ravikisan.platform.compose.ui.components.chat.ChatStudyWidgetStore::select,
                    compact = true,
                    modifier = Modifier.padding(bottom = 6.dp),
                )
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(4.dp),
                ) {
                    IconButton(
                        onClick = attachSources.open,
                        enabled = !needsLogin && !state.loading && !state.askingFollowUp,
                        modifier = Modifier.size(36.dp),
                    ) {
                        Icon(
                            imageVector = Icons.Filled.AttachFile,
                            contentDescription = "Add camera, PDF or file source",
                            modifier = Modifier.size(18.dp),
                            tint = MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                    }
                    OutlinedTextField(
                        value = state.customQuery,
                        onValueChange = onQueryChange,
                        enabled = !needsLogin,
                        modifier = Modifier.weight(1f),
                        singleLine = true,
                        placeholder = {
                            Text(
                                "Ask a follow-up…",
                                style = MaterialTheme.typography.bodySmall,
                            )
                        },
                        keyboardOptions = KeyboardOptions(imeAction = ImeAction.Send),
                        keyboardActions = KeyboardActions(onSend = { onAskCustom() }),
                    )
                    IconButton(
                        onClick = voiceInput,
                        enabled = !needsLogin && !state.loading && !state.askingFollowUp,
                        modifier = Modifier.size(36.dp),
                    ) {
                        Icon(
                            imageVector = Icons.Filled.Mic,
                            contentDescription = "Voice input",
                            modifier = Modifier.size(18.dp),
                            tint = MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                    }
                    IconButton(
                        onClick = onAskCustom,
                        enabled = !needsLogin && !state.loading && !state.askingFollowUp && state.customQuery.isNotBlank(),
                    ) {
                        if (state.askingFollowUp) {
                            CircularProgressIndicator(modifier = Modifier.size(18.dp), strokeWidth = 2.dp)
                        } else {
                            Icon(
                                imageVector = Icons.AutoMirrored.Filled.Send,
                                contentDescription = "Send",
                                tint = if (state.customQuery.isNotBlank()) {
                                    MaterialTheme.colorScheme.primary
                                } else {
                                    MaterialTheme.colorScheme.onSurfaceVariant
                                },
                            )
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun FollowUpThreadItem(
    followUpIndex: Int,
    entry: PageAgentFollowUpEntry,
    selectedOptions: Map<String, Int>,
    revealedAnswers: Set<String>,
    onSelectOption: (Int, Int) -> Unit,
    onToggleReveal: (Int) -> Unit,
    onAskFollowUp: (String) -> Unit,
    onOpenUrl: (String) -> Unit,
) {
    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
        // User bubble
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.End,
        ) {
            Box(
                modifier = Modifier
                    .widthIn(max = 280.dp)
                    .clip(RoundedCornerShape(14.dp, 14.dp, 4.dp, 14.dp))
                    .background(MaterialTheme.colorScheme.primary)
                    .padding(horizontal = 12.dp, vertical = 8.dp),
            ) {
                ChatRichText(
                    text = entry.userPrompt,
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onPrimary,
                    inlineCodeBackground = MaterialTheme.colorScheme.onPrimary.copy(alpha = 0.18f),
                    linkTextColor = MaterialTheme.colorScheme.onPrimary,
                )
            }
        }

        // Agent reply card
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(12.dp))
                .border(1.dp, MaterialTheme.colorScheme.primary.copy(alpha = 0.25f), RoundedCornerShape(12.dp))
                .background(MaterialTheme.colorScheme.surface)
                .padding(10.dp),
            verticalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(6.dp),
            ) {
                Icon(
                    imageVector = Icons.Filled.AutoAwesome,
                    contentDescription = null,
                    modifier = Modifier.size(14.dp),
                    tint = MaterialTheme.colorScheme.primary,
                )
                Text(
                    text = "Agent",
                    style = MaterialTheme.typography.labelSmall,
                    fontWeight = FontWeight.Bold,
                    color = MaterialTheme.colorScheme.primary,
                )
                if (entry.webSearchUsed) {
                    AgentBadge(text = "Live Web", isWeb = true)
                }
            }

            when {
                entry.loading -> {
                    Row(
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        com.ravikisan.platform.compose.ui.components.chat.SmoothThinkingDots()
                        Text(
                            text = "Thinking…",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                    }
                }
                entry.error != null -> {
                    Text(
                        text = entry.error,
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.error,
                    )
                }
                else -> {
                    AgentKnowledgeTree(
                        title = entry.headline.ifBlank { entry.userPrompt },
                        theory = entry.theory,
                        summary = entry.summary,
                        factsHeading = "Key Takeaways",
                        facts = entry.facts,
                    )
                    if (entry.streaming) {
                        Row(
                            horizontalArrangement = Arrangement.spacedBy(6.dp),
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            CircularProgressIndicator(modifier = Modifier.size(10.dp), strokeWidth = 1.5.dp)
                            Text(
                                text = "Streaming…",
                                style = MaterialTheme.typography.labelSmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                            )
                        }
                    }

                    val mappedSelected = entry.questions.indices.mapNotNull { qIdx ->
                        selectedOptions["$followUpIndex:$qIdx"]?.let { qIdx to it }
                    }.toMap()
                    val mappedRevealed = entry.questions.indices.filter { qIdx ->
                        "$followUpIndex:$qIdx" in revealedAnswers
                    }.toSet()
                    QuestionsSection(
                        questions = entry.questions,
                        selectedOptions = mappedSelected,
                        revealedAnswers = mappedRevealed,
                        onSelectOption = onSelectOption,
                        onToggleReveal = onToggleReveal,
                        onAskFollowUp = onAskFollowUp,
                    )
                    if (entry.sources.isNotEmpty()) {
                        SourcesSection(sources = entry.sources, onOpenUrl = onOpenUrl)
                    }
                }
            }
        }
    }
}

@Composable
private fun AgentBadge(
    text: String,
    highlight: Boolean = false,
    isWeb: Boolean = false,
) {
    val palette = LocalRnPalette.current
    val bg = when {
        highlight -> MaterialTheme.colorScheme.primaryContainer
        isWeb -> MaterialTheme.colorScheme.secondaryContainer
        else -> palette.cardFill
    }
    val fg = when {
        highlight -> MaterialTheme.colorScheme.onPrimaryContainer
        isWeb -> MaterialTheme.colorScheme.onSecondaryContainer
        else -> MaterialTheme.colorScheme.onSurfaceVariant
    }
    Row(
        modifier = Modifier
            .clip(RoundedCornerShape(999.dp))
            .background(bg)
            .border(1.dp, fg.copy(alpha = 0.25f), RoundedCornerShape(999.dp))
            .padding(horizontal = 8.dp, vertical = 3.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(4.dp),
    ) {
        if (isWeb) {
            Icon(
                imageVector = Icons.Filled.Language,
                contentDescription = null,
                modifier = Modifier.size(11.dp),
                tint = fg,
            )
        }
        Text(
            text = text,
            style = MaterialTheme.typography.labelSmall,
            fontWeight = FontWeight.SemiBold,
            color = fg,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis,
        )
    }
}

/**
 * Agent insights as a classification tree: root = page/question, THEORY first,
 * then the classification tree (summary branches, one branch per facts group
 * and one sub-branch card per fact), connected by wires with highlighted key
 * terms and clickable cards — the same shape as the app's tutor replies.
 */
@Composable
private fun AgentKnowledgeTree(
    title: String,
    theory: String = "",
    summary: String,
    factsHeading: String,
    facts: List<PageAgentFactDto>,
) {
    val usable = facts.filter { it.label.isNotBlank() || it.detail.isNotBlank() }
    if (theory.isBlank() && summary.isBlank() && usable.isEmpty()) return
    val shortTitle = title.replace('\n', ' ').trim().let {
        if (it.length > 80) it.take(77).trimEnd() + "…" else it
    }
    val activeWidget by com.ravikisan.platform.compose.ui.components.chat.ChatStudyWidgetStore.selected.collectAsState()
    val useTree = activeWidget == com.ravikisan.platform.compose.ui.components.chat.ChatStudyWidget.UNDERSTANDING
    val useObjectiveSpacing = activeWidget == com.ravikisan.platform.compose.ui.components.chat.ChatStudyWidget.OBJECTIVE
    if (usable.isEmpty() && theory.isBlank()) {
        ChatMarkdown(
            content = summary,
            classificationTree = useTree,
            treeTitle = shortTitle,
            highlightKeyTerms = true,
            objectiveSpacing = useObjectiveSpacing,
        )
        return
    }
    val markdown = remember(shortTitle, theory, summary, factsHeading, usable) {
        agentTreeMarkdown(shortTitle, summary, factsHeading, usable, theory)
    }
    ChatMarkdown(
        content = markdown,
        classificationTree = useTree,
        treeTitle = shortTitle,
        highlightKeyTerms = true,
        objectiveSpacing = useObjectiveSpacing,
    )
}

@Composable
private fun LiveCombinationStatus(
    streaming: Boolean,
    structuredPending: Boolean,
) {
    val label = when {
        streaming && structuredPending -> "Writing live & fetching facts / MCQs…"
        streaming -> "Writing live…"
        structuredPending -> "Loading facts, MCQs & sources…"
        else -> null
    } ?: return
    Row(
        horizontalArrangement = Arrangement.spacedBy(6.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        CircularProgressIndicator(modifier = Modifier.size(10.dp), strokeWidth = 1.5.dp)
        Text(
            text = label,
            style = MaterialTheme.typography.labelSmall,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
        )
    }
}

internal fun agentTreeMarkdown(
    title: String,
    summary: String,
    factsHeading: String,
    facts: List<PageAgentFactDto>,
    theory: String = "",
): String = buildString {
    append("# ").append(title).append("\n\n")
    if (theory.isNotBlank()) {
        append("## Theory\n\n")
        theory.lines().forEach { line ->
            val lead = line.trimStart()
            if (lead.startsWith("# ")) {
                append("## ").append(lead.removePrefix("# ").trim()).append('\n')
            } else {
                append(line).append('\n')
            }
        }
        append('\n')
    }
    if (summary.isNotBlank()) {
        val lines = summary.lines()
        val hasSubBranches = lines.any { it.trimStart().startsWith("## ") }
        var droppedOpeningH1 = false
        lines.forEach { line ->
            val lead = line.trimStart()
            if (!droppedOpeningH1 && hasSubBranches && lead.startsWith("# ")) {
                droppedOpeningH1 = true
            } else if (lead.startsWith("# ")) {
                append("## ").append(lead.removePrefix("# ").trim()).append('\n')
            } else {
                append(line).append('\n')
            }
        }
        append('\n')
    }
    if (facts.isNotEmpty()) {
        append("## ").append(factsHeading).append("\n\n")
        facts.forEach { fact ->
            append("### ").append(fact.label.ifBlank { "Note" }.replace('\n', ' ').trim()).append('\n')
            if (fact.detail.isNotBlank()) append(fact.detail.trim()).append('\n')
            append('\n')
        }
    }
}

@Composable
private fun QuestionsSection(
    questions: List<PageAgentQuestionDto>,
    selectedOptions: Map<Int, Int>,
    revealedAnswers: Set<Int>,
    onSelectOption: (Int, Int) -> Unit,
    onToggleReveal: (Int) -> Unit,
    onAskFollowUp: (String) -> Unit,
) {
    if (questions.isEmpty()) return
    Text(
        text = "Questions, Answers & Explanations",
        style = MaterialTheme.typography.labelLarge,
        fontWeight = FontWeight.Bold,
        color = MaterialTheme.colorScheme.onSurface,
    )
    questions.forEachIndexed { index, q ->
        val isMcq = q.options.size >= 2
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(12.dp))
                .border(1.dp, MaterialTheme.colorScheme.outlineVariant, RoundedCornerShape(12.dp))
                .background(MaterialTheme.colorScheme.surface)
                .padding(10.dp),
            verticalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            ChatRichText(
                text = "Q${index + 1}. ${q.question}",
                style = MaterialTheme.typography.bodySmall.copy(fontWeight = FontWeight.SemiBold),
                color = MaterialTheme.colorScheme.onSurface,
                modifier = Modifier.fillMaxWidth(),
            )

            if (isMcq) {
                val chosen = selectedOptions[index]
                val revealed = chosen != null || index in revealedAnswers
                val correctIdx = q.correctIndex ?: 0
                q.options.forEachIndexed { optIdx, optText ->
                    val isSelected = chosen == optIdx
                    val isRight = optIdx == correctIdx
                    val bg = when {
                        revealed && isRight -> MaterialTheme.colorScheme.onSurface
                        revealed && isSelected && !isRight -> MaterialTheme.colorScheme.surfaceVariant
                        isSelected -> MaterialTheme.colorScheme.surfaceVariant
                        else -> MaterialTheme.colorScheme.surface
                    }
                    val fg = when {
                        revealed && isRight -> MaterialTheme.colorScheme.surface
                        else -> MaterialTheme.colorScheme.onSurface
                    }
                    val borderCol = when {
                        revealed && isRight -> MaterialTheme.colorScheme.onSurface
                        revealed && isSelected && !isRight -> MaterialTheme.colorScheme.onSurface.copy(alpha = 0.55f)
                        else -> MaterialTheme.colorScheme.outlineVariant
                    }
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(8.dp))
                            .border(1.dp, borderCol, RoundedCornerShape(8.dp))
                            .background(bg)
                            .clickable(enabled = !revealed) { onSelectOption(index, optIdx) }
                            .padding(horizontal = 10.dp, vertical = 7.dp),
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Text(
                            text = "${'A' + optIdx}.",
                            style = MaterialTheme.typography.labelMedium,
                            fontWeight = FontWeight.Bold,
                            color = fg,
                        )
                        ChatRichText(
                            text = optText,
                            style = MaterialTheme.typography.bodySmall,
                            color = fg,
                            modifier = Modifier.weight(1f),
                        )
                    }
                }
            }

            val isAnswerVisible = index in revealedAnswers || selectedOptions.containsKey(index)
            if (isAnswerVisible) {
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(8.dp))
                        .background(MaterialTheme.colorScheme.surfaceVariant)
                        .border(1.dp, MaterialTheme.colorScheme.outlineVariant, RoundedCornerShape(8.dp))
                        .padding(8.dp),
                    verticalArrangement = Arrangement.spacedBy(4.dp),
                ) {
                    if (q.answer.isNotBlank()) {
                        ChatRichText(
                            text = "Answer: ${q.answer}",
                            style = MaterialTheme.typography.labelMedium.copy(fontWeight = FontWeight.Bold),
                            color = MaterialTheme.colorScheme.onSurface,
                            modifier = Modifier.fillMaxWidth(),
                        )
                    }
                    if (q.explanation.isNotBlank()) {
                        ChatRichText(
                            text = q.explanation,
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurface,
                            highlightKeyTerms = true,
                            modifier = Modifier.fillMaxWidth(),
                        )
                    }
                }
            }

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                if (!isAnswerVisible) {
                    TextButton(
                        onClick = { onToggleReveal(index) },
                        contentPadding = PaddingValues(horizontal = 8.dp, vertical = 2.dp),
                        modifier = Modifier.height(30.dp),
                    ) {
                        Text(
                            text = if (isMcq) "Reveal Answer" else "Show Answer & Explanation",
                            style = MaterialTheme.typography.labelMedium,
                        )
                    }
                } else {
                    Spacer(Modifier.width(1.dp))
                }
                TextButton(
                    onClick = { onAskFollowUp(q.question) },
                    contentPadding = PaddingValues(horizontal = 8.dp, vertical = 2.dp),
                    modifier = Modifier.height(30.dp),
                ) {
                    Text(
                        text = "Ask follow-up",
                        style = MaterialTheme.typography.labelMedium,
                    )
                }
            }
        }
    }
}

@Composable
private fun SourcesSection(
    sources: List<PageAgentSourceDto>,
    onOpenUrl: (String) -> Unit,
) {
    Text(
        text = "Web Sources",
        style = MaterialTheme.typography.labelMedium,
        fontWeight = FontWeight.Bold,
        color = MaterialTheme.colorScheme.onSurfaceVariant,
    )
    Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
        sources.forEach { src ->
            val resolvedUrl = remember(src.url, src.displayLink) {
                normalizeExternalUrl(src.url.ifBlank { src.displayLink })
            }
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(8.dp))
                    .background(MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.35f))
                    .clickable(enabled = resolvedUrl != null) { resolvedUrl?.let(onOpenUrl) }
                    .padding(horizontal = 10.dp, vertical = 7.dp),
                horizontalArrangement = Arrangement.spacedBy(6.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Icon(
                    imageVector = Icons.Filled.Language,
                    contentDescription = null,
                    modifier = Modifier.size(13.dp),
                    tint = MaterialTheme.colorScheme.primary,
                )
                Text(
                    text = listOfNotNull(
                        src.displayLink.takeIf { it.isNotBlank() },
                        src.title.takeIf { it.isNotBlank() },
                    ).joinToString(" · "),
                    style = MaterialTheme.typography.labelSmall,
                    color = if (resolvedUrl != null) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.onSurfaceVariant,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                    modifier = Modifier.weight(1f),
                )
                if (resolvedUrl != null) {
                    Icon(
                        imageVector = Icons.AutoMirrored.Filled.OpenInNew,
                        contentDescription = "Open website",
                        modifier = Modifier.size(13.dp),
                        tint = MaterialTheme.colorScheme.primary,
                    )
                }
            }
        }
    }
}

@Composable
private fun AgentHistorySection(
    state: PageAgentUiState,
    onRefresh: () -> Unit,
    onOpenSession: (String) -> Unit,
    onCloseSession: () -> Unit,
    onDeleteSession: (String) -> Unit,
) {
    val palette = LocalRnPalette.current
    if (state.viewingHistorySession != null) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(6.dp),
        ) {
            IconButton(onClick = onCloseSession, modifier = Modifier.size(32.dp)) {
                Icon(
                    imageVector = Icons.AutoMirrored.Filled.ArrowBack,
                    contentDescription = "Back to Agent History",
                    modifier = Modifier.size(18.dp),
                )
            }
            Text(
                text = "Saved Agent Session",
                style = MaterialTheme.typography.titleSmall,
                fontWeight = FontWeight.Bold,
                modifier = Modifier.weight(1f),
            )
        }
        when {
            state.viewingHistoryLoading -> RnListCardSkeleton(count = 3, showBottomBar = false)
            state.viewingHistoryMessages.isEmpty() -> Text(
                text = "No messages stored in this session.",
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
            else -> Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                state.viewingHistoryMessages.forEach { msg ->
                    val isUser = msg.role == "user"
                    Surface(
                        shape = RoundedCornerShape(14.dp),
                        color = if (isUser) MaterialTheme.colorScheme.primaryContainer.copy(alpha = 0.55f)
                        else MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.45f),
                        border = BorderStroke(1.dp, palette.cardBorder),
                        modifier = Modifier.fillMaxWidth(),
                    ) {
                        Column(
                            modifier = Modifier.padding(12.dp),
                            verticalArrangement = Arrangement.spacedBy(6.dp),
                        ) {
                            Text(
                                text = if (isUser) "You" else "Agent",
                                style = MaterialTheme.typography.labelSmall,
                                fontWeight = FontWeight.Bold,
                                color = if (isUser) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.onSurfaceVariant,
                            )
                            ChatMarkdown(content = msg.content)
                        }
                    }
                }
            }
        }
        return
    }

    Row(
        modifier = Modifier.fillMaxWidth(),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.SpaceBetween,
    ) {
        Text(
            text = "Agent History",
            style = MaterialTheme.typography.titleSmall,
            fontWeight = FontWeight.Bold,
        )
        TextButton(onClick = onRefresh, enabled = !state.historyLoading) {
            Text("Refresh", style = MaterialTheme.typography.labelMedium)
        }
    }
    state.historyError?.let { err ->
        Text(
            text = err,
            style = MaterialTheme.typography.labelMedium,
            color = MaterialTheme.colorScheme.error,
        )
    }
    when {
        state.historyLoading -> RnListCardSkeleton(count = 3, showBottomBar = false)
        state.historySessions.isEmpty() -> Text(
            text = "No saved agent sessions yet. Every briefing and follow-up saves here automatically.",
            style = MaterialTheme.typography.bodySmall,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
        )
        else -> Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
            state.historySessions.forEach { session ->
                Surface(
                    onClick = { onOpenSession(session.session) },
                    shape = RoundedCornerShape(14.dp),
                    color = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.42f),
                    border = BorderStroke(1.dp, palette.cardBorder),
                    modifier = Modifier.fillMaxWidth(),
                ) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(horizontal = 12.dp, vertical = 10.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                    ) {
                        Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                            Text(
                                text = session.preview.ifBlank { session.session },
                                style = MaterialTheme.typography.bodyMedium,
                                fontWeight = FontWeight.SemiBold,
                                maxLines = 2,
                                overflow = TextOverflow.Ellipsis,
                            )
                            Text(
                                text = "${session.messages} msg · ${session.lastMessageAt.take(10)}",
                                style = MaterialTheme.typography.labelSmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                            )
                        }
                        IconButton(onClick = { onDeleteSession(session.session) }, modifier = Modifier.size(32.dp)) {
                            Icon(
                                imageVector = Icons.Filled.DeleteOutline,
                                contentDescription = "Delete saved session",
                                modifier = Modifier.size(16.dp),
                                tint = MaterialTheme.colorScheme.onSurfaceVariant,
                            )
                        }
                    }
                }
            }
        }
    }
}
