package com.ravikisan.platform.compose.data

import com.ravikisan.platform.compose.core.contract.AuthResponse
import com.ravikisan.platform.compose.core.contract.MeResponse
import com.ravikisan.platform.compose.core.contract.UserDto
import com.ravikisan.platform.compose.data.api.AuthRepository
import com.ravikisan.platform.compose.data.auth.FirebaseAuthBridge
import kotlinx.coroutines.runBlocking
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Before
import org.junit.Test

/**
 * JVM tests for [AuthRepository] error paths and session side effects.
 * No Android, no OkHttp — [FakeRnApi] replays scripted [retrofit2.Response]s.
 */
class AuthRepositoryTest {

    private lateinit var api: FakeRnApi
    private lateinit var session: FakeSessionStore
    private lateinit var repo: AuthRepository

    private val user = UserDto(id = "u1", email = "a@b.c", fullName = "Ravi", sparkBalance = 42)

    @Before
    fun setUp() {
        api = FakeRnApi()
        session = FakeSessionStore()
        repo = AuthRepository(api, session)
    }

    // ── login ──────────────────────────────────────────────────────────────

    @Test
    fun `login success stores token and user`() = runBlocking {
        api.loginResponse = retrofit2.Response.success(
            AuthResponse(user = user, accessToken = "tok-1"),
        )
        val result = repo.login("a@b.c", "secret1")
        assertTrue(result is AuthRepository.Result.Success)
        assertEquals("tok-1", session.storedToken)
        assertEquals("Ravi", session.storedUser?.fullName)
        assertEquals(1, session.setTokenCount)
        assertEquals(0, session.clearedCount)
    }

    @Test
    fun `login 401 wipes any existing session`() = runBlocking {
        session.setAccessToken("stale-token")
        api.loginResponse = FakeRnApi.error(401, """{"error":"Invalid credentials"}""")
        val result = repo.login("a@b.c", "wrong")
        assertTrue(result is AuthRepository.Result.Failure)
        assertEquals(401, (result as AuthRepository.Result.Failure).status)
        assertNull(session.storedToken)
        assertEquals(1, session.clearedCount)
    }

    @Test
    fun `login 403 also wipes session`() = runBlocking {
        session.setAccessToken("stale-token")
        api.loginResponse = FakeRnApi.error(403, """{"error":"Forbidden"}""")
        val result = repo.login("a@b.c", "x")
        assertEquals(403, (result as AuthRepository.Result.Failure).status)
        assertNull(session.storedToken)
    }

    @Test
    fun `login 400 parses error body message`() = runBlocking {
        api.loginResponse = FakeRnApi.error(400, """{"error":"Invalid email or password format"}""")
        val result = repo.login("not-an-email", "x")
        val failure = result as AuthRepository.Result.Failure
        assertEquals(400, failure.status)
        assertEquals("Invalid email or password format", failure.message)
        assertNull(session.storedToken) // nothing stored on failure
    }

    @Test
    fun `login success without token is a failure with message (202-style gate)`() = runBlocking {
        api.loginResponse = retrofit2.Response.success(
            AuthResponse(message = "Awaiting approval"),
        )
        val result = repo.login("a@b.c", "secret1")
        val failure = result as AuthRepository.Result.Failure
        assertEquals("Awaiting approval", failure.message)
        assertNull(session.storedToken)
    }

    @Test
    fun `network exception becomes Failure with truncated message`() = runBlocking {
        api.loginError = java.io.IOException("connection refused, plus a very long tail " + "x".repeat(500))
        val result = repo.login("a@b.c", "secret1")
        val failure = result as AuthRepository.Result.Failure
        assertTrue(failure.message.length <= 301)
        assertNull(session.storedToken)
    }

    // ── signup ─────────────────────────────────────────────────────────────

    @Test
    fun `signup success stores session`() = runBlocking {
        api.signupResponse = retrofit2.Response.success(
            AuthResponse(user = user, accessToken = "tok-2"),
        )
        val result = repo.signup("Ravi Kisan", "a@b.c", "secret12")
        assertTrue(result is AuthRepository.Result.Success)
        assertEquals("tok-2", session.storedToken)
        assertEquals("Ravi Kisan", api.signupBodies.single().fullName)
    }

    @Test
    fun `signup 409 conflict surfaces server message`() = runBlocking {
        api.signupResponse = FakeRnApi.error(409, """{"error":"Email already registered"}""")
        val result = repo.signup("Ravi Kisan", "a@b.c", "secret12")
        assertEquals("Email already registered", (result as AuthRepository.Result.Failure).message)
    }

    // ── refreshMe ──────────────────────────────────────────────────────────

    @Test
    fun `me success updates stored user`() = runBlocking {
        session.setAccessToken("tok")
        api.meResponse = retrofit2.Response.success(MeResponse(user = user))
        val result = repo.refreshMe()
        assertTrue(result is AuthRepository.Result.Success)
        assertEquals(42, session.storedUser?.sparkBalance)
        assertEquals(1, api.meCalls)
        assertEquals("Bearer tok", api.lastMeAuthorization)
    }

    @Test
    fun `me 401 clears session (dead-token guard)`() = runBlocking {
        session.setAccessToken("dead")
        api.meResponse = FakeRnApi.error(401, """{"error":"Expired"}""")
        val result = repo.refreshMe()
        assertTrue(result is AuthRepository.Result.Failure)
        assertNull(session.storedToken)
    }

    @Test
    fun `me malformed error body still reports failure without crashing`() = runBlocking {
        session.setAccessToken("tok")
        api.meResponse = FakeRnApi.error(500, "<html>not json</html>")
        val result = repo.refreshMe()
        val failure = result as AuthRepository.Result.Failure
        assertEquals(500, failure.status)
        assertNotNull(failure.message)
        assertEquals("tok", session.storedToken) // non-auth errors keep the session
    }

    // ── signOut ────────────────────────────────────────────────────────────

    @Test
    fun `signOut clears session`() = runBlocking {
        session.setAccessToken("tok")
        session.setUser(user)
        repo.signOut()
        assertNull(session.storedToken)
        assertNull(session.storedUser)
        assertEquals(1, session.clearedCount)
    }

    @Test
    fun `firebase bridge sends idToken for email login, signup, and google sign-in`() = runBlocking {
        var signedOut = false
        val bridge = object : FirebaseAuthBridge {
            override suspend fun signInWithEmail(email: String, password: String) = "fb-email-tok"
            override suspend fun signUpWithEmail(fullName: String, email: String, password: String) = "fb-signup-tok"
            override suspend fun signInWithGoogleIdToken(googleIdToken: String) = "fb-google-tok"
            override fun signOut() { signedOut = true }
        }
        val fbRepo = AuthRepository(api, session, bridge)
        api.loginResponse = retrofit2.Response.success(AuthResponse(user = user, accessToken = "fb-email-tok"))
        api.signupResponse = retrofit2.Response.success(AuthResponse(user = user, accessToken = "fb-signup-tok"))

        assertTrue(fbRepo.login("a@b.c", "secret123") is AuthRepository.Result.Success)
        assertEquals("fb-email-tok", api.loginBodies.last().idToken)
        assertNull(api.loginBodies.last().password)

        assertTrue(fbRepo.signup("Ravi", "a@b.c", "secret123") is AuthRepository.Result.Success)
        assertEquals("fb-signup-tok", api.signupBodies.last().idToken)
        assertNull(api.signupBodies.last().password)

        assertTrue(fbRepo.googleLogin("raw-google-tok") is AuthRepository.Result.Success)
        assertEquals("fb-google-tok", api.loginBodies.last().idToken)

        fbRepo.signOut()
        assertTrue(signedOut)
    }

    // ── password recovery ────────────────────────────────────────────────

    @Test
    fun `forgot password posts the trimmed email`() = runBlocking {
        val result = repo.forgotPassword("  a@b.c  ")
        assertTrue(result is AuthRepository.Result.Success)
        assertEquals("a@b.c", api.forgotPasswordBodies.last().email)
    }

    @Test
    fun `forgot password 404 surfaces the no-account message`() = runBlocking {
        api.forgotPasswordResponse = FakeRnApi.error(
            404,
            """{"error":"There is no registered account with this email"}""",
        )
        val result = repo.forgotPassword("ghost@b.c")
        val failure = result as AuthRepository.Result.Failure
        assertEquals(404, failure.status)
        assertEquals("There is no registered account with this email", failure.message)
    }

    @Test
    fun `reset password with code goes through the backend`() = runBlocking {
        val result = repo.resetPassword("newpass123", code = "pkce-code", oobCode = null)
        assertTrue(result is AuthRepository.Result.Success)
        assertEquals("pkce-code", api.resetPasswordBodies.last().code)
        assertEquals("newpass123", api.resetPasswordBodies.last().password)
    }

    @Test
    fun `reset password with oobCode completes in the Firebase SDK`() = runBlocking {
        var confirmed: Pair<String, String>? = null
        val bridge = object : FirebaseAuthBridge {
            override suspend fun signInWithEmail(email: String, password: String) = "tok"
            override suspend fun signUpWithEmail(fullName: String, email: String, password: String) = "tok"
            override suspend fun signInWithGoogleIdToken(googleIdToken: String) = "tok"
            override suspend fun confirmPasswordReset(oobCode: String, newPassword: String) {
                confirmed = oobCode to newPassword
            }
            override fun signOut() {}
        }
        val fbRepo = AuthRepository(api, session, bridge)
        val result = fbRepo.resetPassword("newpass123", code = null, oobCode = "firebase-oob")
        assertTrue(result is AuthRepository.Result.Success)
        assertEquals("firebase-oob" to "newpass123", confirmed)
        assertTrue(api.resetPasswordBodies.isEmpty())
    }

    @Test
    fun `reset password 400 parses the expired-link message`() = runBlocking {
        api.resetPasswordResponse = FakeRnApi.error(
            400,
            """{"error":"This reset link is invalid or has expired. Please request a new one."}""",
        )
        val result = repo.resetPassword("newpass123", code = "stale", oobCode = null)
        val failure = result as AuthRepository.Result.Failure
        assertEquals(400, failure.status)
        assertTrue(failure.message.contains("invalid or has expired"))
    }

    @Test
    fun `signup 202 EMAIL_CONFIRMATION_REQUIRED returns pending confirmation success without storing session`() = runBlocking {
        var deleteCount = 0
        val bridge = object : FirebaseAuthBridge {
            override suspend fun signInWithEmail(email: String, password: String) = "tok"
            override suspend fun signUpWithEmail(fullName: String, email: String, password: String) = "fb-signup-tok"
            override suspend fun signInWithGoogleIdToken(googleIdToken: String) = "tok"
            override suspend fun deleteCurrentUser() { deleteCount += 1 }
            override fun signOut() {}
        }
        val fbRepo = AuthRepository(api, session, bridge)
        api.signupResponse = retrofit2.Response.success(
            202,
            AuthResponse(
                code = "EMAIL_CONFIRMATION_REQUIRED",
                message = "Check your email to confirm your account before logging in.",
            ),
        )

        val result = fbRepo.signup("Anuska", "anuska@example.com", "secret1234")
        val success = result as AuthRepository.Result.Success
        assertTrue(success.pendingEmailConfirmation)
        assertNull(success.user)
        assertEquals("Check your email to confirm your account before logging in.", success.message)
        assertNull(session.storedToken)
        assertEquals(0, deleteCount)
    }

    @Test
    fun `signup deletes newly created Firebase user when backend rejects signup`() = runBlocking {
        var deleteCount = 0
        val bridge = object : FirebaseAuthBridge {
            override suspend fun signInWithEmail(email: String, password: String) = "tok"
            override suspend fun signUpWithEmail(fullName: String, email: String, password: String) = "fb-signup-tok"
            override suspend fun signInWithGoogleIdToken(googleIdToken: String) = "tok"
            override suspend fun deleteCurrentUser() { deleteCount += 1 }
            override fun signOut() {}
        }
        val fbRepo = AuthRepository(api, session, bridge)
        api.signupResponse = FakeRnApi.error(
            403,
            """{"error":"Device signup limit reached","code":"DEVICE_SIGNUP_LIMIT"}""",
        )

        val result = fbRepo.signup("Anuska", "anuska@example.com", "secret1234")
        val failure = result as AuthRepository.Result.Failure
        assertEquals(403, failure.status)
        assertEquals(1, deleteCount)
        assertNull(session.storedToken)
    }

    @Test
    fun `friendly error messages map Firebase email collision and invalid credentials`() = runBlocking {
        val bridge = object : FirebaseAuthBridge {
            override suspend fun signInWithEmail(email: String, password: String): String {
                throw RuntimeException("The supplied auth credential is incorrect, malformed or has expired.")
            }
            override suspend fun signUpWithEmail(fullName: String, email: String, password: String): String {
                throw RuntimeException("The email address is already in use by another account.")
            }
            override suspend fun signInWithGoogleIdToken(googleIdToken: String) = "tok"
            override fun signOut() {}
        }
        val fbRepo = AuthRepository(api, session, bridge)

        val signupResult = fbRepo.signup("Anuska", "anuska@example.com", "secret1234") as AuthRepository.Result.Failure
        assertTrue(signupResult.message.contains("already exists"))
        assertTrue(signupResult.message.contains("Continue with Google"))

        val loginResult = fbRepo.login("anuska@example.com", "secret1234") as AuthRepository.Result.Failure
        assertTrue(loginResult.message.contains("Wrong email or password"))
        assertTrue(loginResult.message.contains("Continue with Google"))
        assertFalse(loginResult.message.contains("malformed"))
    }

    @Test
    fun `forgot password falls back to Firebase SDK on 503 but surfaces 404 directly`() = runBlocking {
        var sentTo: String? = null
        val bridge = object : FirebaseAuthBridge {
            override suspend fun signInWithEmail(email: String, password: String) = "tok"
            override suspend fun signUpWithEmail(fullName: String, email: String, password: String) = "tok"
            override suspend fun signInWithGoogleIdToken(googleIdToken: String) = "tok"
            override suspend fun sendPasswordResetEmail(email: String) { sentTo = email }
            override fun signOut() {}
        }
        val fbRepo = AuthRepository(api, session, bridge)

        api.forgotPasswordResponse = FakeRnApi.error(
            404,
            """{"error":"There is no registered account with this email"}""",
        )
        val missing = fbRepo.forgotPassword("missing@example.com")
        assertTrue(missing is AuthRepository.Result.Failure)
        assertNull(sentTo)

        api.forgotPasswordResponse = FakeRnApi.error(
            503,
            """{"error":"The reset email could not be sent right now."}""",
        )
        val fallback = fbRepo.forgotPassword("ravikisan1814@gmail.com")
        assertTrue(fallback is AuthRepository.Result.Success)
        assertEquals("ravikisan1814@gmail.com", sentTo)
    }

    @Test
    fun `signup recovers orphaned unverified Firebase account instead of showing already exists`() = runBlocking {
        var signOutCount = 0
        var deleteCount = 0
        val bridge = object : FirebaseAuthBridge {
            override suspend fun signInWithEmail(email: String, password: String) = "recovered-id-token"
            override suspend fun signUpWithEmail(fullName: String, email: String, password: String): String {
                throw RuntimeException("The email address is already in use by another account.")
            }
            override suspend fun signInWithGoogleIdToken(googleIdToken: String) = "tok"
            override fun isCurrentUserEmailVerified(): Boolean = false
            override suspend fun deleteCurrentUser() { deleteCount++ }
            override fun signOut() { signOutCount++ }
        }
        val fbRepo = AuthRepository(api, session, bridge)
        api.signupResponse = retrofit2.Response.success(
            202,
            AuthResponse(
                code = "EMAIL_CONFIRMATION_REQUIRED",
                message = "Check your email to confirm your account before logging in.",
            ),
        )

        val result = fbRepo.signup("Bro", "branders607@gmail.com", "secret1234", username = "bro")
        assertTrue(result is AuthRepository.Result.Success)
        assertTrue((result as AuthRepository.Result.Success).pendingEmailConfirmation)
        assertEquals("recovered-id-token", api.signupBodies.single().idToken)
        assertEquals(0, deleteCount)
        assertEquals(1, signOutCount)
    }

    @Test
    fun `signup still rejects verified existing Firebase account and signs out`() = runBlocking {
        var signOutCount = 0
        val bridge = object : FirebaseAuthBridge {
            override suspend fun signInWithEmail(email: String, password: String) = "verified-id-token"
            override suspend fun signUpWithEmail(fullName: String, email: String, password: String): String {
                throw RuntimeException("The email address is already in use by another account.")
            }
            override suspend fun signInWithGoogleIdToken(googleIdToken: String) = "tok"
            override fun isCurrentUserEmailVerified(): Boolean = true
            override fun signOut() { signOutCount++ }
        }
        val fbRepo = AuthRepository(api, session, bridge)

        val result = fbRepo.signup("Bro", "verified@example.com", "secret1234")
        val failure = result as AuthRepository.Result.Failure
        assertTrue(failure.message.contains("already exists"))
        assertEquals(1, signOutCount)
        assertTrue(api.signupBodies.isEmpty())
    }
}
