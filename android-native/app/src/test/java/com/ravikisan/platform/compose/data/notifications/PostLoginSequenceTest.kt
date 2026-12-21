package com.ravikisan.platform.compose.data.notifications

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * Locks the timed post-login sequence copy and eligibility:
 * welcome (0 min) → potential (5 min) → ONE upgrade nudge (10 min), with
 * owners/pro users never nudged, and the owner recall rotation cycling
 * in-progress units, NEB-important and conceptual surfaces.
 */
class PostLoginSequenceTest {

    @Test
    fun `tier label maps role and plan aliases`() {
        assertEquals("Owner", tierLabelOf("OWNER", null, null))
        assertEquals("Pro", tierLabelOf(null, "pro", null))
        assertEquals("Pro", tierLabelOf(null, null, "pro"))
        assertEquals("Plus", tierLabelOf(null, "plus", null))
        assertEquals("Plus", tierLabelOf(null, "plus_20", null))
        assertEquals("Plus", tierLabelOf("plus", null, null))
        assertEquals("Member", tierLabelOf("member", "member", "member"))
        assertEquals("Member", tierLabelOf(null, null, null))
    }

    @Test
    fun `member sequence is welcome then potential then one upgrade nudge`() {
        val welcome = memberSequence(0, "Aarati", "Plus", isOwner = false, isProOrAbove = false)
        val potential = memberSequence(1, "Aarati", "Plus", isOwner = false, isProOrAbove = false)
        val upgrade = memberSequence(2, "Aarati", "Plus", isOwner = false, isProOrAbove = false)

        assertEquals("Welcome to Verner", welcome?.title)
        assertTrue(welcome?.body.orEmpty().contains("Aarati"))
        assertEquals("Use the full potential of the platform", potential?.title)
        assertEquals("Upgrade your tier", upgrade?.title)
        assertTrue(upgrade?.highPriority == true)
        assertEquals("/plans", upgrade?.navigateTo)
        // No sixth/seventh step.
        assertNull(memberSequence(3, "Aarati", "Plus", isOwner = false, isProOrAbove = false))
    }

    @Test
    fun `upgrade nudge is skipped for owner and pro`() {
        assertNull(memberSequence(2, "Owner", "Owner", isOwner = true, isProOrAbove = true))
        assertNull(memberSequence(2, "Pro", "Pro", isOwner = false, isProOrAbove = true))
        // ...but the first two steps still exist for them.
        assertNotNull(memberSequence(0, "Owner", "Owner", isOwner = true, isProOrAbove = true))
        assertNotNull(memberSequence(1, "Pro", "Pro", isOwner = false, isProOrAbove = true))
    }

    @Test
    fun `potential copy is tier aware`() {
        val owner = memberSequence(1, null, "Owner", isOwner = true, isProOrAbove = true)?.body.orEmpty()
        val pro = memberSequence(1, null, "Pro", isOwner = false, isProOrAbove = true)?.body.orEmpty()
        val plus = memberSequence(1, null, "Plus", isOwner = false, isProOrAbove = false)?.body.orEmpty()
        val member = memberSequence(1, null, "Member", isOwner = false, isProOrAbove = false)?.body.orEmpty()
        assertTrue(owner.contains("owner console"))
        assertTrue(pro.contains("full exam suite"))
        assertTrue(plus.contains("mock exam"))
        assertTrue(member.contains("PYQ"))
        assertEquals(4, setOf(owner, pro, plus, member).size)
    }

    @Test
    fun `owner recall rotates in-progress units before concept surfaces`() {
        val units = listOf("class-11-notes:physics:kinematics" to "Kinematics")
        val first = ownerRecall(0, units)
        assertTrue(first.title.contains("Kinematics"))
        assertTrue(first.navigateTo.startsWith("/study/"))

        // With no recents, the rotation starts at the concept list.
        val concept = ownerRecall(0, emptyList())
        assertEquals("NEB board focus", concept.title)
        assertEquals("/syllabus", concept.navigateTo)

        // The concept rotation cycles through six distinct surfaces.
        val titles = (0 until 6).map { ownerRecall(it, emptyList()).title }
        assertEquals(titles.size, titles.distinct().size)

        // Wraps around for later indexes.
        assertEquals(ownerRecall(0, emptyList()).title, ownerRecall(6, emptyList()).title)
    }
}
