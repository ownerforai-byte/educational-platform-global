package com.ravikisan.platform.compose.data

import com.ravikisan.platform.compose.data.repository.ClusterEBaseRepository
import java.io.IOException
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.runBlocking
import kotlinx.serialization.builtins.serializer
import kotlinx.serialization.json.Json
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.ResponseBody.Companion.toResponseBody
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test
import retrofit2.Response

class ClusterEBaseRepositoryTest {
    private class Repository(cache: FakeStudyCache) : ClusterEBaseRepository(cache, Json) {
        suspend fun load(call: suspend () -> Response<out Any>): Result<String> = fetchCached(
            cacheKey = "private",
            serializer = String.serializer(),
            call = call,
            extract = { it as? String },
        )
    }

    @Test
    fun `auth and tier failures do not expose cached private data`() = runBlocking {
        val cache = FakeStudyCache()
        val repository = Repository(cache)
        repository.load { Response.success("private") }
        for (code in listOf(401, 403)) {
            val result = repository.load { error<String>(code) }
            assertTrue("HTTP $code", result.isFailure)
            assertEquals(if (code == 401) "Sign in to continue." else "Access denied.", result.exceptionOrNull()?.message)
        }
    }

    @Test
    fun `server failure and network failure serve the cached payload`() = runBlocking {
        val cache = FakeStudyCache()
        val repository = Repository(cache)
        repository.load { Response.success("private") }
        assertEquals("private", repository.load { error<String>(500) }.getOrNull())
        assertEquals("private", repository.load { throw IOException("offline") }.getOrNull())
    }

    @Test
    fun `cancellation is never converted into an offline result`() = runBlocking<Unit> {
        val result = runCatching {
            Repository(FakeStudyCache()).load { throw CancellationException("cancelled") }
        }
        assertTrue(result.exceptionOrNull() is CancellationException)
    }

    private fun <T> error(code: Int): Response<T> = Response.error(
        code,
        "{}".toResponseBody("application/json".toMediaType()),
    )
}
