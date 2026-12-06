package com.ravikisan.platform.compose.ui.components.shell

import com.ravikisan.platform.compose.ui.screens.study.StudyAccessLevel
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
