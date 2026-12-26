package com.ravikisan.platform.compose.ui.components.quiz

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.expandVertically
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.shrinkVertically
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBars
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.AssignmentTurnedIn
import androidx.compose.material.icons.filled.BarChart
import androidx.compose.material.icons.filled.Bolt
import androidx.compose.material.icons.filled.Bookmark
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.EmojiEvents
import androidx.compose.material.icons.filled.History
import androidx.compose.material.icons.filled.Info
import androidx.compose.material.icons.filled.KeyboardArrowDown
import androidx.compose.material.icons.filled.KeyboardArrowUp
import androidx.compose.material.icons.filled.Layers
import androidx.compose.material.icons.filled.MenuBook
import androidx.compose.material.icons.filled.Quiz
import androidx.compose.material.icons.filled.Replay
import androidx.compose.material.icons.filled.Search
import androidx.compose.material.icons.filled.TrendingUp
import androidx.compose.material.icons.filled.Tune
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Checkbox
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.ravikisan.platform.compose.core.contract.MobileUnitDto
import com.ravikisan.platform.compose.ui.components.common.RnSkeletonBox
import com.ravikisan.platform.compose.ui.components.common.rememberRnShimmerBrush
import com.ravikisan.platform.compose.ui.theme.LocalRnDarkTheme
import com.ravikisan.platform.compose.ui.theme.tabular

/**
 * Deep-teal collapsible hero header matching the Interactive Quizzes hub.
 * Smoothly collapses into a pinned compact "<- Quiz" bar with zero overlap.
 */
@Composable
fun QuizCollapsibleHero(
    kpis: QuizHubKpis,
    collapseFraction: Float,
    onBack: () -> Unit,
    onOpenAnalytics: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val t = collapseFraction.coerceIn(0f, 1f)
    val expandedAlpha = (1f - t * 1.45f).coerceIn(0f, 1f)
    val collapsedAlpha = ((t - 0.55f) / 0.45f).coerceIn(0f, 1f)

    Box(
        modifier = modifier
            .fillMaxWidth()
            .background(
                Brush.linearGradient(
                    listOf(
                        QuizThemeTokens.TealDeep,
                        QuizThemeTokens.TealPrimary,
                        QuizThemeTokens.TealBright,
                    ),
                ),
            )
            .windowInsetsPadding(WindowInsets.statusBars),
    ) {
        // Subtle decorative circles
        Canvas(modifier = Modifier.matchParentSize()) {
            drawCircle(
                color = Color.White.copy(alpha = 0.08f * expandedAlpha),
                radius = size.minDimension * 0.72f,
                center = Offset(size.width * 0.92f, size.height * 0.14f),
            )
            drawCircle(
                color = Color.White.copy(alpha = 0.05f * expandedAlpha),
                radius = size.minDimension * 0.55f,
                center = Offset(size.width * 0.08f, size.height * 0.95f),
            )
        }

        Column(modifier = Modifier.fillMaxWidth()) {
            // Compact pinned top row
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(52.dp)
                    .padding(horizontal = 8.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                IconButton(onClick = onBack) {
                    Icon(
                        Icons.AutoMirrored.Filled.ArrowBack,
                        contentDescription = "Back",
                        tint = Color.White,
                    )
                }
                Text(
                    text = "Quiz",
                    style = MaterialTheme.typography.titleLarge,
                    fontWeight = FontWeight.Bold,
                    color = Color.White,
                    modifier = Modifier
                        .weight(1f)
                        .graphicsLayer { alpha = collapsedAlpha },
                )
            }

            if (expandedAlpha > 0.02f) {
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(start = 16.dp, end = 16.dp, bottom = 18.dp)
                        .graphicsLayer {
                            alpha = expandedAlpha
                            translationY = -t * 28f
                        },
                    verticalArrangement = Arrangement.spacedBy(14.dp),
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(12.dp),
                    ) {
                        Surface(
                            shape = RoundedCornerShape(14.dp),
                            color = Color.White.copy(alpha = 0.18f),
                            modifier = Modifier.size(46.dp),
                        ) {
                            Box(contentAlignment = Alignment.Center) {
                                Icon(
                                    Icons.Filled.Quiz,
                                    contentDescription = null,
                                    tint = Color.White,
                                    modifier = Modifier.size(24.dp),
                                )
                            }
                        }
                        Column(modifier = Modifier.weight(1f)) {
                            Text(
                                text = "Test Your Knowledge",
                                style = MaterialTheme.typography.labelMedium,
                                color = Color.White.copy(alpha = 0.85f),
                                maxLines = 1,
                            )
                            Text(
                                text = "Interactive Quizzes",
                                style = MaterialTheme.typography.titleLarge,
                                fontWeight = FontWeight.ExtraBold,
                                color = Color.White,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis,
                            )
                        }
                        Surface(
                            onClick = onOpenAnalytics,
                            shape = CircleShape,
                            color = Color.White.copy(alpha = 0.18f),
                            border = BorderStroke(1.dp, Color.White.copy(alpha = 0.28f)),
                        ) {
                            Row(
                                modifier = Modifier.padding(horizontal = 12.dp, vertical = 7.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(5.dp),
                            ) {
                                Icon(
                                    Icons.Filled.BarChart,
                                    contentDescription = null,
                                    tint = Color.White,
                                    modifier = Modifier.size(15.dp),
                                )
                                Text(
                                    text = "Analytics",
                                    style = MaterialTheme.typography.labelMedium,
                                    fontWeight = FontWeight.SemiBold,
                                    color = Color.White,
                                    maxLines = 1,
                                )
                            }
                        }
                    }

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(10.dp),
                    ) {
                        QuizHeroKpiCard(
                            icon = Icons.Filled.CheckCircle,
                            value = kpis.completed.toString(),
                            label = "Completed",
                            modifier = Modifier.weight(1f),
                        )
                        QuizHeroKpiCard(
                            icon = Icons.Filled.TrendingUp,
                            value = "${kpis.avgScorePct}%",
                            label = "Avg Score",
                            modifier = Modifier.weight(1f),
                        )
                        QuizHeroKpiCard(
                            icon = Icons.Filled.EmojiEvents,
                            value = kpis.bestSubject,
                            label = "Best Subject",
                            modifier = Modifier.weight(1f),
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun QuizHeroKpiCard(
    icon: ImageVector,
    value: String,
    label: String,
    modifier: Modifier = Modifier,
) {
    Surface(
        modifier = modifier,
        shape = RoundedCornerShape(16.dp),
        color = Color.White.copy(alpha = 0.16f),
        border = BorderStroke(1.dp, Color.White.copy(alpha = 0.22f)),
    ) {
        Column(
            modifier = Modifier.padding(horizontal = 10.dp, vertical = 12.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(4.dp),
        ) {
            Icon(icon, contentDescription = null, tint = Color.White, modifier = Modifier.size(18.dp))
            Text(
                text = value,
                style = MaterialTheme.typography.titleMedium.tabular(),
                fontWeight = FontWeight.ExtraBold,
                color = Color.White,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
            )
            Text(
                text = label,
                style = MaterialTheme.typography.labelSmall,
                color = Color.White.copy(alpha = 0.85f),
                maxLines = 1,
                softWrap = false,
            )
        }
    }
}

@Composable
fun QuizSectionTitle(text: String, modifier: Modifier = Modifier) {
    Text(
        text = text,
        style = MaterialTheme.typography.titleSmall,
        fontWeight = FontWeight.Bold,
        color = MaterialTheme.colorScheme.onBackground,
        modifier = modifier,
    )
}

@Composable
fun QuizClassSelectorRow(
    selectedClassSlug: String,
    onSelectClass: (String) -> Unit,
    modifier: Modifier = Modifier,
) {
    val isDark = LocalRnDarkTheme.current
    val classes = listOf("class-11-notes" to "Class 11", "class-12-notes" to "Class 12")
    Column(modifier = modifier, verticalArrangement = Arrangement.spacedBy(10.dp)) {
        QuizSectionTitle("Your Class")
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .horizontalScroll(rememberScrollState()),
            horizontalArrangement = Arrangement.spacedBy(10.dp),
        ) {
            classes.forEach { (slug, label) ->
                val selected = selectedClassSlug == slug
                Surface(
                    onClick = { onSelectClass(slug) },
                    shape = RoundedCornerShape(14.dp),
                    color = if (selected) QuizThemeTokens.TealPrimary else MaterialTheme.colorScheme.surface,
                    border = BorderStroke(
                        1.dp,
                        if (selected) QuizThemeTokens.TealPrimary
                        else if (isDark) QuizThemeTokens.CardBorderDark else QuizThemeTokens.CardBorderLight,
                    ),
                    shadowElevation = if (selected) 2.dp else 0.dp,
                ) {
                    Text(
                        text = label,
                        style = MaterialTheme.typography.labelLarge,
                        fontWeight = FontWeight.SemiBold,
                        color = if (selected) Color.White else MaterialTheme.colorScheme.onSurface,
                        modifier = Modifier.padding(horizontal = 22.dp, vertical = 12.dp),
                        maxLines = 1,
                    )
                }
            }
        }
    }
}

@Composable
fun QuizRevisionActionRow(
    mistakeCount: Int,
    onMistakeBank: () -> Unit,
    onMistakeRetry: () -> Unit,
    onMixedSprint: () -> Unit,
    onHistory: () -> Unit,
    modifier: Modifier = Modifier,
) {
    Column(modifier = modifier, verticalArrangement = Arrangement.spacedBy(10.dp)) {
        QuizSectionTitle("Revision & History")
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .horizontalScroll(rememberScrollState()),
            horizontalArrangement = Arrangement.spacedBy(10.dp),
        ) {
            QuizQuickPill(
                icon = Icons.Filled.Bookmark,
                label = if (mistakeCount > 0) "Mistake Bank ($mistakeCount)" else "Mistake Bank",
                bg = QuizThemeTokens.CoralSoft,
                fg = QuizThemeTokens.Coral,
                border = QuizThemeTokens.CoralBorder.copy(alpha = 0.7f),
                onClick = onMistakeBank,
            )
            QuizQuickPill(
                icon = Icons.Filled.Replay,
                label = "Mistake Retry",
                bg = QuizThemeTokens.AmberSoft,
                fg = QuizThemeTokens.AmberDark,
                border = QuizThemeTokens.AmberBorder.copy(alpha = 0.8f),
                onClick = onMistakeRetry,
            )
            QuizQuickPill(
                icon = Icons.Filled.Bolt,
                label = "Mixed Sprint",
                bg = QuizThemeTokens.MintSoft,
                fg = QuizThemeTokens.MintFg,
                border = QuizThemeTokens.MintBorder,
                onClick = onMixedSprint,
            )
            QuizQuickPill(
                icon = Icons.Filled.History,
                label = "Quiz History",
                bg = QuizThemeTokens.SkySoft,
                fg = QuizThemeTokens.SkyFg,
                border = QuizThemeTokens.SkyBorder,
                onClick = onHistory,
            )
        }
    }
}

@Composable
private fun QuizQuickPill(
    icon: ImageVector,
    label: String,
    bg: Color,
    fg: Color,
    border: Color,
    onClick: () -> Unit,
) {
    val isDark = LocalRnDarkTheme.current
    Surface(
        onClick = onClick,
        shape = RoundedCornerShape(14.dp),
        color = if (isDark) fg.copy(alpha = 0.16f) else bg,
        border = BorderStroke(1.dp, if (isDark) fg.copy(alpha = 0.35f) else border),
    ) {
        Row(
            modifier = Modifier.padding(horizontal = 14.dp, vertical = 10.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(7.dp),
        ) {
            Icon(icon, contentDescription = null, tint = fg, modifier = Modifier.size(16.dp))
            Text(
                text = label,
                style = MaterialTheme.typography.labelLarge,
                fontWeight = FontWeight.SemiBold,
                color = fg,
                maxLines = 1,
                softWrap = false,
            )
        }
    }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun QuizSubjectFlowGrid(
    subjects: List<Pair<String, String>>,
    selectedSlug: String,
    onSelectSubject: (String) -> Unit,
    modifier: Modifier = Modifier,
) {
    val isDark = LocalRnDarkTheme.current
    Column(modifier = modifier, verticalArrangement = Arrangement.spacedBy(10.dp)) {
        QuizSectionTitle("Subject")
        FlowRow(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(10.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp),
        ) {
            subjects.forEach { (slug, name) ->
                val selected = selectedSlug == slug
                val visual = quizSubjectVisual(slug)
                Surface(
                    onClick = { onSelectSubject(slug) },
                    shape = RoundedCornerShape(16.dp),
                    color = if (selected) {
                        if (isDark) visual.accent.copy(alpha = 0.18f) else visual.softBg
                    } else MaterialTheme.colorScheme.surface,
                    border = BorderStroke(
                        width = if (selected) 2.dp else 1.dp,
                        color = if (selected) visual.accent
                        else if (isDark) QuizThemeTokens.CardBorderDark else QuizThemeTokens.CardBorderLight,
                    ),
                    shadowElevation = if (selected) 2.dp else 0.dp,
                ) {
                    Row(
                        modifier = Modifier.padding(horizontal = 12.dp, vertical = 10.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(9.dp),
                    ) {
                        Box(
                            modifier = Modifier
                                .size(30.dp)
                                .clip(RoundedCornerShape(9.dp))
                                .background(if (isDark) visual.accent.copy(alpha = 0.24f) else visual.softBg),
                            contentAlignment = Alignment.Center,
                        ) {
                            Icon(visual.icon, contentDescription = null, tint = visual.accent, modifier = Modifier.size(16.dp))
                        }
                        Text(
                            text = name,
                            style = MaterialTheme.typography.labelLarge,
                            fontWeight = if (selected) FontWeight.Bold else FontWeight.Medium,
                            color = if (selected) visual.accent else MaterialTheme.colorScheme.onSurface,
                            maxLines = 1,
                        )
                        if (selected) {
                            Icon(
                                Icons.Filled.CheckCircle,
                                contentDescription = "Selected",
                                tint = visual.accent,
                                modifier = Modifier.size(17.dp),
                            )
                        }
                    }
                }
            }
        }
    }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun QuizChapterScopeSection(
    scopeMode: String,
    units: List<MobileUnitDto>,
    unitsLoading: Boolean,
    selectedChapterSlugs: Set<String>,
    onSelectScope: (String) -> Unit,
    onToggleChapter: (String) -> Unit,
    modifier: Modifier = Modifier,
) {
    val isDark = LocalRnDarkTheme.current
    val unitCount = units.size
    val activeBorder = QuizThemeTokens.Amber
    val activeBg = if (isDark) QuizThemeTokens.Amber.copy(alpha = 0.14f) else QuizThemeTokens.AmberSoft

    Column(modifier = modifier, verticalArrangement = Arrangement.spacedBy(10.dp)) {
        QuizSectionTitle("Chapters")

        // Option 1: Completed chapters only (quiet informative row)
        QuizScopeCard(
            icon = Icons.Filled.CheckCircle,
            title = "Completed chapters only",
            subtitle = "Mark chapters complete to quiz only studied units",
            selected = scopeMode == "completed",
            activeBg = activeBg,
            activeBorder = activeBorder,
            iconTint = if (scopeMode == "completed") QuizThemeTokens.AmberDark else QuizThemeTokens.SlateMuted,
            onClick = { onSelectScope("completed") },
        )

        // Option 2: Specific chapter
        QuizScopeCard(
            icon = Icons.Filled.MenuBook,
            title = "Specific chapter",
            subtitle = "Pick one or more chapters to focus on",
            selected = scopeMode == "specific",
            activeBg = if (isDark) QuizThemeTokens.TealBright.copy(alpha = 0.14f) else Color(0xFFEFF8FB),
            activeBorder = QuizThemeTokens.TealPrimary,
            iconTint = QuizThemeTokens.TealPrimary,
            onClick = { onSelectScope("specific") },
        )

        // Option 3: All chapters
        QuizScopeCard(
            icon = Icons.Filled.Layers,
            title = "All chapters",
            subtitle = if (unitCount > 0) "$unitCount chapters — broad subject quiz" else "Broad subject quiz across all units",
            selected = scopeMode == "all",
            activeBg = activeBg,
            activeBorder = activeBorder,
            iconTint = QuizThemeTokens.AmberDark,
            onClick = { onSelectScope("all") },
        )

        // Collapsible searchable chapter dropdown picker
        var chaptersExpanded by rememberSaveable { mutableStateOf(false) }
        var chapterQuery by rememberSaveable { mutableStateOf("") }
        val filteredUnits = remember(units, chapterQuery) {
            val q = chapterQuery.trim()
            if (q.isEmpty()) units else units.filter { it.title.contains(q, ignoreCase = true) }
        }
        Surface(
            shape = RoundedCornerShape(16.dp),
            color = MaterialTheme.colorScheme.surface,
            border = BorderStroke(
                1.dp,
                if (chaptersExpanded) QuizThemeTokens.Amber
                else if (isDark) QuizThemeTokens.CardBorderDark else QuizThemeTokens.CardBorderLight,
            ),
            modifier = Modifier.fillMaxWidth(),
        ) {
            Column(
                modifier = Modifier.padding(14.dp),
                verticalArrangement = Arrangement.spacedBy(10.dp),
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clickable { chaptersExpanded = !chaptersExpanded },
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween,
                ) {
                    Text(
                        text = "Select chapters for quiz",
                        style = MaterialTheme.typography.labelLarge,
                        fontWeight = FontWeight.Bold,
                        color = QuizThemeTokens.AmberDark,
                        modifier = Modifier.weight(1f),
                    )
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(6.dp),
                    ) {
                        Surface(
                            shape = RoundedCornerShape(8.dp),
                            color = activeBg,
                        ) {
                            Text(
                                text = if (unitCount > 0) "${selectedChapterSlugs.size} / $unitCount" else "0 / 0",
                                style = MaterialTheme.typography.labelSmall.tabular(),
                                fontWeight = FontWeight.Bold,
                                color = QuizThemeTokens.AmberDark,
                                modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp),
                            )
                        }
                        Icon(
                            imageVector = if (chaptersExpanded) Icons.Filled.KeyboardArrowUp else Icons.Filled.KeyboardArrowDown,
                            contentDescription = if (chaptersExpanded) "Collapse chapters" else "Expand chapters",
                            tint = QuizThemeTokens.AmberDark,
                        )
                    }
                }

                AnimatedVisibility(
                    visible = chaptersExpanded,
                    enter = fadeIn() + expandVertically(),
                    exit = fadeOut() + shrinkVertically(),
                ) {
                    when {
                        unitsLoading -> {
                            val brush = rememberRnShimmerBrush(label = "quizUnitsShimmer")
                            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                RnSkeletonBox(Modifier.width(120.dp).height(34.dp), RoundedCornerShape(10.dp), brush)
                                RnSkeletonBox(Modifier.width(136.dp).height(34.dp), RoundedCornerShape(10.dp), brush)
                            }
                        }
                        units.isEmpty() -> Text(
                            text = "Chapters load automatically when online, or start a broad subject quiz right away.",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                        else -> Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                            OutlinedTextField(
                                value = chapterQuery,
                                onValueChange = { chapterQuery = it },
                                placeholder = { Text("Search chapters...") },
                                leadingIcon = { Icon(Icons.Filled.Search, contentDescription = null) },
                                trailingIcon = {
                                    if (chapterQuery.isNotEmpty()) {
                                        IconButton(onClick = { chapterQuery = "" }) {
                                            Icon(Icons.Filled.Close, contentDescription = "Clear search")
                                        }
                                    }
                                },
                                singleLine = true,
                                shape = RoundedCornerShape(12.dp),
                                modifier = Modifier.fillMaxWidth(),
                            )
                            Column(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .heightIn(max = 260.dp)
                                    .verticalScroll(rememberScrollState()),
                                verticalArrangement = Arrangement.spacedBy(4.dp),
                            ) {
                                if (filteredUnits.isEmpty()) {
                                    Text(
                                        text = "No chapters found for \"$chapterQuery\"",
                                        style = MaterialTheme.typography.bodySmall,
                                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                                        modifier = Modifier.padding(vertical = 10.dp, horizontal = 4.dp),
                                    )
                                } else {
                                    filteredUnits.forEachIndexed { idx, unit ->
                                        val picked = selectedChapterSlugs.contains(unit.slug)
                                        Row(
                                            modifier = Modifier
                                                .fillMaxWidth()
                                                .clip(RoundedCornerShape(10.dp))
                                                .background(if (picked) activeBg else Color.Transparent)
                                                .clickable { onToggleChapter(unit.slug) }
                                                .padding(horizontal = 6.dp, vertical = 6.dp),
                                            verticalAlignment = Alignment.CenterVertically,
                                        ) {
                                            Checkbox(checked = picked, onCheckedChange = null)
                                            Text(
                                                text = "Ch ${units.indexOf(unit).takeIf { it >= 0 }?.plus(1) ?: (idx + 1)}  ${unit.title}",
                                                style = MaterialTheme.typography.bodySmall,
                                                fontWeight = if (picked) FontWeight.SemiBold else FontWeight.Normal,
                                                color = if (picked) QuizThemeTokens.AmberDark else MaterialTheme.colorScheme.onSurface,
                                                modifier = Modifier.padding(start = 8.dp),
                                            )
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }

        // Warm amber tip banner
        Surface(
            shape = RoundedCornerShape(14.dp),
            color = if (isDark) QuizThemeTokens.Amber.copy(alpha = 0.12f) else QuizThemeTokens.AmberSoft,
            border = BorderStroke(1.dp, QuizThemeTokens.AmberBorder.copy(alpha = 0.65f)),
            modifier = Modifier.fillMaxWidth(),
        ) {
            Row(
                modifier = Modifier.padding(12.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(10.dp),
            ) {
                Icon(
                    Icons.Filled.Info,
                    contentDescription = null,
                    tint = QuizThemeTokens.AmberDark,
                    modifier = Modifier.size(18.dp),
                )
                Text(
                    text = "Complete chapters in your subjects to get quizzes based on what you've actually studied.",
                    style = MaterialTheme.typography.bodySmall,
                    color = if (isDark) Color(0xFFFDE68A) else Color(0xFF92400E),
                )
            }
        }
    }
}

@Composable
private fun QuizScopeCard(
    icon: ImageVector,
    title: String,
    subtitle: String,
    selected: Boolean,
    activeBg: Color,
    activeBorder: Color,
    iconTint: Color,
    onClick: () -> Unit,
) {
    val isDark = LocalRnDarkTheme.current
    Surface(
        onClick = onClick,
        shape = RoundedCornerShape(16.dp),
        color = if (selected) activeBg else MaterialTheme.colorScheme.surface,
        border = BorderStroke(
            width = if (selected) 1.5.dp else 1.dp,
            color = if (selected) activeBorder
            else if (isDark) QuizThemeTokens.CardBorderDark else QuizThemeTokens.CardBorderLight,
        ),
        modifier = Modifier.fillMaxWidth(),
    ) {
        Row(
            modifier = Modifier.padding(14.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            Box(
                modifier = Modifier
                    .size(38.dp)
                    .clip(RoundedCornerShape(11.dp))
                    .background(iconTint.copy(alpha = 0.14f)),
                contentAlignment = Alignment.Center,
            ) {
                Icon(icon, contentDescription = null, tint = iconTint, modifier = Modifier.size(20.dp))
            }
            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = title,
                    style = MaterialTheme.typography.titleSmall,
                    fontWeight = FontWeight.SemiBold,
                    color = MaterialTheme.colorScheme.onSurface,
                )
                Text(
                    text = subtitle,
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                )
            }
            if (selected) {
                Icon(
                    Icons.Filled.CheckCircle,
                    contentDescription = "Selected",
                    tint = activeBorder,
                    modifier = Modifier.size(21.dp),
                )
            }
        }
    }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun QuizSettingsCard(
    difficulty: String,
    count: Int,
    format: String,
    expanded: Boolean,
    onToggleExpand: () -> Unit,
    onSelectDifficulty: (String) -> Unit,
    onSelectCount: (Int) -> Unit,
    onSelectFormat: (String) -> Unit,
    modifier: Modifier = Modifier,
    showFormatPicker: Boolean = true,
) {
    val isDark = LocalRnDarkTheme.current
    val diffLabel = when (difficulty.lowercase()) {
        "easy" -> "Easy"
        "hard" -> "Hard"
        else -> "Intermediate"
    }
    Surface(
        modifier = modifier.fillMaxWidth(),
        shape = RoundedCornerShape(18.dp),
        color = MaterialTheme.colorScheme.surface,
        border = BorderStroke(
            1.dp,
            if (isDark) QuizThemeTokens.CardBorderDark else QuizThemeTokens.CardBorderLight,
        ),
        shadowElevation = 1.dp,
    ) {
        Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .clickable(onClick = onToggleExpand),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                Box(
                    modifier = Modifier
                        .size(38.dp)
                        .clip(RoundedCornerShape(11.dp))
                        .background(QuizThemeTokens.TealPrimary.copy(alpha = 0.12f)),
                    contentAlignment = Alignment.Center,
                ) {
                    Icon(Icons.Filled.Tune, contentDescription = null, tint = QuizThemeTokens.TealPrimary, modifier = Modifier.size(19.dp))
                }
                Column(modifier = Modifier.weight(1f)) {
                    Text("Quiz settings", style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold)
                    Text(
                        "$count questions · $diffLabel",
                        style = MaterialTheme.typography.bodySmall.tabular(),
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                }
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(2.dp),
                ) {
                    Text(
                        text = if (expanded) "Done" else "Edit",
                        style = MaterialTheme.typography.labelLarge,
                        fontWeight = FontWeight.SemiBold,
                        color = QuizThemeTokens.TealPrimary,
                    )
                    Icon(
                        if (expanded) Icons.Filled.KeyboardArrowUp else Icons.Filled.KeyboardArrowDown,
                        contentDescription = null,
                        tint = QuizThemeTokens.TealPrimary,
                        modifier = Modifier.size(18.dp),
                    )
                }
            }

            AnimatedVisibility(
                visible = expanded,
                enter = fadeIn() + expandVertically(),
                exit = fadeOut() + shrinkVertically(),
            ) {
                Column(verticalArrangement = Arrangement.spacedBy(14.dp)) {
                    // Difficulty
                    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Text("Difficulty", style = MaterialTheme.typography.labelLarge, fontWeight = FontWeight.SemiBold)
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(10.dp),
                        ) {
                            listOf(
                                Triple("easy", "Easy", QuizThemeTokens.Emerald),
                                Triple("intermediate", "Intermediate", QuizThemeTokens.Amber),
                                Triple("hard", "Hard", QuizThemeTokens.Coral),
                            ).forEach { (id, label, color) ->
                                val picked = difficulty.equals(id, ignoreCase = true)
                                Surface(
                                    onClick = { onSelectDifficulty(id) },
                                    shape = RoundedCornerShape(12.dp),
                                    color = if (picked) color else MaterialTheme.colorScheme.surface,
                                    border = BorderStroke(
                                        1.dp,
                                        if (picked) color
                                        else if (isDark) QuizThemeTokens.CardBorderDark else QuizThemeTokens.CardBorderLight,
                                    ),
                                    modifier = Modifier.weight(1f),
                                ) {
                                    Box(
                                        modifier = Modifier.padding(vertical = 11.dp, horizontal = 6.dp),
                                        contentAlignment = Alignment.Center,
                                    ) {
                                        Text(
                                            text = label,
                                            style = MaterialTheme.typography.labelMedium,
                                            fontWeight = FontWeight.Bold,
                                            color = if (picked) Color.White else color,
                                            maxLines = 1,
                                            softWrap = false,
                                        )
                                    }
                                }
                            }
                        }
                    }

                    // Number of Questions
                    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Text("Number of Questions", style = MaterialTheme.typography.labelLarge, fontWeight = FontWeight.SemiBold)
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(10.dp),
                        ) {
                            listOf(5, 10, 15, 20).forEach { n ->
                                val picked = count == n
                                Surface(
                                    onClick = { onSelectCount(n) },
                                    shape = RoundedCornerShape(14.dp),
                                    color = if (picked) QuizThemeTokens.TealPrimary else MaterialTheme.colorScheme.surface,
                                    border = BorderStroke(
                                        1.dp,
                                        if (picked) QuizThemeTokens.TealPrimary
                                        else if (isDark) QuizThemeTokens.CardBorderDark else QuizThemeTokens.CardBorderLight,
                                    ),
                                    modifier = Modifier.weight(1f),
                                ) {
                                    Column(
                                        modifier = Modifier.padding(vertical = 12.dp),
                                        horizontalAlignment = Alignment.CenterHorizontally,
                                        verticalArrangement = Arrangement.spacedBy(2.dp),
                                    ) {
                                        Text(
                                            text = "$n",
                                            style = MaterialTheme.typography.titleMedium.tabular(),
                                            fontWeight = FontWeight.ExtraBold,
                                            color = if (picked) Color.White else MaterialTheme.colorScheme.onSurface,
                                        )
                                        Text(
                                            text = "Q",
                                            style = MaterialTheme.typography.labelSmall,
                                            color = if (picked) Color.White.copy(alpha = 0.85f) else MaterialTheme.colorScheme.onSurfaceVariant,
                                        )
                                    }
                                }
                            }
                        }
                    }

                    // Format chips
                    if (showFormatPicker) {
                        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                            Text("Format", style = MaterialTheme.typography.labelLarge, fontWeight = FontWeight.SemiBold)
                            FlowRow(
                                horizontalArrangement = Arrangement.spacedBy(8.dp),
                                verticalArrangement = Arrangement.spacedBy(8.dp),
                            ) {
                                listOf(
                                    "mcq" to "Multiple Choice",
                                    "true-false" to "True / False",
                                    "fill-blank" to "Fill Blank",
                                    "short-answer" to "Short Answer",
                                    "long-answer" to "Writing Test",
                                ).forEach { (id, label) ->
                                    val picked = format == id
                                    Surface(
                                        onClick = { onSelectFormat(id) },
                                        shape = CircleShape,
                                        color = if (picked) QuizThemeTokens.TealPrimary.copy(alpha = 0.14f) else MaterialTheme.colorScheme.surface,
                                        border = BorderStroke(
                                            1.dp,
                                            if (picked) QuizThemeTokens.TealPrimary
                                            else if (isDark) QuizThemeTokens.CardBorderDark else QuizThemeTokens.CardBorderLight,
                                        ),
                                    ) {
                                        Text(
                                            text = label,
                                            style = MaterialTheme.typography.labelMedium,
                                            fontWeight = if (picked) FontWeight.Bold else FontWeight.Medium,
                                            color = if (picked) QuizThemeTokens.TealPrimary else MaterialTheme.colorScheme.onSurfaceVariant,
                                            modifier = Modifier.padding(horizontal = 12.dp, vertical = 7.dp),
                                            maxLines = 1,
                                        )
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun QuizStickyStartBar(
    questionCount: Int,
    generating: Boolean,
    enabled: Boolean,
    onStart: () -> Unit,
    modifier: Modifier = Modifier,
) {
    Surface(
        modifier = modifier.fillMaxWidth(),
        color = MaterialTheme.colorScheme.surface.copy(alpha = 0.96f),
        shadowElevation = 6.dp,
    ) {
        Button(
            onClick = onStart,
            enabled = enabled && !generating,
            shape = RoundedCornerShape(16.dp),
            colors = ButtonDefaults.buttonColors(
                containerColor = QuizThemeTokens.TealPrimary,
                contentColor = Color.White,
            ),
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 16.dp, vertical = 12.dp)
                .height(52.dp),
        ) {
            if (generating) {
                CircularProgressIndicator(
                    modifier = Modifier.size(18.dp),
                    strokeWidth = 2.dp,
                    color = Color.White,
                )
                Spacer(Modifier.width(10.dp))
                Text(
                    "Generating questions…",
                    fontSize = 15.sp,
                    fontWeight = FontWeight.Bold,
                )
            } else {
                Icon(Icons.Filled.AssignmentTurnedIn, contentDescription = null, modifier = Modifier.size(19.dp))
                Spacer(Modifier.width(8.dp))
                Text(
                    "Start $questionCount-Question Quiz",
                    fontSize = 15.sp,
                    fontWeight = FontWeight.Bold,
                )
            }
        }
    }
}
