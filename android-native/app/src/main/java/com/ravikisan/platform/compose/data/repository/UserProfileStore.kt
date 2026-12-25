package com.ravikisan.platform.compose.data.repository

import com.ravikisan.platform.compose.core.contract.ProfileExtrasDto
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import javax.inject.Inject
import javax.inject.Singleton

/**
 * Shared immutable snapshot of the signed-in user's public profile.
 * Acts as the single source of truth across Profile, Edit Profile, and the App Shell
 * so optimistic updates (photo, name, bio, interests, username) propagate instantly
 * to every screen observing it, and roll back cleanly on API failure.
 */
data class SharedProfileSnapshot(
    val userId: String = "",
    val fullName: String = "",
    val username: String? = null,
    val bio: String? = null,
    val location: String? = null,
    val website: String? = null,
    val visibility: String = "public",
    val extras: ProfileExtrasDto = ProfileExtrasDto(),
    val avatarUrl: String? = null,
    val coverUrl: String? = null,
    val followers: Int? = null,
    val following: Int? = null,
    val posts: Int? = null,
)

@Singleton
class UserProfileStore @Inject constructor() {
    private val _profile = MutableStateFlow<SharedProfileSnapshot?>(null)
    val profile: StateFlow<SharedProfileSnapshot?> = _profile.asStateFlow()

    fun publish(snapshot: SharedProfileSnapshot) {
        _profile.value = snapshot
    }

    fun update(transform: (SharedProfileSnapshot) -> SharedProfileSnapshot) {
        _profile.update { current -> current?.let(transform) }
    }

    fun restore(snapshot: SharedProfileSnapshot?) {
        _profile.value = snapshot
    }

    fun clear() {
        _profile.value = null
    }
}
