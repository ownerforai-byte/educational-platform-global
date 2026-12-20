package com.ravikisan.platform.compose.ui.screens.mynotes

import com.ravikisan.platform.compose.core.contract.UserDto
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * Access-ladder port tests — mirror `aiSparkTierFor`
 * (frontend/features/ai/ai-spark-tiers.ts) and `hasLevel`
 * (frontend/lib/core/access-level.ts) for the rungs /my-notes (member) and
 * /downloads (owner) gate on.
 */
class AccessGateTest {

    @Test
    fun `signed out resolves to guest`() {
        assertEquals(AccessLevel.GUEST, accessLevelFor(null))
    }

    @Test
    fun `any signed-in account is at least member`() {
        assertEquals(AccessLevel.MEMBER, accessLevelFor(UserDto(id = "u1", email = "a@b.com", role = "member")))
        // No role/plan fields still lands on the member base.
        assertEquals(AccessLevel.MEMBER, accessLevelFor(UserDto(id = "u2")))
    }

    @Test
    fun `plus role or plan resolves to plus (legacy plus_20 included)`() {
        assertEquals(AccessLevel.PLUS, accessLevelFor(UserDto(role = "plus")))
        assertEquals(AccessLevel.PLUS, accessLevelFor(UserDto(tier = "plus")))
        assertEquals(AccessLevel.PLUS, accessLevelFor(UserDto(tier = "plus_20")))
    }

    @Test
    fun `pro role or plan resolves to pro`() {
        assertEquals(AccessLevel.PRO, accessLevelFor(UserDto(role = "pro")))
        assertEquals(AccessLevel.PRO, accessLevelFor(UserDto(tier = "pro")))
    }

    @Test
    fun `owner role or allowlist email resolves to owner (case-insensitive)`() {
        assertEquals(AccessLevel.OWNER, accessLevelFor(UserDto(role = "owner")))
        assertEquals(AccessLevel.OWNER, accessLevelFor(UserDto(email = "ravikisan1814@gmail.com")))
        assertEquals(AccessLevel.OWNER, accessLevelFor(UserDto(email = "  RaviKisan1814@Gmail.com  ")))
        // Owner wins over a lower role/plan.
        assertEquals(AccessLevel.OWNER, accessLevelFor(UserDto(email = "ravikisan1814@gmail.com", role = "member")))
    }

    @Test
    fun `hasLevel compares rungs inclusively`() {
        assertTrue(hasLevel(AccessLevel.MEMBER, AccessLevel.MEMBER))
        assertTrue(hasLevel(AccessLevel.OWNER, AccessLevel.MEMBER))
        assertFalse(hasLevel(AccessLevel.GUEST, AccessLevel.MEMBER))
        assertTrue(hasLevel(AccessLevel.OWNER, AccessLevel.OWNER))
        assertFalse(hasLevel(AccessLevel.PRO, AccessLevel.OWNER))
        assertFalse(hasLevel(AccessLevel.PLUS, AccessLevel.OWNER))
    }

    @Test
    fun `ladder ranks and labels match access-level ts`() {
        assertEquals(0, AccessLevel.GUEST.rank)
        assertEquals(1, AccessLevel.MEMBER.rank)
        assertEquals(2, AccessLevel.PLUS.rank)
        assertEquals(3, AccessLevel.PRO.rank)
        assertEquals(4, AccessLevel.OWNER.rank)
        assertEquals("Member", AccessLevel.MEMBER.label)
        assertEquals("Owner", AccessLevel.OWNER.label)
    }
}