package com.ravikisan.platform.compose.ui.screens.study

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Test

/**
 * Full 28-row coverage for the curriculum/class-hub family + the single-segment
 * slug encoding the parent-owned pattern routes carry. Complements the per-batch
 * CurriculumWave1* tests (which lock each batch's seven rows) by enumerating EVERY
 * row and proving the slug ↔ path ↔ native-route round-trips the promotion wiring
 * relies on.
 */
class CurriculumWave1CoverageTest {

    private val subjects = listOf("physics", "chemistry", "biology", "mathematics", "english", "nepali")
    private val tracks = listOf("class-11-notes", "class-12-notes")

    @Test
    fun `all 24 subject rows and both class hubs and syllabus and subjects resolve`() {
        // 2 class hubs + 24 subject hubs + 24 theory variants + /syllabus + /subjects = 52
        // resolvable paths; the canonical SECTION map is the 28 web sections (the
        // theory variants share their subject section). Verify every row resolves.
        var count = 0
        for (track in tracks) {
            assertNotNull(CurriculumRouteMap.resolve("/$track"))
            count++
            for (subject in subjects) {
                assertEquals(
                    CurriculumEntry(CurriculumSurface.SUBJECT_HUB, track, subject),
                    CurriculumRouteMap.resolve("/$track/$subject"),
                )
                assertEquals(
                    CurriculumEntry(CurriculumSurface.THEORY, track, subject),
                    CurriculumRouteMap.resolve("/$track/$subject/theory"),
                )
                count += 2
            }
        }
        assertEquals(CurriculumEntry(CurriculumSurface.SYLLABUS), CurriculumRouteMap.resolve("/syllabus"))
        assertEquals(CurriculumEntry(CurriculumSurface.SUBJECTS), CurriculumRouteMap.resolve("/subjects"))
        // 2 class hubs + 12 subjects × 2 (subject hub + theory) = 26 class-family
        // rows; + /syllabus + /subjects = the 28 canonical senior-track sections.
        // Classes 6–10 add 5 hubs + their syllabus subjects (35 more paths).
        assertEquals(26, count)
        assertEquals(28 + 5 + LowerGradeSyllabus.trackSlugs.sumOf { LowerGradeSyllabus.subjectSlugs(it).size }, CurriculumRouteMap.paths.size)
    }

    @Test
    fun `lower grade tracks resolve hubs and syllabus subjects`() {
        for (track in LowerGradeSyllabus.trackSlugs) {
            assertEquals(
                CurriculumEntry(CurriculumSurface.CLASS_HUB, track),
                CurriculumRouteMap.resolve("/$track"),
            )
            for (subject in LowerGradeSyllabus.subjectSlugs(track)) {
                assertEquals(
                    CurriculumEntry(CurriculumSurface.SUBJECT_HUB, track, subject),
                    CurriculumRouteMap.resolve("/$track/$subject"),
                )
            }
            // Theory is a senior-track surface; the website has no theory route here.
            assertNull(CurriculumRouteMap.resolve("/$track/nepali/theory"))
        }
        // The website nav links the short form; it resolves to the grade-suffixed subject.
        assertEquals(
            CurriculumEntry(CurriculumSurface.SUBJECT_HUB, "class-6-notes", "nepali"),
            CurriculumRouteMap.resolve("/class-6-notes/nepali"),
        )
        assertEquals("nepali-6", LowerGradeSyllabus.canonicalSubject("class-6-notes", "nepali"))
    }

    @Test
    fun `slug encoding round-trips every class and subject coordinate`() {
        for (track in tracks) {
            // Hub slug = the track itself.
            assertEquals(track, CurriculumRouteMap.slugFor(track))
            assertEquals(
                CurriculumEntry(CurriculumSurface.CLASS_HUB, track),
                CurriculumRouteMap.entryForSlug(track),
            )
            for (subject in subjects) {
                val slug = CurriculumRouteMap.slugFor(track, subject)
                assertEquals("$track.$subject", slug)
                // One segment — no slash (the pattern route carries a single {slug}).
                assertFalse("slug must stay single-segment", slug.contains("/"))
                assertEquals(
                    CurriculumEntry(CurriculumSurface.SUBJECT_HUB, track, subject),
                    CurriculumRouteMap.entryForSlug(slug),
                )
            }
        }
    }

    @Test
    fun `native route strings match the parent pattern routes for every row`() {
        assertEquals("syllabus", CurriculumRouteMap.nativeRouteForPath("/syllabus"))
        assertEquals("subjects", CurriculumRouteMap.nativeRouteForPath("/subjects"))
        for (track in tracks) {
            assertEquals("class-hub/$track", CurriculumRouteMap.nativeRouteForPath("/$track"))
            for (subject in subjects) {
                assertEquals(
                    "class-hub/$track.$subject",
                    CurriculumRouteMap.nativeRouteForPath("/$track/$subject"),
                )
                assertEquals(
                    "class-hub/$track.$subject/theory",
                    CurriculumRouteMap.nativeRouteForPath("/$track/$subject/theory"),
                )
            }
        }
        assertNull(CurriculumRouteMap.nativeRouteForPath("/pyqs"))
    }

    @Test
    fun `resolveDestination prefers the encoded slug for in-app navigation`() {
        val entry = CurriculumRouteMap.resolveDestination("class-12-notes.physics", null)
        assertEquals(CurriculumEntry(CurriculumSurface.SUBJECT_HUB, "class-12-notes", "physics"), entry)
        val theory = CurriculumRouteMap.resolveDestination("class-12-notes.physics", null, theory = true)
        assertEquals(CurriculumEntry(CurriculumSurface.THEORY, "class-12-notes", "physics"), theory)
    }

    @Test
    fun `resolveDestination falls back to the deep-link web path for bare or empty slugs`() {
        // A URI deep link fills {slug} with the BARE subject; the web path decides class.
        assertEquals(
            CurriculumEntry(CurriculumSurface.SUBJECT_HUB, "class-11-notes", "chemistry"),
            CurriculumRouteMap.resolveDestination("chemistry", "/class-11-notes/chemistry"),
        )
        // A hub deep link fills no slug; the literal web path decides the class.
        assertEquals(
            CurriculumEntry(CurriculumSurface.CLASS_HUB, "class-12-notes"),
            CurriculumRouteMap.resolveDestination("", "/class-12-notes"),
        )
        assertEquals(
            CurriculumEntry(CurriculumSurface.THEORY, "class-12-notes", "biology"),
            CurriculumRouteMap.resolveDestination("biology", "/class-12-notes/biology/theory", theory = true),
        )
        assertNull(CurriculumRouteMap.resolveDestination("", null))
    }

    @Test
    fun `unknown subjects and classes never resolve through the slug encoding`() {
        assertNull(CurriculumRouteMap.entryForSlug("class-11-notes.history"))
        assertNull(CurriculumRouteMap.entryForSlug("class-10-notes.physics"))
        assertNull(CurriculumRouteMap.entryForSlug("physics"))
        assertNull(CurriculumRouteMap.resolve("/class-11-notes/history"))
    }
}