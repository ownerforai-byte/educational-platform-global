package com.ravikisan.platform.compose.core.logic

import java.util.Calendar
import java.util.TimeZone

/**
 * Port of `frontend/lib/core/words-collection.ts` — the line-bank behind the
 * CEE/IOE entrance landing "words wall" and the daily line.
 *
 * Rules preserved exactly: the line must be something the named author
 * actually wrote or said; popular paraphrases are labelled ("attributed",
 * "traditional paraphrase") rather than presented as exact quotations.
 * Entry order matters (`wordOfTheDay` rotates through it).
 */
enum class WordCategory(val label: String) {
    MYSTERY("Mysteries"),
    MOTIVATION("Motivation"),
    PHILOSOPHY("Philosophy"),
    ADVICE("Advice"),
    POETRY("Poetry"),
    SCIENCE("Science"),
    WISDOM("Wisdom"),
}

data class WordEntry(
    val text: String,
    val author: String,
    val category: WordCategory,
)

object Words {
    val all: List<WordEntry> = listOf(
        WordEntry("And though much is taken, much abides.", "Alfred, Lord Tennyson", WordCategory.POETRY),
        WordEntry("That which we are, we are.", "Alfred, Lord Tennyson", WordCategory.PHILOSOPHY),
        WordEntry("To strive, to seek, to find, and not to yield.", "Alfred, Lord Tennyson", WordCategory.MOTIVATION),
        WordEntry("We are all in the gutter, but some of us are looking at the stars.", "Oscar Wilde", WordCategory.MOTIVATION),
        WordEntry("I am the master of my fate: I am the captain of my soul.", "William Ernest Henley", WordCategory.MOTIVATION),

        // Mysteries
        WordEntry("The most beautiful thing we can experience is the mysterious.", "Albert Einstein", WordCategory.MYSTERY),
        WordEntry("Two things fill the mind with ever new and increasing admiration and awe: the starry heavens above me and the moral law within me.", "Immanuel Kant", WordCategory.MYSTERY),
        WordEntry("The eternal silence of these infinite spaces frightens me.", "Blaise Pascal", WordCategory.MYSTERY),
        WordEntry("We are a way for the cosmos to know itself.", "Carl Sagan", WordCategory.MYSTERY),
        WordEntry("Ours is not to ask why. Ours is but to wonder.", "Anonymous schoolroom rhyme", WordCategory.MYSTERY),
        WordEntry("Nature uses only the longest threads to weave her patterns, so each small piece of her fabric reveals the organization of the entire tapestry.", "Richard Feynman", WordCategory.MYSTERY),
        WordEntry("Sleep is a little death; death is a long sleep.", "Traditional proverb", WordCategory.MYSTERY),
        WordEntry("Not all those who wander are lost.", "J. R. R. Tolkien", WordCategory.MYSTERY),
        WordEntry("The difference between me and a madman is that I am not mad.", "Salvador Dalí", WordCategory.MYSTERY),

        // Motivation
        WordEntry("Arise, awake, and stop not till the goal is reached.", "Swami Vivekananda, on the Katha Upanishad", WordCategory.MOTIVATION),
        WordEntry("It always seems impossible until it's done.", "Nelson Mandela", WordCategory.MOTIVATION),
        WordEntry("Success is not final, failure is not fatal: it is the courage to continue that counts.", "Attributed to Winston Churchill", WordCategory.MOTIVATION),
        WordEntry("The credit belongs to the man who is actually in the arena.", "Theodore Roosevelt", WordCategory.MOTIVATION),
        WordEntry("Life is what happens to you while you're busy making other plans.", "Attributed to John Lennon", WordCategory.MOTIVATION),
        WordEntry("Fall seven times, stand up eight.", "Japanese proverb", WordCategory.MOTIVATION),
        WordEntry("We must accept finite disappointment, but never lose infinite hope.", "Martin Luther King Jr.", WordCategory.MOTIVATION),
        WordEntry("If winter comes, can spring be far behind?", "Percy Bysshe Shelley", WordCategory.MOTIVATION),
        WordEntry("There is nothing either good or bad, but thinking makes it so.", "William Shakespeare, Hamlet", WordCategory.MOTIVATION),

        // Philosophy
        WordEntry("The unexamined life is not worth living.", "Socrates, in Plato's Apology", WordCategory.PHILOSOPHY),
        WordEntry("Wonder is the beginning of wisdom.", "Socrates, quoted by Plato", WordCategory.PHILOSOPHY),
        WordEntry("No man ever steps in the same river twice.", "Heraclitus (traditional paraphrase)", WordCategory.PHILOSOPHY),
        WordEntry("Man is the measure of all things.", "Protagoras", WordCategory.PHILOSOPHY),
        WordEntry("Waste no more time arguing about what a good man should be. Be one.", "Marcus Aurelius", WordCategory.PHILOSOPHY),
        WordEntry("Make the best use of what is in your power, and take the rest as it happens.", "Epictetus", WordCategory.PHILOSOPHY),
        WordEntry("We suffer more often in imagination than in reality.", "Seneca", WordCategory.PHILOSOPHY),
        WordEntry("He who has a why to live can bear almost any how.", "Friedrich Nietzsche", WordCategory.PHILOSOPHY),
        WordEntry("In the midst of winter, I found there was, within me, an invincible summer.", "Albert Camus", WordCategory.PHILOSOPHY),
        WordEntry("Life can only be understood backwards; but it must be lived forwards.", "Søren Kierkegaard", WordCategory.PHILOSOPHY),
        WordEntry("Whereof one cannot speak, thereof one must be silent.", "Ludwig Wittgenstein", WordCategory.PHILOSOPHY),
        WordEntry("Sapere aude! Have courage to use your own understanding.", "Immanuel Kant", WordCategory.PHILOSOPHY),
        WordEntry("When we are no longer able to change a situation, we are challenged to change ourselves.", "Viktor Frankl", WordCategory.PHILOSOPHY),
        WordEntry("Knowing others is intelligence; knowing yourself is true wisdom.", "Laozi, Tao Te Ching", WordCategory.PHILOSOPHY),
        WordEntry("The mind is its own place, and in itself can make a Heaven of Hell, a Hell of Heaven.", "John Milton", WordCategory.PHILOSOPHY),

        // Advice
        WordEntry("You have a right to your actions, never to their fruits.", "Bhagavad Gita 2.47 (translated)", WordCategory.ADVICE),
        WordEntry("A journey of a thousand miles begins with a single step.", "Laozi, Tao Te Ching", WordCategory.ADVICE),
        WordEntry("First say to yourself what you would be; then do what you have to do.", "Epictetus", WordCategory.ADVICE),
        WordEntry("It is not that we have a short time to live, but that we waste much of it.", "Seneca", WordCategory.ADVICE),
        WordEntry("Trust thyself: every heart vibrates to that iron string.", "Ralph Waldo Emerson", WordCategory.ADVICE),
        WordEntry("Rather than love, than money, than fame, give me truth.", "Henry David Thoreau", WordCategory.ADVICE),
        WordEntry("Be patient toward all that is unsolved in your heart.", "Rainer Maria Rilke", WordCategory.ADVICE),
        WordEntry("Tell me, what is it you plan to do with your one wild and precious life?", "Mary Oliver", WordCategory.ADVICE),
        WordEntry("Tread softly because you tread on my dreams.", "W. B. Yeats", WordCategory.ADVICE),
        WordEntry("The road of excess leads to the palace of wisdom.", "William Blake", WordCategory.ADVICE),
        WordEntry("It does not matter how slowly you go as long as you do not stop.", "Attributed to Confucius", WordCategory.ADVICE),

        // Poetry
        WordEntry("Beauty is truth, truth beauty,—that is all ye know on earth, and all ye need to know.", "John Keats", WordCategory.POETRY),
        WordEntry("Hope is the thing with feathers that perches in the soul.", "Emily Dickinson", WordCategory.POETRY),
        WordEntry("All the world's a stage, and all the men and women merely players.", "William Shakespeare", WordCategory.POETRY),
        WordEntry("The fool doth think he is wise, but the wise man knows himself to be a fool.", "William Shakespeare, As You Like It", WordCategory.POETRY),
        WordEntry("To see a World in a Grain of Sand, and a Heaven in a Wild Flower.", "William Blake", WordCategory.POETRY),
        WordEntry("All that we see or seem is but a dream within a dream.", "Edgar Allan Poe", WordCategory.POETRY),
        WordEntry("I am large, I contain multitudes.", "Walt Whitman", WordCategory.POETRY),
        WordEntry("Where the mind is without fear and the head is held high.", "Rabindranath Tagore", WordCategory.POETRY),
        WordEntry("Every day is a journey, and the journey itself is home.", "Matsuo Bashō", WordCategory.POETRY),
        WordEntry("Your pain is the breaking of the shell that encloses your understanding.", "Kahlil Gibran", WordCategory.POETRY),
        WordEntry("Two roads diverged in a wood, and I—I took the one less traveled by, and that has made all the difference.", "Robert Frost", WordCategory.POETRY),

        // Science
        WordEntry("If I have seen further it is by standing on the shoulders of Giants.", "Isaac Newton", WordCategory.SCIENCE),
        WordEntry("Nothing in life is to be feared, it is only to be understood.", "Marie Curie", WordCategory.SCIENCE),
        WordEntry("Ignorance more frequently begets confidence than does knowledge.", "Charles Darwin", WordCategory.SCIENCE),
        WordEntry("The first principle is that you must not fool yourself and you are the easiest person to fool.", "Richard Feynman", WordCategory.SCIENCE),
        WordEntry("We can only see a short distance ahead, but we can see plenty there that needs to be done.", "Alan Turing", WordCategory.SCIENCE),
        WordEntry("A mathematician, like a painter or a poet, is a maker of patterns.", "G. H. Hardy", WordCategory.SCIENCE),
        WordEntry("We must know. We will know.", "David Hilbert", WordCategory.SCIENCE),
        WordEntry("An equation for me has no meaning unless it expresses a thought of God.", "Attributed to Srinivasa Ramanujan", WordCategory.SCIENCE),
        WordEntry("Mathematics is the queen of the sciences and number theory is the queen of mathematics.", "Attributed to Carl Friedrich Gauss", WordCategory.SCIENCE),
        WordEntry("The heart has its reasons which reason knows nothing of.", "Blaise Pascal", WordCategory.SCIENCE),

        // Wisdom
        WordEntry("Lead me from the unreal to the real; from darkness to light; from death to immortality.", "Brihadaranyaka Upanishad", WordCategory.WISDOM),
        WordEntry("The mind is everything. What you think, you become.", "Proverb attributed to the Buddha", WordCategory.WISDOM),
        WordEntry("Peace comes from within. Do not seek it without.", "Attributed to the Buddha", WordCategory.WISDOM),
        WordEntry("Where there is love there is life.", "Attributed to Mahatma Gandhi", WordCategory.WISDOM),
        WordEntry("Knowledge gives humility; from humility comes worthiness.", "Hitopadesha (translated)", WordCategory.WISDOM),
        WordEntry("Knowledge is power.", "Francis Bacon", WordCategory.WISDOM),
        WordEntry("The teacher who is indeed wise does not bid you enter the house of his wisdom but leads you to the threshold of your mind.", "Kahlil Gibran", WordCategory.WISDOM),
        WordEntry("I am still learning.", "Attributed to Michelangelo", WordCategory.WISDOM),
    )

    /**
     * Deterministic daily pick: same day, same line; never repeats within a
     * day. Mirrors the web exactly (`wordOfTheDay`): the LOCAL calendar date
     * is taken from the instant and converted to a UTC epoch-day, so the line
     * turns over at local midnight like it does on the website.
     */
    fun ofTheDay(date: java.util.Date = java.util.Date(), pool: List<WordEntry> = all): WordEntry {
        val local = Calendar.getInstance().apply { time = date }
        val utcMidnight = Calendar.getInstance(TimeZone.getTimeZone("UTC")).apply {
            clear()
            set(local.get(Calendar.YEAR), local.get(Calendar.MONTH), local.get(Calendar.DAY_OF_MONTH))
        }
        val day = utcMidnight.timeInMillis / 86_400_000L
        return pool[((day % pool.size).toInt() + pool.size) % pool.size]
    }

    /** One group per category, in the web's category order. */
    fun byCategory(pool: List<WordEntry> = all): List<Pair<WordCategory, List<WordEntry>>> =
        WordCategory.entries.map { category -> category to pool.filter { it.category == category } }
}
