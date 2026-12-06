package com.ravikisan.platform.compose.ui.screens.about

/**
 * Port of `frontend/lib/official-government-sources.ts` and the
 * independence-disclaimer wording from
 * `frontend/components/platform/independence-disclaimer.tsx` — kept
 * byte-identical so the native page and the website state the same claim.
 *
 * Only the authority's own apex HTTPS home pages are listed; deeper syllabus
 * pages are reached from there rather than pinned as guessed URLs.
 */
data class OfficialSource(
    val name: String,
    val abbr: String,
    val url: String,
    val publishes: String,
)

const val INDEPENDENCE_DISCLAIMER =
    "Verner is an independent educational platform and is NOT affiliated with, endorsed by, " +
        "authorized by, or connected to the National Examination Board (NEB), the Curriculum " +
        "Development Centre (CDC), or any government entity of Nepal."

val OFFICIAL_GOVERNMENT_SOURCES: List<OfficialSource> = listOf(
    OfficialSource(
        name = "Curriculum Development Centre (CDC)",
        abbr = "CDC",
        url = "https://moecdc.gov.np/",
        publishes = "The national curriculum framework and the Class 11 & 12 subject curricula " +
            "that the syllabus on this platform is arranged around.",
    ),
    OfficialSource(
        name = "National Examination Board (NEB)",
        abbr = "NEB",
        url = "https://neb.gov.np/",
        publishes = "Exam notices, examination routines, model questions, results and " +
            "administrative announcements for the Grade 11 and 12 examinations.",
    ),
    OfficialSource(
        name = "Ministry of Education, Science and Technology (MoEST)",
        abbr = "MoEST",
        url = "https://moest.gov.np/",
        publishes = "The education policy and the ministry-level notices that the CDC " +
            "curriculum and NEB exams operate under.",
    ),
)
