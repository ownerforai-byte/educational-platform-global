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
import androidx.compose.material.icons.automirrored.filled.Send
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.AttachFile
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.Language
import androidx.compose.material.icons.filled.Mic
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.FilterChip
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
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
import androidx.compose.ui.platform.LocalUriHandler
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import com.ravikisan.platform.compose.core.contract.PageAgentFactDto
import com.ravikisan.platform.compose.core.contract.PageAgentQuestionDto
import com.ravikisan.platform.compose.core.contract.PageAgentSourceDto
import com.ravikisan.platform.compose.ui.components.chat.ChatMarkdown
import com.ravikisan.platform.compose.ui.components.chat.ChatRichText
import com.ravikisan.platform.compose.ui.components.chat.rememberChatAttachments
import com.ravikisan.platform.compose.ui.components.chat.rememberVoiceInput
import com.ravikisan.platform.compose.ui.theme.RnAccent

/**
 * Unified single-widget 3-Agent AI Page Agent overlay.
 *
 * - Collapsed: compact "3 AI Agents" pill clearing AppBottomBar.
 * - Opening triggers live web search + all 3 NVIDIA NIM free models in parallel
 *   strictly for the active page & frame where the user opened it.
 * - Supports interactive MCQs/Q&A with explanations & answers, unlimited
 *   "Fetch More", one-tap follow-up on any question, and normal multi-turn chat
 *   with all 3 NVIDIA NIM agents inside this same single widget.
 */
@Composable
fun PageAgentOverlay(
    currentContext: PageAgentContext,
    visible: Boolean,
    modifier: Modifier = Modifier,
    viewModel: PageAgentViewModel = hiltViewModel(),
) {
    val state by viewModel.state.collectAsState()

    LaunchedEffect(currentContext.signature) {
        viewModel.onContextChanged(currentContext)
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
                color = MaterialTheme.colorScheme.primaryContainer,
                contentColor = MaterialTheme.colorScheme.onPrimaryContainer,
                shadowElevation = 6.dp,
                border = BorderStroke(
                    1.dp,
                    MaterialTheme.colorScheme.primary.copy(alpha = 0.35f),
                ),
                modifier = Modifier
                    .navigationBarsPadding()
                    .padding(end = 14.dp, bottom = 78.dp),
            ) {
                Row(
                    modifier = Modifier.padding(horizontal = 14.dp, vertical = 10.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    Icon(
                        imageVector = Icons.Filled.AutoAwesome,
                        contentDescription = "Open 3 AI Agents",
                        modifier = Modifier.size(16.dp),
                    )
                    Text(
                        text = "3 AI Agents",
                        style = MaterialTheme.typography.labelLarge,
                        fontWeight = FontWeight.Bold,
                    )
                    Box(
                        modifier = Modifier
                            .size(7.dp)
                            .clip(CircleShape)
                            .background(RnAccent.emerald),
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
                    onSelectAgent = viewModel::selectAgent,
                    onRefresh = viewModel::refresh,
                    onClose = viewModel::close,
                    onSelectOption = viewModel::selectMcqOption,
                    onToggleReveal = viewModel::toggleRevealAnswer,
                    onAskQuestionFollowUp = viewModel::askFollowUpOnQuestion,
                    onFollowUpSelectOption = viewModel::selectFollowUpMcqOption,
                    onFollowUpToggleReveal = viewModel::toggleFollowUpReveal,
                    onQueryChange = viewModel::updateCustomQuery,
                    onAskCustom = { viewModel.askCustom() },
                    onFetchMore = viewModel::fetchMore,
                )
            }
        }
    }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun PageAgentPanel(
    state: PageAgentUiState,
    onSelectAgent: (String?) -> Unit,
    onRefresh: () -> Unit,
    onClose: () -> Unit,
    onSelectOption: (Int, Int) -> Unit,
    onToggleReveal: (Int) -> Unit,
    onAskQuestionFollowUp: (String) -> Unit,
    onFollowUpSelectOption: (Int, Int, Int) -> Unit,
    onFollowUpToggleReveal: (Int, Int) -> Unit,
    onQueryChange: (String) -> Unit,
    onAskCustom: () -> Unit,
    onFetchMore: () -> Unit,
) {
    val scrollState = rememberScrollState()
    val uriHandler = LocalUriHandler.current
    var inputToolNotice by remember { mutableStateOf<String?>(null) }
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

    LaunchedEffect(state.followUps.size, state.followUps.lastOrNull()?.loading) {
        if (state.followUps.isNotEmpty()) {
            scrollState.animateScrollTo(scrollState.maxValue)
        }
    }

    val activeLane = state.selectedAgentId?.let { id ->
        state.agents.find { it.agentId == id }
    }
    val displayHeadline = activeLane?.headline?.takeIf { it.isNotBlank() }
        ?: state.headline.ifBlank { state.context.pageTitle }
    val displaySummary = activeLane?.summary ?: state.summary
    val displayFacts = activeLane?.keyFacts ?: state.facts
    val displayQuestions = activeLane?.questions ?: state.questions
    val displaySources = activeLane?.sources ?: state.sources
    val displayWebUsed = activeLane?.webSearchUsed ?: state.webSearchUsed
    val displayModelLabel = activeLane?.assignedModel?.role?.takeIf { it.isNotBlank() }
        ?: if (state.agents.isNotEmpty()) {
            "${state.agents.size} NVIDIA NIM Agents Active"
        } else {
            defaultRoleLabelForTemplate(state.context.template)
        }

    Surface(
        modifier = Modifier
            .fillMaxWidth()
            .heightIn(min = 280.dp, max = 590.dp),
        shape = RoundedCornerShape(20.dp),
        color = MaterialTheme.colorScheme.surface,
        tonalElevation = 4.dp,
        shadowElevation = 12.dp,
        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
    ) {
        Column(Modifier.fillMaxWidth()) {
            // ── Header ──
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.45f))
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
                    IconButton(onClick = onRefresh, enabled = !state.loading && !state.loadingMore) {
                        Icon(
                            imageVector = Icons.Filled.Refresh,
                            contentDescription = "Refresh agents for current page",
                            modifier = Modifier.size(18.dp),
                        )
                    }
                    IconButton(onClick = onClose) {
                        Icon(
                            imageVector = Icons.Filled.Close,
                            contentDescription = "Close AI Agent",
                            modifier = Modifier.size(18.dp),
                        )
                    }
                }

                FlowRow(
                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                    verticalArrangement = Arrangement.spacedBy(4.dp),
                ) {
                    AgentBadge(text = state.context.template.badge, highlight = true)
                    AgentBadge(text = displayModelLabel)
                    if (displayWebUsed) {
                        AgentBadge(text = "Live Web", isWeb = true)
                    }
                }

                if (state.agents.isNotEmpty()) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .horizontalScroll(rememberScrollState()),
                        horizontalArrangement = Arrangement.spacedBy(6.dp),
                    ) {
                        FilterChip(
                            selected = state.selectedAgentId == null,
                            onClick = { onSelectAgent(null) },
                            label = {
                                Text("All 3 Agents", style = MaterialTheme.typography.labelSmall)
                            },
                        )
                        state.agents.forEachIndexed { idx, lane ->
                            FilterChip(
                                selected = state.selectedAgentId == lane.agentId,
                                onClick = { onSelectAgent(lane.agentId) },
                                label = {
                                    Text("${idx + 1} · ${lane.lensTitle}", style = MaterialTheme.typography.labelSmall)
                                },
                            )
                        }
                    }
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
                                text = "Searching web & running 3 NVIDIA NIM agents for \"${state.context.pageTitle}\"…",
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                            )
                        }
                    }

                    state.error != null && displayFacts.isEmpty() && displayQuestions.isEmpty() -> {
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

                        if (displaySummary.isNotBlank()) {
                            ChatMarkdown(content = displaySummary)
                        }

                        if (state.context.template == PageAgentTemplate.MCQ) {
                            QuestionsSection(
                                questions = displayQuestions,
                                selectedOptions = state.selectedOptions,
                                revealedAnswers = state.revealedAnswers,
                                onSelectOption = onSelectOption,
                                onToggleReveal = onToggleReveal,
                                onAskFollowUp = onAskQuestionFollowUp,
                            )
                            FactsSection(
                                title = "Exam Traps & Quick Facts",
                                facts = displayFacts,
                            )
                        } else {
                            val factsHeading = when {
                                activeLane != null -> activeLane.lensTitle
                                state.context.template == PageAgentTemplate.PERIODIC_TABLE -> "Periodic Trends & Element Data (3 Agents)"
                                state.context.template == PageAgentTemplate.FORMULAS -> "Core Formulas, Units & Cases"
                                state.context.template == PageAgentTemplate.LAB -> "Principle, Apparatus & Precautions"
                                else -> "Live Knowledge & Key Facts"
                            }
                            FactsSection(
                                title = factsHeading,
                                facts = displayFacts,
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
                                onOpenUrl = { url -> runCatching { uriHandler.openUri(url) } },
                            )
                        }

                        if (state.followUps.isNotEmpty()) {
                            HorizontalDivider(color = MaterialTheme.colorScheme.outlineVariant)
                            Text(
                                text = "Follow-Up & 3-Agent Chat",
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
                                    onOpenUrl = { url -> runCatching { uriHandler.openUri(url) } },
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
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(4.dp),
                ) {
                    IconButton(
                        onClick = attachSources.open,
                        enabled = !state.loading && !state.askingFollowUp,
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
                        modifier = Modifier.weight(1f),
                        singleLine = true,
                        placeholder = {
                            Text(
                                "Ask a follow-up or chat with 3 agents…",
                                style = MaterialTheme.typography.bodySmall,
                            )
                        },
                        keyboardOptions = KeyboardOptions(imeAction = ImeAction.Send),
                        keyboardActions = KeyboardActions(onSend = { onAskCustom() }),
                    )
                    IconButton(
                        onClick = voiceInput,
                        enabled = !state.loading && !state.askingFollowUp,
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
                        enabled = !state.loading && !state.askingFollowUp && state.customQuery.isNotBlank(),
                    ) {
                        if (state.askingFollowUp) {
                            CircularProgressIndicator(modifier = Modifier.size(18.dp), strokeWidth = 2.dp)
                        } else {
                            Icon(
                                imageVector = Icons.AutoMirrored.Filled.Send,
                                contentDescription = "Send to 3 Agents",
                                tint = if (state.customQuery.isNotBlank()) {
                                    MaterialTheme.colorScheme.primary
                                } else {
                                    MaterialTheme.colorScheme.onSurfaceVariant
                                },
                            )
                        }
                    }
                }

                OutlinedButton(
                    onClick = onFetchMore,
                    enabled = !state.loading && !state.loadingMore,
                    contentPadding = PaddingValues(horizontal = 14.dp, vertical = 8.dp),
                    modifier = Modifier.fillMaxWidth(),
                ) {
                    if (state.loadingMore) {
                        CircularProgressIndicator(modifier = Modifier.size(14.dp), strokeWidth = 2.dp)
                        Spacer(Modifier.width(8.dp))
                        Text("Fetching from all 3 NVIDIA NIM agents…")
                    } else {
                        Icon(Icons.Filled.Add, contentDescription = null, modifier = Modifier.size(16.dp))
                        Spacer(Modifier.width(6.dp))
                        Text("Fetch More (Batch ${state.batch + 1} · Unlimited)")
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

        // 3-Agent Reply card
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(12.dp))
                .border(1.dp, MaterialTheme.colorScheme.primary.copy(alpha = 0.25f), RoundedCornerShape(12.dp))
                .background(MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.22f))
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
                    text = if (entry.agents.isNotEmpty()) {
                        "Answered by ${entry.agents.size} NVIDIA NIM Agents"
                    } else {
                        "3 NVIDIA NIM Agents"
                    },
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
                        CircularProgressIndicator(modifier = Modifier.size(14.dp), strokeWidth = 2.dp)
                        Text(
                            text = "Searching web & answering with 3 NVIDIA NIM agents…",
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
                    if (entry.summary.isNotBlank()) {
                        ChatMarkdown(content = entry.summary)
                    }
                    FactsSection(title = "Key Takeaways", facts = entry.facts)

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
    val bg = when {
        highlight -> MaterialTheme.colorScheme.primary.copy(alpha = 0.14f)
        isWeb -> RnAccent.emerald.copy(alpha = 0.14f)
        else -> MaterialTheme.colorScheme.surface
    }
    val fg = when {
        highlight -> MaterialTheme.colorScheme.primary
        isWeb -> RnAccent.emeraldDeep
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

@Composable
private fun FactsSection(
    title: String,
    facts: List<PageAgentFactDto>,
) {
    if (facts.isEmpty()) return
    Text(
        text = title,
        style = MaterialTheme.typography.labelLarge,
        fontWeight = FontWeight.Bold,
        color = MaterialTheme.colorScheme.onSurface,
    )
    facts.forEach { fact ->
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(12.dp))
                .border(1.dp, MaterialTheme.colorScheme.outlineVariant, RoundedCornerShape(12.dp))
                .background(MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.25f))
                .padding(10.dp),
            verticalArrangement = Arrangement.spacedBy(4.dp),
        ) {
            if (fact.label.isNotBlank()) {
                Text(
                    text = fact.label,
                    style = MaterialTheme.typography.labelMedium,
                    fontWeight = FontWeight.Bold,
                    color = MaterialTheme.colorScheme.primary,
                )
            }
            if (fact.detail.isNotBlank()) {
                ChatRichText(
                    text = fact.detail,
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurface,
                    modifier = Modifier.fillMaxWidth(),
                )
            }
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
                        revealed && isRight -> RnAccent.emerald.copy(alpha = 0.14f)
                        revealed && isSelected && !isRight -> RnAccent.rose.copy(alpha = 0.14f)
                        isSelected -> MaterialTheme.colorScheme.primaryContainer
                        else -> MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.35f)
                    }
                    val borderCol = when {
                        revealed && isRight -> RnAccent.emerald
                        revealed && isSelected && !isRight -> RnAccent.rose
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
                            color = MaterialTheme.colorScheme.onSurface,
                        )
                        ChatRichText(
                            text = optText,
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurface,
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
                        .background(MaterialTheme.colorScheme.primaryContainer.copy(alpha = 0.35f))
                        .padding(8.dp),
                    verticalArrangement = Arrangement.spacedBy(4.dp),
                ) {
                    if (q.answer.isNotBlank()) {
                        ChatRichText(
                            text = "Answer: ${q.answer}",
                            style = MaterialTheme.typography.labelMedium.copy(fontWeight = FontWeight.Bold),
                            color = MaterialTheme.colorScheme.primary,
                            modifier = Modifier.fillMaxWidth(),
                        )
                    }
                    if (q.explanation.isNotBlank()) {
                        ChatRichText(
                            text = q.explanation,
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurface,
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
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(8.dp))
                    .background(MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.3f))
                    .clickable(enabled = src.url.startsWith("http")) { onOpenUrl(src.url) }
                    .padding(horizontal = 10.dp, vertical = 6.dp),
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
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                )
            }
        }
    }
}

private fun defaultRoleLabelForTemplate(template: PageAgentTemplate): String = when (template) {
    PageAgentTemplate.MCQ -> "3 NVIDIA NIM Agents (MCQ Priority)"
    PageAgentTemplate.PERIODIC_TABLE -> "3 NVIDIA NIM Agents (Periodic Table)"
    PageAgentTemplate.LAB -> "3 NVIDIA NIM Agents (Lab & Practical)"
    PageAgentTemplate.FORMULAS -> "3 NVIDIA NIM Agents (Formulas)"
    PageAgentTemplate.STUDY_NOTES -> "3 NVIDIA NIM Agents (Study Notes)"
    PageAgentTemplate.GENERAL -> "3 NVIDIA NIM Agents"
}
