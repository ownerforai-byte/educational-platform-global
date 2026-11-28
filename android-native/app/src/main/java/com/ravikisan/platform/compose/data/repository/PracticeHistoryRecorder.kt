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
    override suspend fun record(attempt: PracticeAttempt, questions: List<MobileQuizQuestion>) {
        runCatching {
            store.writeRaw(recordAttemptRaw(store.readRaw(), attempt))
        }
        if (session.getAccessToken().isNullOrBlank()) return
        val label = attempt.subjectLabel.ifBlank { "Practice" }
        runCatching {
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
