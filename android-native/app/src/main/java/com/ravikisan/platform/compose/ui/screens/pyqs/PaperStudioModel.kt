package com.ravikisan.platform.compose.ui.screens.pyqs

import androidx.lifecycle.ViewModel
import com.ravikisan.platform.compose.data.repository.*
import com.ravikisan.platform.compose.data.session.SessionStore
import com.ravikisan.platform.compose.ui.screens.pyqs.local.MobilePyqs
import com.ravikisan.platform.compose.ui.screens.pyqs.local.PyqBankSource
import com.ravikisan.platform.compose.ui.screens.study.*
import dagger.hilt.android.lifecycle.HiltViewModel
import javax.inject.Inject
import kotlinx.coroutines.CancellationException

internal data class PaperItem(val year: Int, val number: Int, val q: PyqQuestion) {
    val id = "$year-$number-${q.question.hashCode()}"
    val group = q.group?.takeIf { it.isNotBlank() } ?: q.marks?.let { "$it marks" } ?: "Questions"
    val label = "$year · Q$number" + (q.marks?.let { " · $it marks" } ?: "")
}

internal fun SubjectPyqBank.paperItems() = pyqs.flatMap { paper ->
    paper.questions.mapIndexed { index, q ->
        PaperItem(paper.year, index + 1, if (q.unit == null) q.copy(unit = paper.units.singleOrNull()) else q)
    }
}

internal enum class PaperTask(val label: String, val instruction: String) {
    Solve("Solve", "Solve every part, keeping the original numbering. Explain the reasoning, formulas and units. Include suggested marking points, one common error and a final answer."),
    Similar("Similar question", "Create one new practice question testing the same skills and marks. Show its worked answer separately."),
    Check("Check answer", "Review the student's answer against the question and any marking guide. Give an estimated score, missing steps and a corrected answer."),
    Model("Model paper", "Write an original practice paper using the supplied syllabus and available grid. Include groups, marks and a separate answer key."),
    Patterns("Patterns", "Identify recurring topics in these questions. Cite the examples and give revision priorities. Do not predict actual exam questions."),
    Notes("From notes", "Make practice questions from this material, increasing in difficulty. Provide a separate answer key.")
}

@HiltViewModel
class PaperStudioModel @Inject constructor(
    private val syllabus: SyllabusRepository,
    @MobilePyqs private val source: PyqBankSource,
    private val ai: AiChatRepository,
    private val session: SessionStore,
) : ViewModel() {
    val access get() = studyAccessLevelFor(session.getUser())
    private fun SyllabusRepository.Result.payloadOrNull() = when (this) {
        is SyllabusRepository.Result.Fresh -> payload
        is SyllabusRepository.Result.Cached -> payload
        else -> null
    }
    suspend fun classes() = (syllabus.load().payloadOrNull() as? SyllabusRepository.Payload.SyllabusTree)
        ?.classes.orEmpty().filter { it.slug in (9..12).map { grade -> "class-$grade-notes" } }

    suspend fun units(track: String, subject: String) =
        (syllabus.loadUnits(subject, track).payloadOrNull() as? SyllabusRepository.Payload.Units)?.units.orEmpty()

    suspend fun loadBank(track: String, subject: String): SubjectPyqBank? {
        if (!hasStudyLevel(access, StudyAccessLevel.PLUS)) return null
        return source.bank(track, subject)
    }

    internal suspend fun ask(task: PaperTask, context: String, material: String, answer: String): String {
        check(hasStudyLevel(access, StudyAccessLevel.PLUS))
        val prompt = buildString {
            appendLine(context)
            appendLine(task.instruction)
            appendLine("Label AI practice and marking as estimates. Never claim official status.")
            appendLine(material)
            if (task == PaperTask.Check) appendLine("Student response\n$answer")
        }
        val result = StringBuilder()
        ai.streamChat(listOf(AiChatTurn("user", prompt))).collect {
            if (it is AiStreamChunk.Content) result.append(it.text)
        }
        return result.toString().also { check(it.isNotBlank()) }
    }
}

internal suspend fun <T> paperLoad(block: suspend () -> T): T? = try {
    block()
} catch (cancelled: CancellationException) {
    throw cancelled
} catch (_: Exception) {
    null
}
