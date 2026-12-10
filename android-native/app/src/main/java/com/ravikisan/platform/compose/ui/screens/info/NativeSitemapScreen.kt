package com.ravikisan.platform.compose.ui.screens.info

import androidx.compose.foundation.background
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsHoveredAsState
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
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.lazy.staggeredgrid.LazyVerticalStaggeredGrid
import androidx.compose.foundation.lazy.staggeredgrid.StaggeredGridCells
import androidx.compose.foundation.lazy.staggeredgrid.StaggeredGridItemSpan
import androidx.compose.foundation.lazy.staggeredgrid.items
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedCard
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
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.dp
import com.ravikisan.platform.compose.core.design.RnDesign
import com.ravikisan.platform.compose.core.i18n.LocalStrings
import com.ravikisan.platform.compose.navigation.Routes

/**
 * Native Site Directory (Phase B) — a responsive Material 3 dashboard rather
 * than a uniform single-column list.
 *
 * Layout contract:
 *  - content is centred and capped at [MaxContentWidth], so a laptop viewport
 *    never stretches a row from edge to edge;
 *  - groups are cards in an adaptive staggered grid (>= [MinCardWidth] each),
 *    so the same composable is one column on a phone and several on a desktop;
 *  - each destination is a ripple + hover [Surface] with a monospace route pill.
 *
 * Colours are [MaterialTheme.colorScheme] tokens only, so light and dark themes
 * need no extra work. Search state is hoisted: [NativeSitemapScreen] owns the
 * query and [SiteDirectoryContent] is stateless, so it can be previewed or
 * driven by a screenshot test without a NavHost.
 */

private val MaxContentWidth = RnDesign.GridMaxWidth
private val MinCardWidth = RnDesign.GridMinCell
private val CardShape = RnDesign.CardShape
private val RowShape = RnDesign.RowShape
private val PillShape = RnDesign.PillShape

/** One navigable app screen. [path] is the badge text and is always derived. */
data class DirectoryItem(val label: String, val route: String) {
    val path: String get() = "/$route"
}

/** A themed cluster of destinations, e.g. "Study" or "Legal". */
data class DirectoryGroup(
    val title: String,
    val subtitle: String,
    val items: List<DirectoryItem>,
)

/**
 * The whole directory: 86 static app routes in 6 groups.
 *
 * Parameterised routes (`study/{unitId}`, `quiz/{quizId}`, …) are excluded —
 * they cannot be opened without an argument.
 */
object SiteDirectory {

    val groups: List<DirectoryGroup> = listOf(
        DirectoryGroup(
            title = "Study",
            subtitle = "The curriculum library, practice and revision.",
            items = listOf(
                DirectoryItem("Home", Routes.HOME),
                DirectoryItem("Learn", Routes.LEARN),
                DirectoryItem("Subjects", Routes.SUBJECTS),
                DirectoryItem("Official syllabus", Routes.OFFICIAL_SYLLABUS),
                DirectoryItem("Past questions (PYQs)", Routes.PYQS),
                DirectoryItem("Notes archive", Routes.NOTES_ARCHIVE),
                DirectoryItem("Note library", Routes.NOTE_LIBRARY),
                DirectoryItem("Lessons", Routes.LESSONS),
                DirectoryItem("Labs", Routes.LAB),
                DirectoryItem("Theorems", Routes.THEOREMS),
                DirectoryItem("Revision", Routes.REVISION),
                DirectoryItem("Spaced repetition", Routes.SRS),
                DirectoryItem("Planner", Routes.PLANNER),
                DirectoryItem("Schedule", Routes.SCHEDULE),
                DirectoryItem("Practice", Routes.PRACTICE),
                DirectoryItem("Mock exams", Routes.MOCK_EXAMS),
                DirectoryItem("Exams", Routes.EXAMS),
                DirectoryItem("Quiz bank", Routes.QUIZ_BANK),
                DirectoryItem("PDF library", Routes.PDFS),
                DirectoryItem("Legend", Routes.LEGEND),
                DirectoryItem("Loksewa", Routes.LOKSEWA),
                DirectoryItem("World knowledge", Routes.WORLD_KNOWLEDGE),
                DirectoryItem("Periodic table", Routes.PERIODIC_TABLE),
                DirectoryItem("Ad-P table", Routes.AD_P_TABLE),
            ),
        ),
        DirectoryGroup(
            title = "AI",
            subtitle = "Veer, the subject classrooms and the study tools.",
            items = listOf(
                DirectoryItem("AI tools", Routes.AI_TOOLS),
                DirectoryItem("Veer tutor", Routes.AI_TUTOR),
                DirectoryItem("Tutor console", Routes.AI_TUTOR_CONSOLE),
                DirectoryItem("Subject classrooms", Routes.AI_SUBJECTS),
                DirectoryItem("Deep dive", Routes.AI_DEEP_DIVE),
                DirectoryItem("Math solver", Routes.AI_MATH),
                DirectoryItem("Diagram studio", Routes.AI_DIAGRAMS),
                DirectoryItem("AI search", Routes.AI_SEARCH),
                DirectoryItem("AI workspace", Routes.AI_WORKSPACE),
                DirectoryItem("AI quiz", Routes.AI_QUIZ),
                DirectoryItem("AI history", Routes.AI_HISTORY),
                DirectoryItem("Nepali chat", Routes.CHAT_NEPALI),
                DirectoryItem("Grammar chat", Routes.CHAT_GRAMMAR),
            ),
        ),
        DirectoryGroup(
            title = "Progress",
            subtitle = "What you have done and what comes next.",
            items = listOf(
                DirectoryItem("Dashboard", Routes.DASHBOARD),
                DirectoryItem("Progress", Routes.PROGRESS),
                DirectoryItem("Analytics", Routes.ANALYTICS),
                DirectoryItem("Streaks", Routes.STREAKS),
                DirectoryItem("Goals", Routes.GOALS),
                DirectoryItem("Levels", Routes.LEVELS),
                DirectoryItem("Leaderboard", Routes.LEADERBOARD),
                DirectoryItem("Report card", Routes.REPORT_CARD),
                DirectoryItem("Achievements", Routes.ACHIEVEMENTS),
                DirectoryItem("Certificates", Routes.CERTIFICATES),
                DirectoryItem("Bookmarks", Routes.BOOKMARKS),
                DirectoryItem("My notes", Routes.MY_NOTES),
                DirectoryItem("Downloads", Routes.DOWNLOADS),
            ),
        ),
        DirectoryGroup(
            title = "Account",
            subtitle = "Your profile, plan and settings.",
            items = listOf(
                DirectoryItem("Profile", Routes.PROFILE),
                DirectoryItem("Edit profile", Routes.PROFILE_EDIT),
                DirectoryItem("Settings", Routes.SETTINGS),
                DirectoryItem("Notifications", Routes.NOTIFICATIONS),
                DirectoryItem("Plans & pricing", Routes.PLANS),
                DirectoryItem("Billing", Routes.BILLING),
                DirectoryItem("Credits", Routes.CREDITS),
                DirectoryItem("Referrals", Routes.REFERRALS),
                DirectoryItem("Feedback", Routes.FEEDBACK),
            ),
        ),
        DirectoryGroup(
            title = "Information",
            subtitle = "How the platform works and how to reach a person.",
            items = listOf(
                DirectoryItem("About", Routes.ABOUT),
                DirectoryItem("Features", Routes.FEATURES),
                DirectoryItem("How it works", Routes.HOW_IT_WORKS),
                DirectoryItem("What it has", Routes.WHAT_IT_HAS),
                DirectoryItem("For schools", Routes.SCHOOL),
                DirectoryItem("For teachers", Routes.TEACHERS),
                DirectoryItem("For parents", Routes.PARENTS),
                DirectoryItem("Help Center", Routes.HELP),
                DirectoryItem("Contact", Routes.CONTACT),
                DirectoryItem("Site map", Routes.SITEMAP_PAGE),
                DirectoryItem("Site index", Routes.SITE_INDEX),
                DirectoryItem("Changelog", Routes.CHANGELOG),
                DirectoryItem("Status", Routes.STATUS),
                DirectoryItem("Journal", Routes.JOURNAL),
                DirectoryItem("Announcements", Routes.ANNOUNCEMENTS),
                DirectoryItem("Notice board", Routes.NOTICE),
                DirectoryItem("Official sources", Routes.OFFICIAL_SOURCES),
                DirectoryItem("CEE entrance", Routes.CEE_ENTRANCE),
                DirectoryItem("IOE entrance", Routes.IOE_ENTRANCE),
            ),
        ),
        DirectoryGroup(
            title = "Legal",
            subtitle = "Policies that apply to your account and your data.",
            items = listOf(
                DirectoryItem("Privacy policy", Routes.LEGAL_PRIVACY),
                DirectoryItem("Terms of service", Routes.LEGAL_TERMS),
                DirectoryItem("Cookie & session policy", Routes.LEGAL_COOKIES),
                DirectoryItem("Purchase & refund policy", Routes.LEGAL_PURCHASES),
                DirectoryItem("Data safety", Routes.LEGAL_DATA_SAFETY),
                DirectoryItem("Content rating", Routes.LEGAL_CONTENT_RATING),
                DirectoryItem("Attribution", Routes.LEGAL_ATTRIBUTION),
                DirectoryItem("Takedown requests", Routes.LEGAL_TAKEDOWN),
                DirectoryItem("Delete my account", Routes.LEGAL_DELETE_ACCOUNT),
            ),
        ),
    )

    val totalDestinations: Int get() = groups.sumOf { it.items.size }
}

/**
 * Stateful entry point: owns the search query so the content below stays pure.
 * [onNavigateRoute] receives a route id from [Routes] (e.g. `Routes.PYQS`).
 */
@Composable
fun NativeSitemapScreen(
    onNavigateRoute: (String) -> Unit,
    modifier: Modifier = Modifier,
) {
    var query by rememberSaveable { mutableStateOf("") }

    SiteDirectoryContent(
        groups = SiteDirectory.groups,
        query = query,
        onQueryChange = { query = it },
        onNavigate = onNavigateRoute,
        modifier = modifier,
    )
}

/** Stateless dashboard: everything it draws is passed in. */
@Composable
fun SiteDirectoryContent(
    groups: List<DirectoryGroup>,
    query: String,
    onQueryChange: (String) -> Unit,
    onNavigate: (String) -> Unit,
    modifier: Modifier = Modifier,
) {
    val strings = LocalStrings.current
    val trimmed = query.trim()
    val filtered = remember(groups, trimmed) {
        if (trimmed.isEmpty()) {
            groups
        } else {
            groups.mapNotNull { group ->
                val matches = group.items.filter { item ->
                    item.label.contains(trimmed, ignoreCase = true) ||
                        item.route.contains(trimmed, ignoreCase = true)
                }
                if (matches.isEmpty()) null else group.copy(items = matches)
            }
        }
    }
    val shown = filtered.sumOf { it.items.size }
    val total = groups.sumOf { it.items.size }

    Box(
        modifier = modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.surfaceContainerLowest),
        contentAlignment = Alignment.TopCenter,
    ) {
        LazyVerticalStaggeredGrid(
            columns = StaggeredGridCells.Adaptive(minSize = MinCardWidth),
            modifier = Modifier
                .widthIn(max = MaxContentWidth)
                .fillMaxSize(),
            contentPadding = PaddingValues(RnDesign.ScreenPadding),
            horizontalArrangement = Arrangement.spacedBy(RnDesign.SectionSpacing),
            verticalItemSpacing = RnDesign.SectionSpacing,
        ) {
            item(span = StaggeredGridItemSpan.FullLine, key = "header") {
                DirectoryHeader(
                    title = strings.siteDirectory,
                    total = total,
                    groupCount = groups.size,
                    shown = shown,
                    query = query,
                    onQueryChange = onQueryChange,
                )
            }

            if (filtered.isEmpty()) {
                item(span = StaggeredGridItemSpan.FullLine, key = "empty") {
                    Text(
                        text = strings.noResults,
                        style = MaterialTheme.typography.bodyMedium,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                        modifier = Modifier.padding(vertical = 24.dp),
                    )
                }
            }

            items(filtered, key = { it.title }) { group ->
                DirectoryGroupCard(group = group, onNavigate = onNavigate)
            }

            item(span = StaggeredGridItemSpan.FullLine, key = "spacer") {
                Spacer(Modifier.height(8.dp))
            }
        }
    }
}

@Composable
private fun DirectoryHeader(
    title: String,
    total: Int,
    groupCount: Int,
    shown: Int,
    query: String,
    onQueryChange: (String) -> Unit,
) {
    val scheme = MaterialTheme.colorScheme
    Column(modifier = Modifier.fillMaxWidth()) {
        Text(
            text = title,
            style = MaterialTheme.typography.headlineMedium,
            fontWeight = FontWeight.Bold,
            color = scheme.onSurface,
        )
        Text(
            text = if (shown == total) {
                "$total destinations \u2022 $groupCount groups"
            } else {
                "$shown of $total destinations \u2022 $groupCount groups"
            },
            style = MaterialTheme.typography.bodySmall,
            color = scheme.onSurfaceVariant,
            modifier = Modifier.padding(top = 2.dp),
        )
        OutlinedTextField(
            value = query,
            onValueChange = onQueryChange,
            modifier = Modifier
                .fillMaxWidth()
                .padding(top = 12.dp),
            singleLine = true,
            shape = CardShape,
            placeholder = {
                Text(
                    text = "Search screens or routes",
                    style = MaterialTheme.typography.bodySmall,
                )
            },
        )
    }
}

@Composable
private fun DirectoryGroupCard(
    group: DirectoryGroup,
    onNavigate: (String) -> Unit,
) {
    val scheme = MaterialTheme.colorScheme
    OutlinedCard(
        modifier = Modifier.fillMaxWidth(),
        shape = CardShape,
        colors = CardDefaults.outlinedCardColors(containerColor = scheme.surface),
    ) {
        Column(modifier = Modifier.padding(RnDesign.CardPadding)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Text(
                    text = group.title,
                    style = MaterialTheme.typography.titleMedium,
                    fontWeight = FontWeight.Bold,
                    color = scheme.onSurface,
                    modifier = Modifier.weight(1f),
                )
                CountPill(group.items.size)
            }
            Text(
                text = group.subtitle,
                style = MaterialTheme.typography.bodySmall,
                color = scheme.onSurfaceVariant,
                modifier = Modifier.padding(top = 2.dp),
            )
            HorizontalDivider(modifier = Modifier.padding(vertical = 10.dp))
            group.items.forEach { item ->
                DestinationRow(item = item, onNavigate = onNavigate)
            }
        }
    }
}

@Composable
private fun CountPill(count: Int) {
    Surface(
        shape = PillShape,
        color = MaterialTheme.colorScheme.surfaceVariant,
        contentColor = MaterialTheme.colorScheme.onSurfaceVariant,
    ) {
        Text(
            text = count.toString(),
            style = MaterialTheme.typography.labelSmall,
            fontWeight = FontWeight.SemiBold,
            modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp),
        )
    }
}

@Composable
private fun RouteBadge(path: String) {
    Surface(
        shape = PillShape,
        color = MaterialTheme.colorScheme.secondaryContainer,
        contentColor = MaterialTheme.colorScheme.onSecondaryContainer,
    ) {
        Text(
            text = path,
            style = MaterialTheme.typography.labelSmall,
            fontFamily = FontFamily.Monospace,
            modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp),
        )
    }
}

@Composable
private fun DestinationRow(
    item: DirectoryItem,
    onNavigate: (String) -> Unit,
) {
    val scheme = MaterialTheme.colorScheme
    val interaction = remember { MutableInteractionSource() }
    val hovered by interaction.collectIsHoveredAsState()

    Surface(
        onClick = { onNavigate(item.route) },
        modifier = Modifier.fillMaxWidth(),
        shape = RowShape,
        color = if (hovered) scheme.surfaceVariant.copy(alpha = 0.6f) else Color.Transparent,
        contentColor = scheme.onSurface,
        interactionSource = interaction,
    ) {
        Row(
            modifier = Modifier.padding(horizontal = 8.dp, vertical = 8.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Text(
                text = item.label,
                style = MaterialTheme.typography.bodyMedium,
                modifier = Modifier.weight(1f),
            )
            RouteBadge(item.path)
        }
    }
}

/* ────────────────────────────────────────────────────────────────────────────
 * Previews
 *
 * The content composable is stateless, so each state is previewable without a
 * NavHost: a phone width (single column), a desktop width (the 1200.dp cap and
 * the adaptive grid in action) and a filtered state.
 * ──────────────────────────────────────────────────────────────────────────── */

@Preview(name = "Directory · phone", showBackground = true, widthDp = 400, heightDp = 900)
@Composable
private fun PreviewSiteDirectoryPhone() {
    MaterialTheme {
        SiteDirectoryContent(
            groups = SiteDirectory.groups,
            query = "",
            onQueryChange = {},
            onNavigate = {},
        )
    }
}

@Preview(name = "Directory · desktop", showBackground = true, widthDp = 1400, heightDp = 900)
@Composable
private fun PreviewSiteDirectoryDesktop() {
    MaterialTheme {
        SiteDirectoryContent(
            groups = SiteDirectory.groups,
            query = "",
            onQueryChange = {},
            onNavigate = {},
        )
    }
}

@Preview(name = "Directory · filtered", showBackground = true, widthDp = 400, heightDp = 700)
@Composable
private fun PreviewSiteDirectoryFiltered() {
    MaterialTheme {
        SiteDirectoryContent(
            groups = SiteDirectory.groups,
            query = "legal",
            onQueryChange = {},
            onNavigate = {},
        )
    }
}

@Preview(name = "Directory · no results", showBackground = true, widthDp = 400, heightDp = 500)
@Composable
private fun PreviewSiteDirectoryEmpty() {
    MaterialTheme {
        SiteDirectoryContent(
            groups = SiteDirectory.groups,
            query = "zzzz",
            onQueryChange = {},
            onNavigate = {},
        )
    }
}
