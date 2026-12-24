package com.ravikisan.platform.compose.ui.screens.ai

import com.ravikisan.platform.compose.navigation.Routes
import com.ravikisan.platform.compose.ui.screens.mynotes.AccessLevel

/**
 * The AI tools registries — verbatim ports of the website's two lists:
 *  - `ai-tools-directory.tsx` CORE_TOOLS (the /ai hub grid, category pills,
 *    minLevel gates); badges were removed (owner 2026-12-08).
 *  - `ai-tools-registry.ts` AI_TOOLS (the /ai/workspace deck, grouped by
 *    Study / Solve / Create / Review).
 * Both stay data-only so a tool can never appear on one surface with a
 * different description on the other.
 */

data class AiDirectoryTool(
    val href: String,
    val title: String,
    val category: String,
    val description: String,
    val minLevel: AccessLevel,
    val badge: String? = null,
)

val AI_DIRECTORY_TABS = listOf("All", "Learning", "Language", "Math & Science", "Visual Learning", "Study Tools")

val AI_DIRECTORY_TOOLS = listOf(
    AiDirectoryTool("/ai/paraphraser", "Text Paraphraser", "Language", "Rephrase sentences with alternative wording.", AccessLevel.PLUS),
    AiDirectoryTool("/ai/writing-coach", "AI Writing Coach", "Language", "Paragraph hints, grammar feedback & exam formats.", AccessLevel.PLUS),
    AiDirectoryTool("/chat", "Veer Study Assistant", "Learning", "Ask NEB study questions and get curriculum-aligned answers instantly.", AccessLevel.MEMBER),
    AiDirectoryTool("/ai/question-assistant", "AI Question Assistant", "Learning", "Type any doubt and get a clear step-by-step answer", AccessLevel.PLUS),
    AiDirectoryTool("/ai/practical-assistant", "Practical Assistant", "Math & Science", "Grade 11 & 12 Biology, Physics & Chemistry practicals with saved history.", AccessLevel.PLUS),
    AiDirectoryTool("/ai/language-translation", "Language Translation", "Language", "Translate text between multiple languages instantly", AccessLevel.PLUS),
    AiDirectoryTool("/ai/math", "Math & Derivation Solver", "Math & Science", "Step-by-step numericals, derivations and formula proofs.", AccessLevel.PLUS),
    AiDirectoryTool("/ai-quiz", "Adaptive Quiz Generator", "Learning", "Syllabus-grounded quizzes at any difficulty, auto-evaluated.", AccessLevel.PLUS),
    AiDirectoryTool("/chat/nepali", "Nepali Language Tutor", "Language", "Vyakaran, rachana and sahitya — taught in Nepali.", AccessLevel.MEMBER),
    AiDirectoryTool("/chat/grammar", "English Grammar Console", "Language", "Grammar rules, writing skill and language development.", AccessLevel.MEMBER),
    AiDirectoryTool("/ai/deep-dive", "Concept Explainer", "Math & Science", "Break down any formula or concept.", AccessLevel.PLUS),
    AiDirectoryTool("/ai/mindmap-generator", "Mind Map Generator", "Visual Learning", "Turn a topic into a concept map.", AccessLevel.PLUS),
    AiDirectoryTool("/ai/vocabulary-builder", "Vocabulary Builder", "Language", "Extract and learn key words from any text.", AccessLevel.PLUS),
    AiDirectoryTool("/ai/tutor", "Tutor Console", "Learning", "Multi-subject tutor with saved conversation history.", AccessLevel.PLUS),
    AiDirectoryTool("/ai/diagrams", "Diagram", "Visual Learning", "Generate clear labelled academic diagrams on demand.", AccessLevel.PLUS),
    AiDirectoryTool("/search", "Curriculum Search", "Study Tools", "Find notes, labs, diagrams and past questions in one search.", AccessLevel.PLUS),
    AiDirectoryTool("/ai/community", "Community", "Study Tools", "Read study posts as a guest. Verified members and above can publish.", AccessLevel.GUEST),
    AiDirectoryTool("/ai/history", "Conversation History", "Study Tools", "Search and revisit every saved Veer conversation.", AccessLevel.PLUS),
    AiDirectoryTool("/ai-quiz/history", "Quiz History", "Study Tools", "Review your quiz attempts, answers and AI feedback.", AccessLevel.PLUS),
    // Owner-only surfaces: the cards stay visible (as on the website) but the
    // owner console cluster owns their native destinations; until it lands
    // they render at the Owner+ rung and never navigate to a fake screen.
    AiDirectoryTool("/mind-studio", "Image Hub", "Visual Learning", "Generate academic figures and images from a written prompt.", AccessLevel.OWNER),
)

/** One workspace chip (AI_TOOLS port). */
data class AiWorkspaceTool(
    val href: String,
    val label: String,
    val blurb: String,
    val group: String,
    val ownerOnly: Boolean = false,
)

val AI_WORKSPACE_GROUPS = listOf("Study", "Solve", "Create", "Review")

val AI_WORKSPACE_GROUP_COPY = mapOf(
    "Study" to "Learn a topic, then prove you learned it.",
    "Solve" to "Stuck on a sum, a derivation or a single doubt? Start here.",
    "Create" to "Make something you can look at: diagrams and figures.",
    "Review" to "Go back through what you already discussed.",
)

val AI_WORKSPACE_TOOLS = listOf(
    AiWorkspaceTool("/ai/tutor", "Tutor console", "Long-form teaching with saved conversations and a prompt enhancer.", "Study"),
    AiWorkspaceTool("/ai-quiz", "Quiz studio", "Generate MCQ or writing sets and get them graded with feedback.", "Study"),
    AiWorkspaceTool("/chat", "Quick chat", "One-off questions with subject modes — no saved thread needed.", "Study"),
    AiWorkspaceTool("/ai/math", "Math solver", "Step-by-step solutions for numericals and derivations.", "Solve"),
    AiWorkspaceTool("/ai/deep-dive", "Concept Explainer", "Break down any formula or concept.", "Solve"),
    AiWorkspaceTool("/ai/mindmap-generator", "Mind Map Generator", "Turn a topic into a concept map.", "Create"),
    AiWorkspaceTool("/ai/paraphraser", "Text Paraphraser", "Rephrase sentences with alternative wording.", "Create"),
    AiWorkspaceTool("/ai/writing-coach", "AI Writing Coach", "Paragraph hints & exam writing feedback.", "Create"),
    AiWorkspaceTool("/ai/vocabulary-builder", "Vocabulary Builder", "Extract and learn key words from any text.", "Study"),
    AiWorkspaceTool("/ai/question-assistant", "AI Question Assistant", "Type any doubt and get a clear step-by-step answer.", "Solve"),
    AiWorkspaceTool("/ai/practical-assistant", "Practical Assistant", "Grade 11 & 12 Bio, Physics & Chem practicals with saved history.", "Solve"),
    AiWorkspaceTool("/ai/language-translation", "Language Translation", "Translate text between multiple languages with pronunciation.", "Create"),
    AiWorkspaceTool("/search", "Curriculum search", "Ask in plain language; get notes, labs and PYQs with links.", "Solve"),
    AiWorkspaceTool("/ai/diagrams", "Diagram hub", "Researched, labelled figures rendered as sharp vectors.", "Create"),
    AiWorkspaceTool("/ai/subjects", "Subject classrooms", "One classroom per subject, each with its own closed history.", "Study"),
    AiWorkspaceTool("/ai/history", "History console", "Search what you already discussed and pick the thread back up.", "Review"),
)

val AI_WORKSPACE_START_HERE = listOf(
    "New to a topic" to "/ai/deep-dive",
    "Exam in a week" to "/ai-quiz",
    "One stubborn doubt" to "/chat",
    "All tools" to "/ai",
    "Subject classrooms" to "/ai/subjects",
)

/**
 * Web href → native route for every link the cluster renders. The orchestrator
 * wires `onNavigate(route)` straight into `navController.navigate(route)`.
 * [SUBJECT_CLASSROOM_ROUTE] is the NEW constant requested for Routes
 * (`ai/subjects/{subject}`); null = no native destination yet (owner console).
 */
object AiClusterNav {
    const val SUBJECT_CLASSROOM_ROUTE = "ai/subjects/{subject}"

    fun subjectClassroom(slug: String): String = "ai/subjects/$slug"

    fun routeForWebHref(href: String): String? = when {
        href == "/ai" -> Routes.AI_TOOLS
        href == "/ai/math" -> Routes.AI_MATH
        href == "/ai/deep-dive" -> Routes.AI_DEEP_DIVE
        href == "/ai/mindmap-generator" -> Routes.AI_MINDMAP_GENERATOR
        href == "/ai/paraphraser" -> Routes.AI_PARAPHRASER
        href == "/ai/writing-coach" -> Routes.AI_WRITING_COACH
        href == "/ai/vocabulary-builder" -> Routes.AI_VOCABULARY_BUILDER
        href == "/ai/language-translation" -> Routes.AI_LANGUAGE_TRANSLATION
        href == "/ai/question-assistant" -> Routes.AI_QUESTION_ASSISTANT
        href == "/ai/practical-assistant" -> Routes.AI_PRACTICAL_ASSISTANT
        href == "/ai/diagrams" -> Routes.AI_DIAGRAMS
        href == "/ai/tutor" -> Routes.AI_TUTOR_CONSOLE
        href == "/ai/search" -> Routes.AI_SEARCH
        href == "/ai/workspace" -> Routes.AI_WORKSPACE
        href == "/ai/subjects" -> Routes.AI_SUBJECTS
        href == "/ai/history" -> Routes.AI_HISTORY
        href == "/ai/quad" -> Routes.AI_QUAD
        href == "/mind-studio" -> Routes.MIND_STUDIO
        href == "/ai-quiz" -> Routes.AI_QUIZ
        href == "/ai-quiz/history" -> Routes.AI_QUIZ_HISTORY
        href == "/plans" -> Routes.PLANS
        href == "/chat/nepali" -> "chat/nepali"
        href == "/chat/grammar" -> "chat/grammar"
        href == "/chat" || href == "/ask" -> Routes.AI_TUTOR
        href == "/search" -> Routes.SEARCH
        href == "/practice" -> Routes.PRACTICE
        href == "/ai/community" || href == "/community" -> Routes.COMMUNITY
        href == "/login" -> Routes.AUTH_LOGIN
        href == "/profile" -> Routes.PROFILE
        href == "/home" -> Routes.HOME
        href.startsWith("/ai/subjects/") -> subjectClassroom(href.removePrefix("/ai/subjects/"))
        else -> null
    }
}