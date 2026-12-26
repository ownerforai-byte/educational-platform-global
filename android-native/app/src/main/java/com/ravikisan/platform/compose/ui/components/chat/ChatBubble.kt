package com.ravikisan.platform.compose.ui.components.chat

import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material.icons.filled.Check
import androidx.compose.material.icons.filled.ContentCopy
import androidx.compose.material.icons.filled.Eco
import androidx.compose.material.icons.filled.Person
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.platform.LocalClipboardManager
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.em
import com.ravikisan.platform.compose.ui.screens.ai.AiReplySegment
import com.ravikisan.platform.compose.ui.screens.ai.AiStepCard
import com.ravikisan.platform.compose.ui.screens.ai.ChatMessage
import com.ravikisan.platform.compose.ui.screens.ai.ChatRole
import com.ravikisan.platform.compose.ui.screens.ai.SvgFigure
import com.ravikisan.platform.compose.ui.screens.ai.splitAiReplySegments
import com.ravikisan.platform.compose.ui.theme.RnAccent

/**
 * One chat message — the native port of the website's chat rendering
 * (`ai-chat-interface.tsx` message stream + `AiReplyCard` briefing card):
 *
 *  • user turn: right-aligned primary bubble (rounded-2xl, squared bottom-
 *    right corner) with the small muted avatar beside it;
 *  • Veer turn: the gradient avatar + the bordered "Study briefing" card
 *    with its uppercase header row, the report body (markdown-lite, step
 *    cards, figures) and the action row (Copy · Regenerate · Go deeper);
 *  • streaming: the pulsing primary cursor block at the reply's end.
 */

@Composable
fun ChatBubble(
    message: ChatMessage,
    modifier: Modifier = Modifier,
    title: String = "Verner",
    meta: String? = null,
    onRegenerate: (() -> Unit)? = null,
    onDeeper: (() -> Unit)? = null,
    onShorter: (() -> Unit)? = null,
    onSummarize: (() -> Unit)? = null,
    onQuizMe: (() -> Unit)? = null,
) {
    if (message.role == ChatRole.USER) {
        UserBubble(message.text, modifier)
    } else {
        AssistantCard(
            message = message,
            modifier = modifier,
            title = title,
            meta = meta,
            onRegenerate = onRegenerate,
            onDeeper = onDeeper,
            onShorter = onShorter,
            onSummarize = onSummarize,
            onQuizMe = onQuizMe,
        )
    }
}

/** User turn — `rounded-2xl rounded-br-md bg-primary` bubble + 24dp avatar. */
@Composable
private fun UserBubble(text: String, modifier: Modifier = Modifier) {
    Row(
        modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.End,
        verticalAlignment = Alignment.Bottom,
    ) {
        Row(
            horizontalArrangement = Arrangement.spacedBy(8.dp),
            verticalAlignment = Alignment.Bottom,
            modifier = Modifier.widthIn(max = 320.dp),
        ) {
            Box(
                Modifier
                    .clip(RoundedCornerShape(16.dp, 16.dp, 6.dp, 16.dp))
                    .background(MaterialTheme.colorScheme.primary)
                    .padding(horizontal = 14.dp, vertical = 8.dp),
            ) {
                ChatRichText(
                    text = text,
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onPrimary,
                    inlineCodeBackground = MaterialTheme.colorScheme.onPrimary.copy(alpha = 0.18f),
                    linkTextColor = MaterialTheme.colorScheme.onPrimary,
                )
            }
            Box(
                Modifier
                    .size(24.dp)
                    .clip(RoundedCornerShape(8.dp))
                    .background(MaterialTheme.colorScheme.surfaceVariant)
                    .border(1.dp, MaterialTheme.colorScheme.outlineVariant, RoundedCornerShape(8.dp)),
                contentAlignment = Alignment.Center,
            ) {
                Icon(
                    Icons.Filled.Person,
                    contentDescription = "You",
                    modifier = Modifier.size(12.dp),
                    tint = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
        }
    }
}

/** Veer turn — gradient avatar + bordered briefing card. */
@Composable
private fun AssistantCard(
    message: ChatMessage,
    modifier: Modifier = Modifier,
    title: String,
    meta: String?,
    onRegenerate: (() -> Unit)?,
    onDeeper: (() -> Unit)?,
    onShorter: (() -> Unit)?,
    onSummarize: (() -> Unit)?,
    onQuizMe: (() -> Unit)?,
) {
    Row(modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
        Box(
            Modifier
                .padding(top = 4.dp)
                .size(28.dp)
                .clip(RoundedCornerShape(10.dp))
                .background(
                    Brush.linearGradient(
                        listOf(
                            MaterialTheme.colorScheme.primary.copy(alpha = 0.2f),
                            RnAccent.violet.copy(alpha = 0.2f),
                        ),
                    ),
                )
                .border(
                    1.dp,
                    MaterialTheme.colorScheme.primary.copy(alpha = 0.25f),
                    RoundedCornerShape(10.dp),
                ),
            contentAlignment = Alignment.Center,
        ) {
            Icon(
                Icons.Filled.AutoAwesome,
                contentDescription = "Verner",
                modifier = Modifier.size(14.dp),
                tint = MaterialTheme.colorScheme.primary,
            )
        }
        Column(
            Modifier
                .weight(1f)
                .clip(RoundedCornerShape(12.dp))
                .border(1.dp, MaterialTheme.colorScheme.outlineVariant.copy(alpha = 0.9f), RoundedCornerShape(12.dp))
                .background(MaterialTheme.colorScheme.surface),
        ) {
            BriefingHeader(title = title, meta = meta)
            Column(
                Modifier.padding(horizontal = 16.dp, vertical = 16.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                val effectiveWidget = message.studyWidget
                    ?: inferStudyWidgetFromText(message.text)
                    ?: ChatStudyWidgetStore.current()
                val useTree = effectiveWidget == ChatStudyWidget.UNDERSTANDING
                val useObjectiveSpacing = effectiveWidget == ChatStudyWidget.OBJECTIVE
                splitAiReplySegments(message.text).forEach { segment ->
                    when (segment) {
                        is AiReplySegment.Prose -> ChatMarkdown(
                            content = segment.text,
                            classificationTree = useTree,
                            objectiveSpacing = useObjectiveSpacing,
                        )
                        is AiReplySegment.Steps -> segment.steps.forEachIndexed { index, step ->
                            StepCard(step = step, index = index)
                        }
                        is AiReplySegment.Figure -> {
                            if (segment.caption.isNotEmpty()) {
                                Text(
                                    segment.caption,
                                    style = MaterialTheme.typography.labelMedium,
                                    fontWeight = FontWeight.SemiBold,
                                )
                            }
                            SvgFigure(segment.svg)
                        }
                        is AiReplySegment.PendingFigure -> DiagramPendingNote(segment.label)
                    }
                }
                if (message.isStreaming) {
                    StreamingCursor()
                }
            }
            if (onRegenerate != null || onDeeper != null || onShorter != null || onSummarize != null || onQuizMe != null) {
                HorizontalDivider(color = MaterialTheme.colorScheme.outlineVariant.copy(alpha = 0.7f))
                MessageActions(
                    messageText = message.text,
                    onRegenerate = onRegenerate,
                    onDeeper = onDeeper,
                    onShorter = onShorter,
                    onSummarize = onSummarize,
                    onQuizMe = onQuizMe,
                )
            }
        }
    }
}

/** Card header — "Study briefing" kicker + leaf + title, right meta (web AiReplyCard). */
@Composable
private fun BriefingHeader(title: String, meta: String?) {
    Row(
        Modifier
            .fillMaxWidth()
            .background(MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.4f))
            .padding(horizontal = 14.dp, vertical = 8.dp),
        horizontalArrangement = Arrangement.SpaceBetween,
    ) {
        Column {
            Text(
                "STUDY BRIEFING",
                style = MaterialTheme.typography.labelSmall,
                letterSpacing = 0.18.em,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
            Row(
                horizontalArrangement = Arrangement.spacedBy(6.dp),
                verticalAlignment = Alignment.CenterVertically,
                modifier = Modifier.padding(top = 2.dp),
            ) {
                Icon(
                    Icons.Filled.Eco,
                    contentDescription = null,
                    modifier = Modifier.size(12.dp),
                    tint = RnAccent.emeraldDeep,
                )
                Text(
                    title,
                    style = MaterialTheme.typography.labelMedium,
                    fontWeight = FontWeight.SemiBold,
                    color = MaterialTheme.colorScheme.onSurface,
                    maxLines = 1,
                )
            }
        }
        Column(horizontalAlignment = Alignment.End) {
            if (meta != null) {
                Text(
                    meta.uppercase(),
                    style = MaterialTheme.typography.labelSmall,
                    letterSpacing = 0.14.em,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
            Text(
                "ORGANISED FOR LEARNING",
                style = MaterialTheme.typography.labelSmall,
                letterSpacing = 0.16.em,
                fontWeight = FontWeight.SemiBold,
                color = MaterialTheme.colorScheme.onSurfaceVariant.copy(alpha = 0.8f),
            )
        }
    }
}

/** `StepCards` — numbered circle + bold title, body below (step-cards.tsx). */
@Composable
private fun StepCard(step: AiStepCard, index: Int) {
    Column(
        Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(12.dp))
            .border(1.dp, MaterialTheme.colorScheme.outlineVariant.copy(alpha = 0.7f), RoundedCornerShape(12.dp))
            .background(MaterialTheme.colorScheme.surface)
            .padding(12.dp),
        verticalArrangement = Arrangement.spacedBy(8.dp),
    ) {
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            Box(
                Modifier
                    .size(24.dp)
                    .clip(RoundedCornerShape(percent = 50))
                    .background(MaterialTheme.colorScheme.primary.copy(alpha = 0.15f)),
                contentAlignment = Alignment.Center,
            ) {
                Text(
                    "${index + 1}",
                    style = MaterialTheme.typography.labelMedium,
                    fontWeight = FontWeight.Bold,
                    color = MaterialTheme.colorScheme.primary,
                )
            }
            if (step.title.isNotEmpty()) {
                ChatRichText(
                    text = step.title,
                    style = MaterialTheme.typography.titleSmall,
                    color = MaterialTheme.colorScheme.onSurface,
                    modifier = Modifier.weight(1f),
                )
            }
        }
        if (step.body.isNotEmpty()) {
            ChatMarkdown(step.body, classificationTree = true, highlightKeyTerms = true)
        }
    }
}

/** Streaming cursor — the pulsing primary block at the reply's end. */
@Composable
fun StreamingCursor() {
    val transition = rememberInfiniteTransition(label = "streamingCursor")
    val alpha by transition.animateFloat(
        initialValue = 1f,
        targetValue = 0.25f,
        animationSpec = infiniteRepeatable(tween(600), RepeatMode.Reverse),
        label = "alpha",
    )
    Box(
        Modifier
            .padding(start = 2.dp)
            .width(6.dp)
            .height(14.dp)
            .clip(RoundedCornerShape(2.dp))
            .background(MaterialTheme.colorScheme.primary.copy(alpha = alpha)),
    )
}

/** Copy · Regenerate · Go deeper · Keep it short (chat-message-actions.tsx). */
@Composable
private fun MessageActions(
    messageText: String,
    onRegenerate: (() -> Unit)?,
    onDeeper: (() -> Unit)?,
    onShorter: (() -> Unit)?,
    onSummarize: (() -> Unit)?,
    onQuizMe: (() -> Unit)?,
) {
    var copied by remember { mutableStateOf(false) }
    val clipboard = LocalClipboardManager.current
    val strings = com.ravikisan.platform.compose.core.i18n.LocalStrings.current
    LaunchedEffect(copied) {
        if (copied) {
            kotlinx.coroutines.delay(2000)
            copied = false
        }
    }
    Row(
        Modifier
            .fillMaxWidth()
            .horizontalScroll(rememberScrollState())
            .padding(horizontal = 10.dp, vertical = 6.dp),
        horizontalArrangement = Arrangement.spacedBy(6.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        MessageActionChip(
            label = if (copied) strings.copied else strings.copy,
            onClick = {
                // Links stay out of the clipboard — the website's clean-copy rule.
                clipboard.setText(AnnotatedString(messageText.replace(LINK_URL, "$1")))
                copied = true
            },
        ) {
            Icon(
                if (copied) Icons.Filled.Check else Icons.Filled.ContentCopy,
                contentDescription = null,
                modifier = it,
            )
        }
        onRegenerate?.let {
            MessageActionChip(label = strings.regenerate, emphasised = true, onClick = it) {
                Icon(Icons.Filled.Refresh, contentDescription = null, modifier = it)
            }
        }
        onDeeper?.let { MessageActionChip(label = strings.goDeeper, onClick = it) }
        onShorter?.let { MessageActionChip(label = strings.keepItShort, onClick = it) }
        onSummarize?.let { MessageActionChip(label = strings.summarize, onClick = it) }
        onQuizMe?.let { MessageActionChip(label = strings.quizMe, onClick = it) }
    }
}

/**
 * One follow-up pill under an answer.
 *
 * The old row was five bare [TextButton]s of identical weight: nothing told the
 * student which one continued the conversation (Regenerate) and which were
 * side doors, and the tap targets sat flush against the card edge. These pills
 * share one shape, one height and one border, so the row reads as a toolbar.
 */
@Composable
private fun MessageActionChip(
    label: String,
    onClick: () -> Unit,
    emphasised: Boolean = false,
    icon: (@Composable (Modifier) -> Unit)? = null,
) {
    val shape = RoundedCornerShape(999.dp)
    val content = if (emphasised) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.onSurfaceVariant
    Row(
        Modifier
            .height(32.dp)
            .clip(shape)
            .background(
                if (emphasised) MaterialTheme.colorScheme.primary.copy(alpha = 0.10f)
                else MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.40f),
            )
            .border(
                1.dp,
                if (emphasised) MaterialTheme.colorScheme.primary.copy(alpha = 0.35f)
                else MaterialTheme.colorScheme.outlineVariant.copy(alpha = 0.65f),
                shape,
            )
            .clickable(onClick = onClick)
            .padding(horizontal = 12.dp),
        horizontalArrangement = Arrangement.spacedBy(6.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        icon?.invoke(Modifier.size(14.dp))
        Text(
            label,
            style = MaterialTheme.typography.labelMedium,
            fontWeight = FontWeight.Medium,
            maxLines = 1,
            color = content,
        )
    }
}

/** `[text](url)` → `text` for the clipboard (website clean-copy rule). */
private val LINK_URL = Regex("\\[([^]]*)]\\([^)]*\\)")
