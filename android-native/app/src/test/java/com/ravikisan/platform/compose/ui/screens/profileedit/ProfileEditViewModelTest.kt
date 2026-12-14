package com.ravikisan.platform.compose.ui.screens.profileedit

import com.ravikisan.platform.compose.MainDispatcherRule
import com.ravikisan.platform.compose.core.contract.ProfileImageChangeResponse
import com.ravikisan.platform.compose.core.contract.ProfileImageKind
import com.ravikisan.platform.compose.core.contract.ProfileMeResponse
import com.ravikisan.platform.compose.core.contract.ProfileUpdateRequest
import com.ravikisan.platform.compose.core.contract.ProfileUpdateResponse
import com.ravikisan.platform.compose.core.contract.PublicProfileDto
import com.ravikisan.platform.compose.core.contract.StorageInfoDto
import com.ravikisan.platform.compose.core.contract.UserDto
import com.ravikisan.platform.compose.data.FakeClusterEApi
import com.ravikisan.platform.compose.data.FakeSessionStore
import com.ravikisan.platform.compose.data.FakeStudyCache
import com.ravikisan.platform.compose.data.repository.ClusterEProfileEditRepository
import kotlinx.coroutines.CompletableDeferred
import kotlinx.coroutines.runBlocking
import kotlinx.serialization.json.Json
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import retrofit2.Response

class ProfileEditViewModelTest {
    @get:Rule val mainDispatcherRule = MainDispatcherRule()

    private fun vm(api: FakeClusterEApi): ProfileEditViewModel {
        if (api.profileMeResponse == null) {
            api.profileMeResponse = Response.success(
                ProfileMeResponse(
                    profile = PublicProfileDto(id = "u1", fullName = "Asha"),
                    storage = StorageInfoDto(usedBytes = 10),
                ),
            )
        }
        val session = FakeSessionStore().apply {
            storedToken = "tok"
            storedUser = UserDto(id = "u1")
        }
        return ProfileEditViewModel(
            ClusterEProfileEditRepository(api, session, FakeStudyCache(), Json),
            session,
        )
    }

    @Test
    fun `avatar upload updates preview and storage without changing cover`() {
        val api = FakeClusterEApi().apply {
            profileMeResponse = Response.success(
                ProfileMeResponse(
                    profile = PublicProfileDto(id = "u1", fullName = "Asha", coverUrl = "/cover.webp"),
                    storage = StorageInfoDto(usedBytes = 10),
                ),
            )
            avatarUploadResponse = Response.success(
                ProfileImageChangeResponse(
                    profile = PublicProfileDto(
                        id = "u1",
                        fullName = "Asha",
                        avatarUrl = "/avatar.webp",
                        coverUrl = "/cover.webp",
                    ),
                    storage = StorageInfoDto(usedBytes = 42),
                ),
            )
        }
        val viewModel = vm(api)

        viewModel.uploadImage(ProfileImageKind.AVATAR, byteArrayOf(1, 2), "image/png")

        assertEquals("/avatar.webp", viewModel.state.value.avatarUrl)
        assertEquals("/cover.webp", viewModel.state.value.coverUrl)
        assertEquals(42L, viewModel.state.value.storage?.usedBytes)
        assertEquals("Profile picture updated.", viewModel.state.value.message)
        assertNull(viewModel.state.value.uploadingKind)
    }

    @Test
    fun `cover removal preserves avatar and clears busy state`() {
        val api = FakeClusterEApi().apply {
            profileMeResponse = Response.success(
                ProfileMeResponse(
                    profile = PublicProfileDto(
                        id = "u1",
                        avatarUrl = "/avatar.webp",
                        coverUrl = "/cover.webp",
                    ),
                ),
            )
            removeCoverResponse = Response.success(
                ProfileImageChangeResponse(
                    profile = PublicProfileDto(id = "u1", avatarUrl = "/avatar.webp", coverUrl = null),
                    storage = StorageInfoDto(usedBytes = 10),
                ),
            )
        }
        val viewModel = vm(api)

        viewModel.removeImage(ProfileImageKind.COVER)

        assertEquals("/avatar.webp", viewModel.state.value.avatarUrl)
        assertNull(viewModel.state.value.coverUrl)
        assertEquals("Cover image removed.", viewModel.state.value.message)
        assertNull(viewModel.state.value.uploadingKind)
    }

    @Test
    fun `empty oversized and non-image inputs never reach the API`() {
        val api = FakeClusterEApi()
        val viewModel = vm(api)

        viewModel.uploadImage(ProfileImageKind.AVATAR, byteArrayOf(), "image/png")
        assertEquals("The selected image is empty.", viewModel.state.value.message)
        viewModel.uploadImage(ProfileImageKind.AVATAR, ByteArray(25 * 1024 * 1024 + 1), "image/png")
        assertEquals("Image size must be under 25 MB.", viewModel.state.value.message)
        viewModel.uploadImage(ProfileImageKind.AVATAR, byteArrayOf(1), "text/plain")
        assertEquals("Only image files are supported.", viewModel.state.value.message)

        assertNull(api.lastUploadKind)
        assertNull(viewModel.state.value.uploadingKind)
    }

    @Test
    fun `media failure preserves previous preview and exposes message`() {
        val api = FakeClusterEApi().apply {
            profileMeResponse = Response.success(
                ProfileMeResponse(profile = PublicProfileDto(id = "u1", avatarUrl = "/old.webp")),
            )
            avatarUploadResponse = Response.success(ProfileImageChangeResponse(profile = null))
        }
        val viewModel = vm(api)

        viewModel.uploadImage(ProfileImageKind.AVATAR, byteArrayOf(1), "image/png")

        assertEquals("/old.webp", viewModel.state.value.avatarUrl)
        assertEquals("Could not update the avatar image.", viewModel.state.value.message)
        assertNull(viewModel.state.value.uploadingKind)
        assertFalse(viewModel.state.value.dirty)
    }

    @Test
    fun `text save blocks media writes until the save completes`() = runBlocking {
        val gate = CompletableDeferred<Unit>()
        val api = object : FakeClusterEApi() {
            override suspend fun updateProfileMe(
                body: ProfileUpdateRequest,
                authorization: String?,
            ): Response<ProfileUpdateResponse> {
                gate.await()
                return Response.success(ProfileUpdateResponse(profile = PublicProfileDto(id = "u1", fullName = "Asha")))
            }
        }
        val viewModel = vm(api)
        viewModel.onFieldChange("fullName", "Asha Sharma")
        viewModel.save()
        assertTrue(viewModel.state.value.saving)

        viewModel.uploadImage(ProfileImageKind.AVATAR, byteArrayOf(1), "image/png")
        viewModel.removeImage(ProfileImageKind.COVER)

        assertNull(api.lastUploadKind)
        assertNull(api.lastRemovedKind)
        gate.complete(Unit)
        assertFalse(viewModel.state.value.saving)
    }

    @Test
    fun `media upload blocks text save until the upload completes`() = runBlocking {
        val gate = CompletableDeferred<Unit>()
        var saveCalls = 0
        val api = object : FakeClusterEApi() {
            override suspend fun uploadAvatar(
                body: okhttp3.RequestBody,
                authorization: String?,
            ): Response<ProfileImageChangeResponse> {
                gate.await()
                return Response.success(ProfileImageChangeResponse(profile = PublicProfileDto(id = "u1", avatarUrl = "/new.webp")))
            }

            override suspend fun updateProfileMe(
                body: ProfileUpdateRequest,
                authorization: String?,
            ): Response<ProfileUpdateResponse> {
                saveCalls++
                return Response.success(ProfileUpdateResponse(profile = PublicProfileDto(id = "u1")))
            }
        }
        val viewModel = vm(api)
        viewModel.onFieldChange("fullName", "Asha Sharma")
        viewModel.uploadImage(ProfileImageKind.AVATAR, byteArrayOf(1), "image/png")
        assertEquals(ProfileImageKind.AVATAR, viewModel.state.value.uploadingKind)

        viewModel.save()

        assertEquals(0, saveCalls)
        gate.complete(Unit)
        assertNull(viewModel.state.value.uploadingKind)
    }

    @Test
    fun `image at exactly eight megabytes is accepted`() {
        val api = FakeClusterEApi().apply {
            avatarUploadResponse = Response.success(
                ProfileImageChangeResponse(profile = PublicProfileDto(id = "u1", avatarUrl = "/new.webp")),
            )
        }
        val viewModel = vm(api)

        viewModel.uploadImage(ProfileImageKind.AVATAR, ByteArray(25 * 1024 * 1024), "application/octet-stream")

        assertEquals(ProfileImageKind.AVATAR, api.lastUploadKind)
        assertEquals("/new.webp", viewModel.state.value.avatarUrl)
        assertTrue(viewModel.state.value.message == "Profile picture updated.")
    }
}
