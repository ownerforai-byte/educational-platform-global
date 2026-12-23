package com.ravikisan.platform.compose.ui.screens.study

import com.ravikisan.platform.compose.core.contract.UserDto
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * Access-gate locks for the curriculum family — the native port of
 * `aiSparkTierFor` (`frontend/features/ai/ai-spark-tiers.ts`) + the section
 * registry (`frontend/lib/core/sections.ts`). The class-hub family is plus-gated;
 * /syllabus and /subjects have no owning section (sign-in wall only).
 */
class CurriculumAccessTest {

    @Test
    fun `resolver mirrors the access ladder`() {
        assertEquals(StudyAccessLevel.GUEST, studyAccessLevelFor(null))
        assertEquals(StudyAccessLevel.MEMBER, studyAccessLevelFor(UserDto(email = "a@b.com")))
        assertEquals(StudyAccessLevel.PLUS, studyAccessLevelFor(UserDto(tier = "plus")))
        assertEquals(StudyAccessLevel.PLUS, studyAccessLevelFor(UserDto(tier = "plus_20")))
        assertEquals(StudyAccessLevel.PLUS, studyAccessLevelFor(UserDto(role = "plus")))
        assertEquals(StudyAccessLevel.PRO, studyAccessLevelFor(UserDto(tier = "pro")))
        assertEquals(StudyAccessLevel.PRO, studyAccessLevelFor(UserDto(role = "pro")))
        assertEquals(StudyAccessLevel.OWNER, studyAccessLevelFor(UserDto(role = "owner")))
        assertEquals(StudyAccessLevel.OWNER, studyAccessLevelFor(UserDto(email = "ravikisan1814@gmail.com")))
        // Owner allowlist is case/whitespace insensitive.
        assertEquals(StudyAccessLevel.OWNER, studyAccessLevelFor(UserDto(email = "  Ravikisan1814@gmail.com ")))
    }

    @Test
    fun `hasStudyLevel compares rungs`() {
        assertTrue(hasStudyLevel(StudyAccessLevel.PLUS, StudyAccessLevel.PLUS))
        assertTrue(hasStudyLevel(StudyAccessLevel.OWNER, StudyAccessLevel.PLUS))
        assertFalse(hasStudyLevel(StudyAccessLevel.MEMBER, StudyAccessLevel.PLUS))
        assertFalse(hasStudyLevel(StudyAccessLevel.GUEST, StudyAccessLevel.MEMBER))
    }

    @Test
    fun `class tracks own a plus section and syllabus subjects own none`() {
        assertEquals(CurriculumSections.CLASS_11, CurriculumSections.forPath("/class-11-notes"))
        assertEquals(CurriculumSections.CLASS_11, CurriculumSections.forPath("/class-11-notes/physics/theory"))
        assertEquals(CurriculumSections.CLASS_12, CurriculumSections.forPath("/class-12-notes/mathematics"))
        assertNull(CurriculumSections.forPath("/syllabus"))
        assertNull(CurriculumSections.forPath("/subjects"))
        assertEquals(StudyAccessLevel.PLUS, CurriculumSections.CLASS_11.minTier)
        assertEquals(StudyAccessLevel.PLUS, CurriculumSections.CLASS_12.minTier)
        assertEquals(CurriculumSections.CLASS_11, CurriculumSections.forTrack("class-11-notes"))
        assertEquals(CurriculumSections.CLASS_12, CurriculumSections.forTrack("class-12-notes"))
        assertNull(CurriculumSections.forTrack(null))
    }

    @Test
    fun `locked card copy matches the website section registry`() {
        assertEquals("Class 11 Notes", CurriculumSections.CLASS_11.title)
        assertEquals("Theory notes for all six CDC subjects.", CurriculumSections.CLASS_11.description)
        assertEquals("Class 12 Notes", CurriculumSections.CLASS_12.title)
        assertEquals("Advanced theory notes and board-exam depth.", CurriculumSections.CLASS_12.description)
    }

    @Test
    fun `subject hub tabs follow tier availability matrix`() {
        assertEquals(emptyList<SubjectHubTab>(), availableSubjectHubTabs(StudyAccessLevel.GUEST))
        assertEquals(listOf(SubjectHubTab.CHAPTERS, SubjectHubTab.POSTS), availableSubjectHubTabs(StudyAccessLevel.MEMBER))
        assertEquals(
            listOf(SubjectHubTab.CHAPTERS, SubjectHubTab.SYLLABUS, SubjectHubTab.MATERIALS, SubjectHubTab.POSTS),
            availableSubjectHubTabs(StudyAccessLevel.PLUS),
        )
        assertEquals(
            listOf(
                SubjectHubTab.CHAPTERS,
                SubjectHubTab.SYLLABUS,
                SubjectHubTab.MATERIALS,
                SubjectHubTab.MIND_MAP,
                SubjectHubTab.PRACTICALS,
                SubjectHubTab.POSTS,
            ),
            availableSubjectHubTabs(StudyAccessLevel.PRO),
        )
        assertEquals(
            listOf(
                SubjectHubTab.CHAPTERS,
                SubjectHubTab.SYLLABUS,
                SubjectHubTab.BOOKS,
                SubjectHubTab.MATERIALS,
                SubjectHubTab.MIND_MAP,
                SubjectHubTab.PRACTICALS,
                SubjectHubTab.FORMULAS,
                SubjectHubTab.POSTS,
            ),
            availableSubjectHubTabs(StudyAccessLevel.OWNER),
        )
    }

    @Test
    fun `curriculum surface minimum tier allows member on hubs and plus on theory`() {
        assertNull(minTierForCurriculumSurface(CurriculumSurface.SUBJECT_HUB, null))
        assertEquals(
            StudyAccessLevel.MEMBER,
            minTierForCurriculumSurface(CurriculumSurface.CLASS_HUB, CurriculumSections.CLASS_11),
        )
        assertEquals(
            StudyAccessLevel.MEMBER,
            minTierForCurriculumSurface(CurriculumSurface.SUBJECT_HUB, CurriculumSections.CLASS_11),
        )
        assertEquals(
            StudyAccessLevel.PLUS,
            minTierForCurriculumSurface(CurriculumSurface.THEORY, CurriculumSections.CLASS_11),
        )
    }
}