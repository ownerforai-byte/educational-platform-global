package com.ravikisan.platform.compose.ui.screens.profile

private val actions = listOf(
    "Explore", "Revisit", "Question", "Explain", "Picture", "Test", "Write down", "Think through",
    "Sketch", "Talk through", "Break down", "Examine", "Summarize", "Recall", "Share", "Look closely at",
)
private val topics = listOf(
    "one idea", "a tricky concept", "a small detail", "one example", "a familiar pattern", "a new connection",
    "one surprising fact", "a key principle", "one assumption", "a fresh possibility", "one solution",
    "a difficult step", "a simple rule", "one observation", "a new approach", "one prediction",
)
private val prompts = listOf(
    "today", "in your own way", "from a new angle", "at your own pace", "before your next break",
    "with a friend", "without your notes", "with fresh eyes", "in a quiet moment", "from yesterday’s lesson",
    "from your favorite subject", "from this week", "from your last quiz", "for a minute", "with curiosity", "from class",
)
private val reminders = listOf(
    "Small steps count.", "Curiosity builds confidence.", "Practice makes room for insight.",
    "Your effort adds up.", "Clarity comes with patience.", "Every attempt teaches you something.",
    "You can build on this.", "A little focus goes far.", "Understanding grows with practice.",
    "Give yourself time to learn.", "Each question opens a door.", "Progress starts here.",
    "Trust your ability to learn.", "One step is enough to begin.", "Learning takes courage.", "Your ideas matter.",
)

// Odd stride permutes all 65,536 combinations before repeating. Unix days roll over at midnight UTC.
internal fun dailyEncouragement(nowMillis: Long): String {
    val n = (Math.floorDiv(nowMillis, 86_400_000L) * 0x9E37).toInt()
    return "${actions[n and 15]} ${topics[n ushr 4 and 15]} ${prompts[n ushr 8 and 15]}. ${reminders[n ushr 12 and 15]}"
}
