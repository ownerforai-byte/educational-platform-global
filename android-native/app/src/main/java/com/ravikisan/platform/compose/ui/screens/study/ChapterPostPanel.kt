package com.ravikisan.platform.compose.ui.screens.study

import com.ravikisan.platform.compose.ui.components.common.RnFlashcardSkeleton
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Card
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.ravikisan.platform.compose.ui.components.reader.MathText

/**
 * The chapter Post panel — shared body of the website's Post tab
 * (`ChapterPostPanel`) and its native counterparts: the owner-only topic
 * [PostTab] in TopicScreen and the chapter-detail screen's Post section.
 *
 * Loads the daily AI-written 75-mark NEB model paper + solved answer key
 * for one chapter from `GET /api/ai/chapter-post?scope=<class>/<subject>/<unit>`
 * (owner-only server-side; callers keep the owner rung gate above this body —
 * the same double gate as the web). Template sections render first when the
 * paper carries one, else the flat question list; a null paper is the web's
 * honest "queued" state.
 */
@Composable
fun ChapterPostPanel(
    chapterTitle: String,
    scope: String,
    modifier: Modifier = Modifier,
    viewModel: ChapterPostViewModel = hiltViewModel(),
) {
    val state by viewModel.state.collectAsStateWithLifecycle()
    val subjectSlug = remember(scope) {
        scope.split("/").getOrNull(1).orEmpty().lowercase()
    }
    var retryKey by remember(scope) { mutableIntStateOf(0) }
    LaunchedEffect(scope, retryKey) {
        viewModel.load(scope, force = retryKey > 0)
    }
    when {
        state.loading -> Box(
            modifier = modifier.fillMaxSize().padding(24.dp),
            contentAlignment = Alignment.Center,
        ) {
            RnFlashcardSkeleton()
        }
        state.error != null -> Column(
            modifier = modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(vertical = 12.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            Card(modifier = Modifier.fillMaxWidth().padding(horizontal = 16.dp)) {
                Column(
                    modifier = Modifier.padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp),
                ) {
                    Text(
                        text = "Chapter model paper",
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.Bold,
                    )
                    Text(
                        text = state.error.orEmpty(),
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                    OutlinedButton(onClick = { retryKey++ }) {
                        Text("Retry")
                    }
                }
            }
            if (subjectSlug.isNotBlank()) {
                com.ravikisan.platform.compose.ui.screens.social.LiveModelSetsSection(
                    kind = "neb",
                    title = "NEB ${subjectSlug.replaceFirstChar { it.uppercase() }} Model Sets",
                    fixedSubject = subjectSlug,
                    limit = 20,
                )
            }
        }
        state.paper == null -> Column(
            modifier = modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(vertical = 12.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            Text(
                text = "This chapter's 75-mark paper is queued. Check the live NEB model sets below while it is generated.",
                style = MaterialTheme.typography.bodyMedium,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
                modifier = Modifier.padding(horizontal = 16.dp),
            )
            if (subjectSlug.isNotBlank()) {
                com.ravikisan.platform.compose.ui.screens.social.LiveModelSetsSection(
                    kind = "neb",
                    title = "NEB ${subjectSlug.replaceFirstChar { it.uppercase() }} Model Sets",
                    fixedSubject = subjectSlug,
                    limit = 20,
                )
            }
        }
        else -> ChapterPostPaperBody(
            paper = state.paper!!,
            chapterTitle = chapterTitle,
            subjectSlug = subjectSlug,
            modifier = modifier,
        )
    }
}

/** The paper's rendered body (template sections, else flat questions). */
@Composable
private fun ChapterPostPaperBody(
    paper: com.ravikisan.platform.compose.core.contract.ChapterPostPaper,
    chapterTitle: String,
    subjectSlug: String,
    modifier: Modifier = Modifier,
) {
    LazyColumn(
        modifier = modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        item {
            Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                Text(
                    text = listOfNotNull(
                        paper.subjectName.ifBlank { null },
                        paper.chapterTitle.ifBlank { chapterTitle },
                    ).joinToString(" · "),
                    style = MaterialTheme.typography.titleMedium,
                    fontWeight = FontWeight.Bold,
                )
                Text(
                    text = buildString {
                        append("NEB model paper")
                        paper.totalMarks?.let { append(" · ${it.toInt()} marks") }
                        if (paper.generatedAt.isNotBlank()) {
                            append(" · ${paper.generatedAt.take(10)}")
                        }
                    },
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
        }
        val template = paper.template
        if (template != null && template.sections.isNotEmpty()) {
            template.sections.forEach { section ->
                item(key = "section-${section.id}") {
                    Text(
                        text = section.title,
                        style = MaterialTheme.typography.titleSmall,
                        fontWeight = FontWeight.Bold,
                        color = MaterialTheme.colorScheme.primary,
                    )
                }
                itemsIndexed(section.items) { index, item ->
                    Card(modifier = Modifier.fillMaxWidth()) {
                        Column(
                            modifier = Modifier.padding(16.dp),
                            verticalArrangement = Arrangement.spacedBy(8.dp),
                        ) {
                            MathText(
                                text = "${index + 1}. ${item.question}",
                                style = MaterialTheme.typography.bodyMedium.copy(
                                    fontWeight = FontWeight.SemiBold,
                                ),
                            )
                            item.options.forEachIndexed { optionIndex, option ->
                                Text(
                                    text = "${'A' + optionIndex}. $option",
                                    style = MaterialTheme.typography.bodyMedium,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                                )
                            }
                            val answerText = item.answer.ifBlank { item.correctAnswer }
                            if (answerText.isNotBlank() || item.explanation.isNotBlank() || item.hint.isNotBlank()) {
                                Surface(
                                    color = MaterialTheme.colorScheme.primaryContainer.copy(alpha = 0.35f),
                                    shape = RoundedCornerShape(10.dp),
                                    modifier = Modifier.fillMaxWidth(),
                                ) {
                                    Column(
                                        modifier = Modifier.padding(12.dp),
                                        verticalArrangement = Arrangement.spacedBy(4.dp),
                                    ) {
                                        if (answerText.isNotBlank()) {
                                            MathText(
                                                text = "Answer: $answerText",
                                                style = MaterialTheme.typography.bodySmall.copy(
                                                    fontWeight = FontWeight.SemiBold,
                                                ),
                                            )
                                        }
                                        if (item.explanation.isNotBlank()) {
                                            MathText(
                                                text = item.explanation,
                                                style = MaterialTheme.typography.bodySmall,
                                            )
                                        }
                                        if (item.hint.isNotBlank()) {
                                            Text(
                                                text = "Hint: ${item.hint}",
                                                style = MaterialTheme.typography.bodySmall,
                                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                                            )
                                        }
                                    }
                                }
                            }
                            item.diagrams.forEach { diagram ->
                                if (diagram.caption.isNotBlank()) {
                                    Text(
                                        text = diagram.caption,
                                        style = MaterialTheme.typography.labelSmall,
                                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                                    )
                                }
                            }
                        }
                    }
                }
            }
        } else {
            itemsIndexed(paper.questions) { index, question ->
                Card(modifier = Modifier.fillMaxWidth()) {
                    Column(
                        modifier = Modifier.padding(16.dp),
                        verticalArrangement = Arrangement.spacedBy(8.dp),
                    ) {
                        MathText(
                            text = "${index + 1}. ${question.prompt}",
                            style = MaterialTheme.typography.bodyMedium.copy(
                                fontWeight = FontWeight.SemiBold,
                            ),
                        )
                        question.options.forEachIndexed { optionIndex, option ->
                            Text(
                                text = "${'A' + optionIndex}. $option",
                                style = MaterialTheme.typography.bodyMedium,
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                            )
                        }
                        val answerText = question.correctAnswer.ifBlank { question.modelAnswer }
                        if (answerText.isNotBlank() || question.explanation.isNotBlank()) {
                            Surface(
                                color = MaterialTheme.colorScheme.primaryContainer.copy(alpha = 0.35f),
                                shape = RoundedCornerShape(10.dp),
                                modifier = Modifier.fillMaxWidth(),
                            ) {
                                Column(
                                    modifier = Modifier.padding(12.dp),
                                    verticalArrangement = Arrangement.spacedBy(4.dp),
                                ) {
                                    if (answerText.isNotBlank()) {
                                        MathText(
                                            text = "Answer: $answerText",
                                            style = MaterialTheme.typography.bodySmall.copy(
                                                fontWeight = FontWeight.SemiBold,
                                            ),
                                        )
                                    }
                                    if (question.explanation.isNotBlank()) {
                                        MathText(
                                            text = question.explanation,
                                            style = MaterialTheme.typography.bodySmall,
                                        )
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
        if (subjectSlug.isNotBlank()) {
            item(key = "live-neb-model-sets") {
                com.ravikisan.platform.compose.ui.screens.social.LiveModelSetsSection(
                    kind = "neb",
                    title = "NEB ${subjectSlug.replaceFirstChar { it.uppercase() }} Model Sets",
                    fixedSubject = subjectSlug,
                    limit = 20,
                )
            }
        }
    }
}