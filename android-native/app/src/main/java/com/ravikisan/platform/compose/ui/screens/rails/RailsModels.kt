package com.ravikisan.platform.compose.ui.screens.rails

import kotlinx.serialization.Serializable

/**
 * Serializable models for one home-rail card file
 * (`content/visuals/rails/<class>/<subject>/<unit>/<unit>.rail.json`,
 * schema `home-rail/v1`) served through
 * `GET /api/ravikishan-notes?path=visuals/rails/...`.
 *
 * Mirrors `HomeRailFile` in `frontend/lib/home-rails-corpus.ts`:
 *  - [draft] `true` or any row text starting with `TODO` keeps the card OFF
 *    the rail ([RailReadiness] holds the exact readiness rules);
 *  - [card] is the chip/title/link block; rows carry the ordered academic
 *    rows and an optional guarded SVG [RailFigure].
 */
@Serializable
data class RailFile(
    val schema: String? = null,
    val draft: Boolean = false,
    val classSlug: String? = null,
    val subjectSlug: String? = null,
    val unitSlug: String? = null,
    val unitTitle: String? = null,
    val card: RailCard? = null,
    val rows: List<RailRow> = emptyList(),
)

@Serializable
data class RailCard(
    val tag: String = "",
    val title: String = "",
    val href: String = "",
    val icon: String? = null,
    val statKey: String? = null,
)

@Serializable
data class RailRow(
    val label: String = "",
    val text: String = "",
    /** `"formula"` renders the row as a monospace equation block. */
    val kind: String? = null,
    /** Optional drawing, rendered directly under this row's text. */
    val figure: RailFigure? = null,
)

@Serializable
data class RailFigure(
    /** One complete `<svg>…</svg>` block (guard-checked before rendering). */
    val svg: String = "",
    val caption: String? = null,
)

/** One subject rail on the home surface. */
@Serializable
data class RailSubject(
    val slug: String,
    val name: String,
    val tagline: String,
    val icon: String,
    /** One full pass duration in seconds (website `duration`, e.g. "58s"). */
    val durationSecs: Float,
)

/**
 * The six rails, in website order (`HOME_SUBJECT_RAILS` in
 * `frontend/lib/home-subject-slides.ts`), with the same taglines and pass
 * durations.
 */
object RailSubjects {
    val ALL: List<RailSubject> = listOf(
        RailSubject(
            slug = "physics",
            name = "Physics",
            tagline = "Mechanics to electronics — laws, derivations and every mark-bearing numerical",
            icon = "Atom",
            durationSecs = 58f,
        ),
        RailSubject(
            slug = "chemistry",
            name = "Chemistry",
            tagline = "Physical, inorganic and organic — mole, bonding, equilibrium and every exception",
            icon = "FlaskConical",
            durationSecs = 62f,
        ),
        RailSubject(
            slug = "biology",
            name = "Biology",
            tagline = "Cells to conservation — labelled diagrams, laws, processes and the marks-point answers",
            icon = "Dna",
            durationSecs = 66f,
        ),
        RailSubject(
            slug = "mathematics",
            name = "Mathematics",
            tagline = "Algebra to calculus — every proof, identity and the step-marking behind it",
            icon = "Sigma",
            durationSecs = 60f,
        ),
        RailSubject(
            slug = "english",
            name = "English",
            tagline = "Grammar, writing and literature — the rules, the format and the error traps",
            icon = "BookOpen",
            durationSecs = 64f,
        ),
        RailSubject(
            slug = "nepali",
            name = "Nepali",
            tagline = "व्याकरण, सन्धि, अलंकार र लेखन — कारकदेखि निबन्धसम्म, प्रश्नपत्रको ढाँचामा",
            icon = "Languages",
            durationSecs = 68f,
        ),
    )

    /** Rail classes in website order: Class 11 first, Class 12 after. */
    val CLASS_SLUGS: List<String> = listOf("class-11", "class-12")

    /**
     * Home surface shows at most eight ready cards per subject — one from each
     * of eight different syllabus units, so a rail walks the subject instead of
     * repeating one unit (see `content-tools/native-rails-catalog.mjs`).
     */
    const val MAX_HOME_CARDS_PER_SUBJECT: Int = 8

    fun bySlug(slug: String): RailSubject? = ALL.firstOrNull { it.slug == slug }
}
