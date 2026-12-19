package com.ravikisan.platform.compose.ui.components.chat

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

class ChatStudyWidgetTest {

    @Test
    fun `store tracks selected widget and defaults to UNDERSTANDING`() {
        ChatStudyWidgetStore.select(ChatStudyWidget.UNDERSTANDING)
        assertEquals(ChatStudyWidget.UNDERSTANDING, ChatStudyWidgetStore.current())

        ChatStudyWidgetStore.select(ChatStudyWidget.THEORY)
        assertEquals(ChatStudyWidget.THEORY, ChatStudyWidgetStore.current())

        ChatStudyWidgetStore.select(ChatStudyWidget.OBJECTIVE)
        assertEquals(ChatStudyWidget.OBJECTIVE, ChatStudyWidgetStore.current())

        // Reset to default for subsequent tests.
        ChatStudyWidgetStore.select(ChatStudyWidget.UNDERSTANDING)
    }

    @Test
    fun `all three widgets provide clear mode instructions`() {
        assertTrue(ChatStudyWidget.UNDERSTANDING.instruction.contains("classification tree"))
        assertTrue(ChatStudyWidget.THEORY.instruction.contains("COMPLETE SUBJECT LEARNING"))
        assertTrue(ChatStudyWidget.OBJECTIVE.instruction.contains("Hint:"))
        assertTrue(ChatStudyWidget.OBJECTIVE.instruction.contains("TWO blank lines"))
    }

    @Test
    fun `inferStudyWidgetFromText detects objective MCQs`() {
        val mcq = """
            **Q1.** What is the dimensional formula of force?
            A) [MLT^-2]
            B) [ML^2T^-2]
        """.trimIndent()
        assertEquals(ChatStudyWidget.OBJECTIVE, inferStudyWidgetFromText(mcq))
        assertNull(inferStudyWidgetFromText("## Kinematics\n- Velocity is the rate of change of displacement."))
    }
}
