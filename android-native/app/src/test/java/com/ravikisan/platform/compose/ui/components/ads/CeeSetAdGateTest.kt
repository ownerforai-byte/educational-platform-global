package com.ravikisan.platform.compose.ui.components.ads

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class CeeSetAdGateTest {

    @Test
    fun `milestone questions match exact 11 to 91 plus 99 schedule`() {
        assertEquals(
            setOf(11, 21, 31, 41, 51, 61, 71, 81, 91, 99),
            CeeSetAdGate.MILESTONE_QUESTIONS,
        )
    }

    @Test
    fun `explanation questions match exact mid-explanation schedule`() {
        assertEquals(
            setOf(16, 25, 33, 44, 57, 62, 75, 82, 87, 95),
            CeeSetAdGate.EXPLANATION_AD_QUESTIONS,
        )
        assertEquals(10, CeeSetAdGate.MILESTONE_QUESTIONS.size)
        assertEquals(10, CeeSetAdGate.EXPLANATION_AD_QUESTIONS.size)
        assertEquals(20, (CeeSetAdGate.MILESTONE_QUESTIONS + CeeSetAdGate.EXPLANATION_AD_QUESTIONS).size)
    }

    @Test
    fun `session triggers each milestone once and resets cleanly`() {
        val session = CeeSetAdGate.CeeSetAdSession()

        for (q in listOf(1, 2, 10, 12, 20, 30, 50, 90, 98, 100)) {
            assertFalse("Expected no milestone ad on Q$q", session.consumeMilestoneForTest(q))
        }

        for (q in listOf(11, 21, 31, 41, 51, 61, 71, 81, 91, 99)) {
            assertTrue("Expected milestone ad on Q$q", session.consumeMilestoneForTest(q))
            assertFalse("Expected milestone Q$q not to repeat", session.consumeMilestoneForTest(q))
        }

        session.reset()
        assertTrue("Expected Q11 to fire again after reset", session.consumeMilestoneForTest(11))
        assertTrue("Expected Q99 to fire again after reset", session.consumeMilestoneForTest(99))
    }

    @Test
    fun `session triggers each explanation ad once and resets cleanly`() {
        val session = CeeSetAdGate.CeeSetAdSession()

        for (q in listOf(1, 11, 15, 17, 21, 24, 34, 45, 56, 63, 74, 83, 86, 96, 99, 100)) {
            assertFalse("Expected no explanation ad on Q$q", session.consumeExplanationForTest(q))
        }

        for (q in listOf(16, 25, 33, 44, 57, 62, 75, 82, 87, 95)) {
            assertTrue("Expected explanation ad on Q$q", session.consumeExplanationForTest(q))
            assertFalse("Expected explanation Q$q not to repeat", session.consumeExplanationForTest(q))
        }

        session.reset()
        assertTrue("Expected Q16 explanation ad after reset", session.consumeExplanationForTest(16))
        assertTrue("Expected Q95 explanation ad after reset", session.consumeExplanationForTest(95))
    }
}
