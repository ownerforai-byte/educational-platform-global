package com.ravikisan.platform.compose.core.logic

import java.time.ZoneId
import java.time.ZonedDateTime
import java.time.format.DateTimeFormatter
import java.util.Locale

/**
 * Universal clock formatting for the header block: the exact wall-clock time
 * at the device's place (time zone), with the zone label so it is unambiguous
 * ("14:05 NPT"). Falls back to UTC when the zone id is unknown, and never
 * throws on a bad input.
 *
 * Pure + JVM-testable; the header composable only supplies the current time.
 */
object UniversalClock {

    private val TIME_FORMAT = DateTimeFormatter.ofPattern("HH:mm", Locale.US)

    /** Short zone label: the id's last segment (city), or the offset when id-less. */
    fun zoneLabel(zone: ZoneId?): String {
        val id = zone?.id ?: return "UTC"
        if (id == "UTC" || id == "GMT" || id == "Z") return id
        // "Asia/Kathmandu" -> "Kathmandu"; the standard NEB zone shows as NPT.
        val tail = id.substringAfterLast('/').replace('_', ' ')
        return if (tail == "Kathmandu") "NPT" else tail.take(10)
    }

    /**
     * "HH:mm ZONE" for [at] in [zone] (device zone when null/unknown).
     * [at] is epoch milliseconds, so the caller can pass the minute bucket.
     */
    fun format(atMillis: Long, zone: ZoneId?): String {
        val zdt = runCatching {
            ZonedDateTime.ofInstant(java.time.Instant.ofEpochMilli(atMillis), zone ?: ZoneId.systemDefault())
        }.getOrElse {
            ZonedDateTime.ofInstant(java.time.Instant.ofEpochMilli(atMillis), ZoneId.of("UTC"))
        }
        return "${zdt.format(TIME_FORMAT)} ${zoneLabel(zdt.zone)}"
    }

    /** The current zone of this device, or UTC when it cannot be resolved. */
    fun deviceZone(): ZoneId = runCatching { ZoneId.systemDefault() }.getOrDefault(ZoneId.of("UTC"))
}
