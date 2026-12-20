package com.ravikisan.platform.compose.data.auth

import android.app.Activity
import android.content.Context
import android.content.Intent
import androidx.credentials.ClearCredentialStateRequest
import androidx.credentials.CredentialManager
import androidx.credentials.CustomCredential
import androidx.credentials.GetCredentialRequest
import androidx.credentials.exceptions.GetCredentialCancellationException
import androidx.credentials.exceptions.GetCredentialException
import androidx.credentials.exceptions.NoCredentialException
import com.google.android.gms.auth.api.signin.GoogleSignIn
import com.google.android.gms.auth.api.signin.GoogleSignInAccount
import com.google.android.gms.auth.api.signin.GoogleSignInClient
import com.google.android.gms.auth.api.signin.GoogleSignInOptions
import com.google.android.gms.common.ConnectionResult
import com.google.android.gms.common.GoogleApiAvailability
import com.google.android.gms.common.api.ApiException
import com.google.android.gms.common.api.CommonStatusCodes
import com.google.android.gms.tasks.Task
import com.google.android.libraries.identity.googleid.GetGoogleIdOption
import com.google.android.libraries.identity.googleid.GetSignInWithGoogleOption
import com.google.android.libraries.identity.googleid.GoogleIdTokenCredential
import com.google.android.libraries.identity.googleid.GoogleIdTokenParsingException
import com.google.firebase.FirebaseApp
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.auth.FirebaseAuthUserCollisionException
import com.google.firebase.auth.OAuthProvider
import com.ravikisan.platform.compose.BuildConfig
import com.ravikisan.platform.compose.R
import com.ravikisan.platform.compose.core.safeCoroutineExceptionHandler
import dagger.hilt.android.qualifiers.ApplicationContext
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.launch
import kotlinx.coroutines.suspendCancellableCoroutine
import kotlinx.coroutines.withTimeoutOrNull
import javax.inject.Inject
import javax.inject.Singleton
import kotlin.coroutines.resume
import kotlin.coroutines.resumeWithException

/**
 * Manages native Google Sign-In across a 3-tier resilient pipeline:
 *
 * 1. Primary: Android Jetpack [CredentialManager] with [GetSignInWithGoogleOption]
 *    using `default_web_client_id`.
 * 2. Fallback A: Legacy Google Play Services [GoogleSignInClient] intent.
 * 3. Fallback B: Firebase Auth native [OAuthProvider] (`google.com`) over Custom Tabs,
 *    which succeeds using the shared Firebase project (`rn01-af00b`) even when an
 *    unregistered Play App Signing SHA-1 or outdated Play Services causes Tier 1/2
 *    to return `DEVELOPER_ERROR` / `SIGN_IN_FAILED`.
 */
@Singleton
@Suppress("DEPRECATION")
class GoogleSignInManager @Inject constructor(
    @ApplicationContext private val context: Context,
) {

    private val webClientId: String by lazy {
        runCatching { context.getString(R.string.default_web_client_id) }
            .getOrNull()
            ?.trim()
            .orEmpty()
    }

    private val googleSignInClient: GoogleSignInClient? by lazy {
        if (webClientId.isBlank()) return@lazy null
        runCatching {
            val gso = GoogleSignInOptions.Builder(GoogleSignInOptions.DEFAULT_SIGN_IN)
                .requestIdToken(webClientId)
                .requestEmail()
                .build()
            GoogleSignIn.getClient(context, gso)
        }.getOrNull()
    }

    fun isGooglePlayServicesAvailable(): Boolean {
        val availability = GoogleApiAvailability.getInstance()
        val resultCode = availability.isGooglePlayServicesAvailable(context)
        return resultCode == ConnectionResult.SUCCESS
    }

    /**
     * Debug builds are signed with ephemeral CI/local debug keystores whose SHA-1
     * is not registered in `google-services.json`, causing Tier 1/2 Play Services
     * Google Sign-In to fail with DEVELOPER_ERROR or silently dismiss. Prefer
     * Firebase Auth's web OAuth provider (Custom Tabs) which authenticates via
     * the shared web client (`client_type: 3`).
     */
    fun shouldPreferFirebaseWebOAuth(): Boolean =
        BuildConfig.DEBUG || webClientId.isBlank() || !isGooglePlayServicesAvailable()

    /**
     * Tier 1: Jetpack Credential Manager Google Sign-In sheet.
     * Tries [GetGoogleIdOption] first for saved device Google accounts, then
     * falls back to [GetSignInWithGoogleOption] explicit account picker.
     */
    suspend fun signInWithCredentialManager(activity: Activity): GoogleSignInResult {
        if (webClientId.isBlank()) {
            return GoogleSignInResult.FallbackNeeded("Missing default_web_client_id")
        }
        return try {
            val credentialManager = CredentialManager.create(activity)
            val googleIdOption = GetGoogleIdOption.Builder()
                .setFilterByAuthorizedAccounts(false)
                .setServerClientId(webClientId)
                .setAutoSelectEnabled(false)
                .build()

            when (val firstPass = requestCredential(activity, credentialManager, googleIdOption)) {
                is GoogleSignInResult.Success,
                GoogleSignInResult.Cancelled,
                is GoogleSignInResult.Error -> firstPass
                is GoogleSignInResult.FallbackNeeded -> {
                    val explicitOption = GetSignInWithGoogleOption.Builder(webClientId).build()
                    requestCredential(activity, credentialManager, explicitOption)
                }
            }
        } catch (e: Exception) {
            GoogleSignInResult.FallbackNeeded(e.message ?: "Credential Manager failed")
        }
    }

    private suspend fun requestCredential(
        activity: Activity,
        credentialManager: CredentialManager,
        option: androidx.credentials.CredentialOption,
    ): GoogleSignInResult {
        val startedAtMs = System.currentTimeMillis()
        return try {
            val request = GetCredentialRequest.Builder()
                .addCredentialOption(option)
                .build()
            val result = credentialManager.getCredential(
                context = activity,
                request = request,
            )
            val credential = result.credential
            if (credential is CustomCredential &&
                credential.type == GoogleIdTokenCredential.TYPE_GOOGLE_ID_TOKEN_CREDENTIAL
            ) {
                val googleIdToken = GoogleIdTokenCredential.createFrom(credential.data)
                if (googleIdToken.idToken.isNotBlank()) {
                    GoogleSignInResult.Success(
                        idToken = googleIdToken.idToken,
                        email = googleIdToken.id,
                        isFirebaseIdToken = false,
                    )
                } else {
                    GoogleSignInResult.FallbackNeeded("Empty Google ID token")
                }
            } else {
                GoogleSignInResult.FallbackNeeded("Unexpected credential type: ${credential.type}")
            }
        } catch (_: GetCredentialCancellationException) {
            val elapsedMs = System.currentTimeMillis() - startedAtMs
            if (elapsedMs < INSTANT_CANCEL_THRESHOLD_MS) {
                GoogleSignInResult.FallbackNeeded("Credential Manager dismissed immediately")
            } else {
                GoogleSignInResult.Cancelled
            }
        } catch (e: NoCredentialException) {
            GoogleSignInResult.FallbackNeeded(e.message ?: "No Credential Manager Google credential")
        } catch (e: GetCredentialException) {
            GoogleSignInResult.FallbackNeeded(e.message ?: "Credential Manager unavailable")
        } catch (e: GoogleIdTokenParsingException) {
            GoogleSignInResult.FallbackNeeded(e.message ?: "Could not parse Google ID token")
        } catch (e: Exception) {
            GoogleSignInResult.FallbackNeeded(e.message ?: "Credential Manager failed")
        }
    }

    fun getSignInIntent(): Intent? = googleSignInClient?.signInIntent

    /**
     * Tier 2 helper: clears any stale failed GMS Sign-In state so the chooser
     * starts cleanly before returning the sign-in intent (or null to skip
     * directly to Tier 3 Firebase OAuth when GMS isn't configured).
     */
    suspend fun prepareLegacySignInIntent(): Intent? {
        val client = googleSignInClient ?: return null
        withTimeoutOrNull(2_000L) {
            runCatching { client.signOut().awaitOAuthTask() }
        }
        return runCatching { client.signInIntent }.getOrNull()
    }

    fun handleSignInResult(data: Intent?): GoogleSignInResult {
        val task = GoogleSignIn.getSignedInAccountFromIntent(data)
        return try {
            val account: GoogleSignInAccount = task.getResult(ApiException::class.java)
            val idToken = account.idToken
            if (!idToken.isNullOrBlank()) {
                GoogleSignInResult.Success(
                    idToken = idToken,
                    email = account.email,
                    isFirebaseIdToken = false,
                )
            } else {
                GoogleSignInResult.FallbackNeeded("No ID token received from Google Play Services")
            }
        } catch (e: ApiException) {
            mapGoogleApiStatusCode(e.statusCode)
        } catch (e: Exception) {
            GoogleSignInResult.FallbackNeeded(e.message ?: "Google Play Sign-In failed")
        }
    }

    /**
     * Tier 3 recovery: consumes any pending Firebase OAuth result if Android
     * recreated the Activity while Chrome Custom Tabs handled Google Sign-In.
     */
    suspend fun consumePendingFirebaseOAuthResult(): GoogleSignInResult? {
        val pendingTask = runCatching { FirebaseAuth.getInstance().pendingAuthResult }.getOrNull()
            ?: return null
        return try {
            val result = pendingTask.awaitOAuthTask()
            val user = result.user ?: return GoogleSignInResult.Error("Google sign-in returned no user")
            val firebaseToken = user.getIdToken(true).awaitOAuthTask().token
            if (firebaseToken.isNullOrBlank()) {
                GoogleSignInResult.Error("Firebase returned an empty ID token")
            } else {
                GoogleSignInResult.Success(
                    idToken = firebaseToken,
                    email = user.email,
                    isFirebaseIdToken = true,
                )
            }
        } catch (e: Exception) {
            mapFirebaseOAuthException(e)
        }
    }

    /**
     * Tier 3: Signs in with Google through Firebase Auth's native OAuth provider (`google.com`),
     * returning a ready-to-verify Firebase ID token directly for `POST /api/auth/login`.
     */
    suspend fun signInWithFirebaseWebOAuth(activity: Activity): GoogleSignInResult {
        if (FirebaseApp.getApps(context).isEmpty()) {
            runCatching { FirebaseApp.initializeApp(context) }
        }
        if (FirebaseApp.getApps(context).isEmpty()) {
            return GoogleSignInResult.Error(
                "Google sign-in isn't configured for this build. Use email and password for now.",
            )
        }
        return try {
            val auth = FirebaseAuth.getInstance()
            val provider = OAuthProvider.newBuilder("google.com")
                .addCustomParameter("prompt", "select_account")
                .build()
            val task = auth.pendingAuthResult ?: auth.startActivityForSignInWithProvider(activity, provider)
            val result = task.awaitOAuthTask()
            val user = result.user ?: return GoogleSignInResult.Error("Google sign-in returned no user")
            val firebaseToken = user.getIdToken(true).awaitOAuthTask().token
            if (firebaseToken.isNullOrBlank()) {
                GoogleSignInResult.Error("Firebase returned an empty ID token")
            } else {
                GoogleSignInResult.Success(
                    idToken = firebaseToken,
                    email = user.email,
                    isFirebaseIdToken = true,
                )
            }
        } catch (e: Exception) {
            mapFirebaseOAuthException(e)
        }
    }

    private fun mapFirebaseOAuthException(e: Exception): GoogleSignInResult {
        if (e is GoogleOAuthCancelledException) {
            return GoogleSignInResult.Cancelled
        }
        if (e is FirebaseAuthUserCollisionException) {
            return GoogleSignInResult.Error(
                e.localizedMessage
                    ?: "An account already exists with the same email address using another sign-in method.",
            )
        }
        val msg = e.message.orEmpty()
        return if (msg.contains("cancel", ignoreCase = true) ||
            msg.contains("web-context-canceled", ignoreCase = true) ||
            msg.contains("ERROR_OPERATION_CANCELED", ignoreCase = true)
        ) {
            GoogleSignInResult.Cancelled
        } else {
            GoogleSignInResult.Error(msg.ifBlank { "Google Sign-In could not complete. Please try again." })
        }
    }

    internal companion object {
        /**
         * Turn a raw Play-services code into something a student can act on.
         *
         * `DEVELOPER_ERROR` (10) almost always means the certificate that signed
         * *this* build is not registered for Google sign-in in the Firebase
         * project — typical when installing from Play, because Play re-signs with
         * its own app-signing certificate. Showing "code 10" told the user
         * nothing; this says what to do instead.
         */
        internal fun friendlyMessage(raw: String?): String? {
            if (raw.isNullOrBlank()) return null
            val lower = raw.lowercase()
            return when {
                lower.contains("code 10") ||
                    lower.contains("developer_error") ||
                    lower.contains("developer error") ->
                    "Google sign-in isn't configured for this build. Use email and password for now, " +
                        "or contact support so the signing certificate can be registered."
                lower.contains("code 12500") || lower.contains("code 12502") ->
                    "Google sign-in is temporarily unavailable. Try again, or use email and password."
                lower.contains("code 7") || lower.contains("network") ->
                    "Couldn't reach Google. Check your connection and try again."
                else -> raw
            }
        }

        internal const val INSTANT_CANCEL_THRESHOLD_MS = 750L

        internal fun mapGoogleApiStatusCode(statusCode: Int): GoogleSignInResult = when (statusCode) {
            CommonStatusCodes.CANCELED, 12501 -> GoogleSignInResult.Cancelled
            12502, 12500, CommonStatusCodes.DEVELOPER_ERROR ->
                GoogleSignInResult.FallbackNeeded("Google Play Sign-In code $statusCode")
            else -> GoogleSignInResult.FallbackNeeded("Google Play Sign-In code $statusCode")
        }
    }

    fun signOut() {
        runCatching { googleSignInClient?.signOut() }
        CoroutineScope(SupervisorJob() + Dispatchers.IO + safeCoroutineExceptionHandler).launch {
            runCatching {
                CredentialManager.create(context).clearCredentialState(ClearCredentialStateRequest())
            }
        }
    }
}

sealed class GoogleSignInResult {
    data class Success(
        val idToken: String,
        val email: String?,
        val isFirebaseIdToken: Boolean = false,
    ) : GoogleSignInResult()

    data object Cancelled : GoogleSignInResult()

    data class FallbackNeeded(val reason: String) : GoogleSignInResult()

    data class Error(val message: String) : GoogleSignInResult()
}

private class GoogleOAuthCancelledException : Exception("Google sign-in was cancelled")

private suspend fun <T> Task<T>.awaitOAuthTask(): T = suspendCancellableCoroutine { cont ->
    addOnSuccessListener { value ->
        if (cont.isActive) cont.resume(value)
    }
    addOnFailureListener { error ->
        if (cont.isActive) cont.resumeWithException(error)
    }
    addOnCanceledListener {
        if (cont.isActive) cont.resumeWithException(GoogleOAuthCancelledException())
    }
}
