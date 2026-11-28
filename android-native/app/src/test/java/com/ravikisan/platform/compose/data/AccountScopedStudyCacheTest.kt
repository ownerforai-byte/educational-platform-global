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
}
