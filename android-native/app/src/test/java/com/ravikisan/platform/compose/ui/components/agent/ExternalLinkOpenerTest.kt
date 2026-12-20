package com.ravikisan.platform.compose.ui.components.agent

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

class ExternalLinkOpenerTest {

    @Test
    fun `normalizes https, http, angle-bracket, www, bare domain, and relative links`() {
        assertEquals("https://en.wikipedia.org/wiki/Ohm", normalizeExternalUrl("https://en.wikipedia.org/wiki/Ohm"))
        assertEquals("http://example.com/page", normalizeExternalUrl("http://example.com/page"))
        assertEquals("https://example.com/doc", normalizeExternalUrl("<https://example.com/doc>."))
        assertEquals("https://www.neb.gov.np/notices", normalizeExternalUrl("www.neb.gov.np/notices,"))
        assertEquals("https://en.wikipedia.org/wiki/Gauss", normalizeExternalUrl("en.wikipedia.org/wiki/Gauss"))
        assertEquals("https://harindrasah.com.np/formulas", normalizeExternalUrl("/formulas"))
        assertEquals("https://cdn.example.com/pic.png", normalizeExternalUrl("//cdn.example.com/pic.png"))
    }

    @Test
    fun `blocks unsafe or empty link schemes`() {
        assertNull(normalizeExternalUrl(""))
        assertNull(normalizeExternalUrl("   "))
        assertNull(normalizeExternalUrl("javascript:alert(1)"))
        assertNull(normalizeExternalUrl("data:text/html,<script>x</script>"))
        assertNull(normalizeExternalUrl("file:///etc/passwd"))
        assertNull(normalizeExternalUrl("intent://evil#Intent;end"))
    }
}
