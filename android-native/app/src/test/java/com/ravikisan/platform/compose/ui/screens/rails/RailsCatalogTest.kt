package com.ravikisan.platform.compose.ui.screens.rails

import kotlinx.serialization.json.Json
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * Catalog + readiness rules. The catalog is generated from the real corpus
 * under content/visuals/rails (1290 files at generation time), so these tests
 * pin the invariants the generator guarantees rather than the exact count.
 */
class RailsCatalogTest {

    @Test
    fun `catalog covers all six subjects in website order`() {
        assertEquals(
            listOf("physics", "chemistry", "biology", "mathematics", "english", "nepali"),
            RailSubjects.ALL.map { it.slug },
        )
        RailSubjects.ALL.forEach { subject ->
            assertTrue("missing subject ${subject.slug}", RailsCatalog.pathsBySubject.containsKey(subject.slug))
            assertTrue("empty manifest for ${subject.slug}", RailsCatalog.pathsFor(subject.slug).isNotEmpty())
        }
    }

    @Test
    fun `every catalog path is a rails rail file`() {
        RailSubjects.ALL.forEach { subject ->
            RailsCatalog.pathsFor(subject.slug).forEach { path ->
                assertTrue(path, path.startsWith("visuals/rails/"))
                assertTrue(path, path.endsWith(".rail.json"))
                assertTrue(path, path.contains("/${subject.slug}/"))
            }
        }
        assertEquals(RailsCatalog.pathsBySubject.values.sumOf { it.size }, RailsCatalog.totalPaths)
    }

    @Test
    fun `catalog lists class 11 before class 12 within a subject`() {
        RailSubjects.ALL.forEach { subject ->
            val classes = RailsCatalog.pathsFor(subject.slug)
                .map { it.removePrefix("visuals/rails/").substringBefore('/') }
                .distinct()
            assertEquals(classes.sorted(), classes)
        }
    }

    @Test
    fun `home shortlist respects the per-subject cap`() {
        RailSubjects.ALL.forEach { subject ->
            val home = RailsCatalog.homePathsFor(subject.slug)
            assertTrue(home.size <= RailSubjects.MAX_HOME_CARDS_PER_SUBJECT)
            // Every home path is part of the full manifest.
            assertTrue(RailsCatalog.pathsFor(subject.slug).containsAll(home))
        }
    }

    /**
     * Every rail must actually stream. English and Nepali used to come out of
     * the generator empty (their cards were filed under STEM row labels and
     * rejected by readiness), so the two language rails showed "being
     * authored" on the Home surface while the corpus had hundreds of cards.
     */
    @Test
    fun `every subject has a populated home shortlist`() {
        RailSubjects.ALL.forEach { subject ->
            val home = RailsCatalog.homePathsFor(subject.slug)
            assertTrue(
                "${subject.slug} has no home cards",
                home.size >= RailSubjects.MAX_HOME_CARDS_PER_SUBJECT,
            )
        }
    }

    /**
     * Breadth: at most one shortlisted card per unit, so a rail walks through
     * many units instead of repeating the first one alphabetically.
     */
    @Test
    fun `home shortlist takes at most one card per unit`() {
        RailSubjects.ALL.forEach { subject ->
            // class + unit: a unit slug exists once per class (class-11 and
            // class-12 both have `language-development`, `sahitya-adhyayan`, …)
            val units = RailsCatalog.homePathsFor(subject.slug)
                .map { path ->
                    val parts = path.removePrefix("visuals/rails/").split('/')
                    "${parts[0]}/${parts[2]}"
                }
            assertEquals("${subject.slug} repeats a unit", units.distinct(), units)
        }
    }

    /** The rails carry diagrams, so no shortlisted card may be figure-less. */
    @Test
    fun `every home card is a rails card file`() {
        RailSubjects.ALL.forEach { subject ->
            RailsCatalog.homePathsFor(subject.slug).forEach { path ->
                assertTrue(path, path.startsWith("visuals/rails/"))
                assertTrue(path, path.endsWith(".rail.json"))
                assertTrue(path, path.contains("/${subject.slug}/"))
            }
        }
    }

    @Test
    fun `unknown subject yields empty lists`() {
        assertTrue(RailsCatalog.pathsFor("astronomy").isEmpty())
        assertTrue(RailsCatalog.homePathsFor("astronomy").isEmpty())
    }
}

/** Readiness rules, ported from `railReadiness` in home-rails-corpus.ts. */
class RailReadinessTest {

    private val json = Json { ignoreUnknownKeys = true }

    private fun record(raw: String): RailFile = json.decodeFromString(RailFile.serializer(), raw)

    private val readyPhysics = record(
        """
        {
          "schema": "home-rail/v1",
          "classSlug": "class-11-notes",
          "subjectSlug": "physics",
          "unitSlug": "capacitor",
          "unitTitle": "Capacitor",
          "card": {"tag": "Capacitor", "title": "C = ε0A/d", "href": "/class-11-notes/physics"},
          "rows": [
            {"label": "Concept", "text": "Stores charge."},
            {"label": "Formula", "kind": "formula", "text": "C = Q/V"},
            {"label": "Conditions", "text": "Ideal plates."},
            {"label": "Special cases", "text": "Dielectric."},
            {"label": "Solved", "text": "6 uF at 100 V."},
            {"label": "Limitation", "text": "Breakdown."},
            {"label": "Derivation", "text": "Gauss."},
            {"label": "Shortcut", "text": "Series reciprocal."},
            {"label": "Board question", "text": "NEB 2023."}
          ]
        }
        """.trimIndent(),
    )

    @Test
    fun `a fully written card is ready`() {
        assertTrue(RailReadiness.reasons(readyPhysics).isEmpty())
        val slide = RailReadiness.toSlide(readyPhysics, "visuals/rails/class-11/physics/capacitor/capacitor.rail.json")
        assertNotNull(slide)
        assertEquals("Capacitor", slide!!.tag)
        assertEquals(9, slide.rows.size)
        assertTrue(slide.rows[1].formula)
        assertFalse(slide.rows[0].formula)
    }

    @Test
    fun `draft cards are skipped`() {
        val draft = readyPhysics.copy(draft = true)
        assertTrue(RailReadiness.reasons(draft).contains("draft: true"))
        assertNull(RailReadiness.toSlide(draft, "visuals/rails/x.rail.json"))
    }

    @Test
    fun `TODO rows keep the card off the rail`() {
        val todo = readyPhysics.copy(
            rows = readyPhysics.rows.map { if (it.label == "Solved") it.copy(text = "TODO: write the solved row") else it },
        )
        assertTrue(RailReadiness.reasons(todo).contains("row \"Solved\" is unwritten"))
        assertNull(RailReadiness.toSlide(todo, "visuals/rails/x.rail.json"))
    }

    @Test
    fun `missing canonical rows are reported`() {
        val missing = readyPhysics.copy(rows = readyPhysics.rows.filterNot { it.label == "Derivation" })
        assertTrue(RailReadiness.reasons(missing).contains("missing row \"Derivation\""))
    }

    @Test
    fun `english and nepali use their own canonical rows`() {
        assertTrue(RailReadiness.rowsForSubject("english").contains("Overview"))
        assertTrue(RailReadiness.rowsForSubject("nepali").contains("पाठको सार"))
        assertTrue(RailReadiness.rowsForSubject("physics").contains("Concept"))
        // The same physics card is NOT ready for english (its rows are missing).
        val asEnglish = readyPhysics.copy(subjectSlug = "english")
        assertFalse(RailReadiness.isReady(asEnglish))
    }

    @Test
    fun `unwritten tag or title is reported`() {
        val unwritten = readyPhysics.copy(card = readyPhysics.card!!.copy(title = "TODO: pick the anchor concept"))
        assertTrue(RailReadiness.reasons(unwritten).contains("card.title is unwritten"))
    }

    @Test
    fun `blank and missing text count as todo`() {
        assertTrue(RailReadiness.isTodo(null))
        assertTrue(RailReadiness.isTodo("   "))
        assertTrue(RailReadiness.isTodo(" TODO later"))
        assertFalse(RailReadiness.isTodo("Written"))
    }

    /**
     * Filler left by a seeding pass ("… घोषणा तालिका भर्ने चरणमा") sits
     * mid-sentence, so it is matched as a SUBSTRING and must keep the card off
     * the rail — a promise is not a written row.
     */
    @Test
    fun `filler text keeps a card off the rail`() {
        assertTrue(RailReadiness.isScaffold("## २. सारांश — नियम तालिका भर्ने चरणमा (§3b)।"))
        assertTrue(RailReadiness.isScaffold("This row is still to be filled in."))
        assertTrue(RailReadiness.isScaffold("Placeholder for the derivation"))
        assertFalse(RailReadiness.isScaffold("Benzene has equal C-C bonds of 1.39 Å."))
        assertFalse(RailReadiness.isScaffold(null))

        assertFalse(RailReadiness.isWritten("TODO: later"))
        assertFalse(RailReadiness.isWritten("   "))
        assertTrue(RailReadiness.isWritten("Written content"))

        val filler = readyPhysics.copy(
            rows = readyPhysics.rows.map {
                if (it.label == "Solved") it.copy(text = "Exercise set — भर्ने चरणमा (§3b)") else it
            },
        )
        assertTrue(
            RailReadiness.reasons(filler).contains("row \"Solved\" still holds filler text"),
        )
        assertNull(RailReadiness.toSlide(filler, "visuals/rails/x.rail.json"))
    }
}
