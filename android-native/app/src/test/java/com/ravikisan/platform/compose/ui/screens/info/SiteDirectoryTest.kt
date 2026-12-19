package com.ravikisan.platform.compose.ui.screens.info

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class SiteDirectoryTest {

    @Test
    fun `all groups are non-empty and cover full study catalog`() {
        assertEquals(9, SiteDirectory.groups.size)
        assertTrue(SiteDirectory.groups.all { it.items.isNotEmpty() })
        assertTrue(SiteDirectory.totalDestinations >= 110)
    }

    @Test
    fun `no duplicate routes across directory`() {
        val allRoutes = SiteDirectory.groups.flatMap { it.items }.map { it.route }
        val duplicates = allRoutes.groupBy { it }.filter { it.value.size > 1 }.keys
        assertTrue("Duplicate routes in SiteDirectory: $duplicates", duplicates.isEmpty())
    }

    @Test
    fun `owner group is hidden for non-owners and visible for owners`() {
        val studentGroups = SiteDirectory.groupsFor(isOwner = false)
        assertFalse(studentGroups.any { it.ownerOnly })
        assertFalse(studentGroups.flatMap { it.items }.any { it.route == "/controller" })

        val ownerGroups = SiteDirectory.groupsFor(isOwner = true)
        assertTrue(ownerGroups.any { it.ownerOnly })
        val ownerPaths = ownerGroups.flatMap { it.items }.map { it.path }
        assertTrue("/controller" in ownerPaths)
        assertTrue("/owner" in ownerPaths)
        assertTrue("/owner/premium" in ownerPaths)
    }

    @Test
    fun `DirectoryItem path always starts with single slash`() {
        val routeItem = DirectoryItem("Home", "home")
        val pathItem = DirectoryItem("Lab 3D", "/lab/3d")
        assertEquals("/home", routeItem.path)
        assertEquals("/lab/3d", pathItem.path)
        assertTrue(
            SiteDirectory.groups.flatMap { it.items }.all { it.path.startsWith("/") && !it.path.startsWith("//") },
        )
    }
}
