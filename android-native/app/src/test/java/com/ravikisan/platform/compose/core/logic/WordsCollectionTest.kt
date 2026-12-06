package com.ravikisan.platform.compose.core.logic

import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test
import java.time.Instant
import java.util.Calendar
import java.util.Date
import java.util.TimeZone

/**
 * The words wall is shared copy between the website and the app. The port must
 * reproduce `wordOfTheDay` exactly: take the LOCAL calendar date of the
 * instant, convert it to a UTC epoch-day, and index the bank by that day.
 */
class WordsCollectionTest {

    private fun utcDate(iso: String): Date = Date.from(Instant.parse(iso))

    /** Reference implementation of the web's `wordOfTheDay`, verbatim. */
    private fun webWordOfTheDay(date: Date): WordEntry {
        val local = Calendar.getInstance().apply { time = date }
        val utcMidnight = Calendar.getInstance(TimeZone.getTimeZone("UTC")).apply {
            clear()
            set(local.get(Calendar.YEAR), local.get(Calendar.MONTH), local.get(Calendar.DAY_OF_MONTH))
        }
        val day = utcMidnight.timeInMillis / 86_400_000L
        return Words.all[((day % Words.all.size).toInt() + Words.all.size) % Words.all.size]
    }

    private fun <T> inTimeZone(id: String, block: () -> T): T {
        val previous = TimeZone.getDefault()
        try {
            TimeZone.setDefault(TimeZone.getTimeZone(id))
            return block()
        } finally {
            TimeZone.setDefault(previous)
        }
    }

    @Test
    fun `matches the web algorithm in UTC`() = inTimeZone("UTC") {
        val date = utcDate("2026-12-06T23:30:00Z")
        assertEquals(webWordOfTheDay(date), Words.ofTheDay(date))
    }

    @Test
    fun `matches the web algorithm in Kathmandu time`() = inTimeZone("Asia/Kathmandu") {
        // 20:00Z is already the NEXT local day in NPT (+5:45) — the line must
        // turn over with the local date exactly like the website.
        listOf("2026-12-06T00:00:01Z", "2026-12-06T18:14:00Z", "2026-12-06T18:15:00Z").forEach { iso ->
            val date = utcDate(iso)
            assertEquals(iso, webWordOfTheDay(date), Words.ofTheDay(date))
        }
    }

    @Test
    fun `same local day gives the same line regardless of time of day`() = inTimeZone("Asia/Kathmandu") {
        assertEquals(
            Words.ofTheDay(utcDate("2026-12-06T00:00:01Z")),
            Words.ofTheDay(utcDate("2026-12-06T18:14:59Z")),
        )
    }

    @Test
    fun `next local day advances exactly one entry`() = inTimeZone("UTC") {
        val today = Words.ofTheDay(utcDate("2026-12-06T12:00:00Z"))
        val tomorrow = Words.ofTheDay(utcDate("2026-12-07T12:00:00Z"))
        val index = Words.all.indexOf(today)
        assertEquals(Words.all[(index + 1) % Words.all.size], tomorrow)
    }

    @Test
    fun `category grouping keeps web order and covers every entry`() {
        val grouped = Words.byCategory()
        assertEquals(
            listOf(
                WordCategory.MYSTERY,
                WordCategory.MOTIVATION,
                WordCategory.PHILOSOPHY,
                WordCategory.ADVICE,
                WordCategory.POETRY,
                WordCategory.SCIENCE,
                WordCategory.WISDOM,
            ),
            grouped.map { it.first },
        )
        assertEquals(Words.all.size, grouped.sumOf { it.second.size })
        assertTrue(grouped.all { it.second.isNotEmpty() })
    }

    @Test
    fun `attributed paraphrases stay labelled`() {
        val attributed = Words.all.filter { it.author.contains("Attributed", ignoreCase = true) }
        assertTrue(attributed.isNotEmpty())
        assertTrue(attributed.all { it.author.lowercase().contains("attributed") })
    }
}
