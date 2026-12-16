package com.ravikisan.platform.compose.data.notifications

/**
 * Rotating copy for the study-awareness reminder (owner direction 2026-12-05:
 * a reminder every 7 minutes while enabled, "with changing message -
 * reflecting the grammar learning and NEB important concepts inside").
 *
 * Pure data + selection so it is unit-testable. Each [AwarenessMessage] is a
 * title plus a short multi-paragraph body: a grammar tip (English or Nepali)
 * or a high-yield NEB concept, written for students.
 */
data class AwarenessMessage(
    val title: String,
    val body: String,
    /** Where the reminder opens: a native route or website path. */
    val navigateTo: String,
)

object StudyAwarenessMessages {

    /**
     * The rotation order (owner request 2026-12-14): one subject per step,
     * biology → physics → chemistry → mathematics → english → nepali, then it
     * repeats. Mirrors AWARENESS_SUBJECTS in the backend study-awareness service.
     */
    val SUBJECT_ORDER: List<String> = listOf(
        "biology", "physics", "chemistry", "mathematics", "english", "nepali",
    )

    /** The subject for one step of the chain (step index wraps the order). */
    fun subjectForStep(index: Int): String {
        val i = ((index % SUBJECT_ORDER.size) + SUBJECT_ORDER.size) % SUBJECT_ORDER.size
        return SUBJECT_ORDER[i]
    }

    val all: List<AwarenessMessage> = listOf(
        AwarenessMessage(
            title = "Grammar minute: subject-verb agreement",
            body = "A singular subject takes a singular verb: The mixture boils. A plural subject takes a plural verb: The mixtures boil.\n\n" +
                "Watch out for words between the subject and verb - The list of items IS long, not are. Class 11 English papers test this every year in the correction section.",
            navigateTo = "/chat/grammar",
        ),
        AwarenessMessage(
            title = "NEB concept: Newton's second law",
            body = "F = ma is not the definition of force - it says the NET force changes momentum at that rate. Friction, weight and normal reaction all join the same vector sum.\n\n" +
                "In free-body diagrams, draw only forces ON the body, then resolve along the motion. Board questions almost always hide one force in a different direction.",
            navigateTo = "/class-11-notes/physics",
        ),
        AwarenessMessage(
            title = "Grammar minute: articles a / an / the",
            body = "Use 'a' before a consonant SOUND (a university, a one-way street) and 'an' before a vowel sound (an hour, an MCQ). 'The' marks something already known.\n\n" +
                "Nepali has no articles, so this is the most common slip in NEB English writing answers - read your sentence back and ask: is this specific or general?",
            navigateTo = "/chat/grammar",
        ),
        AwarenessMessage(
            title = "NEB concept: Le Chatelier's principle",
            body = "When a system at equilibrium is disturbed, it shifts to oppose the change. Add reactant - shift right. Increase pressure - shift to the side with fewer gas moles.\n\n" +
                "Read the balanced equation first and count gas moles on each side - most exam traps are about that count, not the formula.",
            navigateTo = "/class-11-notes/chemistry",
        ),
        AwarenessMessage(
            title = "Nepali grammar: कर्ता-कर्म concord",
            body = "कर्ता (subject) र कर्म (object) को मेल: 'रामले किताब पढ्यो' - कर्ता राम, कर्म किताब। 'ले' कति हुँदा कर्ताले सकर्मक क्रियामा जोड्छ।\n\n" +
                "अकर्मक क्रिया: 'राम हिँड्यो' - 'ले' हुँदैन। NEB नेपाली पेपरमा व्याकरण खण्डमा यही भेद सोधिन्छ।",
            navigateTo = "/chat/nepali",
        ),
        AwarenessMessage(
            title = "NEB concept: derivatives as slopes",
            body = "dy/dx is the instantaneous slope of a curve - not 'a formula to memorise'. At a turning point the slope is zero, so set dy/dx = 0 to find maxima and minima.\n\n" +
                "In applied questions (maximise area, minimise cost), write the target as ONE variable first, then differentiate - adding a second variable is where most marks are lost.",
            navigateTo = "/derivations",
        ),
        AwarenessMessage(
            title = "Grammar minute: tenses that clarify",
            body = "Present perfect (has done) links the past to now; simple past (did) is a finished time. 'I have studied Chapter 3' (so far) vs 'I studied Chapter 3 yesterday' (done).\n\n" +
                "In NEB writing tasks, keep one tense per paragraph unless the time actually changes.",
            navigateTo = "/chat/grammar",
        ),
        AwarenessMessage(
            title = "NEB concept: cell division at a glance",
            body = "Mitosis keeps the chromosome number (2n to 2n) for growth; meiosis halves it (2n to n) for gametes and adds crossing over for variation.\n\n" +
                "Diagram questions want the PHASE names in order plus one line on significance - practice sketching prophase to telophase once tonight.",
            navigateTo = "/class-11-notes/biology",
        ),
        AwarenessMessage(
            title = "Grammar minute: active to passive",
            body = "Passive = object becomes subject + be (same tense) + past participle: They solved the paper → The paper WAS SOLVED (by them).\n\n" +
                "Keep the tense of the original - the most common exam error is changing tense while changing voice.",
            navigateTo = "/chat/grammar",
        ),
        AwarenessMessage(
            title = "NEB concept: Ohm's law and where it fails",
            body = "V = IR holds for ohmic conductors at constant temperature. A bulb's filament heats up, so its resistance rises - its V-I graph curves instead of staying straight.\n\n" +
                "Numericals: draw the circuit, mark given values, then use series (same current) / parallel (same voltage) logic before touching any formula.",
            navigateTo = "/class-11-notes/physics",
        ),
    )

    /**
     * The message for one rotation step. Always changes between consecutive
     * sends ([index] increments per reminder) and wraps around the list.
     */
    fun forIndex(index: Int): AwarenessMessage {
        if (all.isEmpty()) return AwarenessMessage("Study reminder", "Keep going - a few focused minutes today.", "/home")
        val i = ((index % all.size) + all.size) % all.size
        return all[i]
    }
}
