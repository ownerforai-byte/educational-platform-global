package com.ravikisan.platform.compose.navigation

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.consumeWindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Surface
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.luminance
import androidx.compose.ui.unit.dp
import androidx.compose.runtime.snapshotFlow
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.withTimeoutOrNull
import kotlinx.coroutines.launch
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.navigation.NavDestination.Companion.hierarchy
import androidx.navigation.NavHostController
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.rememberNavController
import androidx.navigation.NavType
import androidx.navigation.navArgument
import androidx.navigation.navDeepLink
import com.ravikisan.platform.compose.ui.components.placeholder.ComingToNative
import com.ravikisan.platform.compose.ui.components.shell.APP_TABS
import com.ravikisan.platform.compose.ui.components.shell.AppBottomBar
import com.ravikisan.platform.compose.ui.components.shell.AppHeader
import com.ravikisan.platform.compose.ui.components.shell.AppOpeningSplash
import com.ravikisan.platform.compose.ui.components.shell.AppShellViewModel
import com.ravikisan.platform.compose.ui.components.shell.AppTab
import com.ravikisan.platform.compose.ui.theme.RnNavTransitions
import com.ravikisan.platform.compose.ui.screens.HomeScreen
import com.ravikisan.platform.compose.ui.screens.SettingsScreen
import com.ravikisan.platform.compose.ui.screens.ai.VeerChatScreen
import com.ravikisan.platform.compose.ui.screens.auth.ForgotPasswordScreen
import com.ravikisan.platform.compose.ui.screens.auth.LoginScreen
import com.ravikisan.platform.compose.ui.screens.auth.ResetPasswordScreen
import com.ravikisan.platform.compose.ui.screens.auth.SignupScreen
import com.ravikisan.platform.compose.ui.screens.auth.WelcomeScreen
import com.ravikisan.platform.compose.ui.screens.practice.PracticeHubScreen
import com.ravikisan.platform.compose.ui.screens.practice.PracticeQuizScreen
import com.ravikisan.platform.compose.ui.screens.profile.NotificationsScreen
import com.ravikisan.platform.compose.ui.screens.profile.ProfileScreen
import com.ravikisan.platform.compose.ui.screens.search.SearchScreen
import com.ravikisan.platform.compose.ui.screens.social.CommunityScreen
import android.app.Activity
import androidx.compose.ui.platform.LocalContext
import com.ravikisan.platform.compose.ui.screens.study.CurriculumEntry
import com.ravikisan.platform.compose.ui.screens.study.CurriculumRouteMap
import com.ravikisan.platform.compose.ui.screens.study.ChapterDetailScreen
import com.ravikisan.platform.compose.ui.screens.study.CurriculumScreen
import com.ravikisan.platform.compose.ui.screens.study.CurriculumSurface
import com.ravikisan.platform.compose.ui.screens.study.StudyUnitScreen
import com.ravikisan.platform.compose.ui.screens.study.TopicScreen
import com.ravikisan.platform.compose.ui.screens.study.SyllabusScreen
import com.ravikisan.platform.compose.ui.screens.journal.JournalScreen
import com.ravikisan.platform.compose.ui.screens.studyplan.GoalsScreen
import com.ravikisan.platform.compose.ui.screens.studyplan.OnboardingScreen
import com.ravikisan.platform.compose.ui.screens.studyplan.PlannerScreen
import com.ravikisan.platform.compose.ui.screens.studyplan.StudyPlanHubScreen
import com.ravikisan.platform.compose.ui.screens.studyplan.ScheduleScreen
import com.ravikisan.platform.compose.ui.screens.srs.SrsScreen
import com.ravikisan.platform.compose.ui.screens.mynotes.MyNotesScreen
import com.ravikisan.platform.compose.ui.screens.mockexams.MockExamScreen
import com.ravikisan.platform.compose.ui.screens.downloads.DownloadsScreen
import com.ravikisan.platform.compose.ui.screens.notes.NotesArchiveScreen
import com.ravikisan.platform.compose.ui.screens.revision.RevisionScreen
import com.ravikisan.platform.compose.ui.screens.wave2.AnnouncementsScreen
import com.ravikisan.platform.compose.ui.screens.wave2.ChangelogScreen
import com.ravikisan.platform.compose.ui.screens.wave2.ExamCountdownScreen
import com.ravikisan.platform.compose.ui.screens.wave2.FeedbackScreen
import com.ravikisan.platform.compose.ui.screens.wave2.KnowledgeHubScreen
import com.ravikisan.platform.compose.ui.screens.wave2.KnowledgeTopicScreen
import com.ravikisan.platform.compose.ui.screens.wave2.LevelsScreen
import com.ravikisan.platform.compose.ui.screens.wave2.NoticeScreen
import com.ravikisan.platform.compose.ui.screens.wave2.PeriodicTableScreen
import com.ravikisan.platform.compose.ui.screens.wave2.ReferralsScreen
import com.ravikisan.platform.compose.ui.screens.wave2.SiteIndexScreen
import com.ravikisan.platform.compose.ui.screens.wave2.StatusScreen
import com.ravikisan.platform.compose.ui.screens.achievements.AchievementsScreen
import com.ravikisan.platform.compose.ui.screens.aiquiz.AiQuizHistoryScreen
import com.ravikisan.platform.compose.ui.screens.analytics.AnalyticsScreen
import com.ravikisan.platform.compose.ui.screens.bookmarks.BookmarksScreen
import com.ravikisan.platform.compose.ui.screens.certificates.CertificatesScreen
import com.ravikisan.platform.compose.ui.screens.dashboard.DashboardScreen
import com.ravikisan.platform.compose.ui.screens.practicehistory.PracticeHistoryScreen
import com.ravikisan.platform.compose.ui.screens.practicehistory.MistakeBankScreen
import com.ravikisan.platform.compose.ui.screens.lounge.LoungeChatScreen
import com.ravikisan.platform.compose.ui.screens.progress.ProgressScreen
import com.ravikisan.platform.compose.ui.screens.reportcard.ReportCardScreen
import com.ravikisan.platform.compose.ui.screens.streaks.StreaksScreen
import com.ravikisan.platform.compose.ui.screens.ai.AiToolsHubScreen
import com.ravikisan.platform.compose.ui.screens.ai.AiMathScreen
import com.ravikisan.platform.compose.ui.screens.ai.AiDeepDiveScreen
import com.ravikisan.platform.compose.ui.screens.ai.AiDiagramsScreen
import com.ravikisan.platform.compose.ui.screens.ai.AiLanguageTranslationScreen
import com.ravikisan.platform.compose.ui.screens.ai.AiMindmapGeneratorScreen
import com.ravikisan.platform.compose.ui.screens.ai.AiQuestionAssistantScreen
import com.ravikisan.platform.compose.ui.screens.ai.AiPracticalAssistantScreen
import com.ravikisan.platform.compose.ui.screens.ai.AiTextParaphraserScreen
import com.ravikisan.platform.compose.ui.screens.ai.AiVocabularyBuilderScreen
import com.ravikisan.platform.compose.ui.screens.ai.AiWritingCoachScreen
import com.ravikisan.platform.compose.ui.screens.ai.AiTutorConsoleScreen
import com.ravikisan.platform.compose.ui.screens.ai.AiWorkspaceScreen
import com.ravikisan.platform.compose.ui.screens.ai.AiSubjectsScreen
import com.ravikisan.platform.compose.ui.screens.ai.AiSubjectClassroomScreen
import com.ravikisan.platform.compose.ui.screens.ai.AiHistoryScreen
import com.ravikisan.platform.compose.ui.screens.ai.AiSearchRedirectScreen
import com.ravikisan.platform.compose.ui.screens.ai.AiClusterNav
import com.ravikisan.platform.compose.ui.screens.chatnepali.ChatNepaliScreen
import com.ravikisan.platform.compose.ui.screens.chatgrammar.ChatGrammarScreen
import com.ravikisan.platform.compose.ui.screens.aiquiz.AiQuizScreen
import com.ravikisan.platform.compose.ui.screens.corpus.CorpusScreen
import com.ravikisan.platform.compose.ui.screens.corpus.CorpusItem
import com.ravikisan.platform.compose.ui.screens.corpus.LegendScreen
import com.ravikisan.platform.compose.ui.screens.corpus.ManifestBankScreen
import com.ravikisan.platform.compose.ui.screens.corpus.BankKind
import com.ravikisan.platform.compose.ui.screens.pyqs.PyqSubjectScreen
import com.ravikisan.platform.compose.ui.screens.pyqs.PyqsHubScreen
import com.ravikisan.platform.compose.ui.screens.knowledge.KnowledgeScreen
import com.ravikisan.platform.compose.ui.screens.knowledge.LessonsScreen
import com.ravikisan.platform.compose.ui.screens.study.StudyAccessLevel
import com.ravikisan.platform.compose.ui.screens.billing.BillingScreen
import com.ravikisan.platform.compose.ui.screens.credits.CreditsScreen
import com.ravikisan.platform.compose.ui.screens.users.PublicProfileScreen
import com.ravikisan.platform.compose.ui.screens.users.UsersScreen
import com.ravikisan.platform.compose.ui.screens.profileedit.ProfileEditScreen
import com.ravikisan.platform.compose.ui.screens.mindmap.MindmapScreen
import com.ravikisan.platform.compose.ui.screens.exams.ExamHubScreen
import com.ravikisan.platform.compose.ui.screens.exams.ExamTrackScreen
import com.ravikisan.platform.compose.ui.screens.quiz.QuizBankScreen
import com.ravikisan.platform.compose.ui.components.agent.PageAgentContextBus
import com.ravikisan.platform.compose.ui.components.agent.PageAgentContextResolver
import com.ravikisan.platform.compose.ui.components.agent.PageAgentOverlay
import com.ravikisan.platform.compose.ui.components.policy.PolicyScreen
import com.ravikisan.platform.compose.ui.components.web.WebContentScreen

/**
 * Typed route names for the app shell. Every destination from the migration
 * plan §5 priority map is registered here.
 */
object Routes {
    const val HOME = "home"
    const val SETTINGS = "settings"
    const val AUTH = "auth"
    const val AUTH_LOGIN = "auth/login"
    const val AUTH_SIGNUP = "auth/signup"
    const val LEARN = "learn"
    const val STUDY_UNIT = "study/{unitId}"
    const val CHAPTER_DETAIL = "chapter-detail/{classSlug}/{subjectSlug}/{unitId}"
    const val TOPIC = "topic/{classSlug}/{subjectSlug}/{unitId}/{topicSlug}?tab={tab}"
    const val SEARCH = "search"
    const val PRACTICE = "practice"
    const val QUIZ = "quiz/{quizId}"
    const val AI_TUTOR = "ai-tutor"
    const val COMMUNITY = "community"
    const val PROFILE = "profile"
    const val NOTIFICATIONS = "notifications"

    // ── Parity-campaign routes (parity plan §2) ─────────────────────────────
    // Day-1 stubs for every remaining website section, so the parity ledger
    // starts honest and Worker 4 fills screens without waiting (B0 task 2).
    const val DASHBOARD = "dashboard"
    const val ONBOARDING = "onboarding"
    const val PLANNER = "planner"
    const val STUDY_PLAN = "study-plan"
    const val SRS = "srs"
    const val MOCK_EXAMS = "mock-exams"
    const val ANALYTICS = "analytics"
    const val STREAKS = "streaks"
    const val MY_NOTES = "my-notes"
    const val DOWNLOADS = "downloads"
    const val BILLING = "billing"
    const val REFERRALS = "referrals"
    const val SITE_INDEX = "site-index"
    const val LEVELS = "levels"
    const val EXAMS = "exams"
    const val REVISION = "revision"
    const val LEADERBOARD = "leaderboard"
    const val GOALS = "goals"
    const val SCHEDULE = "schedule"
    const val CERTIFICATES = "certificates"
    const val ANNOUNCEMENTS = "announcements"
    const val FEEDBACK = "feedback"
    const val CHANGELOG = "changelog"
    const val STATUS = "status"
    const val CLASS_HUB = "class-hub/{slug}"
    const val CLASS_THEORY = "class-hub/{slug}/theory"
    const val SUBJECTS = "subjects"
    const val PYQS = "pyqs"
    const val OFFICIAL_SYLLABUS = "syllabus"
    const val PRACTICAL = "practical?subject={subject}&experiment={experiment}"
    const val LEGEND = "legend"
    const val NOTES_ARCHIVE = "notes"
    const val NEB_CLASS_11 = "neb-topics/class-11"
    const val NEB_CLASS_11_TOPIC = "neb-topics/class-11/{subject}/{unit}/{topicSlug}"

    /** Indexed note library: bundled theory notes + searchable concept index. */
    const val NOTE_LIBRARY = "note-library"
    const val PROFILE_EDIT = "profile/edit"
    const val USERS = "users"
    const val PUBLIC_PROFILE = "public-profile/{handle}"
    fun publicProfile(handle: String): String =
        "public-profile/${android.net.Uri.encode(handle.trim().removePrefix("@"))}"
    const val PROGRESS = "progress"
    const val BOOKMARKS = "bookmarks"
    const val REPORT_CARD = "report-card"
    const val CREDITS = "credits"
    const val ACHIEVEMENTS = "achievements"
    const val NOTICE = "notice"
    const val JOURNAL = "journal"
    const val LAB = "lab"
    const val LAB_TOPIC = "lab/{id}"
    const val AD_P_TABLE = "ad-p-table"
    const val PERIODIC_TABLE = "periodic-table"
    const val FORMULAS = "formulas?subject={subject}"
    const val THEOREMS = "theorems"
    const val DERIVATIONS = "derivations"
    const val GRAPHS = "graphs"
    const val SCIENCE_GRAPH_BANK = "science-graph-bank"
    const val MINDMAP = "mindmap?subject={subject}"
    const val RESOURCES = "resources"
    const val RESOURCES_PHYSICS_XI = "resources/physics-xi"
    const val RESOURCES_MATHEMATICS_XI = "resources/mathematics-xi"
    const val CHAT_NEPALI = "chat/nepali"
    const val CHAT_GRAMMAR = "chat/grammar"
    const val AI_TOOLS = "ai"
    const val AI_MATH = "ai/math"
    const val AI_DEEP_DIVE = "ai/deep-dive"
    const val AI_MINDMAP_GENERATOR = "ai/mindmap-generator"
    const val AI_PARAPHRASER = "ai/paraphraser"
    const val AI_WRITING_COACH = "ai/writing-coach"
    const val AI_VOCABULARY_BUILDER = "ai/vocabulary-builder"
    const val AI_LANGUAGE_TRANSLATION = "ai/language-translation"
    const val AI_QUESTION_ASSISTANT = "ai/question-assistant?subject={subject}&question={question}"
    fun aiQuestionAssistant(subject: String = "General", question: String = ""): String =
        "ai/question-assistant?subject=${android.net.Uri.encode(subject)}&question=${android.net.Uri.encode(question)}"
    const val AI_PRACTICAL_ASSISTANT = "ai/practical-assistant"
    const val AI_DIAGRAMS = "ai/diagrams"
    const val AI_TUTOR_CONSOLE = "ai/tutor"
    const val AI_SEARCH = "ai/search"
    const val AI_WORKSPACE = "ai/workspace"
    const val AI_SUBJECTS = "ai/subjects"
    const val AI_SUBJECT_CLASSROOM = "ai/subjects/{subject}"
    const val AI_HISTORY = "ai/history"
    const val AI_QUIZ = "ai-quiz"
    const val AI_QUIZ_HISTORY = "ai-quiz/history"
    const val PRACTICE_HISTORY = "practice/history"
    const val MISTAKE_BANK = "practice/mistakes"
    const val LOUNGE_CHAT = "community/chat"
    const val QUIZ_BANK = "quiz-bank"
    const val EXAM_COUNTDOWN = "exam-countdown"
    const val EXAM_NEB = "exams/neb"
    const val EXAM_CEE = "exams/cee"
    const val EXAM_IOE = "exams/ioe"
    const val KNOWLEDGE = "knowledge"
    const val KNOWLEDGE_PRO = "knowledge/pro"
    const val KNOWLEDGE_NUMERICAL_PHYSICS = "knowledge/numerical-physics"
    const val KNOWLEDGE_NUMERICAL_CHEMISTRY = "knowledge/numerical-chemistry"
    const val KNOWLEDGE_BIOLOGY_DIAGRAMS = "knowledge/biology-diagrams"
    const val KNOWLEDGE_GRAMMAR = "knowledge/grammar"
    const val KNOWLEDGE_WRITING = "knowledge/writing"
    const val KNOWLEDGE_BYAKARAN = "knowledge/byakaran"
    const val KNOWLEDGE_ANALYTICAL_GEOMETRY = "knowledge/analytical-geometry"
    const val KNOWLEDGE_TOPIC = "knowledge/{topic}"
    const val KNOWLEDGE_CHAPTER = "knowledge/{topic}/{chapter}?kind={kind}"
    const val LESSONS = "lessons"
    const val LESSON = "lessons/{slug}"
    const val LEGEND_SUBJECT = "legend/{subject}"
    const val CORPUS = "corpus/{catalog}?itemId={itemId}&title={title}&level={level}"
    const val LOKSEWA = "loksewa"
    const val LOKSEWA_TOPIC = "loksewa/{topic}"
    const val WORLD_KNOWLEDGE = "world-knowledge"
    const val WORLD_KNOWLEDGE_TOPIC = "world-knowledge/{topic}"
    const val PDFS = "pdfs"

    // ── Web-content structure routes (native shell + WebView content) ──────
    const val MIND_STUDIO = "mind-studio"
    const val ABOUT = "about"
    const val WHAT_IT_HAS = "what-it-has"
    const val FEATURES = "features"
    const val HOW_IT_WORKS = "how-it-works"
    const val BLOG = "blog"
    const val NEB_UPDATES = "neb-updates"
    const val OFFICIAL_SOURCES = "official-sources"
    const val CONTACT = "contact"
    const val HELP = "help"
    const val SITEMAP_PAGE = "sitemap-page"
    const val LEGAL_PRIVACY = "legal/privacy"
    const val LEGAL_TERMS = "legal/terms"
    const val LEGAL_COOKIES = "legal/cookies"
    const val LEGAL_PURCHASES = "legal/purchases"
    const val LEGAL_DATA_SAFETY = "legal/data-safety"
    const val LEGAL_CONTENT_RATING = "legal/content-rating"
    const val LEGAL_ATTRIBUTION = "legal/attribution"
    const val LEGAL_TAKEDOWN = "legal/takedown"
    const val LEGAL_DELETE_ACCOUNT = "legal/delete-account"
    const val FORGOT_PASSWORD = "forgot-password"
    const val RESET_PASSWORD = "reset-password?code={code}&oobCode={oobCode}"
    const val CHANGE_PASSWORD = "change-password"
    const val SCHOOL = "school"
    const val TEACHERS = "teachers"
    const val PARENTS = "parents"
    const val PLANS = "plans"
    const val AI_QUAD = "ai/quad"
    const val ADMIN = "admin"
    const val OWNER = "owner"
    const val OWNER_USERS = "owner/users"
    const val OWNER_PREMIUM = "owner/premium"
    const val CONTROLLER = "controller"
    const val CEE_ENTRANCE = "cee-entrance"
    const val IOE_ENTRANCE = "ioe-entrance"
    const val PAST_PAPER_DETAIL = "pyqs/paper/{classSlug}/{subjectSlug}/{year}"
    fun pastPaperDetail(classSlug: String, subjectSlug: String, year: Int): String =
        "pyqs/paper/${android.net.Uri.encode(classSlug)}/${android.net.Uri.encode(subjectSlug)}/$year"
    const val PAST_QUESTION_AI = "pyqs/ai?grade={grade}&subject={subject}&openGrid={openGrid}"
    fun pastQuestionAi(gradeSlug: String, subjectSlug: String, openGrid: Boolean = false): String =
        "pyqs/ai?grade=${android.net.Uri.encode(gradeSlug)}&subject=${android.net.Uri.encode(subjectSlug)}&openGrid=$openGrid"
    const val ANSWER_CHECKER = "pyqs/answer-checker?grade={grade}&subject={subject}&question={question}"
    fun answerChecker(gradeSlug: String, subjectName: String, question: String = ""): String =
        "pyqs/answer-checker?grade=${android.net.Uri.encode(gradeSlug)}&subject=${android.net.Uri.encode(subjectName)}&question=${android.net.Uri.encode(question)}"

    /** Helper for navigating to a concrete study unit. */
    fun studyUnit(unitId: String): String {
        val raw = runCatching { android.net.Uri.decode(unitId) }.getOrDefault(unitId)
        // The canonical unit id is `<class>:<subject>:<slug>`; Uri.encode
        // leaves ':' alone, but an explicit %3A keeps the single-segment
        // `study/{unitId}` argument unambiguous for the route parser.
        val encoded = raw.replace(":", "%3A")
        return "study/${android.net.Uri.encode(encoded)}"
    }

    /** Helper for opening a unit's chapter-detail screen (subject-hub unit card). */
    fun chapterDetail(classSlug: String, subjectSlug: String, unitId: String) =
        "chapter-detail/${android.net.Uri.encode(classSlug)}/${android.net.Uri.encode(subjectSlug)}/${android.net.Uri.encode(unitId)}"

    /** Helper for opening a topic screen inside a chapter (chapter-detail topic card). */
    fun topic(classSlug: String, subjectSlug: String, unitId: String, topicSlug: String, tab: String? = null) =
        "topic/${android.net.Uri.encode(classSlug)}/${android.net.Uri.encode(subjectSlug)}/${android.net.Uri.encode(unitId)}/${android.net.Uri.encode(topicSlug)}?tab=${android.net.Uri.encode(tab ?: "")}"

    /** Helper for opening a canonical NEB Class 11 note in the native reader. */
    fun nebClass11Topic(subject: String, unitId: String, topicSlug: String) =
        "neb-topics/class-11/${android.net.Uri.encode(subject)}/${android.net.Uri.encode(unitId)}/${android.net.Uri.encode(topicSlug)}"

    /** Helper for the native reset-password screen with its recovery proof. */
    fun resetPassword(code: String? = null, oobCode: String? = null): String {
        val c = android.net.Uri.encode(code.orEmpty())
        val o = android.net.Uri.encode(oobCode.orEmpty())
        return "reset-password?code=$c&oobCode=$o"
    }

    /** Helper for opening any shared website path in native WebView chrome. */
    fun webPage(path: String, title: String = "Study View"): String {
        val cleanPath = if (path.startsWith("/")) path else "/$path"
        return "web-page?path=${android.net.Uri.encode(cleanPath)}&title=${android.net.Uri.encode(title)}"
    }

    /**
     * Open one filed document in the web-viewer route: site-relative files
     * render through `/pdfs/read` (the website's in-app reader, which also
     * handles .md text and the .docx panel) with the CHAPTER name as the
     * visible title; external URLs open in the system handler instead.
     * Mirrors `isViewableSrc`/`LOCAL_DOC_ROOTS` in frontend/lib/pdf-src.ts.
     */
    fun documentViewer(path: String, title: String): String? {
        val value = path.trim()
        if (!value.startsWith("/") || value.startsWith("//") || value.contains("..")) return null
        val bare = value.substringBefore('?').lowercase()
        val localRoot = listOf("/pdfs/", "/materials/", "/resources/").any { bare.startsWith(it) }
        if (!localRoot) return null
        val label = title.trim().ifBlank { "Document" }
        return webPage("/pdfs/read?src=${android.net.Uri.encode(value)}&title=${android.net.Uri.encode(label)}", label)
    }

    /**
     * Route of the FULL home-rail card reader, addressed by the corpus path the
     * card was loaded from (`visuals/rails/<class>/<subject>/<unit>/<file>`).
     */
    const val RAIL_CARD = "rail-card?path={path}"

    fun railCard(path: String): String = "rail-card?path=${android.net.Uri.encode(path)}"

    fun classTheory(classSlug: String, subjectSlug: String): String {
        val track = android.net.Uri.encode(classSlug)
        val subject = android.net.Uri.encode(subjectSlug)
        return "class-hub/$subject/theory?classSlug=$track"
    }

    /** Helper for navigating to a concrete quiz. */
    fun quiz(quizId: String): String {
        val raw = runCatching { android.net.Uri.decode(quizId) }.getOrDefault(quizId)
        return "quiz/${android.net.Uri.encode(raw)}"
    }

    fun lesson(slug: String) = "lessons/${android.net.Uri.encode(slug)}"

    /** /practical, /practical/{subject} or /practical/{subject}/{experiment}. */
    fun practical(subject: String? = null, experiment: String? = null): String {
        val s = android.net.Uri.encode(subject.orEmpty())
        val e = android.net.Uri.encode(experiment.orEmpty())
        return "practical?subject=$s&experiment=$e"
    }

    fun knowledgeTopic(topic: String) = "knowledge/${android.net.Uri.encode(topic)}"

    fun knowledgeChapter(topic: String, chapter: String, kind: String = "theory"): String {
        val query = listOf("kind" to kind).joinToString("&") { (key, value) -> "$key=${android.net.Uri.encode(value)}" }
        return "knowledge/${android.net.Uri.encode(topic)}/${android.net.Uri.encode(chapter)}?$query"
    }

    fun legendSubject(subject: String) = "legend/${android.net.Uri.encode(subject)}"

    fun corpus(
        catalog: String,
        itemId: String? = null,
        title: String? = null,
        level: StudyAccessLevel = StudyAccessLevel.PLUS,
    ): String {
        val query = listOfNotNull(
            itemId?.let { "itemId" to it },
            title?.let { "title" to it },
            "level" to level.name.lowercase(),
        ).joinToString("&") { (key, value) -> "$key=${android.net.Uri.encode(value)}" }
        return "corpus/${android.net.Uri.encode(catalog)}?$query"
    }
}

/**
 * Parity registry — THE machine-readable map from website sections to native
 * destinations. Parsed by scripts/ci/native-parity-check.mjs (parity plan
 * Appendix A); owned by Agent 1 (parity plan §0.2).
 *
 * Three disjoint lists:
 *  • [live]        web href → already-real native route (explicit composable).
 *  • [stubs]       web href → day-1 placeholder route; Worker 4 promotes by
 *                  moving the entry to [live] + writing the real screen.
 *  • [exceptions]  documented web-only pages (parity plan §1: owner console,
 *                  blog authoring, marketing/legal edge pages).
 * A website section in NONE of the three fails `native-parity-check`.
 */
object WebParity {
    data class Stub(val web: String, val route: String, val title: String)

    /** Website sections already native-live (verified by the parity script). */
    val live: Map<String, String> = mapOf(
        "/home" to Routes.HOME,
        "/community" to Routes.COMMUNITY,
        "/ask" to Routes.AI_TUTOR,
        "/chat" to Routes.AI_TUTOR, // same Veer chat surface
        "/ai/community" to Routes.COMMUNITY,
        "/ai/community/chat" to Routes.LOUNGE_CHAT,
        "/practice/mistakes" to Routes.MISTAKE_BANK,
        "/search" to Routes.SEARCH,
        "/practice" to Routes.PRACTICE,
        "/profile" to Routes.PROFILE,
        "/settings" to Routes.SETTINGS,
        "/notifications" to Routes.NOTIFICATIONS,
        "/syllabus/additions" to Routes.LEARN, // plan §2: "Syllabus by Year → learn (already live)"
        // Wave 1 — device-local goals and the matching website journal placeholder
        "/onboarding" to Routes.ONBOARDING,
        "/goals" to Routes.GOALS,
        "/schedule" to Routes.SCHEDULE,
        "/journal" to Routes.JOURNAL,
        // Wave 1 — study tools, personal stores, readers & curriculum family
        "/planner" to Routes.PLANNER,
        "/study-plan" to Routes.STUDY_PLAN,
        "/srs" to Routes.SRS,
        "/my-notes" to Routes.MY_NOTES,
        "/downloads" to Routes.DOWNLOADS,
        "/notes" to Routes.NOTES_ARCHIVE,
        "/topics/class-11" to Routes.NEB_CLASS_11,
        "/note-library" to Routes.NOTE_LIBRARY,
        "/revision" to Routes.REVISION,
        "/mock-exams" to Routes.MOCK_EXAMS,
        "/class-11-notes" to Routes.CLASS_HUB,
        "/class-12-notes" to Routes.CLASS_HUB,
        // Classes 6–10 (static website syllabus; shared CLASS_HUB surface)
        "/class-6-notes" to Routes.CLASS_HUB,
        "/class-7-notes" to Routes.CLASS_HUB,
        "/class-8-notes" to Routes.CLASS_HUB,
        "/class-9-notes" to Routes.CLASS_HUB,
        "/class-10-notes" to Routes.CLASS_HUB,
        "/class-6-notes/nepali" to Routes.CLASS_HUB,
        "/class-6-notes/english" to Routes.CLASS_HUB,
        "/class-6-notes/mathematics" to Routes.CLASS_HUB,
        "/class-6-notes/science" to Routes.CLASS_HUB,
        "/class-6-notes/social-studies" to Routes.CLASS_HUB,
        "/class-7-notes/nepali" to Routes.CLASS_HUB,
        "/class-7-notes/english" to Routes.CLASS_HUB,
        "/class-7-notes/mathematics" to Routes.CLASS_HUB,
        "/class-7-notes/science" to Routes.CLASS_HUB,
        "/class-7-notes/social-studies" to Routes.CLASS_HUB,
        "/class-8-notes/nepali" to Routes.CLASS_HUB,
        "/class-8-notes/english" to Routes.CLASS_HUB,
        "/class-8-notes/mathematics" to Routes.CLASS_HUB,
        "/class-8-notes/science" to Routes.CLASS_HUB,
        "/class-8-notes/social-studies" to Routes.CLASS_HUB,
        "/class-9-notes/nepali" to Routes.CLASS_HUB,
        "/class-9-notes/english" to Routes.CLASS_HUB,
        "/class-9-notes/mathematics" to Routes.CLASS_HUB,
        "/class-9-notes/science" to Routes.CLASS_HUB,
        "/class-9-notes/social-studies" to Routes.CLASS_HUB,
        "/class-10-notes/nepali" to Routes.CLASS_HUB,
        "/class-10-notes/english" to Routes.CLASS_HUB,
        "/class-10-notes/mathematics" to Routes.CLASS_HUB,
        "/class-10-notes/science" to Routes.CLASS_HUB,
        "/class-10-notes/social-studies" to Routes.CLASS_HUB,
        // Classes 6–10 with the class-suffixed subject slugs from the syllabus
        // (e.g. mathematics-6) — same shared CLASS_HUB surface.
        "/class-6-notes/nepali-6" to Routes.CLASS_HUB,
        "/class-6-notes/english-6" to Routes.CLASS_HUB,
        "/class-6-notes/mathematics-6" to Routes.CLASS_HUB,
        "/class-6-notes/science-6" to Routes.CLASS_HUB,
        "/class-6-notes/social-studies-6" to Routes.CLASS_HUB,
        "/class-7-notes/nepali-7" to Routes.CLASS_HUB,
        "/class-7-notes/english-7" to Routes.CLASS_HUB,
        "/class-7-notes/mathematics-7" to Routes.CLASS_HUB,
        "/class-7-notes/science-7" to Routes.CLASS_HUB,
        "/class-7-notes/social-studies-7" to Routes.CLASS_HUB,
        "/class-8-notes/nepali-8" to Routes.CLASS_HUB,
        "/class-8-notes/english-8" to Routes.CLASS_HUB,
        "/class-8-notes/mathematics-8" to Routes.CLASS_HUB,
        "/class-8-notes/science-8" to Routes.CLASS_HUB,
        "/class-8-notes/social-studies-8" to Routes.CLASS_HUB,
        "/class-9-notes/nepali-9" to Routes.CLASS_HUB,
        "/class-9-notes/english-9" to Routes.CLASS_HUB,
        "/class-9-notes/mathematics-9" to Routes.CLASS_HUB,
        "/class-9-notes/science-9" to Routes.CLASS_HUB,
        "/class-9-notes/social-studies-9" to Routes.CLASS_HUB,
        "/class-10-notes/nepali-10" to Routes.CLASS_HUB,
        "/class-10-notes/english-10" to Routes.CLASS_HUB,
        "/class-10-notes/mathematics-10" to Routes.CLASS_HUB,
        "/class-10-notes/science-10" to Routes.CLASS_HUB,
        "/class-10-notes/social-studies-10" to Routes.CLASS_HUB,
        "/class-11-notes/physics" to Routes.CLASS_HUB,
        "/class-11-notes/physics/theory" to Routes.CLASS_THEORY,
        "/class-11-notes/chemistry" to Routes.CLASS_HUB,
        "/class-11-notes/chemistry/theory" to Routes.CLASS_THEORY,
        "/class-11-notes/biology" to Routes.CLASS_HUB,
        "/class-11-notes/biology/theory" to Routes.CLASS_THEORY,
        "/class-11-notes/mathematics" to Routes.CLASS_HUB,
        "/class-11-notes/mathematics/theory" to Routes.CLASS_THEORY,
        "/class-11-notes/english" to Routes.CLASS_HUB,
        "/class-11-notes/english/theory" to Routes.CLASS_THEORY,
        "/class-11-notes/nepali" to Routes.CLASS_HUB,
        "/class-11-notes/nepali/theory" to Routes.CLASS_THEORY,
        "/class-12-notes/physics" to Routes.CLASS_HUB,
        "/class-12-notes/physics/theory" to Routes.CLASS_THEORY,
        "/class-12-notes/chemistry" to Routes.CLASS_HUB,
        "/class-12-notes/chemistry/theory" to Routes.CLASS_THEORY,
        "/class-12-notes/biology" to Routes.CLASS_HUB,
        "/class-12-notes/biology/theory" to Routes.CLASS_THEORY,
        "/class-12-notes/mathematics" to Routes.CLASS_HUB,
        "/class-12-notes/mathematics/theory" to Routes.CLASS_THEORY,
        "/class-12-notes/english" to Routes.CLASS_HUB,
        "/class-12-notes/english/theory" to Routes.CLASS_THEORY,
        "/class-12-notes/nepali" to Routes.CLASS_HUB,
        "/class-12-notes/nepali/theory" to Routes.CLASS_THEORY,
        // D2/D3/D4 chapter-detail + topic hrefs (/{track}/{subject}/chapters/{unit}
        // and .../topics/{topic}) are resolved in resolveKnownNativeRoute via
        // Routes.chapterDetail/topic — template keys here could never
        // exact-match a concrete href, so they are not listed in this map.
        "/subjects" to Routes.SUBJECTS,
        "/syllabus" to Routes.OFFICIAL_SYLLABUS,
        // Wave 2 — Labs & interactives (6)
        "/lab" to Routes.LAB,
        "/lab/3d" to Routes.LAB_TOPIC,
        "/lab/bio-3d-organelles" to Routes.LAB_TOPIC,
        "/lab/theory" to Routes.LAB_TOPIC,
        "/ad-p-table" to Routes.AD_P_TABLE,
        "/periodic-table" to Routes.PERIODIC_TABLE,
        // Wave 2 — General-knowledge banks (8)
        "/loksewa" to Routes.LOKSEWA,
        "/loksewa/geography-of-nepal" to Routes.LOKSEWA_TOPIC,
        "/loksewa/history" to Routes.LOKSEWA_TOPIC,
        "/loksewa/environment" to Routes.LOKSEWA_TOPIC,
        "/world-knowledge" to Routes.WORLD_KNOWLEDGE,
        "/world-knowledge/general-knowledge" to Routes.WORLD_KNOWLEDGE_TOPIC,
        "/world-knowledge/current-affairs" to Routes.WORLD_KNOWLEDGE_TOPIC,
        "/world-knowledge/global-topics" to Routes.WORLD_KNOWLEDGE_TOPIC,
        // Wave 2 — News & thin surfaces (9)
        "/announcements" to Routes.ANNOUNCEMENTS,
        "/changelog" to Routes.CHANGELOG,
        "/notice" to Routes.NOTICE,
        "/exam-countdown" to Routes.EXAM_COUNTDOWN,
        "/referrals" to Routes.REFERRALS,
        "/site-index" to Routes.SITE_INDEX,
        "/levels" to Routes.LEVELS,
        "/feedback" to Routes.FEEDBACK,
        "/status" to Routes.STATUS,
        // Wave 3 Cluster A — progress and quiz history (11)
        "/dashboard" to Routes.DASHBOARD,
        "/progress" to Routes.PROGRESS,
        "/report-card" to Routes.REPORT_CARD,
        "/streaks" to Routes.STREAKS,
        "/achievements" to Routes.ACHIEVEMENTS,
        "/ai-quiz/history" to Routes.AI_QUIZ_HISTORY,
        "/leaderboard" to Routes.LEADERBOARD,
        "/certificates" to Routes.CERTIFICATES,
        "/analytics" to Routes.ANALYTICS,
        "/bookmarks" to Routes.BOOKMARKS,
        "/practice/history" to Routes.PRACTICE_HISTORY,
        // Wave 3 Cluster B — manifest corpus and native math (12)
        "/pyqs" to Routes.PYQS,
        // Bare route: destination declares subject arg with default "" —
        // the template would pass the literal "{subject}" through.
        "/formulas" to Routes.FORMULAS,
        "/practical" to Routes.PRACTICAL,
        "/legend" to Routes.LEGEND,
        "/theorems" to Routes.THEOREMS,
        "/derivations" to Routes.DERIVATIONS,
        "/graphs" to Routes.GRAPHS,
        "/science-graph-bank" to Routes.SCIENCE_GRAPH_BANK,
        "/resources" to Routes.RESOURCES,
        "/resources/physics-xi" to Routes.RESOURCES_PHYSICS_XI,
        "/resources/mathematics-xi" to Routes.RESOURCES_MATHEMATICS_XI,
        "/pdfs" to Routes.PDFS,
        // Wave 3 Cluster C — knowledge bank and lessons (10)
        "/knowledge" to Routes.KNOWLEDGE,
        "/knowledge/pro" to Routes.KNOWLEDGE_PRO,
        "/knowledge/numerical-physics" to Routes.KNOWLEDGE_NUMERICAL_PHYSICS,
        "/knowledge/numerical-chemistry" to Routes.KNOWLEDGE_NUMERICAL_CHEMISTRY,
        "/knowledge/biology-diagrams" to Routes.KNOWLEDGE_BIOLOGY_DIAGRAMS,
        "/knowledge/grammar" to Routes.KNOWLEDGE_GRAMMAR,
        "/knowledge/writing" to Routes.KNOWLEDGE_WRITING,
        "/knowledge/byakaran" to Routes.KNOWLEDGE_BYAKARAN,
        "/knowledge/analytical-geometry" to Routes.KNOWLEDGE_ANALYTICAL_GEOMETRY,
        "/lessons" to Routes.LESSONS,
        // Wave 3 Cluster D — AI surfaces (12)
        "/chat/nepali" to Routes.CHAT_NEPALI,
        "/chat/grammar" to Routes.CHAT_GRAMMAR,
        "/ai" to Routes.AI_TOOLS,
        "/ai/math" to Routes.AI_MATH,
        "/ai/deep-dive" to Routes.AI_DEEP_DIVE,
        "/ai/mindmap-generator" to Routes.AI_MINDMAP_GENERATOR,
        "/ai/paraphraser" to Routes.AI_PARAPHRASER,
        "/ai/writing-coach" to Routes.AI_WRITING_COACH,
        "/ai/vocabulary-builder" to Routes.AI_VOCABULARY_BUILDER,
        "/ai/language-translation" to Routes.AI_LANGUAGE_TRANSLATION,
        "/ai/question-assistant" to Routes.AI_QUESTION_ASSISTANT,
        "/ai/practical-assistant" to Routes.AI_PRACTICAL_ASSISTANT,
        "/ai/diagrams" to Routes.AI_DIAGRAMS,
        "/ai/tutor" to Routes.AI_TUTOR_CONSOLE,
        "/ai/search" to Routes.AI_SEARCH,
        "/ai/workspace" to Routes.AI_WORKSPACE,
        "/ai/subjects" to Routes.AI_SUBJECTS,
        "/ai/history" to Routes.AI_HISTORY,
        "/ai-quiz" to Routes.AI_QUIZ,
        // Wave 3 Cluster E — account and exam aggregation (10)
        "/billing" to Routes.BILLING,
        "/credits" to Routes.CREDITS,
        "/users" to Routes.USERS,
        "/profile/edit" to Routes.PROFILE_EDIT,
        // Web Info "Details" tab — native record editor shows every public field.
        "/profile/details" to Routes.PROFILE_EDIT,
        // Bare route, same reason as /formulas above.
        "/mindmap" to Routes.MINDMAP,
        "/exams" to Routes.EXAMS,
        "/exams/neb" to Routes.EXAM_NEB,
        "/exams/cee" to Routes.EXAM_CEE,
        "/exams/ioe" to Routes.EXAM_IOE,
        "/cee-entrance" to Routes.CEE_ENTRANCE,
        "/ioe-entrance" to Routes.IOE_ENTRANCE,
        "/quiz" to Routes.QUIZ_BANK,
        // Native structure + WebView content pages
        "/mind-studio" to Routes.MIND_STUDIO,
        "/about" to Routes.ABOUT,
        "/what-it-has" to Routes.WHAT_IT_HAS,
        "/features" to Routes.FEATURES,
        "/how-it-works" to Routes.HOW_IT_WORKS,
        "/blog" to Routes.BLOG,
        "/neb-updates" to Routes.NEB_UPDATES,
        "/official-sources" to Routes.OFFICIAL_SOURCES,
        "/contact" to Routes.CONTACT,
        "/help" to Routes.HELP,
        "/sitemap-page" to Routes.SITEMAP_PAGE,
        "/legal/privacy" to Routes.LEGAL_PRIVACY,
        "/legal/terms" to Routes.LEGAL_TERMS,
        "/legal/cookies" to Routes.LEGAL_COOKIES,
        "/legal/purchases" to Routes.LEGAL_PURCHASES,
        "/legal/data-safety" to Routes.LEGAL_DATA_SAFETY,
        "/legal/content-rating" to Routes.LEGAL_CONTENT_RATING,
        "/legal/attribution" to Routes.LEGAL_ATTRIBUTION,
        "/legal/takedown" to Routes.LEGAL_TAKEDOWN,
        "/school" to Routes.SCHOOL,
        "/teachers" to Routes.TEACHERS,
        "/parents" to Routes.PARENTS,
        "/plans" to Routes.PLANS,
    )

    /**
     * Owner-only and auxiliary web routes wired natively. `/owner` and
     * `/owner/users` now resolve to native owner screens (OwnerGate); the rest
     * are WebView structure routes. All of them are in the nav registry so a
     * deep link can still reach them.
     */
    val webViewRoutes: Map<String, String> = mapOf(
        "/ai/quad" to Routes.AI_QUAD,
        "/admin" to Routes.ADMIN,
        "/owner" to Routes.OWNER,
        "/owner/users" to Routes.OWNER_USERS,
        "/owner/premium" to Routes.OWNER_PREMIUM,
        "/controller" to Routes.CONTROLLER,
        "/legal/delete-account" to Routes.LEGAL_DELETE_ACCOUNT,
    )

    val stubs: List<Stub> = emptyList()

    /**
     * Documented web-only pages beyond the section-level exceptions (the
     * whole "owner" nav section and ownerOnly items are exceptions by plan §1).
     */
    val exceptions: Set<String> = emptySet()

    private fun exception(href: String) = href
}

/** App links handled by the shell (see AndroidManifest.xml intent filters). */
object DeepLinks {
    const val CUSTOM = "rn://app"
    const val WEB_ROOT = "https://harindrasah.com.np"
}

/**
 * One-shot navigation channel for intents that arrive while the app is
 * running or cold-starting: [MainActivity] parses FCM payload extras
 * (`navigateTo`, `roomId`) and posts the destination route here; the shell
 * consumes it exactly once after the NavHost is up.
 */
object PendingRoute {
    val route = kotlinx.coroutines.flow.MutableStateFlow<String?>(null)

    fun post(target: String) {
        route.value = target
    }

    fun consume() {
        route.value = null
    }
}

/**
 * App frame tabs — the website's `APP_TABS` (Home / Learn / AI Tools /
 * Community / My Space; see `frontend/lib/core/navigation.ts`), resolved to the
 * native routes the website hrefs map to. Order, labels and icons are the
 * web's, not an invented set.
 */
private val topDestinations: List<AppTab> = APP_TABS

private fun NavHostController.navigateSafely(
    route: String,
    builder: androidx.navigation.NavOptionsBuilder.() -> Unit = {},
) {
    runCatching { navigate(route, builder) }
        .onFailure { android.util.Log.e("RnNavHost", "Navigation failed for $route", it) }
}

private fun NavHostController.popBackSafely() {
    // Ignore repeated taps while the destination underneath is still entering.
    if (currentBackStackEntry?.lifecycle?.currentState != androidx.lifecycle.Lifecycle.State.RESUMED) return
    if (previousBackStackEntry != null) {
        popBackStack()
    } else if (currentDestination?.route != Routes.HOME) {
        resetToHome()
    }
}

private fun NavHostController.resetToHome() {
    navigateSafely(Routes.HOME) {
        popUpTo(graph.id) { inclusive = false }
        launchSingleTop = true
    }
}

@Composable
private fun KnowledgeRoute(
    navController: NavHostController,
    topic: String?,
    chapterId: String? = null,
    kind: String = "theory",
    onOpenPath: (String) -> Unit,
    onOpenNativeRoute: (String) -> Unit,
) {
    KnowledgeScreen(
        topic = topic,
        chapterId = chapterId,
        kind = kind,
        onBack = { navController.popBackSafely() },
        onOpenTopic = { onOpenNativeRoute(Routes.knowledgeTopic(it)) },
        onOpenChapter = { section, chapter, selectedKind ->
            onOpenNativeRoute(Routes.knowledgeChapter(section, chapter, selectedKind))
        },
        onOpenPath = onOpenPath,
        onSignIn = { navController.navigateSafely(Routes.AUTH_LOGIN) },
        onGoHome = { navController.navigateSafely(Routes.HOME) { launchSingleTop = true } },
    )
}

@Composable
fun RnNavHost() {
    val navController = rememberNavController()
    val backStackEntry by navController.currentBackStackEntryAsState()
    val currentDestination = backStackEntry?.destination
    LaunchedEffect(currentDestination?.route) {
        com.ravikisan.platform.compose.core.telemetry.ScreenCrashReporter.recordScreen(currentDestination?.route)
    }

    // FCM deep links (RnFirebaseMessagingService puts `navigateTo`/`roomId`
    // extras on the launch intent): navigate once, exactly.
    val pendingRoute by PendingRoute.route.collectAsState()
    // Declared before the splash block: the splash holds until identification ends.
    val shellViewModel: AppShellViewModel = hiltViewModel()
    val accountState by shellViewModel.state.collectAsStateWithLifecycle()
    val inboxRevision by com.ravikisan.platform.compose.data.fcm.DeviceInbox.revision.collectAsStateWithLifecycle()
    val inboxContext = androidx.compose.ui.platform.LocalContext.current
    val deviceAlerts = androidx.compose.runtime.remember(accountState.user?.id, inboxRevision) {
        val oneYearAgo = System.currentTimeMillis() - 365L * 24 * 60 * 60 * 1000
        com.ravikisan.platform.compose.data.fcm.DeviceInbox.entries(inboxContext, accountState.user?.id)
            .filter { it.time > 0L && it.time >= oneYearAgo }
    }
    val shellState = accountState.copy(unreadCount = accountState.unreadCount + deviceAlerts.count { it.unread })
    var showOpeningSplash by rememberSaveable { mutableStateOf(true) }
    // Hold the splash until the account is identified (tier resolved), with a
    // minimum brand beat and a hard cap so a slow network never traps the splash.
    LaunchedEffect(showOpeningSplash, pendingRoute, shellState.identifying) {
        if (!showOpeningSplash) return@LaunchedEffect
        if (pendingRoute != null) {
            showOpeningSplash = false
            return@LaunchedEffect
        }
        delay(600L)
        if (shellState.identifying) {
            withTimeoutOrNull(2500L) {
                snapshotFlow { shellState.identifying }.first { !it }
            }
        }
        showOpeningSplash = false
    }
    LaunchedEffect(pendingRoute) {
        pendingRoute?.let { target ->
            if (target.startsWith(Routes.AUTH_SIGNUP + "?ref=")) {
                if (shellState.user == null) {
                    navController.navigateSafely(Routes.AUTH_SIGNUP) { launchSingleTop = true }
                    navController.currentBackStackEntry?.savedStateHandle?.set("ref", target.substringAfter("?ref="))
                }
            } else {
                navController.navigateSafely(target) { launchSingleTop = true }
            }
            PendingRoute.consume()
        }
    }

    val onTopLevelTab = topDestinations.any { dest ->
        currentDestination?.hierarchy?.any { it.route == dest.route } == true
    }
    val openNativeRoute: (String) -> Unit = { route ->
        navController.navigateSafely(route) { launchSingleTop = true }
    }
    val openCorpusItem: (String, CorpusItem) -> Unit = { catalog, item ->
        val level = if (catalog in setOf("theorem-index", "derivations-data", "graphs", "resources-xi", "docs-catalog")) {
            StudyAccessLevel.PRO
        } else {
            StudyAccessLevel.PLUS
        }
        openNativeRoute(Routes.corpus(catalog, item.id, item.title, level))
    }
    val resolveKnownNativeRoute: (String) -> String? = { rawHref ->
        // Recovery links carry query/hash proofs; compare on the bare path.
        val href = rawHref.substringBefore('?').substringBefore('#')
        val parts = href.trim('/').split('/')
        when {
            href == "/" -> Routes.HOME
            // Chapter/topic web hrefs open the native detail screens (D2/D3/D4),
            // not the legacy unit reader. Routes helpers Uri-encode each segment.
            parts.size == 6 && parts[2] == "chapters" && parts[4] == "topics" -> {
                // Carry a `?tab=<id>` through so deep links open directly in
                // that tab; unknown ids resolve to Details on the screen side.
                val tabId = rawHref.substringAfter("tab=", "").substringBefore('&')
                    .let { runCatching { java.net.URLDecoder.decode(it, "UTF-8") }.getOrDefault(it) }
                Routes.topic(parts[0], parts[1], parts[3], parts[5], tabId.ifBlank { null })
            }
            parts.size == 4 && parts[2] == "chapters" ->
                Routes.chapterDetail(parts[0], parts[1], parts[3])
            href.startsWith("/lab/") -> Routes.LAB_TOPIC.replace("{id}", android.net.Uri.encode(href.removePrefix("/lab/")))
            href == "/mindmap" -> "mindmap"
            // /<track>/<subject>/mindmap opens the hub filtered to that subject.
            href.endsWith("/mindmap") -> {
                val subject = href.trim('/').split('/').getOrNull(1)
                if (subject.isNullOrBlank()) "mindmap"
                else Routes.MINDMAP.replace("{subject}", android.net.Uri.encode(subject))
            }
            // Subject sub-pages that have a native bank surface: open the
            // native screen instead of a generic WebView page.
            parts.size >= 3 && parts[0].endsWith("-notes") && parts[2] == "formulas" ->
                Routes.FORMULAS.replace("{subject}", android.net.Uri.encode(parts[1]))
            parts.size >= 3 && parts[0].endsWith("-notes") && parts[2] == "pyqs" -> Routes.PYQS
            href == "/practical" -> Routes.practical()
            href.startsWith("/practical/") -> {
                val segments = href.removePrefix("/practical/").trim('/').split('/')
                Routes.practical(segments.getOrNull(0), segments.getOrNull(1))
            }
            href.startsWith("/lessons/") -> Routes.lesson(href.removePrefix("/lessons/"))
            href.startsWith("/legend/") -> Routes.legendSubject(href.removePrefix("/legend/"))
            href.startsWith("/knowledge/") && parts.size == 2 -> Routes.knowledgeTopic(parts[1])
            href.startsWith("/knowledge/") && parts.size >= 3 -> Routes.knowledgeChapter(parts[1], parts[2])
            href == "/forgot-password" -> Routes.FORGOT_PASSWORD
            href == "/change-password" || href == Routes.CHANGE_PASSWORD -> Routes.CHANGE_PASSWORD
            // Reset links (Supabase `code` or Firebase `oobCode`, query or hash).
            href == "/reset-password" -> {
                val query = rawHref.substringAfter('?', "").substringBefore('#')
                val hash = rawHref.substringAfter('#', "")
                val params = listOf(query, hash).filter { it.isNotEmpty() }
                    .joinToString("&")
                    .split('&')
                    .filter { it.contains('=') }
                    .associate { it.substringBefore('=') to it.substringAfter('=') }
                Routes.resetPassword(
                    code = params["code"],
                    oobCode = params["oobCode"],
                )
            }
            // Native study paths pushed by the subject-hub unit card and
            // chapter-detail topic cards (D2/D3/D4): already route-shaped, so
            // pass through verbatim to reach the new destinations.
            parts.size == 4 && parts[0] == "chapter-detail" -> parts.joinToString("/")
            parts.size == 5 && parts[0] == "topic" -> parts.joinToString("/")
            parts.size >= 2 && parts[0] == "profile" && parts[1] !in setOf("edit", "details", "account", "people", "study") ->
                Routes.publicProfile(parts[1])
            else -> CurriculumRouteMap.nativeRouteForPath(href)
                ?: WebParity.live[href]
                ?: AiClusterNav.routeForWebHref(href)
                ?: WebParity.webViewRoutes[href]
        }
    }
    val openPath: (String) -> Unit = { href ->
        val cleanHref = href.trim()
        if (cleanHref.isNotEmpty()) {
            val route = resolveKnownNativeRoute(cleanHref)
                ?: if (cleanHref.startsWith("/")) {
                    val slugTitle = cleanHref.trim('/').substringAfterLast('/')
                        .replace('-', ' ')
                        .replaceFirstChar { it.uppercase() }
                        .ifBlank { "Study View" }
                    Routes.webPage(cleanHref, slugTitle)
                } else {
                    null
                }
            if (route != null) openNativeRoute(route)
        }
    }
    val openWebOrNative: (String) -> Boolean = { targetPath ->
        val resolved = resolveKnownNativeRoute(targetPath)
        if (resolved != null) {
            openNativeRoute(resolved)
            true
        } else {
            false
        }
    }

    val appContext = LocalContext.current.applicationContext
    // One-time welcome intro on first cold start while signed out.
    val startOnWelcome = remember(appContext) {
        com.ravikisan.platform.compose.data.session.SessionManager(appContext).getUser() == null &&
            !com.ravikisan.platform.compose.data.local.WelcomeIntroStore.hasSeen(appContext)
    }
    val fcmRegistrar = com.ravikisan.platform.compose.LocalFcmRegistrar.current
    val themePref = remember(appContext) {
        com.ravikisan.platform.compose.core.theme.ThemePreference(appContext)
    }
    val themeMode by themePref.observeThemeMode().collectAsStateWithLifecycle()
    val themesEnabled by themePref.observeThemesEnabled().collectAsStateWithLifecycle()
    val reducedMotion by themePref.observeReducedMotion().collectAsStateWithLifecycle()
    val themeIntensity by themePref.observeThemeIntensity().collectAsStateWithLifecycle()
    // Smoothness (Settings → Smooth animations) is the master motion switch:
    // OFF collapses route transitions to instant, exactly like Reduce motion.
    val sensoryPref = remember(appContext) {
        com.ravikisan.platform.compose.ui.components.shell.SensoryPreferences(appContext)
    }
    val smoothnessEnabled by sensoryPref.observeSmoothness().collectAsStateWithLifecycle()
    val motionEnabled = smoothnessEnabled && !reducedMotion
    val isDarkSurface = MaterialTheme.colorScheme.background.luminance() < 0.5f

    val coroutineScope = rememberCoroutineScope()

    LaunchedEffect(currentDestination?.route, shellState.user?.id) {
        shellViewModel.refresh()
    }
    val goTopLevel: (String) -> Unit = { rawRoute ->
        val signedIn = shellState.user != null
        val route = if (!signedIn && rawRoute != Routes.HOME && rawRoute != Routes.COMMUNITY) {
            Routes.AUTH_LOGIN
        } else rawRoute

        if (route == Routes.HOME && currentDestination?.route != Routes.HOME) {
            if (!navController.popBackStack(Routes.HOME, inclusive = false, saveState = true)) {
                navController.resetToHome()
            }
        } else if (currentDestination?.route != route) {
            navController.navigateSafely(route) {
                val startDestId = navController.graph.startDestinationId
                popUpTo(startDestId) {
                    saveState = true
                }
                launchSingleTop = true
                restoreState = true
            }
        }
    }

    // Owner directive: AI tools are Plus, Pro and Owner only in the app too.
    // Below Plus (Member/guest) every AI destination renders the locked card
    // instead of the tool, exactly like the website's minLevel: "plus" rows.
    val plusOnly: @Composable (content: @Composable () -> Unit) -> Unit = { content ->
        if (shellState.access.rank >= StudyAccessLevel.PLUS.rank) {
            content()
        } else {
            com.ravikisan.platform.compose.ui.screens.mynotes.SectionLockedCard(
                title = "AI Tools",
                description = "Verner chat, quizzes, diagrams and the AI studio.",
                onGoHome = { goTopLevel(Routes.HOME) },
                current = com.ravikisan.platform.compose.ui.screens.mynotes.studyToAccessLevel(shellState.access),
                required = com.ravikisan.platform.compose.ui.screens.mynotes.AccessLevel.PLUS,
                onSignIn = { navController.navigateSafely(Routes.AUTH_LOGIN) },
            )
        }
    }
    val memberOnly: @Composable (content: @Composable () -> Unit) -> Unit = { content ->
        if (shellState.access.rank >= StudyAccessLevel.MEMBER.rank) {
            content()
        } else {
            com.ravikisan.platform.compose.ui.screens.mynotes.SectionLockedCard(
                title = "AI Tools",
                description = "Sign in to use Verner AI tools.",
                onGoHome = { goTopLevel(Routes.HOME) },
                current = com.ravikisan.platform.compose.ui.screens.mynotes.studyToAccessLevel(shellState.access),
                required = com.ravikisan.platform.compose.ui.screens.mynotes.AccessLevel.MEMBER,
                onSignIn = { navController.navigateSafely(Routes.AUTH_LOGIN) },
            )
        }
    }

    // The website's section ladder (frontend/lib/core/navigation.ts
    // minLevel per href), enforced on the native destination so the app
    // cannot open a page above the viewer's rung:
    //   plus  → AI studio, exams/entrance, labs, curriculum, practice,
    //           planner/SRS/search/syllabus/community/leaderboard …
    //   pro   → analytics, journal, knowledge hubs, Loksewa/world
    //           knowledge, mock exams, PDFs, site index, levels …
    //   pro   → …, mind studio (Image Hub — Pro & Owner).
    //   owner → offline downloads.
    // Member-level sections and guest-visible pages stay ungated.
    val webTier: (String) -> StudyAccessLevel = { route ->
        val path = route.substringBefore('?')
        fun under(prefix: String, min: StudyAccessLevel): StudyAccessLevel? =
            if (path == prefix || path.startsWith("$prefix/") || path.startsWith("$prefix?")) min else null
        listOf(
            under(Routes.HOME, StudyAccessLevel.GUEST),
            under("community", StudyAccessLevel.GUEST),
            under("web-page", StudyAccessLevel.GUEST),
            under("exams/cee", StudyAccessLevel.GUEST),
            under("exams/ioe", StudyAccessLevel.GUEST),
            under("exams", StudyAccessLevel.GUEST),
            under(Routes.ONBOARDING, StudyAccessLevel.GUEST),
            under(Routes.PLANS, StudyAccessLevel.GUEST),
            under("dashboard", StudyAccessLevel.MEMBER),
            under("goals", StudyAccessLevel.MEMBER),
            under("settings", StudyAccessLevel.MEMBER),
            under("profile", StudyAccessLevel.MEMBER),
            under("notifications", StudyAccessLevel.MEMBER),
            under("progress", StudyAccessLevel.MEMBER),
            under("bookmarks", StudyAccessLevel.MEMBER),
            under("streaks", StudyAccessLevel.MEMBER),
            under("billing", StudyAccessLevel.MEMBER),
            under("credits", StudyAccessLevel.MEMBER),
            under("achievements", StudyAccessLevel.MEMBER),
            under("announcements", StudyAccessLevel.MEMBER),
            under(Routes.CHANGELOG, StudyAccessLevel.PLUS),
            under("feedback", StudyAccessLevel.MEMBER),
            under("status", StudyAccessLevel.MEMBER),
            under("notice", StudyAccessLevel.MEMBER),
            under("users", StudyAccessLevel.MEMBER),
            under(Routes.MY_NOTES, StudyAccessLevel.MEMBER),
            under(Routes.DOWNLOADS, StudyAccessLevel.OWNER),
            under(Routes.MIND_STUDIO, StudyAccessLevel.PRO),
            under(Routes.AD_P_TABLE, StudyAccessLevel.PLUS),
            under("lab", StudyAccessLevel.PLUS),
            // Native chapter/topic study pages mirror the web class-hub
            // rows (`/class-11-notes`, `/class-12-notes` minLevel: "plus",
            // frontend/lib/core/navigation.ts). Without these entries the
            // tierGate wrappers below would resolve GUEST and never lock.
            under("chapter-detail", StudyAccessLevel.PLUS),
            under("topic", StudyAccessLevel.PLUS),
            under("class-hub", StudyAccessLevel.PLUS),
            under("subjects", StudyAccessLevel.PLUS),
            under("syllabus", StudyAccessLevel.PLUS),
            under("pyqs", StudyAccessLevel.PLUS),
            under("practical", StudyAccessLevel.PLUS),
            under("legend", StudyAccessLevel.PLUS),
            under("neb-topics", StudyAccessLevel.PLUS),
            under("notes", StudyAccessLevel.MEMBER),
            under("search", StudyAccessLevel.MEMBER),
            under("planner", StudyAccessLevel.PLUS),
            under("srs", StudyAccessLevel.MEMBER),
            under("practice", StudyAccessLevel.MEMBER),
            under("quiz-bank", StudyAccessLevel.MEMBER),
            under("revision", StudyAccessLevel.PLUS),
            under("leaderboard", StudyAccessLevel.PLUS),
            under("schedule", StudyAccessLevel.PLUS),
            under("certificates", StudyAccessLevel.PLUS),
            under("referrals", StudyAccessLevel.MEMBER),
            under("formulas", StudyAccessLevel.PLUS),
            under("mindmap", StudyAccessLevel.PLUS),
            under("resources", StudyAccessLevel.MEMBER),
            under("exams/neb", StudyAccessLevel.PLUS),
            under("analytics", StudyAccessLevel.MEMBER),
            under("journal", StudyAccessLevel.PRO),
            under("knowledge", StudyAccessLevel.PRO),
            under("loksewa", StudyAccessLevel.PRO),
            under("world-knowledge", StudyAccessLevel.PRO),
            under("mock-exams", StudyAccessLevel.PRO),
            under("pdfs", StudyAccessLevel.PRO),
            under("site-index", StudyAccessLevel.PRO),
            under("levels", StudyAccessLevel.PRO),
            under("periodic-table", StudyAccessLevel.PRO),
            under("theorems", StudyAccessLevel.PRO),
            under("derivations", StudyAccessLevel.PRO),
            under("graphs", StudyAccessLevel.PRO),
            under("science-graph-bank", StudyAccessLevel.PRO),
            under("lessons", StudyAccessLevel.PRO),
            under("exam-countdown", StudyAccessLevel.PRO),
        ).filterNotNull().maxByOrNull { it.rank } ?: StudyAccessLevel.GUEST
    }
    val tierGate: @Composable (
        route: String,
        label: String,
        content: @Composable () -> Unit,
    ) -> Unit = { route, label, content ->
        androidx.compose.runtime.LaunchedEffect(shellState.access) {
            com.ravikisan.platform.compose.ui.components.ads.TieredAdGate.updateAccess(
                com.ravikisan.platform.compose.ui.screens.mynotes.studyToAccessLevel(shellState.access),
            )
        }
        val required = webTier(route)
        if (shellState.access.rank >= required.rank) {
            content()
        } else {
            com.ravikisan.platform.compose.ui.screens.mynotes.SectionLockedCard(
                title = label,
                description = "$label is available from the ${required.label} plan onwards.",
                onGoHome = { goTopLevel(Routes.HOME) },
                current = com.ravikisan.platform.compose.ui.screens.mynotes.studyToAccessLevel(shellState.access),
                required = com.ravikisan.platform.compose.ui.screens.mynotes.studyToAccessLevel(required),
                onSignIn = { navController.navigateSafely(Routes.AUTH_LOGIN) },
            )
        }
    }

    val topLevelRouteSet = remember { topDestinations.map { it.route }.toSet() }
    val readingRoutes = remember {
        setOf(
            Routes.ABOUT,
            Routes.WHAT_IT_HAS,
            Routes.FEATURES,
            Routes.HOW_IT_WORKS,
            Routes.NEB_UPDATES,
            Routes.CONTACT,
            Routes.HELP,
            Routes.SITEMAP_PAGE,
            Routes.LEGAL_PRIVACY,
            Routes.LEGAL_TERMS,
            Routes.LEGAL_COOKIES,
            Routes.LEGAL_PURCHASES,
            Routes.LEGAL_DATA_SAFETY,
            Routes.LEGAL_CONTENT_RATING,
            Routes.LEGAL_ATTRIBUTION,
            Routes.LEGAL_TAKEDOWN,
            Routes.LEGAL_DELETE_ACCOUNT,
            Routes.SCHOOL,
            Routes.TEACHERS,
            Routes.PARENTS,
        )
    }
    val ownTopBarRoutes = remember {
        setOf(
            Routes.SUBJECTS,
            Routes.LEARN,
            Routes.SETTINGS,
            Routes.CHANGE_PASSWORD,
            Routes.NOTIFICATIONS,
            Routes.MY_NOTES,
            Routes.AUTH,
            Routes.AUTH_LOGIN,
            Routes.AUTH_SIGNUP,
            Routes.STUDY_UNIT,
            Routes.MINDMAP,
            Routes.KNOWLEDGE,
            Routes.LESSONS,
            Routes.EXAMS,
            Routes.EXAM_NEB,
            Routes.EXAM_CEE,
            Routes.EXAM_IOE,
            Routes.CEE_ENTRANCE,
            Routes.IOE_ENTRANCE,
            Routes.SEARCH,
            Routes.USERS,
            Routes.PUBLIC_PROFILE,
            Routes.BOOKMARKS,
            Routes.PROFILE_EDIT,
            Routes.ADMIN,
            Routes.CONTROLLER,
            "practical/{subject}",
            "legend",
            "pyqs",
            "pyqs/{subject}",
            "exams/{track}",
            "lab",
            "class-hub/{slug}",
            "class-hub/{classSlug}/{subjectSlug}",
            "class-hub/{classSlug}/{subjectSlug}/theory",
            "web-page?path={path}&title={title}",
            Routes.MIND_STUDIO,
            Routes.BLOG,
            Routes.FORGOT_PASSWORD,
            Routes.RESET_PASSWORD,
            Routes.PLANS,
            Routes.AI_QUAD,
            Routes.AI_MATH,
            Routes.AI_QUIZ,
            Routes.QUIZ,
            Routes.SRS,
            Routes.ANALYTICS,
            Routes.MISTAKE_BANK,
            Routes.PROFILE_EDIT,
            Routes.ADMIN,
            Routes.CONTROLLER,
        )
    }
    val modalRouteSet = remember {
        setOf(
            Routes.AUTH,
            Routes.AUTH_LOGIN,
            Routes.AUTH_SIGNUP,
            Routes.SEARCH,
            Routes.NOTIFICATIONS,
            Routes.SETTINGS,
            Routes.FORGOT_PASSWORD,
            Routes.RESET_PASSWORD,
        )
    }

    val currentRoute = currentDestination?.route
    val isHomeRoute = currentRoute == Routes.HOME
    var homeChromeVisible by remember { mutableStateOf(true) }
    LaunchedEffect(currentRoute) {
        if (currentRoute != Routes.HOME) homeChromeVisible = true
    }
    // Hide-on-scroll for the other four tabs — Learn, AI Tools, Community,
    // Profile. Each of those screens forwards its scroll direction here via
    // BottomBarScrollSignal; Home keeps its own hero-coupled signal above.
    // Reset to visible whenever the tab changes so no tab opens bar-less.
    var bottomBarChromeVisible by remember { mutableStateOf(true) }
    LaunchedEffect(currentRoute) {
        bottomBarChromeVisible = true
    }
    val showShellChrome = (currentRoute == null || currentRoute !in ownTopBarRoutes) && !isHomeRoute
    // Bottom bar stays one tap away on deep screens (study unit, web, legal);
    // only the auth flow hides it (own full-screen intro/forms).
    val showBottomBar = currentRoute == null || currentRoute !in setOf(
        Routes.AUTH, Routes.AUTH_LOGIN, Routes.AUTH_SIGNUP,
        Routes.FORGOT_PASSWORD, Routes.RESET_PASSWORD,
    )
    val canNavigateBack = !onTopLevelTab && currentRoute != null
    val dispatcher = androidx.activity.compose.LocalOnBackPressedDispatcherOwner.current?.onBackPressedDispatcher
    val navigateBack: () -> Unit = {
        if (navController.currentBackStackEntry?.lifecycle?.currentState == androidx.lifecycle.Lifecycle.State.RESUMED) {
            if (dispatcher != null && navController.previousBackStackEntry != null) dispatcher.onBackPressed()
            else navController.popBackSafely()
        }
    }
    val activeBottomTabRoute = remember(currentRoute) {
        when {
            currentRoute == null -> Routes.HOME
            currentRoute in topLevelRouteSet -> currentRoute
            currentRoute == Routes.PRACTICE ||
                currentRoute.startsWith("practice/") ||
                currentRoute == Routes.QUIZ_BANK ||
                currentRoute == Routes.AI_QUIZ ||
                currentRoute == Routes.AI_QUIZ_HISTORY ||
                currentRoute == Routes.SRS ||
                currentRoute == Routes.REVISION ||
                currentRoute == Routes.MOCK_EXAMS ||
                currentRoute == Routes.EXAMS ||
                currentRoute.startsWith("exams/") ||
                currentRoute == Routes.STUDY_UNIT -> Routes.SUBJECTS
            currentRoute == Routes.MY_NOTES ||
                currentRoute == Routes.DOWNLOADS ||
                currentRoute == Routes.BOOKMARKS ||
                currentRoute == Routes.JOURNAL ||
                currentRoute == Routes.PROFILE_EDIT ||
                currentRoute == Routes.CREDITS ||
                currentRoute == Routes.BILLING ||
                currentRoute == Routes.REFERRALS ||
                currentRoute == Routes.SETTINGS -> Routes.PROFILE
            currentRoute == Routes.AI_TUTOR ||
                currentRoute.startsWith("ai") ||
                currentRoute.startsWith("chat/") -> Routes.AI_TOOLS
            currentRoute == Routes.COMMUNITY || currentRoute == Routes.LOUNGE_CHAT -> Routes.COMMUNITY
            currentRoute == Routes.LEARN ||
                currentRoute == Routes.OFFICIAL_SYLLABUS ||
                currentRoute == Routes.NOTES_ARCHIVE ||
                currentRoute == Routes.PYQS ||
                currentRoute.startsWith("formulas") ||
                currentRoute == Routes.DERIVATIONS ||
                currentRoute == Routes.THEOREMS ||
                currentRoute == Routes.PRACTICAL ||
                currentRoute == Routes.GRAPHS ||
                currentRoute == Routes.SCIENCE_GRAPH_BANK ||
                currentRoute.startsWith("mindmap") ||
                currentRoute == Routes.PDFS ||
                currentRoute == Routes.PERIODIC_TABLE ||
                currentRoute == Routes.AD_P_TABLE ||
                currentRoute.startsWith("class-hub") ||
                currentRoute.startsWith("legend") ||
                currentRoute.startsWith("resources") ||
                currentRoute.startsWith("corpus") ||
                currentRoute.startsWith("lab") ||
                currentRoute.startsWith("knowledge") ||
                currentRoute.startsWith("lessons") ||
                currentRoute.startsWith("loksewa") ||
                currentRoute.startsWith("world-knowledge") -> Routes.SUBJECTS
            // Unmapped utility pages (search/dashboard…) light no tab.
            else -> null
        }
    }

    val navigateAiOrPath: (String) -> Unit = { target ->
        if (target.startsWith("/")) openPath(target) else openNativeRoute(target)
    }

    com.ravikisan.platform.compose.ui.components.effects.RnAnimatedBackground(
        modifier = Modifier.fillMaxSize(),
    ) {
        androidx.compose.foundation.layout.Column(modifier = Modifier.fillMaxSize()) {
            // Floating Popup pill — takes zero layout space (no white bar).
            com.ravikisan.platform.compose.ui.components.common.GlobalErrorBanner(
                onOpenDownloads = { navController.navigateSafely(Routes.DOWNLOADS) },
                onRetry = { shellViewModel.refresh() },
            )
            // The navigation drawer is gone: every destination lives in Settings now.
            Scaffold(
            modifier = Modifier.weight(1f),
        topBar = {
            if (currentRoute in readingRoutes) {
                com.ravikisan.platform.compose.ui.components.shell.ReadingHeader(navigateBack)
            }
        },
        bottomBar = {
            if (showBottomBar) {
                AppBottomBar(
                    tabs = topDestinations,
                    currentRoute = activeBottomTabRoute,
                    access = shellState.access,
                    visible = if (isHomeRoute) homeChromeVisible else bottomBarChromeVisible,
                    onNavigate = { tab ->
                        when (tabAction(currentRoute, activeBottomTabRoute, tab.route)) {
                            TabAction.Stay -> Unit
                            TabAction.Switch -> goTopLevel(tab.route)
                            TabAction.ReturnToRoot -> {
                                // A deep link may have opened the detail without its parent.
                                if (!navController.popBackStack(tab.route, inclusive = false)) {
                                    navController.navigateSafely(tab.route) {
                                        popUpTo(Routes.HOME) { inclusive = false }
                                        launchSingleTop = true
                                    }
                                }
                            }
                        }
                    },
                )
            }
        },
        // Transparent scaffold so RnAnimatedBackground flows seamlessly edge-to-edge under header, content, and bottom bar.
        containerColor = androidx.compose.ui.graphics.Color.Transparent,
    ) { innerPadding ->
        Box(
            modifier = Modifier
                .fillMaxSize()
                .then(
                    if (isHomeRoute) {
                        Modifier
                    } else {
                        Modifier
                            .padding(innerPadding)
                            .consumeWindowInsets(innerPadding)
                    },
                ),
        ) {
        androidx.compose.runtime.CompositionLocalProvider(
            com.ravikisan.platform.compose.ui.components.shell.LocalBottomBarChromeVisibility provides
                { visible: Boolean -> bottomBarChromeVisible = visible },
        ) {
        NavHost(
            navController = navController,
            // Cold start: a signed-out first-run opens on the welcome intro
            // (route AUTH) before anything else; deep links and later launches
            // still land on Home as before.
            startDestination = if (startOnWelcome) Routes.AUTH else Routes.HOME,
            modifier = Modifier.fillMaxSize(),
            enterTransition = {
                if (!motionEnabled) androidx.compose.animation.EnterTransition.None
                else RnNavTransitions.resolveEnter(this, topLevelRouteSet, modalRouteSet)
            },
            exitTransition = {
                if (!motionEnabled) androidx.compose.animation.ExitTransition.None
                else RnNavTransitions.resolveExit(this, topLevelRouteSet, modalRouteSet)
            },
            popEnterTransition = {
                if (!motionEnabled) androidx.compose.animation.EnterTransition.None
                else RnNavTransitions.resolvePopEnter(this, topLevelRouteSet, modalRouteSet)
            },
            popExitTransition = {
                if (!motionEnabled) androidx.compose.animation.ExitTransition.None
                else RnNavTransitions.resolvePopExit(this, topLevelRouteSet, modalRouteSet)
            },
        ) {
            composable(
                route = Routes.HOME,
                deepLinks = listOf(
                    navDeepLink { uriPattern = DeepLinks.CUSTOM },
                    navDeepLink { uriPattern = DeepLinks.WEB_ROOT },
                    navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/*" },
                ),
            ) {
                HomeScreen(
                    onOpenSearch = { navController.navigateSafely(Routes.SEARCH) },
                    onOpenUnit = { unitId -> navController.navigateSafely(Routes.studyUnit(unitId)) },
                    onOpenLearn = { goTopLevel(Routes.SUBJECTS) },
                    onOpenPractice = { navController.navigateSafely(Routes.PRACTICE) },
                    onOpenAiTutor = { navController.navigateSafely(Routes.AI_TUTOR) },
                    onOpenCommunity = { navController.navigateSafely(Routes.COMMUNITY) },
                    onOpenAuth = { navController.navigateSafely(Routes.AUTH) },
                    // Registry-driven rail targets (quick links, spotlights and
                    // the section rails carry website hrefs, not native routes).
                    onOpenRoute = openPath,
                    // A streamed rail card is a preview; this opens the whole card.
                    onOpenRailCard = { path -> navController.navigateSafely(Routes.railCard(path)) },
                    unreadCount = shellState.unreadCount,
                    onOpenNotifications = { openNativeRoute(Routes.NOTIFICATIONS) },
                    onOpenProfile = { goTopLevel(Routes.PROFILE) },
                    onChromeVisibilityChanged = { homeChromeVisible = it },
                )
            }
            composable(
                route = Routes.RAIL_CARD,
                arguments = listOf(
                    navArgument("path") { type = NavType.StringType; defaultValue = "" },
                ),
            ) { entry ->
                com.ravikisan.platform.compose.ui.screens.rails.RailCardDetail(
                    path = entry.arguments?.getString("path").orEmpty(),
                    onBack = { navController.popBackSafely() },
                    onOpenWeb = openPath,
                )
            }
            composable(Routes.SETTINGS) {
                SettingsScreen(
                    onOpenAuth = { navController.navigateSafely(Routes.AUTH) },
                    onOpenLogin = { navController.navigateSafely(Routes.AUTH_LOGIN) },
                    onBack = { navController.popBackSafely() },
                    onNavigatePath = openPath,
                )
            }

            composable(Routes.AUTH) {
                WelcomeScreen(
                    onLogin = { navController.navigateSafely(Routes.AUTH_LOGIN) },
                    onSignup = { navController.navigateSafely(Routes.AUTH_SIGNUP) },
                    // The top-right "Home" pill: skip the intro for good and
                    // land on the app's home feed.
                    onHome = {
                        com.ravikisan.platform.compose.data.local.WelcomeIntroStore.markSeen(appContext)
                        navController.resetToHome()
                    },
                    onBack = if (navController.previousBackStackEntry != null) {
                        { navController.popBackSafely() }
                    } else {
                        null
                    },
                )
            }
            composable(Routes.AUTH_LOGIN) {
                LoginScreen(
                    onSignedIn = {
                        shellViewModel.refresh()
                        fcmRegistrar?.registerForSignedInUser()
                        val signedInUser = com.ravikisan.platform.compose.data.session.SessionManager(appContext).getUser()
                        com.ravikisan.platform.compose.data.fcm.AppNotificationHelper.showLoginSuccessNotification(
                            appContext,
                            signedInUser?.fullName,
                        )
                        // Timed follow-ups (5 min potential, 10 min one-time upgrade;
                        // owners get 10-minute awareness recalls instead).
                        com.ravikisan.platform.compose.data.notifications.PostLoginSequenceScheduler.schedule(appContext)
                        navController.resetToHome()
                    },
                    onSignup = {
                        navController.navigateSafely(Routes.AUTH_SIGNUP) {
                            popUpTo(Routes.AUTH_LOGIN) { inclusive = true }
                            launchSingleTop = true
                        }
                    },
                    onForgotPassword = { navController.navigateSafely(Routes.FORGOT_PASSWORD) },
                    // Consent links open the app's own legal screens.
                    onOpenTerms = { navController.navigateSafely(Routes.LEGAL_TERMS) },
                    onOpenPrivacy = { navController.navigateSafely(Routes.LEGAL_PRIVACY) },
                    onBack = if (navController.previousBackStackEntry != null) {
                        { navController.popBackSafely() }
                    } else {
                        null
                    },
                )
            }
            composable(
                route = Routes.FORGOT_PASSWORD,
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/forgot-password" }),
            ) {
                ForgotPasswordScreen(
                    onBackToLogin = { navController.popBackSafely() },
                )
            }
            composable(
                route = Routes.RESET_PASSWORD,
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/reset-password" }),
                arguments = listOf(
                    navArgument("code") {
                        type = NavType.StringType
                        defaultValue = ""
                    },
                    navArgument("oobCode") {
                        type = NavType.StringType
                        defaultValue = ""
                    },
                ),
            ) { entry ->
                ResetPasswordScreen(
                    code = entry.arguments?.getString("code")?.takeIf { it.isNotBlank() },
                    oobCode = entry.arguments?.getString("oobCode")?.takeIf { it.isNotBlank() },
                    onBackToLogin = { navController.navigateSafely(Routes.AUTH_LOGIN) },
                    onRequestNewLink = { navController.navigateSafely(Routes.FORGOT_PASSWORD) },
                )
            }
            composable(Routes.CHANGE_PASSWORD) {
                // Signed-in password change (Settings -> Change password). The
                // Firebase SDK re-authenticates with the current password first.
                com.ravikisan.platform.compose.ui.screens.auth.ChangePasswordScreen(
                    onBack = { navController.popBackSafely() },
                )
            }
            composable(Routes.AUTH_SIGNUP) { entry ->
                val invite by entry.savedStateHandle.getStateFlow("ref", "").collectAsStateWithLifecycle()
                SignupScreen(
                    initialReferralCode = invite,
                    onSignedUp = {
                        shellViewModel.refresh()
                        fcmRegistrar?.registerForSignedInUser()
                        val signedInUser = com.ravikisan.platform.compose.data.session.SessionManager(appContext).getUser()
                        com.ravikisan.platform.compose.data.fcm.AppNotificationHelper.showWelcomeNotification(
                            appContext,
                            signedInUser?.fullName,
                        )
                        com.ravikisan.platform.compose.data.notifications.PostLoginSequenceScheduler.schedule(appContext)
                        navController.resetToHome()
                    },
                    onLogin = {
                        navController.navigateSafely(Routes.AUTH_LOGIN) {
                            popUpTo(Routes.AUTH_SIGNUP) { inclusive = true }
                            launchSingleTop = true
                        }
                    },
                    onOpenTerms = { navController.navigateSafely(Routes.LEGAL_TERMS) },
                    onOpenPrivacy = { navController.navigateSafely(Routes.LEGAL_PRIVACY) },
                    onBack = if (navController.previousBackStackEntry != null) {
                        { navController.popBackSafely() }
                    } else {
                        null
                    },
                )
            }
            composable(Routes.LEARN) {
                SyllabusScreen(onOpenUnit = { unitId ->
                    navController.navigateSafely(Routes.studyUnit(unitId))
                })
            }
            composable(
                route = Routes.NEB_CLASS_11,
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/topics/class-11" }),
            ) {
                tierGate(Routes.NEB_CLASS_11, "Class 11 Topics") {
                    com.ravikisan.platform.compose.ui.screens.neb.NebClass11TopicsScreen(
                        onBack = { navController.popBackSafely() },
                        onOpenTopic = { s, u, t ->
                            navController.navigateSafely(Routes.nebClass11Topic(s, u, t))
                        },
                    )
                }
            }
            composable(
                route = Routes.NEB_CLASS_11_TOPIC,
                arguments = listOf(
                    navArgument("subject") { type = NavType.StringType },
                    navArgument("unit") { type = NavType.StringType },
                    navArgument("topicSlug") { type = NavType.StringType },
                ),
                deepLinks = listOf(
                    navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/topics/class-11/{subject}/{unit}/{topicSlug}" },
                ),
            ) { entry ->
                val s = runCatching { android.net.Uri.decode(entry.arguments?.getString("subject").orEmpty()) }
                    .getOrDefault(entry.arguments?.getString("subject").orEmpty())
                val u = runCatching { android.net.Uri.decode(entry.arguments?.getString("unit").orEmpty()) }
                    .getOrDefault(entry.arguments?.getString("unit").orEmpty())
                val t = runCatching { android.net.Uri.decode(entry.arguments?.getString("topicSlug").orEmpty()) }
                    .getOrDefault(entry.arguments?.getString("topicSlug").orEmpty())
                tierGate(Routes.NEB_CLASS_11_TOPIC, "NEB Topic") {
                    com.ravikisan.platform.compose.ui.screens.neb.NebClass11TopicContentScreen(
                        subject = s,
                        unitId = u,
                        topicSlug = t,
                        onBack = { navController.popBackSafely() },
                        onOpenTopic = { ns, nu, nt ->
                            navController.navigateSafely(Routes.nebClass11Topic(ns, nu, nt))
                        },
                    )
                }
            }
            composable(
                route = Routes.STUDY_UNIT,
                arguments = listOf(navArgument("unitId") { type = NavType.StringType }),
            ) { entry ->
                val unitId = runCatching {
                    android.net.Uri.decode(entry.arguments?.getString("unitId").orEmpty())
                }.getOrDefault(entry.arguments?.getString("unitId").orEmpty())
                StudyUnitScreen(
                    unitId = unitId,
                    onBack = { navController.popBackSafely() },
                    onNavigatePath = { targetPath ->
                        val resolved = resolveKnownNativeRoute(targetPath)
                        if (resolved != null) {
                            openNativeRoute(resolved)
                            true
                        } else {
                            // Let in-chapter topic / subpage links load directly inside the embedded WebView!
                            false
                        }
                    },
                )
            }
            composable(
                route = Routes.CHAPTER_DETAIL,
                arguments = listOf(
                    navArgument("classSlug") { type = NavType.StringType },
                    navArgument("subjectSlug") { type = NavType.StringType },
                    navArgument("unitId") { type = NavType.StringType },
                ),
                deepLinks = listOf(
                    navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/{classSlug}/{subjectSlug}/chapters/{unitId}" },
                ),
            ) { backStackEntry ->
                val classSlug = backStackEntry.arguments?.getString("classSlug").orEmpty()
                val subjectSlug = backStackEntry.arguments?.getString("subjectSlug").orEmpty()
                val unitId = backStackEntry.arguments?.getString("unitId").orEmpty()
                tierGate(Routes.CHAPTER_DETAIL, "Chapter") {
                    ChapterDetailScreen(
                        classSlug = classSlug,
                        subjectSlug = subjectSlug,
                        unitId = unitId,
                        onBack = { navController.popBackSafely() },
                        onOpenTopic = { cs, ss, ui, ts ->
                            navController.navigateSafely(Routes.topic(cs, ss, ui, ts))
                        },
                        onNavigatePath = openPath,
                        onOpenUrl = { url ->
                            runCatching {
                                appContext.startActivity(android.content.Intent(android.content.Intent.ACTION_VIEW, android.net.Uri.parse(url)))
                            }
                        },
                    )
                }
            }
            composable(
                route = Routes.TOPIC,
                arguments = listOf(
                    navArgument("classSlug") { type = NavType.StringType },
                    navArgument("subjectSlug") { type = NavType.StringType },
                    navArgument("unitId") { type = NavType.StringType },
                    navArgument("topicSlug") { type = NavType.StringType },
                    navArgument("tab") { type = NavType.StringType; defaultValue = "" },
                ),
                deepLinks = listOf(
                    navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/{classSlug}/{subjectSlug}/chapters/{unitId}/topics/{topicSlug}" },
                    navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/{classSlug}/{subjectSlug}/chapters/{unitId}/topics/{topicSlug}?tab={tab}" },
                ),
            ) { backStackEntry ->
                val classSlug = backStackEntry.arguments?.getString("classSlug").orEmpty()
                val subjectSlug = backStackEntry.arguments?.getString("subjectSlug").orEmpty()
                val unitId = backStackEntry.arguments?.getString("unitId").orEmpty()
                val topicSlug = backStackEntry.arguments?.getString("topicSlug").orEmpty()
                val requestedTab = backStackEntry.arguments?.getString("tab").orEmpty()
                tierGate(Routes.TOPIC, "Topic") {
                    TopicScreen(
                        classSlug = classSlug,
                        subjectSlug = subjectSlug,
                        unitId = unitId,
                        topicSlug = topicSlug,
                        requestedTab = requestedTab,
                        onBack = { navController.popBackSafely() },
                        onNavigatePath = openPath,
                        accessLevel = shellState.access,
                    )
                }
            }
            composable(Routes.SEARCH) {
                SearchScreen(
                    onBack = { navController.popBackSafely() },
                    onPapers = { text ->
                        val target = "/pyqs?q=" + android.net.Uri.encode(text)
                        navController.navigateSafely(Routes.PYQS + "?target=" + android.net.Uri.encode(target))
                    },
                    onOpenPaper = { classSlug, subjectSlug, year ->
                        navController.navigateSafely(Routes.pastPaperDetail(classSlug, subjectSlug, year))
                    },
                    onOpenUnit = { unitId ->
                        navController.navigateSafely(Routes.studyUnit(unitId))
                    },
                    onOpenChapter = { classSlug, subjectSlug, unitSlug ->
                        navController.navigateSafely(Routes.chapterDetail(classSlug, subjectSlug, unitSlug))
                    },
                    onOpenPractical = { subjectSlug, experiment ->
                        navController.navigateSafely(
                            "practical?subject=" + android.net.Uri.encode(subjectSlug) +
                                "&experiment=" + android.net.Uri.encode(experiment),
                        )
                    },
                    onOpenCommunity = {
                        navController.navigateSafely(Routes.COMMUNITY)
                    },
                    onFindStudent = { handle ->
                        val clean = handle.trim().removePrefix("@")
                        if (clean.length >= 2) navController.navigateSafely(Routes.publicProfile(clean))
                        else navController.navigateSafely(Routes.USERS)
                    },
                )
            }
            composable(Routes.PRACTICE) {
                PracticeHubScreen(
                    onStartQuiz = { quizId -> navController.navigateSafely(Routes.quiz(quizId)) },
                )
            }
            composable(
                route = Routes.PAST_PAPER_DETAIL,
                arguments = listOf(
                    navArgument("classSlug") { type = NavType.StringType },
                    navArgument("subjectSlug") { type = NavType.StringType },
                    navArgument("year") { type = NavType.IntType },
                ),
            ) { entry ->
                val classSlug = entry.arguments?.getString("classSlug").orEmpty()
                val subjectSlug = entry.arguments?.getString("subjectSlug").orEmpty()
                val year = entry.arguments?.getInt("year") ?: 2080
                com.ravikisan.platform.compose.ui.screens.pyqs.PastPaperDetailScreen(
                    classSlug = classSlug,
                    subjectSlug = subjectSlug,
                    year = year,
                    onBack = { navController.popBackSafely() },
                    onOpenPastQuestionAi = { gradeSlug, subjSlug, openGrid ->
                        navController.navigateSafely(Routes.pastQuestionAi(gradeSlug, subjSlug, openGrid))
                    },
                    onOpenAnswerChecker = { gradeSlug, subjName ->
                        navController.navigateSafely(Routes.answerChecker(gradeSlug, subjName))
                    },
                )
            }
            composable(
                route = Routes.PAST_QUESTION_AI,
                arguments = listOf(
                    navArgument("grade") { type = NavType.StringType; defaultValue = "class-11-notes" },
                    navArgument("subject") { type = NavType.StringType; defaultValue = "biology" },
                    navArgument("openGrid") { type = NavType.BoolType; defaultValue = false },
                ),
            ) { entry ->
                com.ravikisan.platform.compose.ui.screens.pyqs.PastQuestionAiScreen(
                    initialGradeSlug = entry.arguments?.getString("grade") ?: "class-11-notes",
                    initialSubjectSlug = entry.arguments?.getString("subject") ?: "biology",
                    openGridOnStart = entry.arguments?.getBoolean("openGrid") ?: false,
                    onBack = { navController.popBackSafely() },
                    onOpenQuestionAssistant = { subj, q ->
                        navController.navigateSafely(Routes.aiQuestionAssistant(subj, q))
                    },
                    onOpenAnswerChecker = { gradeSlug, subjName, q ->
                        navController.navigateSafely(Routes.answerChecker(gradeSlug, subjName, q))
                    },
                    onOpenDownloads = {
                        navController.navigateSafely(Routes.DOWNLOADS)
                    },
                )
            }
            composable(
                route = Routes.ANSWER_CHECKER,
                arguments = listOf(
                    navArgument("grade") { type = NavType.StringType; defaultValue = "class-11-notes" },
                    navArgument("subject") { type = NavType.StringType; defaultValue = "Biology" },
                    navArgument("question") { type = NavType.StringType; defaultValue = "" },
                ),
            ) { entry ->
                com.ravikisan.platform.compose.ui.screens.pyqs.AnswerCheckerScreen(
                    initialGradeSlug = entry.arguments?.getString("grade") ?: "class-11-notes",
                    initialSubject = entry.arguments?.getString("subject") ?: "Biology",
                    initialQuestion = entry.arguments?.getString("question") ?: "",
                    onBack = { navController.popBackSafely() },
                )
            }
            composable(
                route = Routes.QUIZ,
                arguments = listOf(navArgument("quizId") { type = NavType.StringType }),
            ) { entry ->
                val quizId = entry.arguments?.getString("quizId").orEmpty()
                PracticeQuizScreen(
                    setId = quizId,
                    onExit = { navController.popBackSafely() },
                )
            }
            composable(Routes.AI_TUTOR) { memberOnly { VeerChatScreen(onNavigate = navigateAiOrPath) } }
            composable(Routes.COMMUNITY) {
                val communityContext = LocalContext.current
                CommunityScreen(
                    access = shellState.access,
                    onOpenPath = openPath,
                    onOpenPlans = { navController.navigateSafely(Routes.PLANS) },
                    onSignIn = { navController.navigateSafely(Routes.AUTH_LOGIN) },
                    onOpenCeeSet = { set ->
                        // Practice slug → native quiz runner (questions + explanations);
                        // web path → in-app Study View. Trigger the CEE opening ad once.
                        val slug = set.practiceSlug?.trim().orEmpty()
                        val webPath = set.webPath?.trim().orEmpty()
                        if (slug.isNotEmpty() || webPath.isNotEmpty()) {
                            com.ravikisan.platform.compose.ui.components.ads.CeeSetAdGate.showOpeningAdOnce(communityContext) {
                                when {
                                    slug.isNotEmpty() -> navController.navigateSafely(Routes.quiz(slug))
                                    webPath.isNotEmpty() -> navController.navigateSafely(
                                        Routes.webPage(webPath, set.title),
                                    )
                                }
                            }
                        }
                    },
                    onOpenResources = {
                        // Resources are available on Plus, Pro & Owner tiers.
                        when {
                            shellState.access == StudyAccessLevel.GUEST -> navController.navigateSafely(Routes.AUTH_LOGIN)
                            shellState.access.rank < StudyAccessLevel.PLUS.rank -> navController.navigateSafely(Routes.PLANS)
                            else -> navController.navigateSafely(Routes.RESOURCES)
                        }
                    },
                )
            }
            composable(Routes.PROFILE) {
                ProfileScreen(
                    onOpenAuth = { navController.navigateSafely(Routes.AUTH) },
                    // The session is already wiped when this fires; refreshing
                    // the shell re-resolves guest tier for the whole app at once.
                    onSignedOut = {
                        shellViewModel.refresh()
                        navController.navigateSafely(Routes.HOME) {
                            popUpTo(Routes.HOME) { inclusive = false }
                            launchSingleTop = true
                        }
                    },
                    onOpenRecord = { navController.navigateSafely(Routes.PROFILE_EDIT) },
                    onNavigatePath = openPath,
                )
            }
            composable(Routes.NOTIFICATIONS) {
                NotificationsScreen(
                    onUnreadChanged = shellViewModel::setUnread,
                    onBack = { navController.popBackSafely() },
                    onOpenAuth = { navController.navigateSafely(Routes.AUTH) },
                )
            }
            composable(
                route = Routes.ONBOARDING,
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/onboarding" }),
            ) {
                OnboardingScreen(onSaved = { navController.navigateSafely(Routes.HOME) { launchSingleTop = true } })
            }
            composable(
                route = Routes.GOALS,
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/goals" }),
            ) {
                GoalsScreen(onOpenOnboarding = { navController.navigateSafely(Routes.ONBOARDING) })
            }
            composable(
                route = Routes.SCHEDULE,
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/schedule" }),
            ) {
                tierGate(Routes.SCHEDULE, "Study Schedule") {
                    ScheduleScreen(
                        onOpenGoals = { navController.navigateSafely(Routes.GOALS) },
                        onOpenPlanner = { navController.navigateSafely(Routes.PLANNER) },
                    )
                }
            }
            composable(
                route = Routes.JOURNAL,
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/journal" }),
            ) {
                tierGate(Routes.JOURNAL, "Study Journal") {
                    JournalScreen(onBackToStudyDesk = { navController.popBackSafely() })
                }
            }

            // ── Wave 2: Labs, GK banks & thin surfaces ──────────────────────
            composable(
                route = Routes.LAB,
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/lab" }),
            ) {
                tierGate(Routes.LAB, "Virtual Labs") {
                    // Labs close their parity gap via the same-origin WebView
                    // chrome (android-native-labs-decision.md option (a)): the
                    // website's full Canvas 2D + Three.js 3D lab registry renders
                    // unmodified; the reduced native Canvas catalog is retired.
                    // Shell AppHeader owns back/menu → showBackButton=false.
                    WebContentScreen(
                        path = "/lab",
                        title = "Virtual Labs",
                        onBack = { navController.popBackSafely() },
                        onNavigatePath = openWebOrNative,
                        showBackButton = false,
                    )
                }
            }
            composable(
                route = Routes.LAB_TOPIC,
                arguments = listOf(navArgument("id") { type = NavType.StringType }),
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/lab/{id}" }),
            ) { entry ->
                tierGate(Routes.LAB_TOPIC, "Virtual Labs") {
                    // Same WebView bridge as the /lab hub: one site, one chrome.
                    // The id arg arrives percent-encoded (resolveKnownNativeRoute
                    // re-encodes it); decode before building the website path.
                    val labId = android.net.Uri.decode(entry.arguments?.getString("id").orEmpty())
                    WebContentScreen(
                        path = "/lab/$labId",
                        title = "Virtual Lab",
                        onBack = { navController.popBackSafely() },
                        onNavigatePath = openWebOrNative,
                        showBackButton = false,
                    )
                }
            }
            composable(
                route = Routes.AD_P_TABLE,
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/ad-p-table" }),
            ) {
                tierGate(Routes.AD_P_TABLE, "Ad P Table & CEE") {
                    // Native, fully local 118-element table (Phase C). The web
                    // version is still one tap away from inside the screen.
                    com.ravikisan.platform.compose.ui.screens.info.PeriodicTable118Screen(
                        isAdvanced = true,
                    )
                }
            }
            composable(
                route = Routes.PERIODIC_TABLE,
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/periodic-table" }),
            ) {
                tierGate(Routes.PERIODIC_TABLE, "Periodic Table & CEE") {
                    com.ravikisan.platform.compose.ui.screens.info.PeriodicTable118Screen(
                        isAdvanced = false,
                    )
                }
            }

            composable(
                route = Routes.LOKSEWA,
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/loksewa" }),
            ) {
                tierGate(Routes.LOKSEWA, "Loksewa GK") {
                    KnowledgeHubScreen(
                        kind = "loksewa",
                        title = "Loksewa GK",
                        subtitle = "Prepare for Loksewa with curated materials and practice sets.",
                        onOpenTopic = { slug -> navController.navigateSafely("loksewa/${android.net.Uri.encode(slug)}") },
                    )
                }
            }
            composable(
                route = Routes.LOKSEWA_TOPIC,
                arguments = listOf(navArgument("topic") { type = NavType.StringType }),
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/loksewa/{topic}" }),
            ) { entry ->
                tierGate(Routes.LOKSEWA_TOPIC, "Loksewa GK") {
                    KnowledgeTopicScreen(
                        kind = "loksewa",
                        slug = entry.arguments?.getString("topic").orEmpty(),
                    )
                }
            }
            composable(
                route = Routes.WORLD_KNOWLEDGE,
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/world-knowledge" }),
            ) {
                tierGate(Routes.WORLD_KNOWLEDGE, "World Knowledge") {
                    KnowledgeHubScreen(
                        kind = "world-knowledge",
                        title = "World Knowledge",
                        subtitle = "Explore general knowledge, current affairs, and global topics.",
                        onOpenTopic = { slug -> navController.navigateSafely("world-knowledge/${android.net.Uri.encode(slug)}") },
                    )
                }
            }
            composable(
                route = Routes.WORLD_KNOWLEDGE_TOPIC,
                arguments = listOf(navArgument("topic") { type = NavType.StringType }),
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/world-knowledge/{topic}" }),
            ) { entry ->
                tierGate(Routes.WORLD_KNOWLEDGE_TOPIC, "World Knowledge") {
                    KnowledgeTopicScreen(
                        kind = "world-knowledge",
                        slug = entry.arguments?.getString("topic").orEmpty(),
                    )
                }
            }

            composable(
                route = Routes.ANNOUNCEMENTS,
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/announcements" }),
            ) { tierGate(Routes.ANNOUNCEMENTS, "Announcements") { AnnouncementsScreen() } }
            composable(
                route = Routes.CHANGELOG,
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/changelog" }),
            ) {
                tierGate(Routes.CHANGELOG, "What's New") {
                    ChangelogScreen(onGoHome = { navController.navigateSafely(Routes.HOME) { launchSingleTop = true } })
                }
            }
            composable(
                route = Routes.NOTICE,
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/notice" }),
            ) { tierGate(Routes.NOTICE, "Notice Board") { NoticeScreen() } }
            composable(
                route = Routes.EXAM_COUNTDOWN,
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/exam-countdown" }),
            ) { tierGate(Routes.EXAM_COUNTDOWN, "Exam Countdown") { ExamCountdownScreen() } }
            composable(
                route = Routes.REFERRALS,
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/referrals" }),
            ) {
                tierGate(Routes.REFERRALS, "Refer and Earn") {
                    ReferralsScreen(
                        onBack = navigateBack,
                        onOpenCommunitySearch = { _ -> navController.navigateSafely(Routes.USERS) },
                    )
                }
            }
            composable(
                route = Routes.SITE_INDEX,
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/site-index" }),
            ) {
                tierGate(Routes.SITE_INDEX, "Everything Index") {
                    SiteIndexScreen(onNavigatePath = openPath)
                }
            }
            composable(
                route = Routes.LEVELS,
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/levels" }),
            ) { tierGate(Routes.LEVELS, "Curriculum Levels") { LevelsScreen() } }
            composable(
                route = Routes.FEEDBACK,
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/feedback" }),
            ) { tierGate(Routes.FEEDBACK, "Send Feedback") { FeedbackScreen() } }
            composable(
                route = Routes.STATUS,
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/status" }),
            ) {
                tierGate(Routes.STATUS, "Platform Status") {
                    StatusScreen(
                        onGoHome = { navController.navigateSafely(Routes.HOME) { launchSingleTop = true } },
                        onNavigatePath = openPath,
                    )
                }
            }

            // ── Wave 1 promotions (study tools, personal stores, readers, curriculum) ──
            composable(
                route = Routes.STUDY_PLAN,
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/study-plan" }),
            ) {
                StudyPlanHubScreen(
                    onBack = navigateBack,
                    onNavigateRoute = { route ->
                        val target = when (route) {
                            "srs" -> Routes.SRS
                            "formulas" -> "formulas"
                            "mock-exams" -> Routes.MOCK_EXAMS
                            "practice" -> Routes.PRACTICE
                            "ai-tools" -> Routes.AI_TUTOR
                            else -> Routes.HOME
                        }
                        navController.navigateSafely(target)
                    },
                )
            }
            composable(
                route = Routes.PLANNER,
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/planner" }),
            ) {
                tierGate(Routes.PLANNER, "Weekly Planner") {
                    PlannerScreen(
                        onOpenDashboard = { navController.navigateSafely(Routes.DASHBOARD) },
                        onOpenSettings = { navController.navigateSafely(Routes.SETTINGS) },
                        onOpenTopic = { href ->
                            // Web href /<class>/<subject>/chapters/<unit>/topics/<topic>
                            // → class-scoped unit reader <class>:<subject>:<unit>.
                            val parts = href.trim('/').split('/')
                            if (parts.size >= 5 && parts[2] == "chapters") {
                                navController.navigateSafely(Routes.studyUnit("${parts[0]}:${parts[1]}:${parts[3]}"))
                            }
                        },
                    )
                }
            }
            composable(
                route = Routes.SRS,
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/srs" }),
            ) {
                tierGate(Routes.SRS, "Spaced Repetition") {
                    SrsScreen(
                        onOpenPyqs = { navController.navigateSafely(Routes.PYQS) },
                        onBack = navigateBack,
                    )
                }
            }
            composable(
                route = Routes.MY_NOTES,
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/my-notes" }),
            ) {
                tierGate(Routes.MY_NOTES, "My Notes") {
                    MyNotesScreen(onBack = { navController.popBackSafely() })
                }
            }
            composable(
                route = Routes.DOWNLOADS,
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/downloads" }),
            ) {
                tierGate(Routes.DOWNLOADS, "Offline Study") {
                    DownloadsScreen(
                        onGoHome = { navController.navigateSafely(Routes.HOME) { launchSingleTop = true } },
                        onOpenPyqBank = { navController.navigateSafely(Routes.PYQS) },
                    )
                }
            }
            composable(
                route = Routes.NOTES_ARCHIVE,
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/notes" }),
            ) {
                // Website tier: /notes = plus (navigation.ts curriculumItems).
                tierGate(Routes.NOTES_ARCHIVE, "Notes Archive") {
                    NotesArchiveScreen(
                        onOpenPractical = { navController.navigateSafely(Routes.practical()) },
                        onOpenPracticalSubject = { slug -> navController.navigateSafely(Routes.practical(slug)) },
                        onOpenSearch = { navController.navigateSafely(Routes.SEARCH) },
                    )
                }
            }
            composable(
                route = Routes.NOTE_LIBRARY,
                deepLinks = listOf(
                    navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/note-library" },
                ),
            ) {
                // Task 2: indexed library. Bundled theory notes read offline;
                // the concept corpus stays indexed-only (106 MB is not shippable).
                com.ravikisan.platform.compose.ui.screens.notes.NoteLibraryScreen(
                    onNavigatePath = openPath,
                )
            }
            composable(
                route = Routes.REVISION,
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/revision" }),
            ) {
                RevisionScreen(
                    onOpenSrs = { navController.navigateSafely(Routes.SRS) },
                    onOpenGoals = { navController.navigateSafely(Routes.GOALS) },
                )
            }
            composable(
                route = Routes.MOCK_EXAMS,
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/mock-exams" }),
            ) {
                tierGate(Routes.MOCK_EXAMS, "Mock Exams") {
                    MockExamScreen(
                        onOpenPyqs = { navController.navigateSafely(Routes.PYQS) { launchSingleTop = true } },
                        onGoHome = { navController.navigateSafely(Routes.HOME) { launchSingleTop = true } },
                    )
                }
            }
            composable(
                route = Routes.CLASS_HUB,
                arguments = listOf(navArgument("slug") { type = NavType.StringType; defaultValue = "" }),
                deepLinks = listOf(
                    navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/class-11-notes" },
                    navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/class-12-notes" },
                    navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/class-6-notes" },
                    navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/class-7-notes" },
                    navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/class-8-notes" },
                    navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/class-9-notes" },
                    navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/class-10-notes" },
                    navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/class-11-notes/{slug}" },
                    navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/class-12-notes/{slug}" },
                    navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/class-6-notes/{slug}" },
                    navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/class-7-notes/{slug}" },
                    navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/class-8-notes/{slug}" },
                    navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/class-9-notes/{slug}" },
                    navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/class-10-notes/{slug}" },
                ),
            ) { entry ->
                val slug = entry.arguments?.getString("slug").orEmpty()
                val deepLinkPath = (LocalContext.current as? Activity)?.intent?.data?.path
                CurriculumScreen(
                    entry = CurriculumRouteMap.resolveDestination(slug, deepLinkPath)
                        ?: CurriculumEntry(CurriculumSurface.CLASS_HUB, "class-11-notes"),
                    onOpenUnit = { unitId -> navController.navigateSafely(Routes.studyUnit(unitId)) },
                    onNavigatePath = openPath,
                    onOpenAuth = { navController.navigateSafely(Routes.AUTH) },
                    onGoHome = { goTopLevel(Routes.HOME) },
                )
            }
            composable(
                route = Routes.CLASS_THEORY,
                arguments = listOf(
                    navArgument("slug") { type = NavType.StringType; defaultValue = "" },
                    navArgument("classSlug") { type = NavType.StringType; defaultValue = "" },
                ),
                deepLinks = listOf(
                    navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/class-11-notes/{slug}/theory" },
                    navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/class-12-notes/{slug}/theory" },
                ),
            ) { entry ->
                val subjectSlug = entry.arguments?.getString("slug").orEmpty()
                val deepLinkPath = (LocalContext.current as? Activity)?.intent?.data?.path
                val pathSegments = deepLinkPath.orEmpty().trim('/').split('/').filter { it.isNotBlank() }
                val pathClass = pathSegments.firstOrNull()?.takeIf {
                    it == "class-11-notes" || it == "class-12-notes"
                }
                val classSlug = entry.arguments?.getString("classSlug")?.takeIf {
                    it == "class-11-notes" || it == "class-12-notes"
                }
                    ?: pathClass
                    ?: "class-11-notes"
                val subjectRoute = CurriculumRouteMap.nativeRouteForPath("/$classSlug/$subjectSlug")
                PyqSubjectScreen(
                    classSlug = classSlug,
                    subjectSlug = subjectSlug,
                    onBack = { navController.popBackSafely() },
                    onSignIn = { navController.navigateSafely(Routes.AUTH_LOGIN) },
                    onGoHome = { navController.navigateSafely(Routes.HOME) { launchSingleTop = true } },
                    onNavigatePath = { path ->
                        val route = when {
                            // The native subject hub combines the website's chapter and syllabus views.
                            path.endsWith("/chapters") || path.endsWith("/syllabus") -> subjectRoute
                            path == "/practical" || path.startsWith("/practical/") -> {
                                val segments = path.removePrefix("/practical").trim('/').split('/').filter { it.isNotEmpty() }
                                Routes.practical(segments.getOrNull(0), segments.getOrNull(1))
                            }
                            else -> CurriculumRouteMap.nativeRouteForPath(path) ?: WebParity.live[path]
                        }
                        if (route != null) navController.navigateSafely(route)
                    },
                )
            }
            composable(
                route = Routes.SUBJECTS,
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/subjects" }),
            ) {
                tierGate(Routes.SUBJECTS, "Subjects") {
                    CurriculumScreen(
                        entry = CurriculumEntry(CurriculumSurface.SUBJECTS),
                        onOpenUnit = { unitId -> navController.navigateSafely(Routes.studyUnit(unitId)) },
                        onNavigatePath = openPath,
                        onOpenAuth = { navController.navigateSafely(Routes.AUTH) },
                        onGoHome = { goTopLevel(Routes.HOME) },
                    )
                }
            }
            composable(
                route = Routes.OFFICIAL_SYLLABUS,
                arguments = listOf(navArgument("slug") { type = NavType.StringType; defaultValue = "" }),
                deepLinks = listOf(
                    navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/syllabus" },
                    navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/syllabus/{slug}" },
                ),
            ) {
                tierGate(Routes.OFFICIAL_SYLLABUS, "Official Syllabus") {
                    CurriculumScreen(
                        entry = CurriculumEntry(CurriculumSurface.SYLLABUS),
                        onOpenUnit = { unitId -> navController.navigateSafely(Routes.studyUnit(unitId)) },
                        onNavigatePath = openPath,
                        onOpenAuth = { navController.navigateSafely(Routes.AUTH) },
                        onGoHome = { goTopLevel(Routes.HOME) },
                    )
                }
            }

            // ── Wave 3 Cluster A: progress and quiz history (11) ─────────────
            composable(
                route = Routes.DASHBOARD,
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/dashboard" }),
            ) {
                DashboardScreen(onNavigate = openPath, onSignIn = { navController.navigateSafely(Routes.AUTH_LOGIN) })
            }
            composable(
                route = Routes.PROGRESS,
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/progress" }),
            ) {
                ProgressScreen(onNavigate = openPath, onSignIn = { navController.navigateSafely(Routes.AUTH_LOGIN) })
            }
            composable(
                route = Routes.REPORT_CARD,
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/report-card" }),
            ) {
                ReportCardScreen(onNavigate = openPath, onSignIn = { navController.navigateSafely(Routes.AUTH_LOGIN) })
            }
            composable(
                route = Routes.STREAKS,
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/streaks" }),
            ) {
                StreaksScreen(onNavigate = openPath, onSignIn = { navController.navigateSafely(Routes.AUTH_LOGIN) })
            }
            composable(
                route = Routes.ACHIEVEMENTS,
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/achievements" }),
            ) {
                AchievementsScreen(onNavigate = openPath, onSignIn = { navController.navigateSafely(Routes.AUTH_LOGIN) })
            }
            composable(
                route = Routes.AI_QUIZ_HISTORY,
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/ai-quiz/history" }),
            ) {
                AiQuizHistoryScreen(
                    onSignIn = { navController.navigateSafely(Routes.AUTH_LOGIN) },
                    onGoHome = { navController.navigateSafely(Routes.HOME) { launchSingleTop = true } },
                )
            }
            composable(
                route = Routes.LEADERBOARD,
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/leaderboard" }),
            ) {
                // Old shared links lead to personal progress.
                androidx.compose.runtime.LaunchedEffect(Unit) {
                    navController.navigateSafely(Routes.PROFILE) {
                        popUpTo(Routes.LEADERBOARD) { inclusive = true }
                        launchSingleTop = true
                    }
                }
            }
            composable(
                route = Routes.CERTIFICATES,
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/certificates" }),
            ) {
                tierGate(Routes.CERTIFICATES, "Certificates") {
                    CertificatesScreen(
                        onSignIn = { navController.navigateSafely(Routes.AUTH_LOGIN) },
                        onGoHome = { navController.navigateSafely(Routes.HOME) { launchSingleTop = true } },
                        onOpenSubject = { classSlug, subjectSlug ->
                            navController.navigateSafely("class-hub/${android.net.Uri.encode("$classSlug.$subjectSlug")}")
                        },
                    )
                }
            }
            composable(
                route = Routes.ANALYTICS,
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/analytics" }),
            ) {
                tierGate(Routes.ANALYTICS, "Analytics") {
                    AnalyticsScreen(
                        onGoHome = { navController.navigateSafely(Routes.HOME) { launchSingleTop = true } },
                        onBack = navigateBack,
                    )
                }
            }
            composable(
                route = Routes.BOOKMARKS,
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/bookmarks" }),
            ) {
                BookmarksScreen(
                    onBack = navigateBack,
                    onSignIn = { navController.navigateSafely(Routes.AUTH_LOGIN) },
                    onGoHome = { navController.navigateSafely(Routes.HOME) { launchSingleTop = true } },
                    onBrowseSubjects = { navController.navigateSafely(Routes.SUBJECTS) },
                    onOpenLocalBookmark = { local ->
                        val resolved = if (local.href.isNotBlank()) resolveKnownNativeRoute(local.href) else null
                        val nativeResolved = resolved?.takeUnless { it.startsWith("web-page") || it.startsWith("web?") }
                        when {
                            local.kind == "pyq" || local.kind == "paper" -> {
                                if (local.href.startsWith("/pyqs?")) {
                                    navController.navigateSafely(Routes.PYQS + "?target=" + android.net.Uri.encode(local.href))
                                } else {
                                    navController.navigateSafely(Routes.PYQS)
                                }
                            }
                            local.kind == "translation" -> navController.navigateSafely(Routes.AI_LANGUAGE_TRANSLATION)
                            local.kind == "post" -> navController.navigateSafely(Routes.COMMUNITY)
                            local.kind == "meaning" -> navController.navigateSafely(Routes.LEARN)
                            nativeResolved != null -> openNativeRoute(nativeResolved)
                            local.id.isNotBlank() && local.id.contains(":") -> navController.navigateSafely(Routes.studyUnit(local.id))
                            else -> navController.navigateSafely(Routes.NOTES_ARCHIVE)
                        }
                    },
                    onOpenBookmark = { bookmark ->
                        val topicId = bookmark.resources?.topic_id?.takeIf { it.isNotBlank() }
                        val resourcePath = "/resources/${android.net.Uri.encode(bookmark.resource_id)}"
                        val resolved = resolveKnownNativeRoute(resourcePath)
                            ?.takeUnless { it.startsWith("web-page") || it.startsWith("web?") }
                        when {
                            resolved != null -> openNativeRoute(resolved)
                            topicId != null -> navController.navigateSafely(Routes.studyUnit(topicId))
                            else -> navController.navigateSafely(Routes.NOTES_ARCHIVE)
                        }
                    },
                )
            }
            composable(
                route = Routes.PRACTICE_HISTORY,
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/practice/history" }),
            ) {
                PracticeHistoryScreen(
                    onGoHome = { navController.navigateSafely(Routes.HOME) { launchSingleTop = true } },
                    onPracticeAgain = { navController.navigateSafely(Routes.PRACTICE) },
                    onStartPractice = { navController.navigateSafely(Routes.PRACTICE) },
                )
            }
            composable(
                route = Routes.MISTAKE_BANK,
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/practice/mistakes" }),
            ) {
                MistakeBankScreen(
                    onGoHome = { navController.navigateSafely(Routes.HOME) { launchSingleTop = true } },
                    onStartPractice = { navController.navigateSafely(Routes.PRACTICE) },
                    onBack = navigateBack,
                    onOpenFlashcards = { navController.navigateSafely(Routes.SRS) },
                )
            }
            composable(
                route = Routes.LOUNGE_CHAT,
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/ai/community/chat" }),
            ) {
                LoungeChatScreen()
            }

            // ── Wave 3 Cluster B: manifest corpus and native math (12) ──────
            composable(
                route = Routes.PYQS + "?target={target}",
                arguments = listOf(navArgument("target") { type = NavType.StringType; defaultValue = "" }),
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/pyqs" }),
            ) { entry ->
                tierGate(Routes.PYQS, "Past Year Questions") {
                    PyqsHubScreen(
                        target = entry.arguments?.getString("target").orEmpty(),
                        openTool = { route -> navController.navigateSafely(route) },
                        onOpenSubject = { classSlug, subjectSlug ->
                            navController.navigateSafely(Routes.classTheory(classSlug, subjectSlug))
                        },
                        onBack = { navController.popBackSafely() },
                        onSignIn = { navController.navigateSafely(Routes.AUTH_LOGIN) },
                        onGoHome = { navController.navigateSafely(Routes.HOME) { launchSingleTop = true } },
                        onOpenPractice = { navController.navigateSafely(Routes.QUIZ_BANK) },
                    )
                }
            }
            composable(
                route = Routes.FORMULAS,
                arguments = listOf(navArgument("subject") { type = NavType.StringType; defaultValue = "" }),
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/formulas" }),
            ) { entry ->
                tierGate(Routes.FORMULAS, "Formula Sheets") {
                    ManifestBankScreen(
                        kind = BankKind.FORMULAS,
                        subject = entry.arguments?.getString("subject")?.takeIf { it.isNotBlank() },
                        onBack = { navController.popBackSafely() },
                        onSignIn = { navController.navigateSafely(Routes.AUTH_LOGIN) },
                        onGoHome = { navController.navigateSafely(Routes.HOME) { launchSingleTop = true } },
                    )
                }
            }
            composable(
                route = Routes.PRACTICAL,
                arguments = listOf(
                    navArgument("subject") { type = NavType.StringType; defaultValue = "" },
                    navArgument("experiment") { type = NavType.StringType; defaultValue = "" },
                ),
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/practical" }),
            ) { entry ->
                val subject = entry.arguments?.getString("subject").orEmpty().takeIf { it.isNotBlank() && !it.startsWith("{") }
                val experiment = entry.arguments?.getString("experiment").orEmpty().takeIf { it.isNotBlank() && !it.startsWith("{") }
                tierGate(Routes.PRACTICAL, "Practical Manuals") {
                    com.ravikisan.platform.compose.ui.screens.practical.PracticalScreen(
                        subjectSlug = subject,
                        experimentSlugParam = experiment,
                        onBack = {
                            if (subject != null) {
                                navController.navigateSafely(Routes.practical()) { launchSingleTop = true }
                            } else {
                                navController.popBackSafely()
                            }
                        },
                        onSignIn = { navController.navigateSafely(Routes.AUTH_LOGIN) },
                        onGoHome = { navController.navigateSafely(Routes.HOME) { launchSingleTop = true } },
                        onOpenSubject = { slug -> openNativeRoute(Routes.practical(slug)) },
                        onOpenExperiment = { slug, exp ->
                            openNativeRoute(Routes.practical(slug, exp))
                        },
                        onOpenLab = { slug, exp ->
                            navController.navigateSafely(
                                Routes.webPage("/practical/$slug/$exp", "Interactive Lab"),
                            )
                        },
                        onOpenSearch = { navController.navigateSafely(Routes.SEARCH) },
                    )
                }
            }
            composable(
                route = Routes.LEGEND,
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/legend" }),
            ) {
                LegendScreen(
                    onBack = { navController.popBackSafely() },
                    onOpenSubject = { openNativeRoute(Routes.legendSubject(it)) },
                    onOpenUnit = { openNativeRoute(Routes.corpus(it, title = "Concept Legend")) },
                    onSignIn = { navController.navigateSafely(Routes.AUTH_LOGIN) },
                    onGoHome = { navController.navigateSafely(Routes.HOME) { launchSingleTop = true } },
                    onOpenSearch = { navController.navigateSafely(Routes.SEARCH) },
                )
            }
            composable(
                route = Routes.LEGEND_SUBJECT,
                                arguments = listOf(
                    navArgument("subject") { type = NavType.StringType },
                    // Optional handoff from the AI history screen: opens a saved
                    // classroom conversation directly (owner 2026-12-08).
                    navArgument("session") {
                        type = NavType.StringType
                        defaultValue = ""
                    },
                ),
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/legend/{subject}" }),
            ) { entry ->
                LegendScreen(
                    subjectKey = entry.arguments?.getString("subject"),
                    onBack = { navController.popBackSafely() },
                    onOpenSubject = { openNativeRoute(Routes.legendSubject(it)) },
                    onOpenUnit = { openNativeRoute(Routes.corpus(it, title = "Concept Legend")) },
                    onSignIn = { navController.navigateSafely(Routes.AUTH_LOGIN) },
                    onGoHome = { navController.navigateSafely(Routes.HOME) { launchSingleTop = true } },
                    onOpenSearch = { navController.navigateSafely(Routes.SEARCH) },
                )
            }
            composable(
                route = Routes.THEOREMS,
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/theorems" }),
            ) {
                CorpusScreen(
                    catalog = "theorem-index",
                    title = "Theorems & Proofs",
                    subtitle = "Curated theorem statements, proofs and syllabus concept entries.",
                    minLevel = StudyAccessLevel.PRO,
                    onBack = { navController.popBackSafely() },
                    onSignIn = { navController.navigateSafely(Routes.AUTH_LOGIN) },
                    onGoHome = { navController.navigateSafely(Routes.HOME) { launchSingleTop = true } },
                    onOpenItem = { openCorpusItem("theorem-index", it) },
                )
            }
            composable(
                route = Routes.DERIVATIONS,
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/derivations" }),
            ) {
                CorpusScreen(
                    catalog = "derivations-data",
                    title = "Formula Derivations",
                    subtitle = "Step-by-step derivations with native mathematical typesetting.",
                    minLevel = StudyAccessLevel.PRO,
                    onBack = { navController.popBackSafely() },
                    onSignIn = { navController.navigateSafely(Routes.AUTH_LOGIN) },
                    onGoHome = { navController.navigateSafely(Routes.HOME) { launchSingleTop = true } },
                    onOpenItem = { openCorpusItem("derivations-data", it) },
                )
            }
            composable(
                route = Routes.GRAPHS,
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/graphs" }),
            ) {
                CorpusScreen(
                    catalog = "graphs",
                    title = "Science Graph Bank",
                    subtitle = "Graph meanings, bases, trends and exam interpretation notes.",
                    minLevel = StudyAccessLevel.PRO,
                    onBack = { navController.popBackSafely() },
                    onSignIn = { navController.navigateSafely(Routes.AUTH_LOGIN) },
                    onGoHome = { navController.navigateSafely(Routes.HOME) { launchSingleTop = true } },
                    onOpenItem = { openCorpusItem("graphs", it) },
                )
            }
            composable(
                route = Routes.SCIENCE_GRAPH_BANK,
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/science-graph-bank" }),
            ) {
                CorpusScreen(
                    catalog = "graphs",
                    title = "Science Graph Bank",
                    subtitle = "The complete science graph reference collection.",
                    minLevel = StudyAccessLevel.PRO,
                    onBack = { navController.popBackSafely() },
                    onSignIn = { navController.navigateSafely(Routes.AUTH_LOGIN) },
                    onGoHome = { navController.navigateSafely(Routes.HOME) { launchSingleTop = true } },
                    onOpenItem = { openCorpusItem("graphs", it) },
                )
            }
            composable(
                route = Routes.RESOURCES,
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/resources" }),
            ) {
                CorpusScreen(
                    catalog = "resources-xi",
                    title = "Resource Vault",
                    subtitle = "Class 11 Physics and Mathematics academic resource collections.",
                    minLevel = StudyAccessLevel.PLUS,
                    onBack = { navController.popBackSafely() },
                    onSignIn = { navController.navigateSafely(Routes.AUTH_LOGIN) },
                    onGoHome = { navController.navigateSafely(Routes.HOME) { launchSingleTop = true } },
                    onOpenItem = { openCorpusItem("resources-xi", it) },
                )
            }
            composable(
                route = Routes.RESOURCES_PHYSICS_XI,
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/resources/physics-xi" }),
            ) {
                CorpusScreen(
                    catalog = "resources-xi",
                    title = "Physics XI Academic",
                    subtitle = "Physics XI academic documents and workbook resources.",
                    minLevel = StudyAccessLevel.PLUS,
                    selectedId = "physicsXi",
                    onBack = { navController.popBackSafely() },
                    onSignIn = { navController.navigateSafely(Routes.AUTH_LOGIN) },
                    onGoHome = { navController.navigateSafely(Routes.HOME) { launchSingleTop = true } },
                )
            }
            composable(
                route = Routes.RESOURCES_MATHEMATICS_XI,
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/resources/mathematics-xi" }),
            ) {
                CorpusScreen(
                    catalog = "resources-xi",
                    title = "Mathematics XI Solutions",
                    subtitle = "Mathematics XI solution and academic resource collections.",
                    minLevel = StudyAccessLevel.PLUS,
                    selectedId = "mathematicsXi",
                    onBack = { navController.popBackSafely() },
                    onSignIn = { navController.navigateSafely(Routes.AUTH_LOGIN) },
                    onGoHome = { navController.navigateSafely(Routes.HOME) { launchSingleTop = true } },
                )
            }
            composable(
                route = Routes.PDFS,
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/pdfs" }),
            ) {
                CorpusScreen(
                    catalog = "docs-catalog",
                    title = "PDF Library",
                    subtitle = "Academic PDFs and web-note documents from the resource catalog.",
                    minLevel = StudyAccessLevel.PRO,
                    onBack = { navController.popBackSafely() },
                    onSignIn = { navController.navigateSafely(Routes.AUTH_LOGIN) },
                    onGoHome = { navController.navigateSafely(Routes.HOME) { launchSingleTop = true } },
                    onOpenItem = { openCorpusItem("docs-catalog", it) },
                )
            }
            composable(
                route = Routes.CORPUS,
                arguments = listOf(
                    navArgument("catalog") { type = NavType.StringType },
                    navArgument("itemId") { type = NavType.StringType; nullable = true; defaultValue = null },
                    navArgument("title") { type = NavType.StringType; defaultValue = "Library" },
                    navArgument("level") { type = NavType.StringType; defaultValue = "plus" },
                ),
            ) { entry ->
                val catalog = entry.arguments?.getString("catalog").orEmpty()
                CorpusScreen(
                    catalog = catalog,
                    title = entry.arguments?.getString("title").orEmpty().ifBlank { "Library" },
                    subtitle = "Open a saved entry from this offline-tolerant library.",
                    minLevel = if (entry.arguments?.getString("level") == "pro") StudyAccessLevel.PRO else StudyAccessLevel.PLUS,
                    selectedId = entry.arguments?.getString("itemId"),
                    onBack = { navController.popBackSafely() },
                    onSignIn = { navController.navigateSafely(Routes.AUTH_LOGIN) },
                    onGoHome = { navController.navigateSafely(Routes.HOME) { launchSingleTop = true } },
                    onOpenItem = { openCorpusItem(catalog, it) },
                )
            }

            // ── Wave 3 Cluster C: knowledge bank and lessons (10) ──────────
            composable(
                route = Routes.KNOWLEDGE,
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/knowledge" }),
            ) {
                KnowledgeRoute(navController, topic = null, onOpenPath = openPath, onOpenNativeRoute = openNativeRoute)
            }
            composable(
                route = Routes.KNOWLEDGE_PRO,
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/knowledge/pro" }),
            ) {
                KnowledgeRoute(navController, topic = "pro", onOpenPath = openPath, onOpenNativeRoute = openNativeRoute)
            }
            composable(
                route = Routes.KNOWLEDGE_NUMERICAL_PHYSICS,
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/knowledge/numerical-physics" }),
            ) {
                KnowledgeRoute(navController, topic = "numerical-physics", onOpenPath = openPath, onOpenNativeRoute = openNativeRoute)
            }
            composable(
                route = Routes.KNOWLEDGE_NUMERICAL_CHEMISTRY,
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/knowledge/numerical-chemistry" }),
            ) {
                KnowledgeRoute(navController, topic = "numerical-chemistry", onOpenPath = openPath, onOpenNativeRoute = openNativeRoute)
            }
            composable(
                route = Routes.KNOWLEDGE_BIOLOGY_DIAGRAMS,
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/knowledge/biology-diagrams" }),
            ) {
                KnowledgeRoute(navController, topic = "biology-diagrams", onOpenPath = openPath, onOpenNativeRoute = openNativeRoute)
            }
            composable(
                route = Routes.KNOWLEDGE_GRAMMAR,
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/knowledge/grammar" }),
            ) {
                KnowledgeRoute(navController, topic = "grammar", onOpenPath = openPath, onOpenNativeRoute = openNativeRoute)
            }
            composable(
                route = Routes.KNOWLEDGE_WRITING,
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/knowledge/writing" }),
            ) {
                KnowledgeRoute(navController, topic = "writing", onOpenPath = openPath, onOpenNativeRoute = openNativeRoute)
            }
            composable(
                route = Routes.KNOWLEDGE_BYAKARAN,
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/knowledge/byakaran" }),
            ) {
                KnowledgeRoute(navController, topic = "byakaran", onOpenPath = openPath, onOpenNativeRoute = openNativeRoute)
            }
            composable(
                route = Routes.KNOWLEDGE_ANALYTICAL_GEOMETRY,
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/knowledge/analytical-geometry" }),
            ) {
                KnowledgeRoute(navController, topic = "analytical-geometry", onOpenPath = openPath, onOpenNativeRoute = openNativeRoute)
            }
            composable(
                route = Routes.KNOWLEDGE_TOPIC,
                arguments = listOf(navArgument("topic") { type = NavType.StringType }),
            ) { entry ->
                KnowledgeRoute(
                    navController,
                    topic = entry.arguments?.getString("topic"),
                    onOpenPath = openPath,
                    onOpenNativeRoute = openNativeRoute,
                )
            }
            composable(
                route = Routes.KNOWLEDGE_CHAPTER,
                arguments = listOf(
                    navArgument("topic") { type = NavType.StringType },
                    navArgument("chapter") { type = NavType.StringType },
                    navArgument("kind") { type = NavType.StringType; defaultValue = "theory" },
                ),
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/knowledge/{topic}/{chapter}" }),
            ) { entry ->
                KnowledgeRoute(
                    navController,
                    topic = entry.arguments?.getString("topic"),
                    chapterId = entry.arguments?.getString("chapter"),
                    kind = entry.arguments?.getString("kind") ?: "theory",
                    onOpenPath = openPath,
                    onOpenNativeRoute = openNativeRoute,
                )
            }
            composable(
                route = Routes.LESSONS,
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/lessons" }),
            ) {
                LessonsScreen(
                    onBack = { navController.popBackSafely() },
                    onOpenLesson = { openNativeRoute(Routes.lesson(it)) },
                    onSignIn = { navController.navigateSafely(Routes.AUTH_LOGIN) },
                    onGoHome = { navController.navigateSafely(Routes.HOME) { launchSingleTop = true } },
                )
            }
            composable(
                route = Routes.LESSON,
                arguments = listOf(navArgument("slug") { type = NavType.StringType }),
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/lessons/{slug}" }),
            ) { entry ->
                LessonsScreen(
                    slug = entry.arguments?.getString("slug"),
                    onBack = { navController.popBackSafely() },
                    onOpenLesson = { openNativeRoute(Routes.lesson(it)) },
                    onSignIn = { navController.navigateSafely(Routes.AUTH_LOGIN) },
                    onGoHome = { navController.navigateSafely(Routes.HOME) { launchSingleTop = true } },
                )
            }

            // ── Wave 3 Cluster D: AI surfaces (Member+ with per-send ad gate) ─
            composable(
                route = Routes.CHAT_NEPALI,
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/chat/nepali" }),
            ) { memberOnly { ChatNepaliScreen(onNavigate = navigateAiOrPath) } }
            composable(
                route = Routes.CHAT_GRAMMAR,
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/chat/grammar" }),
            ) { memberOnly { ChatGrammarScreen(onNavigate = navigateAiOrPath) } }
            composable(
                route = Routes.AI_TOOLS,
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/ai" }),
            ) { memberOnly { AiToolsHubScreen(onNavigate = navigateAiOrPath) } }
            composable(
                route = Routes.AI_MATH,
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/ai/math" }),
            ) { memberOnly { AiMathScreen(onNavigate = navigateAiOrPath, onBack = navigateBack) } }
            composable(
                route = Routes.AI_DEEP_DIVE,
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/ai/deep-dive" }),
            ) { memberOnly { AiDeepDiveScreen(onNavigate = navigateAiOrPath) } }
            composable(
                route = Routes.AI_MINDMAP_GENERATOR,
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/ai/mindmap-generator" }),
            ) { memberOnly { AiMindmapGeneratorScreen(onNavigate = navigateAiOrPath) } }
            composable(
                route = Routes.AI_PARAPHRASER,
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/ai/paraphraser" }),
            ) { memberOnly { AiTextParaphraserScreen(onNavigate = navigateAiOrPath) } }
            composable(
                route = Routes.AI_WRITING_COACH,
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/ai/writing-coach" }),
            ) { memberOnly { AiWritingCoachScreen(onNavigate = navigateAiOrPath) } }
            composable(
                route = Routes.AI_VOCABULARY_BUILDER,
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/ai/vocabulary-builder" }),
            ) { memberOnly { AiVocabularyBuilderScreen(onNavigate = navigateAiOrPath) } }
            composable(
                route = Routes.AI_LANGUAGE_TRANSLATION,
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/ai/language-translation" }),
            ) { memberOnly { AiLanguageTranslationScreen(onNavigate = navigateAiOrPath) } }
            composable(
                route = Routes.AI_QUESTION_ASSISTANT,
                arguments = listOf(
                    navArgument("subject") { type = NavType.StringType; defaultValue = "General" },
                    navArgument("question") { type = NavType.StringType; defaultValue = "" },
                ),
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/ai/question-assistant" }),
            ) { entry ->
                memberOnly {
                    AiQuestionAssistantScreen(
                        initialSubject = entry.arguments?.getString("subject") ?: "General",
                        initialQuestion = entry.arguments?.getString("question") ?: "",
                        onNavigate = navigateAiOrPath,
                    )
                }
            }
            composable(
                route = Routes.AI_PRACTICAL_ASSISTANT,
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/ai/practical-assistant" }),
            ) { memberOnly { AiPracticalAssistantScreen(onNavigate = navigateAiOrPath) } }
            composable(
                route = Routes.AI_DIAGRAMS,
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/ai/diagrams" }),
            ) { memberOnly { AiDiagramsScreen(onNavigate = navigateAiOrPath) } }
            composable(
                route = Routes.AI_TUTOR_CONSOLE,
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/ai/tutor" }),
            ) { memberOnly { AiTutorConsoleScreen(onNavigate = navigateAiOrPath) } }
            composable(
                route = Routes.AI_SEARCH,
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/ai/search" }),
            ) { memberOnly { AiSearchRedirectScreen(onNavigate = navigateAiOrPath) } }
            composable(
                route = Routes.AI_WORKSPACE,
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/ai/workspace" }),
            ) { memberOnly { AiWorkspaceScreen(onNavigate = navigateAiOrPath) } }
            composable(
                route = Routes.AI_SUBJECTS,
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/ai/subjects" }),
            ) { memberOnly { AiSubjectsScreen(onNavigate = navigateAiOrPath) } }
            composable(
                route = Routes.AI_SUBJECT_CLASSROOM,
                arguments = listOf(navArgument("subject") { type = NavType.StringType }),
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/ai/subjects/{subject}" }),
            ) { memberOnly { AiSubjectClassroomScreen(onNavigate = navigateAiOrPath) } }
            composable(
                route = Routes.AI_HISTORY,
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/ai/history" }),
            ) { memberOnly { AiHistoryScreen(onNavigate = navigateAiOrPath) } }
            composable(
                route = Routes.AI_QUIZ,
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/ai-quiz" }),
            ) { memberOnly { AiQuizScreen(onNavigate = navigateAiOrPath, onBack = navigateBack) } }

            // ── Wave 3 Cluster E: account and exam aggregation (10) ────────
            composable(
                route = Routes.BILLING,
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/billing" }),
            ) {
                // Tier-gated (plus): Billing is kept behind the plus gate.
                plusOnly { BillingScreen(onOpenCredits = { navController.navigateSafely(Routes.CREDITS) }) }
            }
            composable(
                route = Routes.CREDITS,
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/credits" }),
            ) {
                // Tier-gated (plus): Credits is kept behind the plus gate.
                plusOnly {
                    CreditsScreen(onOpenAuth = { navController.navigateSafely(Routes.AUTH_LOGIN) }, onNavigate = openPath)
                }
            }
            composable(
                route = Routes.USERS,
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/users" }),
            ) {
                UsersScreen(
                    onNavigatePath = openPath,
                    onOpenAuth = { navController.navigateSafely(Routes.AUTH_LOGIN) },
                    onBack = navigateBack,
                )
            }
            composable(
                route = Routes.PUBLIC_PROFILE,
                arguments = listOf(navArgument("handle") { type = NavType.StringType }),
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/profile/{handle}" }),
            ) { entry ->
                val handle = entry.arguments?.getString("handle").orEmpty()
                PublicProfileScreen(
                    handle = handle,
                    onBack = navigateBack,
                    onEditProfile = { navController.navigateSafely(Routes.PROFILE_EDIT) },
                    onOpenAuth = { navController.navigateSafely(Routes.AUTH_LOGIN) },
                )
            }
            composable(
                route = Routes.PROFILE_EDIT,
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/profile/edit" }),
            ) {
                ProfileEditScreen(
                    onBack = { navController.popBackSafely() },
                    onNavigatePath = openPath,
                    onOpenAuth = { navController.navigateSafely(Routes.AUTH_LOGIN) },
                )
            }
            composable(
                route = Routes.MINDMAP,
                arguments = listOf(navArgument("subject") { type = NavType.StringType; defaultValue = "" }),
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/mindmap" }),
            ) { entry ->
                MindmapScreen(
                    onOpenAuth = { navController.navigateSafely(Routes.AUTH_LOGIN) },
                    initialSubject = entry.arguments?.getString("subject")?.takeIf { it.isNotBlank() },
                )
            }
            composable(
                route = Routes.EXAMS,
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/exams" }),
            ) {
                ExamHubScreen(
                    onOpenTrack = { track ->
                        val route = when (track) {
                            "neb" -> Routes.EXAM_NEB
                            "cee" -> Routes.EXAM_CEE
                            "ioe" -> Routes.EXAM_IOE
                            else -> Routes.EXAMS
                        }
                        navController.navigateSafely(route) { launchSingleTop = true }
                    },
                    onGoHome = { navController.navigateSafely(Routes.HOME) { launchSingleTop = true } },
                )
            }
            composable(
                route = Routes.EXAM_NEB,
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/exams/neb" }),
            ) {
                ExamTrackScreen(
                    track = "neb",
                    onBack = { navController.popBackSafely() },
                    onNavigatePath = openPath,
                    onGoHome = { navController.navigateSafely(Routes.HOME) { launchSingleTop = true } },
                )
            }
            composable(
                route = Routes.EXAM_CEE,
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/exams/cee" }),
            ) {
                ExamTrackScreen(
                    track = "cee",
                    onBack = { navController.popBackSafely() },
                    onNavigatePath = openPath,
                    onGoHome = { navController.navigateSafely(Routes.HOME) { launchSingleTop = true } },
                )
            }
            composable(
                route = Routes.EXAM_IOE,
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/exams/ioe" }),
            ) {
                ExamTrackScreen(
                    track = "ioe",
                    onBack = { navController.popBackSafely() },
                    onNavigatePath = openPath,
                    onGoHome = { navController.navigateSafely(Routes.HOME) { launchSingleTop = true } },
                )
            }
            composable(
                route = Routes.QUIZ_BANK,
                deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/quiz" }),
            ) {
                tierGate(Routes.QUIZ_BANK, "Quiz Bank") {
                    QuizBankScreen(onOpenPractice = {
                        navController.navigateSafely(Routes.PRACTICE) {
                            popUpTo(Routes.QUIZ_BANK) { inclusive = true }
                            launchSingleTop = true
                        }
                    })
                }
            }

            // ── Web-content structure routes (native shell + WebView) ───────
            composable(
                route = "web-page?path={path}&title={title}",
                arguments = listOf(
                    navArgument("path") { type = NavType.StringType; defaultValue = "/" },
                    navArgument("title") { type = NavType.StringType; defaultValue = "Study View" },
                ),
            ) { entry ->
                val webPath = entry.arguments?.getString("path").orEmpty().ifBlank { "/" }
                val webTitle = entry.arguments?.getString("title").orEmpty().ifBlank { "Study View" }
                // The reader route's own document title wins over the generic
                // "Study View" default, so the chapter/document name is written
                // above the web-view instead of a placeholder.
                val displayTitle = webTitle.takeIf { it != "Study View" && webPath.contains("/pdfs/read") }
                    ?.takeIf { it.isNotBlank() }
                    ?: android.net.Uri.decode(webPath)
                        .substringAfter("title=", "")
                        .substringBefore('&')
                        .takeIf { it.isNotBlank() }
                        ?.replace('+', ' ')
                    ?: webTitle
                WebContentScreen(webPath, displayTitle, { navController.popBackSafely() }, openWebOrNative)
            }
            composable(route = Routes.MIND_STUDIO, deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/mind-studio" })) {
                // Native Diagram Studio (counterpart of the website's Diagram Hub):
                // draw agent + fetch agent over /api/ai/figure/agents, gallery from
                // /api/ai/image-history. The owner gate stays server-side.
                plusOnly {
                    com.ravikisan.platform.compose.ui.screens.diagramstudio.DiagramStudioScreen(
                        onBack = { navController.popBackSafely() },
                        onOpenUrl = { url ->
                            runCatching {
                                appContext.startActivity(android.content.Intent(android.content.Intent.ACTION_VIEW, android.net.Uri.parse(url)))
                            }
                        },
                    )
                }
            }
            // Static product pages render natively (Phase B). Prose copy lives in
            // NativeInfoPages; /features is generated from the website's SECTIONS
            // + access ladder. No WebView on any of these routes.
            composable(route = Routes.ABOUT, deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/about" })) {
                com.ravikisan.platform.compose.ui.screens.info.InfoPageScreen(
                    page = com.ravikisan.platform.compose.ui.screens.info.NativeInfoPages.about,
                    onNavigateRoute = { route -> navController.navigateSafely(route) },
                )
            }
            composable(route = Routes.WHAT_IT_HAS, deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/what-it-has" })) {
                com.ravikisan.platform.compose.ui.screens.info.InfoPageScreen(
                    page = com.ravikisan.platform.compose.ui.screens.info.NativeInfoPages.whatItHas,
                    onNavigateRoute = { route -> navController.navigateSafely(route) },
                )
            }
            composable(route = Routes.FEATURES, deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/features" })) {
                com.ravikisan.platform.compose.ui.screens.info.FeaturesScreen(
                    onNavigateRoute = { route -> navController.navigateSafely(route) },
                )
            }
            composable(route = Routes.HOW_IT_WORKS, deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/how-it-works" })) {
                com.ravikisan.platform.compose.ui.screens.info.InfoPageScreen(
                    page = com.ravikisan.platform.compose.ui.screens.info.NativeInfoPages.howItWorks,
                    onNavigateRoute = { route -> navController.navigateSafely(route) },
                )
            }
            composable(route = Routes.BLOG, deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/blog" })) {
                // Native journal: list + full article, generated from `guides`.
                com.ravikisan.platform.compose.ui.screens.info.BlogScreen(onBack = navigateBack)
            }
            composable(route = Routes.NEB_UPDATES, deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/neb-updates" })) {
                com.ravikisan.platform.compose.ui.screens.info.InfoPageScreen(
                    page = com.ravikisan.platform.compose.ui.screens.info.NativeInfoPages.nebUpdates,
                    onNavigateRoute = { route -> navController.navigateSafely(route) },
                )
            }
            composable(route = Routes.OFFICIAL_SOURCES, deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/official-sources" })) {
                val context = androidx.compose.ui.platform.LocalContext.current
                com.ravikisan.platform.compose.ui.screens.about.OfficialSourcesScreen(
                    onOpenUrl = { url ->
                        runCatching {
                            context.startActivity(android.content.Intent(android.content.Intent.ACTION_VIEW, android.net.Uri.parse(url)))
                        }
                    },
                    onOpenPath = openPath,
                )
            }
            composable(route = Routes.CONTACT, deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/contact" })) {
                PolicyScreen("contact")
            }
            // Help Center and the Site Directory render natively (Phase B): the
            // FAQ copy comes from assets/info/help.json, generated from the
            // website's platform-content.ts, and the directory lists real app
            // routes — no WebView on either screen.
            composable(route = Routes.HELP, deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/help" })) {
                com.ravikisan.platform.compose.ui.screens.social.SupportHub(
                    onSignIn = { navController.navigateSafely(Routes.AUTH_LOGIN) },
                    openPath = openPath,
                    onNavigateRoute = { route -> navController.navigateSafely(route) },
                )
            }
            composable(route = Routes.SITEMAP_PAGE, deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/sitemap-page" })) {
                com.ravikisan.platform.compose.ui.screens.info.NativeSitemapScreen(
                    isOwner = shellState.access == StudyAccessLevel.OWNER,
                    onNavigateRoute = { target ->
                        if (target.startsWith("/")) openPath(target) else openNativeRoute(target)
                    },
                )
            }
            composable(route = Routes.LEGAL_PRIVACY, deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/legal/privacy" })) {
                PolicyScreen("privacy")
            }
            composable(route = Routes.LEGAL_TERMS, deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/legal/terms" })) {
                PolicyScreen("terms")
            }
            // Legal pages render natively from `assets/policy/pages.json`
            // (generated by content-tools/native-policy-pages.mjs from the same
            // Next.js sources) — no WebView, no network needed.
            composable(route = Routes.LEGAL_COOKIES, deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/legal/cookies" })) {
                PolicyScreen("cookies")
            }
            composable(route = Routes.LEGAL_PURCHASES, deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/legal/purchases" })) {
                PolicyScreen("purchases")
            }
            composable(route = Routes.LEGAL_DATA_SAFETY, deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/legal/data-safety" })) {
                PolicyScreen("data-safety")
            }
            composable(route = Routes.LEGAL_CONTENT_RATING, deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/legal/content-rating" })) {
                PolicyScreen("content-rating")
            }
            composable(route = Routes.LEGAL_ATTRIBUTION, deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/legal/attribution" })) {
                PolicyScreen("attribution")
            }
            composable(route = Routes.LEGAL_TAKEDOWN, deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/legal/takedown" })) {
                PolicyScreen("takedown")
            }
            composable(route = Routes.LEGAL_DELETE_ACCOUNT, deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/legal/delete-account" })) {
                // Bespoke structured page: security callout, scope list, actions.
                // Generic PolicyScreen was a wall of paragraphs.
                com.ravikisan.platform.compose.ui.screens.legal.AccountDeletionScreen(
                    user = shellState.user,
                    onNavigateRoute = { route -> navController.navigateSafely(route) },
                )
            }
            composable(route = Routes.SCHOOL, deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/school" })) {
                com.ravikisan.platform.compose.ui.screens.info.InfoPageScreen(
                    page = com.ravikisan.platform.compose.ui.screens.info.NativeInfoPages.school,
                    onNavigateRoute = { route -> navController.navigateSafely(route) },
                )
            }
            composable(route = Routes.TEACHERS, deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/teachers" })) {
                com.ravikisan.platform.compose.ui.screens.info.InfoPageScreen(
                    page = com.ravikisan.platform.compose.ui.screens.info.NativeInfoPages.teachers,
                    onNavigateRoute = { route -> navController.navigateSafely(route) },
                )
            }
            composable(route = Routes.PARENTS, deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/parents" })) {
                com.ravikisan.platform.compose.ui.screens.info.InfoPageScreen(
                    page = com.ravikisan.platform.compose.ui.screens.info.NativeInfoPages.parents,
                    onNavigateRoute = { route -> navController.navigateSafely(route) },
                )
            }
            composable(route = Routes.PLANS, deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/plans" })) {
                // Native access-level cards + generated coverage counts. Selling
                // digital goods stays on the website (Play policy), so the CTA
                // opens the browser instead of any in-app checkout.
                com.ravikisan.platform.compose.ui.screens.info.PlansScreen(
                    onNavigateRoute = { route -> navController.navigateSafely(route) },
                )
            }
            composable(route = Routes.AI_QUAD, deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/ai/quad" })) {
                // Native Model Quad: four model lanes, one prompt, per-subject history.
                // The owner gate for /api/ai/quad stays server-side.
                plusOnly {
                    com.ravikisan.platform.compose.ui.screens.ai.AiQuadScreen(onBack = { navController.popBackSafely() })
                }
            }
            composable(route = Routes.ADMIN, deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/admin" })) {
                // Native Admin Console: feature flags wired to /api/admin/flags
                // (requireAdmin stays the real boundary on the server).
                com.ravikisan.platform.compose.ui.screens.owner.OwnerGate(
                    user = shellState.user,
                    onOpenAuth = { navController.navigateSafely(Routes.AUTH_LOGIN) },
                    onGoHome = { navController.navigateSafely(Routes.HOME) { launchSingleTop = true } },
                ) {
                    com.ravikisan.platform.compose.ui.screens.owner.AdminScreen(
                        onBack = { navController.popBackSafely() },
                    )
                }
            }
            composable(route = Routes.OWNER, deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/owner" })) {
                com.ravikisan.platform.compose.ui.screens.owner.OwnerGate(
                    user = shellState.user,
                    onOpenAuth = { navController.navigateSafely(Routes.AUTH_LOGIN) },
                    onGoHome = { navController.navigateSafely(Routes.HOME) { launchSingleTop = true } },
                ) {
                    com.ravikisan.platform.compose.ui.screens.owner.OwnerHomeScreen(
                        onOpenWebPath = openPath,
                        onOpenNativeUsers = { openNativeRoute(Routes.OWNER_USERS) },
                        onOpenNativePremium = { openNativeRoute(Routes.OWNER_PREMIUM) },
                        onGoHome = { navController.navigateSafely(Routes.HOME) { launchSingleTop = true } },
                    )
                }
            }
            composable(route = Routes.OWNER_USERS, deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/owner/users" })) {
                com.ravikisan.platform.compose.ui.screens.owner.OwnerGate(
                    user = shellState.user,
                    onOpenAuth = { navController.navigateSafely(Routes.AUTH_LOGIN) },
                    onGoHome = { navController.navigateSafely(Routes.HOME) { launchSingleTop = true } },
                ) {
                    com.ravikisan.platform.compose.ui.screens.owner.OwnerUsersScreen()
                }
            }
            composable(route = Routes.OWNER_PREMIUM, deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/owner/premium" })) {
                com.ravikisan.platform.compose.ui.screens.owner.OwnerGate(
                    user = shellState.user,
                    onOpenAuth = { navController.navigateSafely(Routes.AUTH_LOGIN) },
                    onGoHome = { navController.navigateSafely(Routes.HOME) { launchSingleTop = true } },
                ) {
                    com.ravikisan.platform.compose.ui.screens.owner.OwnerPremiumScreen()
                }
            }
            composable(route = Routes.CONTROLLER, deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/controller" })) {
                // Native Controller desk: health + content counts (/api/controller/*,
                // admin-gated on the server).
                com.ravikisan.platform.compose.ui.screens.owner.OwnerGate(
                    user = shellState.user,
                    onOpenAuth = { navController.navigateSafely(Routes.AUTH_LOGIN) },
                    onGoHome = { navController.navigateSafely(Routes.HOME) { launchSingleTop = true } },
                ) {
                    com.ravikisan.platform.compose.ui.screens.owner.ControllerScreen(
                        onBack = { navController.popBackSafely() },
                    )
                }
            }
            composable(route = Routes.CEE_ENTRANCE, deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/cee-entrance" })) {
                com.ravikisan.platform.compose.ui.screens.entrance.EntranceLandings.forTrack("cee")?.let { landing ->
                    com.ravikisan.platform.compose.ui.screens.entrance.EntranceLandingScreen(landing, onOpenPath = openPath)
                }
            }
            composable(route = Routes.IOE_ENTRANCE, deepLinks = listOf(navDeepLink { uriPattern = "${DeepLinks.WEB_ROOT}/ioe-entrance" })) {
                com.ravikisan.platform.compose.ui.screens.entrance.EntranceLandings.forTrack("ioe")?.let { landing ->
                    com.ravikisan.platform.compose.ui.screens.entrance.EntranceLandingScreen(landing, onOpenPath = openPath)
                }
            }

            // ── Parity stubs (Agent 1, parity plan B0) ──────────────────────
            // One destination per remaining website section, registered from
            // the WebParity registry so native-parity-check.mjs can verify the
            // ledger. Worker 4 promotes a stub by writing the real screen and
            // moving its WebSection entry to WebParity.live + an explicit
            // composable above; Worker 1 then wires deep links for it.
            WebParity.stubs.forEach { stub ->
                val argNames = Regex("\\{(\\w+)\\}").findAll(stub.route).map { it.groupValues[1] }.toList()
                composable(
                    route = stub.route,
                    arguments = argNames.map { name -> navArgument(name) { type = NavType.StringType } },
                ) {
                    // RQ-11: the ONE plan-mandated placeholder (parity plan §0.6) —
                    // replaces the older StubScreen (deleted); centered like the
                    // pre-parity stubs so the honest card doesn't hug the top edge.
                    Surface(modifier = Modifier.fillMaxSize()) {
                        Box(
                            modifier = Modifier
                                .fillMaxSize()
                                .padding(24.dp),
                            contentAlignment = Alignment.Center,
                        ) {
                            ComingToNative(sectionTitle = stub.title)
                        }
                    }
                }
            }
        }
        androidx.compose.animation.AnimatedVisibility(
            visible = showOpeningSplash,
            exit = RnNavTransitions.splashExit(),
        ) {
            AppOpeningSplash()
        }
        if (!showOpeningSplash && !shellState.identifying) {
            shellState.user?.id?.let { accountId ->
                com.ravikisan.platform.compose.ui.components.shell.ReferralWelcome(
                    accountId, reducedMotion, shellViewModel,
                )
            }
        }
        // Once per account: material is for revision, teacher first.
        // Signed-in members and above only (Member, Plus, Pro, Owner).
        if (shellState.access != com.ravikisan.platform.compose.ui.screens.study.StudyAccessLevel.GUEST) {
            com.ravikisan.platform.compose.ui.components.shell.RevisionNoticePopup(
                accountKey = shellState.user?.id,
                onOpenDisclaimer = { openNativeRoute(Routes.OFFICIAL_SOURCES) },
            )
        }

        // Global context-aware AI Page Agent floating widget — updates
        // automatically whenever the active route or frame context changes.
        val frameOverride by PageAgentContextBus.overrideState.collectAsStateWithLifecycle()
        LaunchedEffect(currentRoute) {
            PageAgentContextBus.clearForRouteChange(currentRoute)
        }
        val routeArgs = remember(backStackEntry) {
            val bundle = backStackEntry?.arguments
            if (bundle == null) {
                emptyMap()
            } else {
                listOf(
                    "unitId",
                    "quizId",
                    "subject",
                    "slug",
                    "id",
                    "title",
                    "path",
                    "chapter",
                    "topic",
                    "experiment",
                ).associateWith { key -> bundle.getString(key) }
            }
        }
        val pageAgentContext = remember(currentRoute, routeArgs, frameOverride) {
            PageAgentContextResolver.resolve(
                route = currentRoute,
                args = routeArgs,
                frameOverride = frameOverride,
            )
        }
        val agentHiddenRoutes = remember {
            setOf(
                Routes.AUTH,
                Routes.AUTH_LOGIN,
                Routes.AUTH_SIGNUP,
                Routes.FORGOT_PASSWORD,
                Routes.RESET_PASSWORD,
            )
        }
        PageAgentOverlay(
            currentContext = pageAgentContext,
            // Agent mode is Pro-and-Owner only; Home uses its own AutoHidingMascotFab.
            visible = !showOpeningSplash && !isHomeRoute && currentRoute !in agentHiddenRoutes &&
                shellState.access.rank >= com.ravikisan.platform.compose.ui.screens.study.StudyAccessLevel.PRO.rank,
            isSignedIn = shellState.access != com.ravikisan.platform.compose.ui.screens.study.StudyAccessLevel.GUEST,
            themeMode = themeMode,
            themesEnabled = themesEnabled,
            themeIntensity = themeIntensity,
            onToggleThemesEnabled = { themePref.toggleThemesEnabled() },
            onSelectIntensity = { intensity -> themePref.setThemeIntensity(intensity) },
            onSelectTheme = { mode -> themePref.setThemeMode(mode) },
            onSignIn = { openNativeRoute(Routes.AUTH_LOGIN) },
        )
            // Docked AdMob banner: the bottom of the shell column, under the
            // content and the bottom bar, above the navigation-bar inset.
            com.ravikisan.platform.compose.ui.components.ads.BannerAd()
        }
        } // CompositionLocalProvider(LocalBottomBarChromeVisibility)
        }
    }
}
}

