package com.ravikisan.platform.compose.data.auth

import com.google.android.gms.tasks.Task
import com.google.firebase.auth.EmailAuthProvider
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.auth.GoogleAuthProvider
import com.google.firebase.auth.UserProfileChangeRequest
import kotlinx.coroutines.suspendCancellableCoroutine
import kotlin.coroutines.resume
import kotlin.coroutines.resumeWithException

/**
 * Abstraction over Firebase Client SDK authentication so [AuthRepository]
 * can obtain real Firebase ID tokens on Android while remaining unit-testable
 * on the JVM without Google Play Services.
 */
interface FirebaseAuthBridge {
    suspend fun signInWithEmail(email: String, password: String): String
    suspend fun signUpWithEmail(fullName: String, email: String, password: String): String
    suspend fun signInWithGoogleIdToken(googleIdToken: String): String
    suspend fun currentFreshIdToken(): String? = null
    /** Completes a Firebase recovery link (`oobCode`) with a new password. */
    suspend fun confirmPasswordReset(oobCode: String, newPassword: String) {}
    /**
     * Changes the signed-in user's password: re-authenticates with the current
     * one first (so a stolen session alone cannot change it), then updates it.
     * Returns a freshly issued Firebase ID token when available so the caller
     * can rotate the stored API bearer token.
     */
    suspend fun changePassword(
        currentPassword: String,
        newPassword: String,
        emailFallback: String? = null,
    ): String? = null
    /** Whether the current Firebase user has an email/password credential attached. */
    fun hasPasswordProvider(): Boolean = true
    /** Whether the currently signed-in Firebase user has verified their email address. */
    fun isCurrentUserEmailVerified(): Boolean = true
    /** Deletes a newly created Firebase Auth user if backend signup rejects (avoids orphan accounts). */
    suspend fun deleteCurrentUser() {}
    /** Sends a Firebase password reset email directly if the backend mailer is unavailable. */
    suspend fun sendPasswordResetEmail(email: String) {}
    fun signOut()
}

class AndroidFirebaseAuthBridge(
    private val auth: FirebaseAuth = FirebaseAuth.getInstance(),
) : FirebaseAuthBridge {

    override suspend fun signInWithEmail(email: String, password: String): String {
        val result = auth.signInWithEmailAndPassword(email, password).awaitTask()
        val user = result.user ?: error("Firebase sign-in returned no user")
        return user.getIdToken(false).awaitTask().token
            ?: error("Firebase returned an empty ID token")
    }

    override suspend fun signUpWithEmail(fullName: String, email: String, password: String): String {
        val result = auth.createUserWithEmailAndPassword(email, password).awaitTask()
        val user = result.user ?: error("Firebase sign-up returned no user")
        if (fullName.isNotBlank()) {
            runCatching {
                user.updateProfile(
                    UserProfileChangeRequest.Builder()
                        .setDisplayName(fullName)
                        .build(),
                ).awaitTask()
            }
        }
        return user.getIdToken(true).awaitTask().token
            ?: error("Firebase returned an empty ID token")
    }

    override suspend fun signInWithGoogleIdToken(googleIdToken: String): String {
        val credential = GoogleAuthProvider.getCredential(googleIdToken, null)
        val result = auth.signInWithCredential(credential).awaitTask()
        val user = result.user ?: error("Firebase Google sign-in returned no user")
        return user.getIdToken(true).awaitTask().token
            ?: error("Firebase returned an empty ID token")
    }

    override suspend fun currentFreshIdToken(): String? {
        val user = auth.currentUser ?: return null
        return runCatching { user.getIdToken(false).awaitTask().token }.getOrNull()
    }

    override suspend fun confirmPasswordReset(oobCode: String, newPassword: String) {
        auth.confirmPasswordReset(oobCode, newPassword).awaitTask()
    }

    override fun hasPasswordProvider(): Boolean {
        val user = auth.currentUser ?: return true
        return user.providerData.any { it.providerId == EmailAuthProvider.PROVIDER_ID }
    }

    override fun isCurrentUserEmailVerified(): Boolean =
        auth.currentUser?.isEmailVerified == true

    override suspend fun changePassword(
        currentPassword: String,
        newPassword: String,
        emailFallback: String?,
    ): String? {
        var user = auth.currentUser
        if (user == null) {
            val fallbackEmail = emailFallback?.trim()?.takeIf { it.isNotBlank() }
                ?: error("Please sign in first")
            // If Firebase Auth lost its in-memory user, signing in with email +
            // current password both restores the session and verifies the password.
            user = auth.signInWithEmailAndPassword(fallbackEmail, currentPassword).awaitTask().user
                ?: error("Please sign in first")
        } else {
            val hasPassword = user.providerData.any { it.providerId == EmailAuthProvider.PROVIDER_ID }
            if (!hasPassword) {
                throw IllegalStateException("NO_PASSWORD_PROVIDER")
            }
            val email = user.email?.takeIf { it.isNotBlank() }
                ?: emailFallback?.trim()?.takeIf { it.isNotBlank() }
                ?: error("This account has no password to change")
            val credential = EmailAuthProvider.getCredential(email, currentPassword)
            // Re-authentication proves the current password; it fails on a wrong one.
            user.reauthenticate(credential).awaitTask()
        }
        user.updatePassword(newPassword).awaitTask()
        return runCatching { user.getIdToken(true).awaitTask().token }.getOrNull()
    }

    override suspend fun deleteCurrentUser() {
        runCatching { auth.currentUser?.delete()?.awaitTask() }
        signOut()
    }

    override suspend fun sendPasswordResetEmail(email: String) {
        auth.sendPasswordResetEmail(email).awaitTask()
    }

    override fun signOut() {
        runCatching { auth.signOut() }
    }
}

private suspend fun <T> Task<T>.awaitTask(): T = suspendCancellableCoroutine { cont ->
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
