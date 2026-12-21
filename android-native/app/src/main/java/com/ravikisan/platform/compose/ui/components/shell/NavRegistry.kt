package com.ravikisan.platform.compose.ui.components.shell

import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AdminPanelSettings
import androidx.compose.material.icons.filled.Assessment
import androidx.compose.material.icons.filled.Assignment
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material.icons.filled.Badge
import androidx.compose.material.icons.filled.Calculate
import androidx.compose.material.icons.filled.CalendarMonth
import androidx.compose.material.icons.filled.Campaign
import androidx.compose.material.icons.filled.ChatBubble
import androidx.compose.material.icons.filled.Download
import androidx.compose.material.icons.filled.Draw
import androidx.compose.material.icons.filled.EditNote
import androidx.compose.material.icons.filled.Engineering
import androidx.compose.material.icons.filled.Event
import androidx.compose.material.icons.filled.Flag
import androidx.compose.material.icons.filled.FolderOpen
import androidx.compose.material.icons.filled.Forum
import androidx.compose.material.icons.filled.Functions
import androidx.compose.material.icons.filled.Groups
import androidx.compose.material.icons.filled.Help
import androidx.compose.material.icons.filled.HistoryEdu
import androidx.compose.material.icons.filled.Home
import androidx.compose.material.icons.filled.Person
import androidx.compose.material.icons.filled.Insights
import androidx.compose.material.icons.filled.LibraryBooks
import androidx.compose.material.icons.filled.LocalFireDepartment
import androidx.compose.material.icons.filled.MedicalServices
import androidx.compose.material.icons.filled.MenuBook
import androidx.compose.material.icons.filled.NoteAlt
import androidx.compose.material.icons.filled.Payments
import androidx.compose.material.icons.filled.PictureAsPdf
import androidx.compose.material.icons.filled.Psychology
import androidx.compose.material.icons.filled.Quiz
import androidx.compose.material.icons.filled.Repeat
import androidx.compose.material.icons.filled.School
import androidx.compose.material.icons.filled.Science
import androidx.compose.material.icons.filled.Search
import androidx.compose.material.icons.filled.Settings
import androidx.compose.material.icons.filled.Share
import androidx.compose.material.icons.filled.ShowChart
import androidx.compose.material.icons.filled.SmartToy
import androidx.compose.material.icons.filled.SpaceDashboard
import androidx.compose.material.icons.filled.TableChart
import androidx.compose.material.icons.filled.TrendingUp
import androidx.compose.ui.graphics.vector.ImageVector
import com.ravikisan.platform.compose.ui.screens.study.StudyAccessLevel
import com.ravikisan.platform.compose.ui.screens.study.StudyAccessLevel.GUEST
import com.ravikisan.platform.compose.ui.screens.study.StudyAccessLevel.MEMBER
import com.ravikisan.platform.compose.ui.screens.study.StudyAccessLevel.OWNER
import com.ravikisan.platform.compose.ui.screens.study.StudyAccessLevel.PLUS
import com.ravikisan.platform.compose.ui.screens.study.StudyAccessLevel.PRO

/**
 * Port of the website navigation registries the home desk + app frame consume:
 *
 *  • `frontend/lib/core/sections.ts`  (SECTIONS — the "Open for you" rail and
 *    the home-sections "Study sections" rail: id/title/description/minTier/href);
 *  • `frontend/lib/core/navigation.ts` (APP_TABS).
 *
 * Same rows, same tiers, same hrefs — the rails can never drift from the web.
 * The owner console row (`owner-console`, owner rung) is included: its href
 * `/owner` resolves to the native owner screens behind OwnerGate.
 */

data class NavSection(
    val id: String,
    val title: String,
    val description: String,
    val href: String,
    val minTier: StudyAccessLevel,
    val icon: ImageVector,
)

/** `sections.ts` SECTIONS, in website order. */
val HOME_SECTIONS: List<NavSection> = listOf(
    NavSection("guest-home-chat", "Chat with AI", "Home chat widget — Veer answers in the visitor bubbles.", "/", GUEST, Icons.Filled.ChatBubble),
    NavSection("visuals-mindmaps", "Visuals & Mindmaps", "HD visuals, concept maps and legend sheets..", "/mindmap", PLUS, Icons.Filled.Science),
    NavSection("ad-p-table", "Ad P Table", "The 118-element Ad P table and CEE entrance hub..", "/ad-p-table", PLUS, Icons.Filled.TableChart),
    NavSection("labs-3d", "3D Labs & Videos", "Interactive labs across physics, chemistry, biology and math..", "/lab", PLUS, Icons.Filled.Science),
    NavSection("ai-quiz", "AI Quiz", "Adaptive quizzes..", "/ai-quiz", PLUS, Icons.Filled.Quiz),
    NavSection("veer-chat", "Veer AI Chat", "Study, Nepali, and Grammar consoles.", "/chat", PLUS, Icons.Filled.SmartToy),
    NavSection("veer-studio", "Veer Studio", "Math, diagrams, deep-dive, search, and the tutor console..", "/ai", PLUS, Icons.Filled.AutoAwesome),
    NavSection("community-feed", "Community", "The public study board — ask, answer, and read bot replies.", "/ai/community", GUEST, Icons.Filled.Forum),
    NavSection("veer-math", "Veer Math Solver", "Step-by-step calculus, algebra and formula derivations solver.", "/ai/math", PLUS, Icons.Filled.Calculate),
    NavSection("veer-deep-dive", "Detail", "Syllabus breakdowns, conceptual visualizers and exam deep-dives.", "/ai/deep-dive", PLUS, Icons.Filled.Psychology),
    NavSection("search", "Search", "Search the whole library.", "/search", PLUS, Icons.Filled.Search),
    NavSection("class-11-notes", "Class 11 Notes", "Theory notes for all six CDC subjects.", "/class-11-notes", PLUS, Icons.Filled.MenuBook),
    NavSection("formula-sheets", "Legends & Key Facts", "Key facts and symbols by subject.", "/legend", PLUS, Icons.Filled.Functions),
    NavSection("resources-reference", "Resources & Reference", "Extra references and practical notebooks.", "/resources", PLUS, Icons.Filled.FolderOpen),
    NavSection("progress-profile", "Profile", "Saved work, profile and account settings.", "/profile", MEMBER, Icons.Filled.TrendingUp),
    NavSection("formula-sheets-library", "Formula Sheets", "Equations and formulas by subject.", "/formulas", PLUS, Icons.Filled.Functions),
    NavSection("practice-basics", "Practice basics", "Topic practice sets..", "/quiz", PLUS, Icons.Filled.Quiz),
    NavSection("notice-board", "Notice board", "Standing notices..", "/notice", PLUS, Icons.Filled.Campaign),
    NavSection("class-12-notes", "Class 12 Notes", "Advanced theory notes and board-exam depth.", "/class-12-notes", PLUS, Icons.Filled.School),
    NavSection("journal", "Journal", "Your study journal — private entries, one per day.", "/journal", PRO, Icons.Filled.EditNote),
    NavSection("worked-numericals", "Worked Numericals", "Numerical Physics & Chemistry worked-problem hubs.", "/knowledge/numerical-physics", PRO, Icons.Filled.Calculate),
    NavSection("practice-pyq", "Practice & PYQ", "Topic practice and past-year question banks — from the past.", "/pyqs", PLUS, Icons.Filled.HistoryEdu),
    NavSection("cee-entrance", "CEE Medical Entrance", "The CEE track — medical entrance preparation.", "/ai-quiz", PRO, Icons.Filled.MedicalServices),
    NavSection("board-suite", "Board Exam Suite", "NEB board exam suite with countdown and full papers.", "/exam-countdown", PRO, Icons.Filled.Event),
    NavSection("derivations-theorems", "Derivations & Theorems", "Step-by-step derivations and theorem proofs.", "/derivations", PRO, Icons.Filled.Functions),
    NavSection("engineering-entrance", "Engineering (IOE) Entrance", "IOE entrance track with numerical chemistry.", "/knowledge/numerical-chemistry", PRO, Icons.Filled.Engineering),
    NavSection("loksewa", "Loksewa", "Loksewa public-service syllabus bank.", "/loksewa", PRO, Icons.Filled.Badge),
    NavSection("graph-bank", "Graph Bank", "Science graph bank — every plot, annotated.", "/science-graph-bank", PRO, Icons.Filled.ShowChart),
    NavSection("pdf-library", "PDF Library", "Downloadable PDF library.", "/pdfs", PRO, Icons.Filled.PictureAsPdf),
    NavSection("knowledge-hubs", "Knowledge Hubs", "Deep knowledge hubs per subject and chapter.", "/knowledge", PRO, Icons.Filled.LibraryBooks),
    NavSection("onboarding", "Set Your Study Goals", "Pick subjects, targets and your exam date.", "/onboarding", GUEST, Icons.Filled.Flag),
    NavSection("dashboard", "Dashboard", "Your whole desk in one view.", "/dashboard", MEMBER, Icons.Filled.SpaceDashboard),
    NavSection("settings", "Settings", "Account, theme and notification settings.", "/settings", MEMBER, Icons.Filled.Settings),
    NavSection("report-card", "Report Card", "Term report card from your recorded work.", "/report-card", PLUS, Icons.Filled.Assessment),
    NavSection("planner", "Weekly Planner", "Plan the week from your weak topics.", "/planner", PLUS, Icons.Filled.CalendarMonth),
    NavSection("srs", "Spaced Repetition", "SM-2 review queue for what you keep forgetting.", "/srs", PLUS, Icons.Filled.Repeat),
    NavSection("mock-exams", "Mock Exams", "Full-length mock exams with scoring.", "/mock-exams", PRO, Icons.Filled.Assignment),
    NavSection("analytics", "Analytics", "Accuracy by subject and topic, plus trends.", "/analytics", PRO, Icons.Filled.Insights),
    NavSection("streaks", "Streaks and Badges", "Your daily streak and achievement badges.", "/streaks", MEMBER, Icons.Filled.LocalFireDepartment),
    NavSection("community", "Study Spaces", "Subject study spaces with threads.", "/community", PLUS, Icons.Filled.Groups),
    NavSection("ask", "Ask", "Ask Veer a single question.", "/ask", PLUS, Icons.Filled.Help),
    NavSection("my-notes", "My Notes", "Your own notes, kept on the device.", "/my-notes", MEMBER, Icons.Filled.NoteAlt),
    NavSection("downloads", "Offline Study", "Offline packs for airplane mode.", "/downloads", OWNER, Icons.Filled.Download),
    NavSection("billing", "Billing", "Plan, receipts and the spark wallet.", "/billing", MEMBER, Icons.Filled.Payments),
    NavSection("referrals", "Refer and Earn", "Invite friends and earn sparks.", "/referrals", MEMBER, Icons.Filled.Share),
    // sections.ts "owner-console" row (owner rung) — the owner rail entry.
    NavSection("owner-console", "Owner Console & Control", "Users, tiers, grants, content control and platform settings.", "/owner", OWNER, Icons.Filled.AdminPanelSettings),
    // sections.ts "diagram-hub" row (plus) — /mind-studio opens the native WebView structure route.
    NavSection("diagram-hub", "Diagram Hub", "The drawing studio — every diagram, editable..", "/mind-studio", PLUS, Icons.Filled.Draw),
)

/**
 * Sections this viewer may SEE. Locked sections stay visible (dimmed cards
 * drive upgrades), except the operator-only owner console, which is hidden
 * entirely below the owner rung (sections.ts `sectionsFor` filter).
 */
private fun visibleSections(level: StudyAccessLevel): List<NavSection> =
    HOME_SECTIONS.filter { section ->
        section.id != "owner-console" || level.rank >= section.minTier.rank
    }

/** Website `sectionsFor(viewer)` → (section, unlocked) in registry order. */
fun sectionsFor(level: StudyAccessLevel): List<Pair<NavSection, Boolean>> =
    visibleSections(level).map { it to (level.rank >= it.minTier.rank) }

/** Only the sections the viewer can open ("Open for you" rail). */
fun openSectionsFor(level: StudyAccessLevel): List<NavSection> =
    visibleSections(level).filter { level.rank >= it.minTier.rank }

/** Home shortcuts always point to a known class or the shared subject picker. */
internal data class StudyLink(val href: String, val label: String)

private val schoolTrack = Regex("class-([6-9]|1[0-2])-notes")

internal fun homeStudyLinks(level: StudyAccessLevel, track: String?): List<StudyLink> {
    if (level.rank < PLUS.rank) return emptyList()
    val grade = track?.let { schoolTrack.matchEntire(it)?.groupValues?.get(1) }
    return listOf(
        if (grade == null) StudyLink("/subjects", "Subjects") else StudyLink("/$track", "Class $grade"),
        StudyLink("/planner", "Weekly plan"),
        StudyLink("/practice", "Practice"),
        StudyLink("/srs", "Review cards"),
    )
}

/** One place for direct practice and review actions in Learn. Route gates still own access. */
internal val practiceLinks = listOf(
    StudyLink("/practice", "Practice"),
    StudyLink("/practice/mistakes", "Mistakes"),
    StudyLink("/srs", "Review cards"),
    StudyLink("/quiz", "Quiz Bank"),
    StudyLink("/ai-quiz", "Adaptive Quiz"),
    StudyLink("/practice/history", "Practice history"),
)

internal val learnResources = listOf(
    StudyLink("/exams", "Exams"),
    StudyLink("/lab", "Labs"),
    StudyLink("/formulas", "Formula Sheets"),
    StudyLink("/legend", "Legends & Key Facts"),
    StudyLink("/notes", "Notes archive"),
)

/**
 * `navigation.ts` APP_TABS — the website bottom tab bar: Home, Learn
 * (`/subjects`), AI Tools (`/ai`), Community (`/ai/community`), Profile
 * (`/profile`). [route] is the native destination, [minTier] the dimming rung.
 */
data class AppTab(
    val route: String,
    val webHref: String,
    val label: String,
    val icon: ImageVector,
    val minTier: StudyAccessLevel,
)

/**
 * Built by [com.ravikisan.platform.compose.navigation.RnNavHost] from its own
 * `Routes` constants; kept as data here so the tab set/order/labels live next
 * to the shell chrome that draws them.
 */
val APP_TABS: List<AppTab> = listOf(
    AppTab("home", "/home", "Home", Icons.Filled.Home, MEMBER),
    // PLUS rung matches the destination tierGate(SUBJECTS) + web quickLinkMinTier.
    AppTab("subjects", "/subjects", "Learn", Icons.Filled.MenuBook, PLUS),
    AppTab("ai", "/ai", "AI Tools", Icons.Filled.SmartToy, PLUS),
    AppTab("community", "/ai/community", "Community", Icons.Filled.Groups, GUEST),
    // MEMBER rung matches the ungated profile destination + webTier("profile").
    AppTab("profile", "/profile", "Profile", Icons.Filled.Person, MEMBER),
)

/** Website `ACCESS_LABELS` — the rung chip text on cards and menus. */
fun accessLabel(level: StudyAccessLevel): String = level.label

/** Website `TIER_SPARKS` — the hero's "Veer access" figure (no daily counts; usage comes from GET /api/ai/spark). */
fun tierSparks(level: StudyAccessLevel): String = when (level) {
    GUEST -> "Home guide"
    MEMBER -> "Community chat"
    PLUS -> "Veer studio"
    PRO -> "Every index"
    OWNER -> "Unlimited"
}

/** Website `TIER_ACCENT` hero headline per rung (tier-interfaces.tsx). */
fun tierHeadline(level: StudyAccessLevel): String = when (level) {
    GUEST -> "Your study desk is open."
    MEMBER -> "Your study desk is open."
    PLUS -> "Exam-ready — Class 11 + Class 12."
    PRO -> "Everything, no caps."
    OWNER -> "Everything, in one place."
}

/** Website `TIER_ACCENT` hero blurb per rung (tier-interfaces.tsx). */
fun tierBlurb(level: StudyAccessLevel): String = when (level) {
    GUEST -> "Community posts, study questions, and your progress."
    MEMBER -> "Community posts, study questions, and your progress."
    PLUS -> "Everything a Member has, plus Class 12, past papers, labs, and Veer studio."
    PRO -> "Journal, worked numericals, the CEE track and the board exam suite, plus every index: derivations, the PDF library, graph banks and the knowledge hubs."
    OWNER -> "Every section is open and every spark is unlimited."
}

/** One hardcoded spotlight card (`tier-interfaces.tsx` SpotlightRow). */
data class Spotlight(val title: String, val desc: String, val href: String, val icon: ImageVector)

/** Per-rung spotlights, verbatim from `tier-interfaces.tsx`. */
fun spotlightsFor(level: StudyAccessLevel): List<Spotlight> = when (level) {
    GUEST, MEMBER -> listOf(
        Spotlight("Community", "Ask on the board and read bot answers.", "/ai/community", Icons.Filled.Forum),
        Spotlight("Search", "The whole library, one query away.", "/search", Icons.Filled.Search),
        Spotlight("Class 11 Notes", "Core theory notes across all six CDC subjects.", "/class-11-notes", Icons.Filled.MenuBook),
        Spotlight("Formula Sheets", "Review equations and formulas by subject.", "/formulas", Icons.Filled.Functions),
        Spotlight("Progress & Credits", "XP, streaks, badges and your credits wallet.", "/profile", Icons.Filled.TrendingUp),
    )
    PLUS -> listOf(
        Spotlight("Class 12 Notes", "Advanced theory notes and board-exam depth.", "/class-12-notes", Icons.Filled.School),
        Spotlight("Practice & PYQ", "Past-year question banks — learn from the past.", "/pyqs", Icons.Filled.HistoryEdu),
        Spotlight("Labs", "Interactive labs and videos.", "/lab", Icons.Filled.Science),
        Spotlight("Veer Studio", "Math, diagrams, deep-dive, and quiz.", "/ai", Icons.Filled.AutoAwesome),
    )
    PRO -> listOf(
        Spotlight("Journal", "Your private study journal — one entry per day.", "/journal", Icons.Filled.EditNote),
        Spotlight("Worked Numericals", "Physics & Chemistry problem hubs, solved.", "/knowledge/numerical-physics", Icons.Filled.Calculate),
        Spotlight("CEE & Board exams", "CEE track and the board exam suite.", "/exam-countdown", Icons.Filled.Event),
        Spotlight("Derivations & Theorems", "Full step-by-step proofs with diagrams.", "/derivations", Icons.Filled.Functions),
    )
    OWNER -> listOf(
        Spotlight("Study overview", "Everything in one place.", "/dashboard", Icons.Filled.SpaceDashboard),
        Spotlight("Account tools", "Manage plans and access.", "/profile", Icons.Filled.Groups),
        Spotlight("Section settings", "What each plan includes.", "/settings", Icons.Filled.Settings),
    )
}

/** Website `NEXT_RUNG` — the "Want more?" teaser target. */
fun nextRung(level: StudyAccessLevel): StudyAccessLevel? = when (level) {
    GUEST -> MEMBER
    MEMBER -> PLUS
    PLUS -> PRO
    PRO -> OWNER
    OWNER -> null
}
