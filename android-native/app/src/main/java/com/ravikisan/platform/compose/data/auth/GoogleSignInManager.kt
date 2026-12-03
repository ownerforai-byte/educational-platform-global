package com.ravikisan.platform.compose.data.auth

import android.app.Activity
import android.content.Context
import android.content.Intent
import com.google.android.gms.auth.api.signin.GoogleSignIn
import com.google.android.gms.auth.api.signin.GoogleSignInAccount
import com.google.android.gms.auth.api.signin.GoogleSignInClient
import com.google.android.gms.auth.api.signin.GoogleSignInOptions
import com.google.android.gms.common.ConnectionResult
import com.google.android.gms.common.GoogleApiAvailability
import com.google.android.gms.common.api.CommonStatusCodes
import com.google.android.gms.tasks.Task
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.auth.OAuthProvider
import com.ravikisan.platform.compose.R
import dagger.hilt.android.qualifiers.ApplicationContext
import kotlinx.coroutines.suspendCancellableCoroutine
import javax.inject.Inject
import javax.inject.Singleton
import kotlin.coroutines.resume
import kotlin.coroutines.resumeWithException

/**
 * Manages native Google Sign-In with automatic Firebase OAuth fallback.
 *
 * 1. Primary path: Google Play Services [GoogleSignInClient] using `default_web_client_id`
 *    (`906118704805-4ijmeigp0p55b54p324vu65heq434k0c.apps.googleusercontent.com`).
 * 2. Automatic fallback: [signInWithFirebaseWebOAuth] via Firebase Auth's native
 *    [OAuthProvider] (`google.com`), which uses the same Firebase project (`rn01-af00b`)
 *    and Web OAuth client without requiring Play App Signing SHA-1 registration first.
 */
@Singleton
class GoogleSignInManager @Inject constructor(
    @ApplicationContext private val context: Context,
) {

    private val googleSignInClient: GoogleSignInClient by lazy {
        val gso = GoogleSignInOptions.Builder(GoogleSignInOptions.DEFAULT_SIGN_IN)
            .requestIdToken(context.getString(R.string.default_web_client_id))
            .requestEmail()
            .build()
        GoogleSignIn.getClient(context, gso)
    }

    fun isGooglePlayServicesAvailable(): Boolean {
        val availability = GoogleApiAvailability.getInstance()
        val resultCode = availability.isGooglePlayServicesAvailable(context)
        return resultCode == ConnectionResult.SUCCESS
    }

    fun getSignInIntent(): Intent = googleSignInClient.signInIntent

    fun handleSignInResult(data: Intent?): GoogleSignInResult {
        val task = GoogleSignIn.getSignedInAccountFromIntent(data)
        return try {
            val account: GoogleSignInAccount = task.getResult(com.google.android.gms.common.api.ApiException::class.java)
            val idToken = account.idToken
            if (!idToken.isNullOrBlank()) {
                GoogleSignInResult.Success(idToken = idToken, email = account.email, isFirebaseIdToken = false)
            } else {
                GoogleSignInResult.FallbackNeeded("No ID token received from Google Play Services")
            }
        } catch (e: com.google.android.gms.common.api.ApiException) {
            when (e.statusCode) {
                CommonStatusCodes.CANCELED, 12501, 12502 -> GoogleSignInResult.Cancelled
                // 10 = DEVELOPER_ERROR (e.g. Play App Signing SHA-1 not yet added in Firebase),
                // 12500 = SIGN_IN_FAILED -> fall back seamlessly to Firebase Web OAuth provider.
                10, 12500, CommonStatusCodes.DEVELOPER_ERROR ->
                    GoogleSignInResult.FallbackNeeded("Google Play Sign-In code ${e.statusCode}")
                else -> GoogleSignInResult.Error(e.message ?: "Google Sign-In failed (${e.statusCode})")
            }
        }
    }

    /**
     * Signs in with Google through Firebase Auth's native OAuth provider (`google.com`),
     * returning a ready-to-verify Firebase ID token directly for `POST /api/auth/login`.
     */
    suspend fun signInWithFirebaseWebOAuth(activity: Activity): GoogleSignInResult {
        return try {
            val auth = FirebaseAuth.getInstance()
            val provider = OAuthProvider.newBuilder("google.com")
                .addCustomParameter("prompt", "select_account")
                .build()
            val task = auth.pendingAuthResult ?: auth.startActivityForSignInWithProvider(activity, provider)
            val result = task.awaitOAuthTask()
            val user = result.user ?: return GoogleSignInResult.Error("Google sign-in returned no user")
            val firebaseToken = user.getIdToken(false).awaitOAuthTask().token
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
            val msg = e.message.orEmpty()
            if (msg.contains("cancel", ignoreCase = true) || msg.contains("web-context-canceled", ignoreCase = true)) {
                GoogleSignInResult.Cancelled
            } else {
                GoogleSignInResult.Error(msg.ifBlank { "Google Sign-In could not complete. Please try again." })
            }
        }
    }

    fun signOut() {
        runCatching { googleSignInClient.signOut() }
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

private suspend fun <T> Task<T>.awaitOAuthTask(): T = suspendCancellableCoroutine { cont ->
    addOnSuccessListener { value ->
        if (cont.isActive) cont.resume(value)
    }
    addOnFailureListener { error ->
        if (cont.isActive) cont.resumeWithException(error)
    }
    addOnCanceledListener {
        if (cont.isActive) cont.cancel()
    }
}
