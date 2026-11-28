package com.ravikisan.platform.compose.ui.screens.dashboard.local

import com.ravikisan.platform.compose.core.logic.AccuracyBucket
import com.ravikisan.platform.compose.core.logic.QuizRowLite
import com.ravikisan.platform.compose.core.logic.accuracyByTopic

/**
 * Weak-topic call-out — Kotlin port of
 * `frontend/components/study/weak-topics.tsx` (pure part). The dashboard and
 * report card show topics the student has actually answered but is still
 * scoring below the weak threshold on, weakest first (the same numbers the
 * Analytics page shows, cut at the threshold).
 */

/** Below this accuracy a topic counts as weak. */
const val WEAK_ACCURACY_BELOW = 60

/** At least this many answered questions before a topic is called weak. */
const val WEAK_MIN_ANSWERED = 4

fun weakTopics(rows: List<QuizRowLite>): List<AccuracyBucket> =
    accuracyByTopic(rows).filter { it.answered >= WEAK_MIN_ANSWERED && it.accuracy < WEAK_ACCURACY_BELOW }