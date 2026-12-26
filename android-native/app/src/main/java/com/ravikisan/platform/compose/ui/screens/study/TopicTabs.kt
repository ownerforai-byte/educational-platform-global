package com.ravikisan.platform.compose.ui.screens.study

/**
 * The ONE topic-notes tab registry — native port of the website's companion
 * tab table (`ALL_COMPANION_TABS` + `buildCompanionTabs` +
 * `LANGUAGE_SYLLABUS_PRO_TAB_IDS` in
 * `frontend/components/content/content-tabs.tsx`, profile resolver in
 * `frontend/features/syllabus/language-pro.ts`).
 *
 * Same ids, same labels, same order, same per-tab rung as the web: every
 * learning/companion tab opens at member, Exam Tips and Journal at plus,
 * and the owner-only chapter Post tab at owner. The topic page itself sits
 * behind the class-notes plus gate (`webTier("topic")` in RnNavHost), so a
 * member tab is already satisfied by everyone who can reach the page —
 * exactly like the web, where `ContentTabs` locks learning sections below
 * member and the route gate sits above it.
 *
 * This registry replaces TopicScreen's old private eight-label list and its
 * index-based `when`: tabs are data here, dispatch is by stable [id], and
 * adding/removing a tab is a one-line registry change that the screen,
 * the lock badges and the tests all read from the same source.
 */
data class TopicTab(
    val id: String,
    val label: String,
    val minTier: StudyAccessLevel,
    val description: String,
)

/** `LANGUAGE_PRO_SUBJECTS` — subjects whose topics get the companion-only set. */
val LANGUAGE_PRO_SUBJECTS: Set<String> = setOf("nepali", "english")

fun hasLanguageProTrack(subjectSlug: String): Boolean =
    subjectSlug.lowercase() in LANGUAGE_PRO_SUBJECTS

/** `ALL_COMPANION_TABS`, in website order with website rungs. */
val ALL_TOPIC_TABS: List<TopicTab> = listOf(
    TopicTab(
        "notes", "Details", StudyAccessLevel.MEMBER,
        "The complete chapter on one A4 sheet — full notes with math, key points, exam notes, common confusions and every worked exercise.",
    ),
    TopicTab(
        "mcq", "MCQs", StudyAccessLevel.MEMBER,
        "Answer topic MCQs vertically with immediate feedback.",
    ),
    TopicTab(
        "numericals", "Step-by-step Numericals", StudyAccessLevel.MEMBER,
        "Follow worked problems, then try the related practice.",
    ),
    TopicTab(
        "entrance", "Entrance Question Bank", StudyAccessLevel.MEMBER,
        "Practise the full entrance bank in Learn or Test mode.",
    ),
    TopicTab(
        "self-check", "Quick 3 Self-check", StudyAccessLevel.MEMBER,
        "Recall three key ideas without reopening the document.",
    ),
    TopicTab(
        "curated-notes", "Curated Notes", StudyAccessLevel.MEMBER,
        "One tap — Verner writes compact revision notes from your progress and quiz history.",
    ),
    TopicTab(
        "related", "Related Topics", StudyAccessLevel.MEMBER,
        "Topics that connect to this one.",
    ),
    TopicTab(
        "bounds", "Bounds & Limits", StudyAccessLevel.MEMBER,
        "Where each formula stops being valid.",
    ),
    TopicTab(
        "exam-tips", "Exam Tips", StudyAccessLevel.PLUS,
        "How the exam asks — and how to answer.",
    ),
    TopicTab(
        "journal", "Journal", StudyAccessLevel.PLUS,
        "Your private study journal for this topic.",
    ),
    TopicTab(
        "resources", "Resources & Docs", StudyAccessLevel.MEMBER,
        "All documents, added PDFs and unit resources.",
    ),
    TopicTab(
        "post", "Post", StudyAccessLevel.OWNER,
        "Daily AI-written 75-mark NEB model question paper and solved answer key for this chapter.",
    ),
)

/** `LANGUAGE_SYLLABUS_PRO_TAB_IDS`, in website order. */
val LANGUAGE_PRO_TAB_IDS: List<String> = listOf(
    "notes",
    "self-check",
    "curated-notes",
    "related",
    "bounds",
    "exam-tips",
    "journal",
    "resources",
    "post",
)

/**
 * Port of `buildCompanionTabs`: language subjects (English, Nepali) get the
 * nine companion tabs only — no MCQ, numerical or entrance rails, which do
 * not belong on language study; every other subject gets the full twelve.
 */
fun topicTabsFor(subjectSlug: String): List<TopicTab> {
    if (!hasLanguageProTrack(subjectSlug)) return ALL_TOPIC_TABS
    val allowed = LANGUAGE_PRO_TAB_IDS.toSet()
    return ALL_TOPIC_TABS.filter { it.id in allowed }
}
