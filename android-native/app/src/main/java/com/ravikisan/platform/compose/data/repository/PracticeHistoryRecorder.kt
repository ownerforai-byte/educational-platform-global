package com.ravikisan.platform.compose.data.repository

import com.ravikisan.platform.compose.core.contract.MobileQuizQuestion
import com.ravikisan.platform.compose.core.contract.MobileQuizSaveRequest
import com.ravikisan.platform.compose.data.session.SessionStore
import com.ravikisan.platform.compose.ui.screens.practicehistory.local.PracticeAttempt
import com.ravikisan.platform.compose.ui.screens.practicehistory.local.PracticeLogStore
import com.ravikisan.platform.compose.ui.screens.practicehistory.local.recordAttemptRaw
import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.components.SingletonComponent
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import javax.inject.Inject
import javax.inject.Singleton

interface PracticeHistoryRecorder {
    suspend fun record(attempt: PracticeAttempt, questions: List<MobileQuizQuestion>)
}

class DefaultPracticeHistoryRecorder @Inject constructor(
    private val store: PracticeLogStore,
    private val progress: ProgressRepository,
    private val session: SessionStore,
) : PracticeHistoryRecorder {
    private val localWriteMutex = Mutex()

    override suspend fun record(attempt: PracticeAttempt, questions: List<MobileQuizQuestion>) {
        try {
            localWriteMutex.withLock {
                store.writeRaw(recordAttemptRaw(store.readRaw(), attempt))
            }
        } catch (cancelled: CancellationException) {
            throw cancelled
        } catch (_: Exception) {
            // Local persistence is best-effort; account mirroring may still succeed.
        }
        if (session.getAccessToken().isNullOrBlank()) return
        val label = attempt.subjectLabel.ifBlank { "Practice" }
        try {
            progress.saveQuiz(
                MobileQuizSaveRequest(
                    title = "$label practice",
                    classSlug = attempt.classSlug,
                    subjectSlug = attempt.subjectSlug.takeIf { it.isNotBlank() },
                    topic = attempt.topic,
                    difficulty = attempt.difficulty,
                    format = attempt.mode,
                    questions = questions,
                    answered = attempt.answered,
                    correct = attempt.correct,
                    scorePct = attempt.scorePct,
                ),
            )
        } catch (cancelled: CancellationException) {
            throw cancelled
        } catch (_: Exception) {
            // A successful local completion remains visible when the mirror is offline.
        }
    }
}

@Module
@InstallIn(SingletonComponent::class)
object PracticeHistoryRecorderModule {
    @Provides
    @Singleton
    fun providePracticeHistoryRecorder(recorder: DefaultPracticeHistoryRecorder): PracticeHistoryRecorder = recorder
}
