package com.ravikisan.platform.compose.ui.screens.srs

import com.ravikisan.platform.compose.core.logic.SrsState
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.jsonPrimitive
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * SRS review-state JSON glue (/srs device-local persistence): the WRITE side
 * must produce the exact object shape the website's `writeSrsStore` persists
 * (`{ "<cardId>": { ease, interval, reps, lapses, due } }`), and the READ side
 * must round-trip it through the golden-tested normalizer, junk-tolerant.
 */
class SrsJsonTest {

    private val sample = mapOf(
        "class-11-notes/physics:concept:abc123" to SrsState(
            ease = 2.5,
            interval = 6,
            reps = 2,
            lapses = 1,
            due = "2026-03-16",
        ),
    )

    @Test
    fun `encode writes exactly the website's five fields per card id`() {
        val raw = encodeSrsStore(sample)
        val root = Json.parseToJsonElement(raw).jsonObject
        assertEquals(setOf("class-11-notes/physics:concept:abc123"), root.keys)
        val entry = root.getValue("class-11-notes/physics:concept:abc123").jsonObject
        assertEquals(setOf("ease", "interval", "reps", "lapses", "due"), entry.keys)
        assertEquals("2.5", entry.getValue("ease").jsonPrimitive.content)
        assertEquals("6", entry.getValue("interval").jsonPrimitive.content)
        assertEquals("2", entry.getValue("reps").jsonPrimitive.content)
        assertEquals("1", entry.getValue("lapses").jsonPrimitive.content)
        assertEquals("2026-03-16", entry.getValue("due").jsonPrimitive.content)
    }

    @Test
    fun `encode then decode round-trips losslessly`() {
        assertEquals(sample, decodeSrsStore(encodeSrsStore(sample)))
    }

    @Test
    fun `decode tolerates null, blank and corrupt records`() {
        assertTrue(decodeSrsStore(null).isEmpty())
        assertTrue(decodeSrsStore("").isEmpty())
        assertTrue(decodeSrsStore("not json").isEmpty())
        // Invalid entries drop out; valid siblings survive (TS normalizeStore).
        val mixed = """{"good":{"ease":2.5,"interval":1,"reps":1,"lapses":0,"due":"2026-03-11"},""" +
            """"bad":{"ease":"x","interval":1,"reps":1,"lapses":0,"due":"2026-03-11"},""" +
            """"wrongDue":{"ease":2.5,"interval":1,"reps":1,"lapses":0,"due":"tomorrow"}}"""
        val decoded = decodeSrsStore(mixed)
        assertEquals(setOf("good"), decoded.keys)
    }

    @Test
    fun `empty store encodes to an empty object`() {
        assertEquals("{}", encodeSrsStore(emptyMap()))
    }
}