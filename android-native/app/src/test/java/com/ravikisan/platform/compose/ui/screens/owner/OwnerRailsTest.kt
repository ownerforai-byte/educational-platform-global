package com.ravikisan.platform.compose.ui.screens.owner

import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * The owner rail is the native counterpart of the website's owner navigation:
 * one unique entry per console surface, and the two native screens
 * (users, premium) present in the rail.
 */
class OwnerRailsTest {

    @Test
    fun `every rail entry is unique by id and href`() {
        val items = OwnerRails.items
        assertEquals(items.size, items.map { it.id }.toSet().size)
        assertEquals(items.size, items.map { it.webHref }.toSet().size)
    }

    @Test
    fun `rail carries the website owner destinations`() {
        val hrefs = OwnerRails.items.map { it.webHref }.toSet()
        assertTrue("/owner" in hrefs)
        assertTrue("/owner/users" in hrefs)
        assertTrue("/owner/credits" in hrefs)
        assertTrue("/owner/settings" in hrefs)
        assertTrue("/owner/sections" in hrefs)
        assertTrue("/owner/premium" in hrefs)
        assertTrue("/owner/activity" in hrefs)
        assertTrue("/controller" in hrefs)
    }

    @Test
    fun `title and description are always present`() {
        assertTrue(OwnerRails.items.all { it.title.isNotBlank() && it.description.isNotBlank() })
    }
}
