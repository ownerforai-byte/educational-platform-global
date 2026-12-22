package com.ravikisan.platform.compose.ui.screens.profile

import org.junit.Assert.assertEquals
import org.junit.Test

class DailyEncouragementTest {
    @Test fun stableUntilMidnightUtcAndUniqueForEntireCycle() {
        val messages = mutableSetOf<String>()
        repeat(65536) { day ->
            val start = day * 86400000L
            val message = dailyEncouragement(start)
            assertEquals(message, dailyEncouragement(start + 86399999))
            messages.add(message)
        }
        assertEquals(65536, messages.size)
    }
}
