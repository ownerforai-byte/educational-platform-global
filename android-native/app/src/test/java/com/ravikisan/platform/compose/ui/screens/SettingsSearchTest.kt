package com.ravikisan.platform.compose.ui.screens

import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class SettingsSearchTest {
    @Test fun searchesWholeGroupsAndIgnoresCaseAndSpacing() {
        assertEquals(setOf("Account"), settingsSections("  SUPPORT  tickets "))
        assertEquals(setOf("Notifications"), settingsSections("motion reduce"))
        assertEquals(setOf("Appearance"), settingsSections("text size"))
        assertEquals(setOf("Follow Us"), settingsSections("follow facebook"))
        assertEquals(setOf("Follow Us"), settingsSections("tiktok"))
        assertEquals(setOf("App"), settingsSections("rate this app"))
    }

    @Test fun firstPassRequiresSeeingThenScrollingPastTheSection() {
        assertEquals(setOf("Tools"), settingsSections("tools"))
        assertEquals(SectionVisit.NEW, SectionVisit.NEW.afterLayout(0f, 120, true))
        val seen = SectionVisit.NEW.afterLayout(100f, 120, false)
        assertEquals(SectionVisit.VISIBLE, seen.afterLayout(1f, 120, true))
        assertEquals(SectionVisit.VISIBLE, seen.afterLayout(0f, 120, false))
        val hidden = seen.afterLayout(0f, 120, true)
        assertEquals(SectionVisit.PASSED, hidden.afterLayout(120f, 120, true))
    }

    @Test fun blankAndUnmatchedQueriesAreDistinct() {
        assertEquals(10, settingsSections(" ").size)
        assertTrue(settingsSections("does-not-exist").isEmpty())
        assertTrue(matchesSettings("notes personal", "My notes Read or edit personal notes"))
    }
}
