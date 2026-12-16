package com.ravikisan.platform.compose.ui.screens.practical

import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.contentOrNull

/**
 * Typed view over the `practical-syllabus` corpus payload
 * (`frontend/lib/practical-syllabus.ts`, kept in sync by
 * `scripts/build/build-practical-corpus.mjs`).
 *
 * Shape: [ { slug, name, description, emoji, colorClass, units: [
 *   { id, title, grade, experiments: [ { title, aim, requirement?, theory?,
 *     procedure?, observation?, calculation?, result?, precautions?, labHref? } ] } ] } ]
 */
data class PracticalSubject(
    val slug: String,
    val name: String,
    val description: String,
    val emoji: String,
    val units: List<PracticalUnit>,
) {
    val experimentCount: Int get() = units.sumOf { it.experiments.size }

    /** Experiments in this subject that ship an interactive lab. */
    val labCount: Int get() = units.sumOf { unit -> unit.experiments.count { it.lab != null } }
}

data class PracticalUnit(
    val id: String,
    val title: String,
    val grade: String,
    val experiments: List<PracticalExperiment>,
)

data class PracticalExperiment(
    val title: String,
    val aim: String,
    val requirement: List<String>,
    val theory: List<String>,
    val procedure: List<String>,
    val observation: List<String>,
    val calculation: List<String>,
    val result: String,
    val precautions: List<String>,
    val labHref: String?,
    /** Interactive lab summary merged from the web lab registry (null when the
     *  experiment has no interactive lab yet). */
    val lab: PracticalLabInfo?,
)

/**
 * Summary of the interactive lab that backs an experiment on the website
 * (`frontend/lib/practical-lab/`). `numeric` labs run a live observation
 * table + calculation; `observation` labs are record-and-inference sheets.
 * The full interactive engine runs on the website; this summary powers the
 * native badge, the lab card and the "open on web" action.
 */
data class PracticalLabInfo(
    val mode: String,
    val title: String,
    val goal: String,
    val instrument: String,
    val formula: String,
    val tips: List<String>,
)

private fun JsonElement.text(key: String): String =
    ((this as? JsonObject)?.get(key) as? JsonPrimitive)?.contentOrNull.orEmpty()

private fun JsonElement.lines(key: String): List<String> =
    ((this as? JsonObject)?.get(key) as? JsonArray)
        ?.mapNotNull { (it as? JsonPrimitive)?.contentOrNull?.takeIf(String::isNotBlank) }
        .orEmpty()

fun practicalSubjects(root: JsonElement): List<PracticalSubject> =
    (root as? JsonArray ?: JsonArray(emptyList())).mapNotNull { element ->
        val slug = element.text("slug").takeIf { it.isNotBlank() } ?: return@mapNotNull null
        PracticalSubject(
            slug = slug,
            name = element.text("name").ifBlank { slug },
            description = element.text("description"),
            emoji = element.text("emoji"),
            units = ((element as? JsonObject)?.get("units") as? JsonArray ?: JsonArray(emptyList())).mapNotNull { u ->
                val id = u.text("id").takeIf { it.isNotBlank() } ?: return@mapNotNull null
                PracticalUnit(
                    id = id,
                    title = u.text("title").ifBlank { id },
                    grade = u.text("grade"),
                    experiments = ((u as? JsonObject)?.get("experiments") as? JsonArray).orEmpty().map { e ->
                        PracticalExperiment(
                            title = e.text("title"),
                            aim = e.text("aim"),
                            requirement = e.lines("requirement"),
                            theory = e.lines("theory"),
                            procedure = e.lines("procedure"),
                            observation = e.lines("observation"),
                            calculation = e.lines("calculation"),
                            result = e.text("result"),
                            precautions = e.lines("precautions"),
                            labHref = e.text("labHref").takeIf { it.isNotBlank() },
                            lab = ((e as? JsonObject)?.get("lab") as? JsonObject)?.let { lab ->
                                PracticalLabInfo(
                                    mode = lab.text("mode").ifBlank { "numeric" },
                                    title = lab.text("title"),
                                    goal = lab.text("goal"),
                                    instrument = lab.text("instrument"),
                                    formula = lab.text("formula"),
                                    tips = lab.lines("tips"),
                                )
                            },
                        )
                    },
                )
            },
        )
    }

/** Stable URL slug for one experiment, the same rule as the web `experimentSlug`. */
fun experimentSlug(title: String): String = title
    .lowercase()
    .replace(Regex("[^a-z0-9]+"), "-")
    .trim('-')

/** Grade chip label (`class-11` → "NEB Class 11"). */
fun gradeLabel(grade: String): String = when (grade) {
    "class-11" -> "NEB Class 11"
    "class-12" -> "NEB Class 12"
    else -> grade
}
