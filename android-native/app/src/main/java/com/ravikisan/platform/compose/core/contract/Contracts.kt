package com.ravikisan.platform.compose.core.contract

import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable

/**
 * Wire DTOs shared by the data layer (Agent 3) and UI fakes (Agent 4).
 * Shapes mirror the backend contract:
 * - `POST /api/auth/login`  {email,password} → {user, accessToken}
 * - `POST /api/auth/signup` {fullName,email,password} → {user, accessToken, message?}
 * - `GET  /api/auth/me` → {user}
 * - `POST /api/access-requests/fcm` {fcmToken}
 * - `DELETE /api/access-requests/fcm`
 */
@Serializable
data class UserDto(
    val id: String? = null,
    val email: String? = null,
    val fullName: String? = null,
    val role: String? = null,
    val status: String? = null,
    val tier: String? = null,
    val plan: String? = null,
    val premiumStatus: Boolean? = null,
    val credits: Int? = null,
    val creditsLimit: Int? = null,
    @SerialName("spark_balance") val sparkBalance: Int? = null,
    /** Owner-assigned badge ids (teacher/special/honorary) - drives the verified tick. */
    val assignedBadgeIds: List<String> = emptyList(),
)

@Serializable
data class LoginRequest(
    val email: String? = null,
    val password: String? = null,
    val idToken: String? = null,
    val referralCode: String? = null,
)

@Serializable
data class SignupRequest(
    val fullName: String,
    val email: String,
    val password: String? = null,
    val idToken: String? = null,
    /** Optional referral code or invite link, applied at most once per account. */
    val referralCode: String? = null,
    /** Optional unique @username handle (e.g. ravikisan01, badal67). */
    val username: String? = null,
)

@Serializable
data class AuthResponse(
    val user: UserDto? = null,
    val accessToken: String? = null,
    val message: String? = null,
    val error: String? = null,
    val code: String? = null,
)

@Serializable
data class MeResponse(val user: UserDto? = null, val error: String? = null)

/** `GET /api/profile/me` — social counts shown on the profile header. */
@Serializable
data class ProfileHubMeResponse(
    val stats: ProfileStatsDto? = null,
    val error: String? = null,
)

@Serializable
data class ForgotPasswordRequest(val email: String)

@Serializable
data class ForgotPasswordResponse(val sent: Boolean? = null, val error: String? = null)

@Serializable
data class ResetPasswordRequest(val password: String, val code: String? = null)

@Serializable
data class ResetPasswordResponse(val success: Boolean? = null, val error: String? = null)

@Serializable
data class FcmRegistrationRequest(val fcmToken: String)

@Serializable
data class AppBridgeTokenRequest(val next: String)

@Serializable
data class AppBridgeTokenResponse(
    val code: String? = null,
    val bridgeUrl: String? = null,
    val expiresInSec: Int? = null,
)

@Serializable
data class ApiError(val error: String? = null, val code: String? = null)
