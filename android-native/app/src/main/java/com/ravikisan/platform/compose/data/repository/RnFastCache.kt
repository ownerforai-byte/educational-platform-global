package com.ravikisan.platform.compose.data.repository

import java.util.Collections
import java.util.WeakHashMap
import java.util.concurrent.ConcurrentHashMap

/**
 * Instantiable zero-latency L1 in-memory session cache for parsed API/Room payloads.
 * In production Android, repositories are `@Singleton` via Hilt so each instance
 * gives 0ms session caching; in JVM unit tests every repository gets its own
 * isolated instance with zero cross-test pollution.
 */
class RnMemoryCache {
    private data class Entry(val payload: Any, val cachedAtMs: Long)

    private val entries = ConcurrentHashMap<String, Entry>()

    @Suppress("UNCHECKED_CAST")
    fun <T : Any> get(key: String, maxAgeMs: Long): T? {
        val entry = entries[key] ?: return null
        val age = System.currentTimeMillis() - entry.cachedAtMs
        return if (age <= maxAgeMs) entry.payload as? T else null
    }

    fun put(key: String, payload: Any) {
        entries[key] = Entry(payload = payload, cachedAtMs = System.currentTimeMillis())
    }

    fun remove(key: String) {
        entries.remove(key)
    }

    fun clear() {
        entries.clear()
    }
}

/**
 * Registry of live [RnMemoryCache] instances so sign-out can wipe every
 * in-memory session cache in one call without sharing state across tests.
 */
object RnFastCache {
    private val instances: MutableSet<RnMemoryCache> =
        Collections.synchronizedSet(Collections.newSetFromMap(WeakHashMap()))

    fun create(): RnMemoryCache = RnMemoryCache().also { instances.add(it) }

    fun clear() {
        synchronized(instances) {
            instances.forEach { it.clear() }
        }
    }
}
