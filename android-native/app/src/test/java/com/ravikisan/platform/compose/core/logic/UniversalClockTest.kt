package com.ravikisan.platform.compose.core.logic

import java.time.ZoneId
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

/** The header clock must show the exact local time with an unambiguous zone label. */
class UniversalClockTest {

    private val noonUtcMillis = java.time.Instant.parse("2026-12-06T12:00:00Z").toEpochMilli()

    @Test
    fun `formats the local time with the zone label`() {
        assertEquals("17:45 NPT", UniversalClock.format(noonUtcMillis, ZoneId.of("Asia/Kathmandu")))
        assertEquals("12:00 UTC", UniversalClock.format(noonUtcMillis, ZoneId.of("UTC")))
        assertEquals("07:00 New York", UniversalClock.format(noonUtcMillis, ZoneId.of("America/New_York")))
    }

    @Test
    fun `null zone uses the device zone instead of throwing`() {
        // null = "use this device's place"; the label is whatever zone the
        // device resolves (NPT on the owner's machine, UTC in CI).
        val out = UniversalClock.format(noonUtcMillis, null)
        assertEquals(out, UniversalClock.format(noonUtcMillis, UniversalClock.deviceZone()))
        assertEquals("12:00 UTC", UniversalClock.format(noonUtcMillis, ZoneId.of("UTC")))
    }

    @Test
    fun `minutes are zero-padded and use a 24-hour clock`() {
        val early = java.time.Instant.parse("2026-12-06T01:05:00Z").toEpochMilli()
        assertEquals("01:05 UTC", UniversalClock.format(early, ZoneId.of("UTC")))
    }

    @Test
    fun `device zone always resolves`() {
        assertTrue(UniversalClock.deviceZone().id.isNotBlank())
    }
}
