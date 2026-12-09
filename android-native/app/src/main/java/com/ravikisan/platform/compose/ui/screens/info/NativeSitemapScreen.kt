package com.ravikisan.platform.compose.ui.screens.info

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.ravikisan.platform.compose.core.i18n.LocalStrings
import com.ravikisan.platform.compose.navigation.Routes

/**
 * Native Site Directory (Phase B of docs/native-webview-retirement-plan.md).
 *
 * Replaces the `/sitemap-page` WebView. The website's version is generated from
 * the *web* route index; the app's directory lists the *app* routes, which is
 * what a user holding the phone can actually open — every row here navigates
 * inside the app, and nothing here needs the network.
 *
 * Every route below is a static route that exists in `RnNavHost`. Routes with
 * path parameters (`study/{unitId}`, `quiz/{quizId}`, …) are deliberately not
 * listed: they cannot be opened without an argument.
 */
private data class DirectoryEntry(val label: String, val route: String)

private data class DirectoryGroup(
    val title: String,
    val note: String,
    val entries: List<DirectoryEntry>,
)

private fun e(label: String, route: String) = DirectoryEntry(label, route)

private val DIRECTORY: List<DirectoryGroup> = listOf(
    DirectoryGroup(
        title = "Study",
        note = "The curriculum library, practice and revision.",
        entries = listOf(
            e("Home", Routes.HOME),
            e("Learn", Routes.LEARN),
            e("Subjects", Routes.SUBJECTS),
            e("Official syllabus", Routes.OFFICIAL_SYLLABUS),
            e("Past questions (PYQs)", Routes.PYQS),
            e("Notes archive", Routes.NOTES_ARCHIVE),
            e("Lessons", Routes.LESSONS),
            e("Labs", Routes.LAB),
            e("Theorems", Routes.THEOREMS),
            e("Revision", Routes.REVISION),
            e("Spaced repetition", Routes.SRS),
            e("Planner", Routes.PLANNER),
            e("Schedule", Routes.SCHEDULE),
            e("Practice", Routes.PRACTICE),
            e("Mock exams", Routes.MOCK_EXAMS),
            e("Exams", Routes.EXAMS),
            e("Quiz bank", Routes.QUIZ_BANK),
            e("PDF library", Routes.PDFS),
            e("Legend", Routes.LEGEND),
            e("Loksewa", Routes.LOKSEWA),
            e("World knowledge", Routes.WORLD_KNOWLEDGE),
            e("Periodic table", Routes.PERIODIC_TABLE),
            e("Ad-P table", Routes.AD_P_TABLE),
        ),
    ),
    DirectoryGroup(
        title = "AI",
        note = "Veer, the subject classrooms and the study tools.",
        entries = listOf(
            e("AI tools", Routes.AI_TOOLS),
            e("Veer tutor", Routes.AI_TUTOR),
            e("Tutor console", Routes.AI_TUTOR_CONSOLE),
            e("Subject classrooms", Routes.AI_SUBJECTS),
            e("Deep dive", Routes.AI_DEEP_DIVE),
            e("Math solver", Routes.AI_MATH),
            e("Diagram studio", Routes.AI_DIAGRAMS),
            e("AI search", Routes.AI_SEARCH),
            e("AI workspace", Routes.AI_WORKSPACE),
            e("AI quiz", Routes.AI_QUIZ),
            e("AI history", Routes.AI_HISTORY),
            e("Nepali chat", Routes.CHAT_NEPALI),
            e("Grammar chat", Routes.CHAT_GRAMMAR),
        ),
    ),
    DirectoryGroup(
        title = "Progress",
        note = "What you have done and what comes next.",
        entries = listOf(
            e("Dashboard", Routes.DASHBOARD),
            e("Progress", Routes.PROGRESS),
            e("Analytics", Routes.ANALYTICS),
            e("Streaks", Routes.STREAKS),
            e("Goals", Routes.GOALS),
            e("Levels", Routes.LEVELS),
            e("Leaderboard", Routes.LEADERBOARD),
            e("Report card", Routes.REPORT_CARD),
            e("Achievements", Routes.ACHIEVEMENTS),
            e("Certificates", Routes.CERTIFICATES),
            e("Bookmarks", Routes.BOOKMARKS),
            e("My notes", Routes.MY_NOTES),
            e("Downloads", Routes.DOWNLOADS),
        ),
    ),
    DirectoryGroup(
        title = "Account",
        note = "Your profile, plan and settings.",
        entries = listOf(
            e("Profile", Routes.PROFILE),
            e("Edit profile", Routes.PROFILE_EDIT),
            e("Settings", Routes.SETTINGS),
            e("Notifications", Routes.NOTIFICATIONS),
            e("Plans & pricing", Routes.PLANS),
            e("Billing", Routes.BILLING),
            e("Credits", Routes.CREDITS),
            e("Referrals", Routes.REFERRALS),
            e("Feedback", Routes.FEEDBACK),
        ),
    ),
    DirectoryGroup(
        title = "Information",
        note = "How the platform works and how to reach a person.",
        entries = listOf(
            e("About", Routes.ABOUT),
            e("Features", Routes.FEATURES),
            e("How it works", Routes.HOW_IT_WORKS),
            e("What it has", Routes.WHAT_IT_HAS),
            e("For schools", Routes.SCHOOL),
            e("For teachers", Routes.TEACHERS),
            e("For parents", Routes.PARENTS),
            e("Help Center", Routes.HELP),
            e("Contact", Routes.CONTACT),
            e("Site map", Routes.SITEMAP_PAGE),
            e("Site index", Routes.SITE_INDEX),
            e("Changelog", Routes.CHANGELOG),
            e("Status", Routes.STATUS),
            e("Journal", Routes.JOURNAL),
            e("Announcements", Routes.ANNOUNCEMENTS),
            e("Notice board", Routes.NOTICE),
            e("Official sources", Routes.OFFICIAL_SOURCES),
            e("CEE entrance", Routes.CEE_ENTRANCE),
            e("IOE entrance", Routes.IOE_ENTRANCE),
        ),
    ),
    DirectoryGroup(
        title = "Legal",
        note = "Policies that apply to your account and your data.",
        entries = listOf(
            e("Privacy policy", Routes.LEGAL_PRIVACY),
            e("Terms of service", Routes.LEGAL_TERMS),
            e("Cookie & session policy", Routes.LEGAL_COOKIES),
            e("Purchase & refund policy", Routes.LEGAL_PURCHASES),
            e("Data safety", Routes.LEGAL_DATA_SAFETY),
            e("Content rating", Routes.LEGAL_CONTENT_RATING),
            e("Attribution", Routes.LEGAL_ATTRIBUTION),
            e("Takedown requests", Routes.LEGAL_TAKEDOWN),
            e("Delete my account", Routes.LEGAL_DELETE_ACCOUNT),
        ),
    ),
)

@Composable
fun NativeSitemapScreen(
    onNavigateRoute: (String) -> Unit,
    modifier: Modifier = Modifier,
) {
    val strings = LocalStrings.current
    val total = DIRECTORY.sumOf { it.entries.size }

    LazyColumn(
        modifier = modifier.fillMaxSize(),
        contentPadding = PaddingValues(horizontal = 16.dp, vertical = 16.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp),
    ) {
        item {
            Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                Text(
                    strings.siteDirectory,
                    style = MaterialTheme.typography.headlineSmall,
                    fontWeight = FontWeight.Bold,
                )
                Text(
                    "Every screen in the app, grouped in one plain directory. " +
                        "$total destinations · ${DIRECTORY.size} groups.",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
        }

        DIRECTORY.forEach { group ->
            item(key = "h-${group.title}") {
                Column(
                    modifier = Modifier.padding(top = 6.dp),
                    verticalArrangement = Arrangement.spacedBy(2.dp),
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Text(
                            group.title,
                            style = MaterialTheme.typography.titleMedium,
                            fontWeight = FontWeight.Bold,
                        )
                        Text(
                            group.entries.size.toString(),
                            style = MaterialTheme.typography.labelSmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                    }
                    Text(
                        group.note,
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                }
            }
            items(group.entries, key = { "${group.title}-${it.route}" }) { entry ->
                Box(
                    Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(10.dp))
                        .background(MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.35f))
                        .clickable { onNavigateRoute(entry.route) }
                        .padding(horizontal = 12.dp, vertical = 10.dp),
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                    ) {
                        Text(
                            entry.label,
                            style = MaterialTheme.typography.bodyMedium,
                            modifier = Modifier.weight(1f),
                        )
                        Text(
                            "/${entry.route}",
                            style = MaterialTheme.typography.labelSmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                    }
                }
            }
        }
    }
}
