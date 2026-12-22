package com.ravikisan.platform.compose.ui.screens

import com.ravikisan.platform.compose.data.fcm.alertGroup
import com.ravikisan.platform.compose.ui.components.shell.spotlightsFor
import com.ravikisan.platform.compose.ui.components.web.normalizeDirectStreamUrl
import com.ravikisan.platform.compose.ui.screens.social.normalizeStudyCode
import com.ravikisan.platform.compose.ui.screens.study.StudyAccessLevel
import org.junit.Assert.*
import org.junit.Test

class InboxAndBooksTest {
    @Test fun linksUsePreviewAndKeepDriveResourceKey() {
        assertEquals("https://drive.google.com/file/d/abc-1/preview?resourcekey=key",
            normalizeDirectStreamUrl("https://drive.google.com/file/d/abc-1/view?usp=sharing&resourcekey=key"))
        assertEquals("https://drive.google.com/file/d/abc/preview",
            normalizeDirectStreamUrl("https://drive.google.com/open?id=abc"))
        val link = "https://example.org/file/d/abc/view"
        assertEquals(link, normalizeDirectStreamUrl(link))
        assertEquals("/materials/notes.pdf", normalizeDirectStreamUrl("/materials/notes.pdf"))
    }

    @Test fun acceptsSharedTextAndGroupedCodesWithoutTruncatingInvalidCodes() {
        assertEquals("ABCDEF123456", normalizeStudyCode("Study with me in Verner! Enter abcdef123456"))
        assertEquals("ABCDEF123456", normalizeStudyCode("abcd ef12-3456"))
        assertNotEquals("ABCDEF123456", normalizeStudyCode("abcdef1234560"))
    }

    @Test fun inboxGroups() {
        assertEquals("Social", alertGroup("chat_message"))
        assertEquals("Reminders", alertGroup("streak_reminder"))
        assertEquals("Awards", alertGroup("quiz_result"))
        assertEquals("Updates", alertGroup("login_success"))
    }

    @Test fun noOwnerSpotlights() {
        assertTrue(spotlightsFor(StudyAccessLevel.OWNER).isEmpty())
        assertTrue(spotlightsFor(StudyAccessLevel.PLUS).isNotEmpty())
    }
}
