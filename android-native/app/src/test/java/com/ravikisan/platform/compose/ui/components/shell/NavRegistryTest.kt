package com.ravikisan.platform.compose.ui.components.shell

import com.ravikisan.platform.compose.ui.screens.study.StudyAccessLevel
import com.ravikisan.platform.compose.core.i18n.RnLanguage
import com.ravikisan.platform.compose.core.i18n.RnStrings
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * The owner rail rows follow the website's `sectionsFor` rule: the owner
 * console is HIDDEN entirely below the owner rung (never a dimmed card), while
 * ordinary locked sections stay visible to advertise upgrades.
 */
class NavRegistryTest {

    @Test
    fun `the shell has five stable destinations and localized workspace labels`() {
        assertEquals(listOf("/home", "/subjects", "/ai", "/ai/community", "/profile"), APP_TABS.map { it.webHref })
        val strings = RnStrings(RnLanguage.EN)
        assertEquals(listOf("Home", "Learn", "AI Tools", "Community", "My Space"), APP_TABS.map { it.label })
        APP_TABS.forEach { assertEquals(it.label, strings.tabLabel(it.route, "")) }
        assertEquals(StudyAccessLevel.MEMBER, HOME_SECTIONS.single { it.href == "/profile" }.minTier)
        assertEquals(StudyAccessLevel.MEMBER, APP_TABS.last().minTier)
    }

    @Test
    fun `home offers the chosen class without guessing another grade`() {
        for (grade in 6..12) {
            val shortcuts = homeStudyLinks(StudyAccessLevel.PLUS, "class-$grade-notes")
            assertEquals(listOf("/class-$grade-notes", "/planner", "/practice", "/srs"), shortcuts.map { it.href })
        }
        assertEquals("/subjects", homeStudyLinks(StudyAccessLevel.PRO, null).first().href)
        assertEquals("/subjects", homeStudyLinks(StudyAccessLevel.OWNER, "class-13-notes").first().href)
        assertTrue(homeStudyLinks(StudyAccessLevel.MEMBER, "class-11-notes").isEmpty())
        assertTrue(homeStudyLinks(StudyAccessLevel.GUEST, null).isEmpty())
    }

    @Test
    fun `learn keeps practice modes and reference destinations distinct`() {
        assertEquals(listOf("/practice", "/practice/mistakes", "/srs", "/quiz", "/ai-quiz", "/practice/history"),
            practiceLinks.map { it.href })
        val references = learnResources.associate { it.href to it.label }
        assertEquals("Legends & Key Facts", references["/legend"])
        assertEquals("Formula Sheets", references["/formulas"])
        HOME_SECTIONS.filter { it.href in setOf("/formulas", "/legend") }.forEach {
            assertEquals(references[it.href], it.title)
        }
        StudyAccessLevel.entries.flatMap(::spotlightsFor).filter { it.title == "Formula Sheets" }
            .forEach { assertEquals("/formulas", it.href) }
    }

    @Test
    fun `owner console is hidden below the owner rung`() {
        StudyAccessLevel.entries
            .filter { it != StudyAccessLevel.OWNER }
            .forEach { level ->
                assertFalse(
                    level.name,
                    sectionsFor(level).any { (section, _) -> section.id == "owner-console" },
                )
                assertFalse(
                    level.name,
                    openSectionsFor(level).any { it.id == "owner-console" },
                )
            }
    }

    @Test
    fun `owner sees the owner console rail`() {
        assertTrue(sectionsFor(StudyAccessLevel.OWNER).any { (section, unlocked) -> section.id == "owner-console" && unlocked })
        assertTrue(openSectionsFor(StudyAccessLevel.OWNER).any { it.id == "owner-console" })
    }

    @Test
    fun `ordinary locked sections stay visible below their rung`() {
        // mind-studio / downloads etc. stay as dimmed cards: e.g. the Journal
        // (pro rung) is listed for a Member but locked.
        val journal = sectionsFor(StudyAccessLevel.MEMBER).firstOrNull { (section, _) -> section.id == "journal" }
        assertTrue(journal != null && !journal.second)
    }
}
