package com.ravikisan.platform.compose.data

import com.ravikisan.platform.compose.core.contract.FollowToggleResponse
import com.ravikisan.platform.compose.core.contract.MobileCreditsResponse
import com.ravikisan.platform.compose.core.contract.MobileMindmapFileResponse
import com.ravikisan.platform.compose.core.contract.MobileMindmapsResponse
import com.ravikisan.platform.compose.core.contract.MobileUsersResponse
import com.ravikisan.platform.compose.core.contract.ProfileImageChangeResponse
import com.ravikisan.platform.compose.core.contract.ProfileImageKind
import com.ravikisan.platform.compose.core.contract.ProfileMeResponse
import com.ravikisan.platform.compose.core.contract.ProfileUpdateRequest
import com.ravikisan.platform.compose.core.contract.ProfileUpdateResponse
import com.ravikisan.platform.compose.core.contract.PublicProfilePostsResponse
import com.ravikisan.platform.compose.core.contract.PublicProfileResponse
import com.ravikisan.platform.compose.core.contract.UsernameCheckResponse
import com.ravikisan.platform.compose.data.api.ClusterEApi
import okhttp3.RequestBody
import retrofit2.Response

/**
 * Scriptable [ClusterEApi] fake for the Wave 3 cluster E JVM tests. Records the
 * last query/path/body/auth and replays a queued [Response] or throws.
 */
open class FakeClusterEApi : ClusterEApi {

    var mindmapsResponse: Response<MobileMindmapsResponse>? = null
    var mindmapsError: Throwable? = null
    var mindmapFileResponse: Response<MobileMindmapFileResponse>? = null
    var mindmapFileError: Throwable? = null
    var creditsResponse: Response<MobileCreditsResponse>? = null
    var creditsError: Throwable? = null
    var usersResponse: Response<MobileUsersResponse>? = null
    var usersError: Throwable? = null
    var profileMeResponse: Response<ProfileMeResponse>? = null
    var profileMeError: Throwable? = null
    var updateResponse: Response<ProfileUpdateResponse>? = null
    var updateError: Throwable? = null
    var usernameResponse: Response<UsernameCheckResponse>? = null
    var avatarUploadResponse: Response<ProfileImageChangeResponse>? = null
    var coverUploadResponse: Response<ProfileImageChangeResponse>? = null
    var removeAvatarResponse: Response<ProfileImageChangeResponse>? = null
    var removeCoverResponse: Response<ProfileImageChangeResponse>? = null
    var mediaError: Throwable? = null

    var lastMindmapQuery: String? = null
    var lastMindmapPath: String? = null
    var lastUsersQuery: String? = null
    var lastUpdateBody: ProfileUpdateRequest? = null
    var lastUploadKind: ProfileImageKind? = null
    var lastUploadBody: RequestBody? = null
    var lastRemovedKind: ProfileImageKind? = null
    var lastAuth: String? = null

    override suspend fun mobileMindmaps(
        classDir: String?, subject: String?, unit: String?, limit: Int?, cursor: String?, authorization: String?,
    ): Response<MobileMindmapsResponse> {
        lastAuth = authorization
        lastMindmapQuery = "class=$classDir subject=$subject unit=$unit cursor=$cursor"
        mindmapsError?.let { throw it }
        return mindmapsResponse ?: Response.success(MobileMindmapsResponse())
    }

    override suspend fun mobileMindmapFile(path: String, authorization: String?): Response<MobileMindmapFileResponse> {
        lastAuth = authorization
        lastMindmapPath = path
        mindmapFileError?.let { throw it }
        return mindmapFileResponse ?: Response.success(MobileMindmapFileResponse())
    }

    override suspend fun mobileCredits(authorization: String?): Response<MobileCreditsResponse> {
        lastAuth = authorization
        creditsError?.let { throw it }
        return creditsResponse ?: Response.success(MobileCreditsResponse())
    }

    override suspend fun mobileUsers(query: String, authorization: String?): Response<MobileUsersResponse> {
        lastAuth = authorization
        lastUsersQuery = query
        usersError?.let { throw it }
        return usersResponse ?: Response.success(MobileUsersResponse())
    }

    override suspend fun profileMe(authorization: String?): Response<ProfileMeResponse> {
        lastAuth = authorization
        profileMeError?.let { throw it }
        return profileMeResponse ?: Response.success(ProfileMeResponse())
    }

    override suspend fun updateProfileMe(body: ProfileUpdateRequest, authorization: String?): Response<ProfileUpdateResponse> {
        lastAuth = authorization
        lastUpdateBody = body
        updateError?.let { throw it }
        return updateResponse ?: Response.success(ProfileUpdateResponse())
    }

    override suspend fun uploadAvatar(body: RequestBody, authorization: String?): Response<ProfileImageChangeResponse> {
        lastAuth = authorization
        lastUploadKind = ProfileImageKind.AVATAR
        lastUploadBody = body
        mediaError?.let { throw it }
        return avatarUploadResponse ?: Response.success(ProfileImageChangeResponse())
    }

    override suspend fun uploadCover(body: RequestBody, authorization: String?): Response<ProfileImageChangeResponse> {
        lastAuth = authorization
        lastUploadKind = ProfileImageKind.COVER
        lastUploadBody = body
        mediaError?.let { throw it }
        return coverUploadResponse ?: Response.success(ProfileImageChangeResponse())
    }

    override suspend fun removeAvatar(authorization: String?): Response<ProfileImageChangeResponse> {
        lastAuth = authorization
        lastRemovedKind = ProfileImageKind.AVATAR
        mediaError?.let { throw it }
        return removeAvatarResponse ?: Response.success(ProfileImageChangeResponse())
    }

    override suspend fun removeCover(authorization: String?): Response<ProfileImageChangeResponse> {
        lastAuth = authorization
        lastRemovedKind = ProfileImageKind.COVER
        mediaError?.let { throw it }
        return removeCoverResponse ?: Response.success(ProfileImageChangeResponse())
    }

    override suspend fun usernameCheck(username: String, authorization: String?): Response<UsernameCheckResponse> {
        lastAuth = authorization
        return usernameResponse ?: Response.success(UsernameCheckResponse(available = true, reason = "ok"))
    }

    override suspend fun publicProfile(username: String, authorization: String?): Response<PublicProfileResponse> {
        lastAuth = authorization
        return Response.success(PublicProfileResponse())
    }

    override suspend fun publicProfilePosts(username: String, authorization: String?): Response<PublicProfilePostsResponse> {
        lastAuth = authorization
        return Response.success(PublicProfilePostsResponse())
    }

    override suspend fun followUser(username: String, authorization: String?): Response<FollowToggleResponse> {
        lastAuth = authorization
        return Response.success(FollowToggleResponse(ok = true, following = true))
    }

    override suspend fun unfollowUser(username: String, authorization: String?): Response<FollowToggleResponse> {
        lastAuth = authorization
        return Response.success(FollowToggleResponse(ok = true, following = false))
    }
}