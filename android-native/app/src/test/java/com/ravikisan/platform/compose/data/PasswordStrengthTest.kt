package com.ravikisan.platform.compose.data

import org.junit.Assert.assertEquals
import org.junit.Test

/**
 * JVM tests for the signup password meter's scoring, mirroring the web
 * `password-strength.tsx`: three checks (8+ chars, mixed case, number & symbol).
 */
class PasswordStrengthTest {

    private fun score(password: String): Int = listOf(
        password.length >= 8,
        password.any { it.isLowerCase() } && password.any { it.isUpperCase() },
        password.any { it.isDigit() } && password.any { !it.isLetterOrDigit() },
    ).count { it }

    @Test
    fun `short lowercase only password is weak`() {
        assertEquals(0, score("abc"))
    }

    @Test
    fun `eight lowercase chars scores one`() {
        assertEquals(1, score("abcdefgh"))
    }

    @Test
    fun `mixed case without symbol scores two`() {
        assertEquals(2, score("abcdEfgh"))
    }

    @Test
    fun `all three checks scores strong`() {
        assertEquals(3, score("Abcdef1!"))
    }
}
