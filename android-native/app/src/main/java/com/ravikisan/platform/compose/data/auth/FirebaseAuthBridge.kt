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
     * Throws with a readable message when the current password is wrong.
     */
    suspend fun changePassword(currentPassword: String, newPassword: String) {}
    /** Deletes a newly created Firebase Auth user if backend signup rejects (avoids orphan accounts). */
    suspend fun deleteCurrentUser() {}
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

    override suspend fun changePassword(currentPassword: String, newPassword: String) {
        val user = auth.currentUser ?: error("Please sign in first")
        val email = user.email ?: error("This account has no password to change")
        val credential = EmailAuthProvider.getCredential(email, currentPassword)
        // Re-authentication proves the current password; it fails on a wrong one.
        user.reauthenticate(credential).awaitTask()
        user.updatePassword(newPassword).awaitTask()
    }

    override suspend fun deleteCurrentUser() {
        runCatching { auth.currentUser?.delete()?.awaitTask() }
        signOut()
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
