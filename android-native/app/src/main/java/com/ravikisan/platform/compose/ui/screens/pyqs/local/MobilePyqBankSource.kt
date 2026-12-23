package com.ravikisan.platform.compose.ui.screens.pyqs.local

import com.ravikisan.platform.compose.data.repository.MobileBankRepository
import com.ravikisan.platform.compose.ui.screens.pyqs.ConceptDrill
import com.ravikisan.platform.compose.ui.screens.pyqs.PyqPaperSummary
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
import kotlinx.coroutines.async
import kotlinx.coroutines.awaitAll
import kotlinx.coroutines.coroutineScope

/** Live subject-bank adapter; the backend enforces authentication and the Plus tier gate. */
class MobilePyqBankSource @Inject constructor(
    private val repository: MobileBankRepository,
) : PyqBankSource {

    /** Hub summary rows derived from the website's Class 11 subject set. */
    override suspend fun subjects(): List<PyqSubjectSummary> = coroutineScope {
        SUBJECT_KEYS.map { (classSlug, subjectSlug) ->
            async {
                val core = repository.subjectPyqBank("$classSlug/$subjectSlug")
                    ?: error("Unable to load the ${subjectNameOf(subjectSlug)} PYQ bank.")
                val years = core.pyqs.map { it.year }
                PyqSubjectSummary(
                    classSlug = "$classSlug-notes",
                    subjectSlug = subjectSlug,
                    subjectName = subjectNameOf(subjectSlug),
                    description = subjectDescriptionOf(subjectSlug),
                    yearCount = core.pyqs.size,
                    questionCount = core.pyqs.sumOf { it.questions.size },
                    unitCount = core.pyqs.flatMap { it.units }.distinct().size,
                    newestYear = years.maxOrNull(),
                    oldestYear = years.minOrNull(),
                    papers = core.pyqs.map { PyqPaperSummary(it.year, it.questions.size) },
                )
            }
        }.awaitAll()
    }

    override suspend fun bank(classSlug: String, subjectSlug: String): SubjectPyqBank? {
        val core = repository.subjectPyqBank("$classSlug/$subjectSlug")
            ?: return null
        return SubjectPyqBank(
            grid = core.grid,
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
                            unit = q.unit, group = q.group, rubric = q.rubric,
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

    private fun subjectDescriptionOf(slug: String) = when (slug) {
        "physics" -> "Official NEB Physics XI (Phy. 101) — Mechanics, Heat, Waves/Optics, Electricity and Modern Physics in curriculum order."
        "chemistry" -> "Official NEB Chemistry XI (Che. 201) — General/Physical, Inorganic, Organic and Applied chemistry in curriculum order."
        "biology" -> "Official NEB Biology XI (Bio. 201) — Botany and Zoology in curriculum order."
        "mathematics" -> "Official NEB Mathematics XI (Mat. 007) in curriculum order."
        "english" -> "Official NEB English XI (Eng. 003) — Section I: Language Development (17 thematic units); Section II: Literature (7 short stories, 5 poems, 5 essays, 3 one-act plays). CDC textbook first used 2077 BS (2020 AD)."
        "nepali" -> "Official NEB Nepali XI (Nep. 001) — भाषा र व्याकरण, निर्धारित १२ पाठ (कविता, कथा, निबन्ध, नाटक, जीवनी), लेखन र रचना। CDC पाठ्यपुस्तक पहिलो प्रयोग २०७७ वि.सं. (२०२०)।"
        else -> ""
    }

    companion object {
        private val SUBJECT_KEYS = listOf(
            "class-11" to "biology",
            "class-11" to "chemistry",
            "class-11" to "english",
            "class-11" to "mathematics",
            "class-11" to "nepali",
            "class-11" to "physics",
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
