package com.ravikisan.platform.compose.ui.screens.leaderboard

import com.ravikisan.platform.compose.ui.components.common.RnLeaderboardSkeleton
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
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
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.rememberTextMeasurer
import androidx.compose.ui.text.drawText
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.ravikisan.platform.compose.core.contract.MobileLeaderboardData
import com.ravikisan.platform.compose.core.contract.MobileLeaderboardEntry
import com.ravikisan.platform.compose.core.contract.MobileXpPoint
import com.ravikisan.platform.compose.data.repository.ProgressRepository
import com.ravikisan.platform.compose.data.session.SessionStore
import com.ravikisan.platform.compose.ui.screens.leaderboard.local.xpLevel
import com.ravikisan.platform.compose.ui.screens.leaderboard.local.xpProgressToNext
import com.ravikisan.platform.compose.ui.screens.progress.ProgressChip
import com.ravikisan.platform.compose.ui.screens.progress.ProgressErrorCard
import com.ravikisan.platform.compose.ui.screens.progress.ProgressHeader
import com.ravikisan.platform.compose.ui.screens.progress.ProgressLockedCard
import com.ravikisan.platform.compose.ui.screens.progress.ProgressOfflineBanner
import com.ravikisan.platform.compose.ui.screens.progress.accuracyToneColor
import com.ravikisan.platform.compose.ui.screens.study.StudyAccessLevel
import com.ravikisan.platform.compose.ui.screens.study.hasStudyLevel
import com.ravikisan.platform.compose.ui.screens.study.studyAccessLevelFor
import com.ravikisan.platform.compose.ui.theme.RnAccent
import com.ravikisan.platform.compose.ui.theme.RnShapes
import com.ravikisan.platform.compose.ui.theme.tabular
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

enum class XpTrendDirection { NEUTRAL, ACCELERATED, CONSTANT, DECELERATED }

fun classifyXpTrend(previousXp: Int, xp: Int): XpTrendDirection {
    if (previousXp < 0) return XpTrendDirection.NEUTRAL
    val change = xp - previousXp
    val band = Math.max(1, Math.round(previousXp * 0.1).toInt())
    return when {
        change > band -> XpTrendDirection.ACCELERATED
        change < -band -> XpTrendDirection.DECELERATED
        else -> XpTrendDirection.CONSTANT
    }
}

data class LeaderboardUiState(
    val access: StudyAccessLevel = StudyAccessLevel.GUEST,
    val loading: Boolean = true,
    val fromCache: Boolean = false,
    val error: String? = null,
    val range: String = "all",
    val data: MobileLeaderboardData? = null,
    val trend: List<MobileXpPoint> = emptyList(),
)

@HiltViewModel
class LeaderboardViewModel @Inject constructor(
    private val repository: ProgressRepository,
    private val session: SessionStore,
) : ViewModel() {
    private val _state = MutableStateFlow(LeaderboardUiState())
    val state: StateFlow<LeaderboardUiState> = _state.asStateFlow()

    init {
        val access = studyAccessLevelFor(session.getUser())
        _state.value = _state.value.copy(access = access, loading = hasStudyLevel(access, StudyAccessLevel.PLUS))
        if (hasStudyLevel(access, StudyAccessLevel.PLUS)) refresh()
    }

    fun setRange(range: String) {
        if (range == _state.value.range) return
        _state.value = _state.value.copy(range = range, loading = true, data = null, error = null)
        refresh()
    }

    fun refresh() {
        viewModelScope.launch {
            _state.value = _state.value.copy(loading = true, error = null)
            val board = repository.loadLeaderboard(_state.value.range)
            val trend = repository.loadXpTrend()
            val data = when (board) {
                is ProgressRepository.Result.Fresh ->
                    (board.payload as ProgressRepository.Payload.Leaderboard).data
                is ProgressRepository.Result.Cached ->
                    (board.payload as ProgressRepository.Payload.Leaderboard).data
                is ProgressRepository.Result.Unavailable -> null
            }
            val points = when (trend) {
                is ProgressRepository.Result.Fresh ->
                    (trend.payload as ProgressRepository.Payload.XpTrend).data.points
                is ProgressRepository.Result.Cached ->
                    (trend.payload as ProgressRepository.Payload.XpTrend).data.points
                is ProgressRepository.Result.Unavailable -> emptyList()
            }
            _state.value = _state.value.copy(
                loading = false,
                fromCache = board is ProgressRepository.Result.Cached,
                data = data,
                trend = points,
                error = if (board is ProgressRepository.Result.Unavailable) board.message else null,
            )
        }
    }
}

// ── Web tokens (leaderboard page.tsx) ────────────────────────────────────────

private data class PodiumStyle(val badge: androidx.compose.ui.graphics.Color, val onBadge: androidx.compose.ui.graphics.Color, val label: String)

private val podiumStyles = listOf(
    PodiumStyle(RnAccent.amberDark, androidx.compose.ui.graphics.Color(0xFF422006), "1st"),
    PodiumStyle(
        androidx.compose.ui.graphics.Color(0xFFCBD5E1),
        androidx.compose.ui.graphics.Color(0xFF0F172A),
        "2nd",
    ),
    PodiumStyle(RnAccent.orangeDark, androidx.compose.ui.graphics.Color(0xFF431407), "3rd"),
)

/** Web `shortDate`: "28/11" from "2026-11-28". */
private fun shortDate(iso: String): String {
    val parts = iso.split("-")
    return if (parts.size == 3) "${parts[2]}/${parts[1]}" else iso
}

// ── Your position panel ──────────────────────────────────────────────────────

@Composable
private fun YourPositionCard(data: MobileLeaderboardData, onRefresh: () -> Unit) {
    val you = data.you ?: return
    Card(
        modifier = Modifier.fillMaxWidth(),
        shape = RnShapes.xl,
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.primary.copy(alpha = 0.05f)),
        border = BorderStroke(1.dp, MaterialTheme.colorScheme.primary.copy(alpha = 0.25f)),
    ) {
        Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                Row(horizontalArrangement = Arrangement.spacedBy(12.dp), verticalAlignment = Alignment.CenterVertically) {
                    Box(
                        Modifier
                            .size(44.dp)
                            .clip(RnShapes.lg)
                            .background(MaterialTheme.colorScheme.primary),
                        contentAlignment = Alignment.Center,
                    ) {
                        Text(
                            "#${you.rank}",
                            style = MaterialTheme.typography.titleMedium.tabular(),
                            color = MaterialTheme.colorScheme.onPrimary,
                        )
                    }
                    Column {
                        Text("Your position", style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold)
                        val level = xpLevel(you.xp)
                        Text(
                            "${level.title} · ${you.sets} scored ${if (you.sets == 1) "set" else "sets"} · ${you.answered} answered",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                    }
                }
                Column(horizontalAlignment = Alignment.End) {
                    Text(
                        "${you.xp} XP",
                        style = MaterialTheme.typography.headlineSmall.tabular(),
                        fontWeight = FontWeight.Black,
                    )
                    Text(
                        "${you.accuracy}% accuracy",
                        style = MaterialTheme.typography.labelSmall,
                        fontWeight = FontWeight.SemiBold,
                        color = accuracyToneColor(you.accuracy),
                    )
                }
            }

            // Progress to the next level (web: bg-primary/15 fill bg-primary).
            val level = xpLevel(you.xp)
            val progressToNext = xpProgressToNext(you.xp)
            Box(
                Modifier
                    .fillMaxWidth()
                    .height(6.dp)
                    .clip(RoundedCornerShape(percent = 50))
                    .background(MaterialTheme.colorScheme.primary.copy(alpha = 0.15f)),
            ) {
                Box(
                    Modifier
                        .fillMaxWidth(progressToNext / 100f)
                        .height(6.dp)
                        .clip(RoundedCornerShape(percent = 50))
                        .background(MaterialTheme.colorScheme.primary),
                )
            }
            Text(
                if (level.nextAt > 0) "${(level.nextAt - you.xp).coerceAtLeast(0)} XP to level ${level.level + 1}" else "Top level reached",
                style = MaterialTheme.typography.labelSmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )

            HorizontalDivider(color = MaterialTheme.colorScheme.primary.copy(alpha = 0.15f))
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                Text(
                    when {
                        you.rank == 1 -> "You lead the board. Keep your accuracy above 80% to hold the 25 XP set bonus."
                        you.nextName != null -> "${you.gapToNext} XP behind ${you.nextName}"
                        else -> "Keep practising to climb."
                    },
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    modifier = Modifier.weight(1f),
                )
                TextButton(onClick = onRefresh) { Text("Refresh") }
            }
        }
    }
}

/** "Not on the board yet" — the web's primary CTA panel. */
@Composable
private fun NotOnBoardCard(onPractice: () -> Unit) {
    Card(
        modifier = Modifier.fillMaxWidth(),
        shape = RnShapes.xl,
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.primary.copy(alpha = 0.05f)),
        border = BorderStroke(1.dp, MaterialTheme.colorScheme.primary.copy(alpha = 0.25f)),
    ) {
        Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Text("You are not on the board yet", style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold)
            Text(
                "Complete one practice set — an MCQ run or a writing run — and your XP appears here straight away.",
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
            OutlinedButton(onClick = onPractice) { Text("Start practising") }
        }
    }
}

// ── Podium ───────────────────────────────────────────────────────────────────

@Composable
private fun Podium(entries: List<MobileLeaderboardEntry>) {
    if (entries.isEmpty()) return
    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
        entries.take(3).forEachIndexed { index, entry ->
            val style = podiumStyles[index]
            Card(
                Modifier.fillMaxWidth(),
                shape = RnShapes.xl,
                border = BorderStroke(1.dp, style.badge.copy(alpha = 0.5f)),
            ) {
                Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                        Box(
                            Modifier
                                .clip(RnShapes.sm)
                                .background(style.badge)
                                .padding(horizontal = 8.dp, vertical = 3.dp),
                        ) {
                            Text(
                                style.label,
                                style = MaterialTheme.typography.labelSmall,
                                fontWeight = FontWeight.Black,
                                color = style.onBadge,
                            )
                        }
                        Text(
                            xpLevel(entry.xp).title,
                            style = MaterialTheme.typography.labelSmall,
                            fontWeight = FontWeight.SemiBold,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                    }
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        Text(
                            entry.name.ifBlank { "Student" },
                            style = MaterialTheme.typography.bodyMedium,
                            fontWeight = FontWeight.Bold,
                            maxLines = 1,
                        )
                        if (entry.isYou) YouChip()
                    }
                    Text(
                        "${entry.xp} XP",
                        style = MaterialTheme.typography.headlineSmall.tabular(),
                        fontWeight = FontWeight.Black,
                    )
                    Text(
                        "${entry.accuracy}% accuracy · ${entry.answered} answered",
                        style = MaterialTheme.typography.labelSmall,
                        fontWeight = FontWeight.Medium,
                        color = accuracyToneColor(entry.accuracy),
                    )
                }
            }
        }
    }
}

@Composable
private fun YouChip() {
    Box(
        Modifier
            .clip(RnShapes.xs)
            .background(MaterialTheme.colorScheme.primary.copy(alpha = 0.15f))
            .padding(horizontal = 6.dp, vertical = 2.dp),
    ) {
        Text("You", style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.Bold, color = MaterialTheme.colorScheme.primary)
    }
}

// ── Full ranking table ───────────────────────────────────────────────────────

@Composable
private fun RankingTable(data: MobileLeaderboardData) {
    Card(modifier = Modifier.fillMaxWidth()) {
        Column {
            Row(
                Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 12.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    Text("Full ranking", style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold)
                    Box(
                        Modifier
                            .clip(RoundedCornerShape(percent = 50))
                            .background(MaterialTheme.colorScheme.primary.copy(alpha = 0.1f))
                            .padding(horizontal = 6.dp, vertical = 2.dp),
                    ) {
                        Text("LIVE", style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.Bold, color = MaterialTheme.colorScheme.primary)
                    }
                }
                Text(
                    "Top ${data.entries.size} · ties share a rank",
                    style = MaterialTheme.typography.labelSmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
            HorizontalDivider()
            // Header row (web thead)
            Row(Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 8.dp)) {
                Text("Rank", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant, modifier = Modifier.width(52.dp))
                Text("Student", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant, modifier = Modifier.weight(2f))
                Text("XP", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant, modifier = Modifier.weight(2f))
                Text("Accuracy", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant, modifier = Modifier.width(64.dp), textAlign = androidx.compose.ui.text.style.TextAlign.End)
                Text("Sets", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant, modifier = Modifier.width(40.dp), textAlign = androidx.compose.ui.text.style.TextAlign.End)
            }
            val maxXp = data.entries.firstOrNull()?.xp?.coerceAtLeast(1) ?: 1
            data.entries.forEachIndexed { index, entry ->
                if (index > 0) HorizontalDivider(color = MaterialTheme.colorScheme.outlineVariant.copy(alpha = 0.4f))
                val podium = podiumStyles.getOrNull((entry.rank - 1).coerceIn(0, 2)).takeIf { entry.rank <= 3 }
                Row(
                    Modifier.fillMaxWidth()
                        .background(if (entry.isYou) MaterialTheme.colorScheme.primary.copy(alpha = 0.05f) else MaterialTheme.colorScheme.surface)
                        .padding(horizontal = 16.dp, vertical = 10.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    // Rank pill
                    Box(
                        Modifier
                            .size(24.dp)
                            .clip(RoundedCornerShape(percent = 50))
                            .background(
                                if (podium != null) podium.badge
                                else MaterialTheme.colorScheme.surfaceVariant,
                            ),
                        contentAlignment = Alignment.Center,
                    ) {
                        Text(
                            "${entry.rank}",
                            style = MaterialTheme.typography.labelSmall,
                            fontWeight = FontWeight.Bold,
                            color = if (podium != null) podium.onBadge else MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                    }
                    Spacer(Modifier.width(16.dp))
                    Column(Modifier.weight(2f)) {
                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            Text(entry.name.ifBlank { "Student" }, style = MaterialTheme.typography.bodySmall, fontWeight = FontWeight.SemiBold, maxLines = 1)
                            if (entry.isYou) YouChip()
                        }
                        Text(
                            xpLevel(entry.xp).title,
                            style = MaterialTheme.typography.labelSmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                    }
                    Row(Modifier.weight(2f), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        val width = Math.max(2, Math.round((entry.xp.toDouble() / maxXp) * 100)).toInt()
                        Box(
                            Modifier
                                .weight(1f, fill = false)
                                .width(96.dp)
                                .height(6.dp)
                                .clip(RoundedCornerShape(percent = 50))
                                .background(MaterialTheme.colorScheme.surfaceVariant),
                        ) {
                            Box(
                                Modifier
                                    .fillMaxWidth(width / 100f)
                                    .height(6.dp)
                                    .clip(RoundedCornerShape(percent = 50))
                                    .background(MaterialTheme.colorScheme.primary.copy(alpha = if (entry.isYou) 1f else 0.5f)),
                            )
                        }
                        Text(
                            "${entry.xp}",
                            style = MaterialTheme.typography.labelSmall.tabular(),
                            fontWeight = FontWeight.Bold,
                        )
                    }
                    Text(
                        "${entry.accuracy}%",
                        style = MaterialTheme.typography.labelSmall,
                        fontWeight = FontWeight.SemiBold,
                        color = accuracyToneColor(entry.accuracy),
                        modifier = Modifier.width(64.dp),
                        textAlign = androidx.compose.ui.text.style.TextAlign.End,
                    )
                    Text(
                        "${entry.sets}",
                        style = MaterialTheme.typography.labelSmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                        modifier = Modifier.width(40.dp),
                        textAlign = androidx.compose.ui.text.style.TextAlign.End,
                    )
                }
            }
        }
    }
}

// ── XP rule card ─────────────────────────────────────────────────────────────

@Composable
private fun RuleCard(data: MobileLeaderboardData) {
    Card(modifier = Modifier.fillMaxWidth()) {
        Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            Text("How XP is earned", style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold)
            Text(
                "XP comes from quiz accuracy only (each set scored 0–100%). Student badges unlock from XP and accuracy; teacher & special badges are assigned by the owner. Flash tiers rise every 1,000 XP.",
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
            listOf(
                "Correct MCQ" to "${data.rule.correctChoice} XP",
                "Wrong MCQ (answered)" to "${data.rule.wrongChoice} XP — effort, not accuracy",
                "Writing set" to "up to ${data.rule.writingPerQuestion} XP per question × your score %, halved below ${data.rule.writingWeakBelowPct}%",
                "Set accuracy bonus" to "+${data.rule.bonus.at80} at 80% · +${data.rule.bonus.at60} at 60% · +${data.rule.bonus.at40} at 40%",
            ).forEach { (term, detail) ->
                Column(
                    Modifier
                        .fillMaxWidth()
                        .clip(RnShapes.lg)
                        .border(1.dp, MaterialTheme.colorScheme.outlineVariant.copy(alpha = 0.7f), RnShapes.lg)
                        .padding(12.dp),
                ) {
                    Text(term.uppercase(), style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.SemiBold, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    Text(detail, style = MaterialTheme.typography.bodySmall, fontWeight = FontWeight.Medium)
                }
            }
        }
    }
}

// ── XP trend chart (Canvas port of XpTrendChart.tsx) ─────────────────────────

private fun trendColor(direction: XpTrendDirection): androidx.compose.ui.graphics.Color = when (direction) {
    XpTrendDirection.ACCELERATED -> RnAccent.emerald
    XpTrendDirection.CONSTANT -> RnAccent.sky
    XpTrendDirection.DECELERATED -> RnAccent.amber
    XpTrendDirection.NEUTRAL -> androidx.compose.ui.graphics.Color(0xFF94A3B8)
}

@Composable
private fun TrendCard(points: List<MobileXpPoint>) {
    Card(modifier = Modifier.fillMaxWidth()) {
        Column {
            Column(Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 12.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    Text("XP trend", style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold)
                }
                Text(
                    "points over time · coloured by how fast you earn",
                    style = MaterialTheme.typography.labelSmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
                Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                    listOf(
                        "Accelerated" to XpTrendDirection.ACCELERATED,
                        "Constant" to XpTrendDirection.CONSTANT,
                        "Decelerated" to XpTrendDirection.DECELERATED,
                    ).forEach { (label, direction) ->
                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                            Box(Modifier.size(8.dp).clip(RoundedCornerShape(percent = 50)).background(trendColor(direction)))
                            Text(label, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        }
                    }
                }
            }
            if (points.isEmpty()) {
                Text(
                    "No XP yet — answer a quiz and your earning trend will appear here.",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    modifier = Modifier.padding(16.dp),
                )
            } else {
                XpTrendCanvas(points.takeLast(30))
            }
        }
    }
}

@Composable
private fun XpTrendCanvas(points: List<MobileXpPoint>) {
    val textMeasurer = rememberTextMeasurer()
    val labelColor = MaterialTheme.colorScheme.onSurfaceVariant
    val gridColor = MaterialTheme.colorScheme.outlineVariant
    val areaColor = MaterialTheme.colorScheme.primary.copy(alpha = 0.1f)
    val pointStroke = MaterialTheme.colorScheme.onSurface

    Canvas(Modifier.fillMaxWidth().height(180.dp).padding(horizontal = 8.dp, vertical = 4.dp)) {
        if (points.isEmpty()) return@Canvas
        val padL = 46.dp.toPx()
        val padR = 14.dp.toPx()
        val padT = 12.dp.toPx()
        val padB = 24.dp.toPx()
        val innerW = size.width - padL - padR
        val innerH = size.height - padT - padB

        // Cumulative series (same math as the web chart).
        var cumulative = 0
        val cum = points.map { p -> cumulative += p.xp; cumulative }
        val maxCum = cum.last().coerceAtLeast(1)
        val x = { i: Int ->
            if (points.size == 1) padL + innerW / 2 else padL + (i.toFloat() / (points.size - 1)) * innerW
        }
        val y = { v: Int -> padT + innerH - (v.toFloat() / maxCum) * innerH }

        // Y grid + labels (0..1 in quarters, web text-[10px]).
        val labelStyle = androidx.compose.ui.text.TextStyle(
            fontSize = 10.dp.toSp(),
            color = labelColor,
        )
        for (f in listOf(0f, 0.25f, 0.5f, 0.75f, 1f)) {
            val yy = y(Math.round(maxCum * f).toInt())
            drawLine(gridColor.copy(alpha = 0.5f), Offset(padL, yy), Offset(size.width - padR, yy), 1f)
            drawText(
                textMeasurer,
                "${Math.round(maxCum * f)}",
                style = labelStyle,
                topLeft = Offset(0f, yy - 7.dp.toPx()),
            )
        }

        // Area under the curve (web fill-primary/10).
        val area = Path().apply {
            moveTo(x(0), padT + innerH)
            cum.forEachIndexed { i, v -> lineTo(x(i), y(v)) }
            lineTo(x(points.size - 1), padT + innerH)
            close()
        }
        drawPath(area, areaColor)

        // Coloured segments (the stretch INTO point i takes point i's trend).
        for (i in 1 until points.size) {
            val direction = classifyXpTrend(points[i - 1].xp, points[i].xp)
            drawLine(
                trendColor(direction),
                Offset(x(i - 1), y(cum[i - 1])),
                Offset(x(i), y(cum[i])),
                strokeWidth = 3.dp.toPx(),
                cap = StrokeCap.Round,
            )
        }

        // Points.
        cum.forEachIndexed { i, v ->
            drawCircle(pointStroke, radius = 4.dp.toPx() / 2, center = Offset(x(i), y(v)), style = Stroke(width = 2.dp.toPx()))
        }

        // X labels — sparse, same rule as the web (every ceil(n/6) + last).
        val step = Math.ceil(points.size / 6.0).toInt().coerceAtLeast(1)
        points.forEachIndexed { i, p ->
            if (i % step == 0 || i == points.size - 1) {
                val layout = textMeasurer.measure(shortDate(p.date), labelStyle)
                drawText(layout, topLeft = Offset(x(i) - layout.size.width / 2f, size.height - layout.size.height))
            }
        }
    }
}

// ── Screen ───────────────────────────────────────────────────────────────────

@Composable
fun LeaderboardScreen(
    onGoHome: () -> Unit = {},
    onPractice: () -> Unit = {},
    viewModel: LeaderboardViewModel = hiltViewModel(),
) {
    val state by viewModel.state.collectAsState()
    LaunchedEffect(state.range, state.access) {
        if (hasStudyLevel(state.access, StudyAccessLevel.PLUS)) {
            while (true) {
                delay(30_000)
                viewModel.refresh()
            }
        }
    }
    LazyColumn(
        modifier = Modifier.fillMaxSize().padding(horizontal = 16.dp),
        contentPadding = PaddingValues(vertical = 16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        item {
            // Web header: uppercase kicker + "Ranked by XP from real accuracy".
            Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                Text("Leaderboard", style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.Bold, color = MaterialTheme.colorScheme.primary)
                Text("Ranked by XP from real accuracy", style = MaterialTheme.typography.headlineMedium, fontWeight = FontWeight.Bold)
                Text(
                    "Every point is earned in a scored practice set. Names are shown first-name only — nobody's full name or email appears on this board.",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
        }
        if (!hasStudyLevel(state.access, StudyAccessLevel.PLUS)) {
            item { ProgressLockedCard("Leaderboard", "Leaderboard will be added soon for Plus members. Compare your practice progress.", onGoHome) }
            return@LazyColumn
        }
        item {
            // Web RangeFilter: "Ranking window" label + Last 7 days / Last 30 days / All time.
            Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                Text("Ranking window", style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.SemiBold, color = MaterialTheme.colorScheme.onSurfaceVariant)
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    listOf("week" to "Last 7 days", "month" to "Last 30 days", "all" to "All time").forEach { (range, label) ->
                        ProgressChip(label, state.range == range) { viewModel.setRange(range) }
                    }
                }
            }
        }
        if (state.fromCache) item { ProgressOfflineBanner() }
        state.error?.let { item { ProgressErrorCard("The board could not load", it, viewModel::refresh) } }
        if (state.loading) item { RnLeaderboardSkeleton(count = 6) }
        val data = state.data
        if (!state.loading && data != null && state.error == null) {
            if (!data.migrated || !data.formatKnown) {
                item {
                    Card(
                        modifier = Modifier.fillMaxWidth(),
                        colors = CardDefaults.cardColors(containerColor = RnAccent.amber.copy(alpha = 0.06f)),
                        border = BorderStroke(1.dp, RnAccent.amber.copy(alpha = 0.3f)),
                    ) {
                        Text(
                            "Quiz history is not set up on this deployment yet, so nobody can be ranked. Once it is migrated, every completed set counts automatically.",
                            Modifier.padding(16.dp),
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                    }
                }
            }
            // Totals chip (web header, when the board is ready).
            item {
                Text(
                    "${data.totals.students} students · ${data.totals.sets} scored sets" + if (state.range != "all") " in this window" else "",
                    style = MaterialTheme.typography.labelSmall,
                    fontWeight = FontWeight.SemiBold,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
            // Web order: your position (or not-on-board panel) first, in every state.
            if (data.you != null) {
                item { YourPositionCard(data, onRefresh = viewModel::refresh) }
            } else {
                item { NotOnBoardCard(onPractice) }
            }
            if (data.entries.isEmpty()) {
                item {
                    Card(modifier = Modifier.fillMaxWidth()) {
                        Column(Modifier.fillMaxWidth().padding(24.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(8.dp)) {
                            Text(
                                if (state.range == "all") "No scored sets yet" else "No scored sets in this window",
                                style = MaterialTheme.typography.titleMedium,
                                fontWeight = FontWeight.Bold,
                            )
                            Text(
                                if (state.range == "all")
                                    "The board fills up as soon as students finish practice sets. Yours would be the first."
                                else
                                    "Nothing scored in this window yet — switch to All time for the full board, or start practising.",
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                            )
                            OutlinedButton(onClick = onPractice) { Text("Open Practice") }
                        }
                    }
                }
            } else {
                item { Podium(data.entries) }
                item { TrendCard(state.trend) }
                item { RankingTable(data) }
            }
            item { RuleCard(data) }
        }
    }
}


