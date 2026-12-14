package com.ravikisan.platform.compose.ui.screens.auth

import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * Content contract for the native welcome intro shown before sign-in:
 * exactly three numbered steps (study library, Veer AI help, studying
 * together), each fully written with highlights. Guards against a page
 * being dropped or left blank during edits. Pure JVM — no Android needed
 * beyond the icon vectors already on the test classpath.
 */
class WelcomeIntroTest {

    @Test
    fun `intro has three numbered pages in order`() {
        assertEquals(3, WELCOME_INTRO_PAGES.size)
        assertEquals(
            listOf("01", "02", "03"),
            WELCOME_INTRO_PAGES.map { it.step },
        )
        assertEquals(
            listOf("Every NEB Chapter", "Ask Veer AI", "Built for Nepali Students"),
            WELCOME_INTRO_PAGES.map { it.badge },
        )
    }

    @Test
    fun `every page has title body and three highlights`() {
        WELCOME_INTRO_PAGES.forEach { page ->
            assertTrue("${page.step} title blank", page.title.isNotBlank())
            assertTrue("${page.step} body blank", page.body.isNotBlank())
            assertEquals("${page.step} highlights", 3, page.highlights.size)
            assertTrue(
                "${page.step} has a blank highlight",
                page.highlights.all { it.text.isNotBlank() },
            )
        }
    }
}
