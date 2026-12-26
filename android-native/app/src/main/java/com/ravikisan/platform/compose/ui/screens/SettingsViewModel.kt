package com.ravikisan.platform.compose.ui.screens

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.ravikisan.platform.compose.core.contract.UserDto
import com.ravikisan.platform.compose.core.i18n.RnLanguage
import com.ravikisan.platform.compose.core.i18n.RnLocale
import com.ravikisan.platform.compose.core.theme.ThemeIntensity
import com.ravikisan.platform.compose.core.theme.ThemeMode
import com.ravikisan.platform.compose.core.theme.ThemePreference
import com.ravikisan.platform.compose.data.api.AuthRepository
import com.ravikisan.platform.compose.data.fcm.FcmRegistrar
import com.ravikisan.platform.compose.data.notifications.NotificationPrefs
import com.ravikisan.platform.compose.data.notifications.StudyReminderScheduler
import com.ravikisan.platform.compose.data.session.SessionStore
import com.ravikisan.platform.compose.data.repository.ClusterECreditsRepository
import com.ravikisan.platform.compose.ui.components.shell.SensoryPreferences
import dagger.hilt.android.lifecycle.HiltViewModel
import dagger.hilt.android.qualifiers.ApplicationContext
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.channels.Channel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.receiveAsFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import javax.inject.Inject
import android.content.Context

/**
 * Settings state — wired to the REAL session store, FCM registrar, and theme
 * preference manager. [user] mirrors the signed-in session; [signOut] deregisters
 * the FCM token server-side before the local wipe (legacy `unregisterAndSignOut`
 * semantics). [themeMode] stores the user's dark mode preference in
 * EncryptedSharedPreferences.
 */
data class SettingsUiState(
    val user: UserDto? = null,
    val signingOut: Boolean = false,
    val deletingAccount: Boolean = false,
    val message: String? = null,
    val themeMode: ThemeMode = ThemeMode.SYSTEM,
    val themesEnabled: Boolean = true,
    val themeIntensity: ThemeIntensity = ThemeIntensity.MID,
    val reduceMotion: Boolean = false,
    val language: String = "en",
    val appFontScale: Float = 1f,
    // Study preferences (persisted in rn_study_prefs).
    val examDate: String = "",
    val targetPercent: String = "",
    val dailyMinutes: String = "60",
    // Notification preferences (persisted in NotificationPrefs).
    val notifyDailyReminder: Boolean = true,
    val notifyStudyAwareness: Boolean = true,
    val notifyStreakAlerts: Boolean = true,
    val reminderHour: Int = 18,
    // Sensory feedback (device-local, see SensoryPreferences).
    val vibrationEnabled: Boolean = true,
    val soundEnabled: Boolean = true,
    val smoothnessEnabled: Boolean = true,
    // Persistent offline study notes cache stats (Cloudflare R2 CDN repository).
    val notesCacheChapters: Int = 0,
    val notesCacheBytes: Long = 0L,
)

@HiltViewModel
class SettingsViewModel @Inject constructor(
    private val session: SessionStore,
    private val authRepository: AuthRepository,
    private val fcmRegistrar: FcmRegistrar,
    private val creditsRepository: ClusterECreditsRepository,
    @ApplicationContext private val context: Context,
) : ViewModel() {

    /** Credit one wallet spark for a watched rewarded ad (1 ad = 1 spark). */
    suspend fun grantAdReward(): Int = creditsRepository.grantAdReward()

    private val _state = MutableStateFlow(SettingsUiState())
    val state: StateFlow<SettingsUiState> = _state.asStateFlow()

    private val _events = Channel<String>(Channel.BUFFERED)
    val events = _events.receiveAsFlow()

    private val themePreference = ThemePreference(context)
    private val sensoryPreferences = SensoryPreferences(context)
    private val notificationPrefs = NotificationPrefs(context)
    private val appearancePrefs = context.getSharedPreferences("rn_appearance", Context.MODE_PRIVATE)
    private val studyPrefs = context.getSharedPreferences("rn_study_prefs", Context.MODE_PRIVATE)

    init {
        loadAllPreferences()
        viewModelScope.launch {
            themePreference.observeReducedMotion().collect { rm ->
                _state.update { it.copy(reduceMotion = rm) }
            }
        }
    }

    private fun loadAllPreferences() {
        val notesStats = com.ravikisan.platform.compose.data.repository.NotesRepository
            .getInstance(context)
            .getCacheStats()
        _state.update {
            it.copy(
                themeMode = themePreference.getThemeMode(),
                themesEnabled = themePreference.isThemesEnabled(),
                themeIntensity = themePreference.getThemeIntensity(),
                vibrationEnabled = sensoryPreferences.isVibrationEnabled(),
                soundEnabled = sensoryPreferences.isSoundEnabled(),
                smoothnessEnabled = sensoryPreferences.isSmoothnessEnabled(),
                appFontScale = appearancePrefs.getFloat("font_scale", 1f),
                language = appearancePrefs.getString("language", "en") ?: "en",
                examDate = studyPrefs.getString("exam_date", "") ?: "",
                targetPercent = studyPrefs.getString("target_percent", "") ?: "",
                dailyMinutes = studyPrefs.getString("daily_minutes", "60") ?: "60",
                notifyDailyReminder = notificationPrefs.dailyReminder,
                notifyStudyAwareness = notificationPrefs.studyAwareness,
                notifyStreakAlerts = notificationPrefs.streakAlerts,
                reminderHour = notificationPrefs.dailyReminderHour,
                notesCacheChapters = notesStats.chapterCount,
                notesCacheBytes = notesStats.totalBytes,
            )
        }
    }

    fun clearCachedNotes() {
        viewModelScope.launch {
            withContext(Dispatchers.IO) {
                com.ravikisan.platform.compose.data.repository.NotesRepository
                    .getInstance(context)
                    .clearCachedNotes()
            }
            _state.update { it.copy(notesCacheChapters = 0, notesCacheBytes = 0L, message = "Cached notes cleared") }
            _events.trySend("Cached notes cleared")
        }
    }

    /** Re-read the session (on screen entry and on every resume). */
    fun refresh() {
        _state.update { it.copy(user = if (session.isSignedIn) session.getUser() else null) }
        loadAllPreferences()
    }

    /** Persist the vibration switch (optimistic + rollback). */
    fun setVibrationEnabled(enabled: Boolean) {
        val prev = _state.value.vibrationEnabled
        val msg = if (enabled) "Vibration on" else "Vibration off"
        _state.update { it.copy(vibrationEnabled = enabled, message = msg) }
        viewModelScope.launch {
            runCatching { withContext(Dispatchers.IO) { sensoryPreferences.setVibration(enabled) } }
                .onSuccess { _events.trySend(msg) }
                .onFailure {
                    _state.update { it.copy(vibrationEnabled = prev, message = "Could not update vibration") }
                    _events.trySend("Could not update vibration")
                }
        }
    }

    /** Persist the sound-effects switch (optimistic + rollback). */
    fun setSoundEnabled(enabled: Boolean) {
        val prev = _state.value.soundEnabled
        val msg = if (enabled) "Sound effects on" else "Sound effects off"
        _state.update { it.copy(soundEnabled = enabled, message = msg) }
        viewModelScope.launch {
            runCatching { withContext(Dispatchers.IO) { sensoryPreferences.setSound(enabled) } }
                .onSuccess { _events.trySend(msg) }
                .onFailure {
                    _state.update { it.copy(soundEnabled = prev, message = "Could not update sound effects") }
                    _events.trySend("Could not update sound effects")
                }
        }
    }

    /** Persist the smoothness switch (optimistic + rollback). */
    fun setSmoothnessEnabled(enabled: Boolean) {
        val prev = _state.value.smoothnessEnabled
        val msg = if (enabled) "Smooth animations on" else "Smooth animations off"
        _state.update { it.copy(smoothnessEnabled = enabled, message = msg) }
        viewModelScope.launch {
            runCatching { withContext(Dispatchers.IO) { sensoryPreferences.setSmoothness(enabled) } }
                .onSuccess { _events.trySend(msg) }
                .onFailure {
                    _state.update { it.copy(smoothnessEnabled = prev, message = "Could not update animations") }
                    _events.trySend("Could not update animations")
                }
        }
    }

    /** Update the theme mode optimistically and persist it. */
    fun setThemeMode(mode: ThemeMode) {
        val prev = _state.value.themeMode
        _state.update { it.copy(themeMode = mode, message = "Theme updated") }
        viewModelScope.launch {
            runCatching { withContext(Dispatchers.IO) { themePreference.setThemeMode(mode) } }
                .onSuccess { _events.trySend("Theme updated") }
                .onFailure {
                    _state.update { it.copy(themeMode = prev, message = "Could not update theme") }
                    _events.trySend("Could not update theme")
                }
        }
    }

    fun setThemesEnabled(enabled: Boolean) {
        val prev = _state.value.themesEnabled
        val msg = if (enabled) "Custom themes enabled" else "Plain theme active"
        _state.update { it.copy(themesEnabled = enabled, message = msg) }
        viewModelScope.launch {
            runCatching { withContext(Dispatchers.IO) { themePreference.setThemesEnabled(enabled) } }
                .onSuccess { _events.trySend(msg) }
                .onFailure {
                    _state.update { it.copy(themesEnabled = prev, message = "Could not update themes") }
                    _events.trySend("Could not update themes")
                }
        }
    }

    fun setThemeIntensity(intensity: ThemeIntensity) {
        val prev = _state.value.themeIntensity
        val msg = "Theme intensity set to ${intensity.displayLabel}"
        _state.update { it.copy(themeIntensity = intensity, message = msg) }
        viewModelScope.launch {
            runCatching { withContext(Dispatchers.IO) { themePreference.setThemeIntensity(intensity) } }
                .onSuccess { _events.trySend(msg) }
                .onFailure {
                    _state.update { it.copy(themeIntensity = prev, message = "Could not update theme intensity") }
                    _events.trySend("Could not update theme intensity")
                }
        }
    }

    fun setReduceMotion(enabled: Boolean) {
        val prev = _state.value.reduceMotion
        _state.update { it.copy(reduceMotion = enabled) }
        viewModelScope.launch {
            runCatching { withContext(Dispatchers.IO) { themePreference.setReducedMotion(enabled) } }
                .onFailure {
                    _state.update { it.copy(reduceMotion = prev) }
                    _events.trySend("Could not update motion preference")
                }
        }
    }

    fun setAppFontScale(scale: Float) {
        val prev = _state.value.appFontScale
        _state.update { it.copy(appFontScale = scale) }
        viewModelScope.launch {
            runCatching {
                withContext(Dispatchers.IO) {
                    appearancePrefs.edit().putFloat("font_scale", scale).apply()
                }
            }.onFailure {
                _state.update { it.copy(appFontScale = prev) }
                _events.trySend("Could not update text size")
            }
        }
    }

    fun setLanguage(lang: String) {
        val prev = _state.value.language
        _state.update { it.copy(language = lang) }
        viewModelScope.launch {
            runCatching {
                withContext(Dispatchers.IO) {
                    appearancePrefs.edit().putString("language", lang).apply()
                }
                RnLocale.set(context, RnLanguage.of(lang))
            }.onFailure {
                _state.update { it.copy(language = prev) }
                _events.trySend("Could not update language")
            }
        }
    }

    fun setExamDate(value: String) {
        _state.update { it.copy(examDate = value) }
        viewModelScope.launch(Dispatchers.IO) {
            studyPrefs.edit().putString("exam_date", value.trim()).apply()
        }
    }

    fun setTargetPercent(value: String) {
        val clean = value.filter(Char::isDigit).take(3)
        _state.update { it.copy(targetPercent = clean) }
        viewModelScope.launch(Dispatchers.IO) {
            studyPrefs.edit().putString("target_percent", clean).apply()
        }
    }

    fun setDailyMinutes(minutes: String) {
        val prev = _state.value.dailyMinutes
        _state.update { it.copy(dailyMinutes = minutes) }
        viewModelScope.launch {
            runCatching {
                withContext(Dispatchers.IO) {
                    studyPrefs.edit().putString("daily_minutes", minutes).apply()
                }
            }.onFailure {
                _state.update { it.copy(dailyMinutes = prev) }
                _events.trySend("Could not save daily study time")
            }
        }
    }

    fun setNotifyDailyReminder(enabled: Boolean) {
        val prev = _state.value.notifyDailyReminder
        _state.update { it.copy(notifyDailyReminder = enabled) }
        viewModelScope.launch {
            runCatching {
                withContext(Dispatchers.IO) {
                    notificationPrefs.dailyReminder = enabled
                    StudyReminderScheduler.apply(context)
                }
            }.onFailure {
                _state.update { it.copy(notifyDailyReminder = prev) }
                _events.trySend("Could not update reminder setting")
            }
        }
    }

    fun setReminderHour(hour: Int) {
        val prev = _state.value.reminderHour
        val effective = NotificationPrefs.effectiveHour(hour)
        _state.update { it.copy(reminderHour = effective) }
        viewModelScope.launch {
            runCatching {
                withContext(Dispatchers.IO) {
                    notificationPrefs.dailyReminderHour = hour
                    StudyReminderScheduler.apply(context)
                }
            }.onFailure {
                _state.update { it.copy(reminderHour = prev) }
                _events.trySend("Could not update reminder time")
            }
        }
    }

    fun setNotifyStudyAwareness(enabled: Boolean) {
        val prev = _state.value.notifyStudyAwareness
        _state.update { it.copy(notifyStudyAwareness = enabled) }
        viewModelScope.launch {
            runCatching {
                withContext(Dispatchers.IO) {
                    notificationPrefs.studyAwareness = enabled
                    StudyReminderScheduler.apply(context)
                }
            }.onFailure {
                _state.update { it.copy(notifyStudyAwareness = prev) }
                _events.trySend("Could not update awareness reminder")
            }
        }
    }

    fun setNotifyStreakAlerts(enabled: Boolean) {
        val prev = _state.value.notifyStreakAlerts
        _state.update { it.copy(notifyStreakAlerts = enabled) }
        viewModelScope.launch {
            runCatching {
                withContext(Dispatchers.IO) {
                    notificationPrefs.streakAlerts = enabled
                }
            }.onFailure {
                _state.update { it.copy(notifyStreakAlerts = prev) }
                _events.trySend("Could not update achievement alerts")
            }
        }
    }

    /**
     * Enable push: request POST_NOTIFICATIONS on Android 13+ (needs an
     * Activity) then register the current FCM token for the signed-in user.
     */
    fun enableNotifications(activity: android.app.Activity) {
        fcmRegistrar.requestPermissionIfNeeded(activity)
        fcmRegistrar.registerForSignedInUser()
        val msg = if (session.isSignedIn) "Registering this device for notifications"
        else "Sign in to receive notifications on this device"
        _state.update { it.copy(message = msg) }
        _events.trySend(msg)
    }

    fun signOut() {
        if (_state.value.signingOut) return
        _state.update { it.copy(signingOut = true) }
        fcmRegistrar.unregisterAndSignOut(authRepository)
        _state.value = SettingsUiState(user = null, message = "Signed out")
        _events.trySend("Signed out")
    }

    fun deleteAccount(onComplete: (Boolean) -> Unit = {}) {
        if (_state.value.deletingAccount) return
        _state.update { it.copy(deletingAccount = true, message = null) }
        viewModelScope.launch {
            when (val res = withContext(Dispatchers.IO) { authRepository.deleteAccount() }) {
                is AuthRepository.Result.Success -> {
                    val msg = res.message ?: "Account permanently deleted."
                    _state.update {
                        it.copy(
                            user = null,
                            deletingAccount = false,
                            message = msg,
                        )
                    }
                    _events.trySend(msg)
                    onComplete(true)
                }
                is AuthRepository.Result.Failure -> {
                    _state.update {
                        it.copy(
                            deletingAccount = false,
                            message = res.message,
                        )
                    }
                    _events.trySend(res.message)
                    onComplete(false)
                }
            }
        }
    }

    fun clearMessage() {
        _state.update { it.copy(message = null) }
    }
}
