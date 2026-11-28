package com.ravikisan.platform.compose.data

import com.ravikisan.platform.compose.core.contract.CreditInfoDto
import com.ravikisan.platform.compose.core.contract.MobileCreditsData
import com.ravikisan.platform.compose.core.contract.MobileCreditsResponse
import com.ravikisan.platform.compose.core.contract.MobileMindmapFileDto
import com.ravikisan.platform.compose.core.contract.MobileMindmapFileResponse
import com.ravikisan.platform.compose.core.contract.MobileMindmapItemDto
import com.ravikisan.platform.compose.core.contract.MobileMindmapPageDto
import com.ravikisan.platform.compose.core.contract.MobileMindmapsResponse
import com.ravikisan.platform.compose.core.contract.MobileUsersData
import com.ravikisan.platform.compose.core.contract.MobileUsersResponse
import com.ravikisan.platform.compose.core.contract.MindmapNodeDto
import com.ravikisan.platform.compose.core.contract.ProfileImageChangeResponse
import com.ravikisan.platform.compose.core.contract.ProfileImageKind
import com.ravikisan.platform.compose.core.contract.PublicProfileDto
import com.ravikisan.platform.compose.core.contract.StorageInfoDto
import com.ravikisan.platform.compose.core.contract.UserSearchItemDto
import com.ravikisan.platform.compose.data.repository.ClusterECreditsRepository
import com.ravikisan.platform.compose.data.repository.ClusterEMindmapRepository
import com.ravikisan.platform.compose.data.repository.ClusterEProfileEditRepository
import com.ravikisan.platform.compose.data.repository.ClusterEUsersRepository
import com.ravikisan.platform.compose.data.db.CacheEntry
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.runBlocking
import kotlinx.serialization.json.Json
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.ResponseBody.Companion.toResponseBody
import okio.Buffer
import org.junit.Assert.assertArrayEquals
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test
import retrofit2.Response
import java.io.IOException

/**
 * Offline-tolerance contract tests for the cluster E account/mindmap repos:
 * fresh → cache write; failure → cache read; cold start → failure; signed-out
 * gated read → sign-in failure.
 */
class ClusterEMindmapRepositoryTest {
    private val json = Json { ignoreUnknownKeys = true; explicitNulls = false }

    private fun signedIn() = FakeSessionStore().apply { storedToken = "tok" }

    @Test
    fun `signed out catalog returns sign-in failure`() = runBlocking {
        val repo = ClusterEMindmapRepository(FakeClusterEApi(), FakeSessionStore(), FakeStudyCache(), json)
        assertTrue(repo.loadCatalog(subject = "physics").isFailure)
    }

    @Test
    fun `fresh catalog writes cache and offline fallback reads it`() = runBlocking {
        val cache = FakeStudyCache()
        val api = FakeClusterEApi()
        val session = signedIn()
        api.mindmapsResponse = Response.success(
            MobileMindmapsResponse(
                ok = true,
                data = MobileMindmapPageDto(
                    items = listOf(MobileMindmapItemDto(id = "p", classDir = "class-11", subject = "physics", unit = "u", title = "T", nodeCount = 3)),
                ),
            ),
        )
        val repo = ClusterEMindmapRepository(api, session, cache, json)
        val fresh = repo.loadCatalog(subject = "physics")
        assertTrue(fresh.isSuccess)
        assertEquals(1, fresh.getOrThrow().items.size)
        assertEquals("Bearer tok", api.lastAuth)
        assertTrue(cache.rows.isNotEmpty())

        api.mindmapsError = IOException("offline")
        val cached = repo.loadCatalog(subject = "physics")
        assertTrue(cached.isSuccess)
        assertEquals("T", cached.getOrThrow().items.first().title)
    }

    @Test
    fun `cold start offline returns failure`() = runBlocking {
        val api = FakeClusterEApi().apply { mindmapsError = IOException("offline") }
        val repo = ClusterEMindmapRepository(api, signedIn(), FakeStudyCache(), json)
        assertTrue(repo.loadCatalog().isFailure)
    }

    @Test
    fun `map file returns the pre-built tree`() = runBlocking {
        val api = FakeClusterEApi()
        api.mindmapFileResponse = Response.success(
            MobileMindmapFileResponse(
                ok = true,
                data = MobileMindmapFileDto(
                    path = "p", title = "T", source = "generated",
                    root = MindmapNodeDto(id = "r", label = "Root", children = listOf(MindmapNodeDto(id = "c", label = "Child"))),
                ),
            ),
        )
        val repo = ClusterEMindmapRepository(api, signedIn(), FakeStudyCache(), json)
        val result = repo.loadMap("p")
        assertTrue(result.isSuccess)
        assertEquals("Root", result.getOrThrow().root.label)
        assertEquals(1, result.getOrThrow().root.children?.size)
    }
}

class ClusterECreditsRepositoryTest {
    private val json = Json { ignoreUnknownKeys = true; explicitNulls = false }

    @Test
    fun `signed out returns sign-in failure`() = runBlocking {
        val repo = ClusterECreditsRepository(FakeClusterEApi(), FakeSessionStore(), FakeStudyCache(), json)
        assertTrue(repo.loadCredits().isFailure)
    }

    @Test
    fun `fresh read returns info plus transactions and caches`() = runBlocking {
        val cache = FakeStudyCache()
        val api = FakeClusterEApi()
        val session = FakeSessionStore().apply { storedToken = "tok" }
        api.creditsResponse = Response.success(
            MobileCreditsResponse(
                ok = true,
                data = MobileCreditsData(info = CreditInfoDto(id = "u1", credits = 42), transactions = emptyList()),
            ),
        )
        val repo = ClusterECreditsRepository(api, session, cache, json)
        val fresh = repo.loadCredits()
        assertTrue(fresh.isSuccess)
        assertEquals(42, fresh.getOrThrow().info.credits)
        assertTrue(cache.rows.isNotEmpty())

        api.creditsError = IOException("offline")
        assertTrue(repo.loadCredits().isSuccess)
    }
}

class ClusterEUsersRepositoryTest {
    private val json = Json { ignoreUnknownKeys = true; explicitNulls = false }

    @Test
    fun `query under two characters fails without a call`() = runBlocking {
        val api = FakeClusterEApi()
        val repo = ClusterEUsersRepository(api, FakeSessionStore().apply { storedToken = "tok" }, FakeStudyCache(), json)
        assertTrue(repo.search("a").isFailure)
        assertEquals(null, api.lastUsersQuery)
    }

    @Test
    fun `fresh search returns users and offline falls back to cache`() = runBlocking {
        val cache = FakeStudyCache()
        val api = FakeClusterEApi()
        val session = FakeSessionStore().apply { storedToken = "tok" }
        api.usersResponse = Response.success(
            MobileUsersResponse(ok = true, data = MobileUsersData(users = listOf(UserSearchItemDto(id = "u1", fullName = "Asha", username = "asha")))),
        )
        val repo = ClusterEUsersRepository(api, session, cache, json)
        val fresh = repo.search("asha")
        assertTrue(fresh.isSuccess)
        assertEquals("Asha", fresh.getOrThrow().users.first().fullName)

        api.usersError = IOException("offline")
        val cached = repo.search("asha")
        assertTrue(cached.isSuccess)
        assertEquals("asha", cached.getOrThrow().users.first().username)
    }
}

class ClusterEProfileEditRepositoryTest {
    private val json = Json { ignoreUnknownKeys = true; explicitNulls = false }
    private val cacheKey = "clusterE:profile-me:v1:me"

    private fun signedIn() = FakeSessionStore().apply { storedToken = "tok" }

    @Test
    fun `avatar upload sends authenticated raw bytes and invalidates profile cache`() = runBlocking {
        val api = FakeClusterEApi()
        val cache = FakeStudyCache()
        cache.rows[cacheKey] = CacheEntry(cacheKey, "{}", 1)
        api.avatarUploadResponse = Response.success(
            ProfileImageChangeResponse(
                profile = PublicProfileDto(id = "u1", avatarUrl = "/avatar.webp"),
                byteSize = 42,
                storage = StorageInfoDto(usedBytes = 42),
            ),
        )
        val repo = ClusterEProfileEditRepository(api, signedIn(), cache, json)
        val bytes = byteArrayOf(1, 2, 3, 4)

        val result = repo.uploadImage(ProfileImageKind.AVATAR, bytes, "image/jpeg")

        assertTrue(result.isSuccess)
        assertEquals("/avatar.webp", result.getOrThrow().profile?.avatarUrl)
        assertEquals("Bearer tok", api.lastAuth)
        assertEquals(ProfileImageKind.AVATAR, api.lastUploadKind)
        assertEquals("image/jpeg", api.lastUploadBody?.contentType().toString())
        val buffer = Buffer()
        api.lastUploadBody!!.writeTo(buffer)
        assertArrayEquals(bytes, buffer.readByteArray())
        assertFalse(cache.rows.containsKey(cacheKey))
    }

    @Test
    fun `cover removal keeps the avatar slot independent`() = runBlocking {
        val api = FakeClusterEApi()
        api.removeCoverResponse = Response.success(
            ProfileImageChangeResponse(
                profile = PublicProfileDto(id = "u1", avatarUrl = "/avatar.webp", coverUrl = null),
                storage = StorageInfoDto(usedBytes = 10),
            ),
        )
        val repo = ClusterEProfileEditRepository(api, signedIn(), FakeStudyCache(), json)

        val result = repo.removeImage(ProfileImageKind.COVER)

        assertTrue(result.isSuccess)
        assertEquals(ProfileImageKind.COVER, api.lastRemovedKind)
        assertEquals("/avatar.webp", result.getOrThrow().profile?.avatarUrl)
        assertEquals(null, result.getOrThrow().profile?.coverUrl)
    }

    @Test
    fun `media write failure surfaces server message without deleting cache`() = runBlocking {
        val api = FakeClusterEApi()
        val cache = FakeStudyCache()
        cache.rows[cacheKey] = CacheEntry(cacheKey, "{}", 1)
        api.coverUploadResponse = Response.error(
            413,
            """{"error":"Storage quota exceeded"}""".toResponseBody("application/json".toMediaType()),
        )
        val repo = ClusterEProfileEditRepository(api, signedIn(), cache, json)

        val result = repo.uploadImage(ProfileImageKind.COVER, byteArrayOf(1), "image/png")

        assertTrue(result.isFailure)
        assertEquals("Storage quota exceeded", result.exceptionOrNull()?.message)
        assertTrue(cache.rows.containsKey(cacheKey))
    }

    @Test
    fun `media write cancellation propagates`() = runBlocking {
        val api = FakeClusterEApi().apply { mediaError = CancellationException("cancelled") }
        val repo = ClusterEProfileEditRepository(api, signedIn(), FakeStudyCache(), json)

        val result = runCatching { repo.removeImage(ProfileImageKind.AVATAR) }

        assertTrue(result.exceptionOrNull() is CancellationException)
    }

    @Test
    fun `signed out media write fails before calling the API`() = runBlocking {
        val api = FakeClusterEApi()
        val repo = ClusterEProfileEditRepository(api, FakeSessionStore(), FakeStudyCache(), json)

        val result = repo.uploadImage(ProfileImageKind.AVATAR, byteArrayOf(1), "image/png")

        assertTrue(result.isFailure)
        assertEquals(null, api.lastUploadKind)
    }
}