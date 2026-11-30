package com.ravikisan.platform.compose.ui.screens.ai

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material.icons.outlined.Warning
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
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
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import com.ravikisan.platform.compose.ui.components.chat.ChatBubble
import com.ravikisan.platform.compose.ui.components.chat.ChatComposer
import com.ravikisan.platform.compose.ui.components.chat.ChatThinkingBubble
import com.ravikisan.platform.compose.ui.components.chat.VeerChip
import com.ravikisan.platform.compose.ui.components.chat.VeerScroll
import com.ravikisan.platform.compose.ui.components.chat.VeerSection
import com.ravikisan.platform.compose.ui.theme.RnAccent

/**
 * Veer chat — the native port of the website's chat surface
 * (`ai-chat-interface.tsx`): the gradient "Veer" header strip, the ChatHome
 * greeting with the suggestion deck before the first question, the briefing
 * cards (via [ChatBubble]), the thinking indicator, the destructive error
 * banner and the bordered composer with its footer hint. REAL SSE stream
 * (`POST /api/ai`) through [VeerChatViewModel]; Stop cancels mid-reply.
 */

/** `GO_DEEPER_INSTRUCTION` (features/ai/chat-actions.ts), verbatim. */
const val GO_DEEPER_INSTRUCTION =
    "Go deeper on your last answer: add the underlying intuition, the full step-by-step working, " +
        "the derivation where it applies, a worked example, and the exam angle — keep everything you already said correct."

/** `KEEP_IT_SHORT_INSTRUCTION` (features/ai/chat-actions.ts), verbatim. */
const val KEEP_IT_SHORT_INSTRUCTION =
    "Keep it short now: same topic, same correctness, but compress it to the essentials — the core " +
        "definition, the key formula(e), and one exam-ready line. Drop repetition, keep the 250-word minimum."

/** `VEER_CHAT_SUGGESTIONS` (features/ai/lib/veer-home.ts), verbatim. */
val VEER_CHAT_SUGGESTIONS: List<Pair<String, String>> = listOf(
    "Today's deep plan" to "Build today's deepest study plan from our chat and the NEB Class 11–12 syllabus: subject order, proofs to attempt, misconceptions to kill, and one exam-grade check per focus.",
    "Deep learning map" to "Map my learning history from this chat subject by subject at full depth: what I understand, what is half-formed, and the exact next concept chain to climb.",
    "Mastery check" to "Audit my progress from chat history like a strict professor: strengths, weak mechanisms, missing derivations, and the next three deep moves with why each matters.",
    "Scholar habits" to "Design elite daily scholar habits (reading, writing, derivation practice, revision) as timed tasks grounded in our chat — concrete, hard enough to grow.",
    "Root weaknesses" to "Dig out my weak points from chat history to their syllabus roots. For each: the misconception, the correct mechanism, and one tough practice that proves the fix.",
    "Concept forge" to "Forge the key terms from our recent topics: precise definition, contrast with the nearest neighbour, one derivation or law link, and a trap students fall into.",
    "Deep 20-min sprint" to "Give a 20-minute deep revision sprint from our history: re-derive one result, rewrite one explanation, answer one hard check. No fluff.",
    "Board-level ideas" to "Give board-exam style ideas for topics we've touched: mark-worthy structure, common examiner traps, and one full model answer outline at depth.",
)

@Composable
fun VeerChatScreen(
    viewModel: VeerChatViewModel = hiltViewModel(),
) {
    val messages by viewModel.messages.collectAsState()
    val isStreaming by viewModel.isStreaming.collectAsState()
    val error by viewModel.error.collectAsState()
    var input by remember { mutableStateOf("") }
    val listState = rememberLazyListState()

    val hasConversation = messages.any { it.role == ChatRole.USER }
    val lastAssistantIndex = messages.indexOfLast { it.role == ChatRole.ASSISTANT }
    val thinking = isStreaming && messages.lastOrNull()?.let { it.role == ChatRole.ASSISTANT && it.text.isEmpty() } == true

    // Keep the newest message visible while streaming chunks arrive.
    LaunchedEffect(messages.size, messages.lastOrNull()?.text?.length) {
        if (messages.isNotEmpty()) listState.animateScrollToItem(messages.lastIndex)
    }

    Column(Modifier.fillMaxSize()) {
        // ── Header strip (web chat header) ────────────────────────────
        Row(
            Modifier
                .fillMaxWidth()
                .background(
                    Brush.horizontalGradient(
                        listOf(
                            MaterialTheme.colorScheme.primary.copy(alpha = 0.05f),
                            MaterialTheme.colorScheme.background,
                            MaterialTheme.colorScheme.primary.copy(alpha = 0.05f),
                        ),
                    ),
                )
                .padding(horizontal = 12.dp, vertical = 8.dp),
            horizontalArrangement = Arrangement.spacedBy(10.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Box(
                Modifier
                    .size(32.dp)
                    .clip(RoundedCornerShape(12.dp))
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
            Column {
                Text(
                    "Veer",
                    style = MaterialTheme.typography.titleSmall,
                    fontWeight = FontWeight.ExtraBold,
                    color = MaterialTheme.colorScheme.onSurface,
                )
                Text(
                    "Grounded in the NEB Class 11 & 12 syllabus · ask me anything",
                    style = MaterialTheme.typography.labelSmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
        }

        // ── Message stream (max-w-3xl on the web) ─────────────────────
        Box(Modifier.weight(1f).fillMaxWidth(), contentAlignment = Alignment.TopCenter) {
            LazyColumn(
                state = listState,
                modifier = Modifier.widthIn(max = 768.dp),
                contentPadding = PaddingValues(horizontal = 12.dp, vertical = 16.dp),
                verticalArrangement = Arrangement.spacedBy(16.dp),
            ) {
                if (!hasConversation && !isStreaming) {
                    // ChatHome — greeting card + the suggestion deck.
                    item {
                        Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                            Text(
                                "Hey! I'm Veer 👋",
                                style = MaterialTheme.typography.headlineSmall,
                                fontWeight = FontWeight.ExtraBold,
                                color = MaterialTheme.colorScheme.onSurface,
                            )
                            VeerSection(
                                title = "Suggestions",
                                scroll = VeerScroll.WRAP,
                            ) {
                                VEER_CHAT_SUGGESTIONS.forEach { (label, prompt) ->
                                    VeerChip(label = label, onClick = { viewModel.send(prompt) })
                                }
                            }
                        }
                    }
                }
                itemsIndexed(messages, key = { _, message -> message.hashCode() }) { index, message ->
                    val isLatestAssistant = message.role == ChatRole.ASSISTANT && index == lastAssistantIndex
                    ChatBubble(
                        message = message,
                        onRegenerate = if (isLatestAssistant && !isStreaming) {
                            {
                                messages.lastOrNull { it.role == ChatRole.USER }?.let { viewModel.send(it.text) }
                            }
                        } else null,
                        onDeeper = if (isLatestAssistant && !isStreaming) {
                            { viewModel.send(GO_DEEPER_INSTRUCTION) }
                        } else null,
                        onShorter = if (isLatestAssistant && !isStreaming) {
                            { viewModel.send(KEEP_IT_SHORT_INSTRUCTION) }
                        } else null,
                    )
                }
                if (thinking) {
                    item { ChatThinkingBubble(phase = null) }
                }
                error?.let { message ->
                    item {
                        Row(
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
                    }
                }
            }
        }

        // ── Composer (web bottom bar) ─────────────────────────────────
        ChatComposer(
            value = input,
            onValueChange = { input = it },
            onSend = {
                viewModel.send(input)
                input = ""
            },
            onStop = viewModel::stopStreaming,
            isStreaming = isStreaming,
            placeholder = "Ask me anything…",
            footerHint = "Each conversation is saved as its own chat history.",
        )
    }
}
