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
    fun `session triggers each milestone once and resets cleanly`() {
        val session = CeeSetAdGate.CeeSetAdSession()

        for (q in listOf(1, 2, 10, 12, 20, 30, 50, 90, 98, 100)) {
            assertFalse("Expected no ad on Q$q", session.consumeMilestoneForTest(q))
        }

        for (q in listOf(11, 21, 31, 41, 51, 61, 71, 81, 91, 99)) {
            assertTrue("Expected ad on Q$q", session.consumeMilestoneForTest(q))
            assertFalse("Expected Q$q not to repeat", session.consumeMilestoneForTest(q))
        }

        session.reset()
        assertTrue("Expected Q11 to fire again after reset", session.consumeMilestoneForTest(11))
        assertTrue("Expected Q99 to fire again after reset", session.consumeMilestoneForTest(99))
    }
}
