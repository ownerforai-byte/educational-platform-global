package com.ravikisan.platform.compose.ui.screens

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.ravikisan.platform.compose.core.contract.UserDto
import com.ravikisan.platform.compose.core.theme.ThemeIntensity
import com.ravikisan.platform.compose.core.theme.ThemeMode
import com.ravikisan.platform.compose.core.theme.ThemePreference
import com.ravikisan.platform.compose.data.api.AuthRepository
import com.ravikisan.platform.compose.ui.components.shell.SensoryPreferences
import com.ravikisan.platform.compose.data.fcm.FcmRegistrar
import com.ravikisan.platform.compose.data.session.SessionStore
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject
import android.content.Context
import dagger.hilt.android.qualifiers.ApplicationContext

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
    // Sensory feedback (device-local, see SensoryPreferences).
    val vibrationEnabled: Boolean = true,
    val soundEnabled: Boolean = true,
    val smoothnessEnabled: Boolean = true,
)

@HiltViewModel
class SettingsViewModel @Inject constructor(
    private val session: SessionStore,
    private val authRepository: AuthRepository,
    private val fcmRegistrar: FcmRegistrar,
    @ApplicationContext private val context: Context,
) : ViewModel() {

    private val _state = MutableStateFlow(SettingsUiState())
    val state: StateFlow<SettingsUiState> = _state.asStateFlow()

    private val themePreference = ThemePreference(context)
    private val sensoryPreferences = SensoryPreferences(context)

    init {
        loadThemeMode()
        loadSensoryPreferences()
    }

    private fun loadThemeMode() {
        _state.value = _state.value.copy(
            themeMode = themePreference.getThemeMode(),
            themesEnabled = themePreference.isThemesEnabled(),
            themeIntensity = themePreference.getThemeIntensity(),
        )
    }

    private fun loadSensoryPreferences() {
        _state.value = _state.value.copy(
            vibrationEnabled = sensoryPreferences.isVibrationEnabled(),
            soundEnabled = sensoryPreferences.isSoundEnabled(),
            smoothnessEnabled = sensoryPreferences.isSmoothnessEnabled(),
        )
    }

    /** Re-read the session (on screen entry and on every resume). */
    fun refresh() {
        _state.value = _state.value.copy(user = if (session.isSignedIn) session.getUser() else null)
        loadThemeMode()
        loadSensoryPreferences()
    }

    /** Persist the vibration switch (device-local). */
    fun setVibrationEnabled(enabled: Boolean) {
        sensoryPreferences.setVibration(enabled)
        _state.value = _state.value.copy(
            vibrationEnabled = enabled,
            message = if (enabled) "Vibration on" else "Vibration off",
        )
    }

    /** Persist the sound-effects switch (device-local). */
    fun setSoundEnabled(enabled: Boolean) {
        sensoryPreferences.setSound(enabled)
        _state.value = _state.value.copy(
            soundEnabled = enabled,
            message = if (enabled) "Sound effects on" else "Sound effects off",
        )
    }

    /** Persist the smoothness switch (device-local). */
    fun setSmoothnessEnabled(enabled: Boolean) {
        sensoryPreferences.setSmoothness(enabled)
        _state.value = _state.value.copy(
            smoothnessEnabled = enabled,
            message = if (enabled) "Smooth animations on" else "Smooth animations off",
        )
    }

    /** Update the theme mode and persist it. */
    fun setThemeMode(mode: ThemeMode) {
        themePreference.setThemeMode(mode)
        _state.value = _state.value.copy(themeMode = mode, message = "Theme updated")
    }

    fun setThemesEnabled(enabled: Boolean) {
        themePreference.setThemesEnabled(enabled)
        _state.value = _state.value.copy(
            themesEnabled = enabled,
            message = if (enabled) "Custom themes enabled" else "Plain theme active",
        )
    }

    fun setThemeIntensity(intensity: ThemeIntensity) {
        themePreference.setThemeIntensity(intensity)
        _state.value = _state.value.copy(themeIntensity = intensity, message = "Theme intensity set to ${intensity.displayLabel}")
    }

    /**
     * Enable push: request POST_NOTIFICATIONS on Android 13+ (needs an
     * Activity) then register the current FCM token for the signed-in user.
     */
    fun enableNotifications(activity: android.app.Activity) {
        fcmRegistrar.requestPermissionIfNeeded(activity)
        fcmRegistrar.registerForSignedInUser()
        _state.value = _state.value.copy(
            message = if (session.isSignedIn) "Registering this device for notifications"
            else "Sign in to receive notifications on this device",
        )
    }

    fun signOut() {
        if (_state.value.signingOut) return
        _state.value = _state.value.copy(signingOut = true)
        fcmRegistrar.unregisterAndSignOut(authRepository)
        _state.value = SettingsUiState(user = null, message = "Signed out")
    }

    fun deleteAccount(onComplete: (Boolean) -> Unit = {}) {
        if (_state.value.deletingAccount) return
        _state.value = _state.value.copy(deletingAccount = true, message = null)
        viewModelScope.launch {
            when (val res = authRepository.deleteAccount()) {
                is AuthRepository.Result.Success -> {
                    _state.value = _state.value.copy(
                        user = null,
                        deletingAccount = false,
                        message = res.message ?: "Account permanently deleted.",
                    )
                    onComplete(true)
                }
                is AuthRepository.Result.Failure -> {
                    _state.value = _state.value.copy(
                        deletingAccount = false,
                        message = res.message,
                    )
                    onComplete(false)
                }
            }
        }
    }

    fun clearMessage() {
        _state.value = _state.value.copy(message = null)
    }
}
