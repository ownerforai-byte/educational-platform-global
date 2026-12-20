package com.ravikisan.platform.compose.ui.components.chat

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AccountTree
import androidx.compose.material.icons.filled.Checklist
import androidx.compose.material.icons.filled.MenuBook
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.ravikisan.platform.compose.core.contract.UserDto
import com.ravikisan.platform.compose.ui.screens.study.hasFullStudyWidgets
import com.ravikisan.platform.compose.ui.theme.RnAccent
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow

/**
 * Three selectable study widgets shown directly above chat composers while chatting
 * (Veer Chat, Page Agent, Curated Notes, Classroom, Practical & Console AI tools).
 */
enum class ChatStudyWidget(
    val id: String,
    val label: String,
    val hint: String,
    val instruction: String,
) {
    UNDERSTANDING(
        id = "understanding",
        label = "Understanding",
        hint = "Classification tree · simplest details",
        instruction = """
STUDY WIDGET MODE: UNDERSTANDING (CLASSIFICATION TREE WITH SIMPLE DETAILS).
Explain the answer as a rich, easy-to-follow classification tree in the SIMPLEST everyday language so more helpful details are clearly seen:
• Organize into clear parent -> child -> leaf hierarchy using ## Main Branches, ### Sub-branches, and #### Detail leaves.
• Under each branch use compact bullet points ("- Key Idea: ...", "- Formula: $$...$$", "- Simple Example: ...", "- Watch out: ...") packed with clear micro-details rather than dense walls of text.
• Include exact formulas in ${'$'}LaTeX${'$'} / ${'$'}${'$'}LaTeX${'$'}${'$'}, concrete real-life analogies, and step-by-step cause -> effect logic.
• Keep every point crystal clear, beginner-friendly, and rich with exam-useful detail.
        """.trimIndent(),
    ),
    THEORY(
        id = "theory",
        label = "Subjective",
        hint = "Full subject learning · concepts & derivations",
        instruction = """
STUDY WIDGET MODE: THEORY (COMPLETE SUBJECT LEARNING).
Teach this topic thoroughly like a structured NEB textbook chapter:
1. ## Core Concept & Definition — precise academic definition and physical/chemical/biological meaning.
2. ## Principle & Derivation / Mechanism — complete step-by-step reasoning, laws, or reaction/biological mechanism.
3. ## Mathematical Formulation & Units — display ${'$'}${'$'}LaTeX${'$'}${'$'} equations with SI units and variable meanings.
4. ## Worked Example — one complete NEB exam-style solved example showing Given -> Formula -> Calculation -> Final Answer.
5. ## Exam Focus & Summary — key takeaways and common mistakes to avoid.
        """.trimIndent(),
    ),
    OBJECTIVE(
        id = "objective",
        label = "Objective",
        hint = "MCQs · hints · explanations",
        instruction = """
STUDY WIDGET MODE: OBJECTIVE (EXAM MCQS WITH HINTS & EXPLANATIONS).
Present practice as numbered Multiple-Choice Questions tailored to NEB / CEE / IOE entrance level:
For EVERY question follow this exact format:
**Q1.** Clear question stem with any formula in ${'$'}LaTeX${'$'}
A) Option one
B) Option two
C) Option three
D) Option four
**Hint:** Brief 1-line clue before revealing the answer.
**Answer:** Correct option letter & value — clear 1–3 sentence **Explanation** showing why it is right (and why key distractors are wrong).

CRITICAL SPACING RULE: Always leave TWO blank lines AFTER each completed question's Explanation before starting **Q2.**, **Q3.**, etc., so every question has generous 2-line spacing.
        """.trimIndent(),
    ),
}

object ChatStudyWidgetStore {
    private val _selected = MutableStateFlow(ChatStudyWidget.UNDERSTANDING)
    val selected: StateFlow<ChatStudyWidget> = _selected.asStateFlow()

    private val _allowed = MutableStateFlow(ChatStudyWidget.values().toList())
    val allowed: StateFlow<List<ChatStudyWidget>> = _allowed.asStateFlow()

    fun syncForUser(user: UserDto?) {
        val nextAllowed = if (hasFullStudyWidgets(user)) {
            ChatStudyWidget.values().toList()
        } else {
            listOf(ChatStudyWidget.THEORY)
        }
        _allowed.value = nextAllowed
        if (_selected.value !in nextAllowed) {
            _selected.value = ChatStudyWidget.THEORY
        }
    }

    fun select(widget: ChatStudyWidget) {
        _selected.value = if (widget in _allowed.value) widget else ChatStudyWidget.THEORY
    }

    fun current(): ChatStudyWidget =
        if (_selected.value in _allowed.value) _selected.value else ChatStudyWidget.THEORY
}

private val MCQ_STEM_REGEX = Regex("""(?m)^\s*(?:#{1,4}\s*)?(?:\*\*)?Q\d+[.):]""")
private val MCQ_OPTION_REGEX = Regex("""(?m)^\s*A[.)]\s+""")

fun inferStudyWidgetFromText(text: String): ChatStudyWidget? {
    if (MCQ_STEM_REGEX.containsMatchIn(text) && MCQ_OPTION_REGEX.containsMatchIn(text)) {
        return ChatStudyWidget.OBJECTIVE
    }
    return null
}

private fun widgetIcon(widget: ChatStudyWidget): ImageVector = when (widget) {
    ChatStudyWidget.UNDERSTANDING -> Icons.Filled.AccountTree
    ChatStudyWidget.THEORY -> Icons.Filled.MenuBook
    ChatStudyWidget.OBJECTIVE -> Icons.Filled.Checklist
}

@Composable
private fun widgetAccent(widget: ChatStudyWidget): Color = when (widget) {
    ChatStudyWidget.UNDERSTANDING -> MaterialTheme.colorScheme.primary
    ChatStudyWidget.THEORY -> RnAccent.violet
    ChatStudyWidget.OBJECTIVE -> RnAccent.amber
}

@Composable
fun ChatStudyWidgetBar(
    selected: ChatStudyWidget,
    onSelect: (ChatStudyWidget) -> Unit,
    modifier: Modifier = Modifier,
    compact: Boolean = false,
    widgets: List<ChatStudyWidget>? = null,
) {
    val allowedWidgets by ChatStudyWidgetStore.allowed.collectAsState()
    val visibleWidgets = widgets ?: allowedWidgets
    val effectiveSelected = if (selected in visibleWidgets) {
        selected
    } else {
        visibleWidgets.firstOrNull() ?: ChatStudyWidget.THEORY
    }

    Row(
        modifier = modifier
            .fillMaxWidth()
            .horizontalScroll(rememberScrollState()),
        horizontalArrangement = Arrangement.spacedBy(if (compact) 6.dp else 8.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        visibleWidgets.forEach { widget ->
            val isSelected = widget == effectiveSelected
            val accent = widgetAccent(widget)
            Surface(
                modifier = Modifier
                    .clip(RoundedCornerShape(999.dp))
                    .clickable { onSelect(widget) },
                shape = RoundedCornerShape(999.dp),
                color = if (isSelected) accent.copy(alpha = 0.14f) else MaterialTheme.colorScheme.surface,
                border = BorderStroke(
                    width = if (isSelected) 1.4.dp else 1.dp,
                    color = if (isSelected) accent else MaterialTheme.colorScheme.outlineVariant.copy(alpha = 0.85f),
                ),
            ) {
                Row(
                    modifier = Modifier.padding(
                        horizontal = if (compact) 9.dp else 12.dp,
                        vertical = if (compact) 5.dp else 6.dp,
                    ),
                    horizontalArrangement = Arrangement.spacedBy(5.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Icon(
                        imageVector = widgetIcon(widget),
                        contentDescription = null,
                        modifier = Modifier.size(if (compact) 13.dp else 14.dp),
                        tint = if (isSelected) accent else MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                    Text(
                        text = widget.label,
                        style = MaterialTheme.typography.labelSmall,
                        fontWeight = if (isSelected) FontWeight.Bold else FontWeight.Medium,
                        color = if (isSelected) accent else MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                }
            }
        }
    }
}

