package com.ravikisan.platform.compose.ui.screens.ai

import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * Port-fidelity tests for the reply splitter (website
 * frontend/lib/content/steps-blocks.ts behavior) and the SVG figure guard.
 */
class AiReplySegmentsTest {

    @Test
    fun `plain prose passes through untouched`() {
        val segments = splitAiReplySegments("A plain answer with no fences.")
        assertEquals(1, segments.size)
        assertEquals(AiReplySegment.Prose("A plain answer with no fences."), segments.single())
    }

    @Test
    fun `steps fence becomes numbered cards with titles and bodies`() {
        val reply = "Intro line.\n```steps\n### Find the net force\nAdd the vectors.\n### Apply Newton's second law\nF = ma.\n```\nOutro line."
        val segments = splitAiReplySegments(reply)
        assertEquals(3, segments.size)
        val steps = (segments[1] as AiReplySegment.Steps).steps
        assertEquals(2, steps.size)
        assertEquals("Find the net force", steps[0].title)
        assertEquals("Add the vectors.", steps[0].body)
        assertEquals("Apply Newton's second law", steps[1].title)
    }

    @Test
    fun `unclosed steps fence mid-stream stays verbatim prose`() {
        val reply = "```steps\n### Half a card\nstill streaming"
        val segments = splitAiReplySegments(reply)
        assertTrue(segments.all { it is AiReplySegment.Prose })
    }

    @Test
    fun `guarded svg fence becomes a figure with its caption`() {
        val reply = "```svg Labelled heart\n<svg viewBox=\"0 0 900 640\"><circle cx=\"1\" cy=\"2\" r=\"3\"/></svg>\n```"
        val segments = splitAiReplySegments(reply)
        val figure = segments.single() as AiReplySegment.Figure
        assertEquals("Labelled heart", figure.caption)
        assertTrue(figure.svg.startsWith("<svg"))
    }

    @Test
    fun `scripted svg is never drawn and keeps its text`() {
        val reply = "```svg evil\n<svg><script>alert(1)</script></svg>\n```"
        val segments = splitAiReplySegments(reply)
        assertTrue(segments.all { it is AiReplySegment.Prose })
    }

    @Test
    fun `nested svg fence inside steps does not close the steps block early`() {
        val reply = "```steps\n### Draw it\n```svg heart\n<svg></svg>\n```\n### Explain it\nBecause.\n```"
        val segments = splitAiReplySegments(reply)
        val steps = (segments.single() as AiReplySegment.Steps).steps
        assertEquals(2, steps.size)
        assertEquals("Draw it", steps[0].title)
        assertEquals("Explain it", steps[1].title)
    }

    @Test
    fun `guard rejects external references and inline handlers`() {
        assertEquals(false, isGuardedSvg("<svg><image href=\"https://x.test/a.png\"/></svg>"))
        assertEquals(false, isGuardedSvg("<svg><circle onclick=\"evil()\"/></svg>"))
        assertEquals(false, isGuardedSvg("<svg><defs></defs></svg>"))
        assertEquals(true, isGuardedSvg("<svg><g><title>Part | Function</title><rect/></g></svg>"))
    }
}