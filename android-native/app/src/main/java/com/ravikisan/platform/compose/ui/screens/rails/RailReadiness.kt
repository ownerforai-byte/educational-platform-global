package com.ravikisan.platform.compose.ui.screens.rails

/**
 * Rail card readiness + slide mapping — the port of the website's
 * `railReadiness`, `isTodo` and `toRailSlideData`
 * (`frontend/lib/home-rails-corpus.ts`).
 *
 * A card is READY (streams on the rail) only when it is not a draft, every
 * canonical row of its subject is present and written, and its card tag/title
 * are written. Anything else is silently skipped — the rail never shows a
 * half-authored card, and a skipped card is never an error.
 */
object RailReadiness {

    /** Row text starting with this marker counts as unwritten. */
    const val TODO_MARKER: String = "TODO"

    /**
     * Filler text a seeding pass left behind ("… भर्ने चरणमा", "to be filled").
     * The marker sits mid-sentence, so these are matched as SUBSTRINGS, and a
     * row that still holds one counts as unwritten exactly like a TODO row —
     * a promise must never stream on a rail.
     */
    val SCAFFOLD_MARKERS: List<String> = listOf(
        "भर्ने चरणमा",
        "to be filled",
        "coming soon",
        "placeholder",
    )

    private val STEM_ROWS = listOf(
        "Concept", "Formula", "Conditions", "Special cases", "Solved",
        "Limitation", "Derivation", "Shortcut", "Board question",
    )
    private val ENGLISH_ROWS = listOf(
        "Overview", "Key idea", "Context and distinctions", "Forms and features",
        "Worked example", "Interpretation notes", "Step-by-step analysis",
        "Writing guidance", "Practice question",
    )
    private val NEPALI_ROWS = listOf(
        "पाठको सार", "मूल विचार", "प्रसङ्ग र भिन्नता", "साहित्यिक रूप र विशेषता",
        "हल गरिएको उदाहरण", "व्याख्यात्मक टिप्पणी", "क्रमबद्ध विश्लेषण",
        "लेखन मार्गदर्शन", "अभ्यास प्रश्न",
    )

    /** Canonical row labels per subject (`railRowsForSubject`). */
    fun rowsForSubject(subjectSlug: String?): List<String> = when (subjectSlug) {
        "english" -> ENGLISH_ROWS
        "nepali" -> NEPALI_ROWS
        else -> STEM_ROWS
    }

    /** Empty string / blank / leading `TODO` counts as unwritten. */
    fun isTodo(text: String?): Boolean {
        val trimmed = text?.trim().orEmpty()
        return trimmed.isEmpty() || trimmed.startsWith(TODO_MARKER)
    }

    /** True when the text still carries filler left by a seeding pass. */
    fun isScaffold(text: String?): Boolean {
        val body = text?.lowercase() ?: return false
        return SCAFFOLD_MARKERS.any { body.contains(it.lowercase()) }
    }

    /** A row is usable only when it is written AND free of filler. */
    fun isWritten(text: String?): Boolean = !isTodo(text) && !isScaffold(text)

    /**
     * Readiness reasons for one parsed card file. Empty list = ready.
     * Same checks, same wording as the website's `railReadiness`.
     */
    fun reasons(record: RailFile): List<String> {
        val out = mutableListOf<String>()
        if (record.draft) out += "draft: true"
        for (want in rowsForSubject(record.subjectSlug)) {
            val row = record.rows.firstOrNull { it.label == want }
            when {
                row == null -> out += "missing row \"$want\""
                isTodo(row.text) -> out += "row \"$want\" is unwritten"
                isScaffold(row.text) -> out += "row \"$want\" still holds filler text"
            }
        }
        if (isTodo(record.card?.title)) out += "card.title is unwritten"
        if (isTodo(record.card?.tag)) out += "card.tag is unwritten"
        return out
    }

    fun isReady(record: RailFile): Boolean = reasons(record).isEmpty()

    /**
     * One ready rail file as a slide. Rows keep the file order; a formula row
     * keeps `kind: "formula"` and a row's figure is kept only when its SVG is a
     * non-blank single `<svg>` block (it is guard-checked again at render time
     * like the website's note-visuals guard).
     */
    fun toSlide(record: RailFile, path: String): RailSlide? {
        val card = record.card ?: return null
        if (!isReady(record)) return null
        val rows = record.rows.mapNotNull { row ->
            if (!isWritten(row.text)) return@mapNotNull null
            RailSlideRow(
                label = row.label,
                text = row.text,
                formula = row.kind == "formula",
                figure = row.figure?.takeIf { it.svg.trim().startsWith("<svg") },
            )
        }
        if (rows.isEmpty()) return null
        return RailSlide(
            tag = card.tag.trim(),
            title = card.title.trim(),
            href = card.href.trim(),
            icon = card.icon?.trim()?.takeIf { it.isNotEmpty() },
            statKey = card.statKey?.trim()?.takeIf { it.isNotEmpty() },
            unitTitle = record.unitTitle?.trim()?.takeIf { it.isNotEmpty() },
            classSlug = record.classSlug.orEmpty(),
            rows = rows,
            path = path,
        )
    }
}

/** One row of a rail slide (already filtered of unwritten rows). */
data class RailSlideRow(
    val label: String,
    val text: String,
    val formula: Boolean = false,
    val figure: RailFigure? = null,
)

/** One ready card as the UI consumes it. */
data class RailSlide(
    val tag: String,
    val title: String,
    val href: String,
    val icon: String?,
    val statKey: String?,
    val unitTitle: String?,
    val classSlug: String,
    val rows: List<RailSlideRow>,
    /** Content-relative file path the slide came from (also its cache key). */
    val path: String,
)
