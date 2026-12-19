package com.ravikisan.platform.compose.ui.screens.auth

import com.ravikisan.platform.compose.core.contract.UserDto
import com.ravikisan.platform.compose.data.auth.FirebaseAuthBridge
import com.ravikisan.platform.compose.data.session.SessionStore
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

class ChangePasswordViewModelTest {

    private class FakeSessionStore(
        initialUser: UserDto? = UserDto(id = "u1", email = "student@example.com", fullName = "Student"),
        initialToken: String? = "old-token",
    ) : SessionStore {
        private var token: String? = initialToken
        private var user: UserDto? = initialUser

        override fun getAccessToken(): String? = token
        override fun setAccessToken(token: String) { this.token = token }
        override fun getUser(): UserDto? = user
        override fun setUser(user: UserDto) { this.user = user }
        override val isSignedIn: Boolean get() = !token.isNullOrBlank() && user != null
        override fun clear() { token = null; user = null }
    }

    private class FakeBridge(
        private val hasPassword: Boolean = true,
        private val changeResult: () -> Result<String?> = { Result.success("fresh-token-123") },
        private val resetResult: () -> Result<Unit> = { Result.success(Unit) },
    ) : FirebaseAuthBridge {
        var lastCurrent: String? = null
        var lastNew: String? = null
        var lastEmailFallback: String? = null
        var lastResetEmail: String? = null

        override suspend fun signInWithEmail(email: String, password: String): String = "tok"
        override suspend fun signUpWithEmail(fullName: String, email: String, password: String): String = "tok"
        override suspend fun signInWithGoogleIdToken(googleIdToken: String): String = "tok"
        override fun hasPasswordProvider(): Boolean = hasPassword
        override suspend fun changePassword(
            currentPassword: String,
            newPassword: String,
            emailFallback: String?,
        ): String? {
            lastCurrent = currentPassword
            lastNew = newPassword
            lastEmailFallback = emailFallback
            return changeResult().getOrThrow()
        }
        override suspend fun sendPasswordResetEmail(email: String) {
            lastResetEmail = email
            resetResult().getOrThrow()
        }
        override fun signOut() {}
    }

    @Test
    fun `change password updates done state and rotates stored access token`() {
        val store = FakeSessionStore()
        val bridge = FakeBridge(changeResult = { Result.success("rotated-id-token") })
        val vm = ChangePasswordViewModel(bridge, store, CoroutineScope(Dispatchers.Unconfined))

        vm.change("oldPass123", "newPass456")

        assertTrue(vm.state.value.done)
        assertNull(vm.state.value.error)
        assertEquals("rotated-id-token", store.getAccessToken())
        assertEquals("oldPass123", bridge.lastCurrent)
        assertEquals("newPass456", bridge.lastNew)
        assertEquals("student@example.com", bridge.lastEmailFallback)
    }

    @Test
    fun `wrong credential error maps to readable current password message`() {
        val store = FakeSessionStore()
        val bridge = FakeBridge(
            changeResult = { Result.failure(IllegalStateException("The supplied auth credential is incorrect.")) },
        )
        val vm = ChangePasswordViewModel(bridge, store, CoroutineScope(Dispatchers.Unconfined))

        vm.change("wrong", "newPass456")

        assertFalse(vm.state.value.done)
        assertEquals("Current password is incorrect.", vm.state.value.error)
    }

    @Test
    fun `google only account switches to password setup guidance`() {
        val store = FakeSessionStore()
        val bridge = FakeBridge(
            hasPassword = true,
            changeResult = { Result.failure(IllegalStateException("NO_PASSWORD_PROVIDER")) },
        )
        val vm = ChangePasswordViewModel(bridge, store, CoroutineScope(Dispatchers.Unconfined))

        vm.change("anything", "newPass456")

        assertFalse(vm.state.value.hasPasswordProvider)
        assertTrue(vm.state.value.error.orEmpty().contains("Google Sign-In"))
    }

    @Test
    fun `sendResetEmail sends link to signed in user email`() {
        val store = FakeSessionStore()
        val bridge = FakeBridge()
        val vm = ChangePasswordViewModel(bridge, store, CoroutineScope(Dispatchers.Unconfined))

        vm.sendResetEmail()

        assertEquals("student@example.com", bridge.lastResetEmail)
        assertEquals("student@example.com", vm.state.value.resetSentTo)
        assertNull(vm.state.value.error)
    }
}
