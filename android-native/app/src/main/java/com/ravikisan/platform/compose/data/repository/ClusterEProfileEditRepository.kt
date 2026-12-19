package com.ravikisan.platform.compose.data.repository

import com.ravikisan.platform.compose.core.contract.ApiError
import com.ravikisan.platform.compose.core.contract.ProfileImageChangeResponse
import com.ravikisan.platform.compose.core.contract.ProfileImageKind
import com.ravikisan.platform.compose.core.contract.ProfileMeResponse
import com.ravikisan.platform.compose.core.contract.ProfileUpdateRequest
import com.ravikisan.platform.compose.core.contract.PublicProfileDto
import com.ravikisan.platform.compose.core.contract.UsernameCheckResponse
import com.ravikisan.platform.compose.data.api.ClusterEApi
import com.ravikisan.platform.compose.data.session.SessionStore
import kotlinx.coroutines.CancellationException
import kotlinx.serialization.json.Json
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.MediaType.Companion.toMediaTypeOrNull
import okhttp3.RequestBody.Companion.toRequestBody
import retrofit2.Response
import javax.inject.Inject
import javax.inject.Singleton

/**
 * Edit-profile data source for the native /profile/edit screen (Wave 3 cluster
 * E). REUSES the website's EXISTING profile read/write and raw-binary media
 * routes; no new backend endpoint. The live /profile screen is untouched.
 *
 * Member-gated. The profile read follows the offline-tolerance contract; writes
 * never fall back to cache and surface the server's message.
 */
@Singleton
class ClusterEProfileEditRepository @Inject constructor(
    private val api: ClusterEApi,
    private val session: SessionStore,
    @AccountScopedCache cache: StudyCache,
    json: Json,
) : ClusterEBaseRepository(cache, json) {

    private fun profileCacheKey(): String = "clusterE:profile-me:v1:${session.getUser()?.id ?: "me"}"

    private suspend fun freshAuth(): String? =
        bearer(com.ravikisan.platform.compose.core.network.FreshTokenResolver.resolveAsync(session))

    suspend fun loadProfile(): Result<ProfileMeResponse> {
        val auth = freshAuth()
            ?: return Result.failure(Exception("Sign in to edit your profile."))
        return fetchCached(
            cacheKey = profileCacheKey(),
            serializer = ProfileMeResponse.serializer(),
            call = { api.profileMe(authorization = auth) },
            extract = { it as? ProfileMeResponse },
        )
    }

    suspend fun save(request: ProfileUpdateRequest): Result<PublicProfileDto> {
        val auth = freshAuth()
            ?: return Result.failure(Exception("Sign in to edit your profile."))
        return try {
            val response = api.updateProfileMe(request, authorization = auth)
            if (response.isSuccessful) {
                val profile = response.body()?.profile
                if (profile != null) {
                    session.getUser()?.let { session.setUser(it.copy(fullName = profile.fullName)) }
                    invalidate(profileCacheKey())
                    Result.success(profile)
                } else {
                    Result.failure(Exception("Save failed"))
                }
            } else {
                Result.failure(Exception(errorMessage(response.errorBody()?.string()) ?: "Save failed"))
            }
        } catch (cancelled: CancellationException) {
            throw cancelled
        } catch (_: Exception) {
            Result.failure(Exception("Save failed"))
        }
    }

    suspend fun uploadImage(
        kind: ProfileImageKind,
        bytes: ByteArray,
        contentType: String,
    ): Result<ProfileImageChangeResponse> {
        val auth = freshAuth()
            ?: return Result.failure(Exception("Sign in to edit your profile."))
        val body = bytes.toRequestBody(contentType.toMediaTypeOrNull() ?: "application/octet-stream".toMediaType())
        return try {
            val response = when (kind) {
                ProfileImageKind.AVATAR -> api.uploadAvatar(body, authorization = auth)
                ProfileImageKind.COVER -> api.uploadCover(body, authorization = auth)
            }
            imageChangeResult(response, "Could not update the ${kind.name.lowercase()} image.")
        } catch (cancelled: CancellationException) {
            throw cancelled
        } catch (_: Exception) {
            Result.failure(Exception("Could not update the ${kind.name.lowercase()} image."))
        }
    }

    suspend fun removeImage(kind: ProfileImageKind): Result<ProfileImageChangeResponse> {
        val auth = freshAuth()
            ?: return Result.failure(Exception("Sign in to edit your profile."))
        return try {
            val response = when (kind) {
                ProfileImageKind.AVATAR -> api.removeAvatar(authorization = auth)
                ProfileImageKind.COVER -> api.removeCover(authorization = auth)
            }
            imageChangeResult(response, "Could not remove the ${kind.name.lowercase()} image.")
        } catch (cancelled: CancellationException) {
            throw cancelled
        } catch (_: Exception) {
            Result.failure(Exception("Could not remove the ${kind.name.lowercase()} image."))
        }
    }

    private suspend fun imageChangeResult(
        response: Response<ProfileImageChangeResponse>,
        fallback: String,
    ): Result<ProfileImageChangeResponse> {
        if (!response.isSuccessful) {
            return Result.failure(Exception(errorMessage(response.errorBody()?.string()) ?: fallback))
        }
        val result = response.body()
        if (result?.profile == null) return Result.failure(Exception(fallback))
        invalidate(profileCacheKey())
        return Result.success(result)
    }

    suspend fun checkUsername(username: String): Result<UsernameCheckResponse> {
        val auth = freshAuth()
            ?: return Result.failure(Exception("Sign in to edit your profile."))
        return try {
            val response = api.usernameCheck(username.trim().lowercase(), authorization = auth)
            val body = response.body()
            if (response.isSuccessful && body != null) Result.success(body)
            else Result.failure(Exception("Could not check username"))
        } catch (cancelled: CancellationException) {
            throw cancelled
        } catch (_: Exception) {
            Result.failure(Exception("Could not check username"))
        }
    }

    private suspend fun invalidate(key: String) {
        try {
            cache.delete(key)
        } catch (cancelled: CancellationException) {
            throw cancelled
        } catch (_: Exception) {
            // Cache invalidation is best-effort after a successful write.
        }
    }

    private fun errorMessage(raw: String?): String? {
        if (raw.isNullOrBlank()) return null
        return runCatching { json.decodeFromString(ApiError.serializer(), raw).error }.getOrNull()
    }
}