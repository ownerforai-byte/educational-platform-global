package com.ravikisan.platform.compose.ui.screens.pyqs.local

import com.ravikisan.platform.compose.data.repository.MobileBankRepository
import com.ravikisan.platform.compose.ui.screens.pyqs.ConceptDrill
import com.ravikisan.platform.compose.ui.screens.pyqs.PyqQuestion
import com.ravikisan.platform.compose.ui.screens.pyqs.PyqSubjectSummary
import com.ravikisan.platform.compose.ui.screens.pyqs.PyqYear
import com.ravikisan.platform.compose.ui.screens.pyqs.SubjectPyqBank
import com.ravikisan.platform.compose.ui.screens.pyqs.TheoryBlock
import dagger.Binds
import dagger.Module
import dagger.hilt.InstallIn
import dagger.hilt.components.SingletonComponent
import javax.inject.Inject
import javax.inject.Qualifier
import javax.inject.Singleton
import kotlinx.coroutines.runBlocking

/**
 * Real [PyqBankSource] over `GET /api/mobile/pyqs` (+`/file`) via
 * [MobileBankRepository]. Maps the shared `core.logic.SubjectPyqBank`
 * shape onto the PYQ-screen–local models in `ui.screens.pyqs`.
 *
 * [PyqBankSource] is synchronous (the ViewModel that consumes it was
 * originally written with no coroutine scope). We call [runBlocking] only
 * here, in the data-source adapter, so the ViewModel and the screens remain
 * unchanged. This is the same pattern the website uses: the subject-bank
 * hook blocks the render until data is ready.
 *
 * Access gate: [MobileBankRepository] passes the session bearer token;
 * the backend enforces `requireTier("plus")` on the PYQ endpoints — calls
 * return null when the user is unauthenticated or below plus tier, and the
 * screen shows the honest empty state.
 */
class MobilePyqBankSource @Inject constructor(
    private val repository: MobileBankRepository,
) : PyqBankSource {

    /** Hub summary rows — derived by calling the bank for every subject.
     *  The PYQ catalog endpoint (`/api/mobile/pyqs`) returns individual
     *  entries grouped by class+subject; the simplest equivalent for the
     *  hub screen is to load each bank once and build the summary locally,
     *  matching what the website's `usePyqSubjectList()` does. */
    override fun subjects(): List<PyqSubjectSummary> = runBlocking {
        // Load each class-11 and class-12 subject key the syllabus defines.
        // Keep the list in curriculum order (same as FakePyqBank subject keys).
        SUBJECT_KEYS.mapNotNull { (classSlug, subjectSlug) ->
            val core = repository.subjectPyqBank("$classSlug/$subjectSlug")
                ?: return@mapNotNull null
            val years = core.pyqs.map { it.year }
            PyqSubjectSummary(
                classSlug = "$classSlug-notes",
                subjectSlug = subjectSlug,
                subjectName = subjectNameOf(subjectSlug),
                description = "Every NEB previous year question, grouped by exam year, with worked solutions.",
                yearCount = core.pyqs.size,
                questionCount = core.pyqs.sumOf { it.questions.size },
                unitCount = core.pyqs.flatMap { it.units }.distinct().size,
                newestYear = years.maxOrNull(),
                oldestYear = years.minOrNull(),
            )
        }
    }

    override fun bank(classSlug: String, subjectSlug: String): SubjectPyqBank? = runBlocking {
        val core = repository.subjectPyqBank("$classSlug/$subjectSlug")
            ?: return@runBlocking null
        SubjectPyqBank(
            theory = core.theory.map { block ->
                TheoryBlock(
                    title = block.title,
                    notes = block.notes,
                    detail = block.detail,
                )
            },
            pyqs = core.pyqs.map { year ->
                PyqYear(
                    year = year.year,
                    title = year.title,
                    examSource = year.examSource,
                    units = year.units,
                    questions = year.questions.map { q ->
                        PyqQuestion(
                            question = q.question,
                            marks = q.marks,
                            solution = q.solution,
                        )
                    },
                )
            },
            drills = core.drills.map { drill ->
                ConceptDrill(
                    id = drill.id,
                    question = drill.question,
                    solution = drill.solution,
                    concept = drill.concept,
                    unit = drill.unit,
                    marks = drill.marks,
                    kind = drill.kind ?: "concept",
                )
            },
        )
    }

    private fun subjectNameOf(slug: String) = when (slug) {
        "physics" -> "Physics"
        "chemistry" -> "Chemistry"
        "mathematics" -> "Mathematics"
        "biology" -> "Biology"
        "english" -> "English"
        "nepali" -> "Nepali"
        else -> slug.replaceFirstChar { it.uppercase() }
    }

    companion object {
        /** Curriculum subject keys in website order. The class prefix passed to
         *  [MobileBankRepository.subjectPyqBank] is `classSlug/subjectSlug` where
         *  classSlug is the dir form (`class-11`, not `class-11-notes`). */
        private val SUBJECT_KEYS = listOf(
            "class-11" to "physics",
            "class-11" to "chemistry",
            "class-11" to "biology",
            "class-11" to "mathematics",
            "class-11" to "english",
            "class-11" to "nepali",
            "class-12" to "physics",
            "class-12" to "chemistry",
            "class-12" to "biology",
            "class-12" to "mathematics",
            "class-12" to "english",
            "class-12" to "nepali",
        )
    }
}

@Qualifier
@Retention(AnnotationRetention.BINARY)
annotation class MobilePyqs

@Module
@InstallIn(SingletonComponent::class)
abstract class MobilePyqBankSourceModule {

    @Binds
    @Singleton
    @MobilePyqs
    abstract fun bindMobilePyqBankSource(impl: MobilePyqBankSource): PyqBankSource
}
