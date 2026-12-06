package com.ravikisan.platform.compose.data.notifications

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotEquals
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * The study-awareness reminder must always CHANGE between sends and cover
 * both grammar learning and NEB concepts (owner direction 2026-12-05).
 */
class StudyAwarenessMessagesTest {

    @Test
    fun `consecutive reminders always differ and wrap around`() {
        val pool = StudyAwarenessMessages.all
        assertTrue(pool.isNotEmpty())
        for (i in 0 until pool.size * 2) {
            assertNotEquals(
                StudyAwarenessMessages.forIndex(i),
                StudyAwarenessMessages.forIndex(i + 1),
            )
        }
        assertEquals(StudyAwarenessMessages.forIndex(0), StudyAwarenessMessages.forIndex(pool.size))
        // Negative indexes still resolve (defensive).
        assertEquals(StudyAwarenessMessages.forIndex(0), StudyAwarenessMessages.forIndex(-pool.size))
    }

    @Test
    fun `pool covers grammar and NEB subjects`() {
        val text = StudyAwarenessMessages.all.joinToString(" ") { it.title + " " + it.body }
        assertTrue("grammar tips", text.contains("Grammar", ignoreCase = true))
        assertTrue("nepali grammar", text.contains("कर्ता", ignoreCase = true) || text.contains("नेपाली", ignoreCase = true))
        for (subject in listOf("Newton", "Le Chatelier", "cell division", "Ohm")) {
            assertTrue("NEB concept $subject", text.contains(subject, ignoreCase = true))
        }
    }

    @Test
    fun `every message has a title body and route`() {
        for (m in StudyAwarenessMessages.all) {
            assertTrue(m.title.isNotBlank())
            assertTrue(m.body.isNotBlank())
            assertTrue(m.navigateTo.startsWith("/"))
        }
    }

    @Test
    fun `veer replies parse from json with or without fences and fall back on junk`() {
        val plain = parseVeerMessage("""{"title":"Grammar tip","body":"First para.\n\nSecond para."}""", 0)
        assertEquals("Grammar tip", plain?.title)
        assertEquals("First para.\n\nSecond para.", plain?.body)
        assertEquals(StudyAwarenessMessages.forIndex(0).navigateTo, plain?.navigateTo)

        val fenced = parseVeerMessage("Here you go:\n```json\n{\"title\":\"T\",\"body\":\"B\"}\n```\n", 0)
        assertEquals("T", fenced?.title)

        assertNull(parseVeerMessage("not json at all", 0))
        assertNull(parseVeerMessage("""{"title":"","body":"x"}""", 0))
        assertNull(parseVeerMessage("""{"title":"x","body":""}""", 0))
    }
}
