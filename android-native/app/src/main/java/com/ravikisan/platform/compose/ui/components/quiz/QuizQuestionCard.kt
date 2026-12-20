package com.ravikisan.platform.compose.ui.components.quiz

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Bookmark
import androidx.compose.material.icons.filled.BookmarkBorder
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.ravikisan.platform.compose.ui.components.reader.MathText

/**
 * Elevated question card — plan Aspect 1/2, component 3 of 7.
 *
 * `Q# of N` chip, bookmark toggle (🔖 → account-backed bookmarks namespace),
 * single-line difficulty badge, and a LaTeX/KaTeX-capable stem rendered with
 * the app's `MathText` (same renderer AiQuizScreen uses, so `$...$` / `$$...$$`
 * look identical across surfaces).
 *
 * Format slots (MCQ / True-False / Fill-in / Short / Long answer) are the
 * CALLER's job — this card only frames the stem + metadata; option rendering
 * lives in `QuizOptionCard`.
 */
@Composable
fun QuizQuestionCard(
    questionNumber: Int,
    total: Int,
    stem: String,
    difficulty: String?,
    bookmarked: Boolean,
    onBookmarkToggle: () -> Unit,
    modifier: Modifier = Modifier,
    hint: String? = null,
    explanation: String? = null,
) {
    val (diffColor, diffSurface) = QuizTokens.difficultyColor(difficulty)

    Surface(
        modifier = modifier.fillMaxWidth(),
        shape = RoundedCornerShape(QuizTokens.cardCorner),
        color = QuizTokens.neutralSurface,
        tonalElevation = 2.dp,
    ) {
        Column(
            modifier = Modifier.padding(18.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                // Q# of N chip
                Text(
                    text = "Q$questionNumber of $total",
                    style = MaterialTheme.typography.labelMedium,
                    fontWeight = FontWeight.Bold,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    modifier = Modifier
                        .clip(RoundedCornerShape(999.dp))
                        .background(MaterialTheme.colorScheme.surfaceVariant)
                        .padding(horizontal = 10.dp, vertical = 4.dp),
                )
                // Difficulty badge — single line, never wraps mid-word.
                if (!difficulty.isNullOrBlank()) {
                    Text(
                        text = difficulty.replaceFirstChar { it.uppercase() },
                        style = MaterialTheme.typography.labelSmall,
                        fontWeight = FontWeight.Bold,
                        color = diffColor,
                        maxLines = 1,
                        modifier = Modifier
                            .clip(RoundedCornerShape(999.dp))
                            .background(diffSurface)
                            .padding(horizontal = 10.dp, vertical = 4.dp),
                    )
                }
                IconButton(onClick = onBookmarkToggle, modifier = Modifier.padding(0.dp)) {
                    Icon(
                        imageVector = if (bookmarked) Icons.Filled.Bookmark else Icons.Filled.BookmarkBorder,
                        contentDescription = if (bookmarked) "Remove bookmark" else "Bookmark this question",
                        tint = if (bookmarked) QuizTokens.midTier else MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                }
            }

            MathText(
                text = stem,
                style = MaterialTheme.typography.titleMedium,
                color = MaterialTheme.colorScheme.onSurface,
            )

            if (!hint.isNullOrBlank()) {
                Text(
                    text = "💡 $hint",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
            if (!explanation.isNullOrBlank()) {
                Surface(
                    shape = RoundedCornerShape(QuizTokens.optionCorner),
                    color = QuizTokens.correctSurface,
                    modifier = Modifier.fillMaxWidth(),
                ) {
                    Column(modifier = Modifier.padding(12.dp)) {
                        Text(
                            text = "💡 Explanation",
                            style = MaterialTheme.typography.labelMedium,
                            fontWeight = FontWeight.Bold,
                            color = QuizTokens.correct,
                        )
                        MathText(
                            text = explanation,
                            style = MaterialTheme.typography.bodyMedium,
                            color = MaterialTheme.colorScheme.onSurface,
                        )
                    }
                }
            }
        }
    }
}