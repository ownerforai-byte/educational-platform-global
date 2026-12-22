package com.ravikisan.platform.compose.ui.screens.profileedit

import android.content.ContentResolver
import android.net.Uri
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.ravikisan.platform.compose.core.contract.ProfileExtrasDto
import com.ravikisan.platform.compose.core.contract.ProfileImageChangeResponse
import com.ravikisan.platform.compose.core.contract.ProfileImageKind
import com.ravikisan.platform.compose.core.contract.ProfileUpdateRequest
import com.ravikisan.platform.compose.core.contract.PublicProfileDto
import com.ravikisan.platform.compose.core.contract.StorageInfoDto
import com.ravikisan.platform.compose.data.repository.ClusterEProfileEditRepository
import com.ravikisan.platform.compose.data.session.SessionStore
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.io.ByteArrayOutputStream
import java.io.InputStream
import javax.inject.Inject

/**
 * /profile/edit (Wave 3 cluster E). Mirrors features/profile/profile-edit-form:
 * loads the public profile, edits the text fields + visibility + optional extras,
 * tracks dirty state against a baseline, debounces a username availability check,
 * and saves through the EXISTING profile routes. Avatar and cover changes use
 * the website's independent raw-binary upload/delete pipeline. The live /profile
 * screen is untouched.
 */
data class ProfileForm(
    val fullName: String = "",
    val username: String = "",
    val bio: String = "",
    val location: String = "",
    val website: String = "",
    val visibility: String = "public",
    val extras: ProfileExtrasDto = ProfileExtrasDto(),
)

data class ProfileEditUiState(
    val loading: Boolean = true,
    val signedIn: Boolean = false,
    val form: ProfileForm = ProfileForm(),
    val baseline: ProfileForm? = null,
    val originalUsername: String? = null,
    val saving: Boolean = false,
    val uploadingKind: ProfileImageKind? = null,
    val message: String? = null,
    val usernameStatus: String? = null,
    val storage: StorageInfoDto? = null,
    val avatarUrl: String? = null,
    val coverUrl: String? = null,
    val displayName: String = "",
    val error: String? = null,
) {
    val dirty: Boolean get() = baseline != null && form != baseline
}

@HiltViewModel
class ProfileEditViewModel @Inject constructor(
    private val repository: ClusterEProfileEditRepository,
    private val session: SessionStore,
) : ViewModel() {

    private val _state = MutableStateFlow(ProfileEditUiState())
    val state: StateFlow<ProfileEditUiState> = _state.asStateFlow()

    private var usernameJob: Job? = null

    init {
        load()
    }

    fun load() {
        if (!session.isSignedIn) {
            _state.value = ProfileEditUiState(loading = false, signedIn = false, error = "Sign in to edit your profile.")
            return
        }
        _state.value = _state.value.copy(loading = true, signedIn = true, error = null)
        viewModelScope.launch {
            repository.loadProfile().fold(
                onSuccess = { me ->
                    val profile = me.profile
                    if (profile == null) {
                        _state.value = _state.value.copy(loading = false, error = "Could not load profile")
                    } else {
                        val form = formFrom(profile)
                        _state.value = _state.value.copy(
                            loading = false,
                            form = form,
                            baseline = form,
                            originalUsername = profile.username,
                            storage = me.storage,
                            avatarUrl = profile.avatarUrl,
                            coverUrl = profile.coverUrl,
                            displayName = profile.fullName,
                        )
                    }
                },
                onFailure = { e ->
                    _state.value = _state.value.copy(loading = false, error = e.message ?: "Could not load profile")
                },
            )
        }
    }

    fun onFieldChange(field: String, value: String) {
        if (_state.value.saving) return
        val form = _state.value.form
        val next = when (field) {
            "fullName" -> form.copy(fullName = value)
            "username" -> form.copy(username = value.lowercase())
            "bio" -> form.copy(bio = value)
            "location" -> form.copy(location = value)
            "website" -> form.copy(website = value)
            "visibility" -> form.copy(visibility = value)
            else -> form
        }
        _state.value = _state.value.copy(form = next, message = null)
        if (field == "username") scheduleUsernameCheck(next.username)
    }

    fun onExtrasChange(key: String, value: String) {
        if (_state.value.saving) return
        val e = _state.value.form.extras
        val next = when (key) {
            "occupation" -> e.copy(occupation = value)
            "education" -> e.copy(education = value)
            "skills" -> e.copy(skills = value)
            "interests" -> e.copy(interests = value)
            "portfolio" -> e.copy(portfolio = value)
            "intro" -> e.copy(intro = value)
            "github" -> e.copy(github = value)
            "twitter" -> e.copy(twitter = value)
            "linkedin" -> e.copy(linkedin = value)
            "instagram" -> e.copy(instagram = value)
            "youtube" -> e.copy(youtube = value)
            else -> e
        }
        _state.value = _state.value.copy(form = _state.value.form.copy(extras = next), message = null)
    }

    private fun scheduleUsernameCheck(rawName: String) {
        usernameJob?.cancel()
        val name = rawName.trim().lowercase()
        if (name.length < 3 || name == (_state.value.originalUsername ?: "")) {
            _state.value = _state.value.copy(usernameStatus = null)
            return
        }
        usernameJob = viewModelScope.launch {
            delay(400)
            repository.checkUsername(name).fold(
                onSuccess = { r -> _state.value = _state.value.copy(usernameStatus = if (r.available) "Available" else "Taken") },
                onFailure = { _state.value = _state.value.copy(usernameStatus = null) },
            )
        }
    }

    fun save(onSaved: (String) -> Unit = {}) {
        val s = _state.value
        if (s.saving || s.uploadingKind != null || !s.dirty) return
        _state.value = s.copy(saving = true, message = null)
        viewModelScope.launch {
            val request = ProfileUpdateRequest(
                fullName = s.form.fullName,
                username = s.form.username,
                bio = s.form.bio,
                location = s.form.location,
                website = s.form.website,
                visibility = s.form.visibility,
                extras = s.form.extras,
            )
            repository.save(request).fold(
                onSuccess = { profile ->
                    val saved = formFrom(profile)
                    _state.value = _state.value.copy(
                        saving = false,
                        form = saved,
                        baseline = saved,
                        originalUsername = profile.username,
                        displayName = profile.fullName,
                        avatarUrl = profile.avatarUrl,
                        coverUrl = profile.coverUrl,
                        message = "Profile saved.",
                    )
                    onSaved(com.ravikisan.platform.compose.ui.screens.users.UsersViewModel.profilePath(profile.username, profile.id))
                },
                onFailure = { e ->
                    _state.value = _state.value.copy(saving = false, message = e.message ?: "Save failed")
                },
            )
        }
    }

    fun uploadImage(kind: ProfileImageKind, uri: Uri?, resolver: ContentResolver) {
        if (uri == null || _state.value.uploadingKind != null || _state.value.saving) return
        _state.value = _state.value.copy(uploadingKind = kind, message = null)
        viewModelScope.launch {
            val input = withContext(Dispatchers.IO) {
                try {
                    val mimeType = resolver.getType(uri)
                    if (mimeType != null && !mimeType.startsWith("image/")) {
                        error("Only image files are supported.")
                    }
                    val contentType = mimeType ?: "application/octet-stream"
                    val bytes = resolver.openInputStream(uri)?.use { input ->
                        readImageBytes(input)
                    } ?: error("Could not read the selected image.")
                    Result.success(bytes to contentType)
                } catch (cancelled: CancellationException) {
                    throw cancelled
                } catch (e: Exception) {
                    Result.failure(e)
                }
            }
            input.fold(
                onSuccess = { (bytes, contentType) -> performImageUpload(kind, bytes, contentType) },
                onFailure = { e ->
                    _state.value = _state.value.copy(
                        uploadingKind = null,
                        message = e.message ?: "Could not read the selected image.",
                    )
                },
            )
        }
    }

    fun uploadImage(kind: ProfileImageKind, bytes: ByteArray, contentType: String) {
        if (_state.value.uploadingKind != null || _state.value.saving) return
        val message = when {
            bytes.isEmpty() -> "The selected image is empty."
            bytes.size > MAX_IMAGE_BYTES -> "Image size must be under 25 MB."
            contentType != "application/octet-stream" && !contentType.startsWith("image/") -> "Only image files are supported."
            else -> null
        }
        if (message != null) {
            _state.value = _state.value.copy(message = message)
            return
        }
        _state.value = _state.value.copy(uploadingKind = kind, message = null)
        viewModelScope.launch { performImageUpload(kind, bytes, contentType) }
    }

    private suspend fun performImageUpload(kind: ProfileImageKind, bytes: ByteArray, contentType: String) {
        repository.uploadImage(kind, bytes, contentType).fold(
            onSuccess = { result -> applyImageChange(kind, result, removed = false) },
            onFailure = { e -> imageWriteFailed(e.message ?: "Could not update the image.") },
        )
    }

    fun removeImage(kind: ProfileImageKind) {
        if (_state.value.uploadingKind != null || _state.value.saving) return
        _state.value = _state.value.copy(uploadingKind = kind, message = null)
        viewModelScope.launch {
            repository.removeImage(kind).fold(
                onSuccess = { result -> applyImageChange(kind, result, removed = true) },
                onFailure = { e -> imageWriteFailed(e.message ?: "Could not remove the image.") },
            )
        }
    }

    private fun applyImageChange(kind: ProfileImageKind, result: ProfileImageChangeResponse, removed: Boolean) {
        val profile = result.profile
        if (profile == null) {
            imageWriteFailed("Could not update the image.")
            return
        }
        val label = if (kind == ProfileImageKind.AVATAR) "Profile picture" else "Cover image"
        _state.value = _state.value.copy(
            uploadingKind = null,
            avatarUrl = profile.avatarUrl,
            coverUrl = profile.coverUrl,
            displayName = profile.fullName,
            storage = result.storage ?: _state.value.storage,
            message = "$label ${if (removed) "removed" else "updated"}.",
        )
    }

    private fun imageWriteFailed(message: String) {
        _state.value = _state.value.copy(uploadingKind = null, message = message)
    }

    fun cancel() {
        val baseline = _state.value.baseline ?: return
        _state.value = _state.value.copy(form = baseline, message = null, usernameStatus = null)
    }

    private fun readImageBytes(input: InputStream): ByteArray {
        val output = ByteArrayOutputStream()
        val buffer = ByteArray(DEFAULT_BUFFER_SIZE)
        var total = 0
        while (true) {
            val read = input.read(buffer)
            if (read < 0) break
            total += read
            if (total > MAX_IMAGE_BYTES) error("Image size must be under 25 MB.")
            output.write(buffer, 0, read)
        }
        return output.toByteArray()
    }

    private fun formFrom(profile: PublicProfileDto): ProfileForm = ProfileForm(
        fullName = profile.fullName,
        username = profile.username ?: "",
        bio = profile.bio ?: "",
        location = profile.location ?: "",
        website = profile.website ?: "",
        visibility = profile.visibility.ifBlank { "public" },
        extras = profile.extras ?: ProfileExtrasDto(),
    )

    override fun onCleared() {
        usernameJob?.cancel()
        super.onCleared()
    }

    private companion object {
        const val MAX_IMAGE_BYTES = 25 * 1024 * 1024
    }
}