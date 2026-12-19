package com.ravikisan.platform.compose.ui.screens.info

import androidx.compose.foundation.background
import androidx.compose.foundation.horizontalScroll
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
import androidx.compose.foundation.rememberScrollState
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.FilterChip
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
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.dp
import com.ravikisan.platform.compose.core.design.RnDesign
import com.ravikisan.platform.compose.core.i18n.LocalStrings
import com.ravikisan.platform.compose.navigation.Routes

/**
 * Native All Study Tools & Directory — a responsive Material 3 launcher
 * organizing every real openable study hub, lab, exam bank, AI tool, knowledge
 * guide, progress tracker, community page, account screen, and (for owners)
 * operational console into clear education categories.
 */

private val MaxContentWidth = RnDesign.GridMaxWidth
private val MinCardWidth = RnDesign.GridMinCell
private val CardShape = RnDesign.CardShape
private val RowShape = RnDesign.RowShape
private val PillShape = RnDesign.PillShape

/** One navigable app screen. [path] is normalized to always start with a single `/`. */
data class DirectoryItem(
    val label: String,
    val route: String,
    val summary: String = "",
) {
    val path: String get() = if (route.startsWith("/")) route else "/$route"
}

/** A themed cluster of study destinations, e.g. "STEM Labs & Visual Study". */
data class DirectoryGroup(
    val title: String,
    val subtitle: String,
    val items: List<DirectoryItem>,
    val ownerOnly: Boolean = false,
)

/**
 * Complete classified launcher for all openable platform destinations across
 * 9 education-focused categories (8 student-facing + 1 owner-only).
 */
object SiteDirectory {

    val groups: List<DirectoryGroup> = listOf(
        DirectoryGroup(
            title = "Classes & Curriculum",
            subtitle = "Grade 6–12 subject hubs, official syllabus, lessons, notes and practicals.",
            items = listOf(
                DirectoryItem("Home", Routes.HOME, "Your main study desk"),
                DirectoryItem("Learn", Routes.LEARN, "Browse curriculum tracks and units"),
                DirectoryItem("All Subjects", Routes.SUBJECTS, "Jump across science, math and languages"),
                DirectoryItem("Class 6 Notes", "/class-6-notes", "Nepali, English, Math, Science & Social"),
                DirectoryItem("Class 7 Notes", "/class-7-notes", "Nepali, English, Math, Science & Social"),
                DirectoryItem("Class 8 Notes", "/class-8-notes", "BLE exam subjects and chapters"),
                DirectoryItem("Class 9 Notes", "/class-9-notes", "Core Class 9 textbooks and chapters"),
                DirectoryItem("Class 10 Notes", "/class-10-notes", "SEE preparation subjects and units"),
                DirectoryItem("Class 11 Notes", "/class-11-notes", "NEB XI Physics, Chem, Bio, Math, Eng & Nep"),
                DirectoryItem("Class 12 Notes", "/class-12-notes", "NEB XII Science & language subjects"),
                DirectoryItem("Official Syllabus", Routes.OFFICIAL_SYLLABUS, "Book-ordered CDC/NEB units & topics"),
                DirectoryItem("Notes Archive", Routes.NOTES_ARCHIVE, "Searchable archive of structured notes"),
                DirectoryItem("Note Library", Routes.NOTE_LIBRARY, "Browse curated subject note collections"),
                DirectoryItem("Lessons", Routes.LESSONS, "Step-by-step guided study lessons"),
                DirectoryItem("Practicals", "/practical", "Lab experiments, observations & viva"),
                DirectoryItem("Legend Notes", Routes.LEGEND, "Deep-dive master guides per subject"),
                DirectoryItem("Search", "/search", "Find topics, formulas, notes & questions"),
            ),
        ),
        DirectoryGroup(
            title = "Exams & Practice",
            subtitle = "NEB boards, CEE/IOE entrances, mock papers, past questions and quizzes.",
            items = listOf(
                DirectoryItem("NEB Exams", "/exams/neb", "Board prep, model sets and blueprints"),
                DirectoryItem("CEE Entrance", Routes.CEE_ENTRANCE, "Medical entrance MCQs and guides"),
                DirectoryItem("IOE Entrance", Routes.IOE_ENTRANCE, "Engineering entrance prep and practice"),
                DirectoryItem("Exams Hub", Routes.EXAMS, "All exam tracks in one place"),
                DirectoryItem("Mock Exams", Routes.MOCK_EXAMS, "Timed full-length practice papers"),
                DirectoryItem("Past Questions (PYQs)", Routes.PYQS, "Solved previous-year board questions"),
                DirectoryItem("Practice Hub", Routes.PRACTICE, "Topic-wise drills and active recall"),
                DirectoryItem("Practice History", "/practice/history", "Review past practice attempts"),
                DirectoryItem("Quiz Bank", Routes.QUIZ_BANK, "Curated MCQs across subjects"),
                DirectoryItem("AI Quiz History", "/ai-quiz/history", "Saved scores and explanations"),
                DirectoryItem("Exam Countdown", "/exam-countdown", "Days left to your target exam"),
            ),
        ),
        DirectoryGroup(
            title = "STEM Labs & Visual Study",
            subtitle = "3D models, interactive labs, mindmaps, graphs, formulas, proofs and PDFs.",
            items = listOf(
                DirectoryItem("Interactive Labs", Routes.LAB, "Virtual experiments and simulations"),
                DirectoryItem("3D Lab", "/lab/3d", "Explore interactive 3D scientific models"),
                DirectoryItem("Bio 3D Organelles", "/lab/bio-3d-organelles", "Inspect cell organelles in 3D"),
                DirectoryItem("Lab Theory", "/lab/theory", "Principles behind each experiment"),
                DirectoryItem("Mindmaps", "/mindmap", "Visual chapter trees and connections"),
                DirectoryItem("Mind Studio", "/mind-studio", "Build and explore custom concept maps"),
                DirectoryItem("Science Graph Bank", "/science-graph-bank", "Standard physics, chem & math graphs"),
                DirectoryItem("Graphs", "/graphs", "Plot and analyze key curves"),
                DirectoryItem("Formulas", "/formulas", "Quick-reference equation sheets"),
                DirectoryItem("Derivations", "/derivations", "Step-by-step NEB proof walkthroughs"),
                DirectoryItem("Theorems", Routes.THEOREMS, "Essential math & physics theorems"),
                DirectoryItem("Periodic Table", Routes.PERIODIC_TABLE, "Interactive element trends & data"),
                DirectoryItem("Ad-P Table", Routes.AD_P_TABLE, "Advanced periodic reference table"),
                DirectoryItem("Physics XI Resources", "/resources/physics-xi", "Class 11 physics handouts & banks"),
                DirectoryItem("Mathematics XI Resources", "/resources/mathematics-xi", "Class 11 math handouts & banks"),
                DirectoryItem("Resources Hub", "/resources", "All textbooks, guides and banks"),
                DirectoryItem("PDF Library", Routes.PDFS, "Downloadable and viewable PDFs"),
            ),
        ),
        DirectoryGroup(
            title = "AI Study Studio",
            subtitle = "Veer tutor, subject classrooms, solvers, diagram studio and chat history.",
            items = listOf(
                DirectoryItem("AI Tools Hub", Routes.AI_TOOLS, "All AI study companions"),
                DirectoryItem("Veer Tutor", Routes.AI_TUTOR, "Streaming tutor with study widgets"),
                DirectoryItem("Tutor Console", Routes.AI_TUTOR_CONSOLE, "Guided study sessions with Veer"),
                DirectoryItem("Subject Classrooms", Routes.AI_SUBJECTS, "Focused AI rooms per subject"),
                DirectoryItem("Math Solver", Routes.AI_MATH, "Step-by-step numerical & equation help"),
                DirectoryItem("Deep Dive", Routes.AI_DEEP_DIVE, "Long-form concept mastery breakdowns"),
                DirectoryItem("Diagram Studio", Routes.AI_DIAGRAMS, "Generate labeled study schematics"),
                DirectoryItem("AI Search", Routes.AI_SEARCH, "Ask across your syllabus corpus"),
                DirectoryItem("AI Workspace", Routes.AI_WORKSPACE, "Multi-turn problem solving canvas"),
                DirectoryItem("AI Quiz", Routes.AI_QUIZ, "Generate instant MCQ sets"),
                DirectoryItem("AI History", Routes.AI_HISTORY, "Revisit saved Veer conversations"),
                DirectoryItem("Nepali Chat", Routes.CHAT_NEPALI, "Practice Nepali essays & answers"),
                DirectoryItem("Grammar Chat", Routes.CHAT_GRAMMAR, "English grammar coaching & checks"),
            ),
        ),
        DirectoryGroup(
            title = "Knowledge, Languages & GK",
            subtitle = "Subject mastery packs, language skills, Loksewa prep and world affairs.",
            items = listOf(
                DirectoryItem("Knowledge Hub", "/knowledge", "Cross-subject reference encyclopaedia"),
                DirectoryItem("Knowledge Pro", "/knowledge/pro", "Advanced problem & concept packs"),
                DirectoryItem("Numerical Physics", "/knowledge/numerical-physics", "Solved numerical patterns & tips"),
                DirectoryItem("Numerical Chemistry", "/knowledge/numerical-chemistry", "Stoichiometry, equilibrium & kinetics"),
                DirectoryItem("Biology Diagrams", "/knowledge/biology-diagrams", "Labeled diagrams for board exams"),
                DirectoryItem("English Grammar", "/knowledge/grammar", "Rules, examples and board drills"),
                DirectoryItem("Writing Skills", "/knowledge/writing", "Essays, letters, reports & reviews"),
                DirectoryItem("Nepali Byakaran", "/knowledge/byakaran", "नेपाली व्याकरण र लेखन अभ्यास"),
                DirectoryItem("Analytical Geometry", "/knowledge/analytical-geometry", "Lines, circles, conics & proofs"),
                DirectoryItem("Loksewa Hub", Routes.LOKSEWA, "Public service exam preparation"),
                DirectoryItem("Geography of Nepal", "/loksewa/geography-of-nepal", "Physical, political & resource map"),
                DirectoryItem("History of Nepal", "/loksewa/history", "Key eras, events and dates"),
                DirectoryItem("Environment & Science", "/loksewa/environment", "Ecology, climate and conservation"),
                DirectoryItem("World Knowledge", Routes.WORLD_KNOWLEDGE, "Global GK and awareness hub"),
                DirectoryItem("General Knowledge", "/world-knowledge/general-knowledge", "Core facts across disciplines"),
                DirectoryItem("Current Affairs", "/world-knowledge/current-affairs", "Recent national & global updates"),
                DirectoryItem("Global Topics", "/world-knowledge/global-topics", "International orgs, treaties & trends"),
            ),
        ),
        DirectoryGroup(
            title = "Study Habits & Progress",
            subtitle = "Track mastery, schedule sessions, review flashcards and keep your notes.",
            items = listOf(
                DirectoryItem("Dashboard", Routes.DASHBOARD, "Today's goals and next best task"),
                DirectoryItem("Progress", Routes.PROGRESS, "Unit completion and study stats"),
                DirectoryItem("Report Card", Routes.REPORT_CARD, "Subject-wise performance summary"),
                DirectoryItem("Analytics", Routes.ANALYTICS, "Accuracy trends and weak topics"),
                DirectoryItem("Study Planner", Routes.PLANNER, "Weekly plans tailored to your exam"),
                DirectoryItem("Schedule", Routes.SCHEDULE, "Daily timetable and sessions"),
                DirectoryItem("Goals", Routes.GOALS, "Set targets and study milestones"),
                DirectoryItem("Spaced Repetition (SRS)", Routes.SRS, "Flashcards scheduled for retention"),
                DirectoryItem("Review & Revision", Routes.REVISION, "Quick recap lists before exams"),
                DirectoryItem("My Notes", Routes.MY_NOTES, "Personal notes with enhancer & voice"),
                DirectoryItem("Study Journal", Routes.JOURNAL, "Daily reflection and logs"),
                DirectoryItem("Bookmarks", Routes.BOOKMARKS, "Saved notes, formulas & questions"),
                DirectoryItem("Streaks", Routes.STREAKS, "Daily consistency tracker"),
                DirectoryItem("Levels", Routes.LEVELS, "XP tiers and scholar ranks"),
                DirectoryItem("Achievements", Routes.ACHIEVEMENTS, "Earned badges and milestones"),
                DirectoryItem("Leaderboard", Routes.LEADERBOARD, "See top learners across topics"),
                DirectoryItem("Certificates", Routes.CERTIFICATES, "Download earned certificates"),
                DirectoryItem("Offline Downloads", Routes.DOWNLOADS, "Study packs stored on this device"),
            ),
        ),
        DirectoryGroup(
            title = "Community & Updates",
            subtitle = "Peer discussions, NEB announcements, blog guides and platform status.",
            items = listOf(
                DirectoryItem("Community", "/community", "Ask doubts and learn with peers"),
                DirectoryItem("Study Profiles", "/users", "Browse learners and contributors"),
                DirectoryItem("Announcements", Routes.ANNOUNCEMENTS, "Important platform updates"),
                DirectoryItem("Notice Board", Routes.NOTICE, "Current exam and app notices"),
                DirectoryItem("NEB Updates", "/neb-updates", "Latest board schedules & news"),
                DirectoryItem("Blog", "/blog", "Study strategies and walkthroughs"),
                DirectoryItem("Changelog", Routes.CHANGELOG, "What changed in recent releases"),
                DirectoryItem("System Status", Routes.STATUS, "Live health of app services"),
            ),
        ),
        DirectoryGroup(
            title = "Account, Info & Legal",
            subtitle = "Profile, security, plans, support, platform guides and policies.",
            items = listOf(
                DirectoryItem("Profile", Routes.PROFILE, "Overview, progress, week & BS calendar"),
                DirectoryItem("Edit Profile", Routes.PROFILE_EDIT, "Name, bio, photo and banner"),
                DirectoryItem("Change Password", "/change-password", "Update your account password"),
                DirectoryItem("Settings", Routes.SETTINGS, "Theme, language, alerts & navigation"),
                DirectoryItem("Notifications", Routes.NOTIFICATIONS, "Reminders and activity alerts"),
                DirectoryItem("Onboarding", "/onboarding", "Update class and study goals"),
                DirectoryItem("Plans & Pricing", Routes.PLANS, "Compare Member, Plus and Pro"),
                DirectoryItem("Billing", Routes.BILLING, "Plan receipts and transactions"),
                DirectoryItem("Sparks Wallet", Routes.CREDITS, "AI spark balance and history"),
                DirectoryItem("Referrals", Routes.REFERRALS, "Invite friends to earn sparks"),
                DirectoryItem("Feedback", Routes.FEEDBACK, "Report bugs or suggest features"),
                DirectoryItem("Help Center", Routes.HELP, "FAQs and how-to guides"),
                DirectoryItem("Contact", Routes.CONTACT, "Reach the Verner support team"),
                DirectoryItem("About", Routes.ABOUT, "Our mission and team"),
                DirectoryItem("Features", Routes.FEATURES, "Tour everything Verner includes"),
                DirectoryItem("How It Works", Routes.HOW_IT_WORKS, "How notes, AI and practice connect"),
                DirectoryItem("What It Has", Routes.WHAT_IT_HAS, "Full curriculum coverage list"),
                DirectoryItem("For Schools", Routes.SCHOOL, "Using Verner in classrooms"),
                DirectoryItem("For Teachers", Routes.TEACHERS, "Resources for educators"),
                DirectoryItem("For Parents", Routes.PARENTS, "Supporting students at home"),
                DirectoryItem("Official Sources", Routes.OFFICIAL_SOURCES, "NEB, CDC & MoEST attributions"),
                DirectoryItem("Everything Index", Routes.SITE_INDEX, "Live backend index of content"),
                DirectoryItem("All Study Tools", Routes.SITEMAP_PAGE, "This categorized launcher"),
                DirectoryItem("Privacy Policy", Routes.LEGAL_PRIVACY, "How your data is protected"),
                DirectoryItem("Terms of Service", Routes.LEGAL_TERMS, "Platform usage terms"),
                DirectoryItem("Cookie & Session Policy", Routes.LEGAL_COOKIES, "Session and storage details"),
                DirectoryItem("Purchase & Refund Policy", Routes.LEGAL_PURCHASES, "Billing and refund rules"),
                DirectoryItem("Data Safety", Routes.LEGAL_DATA_SAFETY, "What is stored and why"),
                DirectoryItem("Content Rating", Routes.LEGAL_CONTENT_RATING, "Age-appropriate educational content"),
                DirectoryItem("Attribution", Routes.LEGAL_ATTRIBUTION, "Open and public credits"),
                DirectoryItem("Takedown Requests", Routes.LEGAL_TAKEDOWN, "Report copyright or errors"),
                DirectoryItem("Delete My Account", Routes.LEGAL_DELETE_ACCOUNT, "Account and data deletion"),
            ),
        ),
        DirectoryGroup(
            title = "Owner & Operations",
            subtitle = "Internal controls, user approvals, flags and multi-AI arena (owner only).",
            ownerOnly = true,
            items = listOf(
                DirectoryItem("Controller", "/controller", "Health, content stats & runtime controls"),
                DirectoryItem("Owner Console", "/owner", "Command center for owners"),
                DirectoryItem("User Management", "/owner/users", "Roles, plans and account access"),
                DirectoryItem("Upgrade Approvals", "/owner/premium", "Review pending plan upgrades"),
                DirectoryItem("Admin & Feature Flags", "/admin", "Operational toggles and moderation"),
                DirectoryItem("Quad AI Arena", "/ai/quad", "Compare multiple AI responses side by side"),
            ),
        ),
    )

    fun groupsFor(isOwner: Boolean): List<DirectoryGroup> =
        groups.filter { isOwner || !it.ownerOnly }

    val totalDestinations: Int get() = groups.sumOf { it.items.size }
}

/**
 * Stateful entry point: owns the search query and selected category chip.
 * [onNavigateRoute] receives either a route id from [Routes] or a web path `/...`.
 */
@Composable
fun NativeSitemapScreen(
    onNavigateRoute: (String) -> Unit,
    isOwner: Boolean = false,
    modifier: Modifier = Modifier,
) {
    var query by rememberSaveable { mutableStateOf("") }
    var selectedCategory by rememberSaveable { mutableStateOf<String?>(null) }
    val visibleGroups = remember(isOwner) { SiteDirectory.groupsFor(isOwner) }

    SiteDirectoryContent(
        groups = visibleGroups,
        query = query,
        onQueryChange = { query = it },
        selectedCategory = selectedCategory,
        onSelectCategory = { selectedCategory = it },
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
    selectedCategory: String? = null,
    onSelectCategory: (String?) -> Unit = {},
    modifier: Modifier = Modifier,
) {
    val strings = LocalStrings.current
    val trimmed = query.trim()
    val filtered = remember(groups, trimmed, selectedCategory) {
        val scoped = if (selectedCategory == null) groups else groups.filter { it.title == selectedCategory }
        if (trimmed.isEmpty()) {
            scoped
        } else {
            scoped.mapNotNull { group ->
                val matches = group.items.filter { item ->
                    item.label.contains(trimmed, ignoreCase = true) ||
                        item.summary.contains(trimmed, ignoreCase = true) ||
                        item.route.contains(trimmed, ignoreCase = true) ||
                        group.title.contains(trimmed, ignoreCase = true)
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
                    groups = groups,
                    selectedCategory = selectedCategory,
                    onSelectCategory = onSelectCategory,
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
    groups: List<DirectoryGroup>,
    selectedCategory: String?,
    onSelectCategory: (String?) -> Unit,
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
                "$total study tools & pages \u2022 $groupCount categories"
            } else {
                "$shown of $total study tools & pages \u2022 $groupCount categories"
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
                    text = "Search classes, labs, exams, AI tools or routes",
                    style = MaterialTheme.typography.bodySmall,
                )
            },
        )
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .horizontalScroll(rememberScrollState())
                .padding(top = 10.dp),
            horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            FilterChip(
                selected = selectedCategory == null,
                onClick = { onSelectCategory(null) },
                label = { Text("All ($total)") },
            )
            groups.forEach { group ->
                FilterChip(
                    selected = selectedCategory == group.title,
                    onClick = {
                        onSelectCategory(if (selectedCategory == group.title) null else group.title)
                    },
                    label = { Text("${group.title} (${group.items.size})") },
                )
            }
        }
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
            maxLines = 1,
            overflow = TextOverflow.Ellipsis,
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
            horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = item.label,
                    style = MaterialTheme.typography.bodyMedium,
                    fontWeight = FontWeight.Medium,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                )
                if (item.summary.isNotBlank()) {
                    Text(
                        text = item.summary,
                        style = MaterialTheme.typography.bodySmall,
                        color = scheme.onSurfaceVariant,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis,
                    )
                }
            }
            RouteBadge(item.path)
        }
    }
}

/* ────────────────────────────────────────────────────────────────────────────
 * Previews
 * ──────────────────────────────────────────────────────────────────────────── */

@Preview(name = "Directory · phone", showBackground = true, widthDp = 400, heightDp = 900)
@Composable
private fun PreviewSiteDirectoryPhone() {
    MaterialTheme {
        SiteDirectoryContent(
            groups = SiteDirectory.groupsFor(isOwner = false),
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
            groups = SiteDirectory.groupsFor(isOwner = true),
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
            groups = SiteDirectory.groupsFor(isOwner = false),
            query = "lab",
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
            groups = SiteDirectory.groupsFor(isOwner = false),
            query = "zzzz",
            onQueryChange = {},
            onNavigate = {},
        )
    }
}
