package com.ravikisan.platform.compose.data

import com.ravikisan.platform.compose.data.repository.AccountScopedStudyCache
import com.ravikisan.platform.compose.data.repository.PersonalStoreRepository
import kotlinx.coroutines.runBlocking
import kotlinx.serialization.json.Json
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

class AccountScopedStudyCacheTest {
    @Test
    fun `private cache is encrypted account scoped and preserves timestamps`() = runBlocking {
        val dao = FakePersonalStoreDao()
        val personal = PersonalStoreRepository(dao, FakePersonalFieldCipher())
        val scope = FakeAccountScope("u:alice")
        val cache = AccountScopedStudyCache(personal, scope, Json, namespacePrefix = "ai-")

        cache.put("ai-cluster:history:session-1", """{"messages":[{"role":"user","content":"Private"}]}""", 123L)
        assertTrue(dao.rows.values.single().json.startsWith("sealed:"))
        val entry = cache.get("ai-cluster:history:session-1")
        assertEquals(123L, entry?.updatedAt)
        assertTrue(entry!!.json.contains("Private"))

        scope.scopeValue = "u:bob"
        assertNull(cache.get("ai-cluster:history:session-1"))
        scope.scopeValue = "u:alice"
        cache.delete("ai-cluster:history:session-1")
        assertTrue(dao.rows.isEmpty())
    }

    @Test
    fun `prefix invalidation removes every folder only for the current account`() = runBlocking {
        val dao = FakePersonalStoreDao()
        val personal = PersonalStoreRepository(dao, FakePersonalFieldCipher())
        val scope = FakeAccountScope("u:alice")
        val cache = AccountScopedStudyCache(personal, scope, Json)

        cache.put("mobile-progress:v1:bookmarks:all", "[]", 1L)
        cache.put("mobile-progress:v1:bookmarks:physics", "[]", 2L)
        cache.put("mobile-progress:v1:journey", "[]", 3L)
        scope.scopeValue = "u:bob"
        cache.put("mobile-progress:v1:bookmarks:all", "[]", 4L)
        scope.scopeValue = "u:alice"

        cache.deletePrefix("mobile-progress:v1:bookmarks:")

        assertNull(cache.get("mobile-progress:v1:bookmarks:all"))
        assertNull(cache.get("mobile-progress:v1:bookmarks:physics"))
        assertEquals(3L, cache.get("mobile-progress:v1:journey")?.updatedAt)
        scope.scopeValue = "u:bob"
        assertEquals(4L, cache.get("mobile-progress:v1:bookmarks:all")?.updatedAt)
    }
}
