package com.ravikisan.platform.compose.ui.screens.study

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * Topic tab registry locks — the native port of `ALL_COMPANION_TABS` +
 * `buildCompanionTabs` + `LANGUAGE_SYLLABUS_PRO_TAB_IDS`
 * (`frontend/components/content/content-tabs.tsx`,
 * `frontend/features/syllabus/language-pro.ts`). Same ids, order and rungs
 * as the web, so the app's note tabs can never drift from the website's.
 */
class TopicTabsTest {

    @Test
    fun `default profile is the full twelve website tabs in order`() {
        val tabs = topicTabsFor("physics")
        assertEquals(
            listOf(
                "notes", "mcq", "numericals", "entrance", "self-check",
                "curated-notes", "related", "bounds", "exam-tips", "journal",
                "resources", "post",
            ),
            tabs.map { it.id },
        )
        assertEquals("Details", tabs.first().label)
        assertEquals("Post", tabs.last().label)
    }

    @Test
    fun `every default tab carries its website rung`() {
        val byId = ALL_TOPIC_TABS.associateBy { it.id }
        // Learning + companion tabs open at member.
        for (id in listOf("notes", "mcq", "numericals", "entrance", "self-check", "curated-notes", "related", "bounds", "resources")) {
            assertEquals(id, StudyAccessLevel.MEMBER, byId.getValue(id).minTier)
        }
        // Exam Tips + Journal are plus, Post is owner — the tier-gated tabs.
        assertEquals(StudyAccessLevel.PLUS, byId.getValue("exam-tips").minTier)
        assertEquals(StudyAccessLevel.PLUS, byId.getValue("journal").minTier)
        assertEquals(StudyAccessLevel.OWNER, byId.getValue("post").minTier)
    }

    @Test
    fun `language subjects get the nine companion tabs including post`() {
        for (subject in listOf("nepali", "english")) {
            assertTrue(subject, hasLanguageProTrack(subject))
            assertEquals(
                subject,
                listOf("notes", "self-check", "curated-notes", "related", "bounds", "exam-tips", "journal", "resources", "post"),
                topicTabsFor(subject).map { it.id },
            )
        }
        assertFalse(hasLanguageProTrack("physics"))
        assertFalse(hasLanguageProTrack("mathematics"))
        // The language set never carries the STEM rails, and now includes Post.
        val languageIds = topicTabsFor("english").map { it.id }
        assertFalse("mcq" in languageIds)
        assertFalse("numericals" in languageIds)
        assertFalse("entrance" in languageIds)
        assertTrue("post" in languageIds)
    }

    @Test
    fun `tab ids are unique and descriptions are authored`() {
        assertEquals(ALL_TOPIC_TABS.size, ALL_TOPIC_TABS.map { it.id }.toSet().size)
        assertTrue(ALL_TOPIC_TABS.all { it.description.isNotBlank() })
        assertTrue(ALL_TOPIC_TABS.all { it.label.isNotBlank() })
    }
}
