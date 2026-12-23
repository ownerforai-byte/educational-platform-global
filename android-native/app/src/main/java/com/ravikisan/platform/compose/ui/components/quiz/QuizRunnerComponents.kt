package com.ravikisan.platform.compose.ui.components.quiz

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.animation.expandVertically
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.shrinkVertically
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBars
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.automirrored.filled.ArrowForward
import androidx.compose.material.icons.automirrored.filled.ExitToApp
import androidx.compose.material.icons.automirrored.filled.Undo
import androidx.compose.material.icons.filled.Bookmark
import androidx.compose.material.icons.filled.BookmarkBorder
import androidx.compose.material.icons.filled.Build
import androidx.compose.material.icons.filled.Cancel
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.Lightbulb
import androidx.compose.material.icons.filled.MonetizationOn
import androidx.compose.material.icons.filled.Pause
import androidx.compose.material.icons.filled.PlayArrow
import androidx.compose.material.icons.filled.Schedule
import androidx.compose.material.icons.filled.School
import androidx.compose.material.icons.filled.Speed
import androidx.compose.material.icons.filled.TrendingUp
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.ravikisan.platform.compose.ui.components.reader.MathText
import com.ravikisan.platform.compose.ui.theme.LocalRnDarkTheme
import com.ravikisan.platform.compose.ui.theme.tabular

enum class QuizStepStatus {
    UNANSWERED,
    CORRECT,
    WRONG,
    ANSWERED_NEUTRAL,
}

enum class QuizOptionState {
    NEUTRAL,
    SELECTED,
    CORRECT,
    WRONG,
}

@Composable
fun QuizRunnerHeaderBar(
    title: String,
    remainingSec: Int,
    totalSec: Int,
    paused: Boolean,
    onCloseRequest: () -> Unit,
    onTogglePause: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val urgent = isUrgentTime(remainingSec, totalSec)
    val fraction = if (totalSec > 0) (remainingSec.toFloat() / totalSec.toFloat()).coerceIn(0f, 1f) else 1f
    val pillBg = if (urgent) QuizThemeTokens.Coral else Color.White.copy(alpha = 0.18f)

    Column(
        modifier = modifier
            .fillMaxWidth()
            .background(
                Brush.linearGradient(
                    listOf(QuizThemeTokens.TealDeep, QuizThemeTokens.TealPrimary),
                ),
            )
            .windowInsetsPadding(WindowInsets.statusBars)
            .padding(horizontal = 8.dp, vertical = 8.dp),
        verticalArrangement = Arrangement.spacedBy(6.dp),
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            IconButton(onClick = onCloseRequest) {
                Icon(Icons.Filled.Close, contentDescription = "Close quiz", tint = Color.White)
            }
            Text(
                text = title,
                style = MaterialTheme.typography.titleMedium,
                fontWeight = FontWeight.Bold,
                color = Color.White,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
                modifier = Modifier.weight(1f),
                textAlign = TextAlign.Center,
            )
            IconButton(onClick = onTogglePause) {
                Icon(
                    if (paused) Icons.Filled.PlayArrow else Icons.Filled.Pause,
                    contentDescription = if (paused) "Resume quiz" else "Pause quiz",
                    tint = Color.White,
                )
            }
        }

        if (totalSec > 0) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 8.dp),
                horizontalArrangement = Arrangement.End,
            ) {
                Surface(
                    shape = CircleShape,
                    color = pillBg,
                    border = BorderStroke(1.dp, Color.White.copy(alpha = 0.3f)),
                ) {
                    Row(
                        modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(7.dp),
                    ) {
                        Icon(
                            Icons.Filled.Schedule,
                            contentDescription = null,
                            tint = Color.White,
                            modifier = Modifier.size(16.dp),
                        )
                        Text(
                            text = formatClock(remainingSec),
                            style = MaterialTheme.typography.labelLarge.tabular(),
                            fontWeight = FontWeight.ExtraBold,
                            color = Color.White,
                        )
                        Canvas(modifier = Modifier.size(18.dp)) {
                            val stroke = Stroke(width = 2.5.dp.toPx(), cap = StrokeCap.Round)
                            drawArc(
                                color = Color.White.copy(alpha = 0.28f),
                                startAngle = 0f,
                                sweepAngle = 360f,
                                useCenter = false,
                                style = stroke,
                            )
                            drawArc(
                                color = Color.White,
                                startAngle = -90f,
                                sweepAngle = 360f * fraction,
                                useCenter = false,
                                style = stroke,
                            )
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun QuizProgressStepper(
    currentIndex: Int,
    total: Int,
    statuses: List<QuizStepStatus>,
    bookmarkedIndices: Set<Int>,
    onSelectQuestion: (Int) -> Unit,
    modifier: Modifier = Modifier,
) {
    val safeTotal = total.coerceAtLeast(1)
    val pct = (((currentIndex + 1).toFloat() / safeTotal) * 100f).toInt().coerceIn(0, 100)
    val animProgress by animateFloatAsState(
        targetValue = ((currentIndex + 1).toFloat() / safeTotal).coerceIn(0f, 1f),
        animationSpec = tween(280, easing = FastOutSlowInEasing),
        label = "quizStepProgress",
    )
    val listState = rememberLazyListState()
    LaunchedEffect(currentIndex) {
        runCatching { listState.animateScrollToItem((currentIndex - 2).coerceAtLeast(0)) }
    }

    Column(
        modifier = modifier
            .fillMaxWidth()
            .background(MaterialTheme.colorScheme.surface)
            .padding(vertical = 10.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp),
    ) {
        Column(
            modifier = Modifier.padding(horizontal = 16.dp),
            verticalArrangement = Arrangement.spacedBy(6.dp),
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
            ) {
                Text(
                    text = "Question ${currentIndex + 1} of $safeTotal",
                    style = MaterialTheme.typography.labelLarge,
                    fontWeight = FontWeight.Bold,
                    color = MaterialTheme.colorScheme.onSurface,
                )
                Text(
                    text = "$pct%",
                    style = MaterialTheme.typography.labelLarge.tabular(),
                    fontWeight = FontWeight.Bold,
                    color = QuizThemeTokens.TealPrimary,
                )
            }
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(6.dp)
                    .clip(CircleShape)
                    .background(MaterialTheme.colorScheme.surfaceVariant),
            ) {
                Box(
                    modifier = Modifier
                        .fillMaxWidth(animProgress)
                        .height(6.dp)
                        .clip(CircleShape)
                        .background(
                            Brush.horizontalGradient(
                                listOf(QuizThemeTokens.TealPrimary, QuizThemeTokens.Emerald),
                            ),
                        ),
                )
            }
        }

        LazyRow(
            state = listState,
            contentPadding = PaddingValues(horizontal = 16.dp),
            horizontalArrangement = Arrangement.spacedBy(10.dp),
        ) {
            itemsIndexed(List(safeTotal) { it }) { idx, _ ->
                val status = statuses.getOrElse(idx) { QuizStepStatus.UNANSWERED }
                val active = idx == currentIndex
                val bookmarked = bookmarkedIndices.contains(idx)
                val bg = when {
                    active -> QuizThemeTokens.TealDeep
                    status == QuizStepStatus.CORRECT -> QuizThemeTokens.Emerald
                    status == QuizStepStatus.WRONG -> QuizThemeTokens.Coral
                    status == QuizStepStatus.ANSWERED_NEUTRAL -> QuizThemeTokens.TealPrimary.copy(alpha = 0.25f)
                    else -> MaterialTheme.colorScheme.surfaceVariant
                }
                val fg = when {
                    active || status == QuizStepStatus.CORRECT || status == QuizStepStatus.WRONG -> Color.White
                    else -> MaterialTheme.colorScheme.onSurfaceVariant
                }
                Box(
                    modifier = Modifier
                        .size(if (active) 36.dp else 32.dp)
                        .clip(CircleShape)
                        .background(bg)
                        .clickable { onSelectQuestion(idx) }
                        .semantics {
                            contentDescription = "Question ${idx + 1} of $safeTotal, ${
                                if (active) "current" else status.name.lowercase()
                            }"
                        },
                    contentAlignment = Alignment.Center,
                ) {
                    Text(
                        text = "${idx + 1}",
                        style = MaterialTheme.typography.labelMedium.tabular(),
                        fontWeight = FontWeight.Bold,
                        color = fg,
                    )
                    if (bookmarked) {
                        Box(
                            modifier = Modifier
                                .align(Alignment.TopEnd)
                                .size(8.dp)
                                .clip(CircleShape)
                                .background(QuizThemeTokens.Amber),
                        )
                    }
                }
            }
        }
    }
}

@Composable
fun QuizQuestionCard(
    position: Int,
    total: Int,
    difficulty: String,
    prompt: String,
    isBookmarked: Boolean,
    onToggleBookmark: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val isDark = LocalRnDarkTheme.current
    val (diffBg, diffFg, diffLabel) = when (difficulty.trim().lowercase()) {
        "easy" -> Triple(QuizThemeTokens.EmeraldSoft, QuizThemeTokens.Emerald, "Easy")
        "hard" -> Triple(QuizThemeTokens.CoralSoft, QuizThemeTokens.Coral, "Hard")
        else -> Triple(QuizThemeTokens.AmberSoft, QuizThemeTokens.AmberDark, "Intermediate")
    }

    Surface(
        modifier = modifier.fillMaxWidth(),
        shape = RoundedCornerShape(20.dp),
        color = MaterialTheme.colorScheme.surface,
        border = BorderStroke(
            1.dp,
            if (isDark) QuizThemeTokens.CardBorderDark else QuizThemeTokens.CardBorderLight,
        ),
        shadowElevation = 2.dp,
    ) {
        Column(
            modifier = Modifier.padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween,
            ) {
                Surface(
                    shape = CircleShape,
                    color = QuizThemeTokens.TealPrimary.copy(alpha = 0.12f),
                ) {
                    Text(
                        text = "Q$position of $total",
                        style = MaterialTheme.typography.labelSmall.tabular(),
                        fontWeight = FontWeight.Bold,
                        color = QuizThemeTokens.TealPrimary,
                        modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp),
                    )
                }
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                ) {
                    IconButton(
                        onClick = onToggleBookmark,
                        modifier = Modifier.size(32.dp),
                    ) {
                        Icon(
                            imageVector = if (isBookmarked) Icons.Filled.Bookmark else Icons.Filled.BookmarkBorder,
                            contentDescription = if (isBookmarked) "Remove bookmark" else "Bookmark question",
                            tint = if (isBookmarked) QuizThemeTokens.Amber else QuizThemeTokens.SlateMuted,
                            modifier = Modifier.size(18.dp),
                        )
                    }
                    Surface(
                        shape = CircleShape,
                        color = if (isDark) diffFg.copy(alpha = 0.18f) else diffBg,
                    ) {
                        Text(
                            text = diffLabel,
                            style = MaterialTheme.typography.labelSmall,
                            fontWeight = FontWeight.Bold,
                            color = diffFg,
                            maxLines = 1,
                            softWrap = false,
                            modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp),
                        )
                    }
                }
            }

            MathText(
                text = prompt,
                style = MaterialTheme.typography.titleMedium.copy(
                    fontSize = 15.5.sp,
                    lineHeight = 22.sp,
                    fontWeight = FontWeight.Bold,
                ),
                color = MaterialTheme.colorScheme.onSurface,
            )
        }
    }
}

@Composable
fun QuizOptionCard(
    text: String,
    state: QuizOptionState,
    enabled: Boolean,
    analysis: String? = null,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val isDark = LocalRnDarkTheme.current
    val haptic = LocalHapticFeedback.current
    val (bg, border, fg) = when (state) {
        QuizOptionState.CORRECT -> Triple(
            if (isDark) QuizThemeTokens.Emerald.copy(alpha = 0.18f) else QuizThemeTokens.EmeraldSoft,
            QuizThemeTokens.Emerald,
            if (isDark) Color(0xFF86EFAC) else Color(0xFF14532D),
        )
        QuizOptionState.WRONG -> Triple(
            if (isDark) QuizThemeTokens.Coral.copy(alpha = 0.18f) else QuizThemeTokens.CoralSoft,
            QuizThemeTokens.Coral,
            if (isDark) Color(0xFFFCA5A5) else Color(0xFF7F1D1D),
        )
        QuizOptionState.SELECTED -> Triple(
            QuizThemeTokens.TealPrimary.copy(alpha = 0.1f),
            QuizThemeTokens.TealPrimary,
            MaterialTheme.colorScheme.onSurface,
        )
        QuizOptionState.NEUTRAL -> Triple(
            MaterialTheme.colorScheme.surface,
            if (isDark) QuizThemeTokens.CardBorderDark else QuizThemeTokens.CardBorderLight,
            MaterialTheme.colorScheme.onSurface,
        )
    }

    Surface(
        onClick = {
            if (enabled) {
                haptic.performHapticFeedback(HapticFeedbackType.TextHandleMove)
                onClick()
            }
        },
        enabled = enabled,
        shape = RoundedCornerShape(16.dp),
        color = bg,
        border = BorderStroke(
            width = if (state == QuizOptionState.NEUTRAL) 1.dp else 1.8.dp,
            color = border,
        ),
        modifier = modifier.fillMaxWidth(),
    ) {
        Column(
            modifier = Modifier.padding(horizontal = 14.dp, vertical = 12.dp),
            verticalArrangement = Arrangement.spacedBy(6.dp),
        ) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                MathText(
                    text = text,
                    style = MaterialTheme.typography.bodyMedium.copy(
                        fontSize = 13.5.sp,
                        lineHeight = 19.sp,
                        fontWeight = if (state == QuizOptionState.NEUTRAL) FontWeight.Medium else FontWeight.SemiBold,
                    ),
                    color = fg,
                    modifier = Modifier.weight(1f),
                )
                when (state) {
                    QuizOptionState.CORRECT -> Icon(
                        Icons.Filled.CheckCircle,
                        contentDescription = "Correct option",
                        tint = QuizThemeTokens.Emerald,
                        modifier = Modifier.size(22.dp),
                    )
                    QuizOptionState.WRONG -> Icon(
                        Icons.Filled.Cancel,
                        contentDescription = "Wrong option",
                        tint = QuizThemeTokens.Coral,
                        modifier = Modifier.size(22.dp),
                    )
                    else -> Unit
                }
            }
            AnimatedVisibility(visible = !analysis.isNullOrBlank()) {
                MathText(
                    text = analysis.orEmpty(),
                    style = MaterialTheme.typography.labelSmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
        }
    }
}

@Composable
fun QuizExplanationCard(
    title: String,
    explanation: String,
    onChangeAnswer: (() -> Unit)? = null,
    modifier: Modifier = Modifier,
) {
    val isDark = LocalRnDarkTheme.current
    Surface(
        modifier = modifier.fillMaxWidth(),
        shape = RoundedCornerShape(16.dp),
        color = if (isDark) QuizThemeTokens.Amber.copy(alpha = 0.14f) else QuizThemeTokens.AmberSoft,
        border = BorderStroke(1.dp, QuizThemeTokens.AmberBorder.copy(alpha = 0.7f)),
    ) {
        Column(
            modifier = Modifier.padding(14.dp),
            verticalArrangement = Arrangement.spacedBy(6.dp),
        ) {
            Row(
                horizontalArrangement = Arrangement.spacedBy(10.dp),
                verticalAlignment = Alignment.Top,
            ) {
                Icon(
                    Icons.Filled.Lightbulb,
                    contentDescription = null,
                    tint = QuizThemeTokens.AmberDark,
                    modifier = Modifier.size(18.dp),
                )
                Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    Text(
                        text = title,
                        style = MaterialTheme.typography.labelLarge,
                        fontWeight = FontWeight.Bold,
                        color = if (isDark) Color(0xFFFDE68A) else Color(0xFF92400E),
                    )
                    MathText(
                        text = explanation,
                        style = MaterialTheme.typography.bodySmall.copy(fontSize = 12.5.sp, lineHeight = 18.sp),
                        color = MaterialTheme.colorScheme.onSurface,
                    )
                }
            }
            if (onChangeAnswer != null) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.End,
                ) {
                    Row(
                        modifier = Modifier
                            .clip(RoundedCornerShape(8.dp))
                            .clickable(onClick = onChangeAnswer)
                            .padding(horizontal = 6.dp, vertical = 4.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(5.dp),
                    ) {
                        Icon(
                            imageVector = Icons.AutoMirrored.Filled.Undo,
                            contentDescription = null,
                            tint = QuizThemeTokens.AmberDark,
                            modifier = Modifier.size(15.dp),
                        )
                        Text(
                            text = "Change answer",
                            style = MaterialTheme.typography.labelMedium,
                            fontWeight = FontWeight.SemiBold,
                            color = QuizThemeTokens.AmberDark,
                        )
                    }
                }
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun QuizExitConfirmSheet(
    onContinue: () -> Unit,
    onSaveAndExit: () -> Unit,
) {
    val sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)
    ModalBottomSheet(
        onDismissRequest = onContinue,
        sheetState = sheetState,
        containerColor = MaterialTheme.colorScheme.surface,
        shape = RoundedCornerShape(topStart = 24.dp, topEnd = 24.dp),
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .navigationBarsPadding()
                .padding(horizontal = 20.dp)
                .padding(bottom = 24.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp),
        ) {
            Row(
                verticalAlignment = Alignment.Top,
                horizontalArrangement = Arrangement.spacedBy(14.dp),
            ) {
                Box(
                    modifier = Modifier
                        .size(44.dp)
                        .clip(CircleShape)
                        .background(QuizThemeTokens.CoralSoft),
                    contentAlignment = Alignment.Center,
                ) {
                    Icon(
                        imageVector = Icons.AutoMirrored.Filled.ExitToApp,
                        contentDescription = null,
                        tint = QuizThemeTokens.Coral,
                        modifier = Modifier.size(22.dp),
                    )
                }
                Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    Text(
                        text = "Exit Quiz?",
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.Bold,
                        color = MaterialTheme.colorScheme.onSurface,
                    )
                    Text(
                        text = "Your progress has been saved. You can resume from where you left off next time.",
                        style = MaterialTheme.typography.bodySmall.copy(lineHeight = 18.sp),
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                }
            }

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                OutlinedButton(
                    onClick = onContinue,
                    shape = RoundedCornerShape(14.dp),
                    border = BorderStroke(1.dp, QuizThemeTokens.CardBorderLight),
                    modifier = Modifier
                        .weight(1f)
                        .height(48.dp),
                ) {
                    Text(
                        "Continue Quiz",
                        fontWeight = FontWeight.SemiBold,
                        color = MaterialTheme.colorScheme.onSurface,
                    )
                }
                Button(
                    onClick = onSaveAndExit,
                    shape = RoundedCornerShape(14.dp),
                    colors = ButtonDefaults.buttonColors(
                        containerColor = QuizThemeTokens.Coral,
                        contentColor = Color.White,
                    ),
                    modifier = Modifier
                        .weight(1f)
                        .height(48.dp),
                ) {
                    Text("Save & Exit", fontWeight = FontWeight.Bold)
                }
            }
        }
    }
}

@Composable
fun QuizBottomNavBar(
    answered: Int,
    total: Int,
    canGoBack: Boolean,
    primaryLabel: String,
    primaryEnabled: Boolean,
    onBack: () -> Unit,
    onPrimary: () -> Unit,
    modifier: Modifier = Modifier,
) {
    Surface(
        modifier = modifier.fillMaxWidth(),
        color = MaterialTheme.colorScheme.surface,
        shadowElevation = 6.dp,
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 16.dp, vertical = 10.dp),
            verticalArrangement = Arrangement.spacedBy(8.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
        ) {
            Text(
                text = "$answered / $total answered",
                style = MaterialTheme.typography.labelMedium.tabular(),
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                OutlinedButton(
                    onClick = onBack,
                    enabled = canGoBack,
                    shape = RoundedCornerShape(14.dp),
                    border = BorderStroke(1.dp, QuizThemeTokens.TealPrimary.copy(alpha = if (canGoBack) 0.6f else 0.25f)),
                    modifier = Modifier
                        .weight(0.38f)
                        .height(48.dp),
                ) {
                    Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = null, modifier = Modifier.size(16.dp))
                    Spacer(Modifier.width(4.dp))
                    Text("Back", fontWeight = FontWeight.SemiBold)
                }
                Button(
                    onClick = onPrimary,
                    enabled = primaryEnabled,
                    shape = RoundedCornerShape(14.dp),
                    colors = ButtonDefaults.buttonColors(
                        containerColor = QuizThemeTokens.TealPrimary,
                        contentColor = Color.White,
                    ),
                    modifier = Modifier
                        .weight(0.62f)
                        .height(48.dp),
                ) {
                    Text(primaryLabel, fontWeight = FontWeight.Bold)
                    Spacer(Modifier.width(6.dp))
                    Icon(Icons.AutoMirrored.Filled.ArrowForward, contentDescription = null, modifier = Modifier.size(16.dp))
                }
            }
        }
    }
}

@Composable
fun QuizPauseOverlay(
    onResume: () -> Unit,
    onExit: () -> Unit,
    modifier: Modifier = Modifier,
) {
    Box(
        modifier = modifier
            .fillMaxSize()
            .background(Color(0xFF0F172A).copy(alpha = 0.72f))
            .clickable(onClick = onResume),
        contentAlignment = Alignment.Center,
    ) {
        Surface(
            shape = RoundedCornerShape(24.dp),
            color = MaterialTheme.colorScheme.surface,
            shadowElevation = 12.dp,
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 32.dp),
        ) {
            Column(
                modifier = Modifier.padding(24.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                Box(
                    modifier = Modifier
                        .size(56.dp)
                        .clip(CircleShape)
                        .background(QuizThemeTokens.TealPrimary.copy(alpha = 0.14f)),
                    contentAlignment = Alignment.Center,
                ) {
                    Icon(Icons.Filled.Pause, contentDescription = null, tint = QuizThemeTokens.TealPrimary, modifier = Modifier.size(28.dp))
                }
                Text("Quiz Paused", style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
                Text(
                    "Tap anywhere to resume",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    textAlign = TextAlign.Center,
                )
                Button(
                    onClick = onResume,
                    shape = RoundedCornerShape(14.dp),
                    colors = ButtonDefaults.buttonColors(containerColor = QuizThemeTokens.TealPrimary),
                    modifier = Modifier.fillMaxWidth().height(48.dp),
                ) {
                    Icon(Icons.Filled.PlayArrow, contentDescription = null)
                    Spacer(Modifier.width(6.dp))
                    Text("Resume Quiz", fontWeight = FontWeight.Bold)
                }
                TextButton(onClick = onExit) {
                    Text("Exit Quiz", color = QuizThemeTokens.Coral, fontWeight = FontWeight.SemiBold)
                }
            }
        }
    }
}

/**
 * Frosted-glass Score & Analytics Modal matching the reference results screen.
 */
@Composable
fun QuizResultsModal(
    quizTitle: String,
    summary: QuizAnalyticsSummary,
    onFixMistakes: (() -> Unit)?,
    onReviewAnswers: () -> Unit,
    onNewQuiz: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val isDark = LocalRnDarkTheme.current
    val heroAccent = when (summary.tier) {
        QuizScoreTier.KEEP_LEARNING -> Color(0xFFEF4444)
        QuizScoreTier.GOOD_PROGRESS -> QuizThemeTokens.Amber
        QuizScoreTier.MASTERED -> QuizThemeTokens.Emerald
    }
    val animSweep by animateFloatAsState(
        targetValue = (summary.accuracyPct.coerceIn(0, 100) / 100f) * 360f,
        animationSpec = tween(700, easing = FastOutSlowInEasing),
        label = "quizScoreSweep",
    )

    Box(
        modifier = modifier
            .fillMaxSize()
            .background(Color(0xFF0F172A).copy(alpha = 0.56f))
            .clickable(enabled = true) {},
        contentAlignment = Alignment.Center,
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 24.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            Surface(
                shape = RoundedCornerShape(26.dp),
                color = if (isDark) Color(0xFF0F172A).copy(alpha = 0.90f) else Color.White.copy(alpha = 0.88f),
                border = BorderStroke(1.dp, Color.White.copy(alpha = if (isDark) 0.16f else 0.72f)),
                shadowElevation = 18.dp,
                modifier = Modifier.fillMaxWidth(),
            ) {
                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    // Dynamic colored hero banner
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .background(heroAccent)
                            .padding(vertical = 22.dp, horizontal = 16.dp),
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.spacedBy(8.dp),
                    ) {
                        Box(
                            modifier = Modifier
                                .size(68.dp)
                                .clip(CircleShape)
                                .background(Color.White.copy(alpha = 0.18f)),
                            contentAlignment = Alignment.Center,
                        ) {
                            Surface(
                                shape = CircleShape,
                                color = Color.Transparent,
                                border = BorderStroke(2.dp, Color.White),
                                modifier = Modifier.size(64.dp),
                            ) {
                                Box(contentAlignment = Alignment.Center) {
                                    Icon(
                                        Icons.Filled.School,
                                        contentDescription = null,
                                        tint = Color.White,
                                        modifier = Modifier.size(30.dp),
                                    )
                                }
                            }
                        }
                        Text(
                            text = summary.headline,
                            style = MaterialTheme.typography.headlineSmall,
                            fontWeight = FontWeight.ExtraBold,
                            color = Color.White,
                        )
                        Text(
                            text = quizTitle,
                            style = MaterialTheme.typography.bodyMedium,
                            color = Color.White.copy(alpha = 0.92f),
                        )
                    }

                    // Donut gauge
                    Box(
                        modifier = Modifier
                            .padding(top = 18.dp)
                            .size(134.dp),
                        contentAlignment = Alignment.Center,
                    ) {
                        Canvas(modifier = Modifier.fillMaxSize()) {
                            val strokeW = 11.dp.toPx()
                            val inset = strokeW / 2f
                            val arcSize = Size(size.width - strokeW, size.height - strokeW)
                            drawArc(
                                color = if (isDark) Color(0xFF334155) else Color(0xFFE5E7EB),
                                startAngle = 0f,
                                sweepAngle = 360f,
                                useCenter = false,
                                topLeft = Offset(inset, inset),
                                size = arcSize,
                                style = Stroke(strokeW, cap = StrokeCap.Round),
                            )
                            drawArc(
                                color = heroAccent,
                                startAngle = -90f,
                                sweepAngle = animSweep,
                                useCenter = false,
                                topLeft = Offset(inset, inset),
                                size = arcSize,
                                style = Stroke(strokeW, cap = StrokeCap.Round),
                            )
                        }
                        Column(horizontalAlignment = Alignment.CenterHorizontally) {
                            Text(
                                text = "${summary.accuracyPct}%",
                                style = MaterialTheme.typography.headlineMedium.tabular(),
                                fontWeight = FontWeight.ExtraBold,
                                color = heroAccent,
                            )
                            Text(
                                text = "${summary.correct}/${summary.total}",
                                style = MaterialTheme.typography.labelLarge.tabular(),
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                            )
                        }
                    }

                    // 3-stat row
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(horizontal = 20.dp, vertical = 14.dp),
                        horizontalArrangement = Arrangement.SpaceEvenly,
                    ) {
                        QuizMiniStat(Icons.Filled.CheckCircle, QuizThemeTokens.Emerald, "${summary.correct}", "Correct")
                        QuizMiniStat(Icons.Filled.Cancel, QuizThemeTokens.Coral, "${summary.wrong}", "Wrong")
                        QuizMiniStat(Icons.Filled.Schedule, QuizThemeTokens.Amber, formatClock(summary.elapsedSec), "Time")
                    }

                    // Nested Detailed Analytics 2x2 card
                    Surface(
                        shape = RoundedCornerShape(18.dp),
                        color = MaterialTheme.colorScheme.surface,
                        border = BorderStroke(
                            1.dp,
                            if (isDark) QuizThemeTokens.CardBorderDark else QuizThemeTokens.CardBorderLight,
                        ),
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(start = 16.dp, end = 16.dp, bottom = 14.dp),
                    ) {
                        Column(
                            modifier = Modifier.padding(14.dp),
                            verticalArrangement = Arrangement.spacedBy(12.dp),
                        ) {
                            Text(
                                text = "Detailed Analytics",
                                style = MaterialTheme.typography.titleSmall,
                                fontWeight = FontWeight.ExtraBold,
                                color = MaterialTheme.colorScheme.onSurface,
                            )
                            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                                QuizAnalyticsCell(
                                    icon = Icons.Filled.Schedule,
                                    bg = QuizThemeTokens.AmberSoft,
                                    fg = QuizThemeTokens.AmberDark,
                                    value = formatClock(summary.elapsedSec),
                                    label = "Time Taken",
                                    modifier = Modifier.weight(1f),
                                )
                                QuizAnalyticsCell(
                                    icon = Icons.Filled.MonetizationOn,
                                    bg = QuizThemeTokens.AmberSoft,
                                    fg = QuizThemeTokens.AmberDark,
                                    value = "${summary.pointsEarned}/${summary.maxPoints}",
                                    label = "Points Earned",
                                    modifier = Modifier.weight(1f),
                                )
                            }
                            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                                QuizAnalyticsCell(
                                    icon = Icons.Filled.TrendingUp,
                                    bg = QuizThemeTokens.AmberSoft,
                                    fg = QuizThemeTokens.AmberDark,
                                    value = summary.difficultyLabel,
                                    label = "Difficulty",
                                    modifier = Modifier.weight(1f),
                                )
                                QuizAnalyticsCell(
                                    icon = Icons.Filled.Speed,
                                    bg = QuizThemeTokens.MintSoft,
                                    fg = QuizThemeTokens.MintFg,
                                    value = formatAvgSeconds(summary.avgSecPerQuestion),
                                    label = "Avg. Time/Q",
                                    modifier = Modifier.weight(1f),
                                )
                            }
                        }
                    }

                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(start = 16.dp, end = 16.dp, bottom = 14.dp),
                        horizontalArrangement = Arrangement.SpaceBetween,
                    ) {
                        TextButton(onClick = onReviewAnswers) {
                            Text("Review Answers", color = QuizThemeTokens.TealPrimary, fontWeight = FontWeight.SemiBold)
                        }
                        TextButton(onClick = onNewQuiz) {
                            Text("New Quiz", color = MaterialTheme.colorScheme.onSurfaceVariant, fontWeight = FontWeight.SemiBold)
                        }
                    }
                }
            }

            // Bottom floating CTA pill ("Fix N mistakes" when wrong > 0)
            Button(
                onClick = { if (summary.wrong > 0 && onFixMistakes != null) onFixMistakes() else onReviewAnswers() },
                shape = RoundedCornerShape(16.dp),
                colors = ButtonDefaults.buttonColors(
                    containerColor = QuizThemeTokens.TealPrimary,
                    contentColor = Color.White,
                ),
                modifier = Modifier
                    .fillMaxWidth()
                    .height(52.dp),
            ) {
                Icon(
                    if (summary.wrong > 0 && onFixMistakes != null) Icons.Filled.Build else Icons.Filled.CheckCircle,
                    contentDescription = null,
                    modifier = Modifier.size(18.dp),
                )
                Spacer(Modifier.width(8.dp))
                Text(
                    text = if (summary.wrong > 0 && onFixMistakes != null) "Fix ${summary.wrong} mistakes" else "Review All Answers",
                    fontSize = 15.sp,
                    fontWeight = FontWeight.Bold,
                )
            }
        }
    }
}

@Composable
private fun QuizMiniStat(icon: ImageVector, color: Color, value: String, label: String) {
    Column(horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(2.dp)) {
        Icon(icon, contentDescription = null, tint = color, modifier = Modifier.size(20.dp))
        Text(value, style = MaterialTheme.typography.titleMedium.tabular(), fontWeight = FontWeight.ExtraBold, color = color)
        Text(label, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
    }
}

@Composable
private fun QuizAnalyticsCell(
    icon: ImageVector,
    bg: Color,
    fg: Color,
    value: String,
    label: String,
    modifier: Modifier = Modifier,
) {
    val isDark = LocalRnDarkTheme.current
    Row(
        modifier = modifier,
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(8.dp),
    ) {
        Box(
            modifier = Modifier
                .size(34.dp)
                .clip(RoundedCornerShape(10.dp))
                .background(if (isDark) fg.copy(alpha = 0.2f) else bg),
            contentAlignment = Alignment.Center,
        ) {
            Icon(icon, contentDescription = null, tint = fg, modifier = Modifier.size(17.dp))
        }
        Column(modifier = Modifier.weight(1f)) {
            Text(
                text = value,
                fontSize = 13.sp,
                fontWeight = FontWeight.ExtraBold,
                color = fg,
                maxLines = 1,
                softWrap = false,
                overflow = TextOverflow.Ellipsis,
                style = MaterialTheme.typography.labelLarge.tabular(),
            )
            Text(
                text = label,
                style = MaterialTheme.typography.labelSmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
                maxLines = 1,
                softWrap = false,
                overflow = TextOverflow.Ellipsis,
            )
        }
    }
}
