package com.ravikisan.platform.compose.data.fcm

import android.Manifest
import android.content.Context
import android.content.pm.PackageManager
import android.os.Build
import androidx.core.content.ContextCompat
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.messaging.FirebaseMessaging
import com.ravikisan.platform.compose.core.contract.FcmRegistrationRequest
import com.ravikisan.platform.compose.core.safeCoroutineExceptionHandler
import com.ravikisan.platform.compose.data.api.AuthRepository
import com.ravikisan.platform.compose.data.api.RnApi
import com.ravikisan.platform.compose.data.session.SessionStore
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.launch

/**
 * FCM registration → `POST /api/access-requests/fcm` (auth required), plus
 * default topic subscriptions (`announcements`, `all_users`) and background
 * token rotation persistence.
 */
class FcmRegistrar(
    private val context: Context,
    private val api: RnApi,
    private val session: SessionStore,
) {

    private val prefs by lazy {
        context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
    }

    /** True when notification permission is already granted (or API < 33). */
    fun areNotificationsPermitted(): Boolean {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU) return true
        return ContextCompat.checkSelfPermission(
            context,
            Manifest.permission.POST_NOTIFICATIONS,
        ) == PackageManager.PERMISSION_GRANTED
    }

    /** Request POST_NOTIFICATIONS on Android 13+ (call from an Activity context). */
    fun requestPermissionIfNeeded(activity: android.app.Activity) {
        if (areNotificationsPermitted()) return
        androidx.core.app.ActivityCompat.requestPermissions(
            activity,
            arrayOf(Manifest.permission.POST_NOTIFICATIONS),
            REQUEST_CODE,
        )
    }

    /** Subscribe this device to broadcast announcement topics (works for guests and members). */
    fun subscribeToDefaultTopics() {
        runCatching {
            val messaging = FirebaseMessaging.getInstance()
            messaging.isAutoInitEnabled = true
            messaging.subscribeToTopic(TOPIC_ALL_USERS)
            messaging.subscribeToTopic(TOPIC_ANNOUNCEMENTS)
        }
    }

    /** Called from [RnFirebaseMessagingService.onNewToken] when FCM issues or rotates a token. */
    fun onNewDeviceToken(
        token: String,
        scope: CoroutineScope = CoroutineScope(SupervisorJob() + Dispatchers.IO + safeCoroutineExceptionHandler),
    ) {
        if (!FcmTokenPolicy.isValid(token)) return
        saveCachedFcmToken(token)
        pushTokenToBackendIfSignedIn(token, scope)
    }

    /** Register the current FCM token for the signed-in user (fire-and-forget). */
    fun registerForSignedInUser(
        scope: CoroutineScope = CoroutineScope(SupervisorJob() + Dispatchers.IO + safeCoroutineExceptionHandler),
    ) {
        subscribeToDefaultTopics()
        if (!session.isSignedIn && runCatching { FirebaseAuth.getInstance().currentUser }.getOrNull() == null) {
            return
        }
        // First push any cached token from onNewToken, then verify live FirebaseMessaging.token.
        getCachedFcmToken()?.takeIf { FcmTokenPolicy.isValid(it) }?.let { cached ->
            pushTokenToBackendIfSignedIn(cached, scope)
        }
        runCatching {
            FirebaseMessaging.getInstance().token.addOnCompleteListener { task ->
                if (!task.isSuccessful) return@addOnCompleteListener
                val token = task.result ?: return@addOnCompleteListener
                if (!FcmTokenPolicy.isValid(token)) return@addOnCompleteListener
                saveCachedFcmToken(token)
                pushTokenToBackendIfSignedIn(token, scope)
            }
        }
    }

    private fun pushTokenToBackendIfSignedIn(
        fcmToken: String,
        scope: CoroutineScope,
    ) {
        val currentUser = runCatching { FirebaseAuth.getInstance().currentUser }.getOrNull()
        if (currentUser != null) {
            currentUser.getIdToken(false).addOnCompleteListener { tokenTask ->
                val freshIdToken = tokenTask.takeIf { it.isSuccessful }?.result?.token
                val bearer = freshIdToken?.also { session.setAccessToken(it) }
                    ?: session.getAccessToken()
                    ?: return@addOnCompleteListener
                scope.launch {
                    runCatching {
                        api.registerFcmToken(FcmRegistrationRequest(fcmToken = fcmToken), "Bearer $bearer")
                    }
                }
            }
            return
        }

        val accessToken = session.getAccessToken() ?: return
        scope.launch {
            if (session.getAccessToken() != accessToken) return@launch
            runCatching {
                api.registerFcmToken(FcmRegistrationRequest(fcmToken = fcmToken), "Bearer $accessToken")
            }
        }
    }

    /** Sign-out: best-effort server-side deregistration, then local session wipe. */
    suspend fun unregisterAndSignOut(authRepository: AuthRepository) {
        session.getAccessToken()?.let { token ->
            runCatching { api.unregisterFcmToken("Bearer $token") }
        }
        authRepository.signOut()
    }

    private fun saveCachedFcmToken(token: String) {
        runCatching { prefs.edit().putString(KEY_LAST_FCM_TOKEN, token).apply() }
    }

    private fun getCachedFcmToken(): String? =
        runCatching { prefs.getString(KEY_LAST_FCM_TOKEN, null) }.getOrNull()

    companion object {
        const val REQUEST_CODE = 9102
        const val TOPIC_ALL_USERS = "all_users"
        const val TOPIC_ANNOUNCEMENTS = "announcements"
        private const val PREFS_NAME = "rn_fcm_prefs"
        private const val KEY_LAST_FCM_TOKEN = "last_fcm_token"
    }
}
