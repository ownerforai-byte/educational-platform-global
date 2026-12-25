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
import com.ravikisan.platform.compose.data.repository.SharedProfileSnapshot
import com.ravikisan.platform.compose.data.repository.UserProfileStore
import com.ravikisan.platform.compose.data.session.SessionStore
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.channels.Channel
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.receiveAsFlow
import kotlinx.coroutines.flow.update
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
    private val userProfileStore: UserProfileStore,
) : ViewModel() {

    private val _state = MutableStateFlow(ProfileEditUiState())
    val state: StateFlow<ProfileEditUiState> = _state.asStateFlow()

    private val _events = Channel<String>(Channel.BUFFERED)
    val events = _events.receiveAsFlow()

    private var usernameJob: Job? = null

    init {
        load()
    }

    fun load() {
        if (!session.isSignedIn) {
            _state.value = ProfileEditUiState(loading = false, signedIn = false, error = "Sign in to edit your profile.")
            return
        }
        _state.update { it.copy(loading = true, signedIn = true, error = null) }
        viewModelScope.launch {
            withContext(Dispatchers.IO) { repository.loadProfile() }.fold(
                onSuccess = { me ->
                    val profile = me.profile
                    if (profile == null) {
                        _state.update { it.copy(loading = false, error = "Could not load profile") }
                    } else {
                        val form = formFrom(profile)
                        userProfileStore.publish(
                            SharedProfileSnapshot(
                                userId = profile.id.ifBlank { session.getUser()?.id.orEmpty() },
                                fullName = profile.fullName,
                                username = profile.username,
                                bio = profile.bio,
                                location = profile.location,
                                website = profile.website,
                                visibility = profile.visibility.ifBlank { "public" },
                                extras = profile.extras ?: ProfileExtrasDto(),
                                avatarUrl = profile.avatarUrl,
                                coverUrl = profile.coverUrl,
                                followers = me.stats?.followers,
                                following = me.stats?.following,
                                posts = me.stats?.posts,
                            ),
                        )
                        _state.update {
                            it.copy(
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
                    }
                },
                onFailure = { e ->
                    val msg = e.message ?: "Could not load profile"
                    _state.update { it.copy(loading = false, error = msg) }
                    _events.trySend(msg)
                },
            )
        }
    }

    fun onFieldChange(field: String, value: String) {
        if (_state.value.saving) return
        _state.update { current ->
            val form = current.form
            val next = when (field) {
                "fullName" -> form.copy(fullName = value)
                "username" -> form.copy(username = value.lowercase())
                "bio" -> form.copy(bio = value)
                "location" -> form.copy(location = value)
                "website" -> form.copy(website = value)
                "visibility" -> form.copy(visibility = value)
                else -> form
            }
            current.copy(form = next, message = null)
        }
        if (field == "username") scheduleUsernameCheck(_state.value.form.username)
    }

    fun onExtrasChange(key: String, value: String) {
        if (_state.value.saving) return
        _state.update { current ->
            val e = current.form.extras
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
            current.copy(form = current.form.copy(extras = next), message = null)
        }
    }

    private fun scheduleUsernameCheck(rawName: String) {
        usernameJob?.cancel()
        val name = rawName.trim().lowercase()
        if (name.length < 3 || name == (_state.value.originalUsername ?: "")) {
            _state.update { it.copy(usernameStatus = null) }
            return
        }
        usernameJob = viewModelScope.launch {
            delay(400)
            withContext(Dispatchers.IO) { repository.checkUsername(name) }.fold(
                onSuccess = { r -> _state.update { it.copy(usernameStatus = if (r.available) "Available" else "Taken") } },
                onFailure = { _state.update { it.copy(usernameStatus = null) } },
            )
        }
    }

    fun save(onSaved: (String) -> Unit = {}) {
        val previousState = _state.value
        if (previousState.saving || previousState.uploadingKind != null || !previousState.dirty) return
        val previousSnapshot = userProfileStore.profile.value
        val previousUser = session.getUser()
        val targetForm = previousState.form

        // Optimistic update: reflect immediately across Edit Profile, Profile, and Shell.
        _state.update {
            it.copy(
                saving = true,
                baseline = targetForm,
                originalUsername = targetForm.username.ifBlank { null },
                displayName = targetForm.fullName,
                message = null,
            )
        }
        userProfileStore.update { snap ->
            snap.copy(
                fullName = targetForm.fullName,
                username = targetForm.username.ifBlank { null },
                bio = targetForm.bio.ifBlank { null },
                location = targetForm.location.ifBlank { null },
                website = targetForm.website.ifBlank { null },
                visibility = targetForm.visibility.ifBlank { "public" },
                extras = targetForm.extras,
            )
        }
        previousUser?.let {
            session.setUser(it.copy(fullName = targetForm.fullName))
        }

        viewModelScope.launch {
            val request = ProfileUpdateRequest(
                fullName = targetForm.fullName,
                username = targetForm.username,
                bio = targetForm.bio,
                location = targetForm.location,
                website = targetForm.website,
                visibility = targetForm.visibility,
                extras = targetForm.extras,
            )
            withContext(Dispatchers.IO) { repository.save(request) }.fold(
                onSuccess = { profile ->
                    val saved = formFrom(profile)
                    userProfileStore.publish(
                        (previousSnapshot ?: SharedProfileSnapshot(userId = profile.id)).copy(
                            userId = profile.id.ifBlank { previousUser?.id.orEmpty() },
                            fullName = profile.fullName,
                            username = profile.username,
                            bio = profile.bio,
                            location = profile.location,
                            website = profile.website,
                            visibility = profile.visibility.ifBlank { "public" },
                            extras = profile.extras ?: ProfileExtrasDto(),
                            avatarUrl = profile.avatarUrl,
                            coverUrl = profile.coverUrl,
                        ),
                    )
                    previousUser?.let { session.setUser(it.copy(fullName = profile.fullName)) }
                    _state.update {
                        it.copy(
                            saving = false,
                            form = saved,
                            baseline = saved,
                            originalUsername = profile.username,
                            displayName = profile.fullName,
                            avatarUrl = profile.avatarUrl,
                            coverUrl = profile.coverUrl,
                            message = "Profile saved.",
                        )
                    }
                    _events.trySend("Profile saved.")
                    onSaved(com.ravikisan.platform.compose.ui.screens.users.UsersViewModel.profilePath(profile.username, profile.id))
                },
                onFailure = { e ->
                    val err = e.message ?: "Save failed"
                    // Roll back optimistic state cleanly.
                    userProfileStore.restore(previousSnapshot)
                    previousUser?.let { session.setUser(it) }
                    _state.value = previousState.copy(saving = false, message = err)
                    _events.trySend(err)
                },
            )
        }
    }

    fun uploadImage(kind: ProfileImageKind, uri: Uri?, resolver: ContentResolver) {
        if (uri == null || _state.value.uploadingKind != null || _state.value.saving) return
        val prevAvatar = _state.value.avatarUrl
        val prevCover = _state.value.coverUrl
        val prevSnapshot = userProfileStore.profile.value
        val preview = uri.toString()

        // Optimistically display the chosen image immediately.
        _state.update {
            it.copy(
                uploadingKind = kind,
                avatarUrl = if (kind == ProfileImageKind.AVATAR) preview else it.avatarUrl,
                coverUrl = if (kind == ProfileImageKind.COVER) preview else it.coverUrl,
                message = null,
            )
        }
        userProfileStore.update { snap ->
            if (kind == ProfileImageKind.AVATAR) snap.copy(avatarUrl = preview)
            else snap.copy(coverUrl = preview)
        }

        viewModelScope.launch {
            val input = withContext(Dispatchers.IO) {
                try {
                    val mimeType = resolver.getType(uri)
                    if (mimeType != null && !mimeType.startsWith("image/")) {
                        error("Only image files are supported.")
                    }
                    val contentType = mimeType ?: "application/octet-stream"
                    val bytes = resolver.openInputStream(uri)?.use { stream ->
                        readImageBytes(stream)
                    } ?: error("Could not read the selected image.")
                    Result.success(bytes to contentType)
                } catch (cancelled: CancellationException) {
                    throw cancelled
                } catch (e: Exception) {
                    Result.failure(e)
                }
            }
            input.fold(
                onSuccess = { (bytes, contentType) -> performImageUpload(kind, bytes, contentType, prevAvatar, prevCover, prevSnapshot) },
                onFailure = { e ->
                    imageWriteFailed(e.message ?: "Could not read the selected image.", prevAvatar, prevCover, prevSnapshot)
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
            _state.update { it.copy(message = message) }
            _events.trySend(message)
            return
        }
        val prevAvatar = _state.value.avatarUrl
        val prevCover = _state.value.coverUrl
        val prevSnapshot = userProfileStore.profile.value
        _state.update { it.copy(uploadingKind = kind, message = null) }
        viewModelScope.launch { performImageUpload(kind, bytes, contentType, prevAvatar, prevCover, prevSnapshot) }
    }

    private suspend fun performImageUpload(
        kind: ProfileImageKind,
        bytes: ByteArray,
        contentType: String,
        prevAvatar: String?,
        prevCover: String?,
        prevSnapshot: SharedProfileSnapshot?,
    ) {
        withContext(Dispatchers.IO) { repository.uploadImage(kind, bytes, contentType) }.fold(
            onSuccess = { result -> applyImageChange(kind, result, removed = false, prevAvatar, prevCover, prevSnapshot) },
            onFailure = { e -> imageWriteFailed(e.message ?: "Could not update the image.", prevAvatar, prevCover, prevSnapshot) },
        )
    }

    fun removeImage(kind: ProfileImageKind) {
        if (_state.value.uploadingKind != null || _state.value.saving) return
        val prevAvatar = _state.value.avatarUrl
        val prevCover = _state.value.coverUrl
        val prevSnapshot = userProfileStore.profile.value

        // Optimistically clear immediately.
        _state.update {
            it.copy(
                uploadingKind = kind,
                avatarUrl = if (kind == ProfileImageKind.AVATAR) null else it.avatarUrl,
                coverUrl = if (kind == ProfileImageKind.COVER) null else it.coverUrl,
                message = null,
            )
        }
        userProfileStore.update { snap ->
            if (kind == ProfileImageKind.AVATAR) snap.copy(avatarUrl = null)
            else snap.copy(coverUrl = null)
        }

        viewModelScope.launch {
            withContext(Dispatchers.IO) { repository.removeImage(kind) }.fold(
                onSuccess = { result -> applyImageChange(kind, result, removed = true, prevAvatar, prevCover, prevSnapshot) },
                onFailure = { e -> imageWriteFailed(e.message ?: "Could not remove the image.", prevAvatar, prevCover, prevSnapshot) },
            )
        }
    }

    private fun applyImageChange(
        kind: ProfileImageKind,
        result: ProfileImageChangeResponse,
        removed: Boolean,
        prevAvatar: String?,
        prevCover: String?,
        prevSnapshot: SharedProfileSnapshot?,
    ) {
        val profile = result.profile
        if (profile == null) {
            imageWriteFailed("Could not update the image.", prevAvatar, prevCover, prevSnapshot)
            return
        }
        val label = if (kind == ProfileImageKind.AVATAR) "Profile picture" else "Cover image"
        val msg = "$label ${if (removed) "removed" else "updated"}."
        userProfileStore.publish(
            (prevSnapshot ?: SharedProfileSnapshot(userId = profile.id)).copy(
                avatarUrl = profile.avatarUrl,
                coverUrl = profile.coverUrl,
                fullName = profile.fullName,
            ),
        )
        _state.update {
            it.copy(
                uploadingKind = null,
                avatarUrl = profile.avatarUrl,
                coverUrl = profile.coverUrl,
                displayName = profile.fullName,
                storage = result.storage ?: it.storage,
                message = msg,
            )
        }
        _events.trySend(msg)
    }

    private fun imageWriteFailed(
        message: String,
        prevAvatar: String?,
        prevCover: String?,
        prevSnapshot: SharedProfileSnapshot?,
    ) {
        userProfileStore.restore(prevSnapshot)
        _state.update {
            it.copy(
                uploadingKind = null,
                avatarUrl = prevAvatar,
                coverUrl = prevCover,
                message = message,
            )
        }
        _events.trySend(message)
    }

    fun cancel() {
        val baseline = _state.value.baseline ?: return
        _state.update { it.copy(form = baseline, message = null, usernameStatus = null) }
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