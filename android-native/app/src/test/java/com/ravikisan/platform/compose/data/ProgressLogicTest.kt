package com.ravikisan.platform.compose.data

import com.ravikisan.platform.compose.core.contract.JourneyRowDto
import com.ravikisan.platform.compose.core.contract.ProgressCatalogClass
import com.ravikisan.platform.compose.core.contract.ProgressCatalogSubject
import com.ravikisan.platform.compose.core.contract.ProgressCatalogTopic
import com.ravikisan.platform.compose.core.contract.ProgressCatalogUnit
import com.ravikisan.platform.compose.core.logic.ProgressEntryLite
import com.ravikisan.platform.compose.core.logic.QuizRowLite
import com.ravikisan.platform.compose.data.repository.buildProgressCatalog
import com.ravikisan.platform.compose.data.repository.catalogNames
import com.ravikisan.platform.compose.data.repository.groupProgress
import com.ravikisan.platform.compose.data.repository.summarizeProgress
import com.ravikisan.platform.compose.ui.screens.achievements.local.calculateScholarLevel
import com.ravikisan.platform.compose.ui.screens.certificates.local.UnitCertState
import com.ravikisan.platform.compose.ui.screens.certificates.local.buildSubjectCerts
import com.ravikisan.platform.compose.ui.screens.certificates.local.certStats
import com.ravikisan.platform.compose.ui.screens.certificates.local.certificateCounts
import com.ravikisan.platform.compose.ui.screens.dashboard.local.weakTopics
import com.ravikisan.platform.compose.ui.screens.leaderboard.XpTrendDirection
import com.ravikisan.platform.compose.ui.screens.leaderboard.classifyXpTrend
import com.ravikisan.platform.compose.ui.screens.leaderboard.local.mcqSetXp
import com.ravikisan.platform.compose.ui.screens.leaderboard.local.xpLevel
import com.ravikisan.platform.compose.ui.screens.leaderboard.local.xpProgressToNext
import com.ravikisan.platform.compose.ui.screens.streaks.local.markCheckInRaw
import com.ravikisan.platform.compose.ui.screens.streaks.local.streakFromRaw
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class ProgressLogicTest {
    private fun row(topic: String, status: String = "started", unit: String = "dynamics") = JourneyRowDto(
        id = "row-$topic",
        classSlug = "class-11",
        subjectSlug = "physics",
        unitSlug = unit,
        topicSlug = topic,
        status = status,
    )

    private val catalog = listOf(
        ProgressCatalogClass(
            slug = "class-11",
            name = "Class 11",
            subjects = listOf(
                ProgressCatalogSubject(
                    slug = "physics",
                    name = "Physics",
                    units = listOf(
                        ProgressCatalogUnit(
                            slug = "dynamics",
                            title = "Dynamics",
                            topics = listOf(
                                ProgressCatalogTopic("newtons-first-law", "Newton's First Law"),
                                ProgressCatalogTopic("equations-of-motion", "Equations of Motion"),
                            ),
                        ),
                    ),
                ),
            ),
        ),
    )

    @Test
    fun `catalog merge preserves order and appends orphan rows`() {
        val entries = buildProgressCatalog(
            listOf(row("newtons-first-law"), row("retired-topic", "completed", "old-unit")),
            catalog,
        )

        assertEquals(
            listOf("newtons-first-law", "equations-of-motion", "retired-topic"),
            entries.map { it.topicSlug },
        )
        assertEquals(listOf("in_progress", "not_started", "completed"), entries.map { it.status })
        assertEquals("new:class-11/physics/dynamics/equations-of-motion", entries[1].id)
        assertEquals("Equations of Motion", entries[1].topic?.title)
        assertEquals("Old Unit", entries[2].topic?.chapterTitle)
    }

    @Test
    fun `catalog fallback summary grouping and labels match website semantics`() {
        val entries = buildProgressCatalog(
            listOf(row("newtons-first-law", "completed"), row("equations-of-motion")),
            null,
        )
        val summary = summarizeProgress(entries)
        assertEquals(2, summary.total)
        assertEquals(1, summary.completed)
        assertEquals(1, summary.inProgress)
        assertEquals(0, summary.notStarted)
        assertEquals(50, summary.percent)

        val group = groupProgress(entries).single()
        assertEquals("Class 11", group.className)
        assertEquals("Physics", group.subjectName)
        assertEquals(1, group.completed)
        assertEquals(1, group.inProgress)

        val named = groupProgress(entries, catalogNames(catalog)).single()
        assertEquals("Class 11", named.className)
        assertEquals("Physics", named.subjectName)
        val rounding = buildProgressCatalog(
            listOf(row("one", "completed"), row("two"), row("three")),
            null,
        )
        assertEquals(33, summarizeProgress(rounding).percent)
    }

    @Test
    fun `certificates require every topic and every unit`() {
        val partial = listOf(
            entry("a", "unit-one", completed = true),
            entry("b", "unit-one"),
            entry("c", "unit-two", completed = true),
        )
        val partialSubject = buildSubjectCerts(partial).single()
        assertEquals(UnitCertState.IN_PROGRESS, partialSubject.units[0].state)
        assertEquals(UnitCertState.EARNED, partialSubject.units[1].state)
        assertFalse(partialSubject.mastered)
        assertEquals(1 to 0, certificateCounts(partial))

        val complete = partial.map { it.copy(completed = true, status = "completed") }
        val subject = buildSubjectCerts(complete).single()
        assertTrue(subject.mastered)
        assertEquals(2 to 1, certificateCounts(complete))
        val stats = certStats(listOf(subject))
        assertEquals(3, stats.earned)
        assertEquals(3, stats.totalTopics)
        assertEquals(3, stats.completedTopics)
        assertEquals(100, stats.percent)
        assertEquals(2, stats.totalUnits)
    }

    @Test
    fun `xp trend boundaries and levels stay pinned`() {
        assertEquals(XpTrendDirection.CONSTANT, classifyXpTrend(100, 110))
        assertEquals(XpTrendDirection.ACCELERATED, classifyXpTrend(100, 111))
        assertEquals(XpTrendDirection.CONSTANT, classifyXpTrend(100, 90))
        assertEquals(XpTrendDirection.DECELERATED, classifyXpTrend(100, 89))
        assertEquals(XpTrendDirection.NEUTRAL, classifyXpTrend(-1, 100))

        assertEquals("Starter", xpLevel(-10).title)
        assertEquals("Starter", xpLevel(249).title)
        assertEquals("Learner", xpLevel(250).title)
        assertEquals("Practiser", xpLevel(700).title)
        assertEquals("Top Scholar", xpLevel(6000).title)
        assertEquals(50, xpProgressToNext(125))
        assertEquals(100, xpProgressToNext(6000))
    }

    @Test
    fun `mcq xp examples and scholar credit cap match website`() {
        assertEquals(75, mcqSetXp(5, 5, 100))
        assertEquals(49, mcqSetXp(5, 3, 60))
        assertEquals(57, mcqSetXp(10, 4, 40))
        assertEquals(0, mcqSetXp(0, 0, 0))
        assertEquals(250, calculateScholarLevel(2, credits = 10).currentXp)
        assertEquals(300, calculateScholarLevel(2, credits = 100).currentXp)
        assertEquals(2, calculateScholarLevel(2, credits = 10).level)
    }

    @Test
    fun `weak topics require four answers and strictly low accuracy`() {
        val rows = listOf(
            quizRow("weak", answered = 4, correct = 2),
            quizRow("boundary", answered = 4, correct = 3),
            quizRow("too-small", answered = 3, correct = 0),
        )
        assertEquals(listOf("weak"), weakTopics(rows).map { it.label })
    }

    @Test
    fun `streak check-in is idempotent consecutive and self-healing`() {
        val first = markCheckInRaw(null, "2026-11-28")
        assertEquals(1, first.first.count)
        assertTrue(first.first.isStreakActive)
        val sameDay = markCheckInRaw(first.second, "2026-11-28")
        assertEquals(1, sameDay.first.count)
        val nextDay = markCheckInRaw(sameDay.second, "2026-11-29")
        assertEquals(2, nextDay.first.count)
        val afterGap = markCheckInRaw(nextDay.second, "2026-12-02")
        assertEquals(1, afterGap.first.count)
        assertEquals(0, streakFromRaw("not-json", "2026-11-28").count)
        assertFalse(streakFromRaw("""{"lastCheckIn":"bad","count":4}""", "2026-11-28").isStreakActive)
    }

    private fun entry(id: String, unit: String, completed: Boolean = false) = ProgressEntryLite(
        id = id,
        completed = completed,
        status = if (completed) "completed" else "in_progress",
        classSlug = "class-11",
        subjectSlug = "physics",
        unitSlug = unit,
        topicSlug = id,
        topic = com.ravikisan.platform.compose.core.logic.ProgressTopicLite(id, id, unit),
    )

    private fun quizRow(topic: String, answered: Int, correct: Int) = QuizRowLite(
        id = "$topic-$answered-$correct",
        topic = topic,
        answered = answered,
        correct = correct,
        createdat = "2026-11-28T00:00:00Z",
    )
}
