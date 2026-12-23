package com.ravikisan.platform.compose.data.repository

import com.ravikisan.platform.compose.core.logic.BankDrill
import com.ravikisan.platform.compose.core.logic.BankPyqQuestion
import com.ravikisan.platform.compose.core.logic.BankPyqYear
import com.ravikisan.platform.compose.core.logic.BankTheoryBlock
import com.ravikisan.platform.compose.core.logic.FormulaSheetTopic
import com.ravikisan.platform.compose.core.logic.FormulaSheetUnit
import com.ravikisan.platform.compose.core.logic.SubjectPyqBank
import com.ravikisan.platform.compose.core.logic.resolveUnitSlug
import com.ravikisan.platform.compose.data.api.RnApi
import com.ravikisan.platform.compose.data.session.SessionStore
import kotlinx.coroutines.CancellationException
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class MobileBankRepository @Inject constructor(
    private val api: RnApi,
    private val session: SessionStore,
) {

    private fun bearer(): String? = session.getAccessToken()?.let { "Bearer $it" }

    private fun splitKey(subjectKey: String): Pair<String, String> {
        val (classSlug, subjectSlug) = subjectKey.split("/", limit = 2).let {
            it.getOrElse(0) { "" } to it.getOrElse(1) { "" }
        }
        return classSlug.removeSuffix("-notes") to subjectSlug
    }

    suspend fun subjectPyqBank(subjectKey: String): SubjectPyqBank? {
        val (classDir, subjectSlug) = splitKey(subjectKey)
        if (classDir.isEmpty() || subjectSlug.isEmpty()) return null
        val auth = bearer() ?: return null
        val response = tolerateIo {
            api.mobileSubjectBank(
                classSlug = classDir,
                subjectSlug = subjectSlug,
                authorization = auth,
            )
        } ?: return null
        if (!response.isSuccessful) return null
        val body = response.body() ?: return null
        if (body.ok != true) return null
        val data = body.data ?: return null
        return SubjectPyqBank(
            grid = data.grid,
            theory = data.theory.map { block ->
                BankTheoryBlock(
                    title = block.title,
                    notes = block.notes,
                    detail = block.detail,
                )
            },
            pyqs = data.pyqs.map { year ->
                BankPyqYear(
                    year = year.year,
                    title = year.title,
                    units = year.units,
                    questions = year.questions.map { question ->
                        BankPyqQuestion(
                            question = question.question,
                            marks = question.marks,
                            solution = question.solution,
                            unit = question.unit, group = question.group, rubric = question.rubric,
                        )
                    },
                    examSource = year.examSource,
                )
            },
            drills = data.drills.map { drill ->
                BankDrill(
                    id = drill.id,
                    question = drill.question,
                    solution = drill.solution,
                    unit = drill.unit,
                    kind = drill.kind,
                    concept = drill.concept,
                    marks = drill.marks,
                )
            },
        )
    }

    suspend fun formulaUnit(
        subjectKey: String,
        unitSlug: String,
    ): FormulaSheetUnit? {
        val (classDir, subjectSlug) = splitKey(subjectKey)
        if (classDir.isEmpty() || subjectSlug.isEmpty() || unitSlug.isEmpty()) return null
        val auth = bearer() ?: return null
        val response = tolerateIo {
            api.mobileFormulas(
                classDir = classDir,
                subject = subjectSlug,
                unit = unitSlug,
                limit = PAGE_LIMIT,
                authorization = auth,
            )
        }
        val rows = response?.body()?.data?.items.orEmpty()
        val row = rows.firstOrNull { resolveUnitSlug(it.unit) == resolveUnitSlug(unitSlug) }
            ?: return null
        val file = tolerateIo { api.mobileFormulaFile(row.id, auth) }
        val formulas = file?.body()?.data?.formulas.orEmpty().filter { it.isNotBlank() }
        if (formulas.isEmpty()) return null
        return FormulaSheetUnit(
            id = row.unit.orEmpty(),
            title = file?.body()?.data?.title?.ifBlank { row.title } ?: row.title,
            topics = listOf(FormulaSheetTopic(title = row.title, formulas = formulas)),
        )
    }

    private suspend fun <T> tolerateIo(block: suspend () -> T): T? =
        try {
            block()
        } catch (cancelled: CancellationException) {
            throw cancelled
        } catch (_: Exception) {
            null
        }

    private companion object {
        const val PAGE_LIMIT = 50
    }
}
