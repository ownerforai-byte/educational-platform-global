package com.ravikisan.platform.compose.ui.screens.srs

import com.ravikisan.platform.compose.MainDispatcherRule
import com.ravikisan.platform.compose.core.contract.AiQuizQuestionDto
import com.ravikisan.platform.compose.core.contract.GenerateQuestionsResponseDto
import com.ravikisan.platform.compose.core.contract.MobileClassDto
import com.ravikisan.platform.compose.core.contract.MobileSubjectDto
import com.ravikisan.platform.compose.core.contract.MobileSyllabusData
import com.ravikisan.platform.compose.core.contract.MobileSyllabusResponse
import com.ravikisan.platform.compose.data.FakeRnApi
import com.ravikisan.platform.compose.data.FakeStudyCache
import com.ravikisan.platform.compose.data.repository.SyllabusRepository
import com.ravikisan.platform.compose.ui.screens.ai.local.FakeAiChatRepository
import com.ravikisan.platform.compose.ui.screens.srs.local.FakeCardSource
import com.ravikisan.platform.compose.ui.screens.srs.local.FakeFlashcardDeckStore
import com.ravikisan.platform.compose.ui.screens.srs.local.FakeSrsReviewStore
import com.ravikisan.platform.compose.ui.screens.studyplan.local.FakeGoalsStore
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import java.time.LocalDate

class FlashcardDeckViewModelTest {

    @get:Rule val mainDispatcherRule = MainDispatcherRule()

    private val today = LocalDate.of(2026, 3, 10)

    private fun syllabusApi() = FakeRnApi().apply {
        mobileSyllabusResponse = retrofit2.Response.success(
            MobileSyllabusResponse(
                ok = true,
                data = MobileSyllabusData(
                    listOf(
                        MobileClassDto(
                            id = "c1",
                            slug = "class-11-notes",
                            name = "Class 11 Notes",
                            subjects = listOf(MobileSubjectDto("s1", "physics", "Physics")),
                        ),
                    ),
                ),
            ),
        )
    }

    private fun vm(
        srsStore: FakeSrsReviewStore = FakeSrsReviewStore(),
        deckStore: FakeFlashcardDeckStore = FakeFlashcardDeckStore(),
        aiRepo: FakeAiChatRepository = FakeAiChatRepository(),
    ) = SrsViewModel(
        store = srsStore,
        goalsStore = FakeGoalsStore(),
        syllabus = SyllabusRepository(syllabusApi(), FakeStudyCache()),
        cardSource = FakeCardSource(),
        deckStore = deckStore,
        aiRepo = aiRepo,
        scope = CoroutineScope(Dispatchers.Unconfined),
    )

    @Test
    fun `encode and decode flashcard decks round trips cleanly`() {
        val sample = listOf(
            FlashcardDeck(
                id = "d1",
                title = "Kinematics Core",
                subject = "Physics",
                cards = listOf(
                    FlashcardCard(id = "c1", front = "Define acceleration", back = "Rate of change of velocity"),
                ),
                createdAt = "2026-03-10T00:00:00Z",
                updatedAt = "2026-03-10T00:00:00Z",
                source = "manual",
            ),
        )
        val decoded = decodeFlashcardDecks(encodeFlashcardDecks(sample))
        assertEquals(1, decoded.size)
        assertEquals("Kinematics Core", decoded[0].title)
        assertEquals("Physics", decoded[0].subject)
        assertEquals(1, decoded[0].cards.size)
        assertEquals("Define acceleration", decoded[0].cards[0].front)
    }

    @Test
    fun `createDeck persists and opens add-card flow then SM-2 grading advances`() {
        val srsStore = FakeSrsReviewStore()
        val deckStore = FakeFlashcardDeckStore()
        val viewModel = vm(srsStore = srsStore, deckStore = deckStore)

        viewModel.createDeck("Vectors", "Physics", openAddCard = true, today = today)
        assertEquals("deck_study", viewModel.state.value.screenMode)
        assertTrue(viewModel.state.value.showAddCardSheet)
        assertEquals(1, viewModel.state.value.decks.size)
        assertEquals(1, decodeFlashcardDecks(deckStore.raw).size)

        viewModel.addCardToActiveDeck("What is a dot product?", "A · B = AB cos θ", today = today)
        viewModel.addCardToActiveDeck("What is a cross product?", "A × B = AB sin θ n̂", today = today)
        assertEquals(2, viewModel.state.value.activeDeck?.cards?.size)
        assertEquals(2, viewModel.state.value.activeDeckFreshCount)
        assertNotNull(viewModel.state.value.activeDeckCard)

        val firstId = viewModel.state.value.activeDeckCard!!.id
        viewModel.revealActiveDeckCard()
        assertTrue(viewModel.state.value.activeDeckRevealed)
        viewModel.gradeActiveDeckCard(4, today = today)
        assertFalse(viewModel.state.value.activeDeckRevealed)
        assertTrue(decodeSrsStore(srsStore.raw).containsKey(firstId))
        assertEquals(1, viewModel.state.value.activeDeckFreshCount)

        val createdId = viewModel.state.value.activeDeckId!!
        viewModel.deleteDeck(createdId)
        assertTrue(viewModel.state.value.decks.isEmpty())
        assertEquals("decks", viewModel.state.value.screenMode)
    }

    @Test
    fun `generateFlashcardsWithAi calls short-answer generator and opens deck study`() {
        val deckStore = FakeFlashcardDeckStore()
        val aiRepo = FakeAiChatRepository().apply {
            generateResult = Result.success(
                GenerateQuestionsResponseDto(
                    questions = listOf(
                        AiQuizQuestionDto(
                            prompt = "State Newton's second law.",
                            modelAnswer = "F = ma",
                            explanation = "Force equals mass times acceleration.",
                            format = "short-answer",
                        ),
                        AiQuizQuestionDto(
                            prompt = "Define impulse.",
                            explanation = "Change in linear momentum.",
                            format = "short-answer",
                        ),
                    ),
                ),
            )
        }
        val viewModel = vm(deckStore = deckStore, aiRepo = aiRepo)
        viewModel.openGenerator()
        viewModel.selectGeneratorSubject("Physics")
        viewModel.selectGeneratorCount(5)
        viewModel.updateGeneratorNotes("Newton laws of motion and impulse")
        viewModel.generateFlashcardsWithAi(today = today)

        val call = aiRepo.generateCalls.single()
        assertEquals("physics", call.subjectSlug)
        assertEquals("short-answer", call.format)
        assertEquals(5, call.count)

        assertEquals("deck_study", viewModel.state.value.screenMode)
        assertNull(viewModel.state.value.generatorError)
        assertEquals(2, viewModel.state.value.activeDeck?.cards?.size)
        assertEquals("ai", viewModel.state.value.activeDeck?.source)
        assertEquals("F = ma", viewModel.state.value.activeDeck?.cards?.first()?.back)
        assertEquals("Change in linear momentum.", viewModel.state.value.activeDeck?.cards?.last()?.back)
        assertEquals(1, decodeFlashcardDecks(deckStore.raw).size)
    }

    @Test
    fun `extractLocalFallbackCards handles term-definition pairs offline`() {
        val notes = """
            - Momentum: Product of mass and velocity of a moving body.
            - Impulse: Product of average force and time interval for which it acts.
            - Inertia: Tendency of a body to resist any change in its state of motion.
        """.trimIndent()
        val cards = extractLocalFallbackCards(notes, "Physics", 5)
        assertEquals(3, cards.size)
        assertTrue(cards.first().front.contains("Momentum"))
        assertTrue(cards.first().back.contains("mass and velocity"))
    }

    @Test
    fun freePracticeRequeuesWithoutChangingSchedule() {
        val storage = FakeSrsReviewStore()
        val model = vm(srsStore = storage)
        model.createDeck("Cells", "Biology", today = today)
        model.addCardToActiveDeck("A", "1", today)
        model.addCardToActiveDeck("B", "2", today)
        model.startSession(ReviewMode.FREE, today = today)
        val before = storage.raw
        model.gradeActiveDeckCard(4, today)
        assertEquals(2, model.state.value.session?.remaining)
        for (quality in listOf(1, 4)) {
            model.flipActiveDeckCard()
            model.gradeActiveDeckCard(quality, today)
        }
        assertTrue(model.state.value.session!!.retry)
        assertEquals("A", model.state.value.activeDeckCard?.front)
        model.flipActiveDeckCard()
        model.gradeActiveDeckCard(5, today)
        assertTrue(model.state.value.session!!.complete)
        assertEquals(3, model.state.value.session?.total)
        assertEquals(before, storage.raw)
        model.practiceAgain()
        assertEquals(2, model.state.value.session?.remaining)
    }

    @Test
    fun scheduledRetryDoesNotUndoLapseAndCramIsPractice() {
        val storage = FakeSrsReviewStore()
        val model = vm(srsStore = storage)
        model.createDeck("Cells", "Biology", today = today)
        model.addCardToActiveDeck("A", "1", today)
        model.startSession(ReviewMode.DUE, today = today)
        model.flipActiveDeckCard()
        model.gradeActiveDeckCard(1, today)
        val afterMiss = storage.raw
        assertEquals(1, decodeSrsStore(afterMiss).values.single().lastQuality)
        model.flipActiveDeckCard()
        model.gradeActiveDeckCard(5, today)
        assertEquals(afterMiss, storage.raw)
        model.openDecksHub()
        model.startSession(ReviewMode.DUE, today = today)
        assertNull(model.state.value.session)
        model.startSession(ReviewMode.CRAM, today = today)
        model.flipActiveDeckCard()
        model.gradeActiveDeckCard(4, today)
        assertEquals(afterMiss, storage.raw)
    }

    @Test
    fun chapterLevelUsesOnlyMatchingClassAndChapter() {
        val chapter = ChapterSelection(11, "Cells", "Biology", "biology")
        val cards = (1..4).map { FlashcardCard(it.toString(), "Q$it", "Answer", "") }
        val deck = FlashcardDeck("deck", "Cells", cards = cards, chapterKey = chapter.key)
        val reviews = flashcardDeckCardsAsSrs(deck).associate {
            it.id to com.ravikisan.platform.compose.core.logic.SrsState(2.5, 6, 2, 0, today.toString(), 4)
        }
        assertEquals("hard", chapterPlan(chapter, listOf(deck), reviews).difficulty)
        assertEquals("easy", chapterPlan(chapter.copy(grade = 12), listOf(deck), reviews).difficulty)
        val missed = reviews.mapValues { it.value.copy(lastQuality = 1) }
        assertTrue(chapterPlan(chapter, listOf(deck), missed).instructions.contains("Q1"))
    }

    @Test
    fun userRoleIsAlwaysPresentInHistoryPayload() {
        val dto = com.ravikisan.platform.compose.core.contract.AiChatHistoryMessageDto(content = "Hello")
        val raw = kotlinx.serialization.json.Json.encodeToString(
            com.ravikisan.platform.compose.core.contract.AiChatHistoryMessageDto.serializer(), dto)
        assertTrue(raw.contains("\"role\":\"user\""))
    }
}
