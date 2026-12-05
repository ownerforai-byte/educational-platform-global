package com.ravikisan.platform.compose.ui.screens.study

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * Locks the bundled classes 6–10 syllabus (generated from the real website
 * SYLLABUS by `android-native/golden/generate-syllabus-asset.ts`) and the
 * short-form subject alias the website navigation links
 * (`/class-6-notes/nepali` → syllabus `nepali-6`).
 */
class LowerGradeSyllabusTest {

    @Test
    fun `bundled asset carries all five lower grades with their subjects`() {
        val classes = LowerGradeSyllabus.file.classes
        assertEquals(LowerGradeSyllabus.trackSlugs, classes.map { it.slug })
        for (klass in classes) {
            assertTrue("${klass.slug} needs subjects", klass.subjects.isNotEmpty())
            assertTrue("${klass.slug} subjects need units", klass.subjects.all { it.units.isNotEmpty() })
            assertTrue("${klass.slug} units keep official topics", klass.subjects.any { s -> s.units.any { it.topics.isNotEmpty() } })
        }
    }

    @Test
    fun `short navigation subject resolves to the grade suffixed syllabus slug`() {
        assertEquals("nepali-6", LowerGradeSyllabus.canonicalSubject("class-6-notes", "nepali"))
        assertEquals("social-studies-10", LowerGradeSyllabus.canonicalSubject("class-10-notes", "social-studies"))
        // Already canonical stays unchanged; unknown stays unknown.
        assertEquals("science-9", LowerGradeSyllabus.canonicalSubject("class-9-notes", "science-9"))
        assertNull(LowerGradeSyllabus.canonicalSubject("class-6-notes", "physics"))
        assertNull(LowerGradeSyllabus.canonicalSubject("class-11-notes", "nepali"))
    }

    @Test
    fun `subject and unit lookup resolve through the alias`() {
        val subject = LowerGradeSyllabus.subjectFor("class-6-notes", "nepali")
        assertNotNull(subject)
        val unit = subject!!.units.first()
        val resolved = LowerGradeSyllabus.unitFor("class-6-notes", "nepali", unit.id)
        assertEquals(unit, resolved)
        assertEquals(unit.topics, resolved!!.topics)
        assertNull(LowerGradeSyllabus.unitFor("class-6-notes", "nepali", "no-such-unit"))
    }

    @Test
    fun `senior tracks are not lower grade tracks`() {
        assertTrue(LowerGradeSyllabus.isLowerGradeTrack("class-6-notes"))
        assertTrue(LowerGradeSyllabus.isLowerGradeTrack("class-10-notes"))
        assertFalse(LowerGradeSyllabus.isLowerGradeTrack("class-11-notes"))
        assertFalse(LowerGradeSyllabus.isLowerGradeTrack(null))
    }
}
