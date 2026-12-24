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
import com.ravikisan.platform.compose.data.db.FieldCipher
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
    private val cipher by lazy { FieldCipher("rn_fcm_aes_gcm_v1") }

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

    /** Subscribe signed-in devices to feature updates and their current plan topic. */
    fun subscribeToSignedInTopics() {
        val user = session.getUser()
        val plan = (user?.plan ?: user?.tier)?.trim()?.lowercase()
        val role = user?.role?.trim()?.lowercase()
        val activeTierTopic = when {
            role == "owner" -> TOPIC_TIER_OWNER
            plan == "pro" -> TOPIC_TIER_PRO
            plan == "plus" || plan == "plus_20" -> TOPIC_TIER_PLUS
            else -> TOPIC_TIER_MEMBER
        }
        runCatching {
            val messaging = FirebaseMessaging.getInstance()
            messaging.subscribeToTopic(TOPIC_LOGGED_IN_USERS)
            messaging.subscribeToTopic(TOPIC_FEATURE_UPDATES)
            for (tierTopic in ALL_TIER_TOPICS) {
                if (tierTopic == activeTierTopic) {
                    messaging.subscribeToTopic(tierTopic)
                } else {
                    messaging.unsubscribeFromTopic(tierTopic)
                }
            }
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
        subscribeToSignedInTopics()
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

    /**
     * Sign-out: wipe the local session synchronously FIRST so every screen
     * resolves to guest on its next refresh (no waiting on network), then do
     * the best-effort server deregistration and topic unsubscribes in the
     * background. Failures there never block or undo the sign-out.
     */
    fun unregisterAndSignOut(authRepository: AuthRepository) {
        val token = session.getAccessToken()
        authRepository.signOut()
        CoroutineScope(SupervisorJob() + Dispatchers.IO + safeCoroutineExceptionHandler).launch {
            runCatching {
                val messaging = FirebaseMessaging.getInstance()
                messaging.unsubscribeFromTopic(TOPIC_LOGGED_IN_USERS)
                for (tierTopic in ALL_TIER_TOPICS) {
                    messaging.unsubscribeFromTopic(tierTopic)
                }
            }
            token?.let {
                runCatching { api.unregisterFcmToken("Bearer $it") }
            }
        }
    }

    private fun saveCachedFcmToken(token: String) {
        runCatching {
            val sealed = cipher.seal(token)
            prefs.edit().putString(KEY_LAST_FCM_TOKEN, sealed).apply()
        }
    }

    private fun getCachedFcmToken(): String? = runCatching {
        val raw = prefs.getString(KEY_LAST_FCM_TOKEN, null)
        cipher.openOrLegacyPlaintext(raw)
    }.getOrNull()

    companion object {
        const val REQUEST_CODE = 9102
        const val TOPIC_ALL_USERS = "all_users"
        const val TOPIC_ANNOUNCEMENTS = "announcements"
        const val TOPIC_LOGGED_IN_USERS = "logged_in_users"
        const val TOPIC_FEATURE_UPDATES = "feature_updates"
        const val TOPIC_TIER_MEMBER = "tier_member"
        const val TOPIC_TIER_PLUS = "tier_plus"
        const val TOPIC_TIER_PRO = "tier_pro"
        const val TOPIC_TIER_OWNER = "tier_owner"
        private val ALL_TIER_TOPICS = listOf(
            TOPIC_TIER_MEMBER,
            TOPIC_TIER_PLUS,
            TOPIC_TIER_PRO,
            TOPIC_TIER_OWNER,
        )
        private const val PREFS_NAME = "rn_fcm_prefs"
        private const val KEY_LAST_FCM_TOKEN = "last_fcm_token"
    }
}
