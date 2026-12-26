package com.ravikisan.platform.compose.data.api

import com.ravikisan.platform.compose.core.contract.AuthResponse
import com.ravikisan.platform.compose.core.contract.ForgotPasswordRequest
import com.ravikisan.platform.compose.core.contract.LoginRequest
import com.ravikisan.platform.compose.core.contract.ResetPasswordRequest
import com.ravikisan.platform.compose.core.contract.SignupRequest
import com.ravikisan.platform.compose.core.contract.UserDto
import com.ravikisan.platform.compose.core.network.HttpException
import com.ravikisan.platform.compose.core.network.WebSessionCookieSync
import com.ravikisan.platform.compose.data.auth.FirebaseAuthBridge
import com.ravikisan.platform.compose.data.session.SessionStore
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.delay
import kotlinx.serialization.json.Json
import java.io.IOException

/**
 * Auth orchestration: signs in via Firebase Client SDK to obtain an ID token,
 * exchanges it with the backend `/api/auth/` endpoints, stores the session
 * on success, and wipes it on 401/403 (SECURITY.md: dead-token sync loops
 * must return the user to login).
 */
class AuthRepository(
    private val api: RnApi,
    private val session: SessionStore,
    private val firebaseAuth: FirebaseAuthBridge? = null,
    private val json: Json = Json { ignoreUnknownKeys = true },
) {

    sealed class Result {
        data class Success(
            val user: UserDto?,
            val message: String?,
            val pendingEmailConfirmation: Boolean = false,
        ) : Result()
        data class Failure(val message: String, val status: Int? = null) : Result()
    }

    suspend fun login(email: String, password: String): Result = try {
        val trimmedEmail = email.trim()
        val request = if (firebaseAuth != null) {
            val idToken = firebaseAuth.signInWithEmail(trimmedEmail, password)
            LoginRequest(idToken = idToken)
        } else {
            LoginRequest(email = trimmedEmail, password = password)
        }
        handleAuthResponse(api.login(request))
    } catch (e: CancellationException) {
        throw e
    } catch (e: Exception) {
        Result.Failure(friendlyAuthErrorMessage(e, isSignup = false))
    }

    /**
     * Google Sign-In: exchanges the Google ID token for a Firebase ID token
     * via [FirebaseAuthBridge], then POSTs it to /api/auth/login with a
     * bounded retry on transient Cloud Functions cold-start failures.
     */
    suspend fun googleLogin(idToken: String, referralCode: String? = null): Result = try {
        val firebaseIdToken = firebaseAuth?.signInWithGoogleIdToken(idToken) ?: idToken
        val code = referralCode?.trim()?.takeIf { it.isNotEmpty() }
        handleAuthResponse(loginWithColdStartRetry(LoginRequest(idToken = firebaseIdToken, referralCode = code)))
    } catch (e: CancellationException) {
        throw e
    } catch (e: Exception) {
        Result.Failure(friendlyAuthErrorMessage(e, isSignup = false))
    }

    /**
     * Direct Firebase ID token login (used when FirebaseAuth OAuthProvider already
     * issued the Firebase ID token for Google Sign-In).
     */
    suspend fun loginWithFirebaseIdToken(firebaseIdToken: String, referralCode: String? = null): Result = try {
        val code = referralCode?.trim()?.takeIf { it.isNotEmpty() }
        handleAuthResponse(loginWithColdStartRetry(LoginRequest(idToken = firebaseIdToken, referralCode = code)))
    } catch (e: CancellationException) {
        throw e
    } catch (e: Exception) {
        Result.Failure(friendlyAuthErrorMessage(e, isSignup = false))
    }

    private suspend fun loginWithColdStartRetry(request: LoginRequest): retrofit2.Response<AuthResponse> {
        return try {
            val first = api.login(request)
            if (first.code() in 502..504) {
                delay(800)
                api.login(request)
            } else {
                first
            }
        } catch (e: IOException) {
            delay(800)
            api.login(request)
        }
    }

    suspend fun signup(
        fullName: String,
        email: String,
        password: String,
        referralCode: String? = null,
        username: String? = null,
    ): Result {
        var createdFirebaseUser = false
        return try {
            val trimmedName = fullName.trim()
            val trimmedEmail = email.trim()
            val code = referralCode?.trim()?.takeIf { it.isNotEmpty() }
            val cleanUsername = username?.trim()?.removePrefix("@")?.lowercase()?.takeIf { it.length >= 2 }
            val fb = firebaseAuth
            val request = if (fb != null) {
                val idToken = try {
                    val createdToken = fb.signUpWithEmail(trimmedName, trimmedEmail, password)
                    createdFirebaseUser = true
                    createdToken
                } catch (e: Exception) {
                    val raw = e.message.orEmpty().lowercase()
                    val isCollision = "already in use" in raw || "email_exists" in raw
                    if (!isCollision) throw e
                    val recoveredToken = runCatching {
                        val tok = fb.signInWithEmail(trimmedEmail, password)
                        if (!fb.isCurrentUserEmailVerified()) {
                            tok
                        } else {
                            fb.signOut()
                            null
                        }
                    }.getOrNull()
                    recoveredToken ?: throw e
                }
                SignupRequest(
                    fullName = trimmedName,
                    email = trimmedEmail,
                    idToken = idToken,
                    referralCode = code,
                    username = cleanUsername,
                )
            } else {
                SignupRequest(
                    fullName = trimmedName,
                    email = trimmedEmail,
                    password = password,
                    referralCode = code,
                    username = cleanUsername,
                )
            }
            val result = handleAuthResponse(api.signup(request), isSignup = true)
            if (result is Result.Success && result.pendingEmailConfirmation) {
                firebaseAuth?.signOut()
            } else if (result is Result.Failure && createdFirebaseUser) {
                runCatching { firebaseAuth?.deleteCurrentUser() }
            }
            result
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            if (createdFirebaseUser) {
                runCatching { firebaseAuth?.deleteCurrentUser() }
            }
            Result.Failure(friendlyAuthErrorMessage(e, isSignup = true))
        }
    }

    /** Validate (and refresh via Firebase SDK when active) the stored token against /api/auth/me; wipe on auth errors. */
    suspend fun refreshMe(): Result = try {
        val freshFirebaseToken = firebaseAuth?.currentFreshIdToken()
        if (!freshFirebaseToken.isNullOrBlank()) {
            session.setAccessToken(freshFirebaseToken)
        }
        val activeToken = freshFirebaseToken ?: session.getAccessToken()
        val response = api.me(activeToken?.let { "Bearer $it" })
        if (response.isSuccessful) {
            val user = response.body()?.user
            if (user != null) session.setUser(user)
            Result.Success(user, null)
        } else {
            val status = response.code()
            if (status == 401 || status == 403) session.clear()
            Result.Failure(errorBodyMessage(response), status)
        }
    } catch (e: CancellationException) {
        throw e
    } catch (e: Exception) {
        Result.Failure(HttpException.truncate(e.message ?: "Network error"))
    }

    /**
     * Request a reset email. Like the web, always through the backend: the
     * server answers 404 only for addresses with no registered account.
     */
    suspend fun forgotPassword(email: String): Result = try {
        val trimmedEmail = email.trim()
        val response = api.forgotPassword(ForgotPasswordRequest(trimmedEmail))
        if (response.isSuccessful) {
            Result.Success(null, response.body()?.error)
        } else if (response.code() >= 500 && firebaseAuth != null) {
            firebaseAuth.sendPasswordResetEmail(trimmedEmail)
            Result.Success(null, null)
        } else {
            Result.Failure(errorBodyMessage(response), response.code())
        }
    } catch (e: CancellationException) {
        throw e
    } catch (e: Exception) {
        Result.Failure(HttpException.truncate(e.message ?: "Network error"))
    }

    /**
     * Complete a reset. Firebase links carry `oobCode` and finish through the
     * client SDK (the backend refuses reset-password in Firebase mode); Supabase
     * PKCE links carry `code` and finish through the backend.
     */
    suspend fun resetPassword(password: String, code: String?, oobCode: String?): Result = try {
        if (firebaseAuth != null && !oobCode.isNullOrBlank()) {
            firebaseAuth.confirmPasswordReset(oobCode, password)
            Result.Success(null, null)
        } else {
            val response = api.resetPassword(ResetPasswordRequest(password = password, code = code))
            if (response.isSuccessful) {
                Result.Success(null, response.body()?.error)
            } else {
                Result.Failure(errorBodyMessage(response), response.code())
            }
        }
    } catch (e: CancellationException) {
        throw e
    } catch (e: Exception) {
        Result.Failure(HttpException.truncate(e.message ?: "Network error"))
    }

    fun currentUser(): UserDto? = session.getUser()

    fun signOut() {
        firebaseAuth?.signOut()
        session.clear()
        WebSessionCookieSync.clearCookie()
    }

    private suspend fun handleAuthResponse(
        response: retrofit2.Response<AuthResponse>,
        isSignup: Boolean = false,
    ): Result {
        val status = response.code()
        if (status == 401 || status == 403) {
            session.clear()
            WebSessionCookieSync.clearCookie()
        }
        if (!response.isSuccessful) {
            return Result.Failure(errorBodyMessage(response), status)
        }
        val body = response.body() ?: return Result.Failure("Empty response", status)
        val token = body.accessToken
        if (token.isNullOrBlank()) {
            if (isSignup && (status == 202 || body.code == "EMAIL_CONFIRMATION_REQUIRED")) {
                return Result.Success(
                    user = null,
                    message = body.message ?: "Check your email to confirm your account before logging in.",
                    pendingEmailConfirmation = true,
                )
            }
            // 202-style "needs email confirmation" or gated account — no session stored.
            return Result.Failure(body.message ?: body.error ?: "Sign-in incomplete", status)
        }
        session.setAccessToken(token)
        body.user?.let { session.setUser(it) }
        val tier = body.user?.let {
            WebSessionCookieSync.tierOf(it.role, it.plan, it.premiumStatus)
        }
        WebSessionCookieSync.clearCookie()
        WebSessionCookieSync.writeCookie(token, tier)
        return Result.Success(body.user, body.message)
    }

    private fun friendlyAuthErrorMessage(error: Throwable, isSignup: Boolean): String {
        val raw = error.message.orEmpty().lowercase()
        return when {
            "already in use" in raw || "email_exists" in raw ->
                "An account with this email already exists. Log in with your password, use Continue with Google, or tap Forgot Password."
            !isSignup && (
                "supplied auth credential is incorrect" in raw ||
                    "invalid_login_credentials" in raw ||
                    "password is invalid" in raw ||
                    "wrong password" in raw
                ) ->
                "Wrong email or password. If you signed up with Google, tap Continue with Google — or use Forgot Password to set a password."
            "no user record" in raw || "user_not_found" in raw ->
                "No account found with this email. Tap Create Account to sign up."
            "weak_password" in raw || "at least 6 characters" in raw ->
                "Password is too weak. Use at least 8 characters with letters and numbers."
            else -> HttpException.truncate(error.message ?: "Network error")
        }
    }

    /** Permanently deletes the signed-in user's account and clears local session state. */
    suspend fun deleteAccount(): Result = try {
        val token = session.getAccessToken()
            ?: return Result.Failure("Not signed in", 401)
        val resp = api.deleteAccount("Bearer $token")
        if (!resp.isSuccessful) {
            val status = resp.code()
            if (status == 401) {
                session.clear()
                WebSessionCookieSync.clearCookie()
            }
            Result.Failure(errorBodyMessage(resp), status)
        } else {
            session.clear()
            WebSessionCookieSync.clearCookie()
            firebaseAuth?.signOut()
            Result.Success(
                user = null,
                // deleteAccount returns Response<Unit>-style bodies on some
                // deployments; never assume a `message` field exists.
                message = "Account permanently deleted.",
            )
        }
    } catch (e: CancellationException) {
        throw e
    } catch (e: Exception) {
        Result.Failure(HttpException.truncate(e.message ?: "Failed to delete account"))
    }

    private fun errorBodyMessage(response: retrofit2.Response<*>): String {
        val raw = runCatching { response.errorBody()?.string() }.getOrNull()
        val parsed = raw?.let { runCatching { json.decodeFromString<AuthResponse>(it) }.getOrNull() }
        val message = parsed?.error ?: raw?.take(300) ?: "HTTP ${response.code()}"
        return HttpException.truncate(message)
    }
}
