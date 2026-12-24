package com.ravikisan.platform.compose.ui.screens.exams

/**
 * Static exam-hub content (Wave 3 cluster E) — mirrored field-for-field from the
 * website pages, exactly as the website keeps it client-side:
 *  - /exams            → app/(app)/exams/page.tsx (3 track cards)
 *  - /exams/neb|cee|ioe → app/(app)/exams/<track>/page.tsx (ExamTrackPage props)
 *
 * These are preparation-map / navigation surfaces: they fetch nothing and
 * aggregate by LINKING to the existing study routes (syllabus, class hubs,
 * PYQs, mock exams, planner, practice, formulas, analytics, exam-countdown).
 * The live data of those linked surfaces is aggregated by
 * `data/repository/ClusterEExamHubRepository` (reuse, never duplication).
 */
object ExamHubContent {

    data class HubCard(val track: String, val href: String, val title: String, val description: String, val badge: String)

    data class Step(val title: String, val body: String)

    data class Resource(val label: String, val description: String, val href: String, val meta: String)

    data class Track(
        val slug: String,
        val eyebrow: String,
        val title: String,
        val intro: String,
        val steps: List<Step>,
        val resources: List<Resource>,
        val note: String,
    )

    val cards: List<HubCard> = listOf(
        HubCard(
            track = "neb", href = "/exams/neb", title = "NEB Board Exam",
            description = "NEB Class 11 & 12 board exam — subject PYQs, model questions, and exam schedule.",
            badge = "Board",
        ),
        HubCard(
            track = "cee", href = "/exams/cee", title = "CEE Medical Entrance",
            description = "Health Science entrance — MCQ banks, subject weightage, and high-yield topics.",
            badge = "Medical",
        ),
        HubCard(
            track = "ioe", href = "/exams/ioe", title = "IOE Engineering Entrance",
            description = "Institute of Engineering entrance — numerical practice, patterns and past sets.",
            badge = "Engineering",
        ),
    )

    val neb: Track = Track(
        slug = "neb",
        eyebrow = "Board track",
        title = "NEB Board Exam",
        intro = "Work from the official Class 11 and 12 syllabus into notes, past questions and timed practice. This is a preparation map, not an official NEB notice feed.",
        steps = listOf(
            Step("Anchor to the syllabus", "Start each unit from the official syllabus page so revision follows the taught order."),
            Step("Read, then recall", "Use chapter notes and theory pages, then close them and write what you remember."),
            Step("Practise with past papers", "Move to PYQs and practice quizzes, then mark the units that keep failing."),
            Step("Review on a schedule", "Put weak units into the planner and revisit them before adding new questions."),
        ),
        resources = listOf(
            Resource("Official Syllabus", "The curriculum order every subject page follows.", "/syllabus", "Curriculum"),
            Resource("Class 11 Hub", "Notes, theory, chapters and mindmaps for the first board year.", "/class-11-notes", "Class 11"),
            Resource("Class 12 Hub", "The same structured route for the second board year.", "/class-12-notes", "Class 12"),
            Resource("Past Year Questions", "Practise exam-style questions from the existing question bank.", "/pyqs", "Practice"),
            Resource("Mock Exams", "Sit a timed paper and review the units it exposes.", "/mock-exams", "Timed"),
            Resource("Weekly Planner", "Turn weak units into a repeatable revision week.", "/planner", "Planning"),
        ),
        note = "Model-question sets and exam dates are added by the content team; use your school or the relevant examination authority notice for final instructions.",
    )

    val cee: Track = Track(
        slug = "cee",
        eyebrow = "Medical entrance",
        title = "CEE Medical Entrance",
        intro = "Prepare from the same Class 11 and 12 science base, then use quizzes and analytics to find weak topics. This page does not publish official CEE weightage or dates.",
        steps = listOf(
            Step("Build the science base", "Read Physics, Chemistry and Biology in syllabus order before attempting mixed sets."),
            Step("Drill recall", "Use short quizzes to test definitions, formulae and high-yield facts without notes."),
            Step("Test under time", "Move to mixed practice and mock papers once single-subject accuracy is steady."),
            Step("Track weak units", "Use analytics and the planner to revisit the topics that cost the most marks."),
        ),
        resources = listOf(
            Resource("Class 11 Hub", "The first-year science foundation for entrance revision.", "/class-11-notes", "Foundation"),
            Resource("Class 12 Hub", "Second-year Biology, Chemistry and Physics in the same structure.", "/class-12-notes", "Foundation"),
            Resource("Practice Quiz Bank", "Short recall sets across the existing question banks.", "/quiz", "Recall"),
            Resource("Adaptive Verner Quiz", "Generated questions that adapt to the topics you miss.", "/ai-quiz", "Adaptive"),
            Resource("Model Questions — Biology", "Entrance-style biology MCQs in syllabus order, with solving tricks.", "/exams/cee/biology/model-questions", "Model questions"),
            Resource("Model Questions — Chemistry", "Entrance-style chemistry MCQs in syllabus order, with solving tricks.", "/exams/cee/chemistry/model-questions", "Model questions"),
            Resource("Model Questions — Physics", "Entrance-style physics MCQs in syllabus order, with solving tricks.", "/exams/cee/physics/model-questions", "Model questions"),
            Resource("Analytics", "See accuracy by subject and topic before choosing the next drill.", "/analytics", "Review"),
            Resource("Weekly Planner", "Schedule the weak units instead of revising only favourite chapters.", "/planner", "Planning"),
        ),
        note = "Official CEE syllabus, dates and seat information must be checked with the examination authority; this platform links study material and practice tools only.",
    )

    val ioe: Track = Track(
        slug = "ioe",
        eyebrow = "Engineering entrance",
        title = "IOE Engineering Entrance",
        intro = "Use mathematics, physics and formula practice as the entrance-prep spine, then move into timed mixed practice. This page does not publish official IOE weightage or dates.",
        steps = listOf(
            Step("Secure the maths base", "Work through Class 11 and 12 mathematics units before timed numerical sets."),
            Step("Connect physics formulae", "Use formula sheets alongside the physics chapters, not as a replacement for them."),
            Step("Practise mixed problems", "Alternate topics inside one sitting so recall works under exam conditions."),
            Step("Review the misses", "Log slow or wrong questions, then revisit those units in the planner."),
        ),
        resources = listOf(
            Resource("Dedicated IOE Entrance Portal (Standalone App)", "Opens in a separate window with full sidebar, live search, 140-mark practice drill, and Verner AI numerical solver.", "/ioe.html", "Standalone App"),
            Resource("Engineering Disciplines & NEC License Portal", "Dedicated portal for BE Civil, Computer, Electrical, Mechanical disciplines and Nepal Engineering Council licensure prep.", "/engineering.html", "Standalone App"),
            Resource("Class 11 Mathematics", "The first-year mathematics hub and its chapter routes.", "/class-11-notes/mathematics", "Mathematics"),
            Resource("Class 12 Mathematics", "Second-year mathematics, organised by syllabus unit.", "/class-12-notes/mathematics", "Mathematics"),
            Resource("Class 11 Physics", "Mechanics, waves and the rest of the first-year physics base.", "/class-11-notes/physics", "Physics"),
            Resource("Class 12 Physics", "Second-year physics units with linked notes and theory.", "/class-12-notes/physics", "Physics"),
            Resource("Formula Sheets", "Unit-wise formulae for quick recall before a practice set.", "/formulas", "Reference"),
            Resource("Practice Hub", "Quizzes, PYQs, drills and mock papers in one place.", "/practice", "Practice"),
            Resource("Mock Exams", "Timed papers for checking speed as well as accuracy.", "/mock-exams", "Timed"),
            Resource("Analytics", "Topic-level accuracy to guide the next revision block.", "/analytics", "Review"),
            Resource("Model Questions — Physics", "Entrance-style physics MCQs in syllabus order, with solving tricks.", "/exams/ioe/physics/model-questions", "Model questions"),
            Resource("Model Questions — Chemistry", "Entrance-style chemistry MCQs in syllabus order, with solving tricks.", "/exams/ioe/chemistry/model-questions", "Model questions"),
            Resource("Model Questions — Mathematics", "Entrance-style mathematics MCQs in syllabus order, with solving tricks.", "/exams/ioe/mathematics/model-questions", "Model questions"),
            Resource("Model Questions — English", "Entrance-style English MCQs in syllabus order, with solving tricks.", "/exams/ioe/english/model-questions", "Model questions"),
        ),
        note = "Official IOE syllabus, dates and admission instructions must be checked with the examination authority; this platform links study material and practice tools only.",
    )

    private val bySlug: Map<String, Track> = mapOf("neb" to neb, "cee" to cee, "ioe" to ioe)

    fun track(slug: String): Track? = bySlug[slug.lowercase()]
}