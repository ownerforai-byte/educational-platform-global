package com.ravikisan.platform.compose.ui.screens.exams

import androidx.lifecycle.ViewModel
import com.ravikisan.platform.compose.data.session.SessionStore
import com.ravikisan.platform.compose.ui.screens.mynotes.AccessLevel
import com.ravikisan.platform.compose.ui.screens.mynotes.accessLevelFor
import com.ravikisan.platform.compose.ui.screens.mynotes.hasLevel
import dagger.hilt.android.lifecycle.HiltViewModel
import javax.inject.Inject

/**
 * Exam hub (Wave 3 cluster E) — /exams + /exams/neb|cee|ioe. The website pages
 * are STATIC preparation maps (ExamTrackPage) that aggregate by linking to the
 * existing study routes; this ViewModel mirrors that static content
 * ([ExamHubContent]) and resolves the plus-tier gate (navigation.ts minLevel
 * "plus" for /exams and every track). Live data of the linked surfaces is
 * aggregated by data/repository/ClusterEExamHubRepository (reuse, not dup).
 */
@HiltViewModel
class ExamHubViewModel @Inject constructor(
    session: SessionStore,
) : ViewModel() {

    val tier: AccessLevel = accessLevelFor(if (session.isSignedIn) session.getUser() else null)
    val unlocked: Boolean = hasLevel(tier, AccessLevel.PLUS)

    val cards: List<ExamHubContent.HubCard> = ExamHubContent.cards

    fun track(slug: String): ExamHubContent.Track? = ExamHubContent.track(slug)
}