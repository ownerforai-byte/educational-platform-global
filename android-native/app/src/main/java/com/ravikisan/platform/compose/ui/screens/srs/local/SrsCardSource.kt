package com.ravikisan.platform.compose.ui.screens.srs.local

import com.ravikisan.platform.compose.core.logic.BankDrill
import com.ravikisan.platform.compose.core.logic.BankPyqQuestion
import com.ravikisan.platform.compose.core.logic.BankPyqYear
import com.ravikisan.platform.compose.core.logic.BankTheoryBlock
import com.ravikisan.platform.compose.core.logic.SubjectPyqBank
import com.ravikisan.platform.compose.data.repository.MobileBankRepository
import dagger.Binds
import dagger.Module
import dagger.hilt.InstallIn
import dagger.hilt.components.SingletonComponent
import javax.inject.Inject
import javax.inject.Qualifier
import javax.inject.Singleton

/**
 * Card-source seam for SRS — the native counterpart of the website's
 * `useSubjectBank()` hook. That data endpoint is public; the website calling
 * page enforces the Plus gate.
 *
 * Production binds [MobilePyqCardSource] through `MobileBankRepository`, which
 * reads `GET /api/mobile/subject-bank`: the same authored theory, marked PYQs,
 * drills and practicals as the website, behind the Plus tier gate.
 *
 * [PendingBindingCardSource] remains bound UNQUALIFIED in the parent-owned
 * `di/AppModule.kt`; the qualified [provideMobileSrsCardSource] binding is
 * the one the screen consumes, so no shared-file edit was needed.
 * [FakeCardSource] feeds ViewModel tests with a small fixture bank.
 */
interface SrsCardSource {
    /** Full pyq-bank for `classSlug/subjectSlug`, or null when none. */
    suspend fun bank(subjectKey: String): SubjectPyqBank?
}

/** Real card source over the full subject-bank endpoint (Plus-tier gated). */
class MobilePyqCardSource @Inject constructor(
    private val repository: MobileBankRepository,
) : SrsCardSource {
    override suspend fun bank(subjectKey: String): SubjectPyqBank? =
        repository.subjectPyqBank(subjectKey)
}

/** Qualifier separating the real Wave 1 binding from the parent's stub. */
@Qualifier
@Retention(AnnotationRetention.BINARY)
annotation class MobileSrsBank

@Module
@InstallIn(SingletonComponent::class)
abstract class MobileSrsCardSourceModule {

    @Binds
    @Singleton
    @MobileSrsBank
    abstract fun bindMobileSrsCardSource(impl: MobilePyqCardSource): SrsCardSource
}

/** Legacy parent-bound stand-in (kept compiling; no longer consumed). */
class PendingBindingCardSource : SrsCardSource {
    override suspend fun bank(subjectKey: String): SubjectPyqBank? = null
}

/** Test fixture bank (shapes mirror `core/logic/Bank.kt` / the TS pyq-bank). */
class FakeCardSource(
    extraBanks: Map<String, SubjectPyqBank> = emptyMap(),
) : SrsCardSource {

    val banks = mapOf(
        "class-11-notes/physics" to SubjectPyqBank(
            theory = listOf(
                BankTheoryBlock(
                    title = "Kinematics essentials",
                    notes = listOf("Displacement is a vector; distance is a scalar."),
                    detail = "Revise the three standard graphs before numericals.",
                ),
            ),
            pyqs = listOf(
                BankPyqYear(
                    year = 2079,
                    title = "NEB Grade 11 — 2079",
                    units = listOf("kinematics"),
                    questions = listOf(
                        BankPyqQuestion(
                            question = "A body starts from rest with acceleration 2 m/s². Distance in the 3rd second?",
                            marks = "2",
                            solution = "s = 5 m.",
                        ),
                    ),
                ),
            ),
            drills = listOf(
                BankDrill(
                    id = "phy-drill-1",
                    question = "Ball thrown up returns to the thrower. Displacement zero?",
                    solution = "Yes.",
                    unit = "kinematics",
                ),
            ),
        ),
    ) + extraBanks

    override suspend fun bank(subjectKey: String): SubjectPyqBank? = banks[subjectKey]
}

/** Test fixture: the gated endpoint throws (offline / 403) — the screen must
 * fall back to the website's honest ComingSoon empty state, never a crash. */
class FailingCardSource : SrsCardSource {
    override suspend fun bank(subjectKey: String): SubjectPyqBank? =
        throw java.io.IOException("subject-bank unavailable")
}
