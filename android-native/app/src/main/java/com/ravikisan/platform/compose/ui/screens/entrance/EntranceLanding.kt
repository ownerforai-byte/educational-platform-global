package com.ravikisan.platform.compose.ui.screens.entrance

import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Calculate
import androidx.compose.material.icons.filled.Engineering
import androidx.compose.material.icons.filled.Functions
import androidx.compose.material.icons.filled.HealthAndSafety
import androidx.compose.material.icons.filled.Speed
import androidx.compose.material.icons.filled.MedicalServices
import androidx.compose.material.icons.filled.MenuBook
import androidx.compose.material.icons.filled.Quiz
import androidx.compose.material.icons.filled.Science
import androidx.compose.material.icons.filled.Timer
import androidx.compose.ui.graphics.vector.ImageVector

/**
 * CEE / IOE entrance landing content, ported verbatim from
 * `frontend/app/cee-entrance/page.tsx` and `frontend/app/ioe-entrance/page.tsx`
 * (which render `frontend/components/entrance/entrance-landing.tsx`).
 *
 * These pages are PUBLIC on the website (minLevel guest) and their links point
 * at study hubs, so the native screen is a static port with the same copy.
 */
data class EntranceTrack(
    val title: String,
    val description: String,
    val icon: ImageVector,
    val href: String,
    val meta: String,
)

data class EntranceStep(val title: String, val body: String)

data class EntranceLanding(
    val exam: String,
    val title: String,
    val eyebrow: String,
    val intro: String,
    val description: String,
    val tracks: List<EntranceTrack>,
    val steps: List<EntranceStep>,
    val examPath: String,
    val syllabusPath: String,
)

object EntranceLandings {

    val cee: EntranceLanding = EntranceLanding(
        exam = "CEE",
        title = "CEE Medical Entrance, prepared from first principles.",
        eyebrow = "Medical entrance · Public guide",
        intro = "From cell biology to dose of confidence: build the science base, then sharpen it under time.",
        description = "The Common Entrance Examination for health science seats rewards breadth kept in order. This page maps the free study hubs, model questions and practice tools built on the NEB Class 11 and 12 science syllabus.",
        tracks = listOf(
            EntranceTrack("Biology Study Hub", "Syllabus, chapters, theory, mind maps and streamed resources for Biology.", Icons.Filled.MedicalServices, "/exams/cee/biology", "Study hub"),
            EntranceTrack("Chemistry Study Hub", "Syllabus, chapters, theory, mind maps and streamed resources for Chemistry.", Icons.Filled.Science, "/exams/cee/chemistry", "Study hub"),
            EntranceTrack("Physics Study Hub", "Syllabus, chapters, theory, mind maps and streamed resources for Physics.", Icons.Filled.Speed, "/exams/cee/physics", "Study hub"),
            EntranceTrack("Model Questions", "Entrance-style MCQs in syllabus order for Biology, Chemistry and Physics.", Icons.Filled.Quiz, "/exams/cee/biology/model-questions", "MCQ bank"),
            EntranceTrack("Adaptive Verner Quiz", "Generated questions that adapt to the topics you miss.", Icons.Filled.HealthAndSafety, "/ai-quiz", "Adaptive"),
            EntranceTrack("Full CEE Track", "The complete preparation map with every live CEE resource in one view.", Icons.Filled.MedicalServices, "/exams/cee", "All resources"),
            EntranceTrack("Timed Mock Exams", "Check speed as well as accuracy once single-subject recall is steady.", Icons.Filled.Timer, "/mock-exams", "Timed"),
        ),
        steps = listOf(
            EntranceStep("Build the science base", "Read Physics, Chemistry and Biology in syllabus order before mixed sets."),
            EntranceStep("Drill recall", "Short quizzes on definitions, formulae and high-yield facts, without notes."),
            EntranceStep("Test under time", "Move to mixed practice and mock papers when accuracy is steady."),
            EntranceStep("Track weak units", "Use analytics to revisit the topics that cost the most marks."),
        ),
        examPath = "/exams/cee",
        syllabusPath = "/class-12-notes",
    )

    val ioe: EntranceLanding = EntranceLanding(
        exam = "IOE",
        title = "IOE Engineering Entrance, built like a blueprint.",
        eyebrow = "Engineering entrance · Public guide",
        intro = "Precision is a habit: master the mathematics, connect the physics, then practise against the clock.",
        description = "The Institute of Engineering entrance rewards clean fundamentals under pressure. This page maps the free study hubs, model questions, formula sheets and timed practice built on the NEB Class 11 and 12 curriculum.",
        tracks = listOf(
            EntranceTrack("Mathematics Study Hub", "Syllabus, chapters, theory, mind maps and streamed resources for Mathematics.", Icons.Filled.Calculate, "/exams/ioe/mathematics", "Study hub"),
            EntranceTrack("Physics Study Hub", "Syllabus, chapters, theory, mind maps and streamed resources for Physics.", Icons.Filled.Speed, "/exams/ioe/physics", "Study hub"),
            EntranceTrack("English Study Hub", "Comprehension, grammar and vocabulary with theory and resources.", Icons.Filled.MenuBook, "/exams/ioe/english", "Study hub"),
            EntranceTrack("Model Questions", "Entrance-style MCQs in syllabus order with solving tricks for each subject.", Icons.Filled.Quiz, "/exams/ioe/mathematics/model-questions", "MCQ bank"),
            EntranceTrack("Formula Sheets", "Unit-wise formulae for quick recall before a practice set.", Icons.Filled.Functions, "/formulas", "Reference"),
            EntranceTrack("Full IOE Track", "The complete preparation map with every live IOE resource in one view.", Icons.Filled.Engineering, "/exams/ioe", "All resources"),
            EntranceTrack("Timed Mock Exams", "Mixed-topic papers that build speed without losing accuracy.", Icons.Filled.Timer, "/mock-exams", "Timed"),
        ),
        steps = listOf(
            EntranceStep("Secure the maths base", "Work through Class 11 and 12 mathematics units before timed numerical sets."),
            EntranceStep("Connect physics formulae", "Use formula sheets alongside the chapters, not instead of them."),
            EntranceStep("Practise mixed problems", "Alternate topics in one sitting so recall works under exam conditions."),
            EntranceStep("Review the misses", "Log slow or wrong questions, then revisit those units in the planner."),
        ),
        examPath = "/exams/ioe",
        syllabusPath = "/class-12-notes",
    )

    fun forTrack(track: String): EntranceLanding? = when (track.lowercase()) {
        "cee" -> cee
        "ioe" -> ioe
        else -> null
    }
}
