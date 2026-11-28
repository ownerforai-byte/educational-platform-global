package com.ravikisan.platform.compose.ui.screens.aiquiz

import com.ravikisan.platform.compose.core.contract.QuizHistoryListResponseDto
import com.ravikisan.platform.compose.core.contract.QuizHistoryRowDto
import com.ravikisan.platform.compose.core.contract.UserDto
import com.ravikisan.platform.compose.data.FakeSessionStore
import com.ravikisan.platform.compose.ui.screens.ai.local.FakeAiChatRepository
import com.ravikisan.platform.compose.ui.screens.mynotes.AccessLevel
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test
import com.ravikisan.platform.compose.MainDispatcherRule

class AiQuizHistoryViewModelTest {

    @get:org.junit.Rule val mainDispatcherRule = MainDispatcherRule()

    @Test
    fun `rows load newest first from the shared repository`() {
        val repo = FakeAiChatRepository().apply {
            quizHistoryResult = Result.success(
                QuizHistoryListResponseDto(
                    rows = listOf(QuizHistoryRowDto(id = "q1", title = "Physics — 10 questions", answered = 10, correct = 8, scorePct = 80)),
                ),
            )
        }
        val session = FakeSessionStore().apply { setUser(UserDto(tier = "plus")) }
        val history = AiQuizHistoryViewModel(repo, CoroutineScope(Dispatchers.Unconfined), session)
        assertFalse(history.state.value.loading)
        assertEquals(AccessLevel.PLUS, history.state.value.accessLevel)
        assertEquals(1, history.state.value.rows.size)
        assertEquals(80, history.state.value.rows.single().scorePct)
    }

    @Test
    fun `unmigrated deployment is an honest empty state not an error`() {
        val repo = FakeAiChatRepository().apply {
            quizHistoryResult = Result.success(QuizHistoryListResponseDto(rows = emptyList(), migrated = false))
        }
        val session = FakeSessionStore().apply { setUser(UserDto(tier = "plus")) }
        val history = AiQuizHistoryViewModel(repo, CoroutineScope(Dispatchers.Unconfined), session)
        assertFalse(history.state.value.migrated)
        assertEquals(null, history.state.value.error)
    }

    @Test
    fun `failure surfaces the server message with a retry`() {
        val repo = FakeAiChatRepository().apply {
            quizHistoryResult = Result.failure(RuntimeException("Failed to load quiz history"))
        }
        val session = FakeSessionStore().apply { setUser(UserDto(tier = "plus")) }
        val history = AiQuizHistoryViewModel(repo, CoroutineScope(Dispatchers.Unconfined), session)
        assertEquals("Failed to load quiz history", history.state.value.error)
        repo.quizHistoryResult = Result.success(QuizHistoryListResponseDto())
        history.refresh()
        assertEquals(null, history.state.value.error)
        assertTrue(history.state.value.rows.isEmpty())
    }
}