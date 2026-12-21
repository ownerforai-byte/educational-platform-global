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

    @Test fun blankAndUnmatchedQueriesAreDistinct() {
        assertEquals(9, settingsSections(" ").size)
        assertTrue(settingsSections("does-not-exist").isEmpty())
        assertTrue(matchesSettings("notes personal", "My notes Read or edit personal notes"))
    }
}
