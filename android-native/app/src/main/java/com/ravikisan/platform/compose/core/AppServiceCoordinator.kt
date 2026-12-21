package com.ravikisan.platform.compose.core

import android.content.Context
import com.ravikisan.platform.compose.core.error.AppErrorBus
import com.ravikisan.platform.compose.core.network.LiveConnectionObserver
import com.ravikisan.platform.compose.data.analytics.StudyActivityTracker
import com.ravikisan.platform.compose.data.repository.RnFastCache
import com.ravikisan.platform.compose.data.search.InstantSearchEngine
import com.ravikisan.platform.compose.ui.screens.practicehistory.MistakeBankStore
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow

data class AppServiceEntry(
    val id: String,
    val label: String,
    val cacheStrategy: String,
    val active: Boolean,
)

/**
 * Central registry coordinating every platform service on startup so warm-ups
 * run once, non-blocking, and caches stay fast & account-isolated.
 */
object AppServiceCoordinator {
    private val _services = MutableStateFlow<List<AppServiceEntry>>(emptyList())
    val services: StateFlow<List<AppServiceEntry>> = _services.asStateFlow()

    @Volatile
    private var initialized = false

    fun registerDefaults(context: Context, userId: String? = null) {
        val appContext = context.applicationContext
        if (!initialized) {
            initialized = true
            LiveConnectionObserver.start(appContext)
            InstantSearchEngine.warmUp(appContext)
        }
        StudyActivityTracker.startListening(appContext, userId)
        MistakeBankStore.startListening(appContext, userId)

        _services.value = listOf(
            AppServiceEntry("auth_session", "Auth & Session", "Encrypted Store + Firebase Auth", true),
            AppServiceEntry("syllabus_l1", "Syllabus & Curriculum", "L1 RAM (30m) + Room + OkHttp 50MB", true),
            AppServiceEntry("instant_search", "Instant Search", "Pre-warmed In-Memory Index (<2ms)", true),
            AppServiceEntry("progress_parallel", "Progress & Analytics", "Parallel Fetch + L1 (5m/30m) + Firestore", true),
            AppServiceEntry("practice_mistakes", "Practice, Exams & Mistakes", "L1 (15m) + Firestore 2-in-a-Row", true),
            AppServiceEntry("flashcards_srs", "Flashcards & SRS", "Account-Scoped SM-2 + Cloud Sync", true),
            AppServiceEntry("community_fcm", "Community & Notifications", "L1 (3m) + FCM + Live OS Status", true),
            AppServiceEntry("knowledge_wave2", "Announcements, GK & Index", "L1 (30m) + Room Fallback", true),
            AppServiceEntry("error_bus", "Global Error & Retry Bus", "OkHttp Interceptor + Sticky Banner", true),
        )
    }

    fun clearUserCaches() {
        RnFastCache.clear()
        AppErrorBus.clear()
    }
}
