package com.ravikisan.platform.compose.ui.screens.ai

/**
 * One account-history namespace per AI surface.
 *
 * `/api/chat-history` keys every saved thread by a free-form `session` string, so
 * the ONLY thing that stops two AI tools reading each other's conversation is the
 * prefix they write. Before this file that contract was implicit and partly
 * broken:
 *
 *  - Veer chat and the Tutor Console both saved into `default`, so the tutor
 *    console listed (and could reopen) the main chat's transcript;
 *  - the Mode Console minted ids in the same `t-*` shape the Tutor Console used,
 *    so neither list could tell which AI owned a thread;
 *  - Diagrams wrote `diagram:*` while every other tool wrote `tool:*`, so AI
 *    History could not group it.
 *
 * The rules now:
 *  - one prefix per surface, never shared;
 *  - `default` stays Veer's — threads already saved on the server under that id
 *    keep working, so nothing is orphaned;
 *  - a surface's own list shows only threads it owns;
 *  - the History console groups and labels every thread by its owning surface.
 */
object AiHistorySessions {

    /** Veer, the primary tutor chat. LEGACY id — do not rename, saved threads use it. */
    const val VEER = "default"

    /** Veer threads minted by "New chat". */
    const val VEER_THREAD_PREFIX = "c-"

    /** Tutor Console (`/ai/tutor`). */
    const val TUTOR = "tool:tutor"

    /** Mode Console (translate / grammar style consoles under `/ai`). */
    const val CONSOLE = "tool:console"

    const val DEEP_DIVE = "tool:deep-dive"
    const val MATH = "tool:math"
    const val DIAGRAMS = "tool:diagram"
    const val AGENT = "tool:agent"

    /** Subject classrooms are `subj:<slug>:<thread>` (see `subjectSessionPrefix`). */
    const val CLASSROOM = "subj"

    /** A fresh thread id under [surface], e.g. `tool:tutor:m3x9a4`. */
    fun newThread(surface: String): String =
        "$surface:${System.currentTimeMillis().toString(36)}${(0..999).random().toString(36)}"

    fun isClassroom(session: String): Boolean = session.startsWith("$CLASSROOM:")

    /** [session] is [surface]'s own id, or a thread nested under it. */
    fun owns(session: String, surface: String): Boolean =
        session == surface || session.startsWith("$surface:")

    /** `t-*` ids predate namespacing and were minted by the Tutor Console. */
    fun isLegacyTutor(session: String): Boolean = session.startsWith("t-")

    fun isVeer(session: String): Boolean =
        owns(session, VEER) || session.startsWith(VEER_THREAD_PREFIX)

    fun isTutor(session: String): Boolean =
        owns(session, TUTOR) || isLegacyTutor(session)

    fun isAgent(session: String): Boolean =
        owns(session, AGENT)

    /**
     * Name of the AI that owns [session] — the heading AI History groups under,
     * so a student can see which tool a conversation belongs to.
     */
    fun label(session: String): String = when {
        isClassroom(session) -> "Subject classrooms"
        isTutor(session) -> "Tutor console"
        owns(session, CONSOLE) -> "Mode console"
        owns(session, DEEP_DIVE) -> "Deep dive"
        owns(session, MATH) -> "Math solver"
        owns(session, DIAGRAMS) || session.startsWith("diagram:") -> "Diagram studio"
        isAgent(session) -> "Agent History"
        isVeer(session) -> "Verner chat"
        else -> "Other AI conversations"
    }

    /**
     * The screen a saved thread should reopen in. Route ids match
     * `Routes.AI_*`; classrooms are handled separately because they carry a slug.
     */
    fun routeFor(session: String): String = when {
        owns(session, MATH) -> "ai/math"
        owns(session, DEEP_DIVE) -> "ai/deep-dive"
        owns(session, DIAGRAMS) || session.startsWith("diagram:") -> "ai/diagrams"
        isAgent(session) -> "ai/tutor"
        isTutor(session) || owns(session, CONSOLE) -> "ai/tutor"
        isVeer(session) -> "ai-tutor"
        else -> "ai/tutor"
    }
}
