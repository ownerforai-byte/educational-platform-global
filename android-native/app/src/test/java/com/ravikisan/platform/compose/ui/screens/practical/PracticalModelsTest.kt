package com.ravikisan.platform.compose.ui.screens.practical

import kotlinx.serialization.json.Json
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * The practical browser reads the shared `practical-syllabus` corpus. These
 * tests pin the parse (every record field the notebook renders), the stable
 * experiment slug (the same rule as the web's `experimentSlug`, so deep links
 * agree), and grade labels.
 */
class PracticalModelsTest {

    private val json = Json.parseToJsonElement(
        """
        [
          {
            "slug": "physics",
            "name": "Physics Practical",
            "description": "Lab work",
            "emoji": "🧪",
            "units": [
              {
                "id": "phy11-optics",
                "title": "Optics",
                "grade": "class-11",
                "experiments": [
                  {
                    "title": "Determine the Focal Length of a Convex Lens",
                    "aim": "To find f.",
                    "requirement": ["Convex lens", "Screen"],
                    "theory": ["1/f = 1/u + 1/v"],
                    "procedure": ["Set up", "Measure"],
                    "observation": ["u = 30 cm"],
                    "calculation": ["f = 10 cm"],
                    "result": "f = 10 cm",
                    "precautions": ["Avoid parallax"]
                  }
                ]
              }
            ]
          }
        ]
        """.trimIndent(),
    )

    @Test
    fun `parses the corpus into typed subjects`() {
        val subjects = practicalSubjects(json)
        assertEquals(1, subjects.size)
        val physics = subjects.single()
        assertEquals("physics", physics.slug)
        assertEquals("🧪", physics.emoji)
        assertEquals(1, physics.experimentCount)
        val unit = physics.units.single()
        assertEquals("phy11-optics", unit.id)
        assertEquals("class-11", unit.grade)
        val experiment = unit.experiments.single()
        assertEquals("To find f.", experiment.aim)
        assertEquals(listOf("Convex lens", "Screen"), experiment.requirement)
        assertEquals(listOf("1/f = 1/u + 1/v"), experiment.theory)
        assertEquals(listOf("Set up", "Measure"), experiment.procedure)
        assertEquals(listOf("u = 30 cm"), experiment.observation)
        assertEquals(listOf("f = 10 cm"), experiment.calculation)
        assertEquals("f = 10 cm", experiment.result)
        assertEquals(listOf("Avoid parallax"), experiment.precautions)
        assertNull(experiment.labHref)
    }

    @Test
    fun `experiment slug matches the web rule`() {
        assertEquals(
            "determine-the-focal-length-of-a-convex-lens",
            experimentSlug("Determine the Focal Length of a Convex Lens"),
        )
        assertEquals("x-y", experimentSlug("  X -- Y! "))
        assertTrue(experimentSlug("Simple Pendulum").isNotEmpty())
    }

    @Test
    fun `grade chip labels`() {
        assertEquals("NEB Class 11", gradeLabel("class-11"))
        assertEquals("NEB Class 12", gradeLabel("class-12"))
        assertEquals("other", gradeLabel("other"))
    }

    @Test
    fun `malformed entries are skipped instead of crashing`() {
        val subjects = practicalSubjects(Json.parseToJsonElement("""[{"name":"No slug"},{"slug":"bio","units":[]}]"""))
        assertEquals(listOf("bio"), subjects.map { it.slug })
        assertEquals(0, practicalSubjects(Json.parseToJsonElement("""[]""")).size)
    }
}
