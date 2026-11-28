package com.ravikisan.platform.compose.ui.screens.study

import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * Locks the static content-index port ([CurriculumContentCatalog]) against the
 * canonical corpus indexes it was generated from. If the corpus changes, these
 * counts change in the same commit ("adding in one means adding in both") — a
 * drift here means the catalog must be regenerated from content/_index.json +
 * frontend/public/data/content/manifest.json.
 */
class CurriculumContentCatalogTest {

    @Test
    fun `classDir and key helpers normalize the track slug`() {
        assertEquals("class-11", CurriculumContentCatalog.classDirOfTrack("class-11-notes"))
        assertEquals("class-12", CurriculumContentCatalog.classDirOfTrack("class-12-notes"))
        assertEquals("class-11/physics", CurriculumContentCatalog.key("class-11-notes", "physics"))
    }

    @Test
    fun `authored theory banks exist for class-11 only with the canonical counts`() {
        val expected = mapOf(
            "biology" to 3, "chemistry" to 7, "english" to 2,
            "mathematics" to 5, "nepali" to 2, "physics" to 7,
        )
        for ((subject, count) in expected) {
            assertEquals("class-11 $subject theory banks", count, CurriculumContentCatalog.theoryPaths("class-11-notes", subject).size)
        }
        // The website has NO class-12 authored theory banks (r-export fallback instead).
        for (subject in listOf("physics", "chemistry", "biology", "mathematics", "english", "nepali")) {
            assertTrue(CurriculumContentCatalog.theoryPaths("class-12-notes", subject).isEmpty())
        }
        assertEquals(26, CurriculumContentCatalog.theoryPaths.values.sumOf { it.size })
    }

    @Test
    fun `pyq bank counts match the website absorb set per class and subject`() {
        val expected = mapOf(
            "class-11-notes/physics" to 122,
            "class-11-notes/chemistry" to 72,
            "class-11-notes/biology" to 39,
            "class-11-notes/mathematics" to 46,
            "class-11-notes/english" to 27,
            "class-11-notes/nepali" to 14,
            "class-12-notes/physics" to 9,
            "class-12-notes/chemistry" to 11,
            "class-12-notes/biology" to 9,
            "class-12-notes/mathematics" to 8,
            "class-12-notes/english" to 5,
            "class-12-notes/nepali" to 4,
        )
        for ((key, count) in expected) {
            val (track, subject) = key.split("/")
            assertEquals("$key pyq banks", count, CurriculumContentCatalog.pyqPaths(track, subject).size)
        }
        assertEquals(366, CurriculumContentCatalog.pyqPaths.values.sumOf { it.size })
    }

    @Test
    fun `pyq paths stay under the classified practice-questions section and are sorted`() {
        for ((_, paths) in CurriculumContentCatalog.pyqPaths) {
            assertEquals(paths.sorted(), paths) // website Object.entries order == path-sorted
            for (p in paths) {
                assertTrue("path must be a classified PYQ bank: $p", p.startsWith("practice/questions/class-1"))
                assertTrue(p.endsWith(".json"))
            }
        }
    }

    @Test
    fun `theory paths stay under the classified notes-theory section`() {
        for ((_, paths) in CurriculumContentCatalog.theoryPaths) {
            for (p in paths) assertTrue(p.startsWith("notes/theory/class-11/"))
        }
    }
}