package com.ravikisan.platform.compose.data.auth

import android.content.Context
import android.content.Intent
import com.google.android.gms.auth.api.signin.GoogleSignIn
import com.google.android.gms.auth.api.signin.GoogleSignInAccount
import com.google.android.gms.auth.api.signin.GoogleSignInClient
import com.google.android.gms.auth.api.signin.GoogleSignInOptions
import com.google.android.gms.common.ConnectionResult
import com.google.android.gms.common.GoogleApiAvailability
import com.ravikisan.platform.compose.R
import dagger.hilt.android.qualifiers.ApplicationContext
import javax.inject.Inject
import javax.inject.Singleton

/**
 * Manages Google Sign-In client with Play Services availability check.
 *
 * This singleton provides a centralized interface for Google authentication flows,
 * including sign-in intent creation, result handling, and sign-out functionality.
 * It uses the web client ID from Firebase config for token exchange.
 *
 * Usage:
 * 1. Check `isGooglePlayServicesAvailable()` before showing Google Sign-In UI
 * 2. Launch `getSignInIntent()` via `ActivityResultContracts.StartActivityForResult()`
 * 3. Pass result intent to `handleSignInResult()` to extract idToken
 * 4. Call `signOut()` when user logs out
 */
@Singleton
class GoogleSignInManager @Inject constructor(
    @ApplicationContext private val context: Context,
) {

    /**
     * Lazily initialized Google Sign-In client configured for ID token request.
     * Uses the default_web_client_id resource auto-generated from google-services.json.
     */
    private val googleSignInClient: GoogleSignInClient by lazy {
        val gso = GoogleSignInOptions.Builder(GoogleSignInOptions.DEFAULT_SIGN_IN)
            .requestIdToken(context.getString(R.string.default_web_client_id))
            .requestEmail()
            .build()
        GoogleSignIn.getClient(context, gso)
    }

    /**
     * Checks if Google Play Services are available on the device.
     *
     * Call this before showing Google Sign-In UI. If Play Services are unavailable,
     * fall back to email/password authentication.
     *
     * @return `true` if Play Services are available, `false` otherwise
     */
    fun isGooglePlayServicesAvailable(): Boolean {
        val availability = GoogleApiAvailability.getInstance()
        val resultCode = availability.isGooglePlayServicesAvailable(context)
        return resultCode == ConnectionResult.SUCCESS
    }

    /**
     * Returns the sign-in intent to launch via ActivityResultContracts.
     *
     * Usage:
     * ```
     * val launcher = rememberLauncherForActivityResult(
     *     contract = ActivityResultContracts.StartActivityForResult()
     * ) { result ->
     *     val signInResult = googleSignInManager.handleSignInResult(result.data)
     *     when (signInResult) {
     *         is GoogleSignInResult.Success -> viewModel.googleSignIn(signInResult.idToken)
     *         is GoogleSignInResult.Error -> // Handle error
     *     }
     * }
     * launcher.launch(googleSignInManager.getSignInIntent())
     * ```
     *
     * @return Intent to launch for Google Sign-In
     */
    fun getSignInIntent(): Intent = googleSignInClient.signInIntent

    /**
     * Handles the result from Google Sign-In activity.
     *
     * Extracts the ID token from the signed-in account for backend verification.
     * The ID token is then sent to `/api/auth/login` for Firebase authentication.
     *
     * @param data The intent data returned from the sign-in activity
     * @return GoogleSignInResult.Success with idToken on success, or GoogleSignInResult.Error on failure
     */
    fun handleSignInResult(data: Intent?): GoogleSignInResult {
        val task = GoogleSignIn.getSignedInAccountFromIntent(data)
        return try {
            val account: GoogleSignInAccount = task.getResult(com.google.android.gms.common.api.ApiException::class.java)
            val idToken = account.idToken
            if (idToken != null) {
                GoogleSignInResult.Success(idToken, account.email)
            } else {
                GoogleSignInResult.Error("No ID token received from Google")
            }
        } catch (e: com.google.android.gms.common.api.ApiException) {
            GoogleSignInResult.Error(e.message ?: "Google Sign-In failed (${e.statusCode})")
        }
    }

    /**
     * Signs out from Google Sign-In.
     *
     * Call this when the user signs out from the app to revoke Google Sign-In access.
     * This should be called in addition to clearing the local session via SessionManager.
     */
    fun signOut() {
        googleSignInClient.signOut()
    }
}

/**
 * Sealed class representing the result of a Google Sign-In attempt.
 */
sealed class GoogleSignInResult {
    /**
     * Successful sign-in result containing the ID token for backend verification.
     *
     * @param idToken The Google ID token to send to the backend for Firebase authentication
     * @param email The user's email address (may be null)
     */
    data class Success(val idToken: String, val email: String?) : GoogleSignInResult()

    /**
     * Failed sign-in result with an error message.
     *
     * @param message Human-readable error message
     */
    data class Error(val message: String) : GoogleSignInResult()
}
