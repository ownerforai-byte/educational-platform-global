package com.ravikisan.platform.compose.core.network

import android.os.Looper
import com.google.android.gms.tasks.Tasks
import com.google.firebase.auth.FirebaseAuth
import com.ravikisan.platform.compose.data.session.SessionStore
import kotlinx.coroutines.suspendCancellableCoroutine
import java.util.concurrent.TimeUnit
import kotlin.coroutines.resume

/**
 * Keeps the stored Firebase ID token fresh across the 60-minute JWT expiry window.
 *
 * Safe in JVM unit tests where FirebaseApp is not initialized: falls back cleanly
 * to [SessionStore.getAccessToken].
 */
object FreshTokenResolver {

    suspend fun resolveAsync(sessionStore: SessionStore, forceRefresh: Boolean = false): String? {
        val stored = sessionStore.getAccessToken()?.takeIf { it.isNotBlank() }
        val firebaseUser = runCatching { FirebaseAuth.getInstance().currentUser }.getOrNull()
            ?: return stored

        val refreshed = runCatching {
            suspendCancellableCoroutine<String?> { cont ->
                firebaseUser.getIdToken(forceRefresh).addOnCompleteListener { task ->
                    if (cont.isActive) {
                        cont.resume(if (task.isSuccessful) task.result?.token else null)
                    }
                }
            }?.takeIf { it.isNotBlank() }
        }.getOrNull()

        if (refreshed != null && refreshed != stored) {
            sessionStore.setAccessToken(refreshed)
        }
        return refreshed ?: stored
    }

    fun resolveBlockingOffMain(sessionStore: SessionStore, forceRefresh: Boolean = false): String? {
        val stored = sessionStore.getAccessToken()?.takeIf { it.isNotBlank() }
        val isMain = runCatching { Looper.getMainLooper() != null && Looper.myLooper() == Looper.getMainLooper() }
            .getOrDefault(false)
        if (isMain) return stored

        val refreshed = runCatching {
            val firebaseUser = FirebaseAuth.getInstance().currentUser ?: return@runCatching null
            Tasks.await(firebaseUser.getIdToken(forceRefresh), 10, TimeUnit.SECONDS)
                ?.token
                ?.takeIf { it.isNotBlank() }
        }.getOrNull()

        if (refreshed != null && refreshed != stored) {
            sessionStore.setAccessToken(refreshed)
        }
        return refreshed ?: stored
    }
}
