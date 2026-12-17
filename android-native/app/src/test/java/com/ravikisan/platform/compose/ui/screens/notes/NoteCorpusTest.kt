package com.ravikisan.platform.compose.ui.screens.notes

import kotlinx.serialization.json.Json
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * The note corpus is what makes the app's notes identical to the website's.
 * These tests pin the parse of a shard and the index, and — most importantly —
 * that every website tab is always offered while only the tabs with real data
 * report content.
 */
class NoteCorpusTest {

    private val json = Json { ignoreUnknownKeys = true }

    private val indexJson = """
        {
          "classes": [
            {
              "slug": "class-11",
              "label": "Class 11",
              "noteCount": 2,
              "subjects": [
                {
                  "slug": "physics", "label": "Physics",
                  "shard": "notes/class-11/physics.json", "noteCount": 2,
                  "units": [
                    { "slug": "kinematics", "title": "Kinematics", "count": 2,
                      "topics": [
                        { "slug": "velocity", "title": "Instantaneous Velocity" },
                        { "slug": "projectile", "title": "Projectile Motion" }
                      ]
                    }
                  ]
                }
              ]
            }
          ]
        }
    """.trimIndent()

    private val shardJson = """
        {
          "class": "class-11",
          "subject": "physics",
          "notes": [
            {
              "id": "class-11/physics/kinematics/velocity",
              "unitSlug": "kinematics",
              "unitTitle": "Kinematics",
              "topicSlug": "velocity",
              "title": "Instantaneous Velocity",
              "summary": "The slope of the tangent.",
              "tabs": ["Notes","MCQs","Numericals","Exam Tips","Bounds & Limits","Tables","Diagrams","Mindmap"],
              "filledTabs": ["Notes","MCQs","Tables","Diagrams"],
              "sections": [
                { "key": "notes", "heading": "Notes", "tab": "Notes", "items": ["v = dx/dt"] }
              ],
              "tables": [
                { "caption": "At a glance", "headers": ["Point","Detail"], "rows": [["Slope","dx/dt"]] }
              ],
              "diagrams": [
                { "caption": "Diagram", "imageUrl": null, "searchQuery": "velocity diagram class 11 physics NEB" }
              ],
              "mcqs": [
                { "question": "v equals?", "options": ["dx/dt","dt/dx"], "answer": "A" }
              ],
              "exercises": [],
              "mindmap": null,
              "itemCount": 3
            }
          ],
          "unitGuides": [
            {
              "id": "class-11/physics/kinematics",
              "slug": "kinematics",
              "title": "Kinematics",
              "summary": "",
              "sections": [ { "key":"notes","heading":"Notes","tab":"Notes","items":["Motion in a straight line."] } ],
              "tables": [], "flows": [], "diagrams": []
            }
          ]
        }
    """.trimIndent()

    @Test
    fun `parses the index hierarchy`() {
        val index = json.decodeFromString(NoteIndex.serializer(), indexJson)
        assertEquals(1, index.classes.size)
        val cls = index.classes.single()
        assertEquals("class-11", cls.slug)
        assertEquals(2, cls.noteCount)
        val subject = cls.subjects.single()
        assertEquals("notes/class-11/physics.json", subject.shard)
        val unit = subject.units.single()
        assertEquals("kinematics", unit.slug)
        assertEquals(2, unit.count)
        // Topic titles are indexed, so search needs no shard loaded.
        assertEquals(listOf("velocity", "projectile"), unit.topics.map { it.slug })
        assertEquals("Instantaneous Velocity", unit.topics.first().title)
    }

    @Test
    fun `parses every field the reader renders`() {
        val shard = json.decodeFromString(NoteShard.serializer(), shardJson)
        val note = shard.notes.single()
        assertEquals("class-11/physics/kinematics/velocity", note.id)
        assertEquals("Kinematics", note.unitTitle)
        assertEquals("The slope of the tangent.", note.summary)
        assertEquals(listOf("v = dx/dt"), note.sections.single().items)
        assertEquals("At a glance", note.tables.single().caption)
        assertEquals(listOf("Point", "Detail"), note.tables.single().headers)
        assertEquals("velocity diagram class 11 physics NEB", note.diagrams.single().searchQuery)
        assertEquals("A", note.mcqs.single().answer)
        assertEquals(2, note.mcqs.single().options.size)
    }

    @Test
    fun `parses the unit guide attached to a unit`() {
        val shard = json.decodeFromString(NoteShard.serializer(), shardJson)
        val guide = shard.unitGuides.single()
        assertEquals("kinematics", guide.slug)
        assertEquals("Motion in a straight line.", guide.sections.single().items.single())
    }

    @Test
    fun `every website tab stays visible even when the note cannot fill it`() {
        val note = json.decodeFromString(NoteShard.serializer(), shardJson).notes.single()
        // Eight tabs are offered, so nothing the website shows disappears here.
        assertEquals(8, note.availableTabs.size)
        assertTrue(note.availableTabs.contains("Exam Tips"))
        assertTrue(note.availableTabs.contains("Bounds & Limits"))
        assertTrue(note.availableTabs.contains("Mindmap"))
    }

    @Test
    fun `resources and the owner post tab close the reader row`() {
        val note = json.decodeFromString(NoteShard.serializer(), shardJson).notes.single()
        // Resources is chapter-level and always offered; Post only to owners.
        assertEquals(
            note.availableTabs + listOf("Resources"),
            note.readerTabs(includePost = false),
        )
        assertEquals(
            note.availableTabs + listOf("Resources", "Post"),
            note.readerTabs(includePost = true),
        )
        // API-backed tabs render their own surface, never the unfilled marker.
        assertTrue(note.hasContent("Resources"))
        assertTrue(note.hasContent("Post"))
    }

    @Test
    fun `hasContent follows the real data, not the tab name`() {
        val note = json.decodeFromString(NoteShard.serializer(), shardJson).notes.single()
        assertTrue(note.hasContent("Notes"))
        assertTrue(note.hasContent("MCQs"))
        assertTrue(note.hasContent("Tables"))
        assertTrue(note.hasContent("Diagrams"))
        // Present as a tab, but this note has no source data for it.
        assertFalse(note.hasContent("Exam Tips"))
        assertFalse(note.hasContent("Bounds & Limits"))
        assertFalse(note.hasContent("Mindmap"))
        assertFalse(note.hasContent("Numericals"))
    }

    @Test
    fun `a corrupt or missing shard degrades to empty instead of throwing`() {
        val empty = json.decodeFromString(NoteShard.serializer(), "{}")
        assertTrue(empty.notes.isEmpty())
        assertTrue(empty.unitGuides.isEmpty())
    }
}
