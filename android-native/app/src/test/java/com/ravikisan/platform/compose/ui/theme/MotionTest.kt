package com.ravikisan.platform.compose.ui.theme

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class MotionTest {

    private val topLevel = setOf("home", "learn", "ai-tools", "community", "info")
    private val modals = setOf("auth", "auth/login", "search", "settings")

    @Test
    fun `top-level tab switches classify as TAB_SOFT`() {
        val kind = classifyNavigationTransition(
            fromRoute = "home",
            toRoute = "learn",
            topLevelRoutes = topLevel,
            modalRoutes = modals,
        )
        assertEquals(RnTransitionKind.TAB_SOFT, kind)
    }

    @Test
    fun `navigating to or from modal route classifies as MODAL`() {
        assertEquals(
            RnTransitionKind.MODAL,
            classifyNavigationTransition("home", "search", topLevel, modals),
        )
        assertEquals(
            RnTransitionKind.MODAL,
            classifyNavigationTransition("search", "study/{id}", topLevel, modals),
        )
    }

    @Test
    fun `standard detail navigation classifies as FORWARD`() {
        assertEquals(
            RnTransitionKind.FORWARD,
            classifyNavigationTransition("learn", "study/{id}", topLevel, modals),
        )
        assertEquals(
            RnTransitionKind.FORWARD,
            classifyNavigationTransition(null, "home", topLevel, modals),
        )
    }

    @Test
    fun `3D flip midpoint switches face cleanly at 90 degrees`() {
        assertFalse(isBackFaceVisible(0f))
        assertFalse(isBackFaceVisible(89.9f))
        assertFalse(isBackFaceVisible(90f))
        assertTrue(isBackFaceVisible(90.1f))
        assertTrue(isBackFaceVisible(180f))
    }

    @Test
    fun `motion timing constants match website globals_css`() {
        assertEquals(160, RnMotion.FAST_MS)
        assertEquals(240, RnMotion.BASE_MS)
        assertEquals(420, RnMotion.SLOW_MS)
    }
}
