/**
 * words-collection.ts — the line-bank behind the footer's "Some words" strip
 * and the CEE/IOE landing pages.
 *
 * Rules for every entry:
 * - The line must be something the named author actually wrote or said.
 * - Popular paraphrases are labelled ("attributed", "traditional paraphrase")
 *   rather than presented as exact quotations.
 * - `source` is only set when it points at a real, stable text; no invented URLs.
 */

export type WordCategory =
  | "mystery"
  | "motivation"
  | "philosophy"
  | "advice"
  | "poetry"
  | "science"
  | "wisdom";

export type WordEntry = {
  text: string;
  author: string;
  category: WordCategory;
  source?: string;
};

export const WORD_CATEGORY_LABELS: Record<WordCategory, string> = {
  mystery: "Mysteries",
  motivation: "Motivation",
  philosophy: "Philosophy",
  advice: "Advice",
  poetry: "Poetry",
  science: "Science",
  wisdom: "Wisdom",
};

const ULYSSES = "https://en.wikisource.org/wiki/Ulysses_(Tennyson)";
const INVICTUS = "https://en.wikisource.org/wiki/Poems_(Henley)/Out_of_the_night_that_covers_me";
const LADY_WINDERMERE = "https://en.wikisource.org/wiki/Lady_Windermere%27s_Fan";

export const WORDS: readonly WordEntry[] = [
  // Order matters: the footer test pins the first rotation ticks.
  { text: "And though much is taken, much abides.", author: "Alfred, Lord Tennyson", category: "poetry", source: ULYSSES },
  { text: "That which we are, we are.", author: "Alfred, Lord Tennyson", category: "philosophy", source: ULYSSES },
  { text: "To strive, to seek, to find, and not to yield.", author: "Alfred, Lord Tennyson", category: "motivation", source: ULYSSES },
  { text: "We are all in the gutter, but some of us are looking at the stars.", author: "Oscar Wilde", category: "motivation", source: LADY_WINDERMERE },
  { text: "I am the master of my fate: I am the captain of my soul.", author: "William Ernest Henley", category: "motivation", source: INVICTUS },

  // Mysteries
  { text: "The most beautiful thing we can experience is the mysterious.", author: "Albert Einstein", category: "mystery" },
  { text: "Two things fill the mind with ever new and increasing admiration and awe: the starry heavens above me and the moral law within me.", author: "Immanuel Kant", category: "mystery" },
  { text: "The eternal silence of these infinite spaces frightens me.", author: "Blaise Pascal", category: "mystery" },
  { text: "We are a way for the cosmos to know itself.", author: "Carl Sagan", category: "mystery" },
  { text: "Ours is not to ask why. Ours is but to wonder.", author: "Anonymous schoolroom rhyme", category: "mystery" },
  { text: "Nature uses only the longest threads to weave her patterns, so each small piece of her fabric reveals the organization of the entire tapestry.", author: "Richard Feynman", category: "mystery" },
  { text: "Sleep is a little death; death is a long sleep.", author: "Traditional proverb", category: "mystery" },
  { text: "Not all those who wander are lost.", author: "J. R. R. Tolkien", category: "mystery" },
  { text: "The difference between me and a madman is that I am not mad.", author: "Salvador Dalí", category: "mystery" },

  // Motivation
  { text: "Arise, awake, and stop not till the goal is reached.", author: "Swami Vivekananda, on the Katha Upanishad", category: "motivation" },
  { text: "It always seems impossible until it's done.", author: "Nelson Mandela", category: "motivation" },
  { text: "Success is not final, failure is not fatal: it is the courage to continue that counts.", author: "Attributed to Winston Churchill", category: "motivation" },
  { text: "The credit belongs to the man who is actually in the arena.", author: "Theodore Roosevelt", category: "motivation" },
  { text: "Life is what happens to you while you're busy making other plans.", author: "Attributed to John Lennon", category: "motivation" },
  { text: "Fall seven times, stand up eight.", author: "Japanese proverb", category: "motivation" },
  { text: "We must accept finite disappointment, but never lose infinite hope.", author: "Martin Luther King Jr.", category: "motivation" },
  { text: "If winter comes, can spring be far behind?", author: "Percy Bysshe Shelley", category: "motivation" },
  { text: "There is nothing either good or bad, but thinking makes it so.", author: "William Shakespeare, Hamlet", category: "motivation" },

  // Philosophy
  { text: "The unexamined life is not worth living.", author: "Socrates, in Plato's Apology", category: "philosophy" },
  { text: "Wonder is the beginning of wisdom.", author: "Socrates, quoted by Plato", category: "philosophy" },
  { text: "No man ever steps in the same river twice.", author: "Heraclitus (traditional paraphrase)", category: "philosophy" },
  { text: "Man is the measure of all things.", author: "Protagoras", category: "philosophy" },
  { text: "Waste no more time arguing about what a good man should be. Be one.", author: "Marcus Aurelius", category: "philosophy" },
  { text: "Make the best use of what is in your power, and take the rest as it happens.", author: "Epictetus", category: "philosophy" },
  { text: "We suffer more often in imagination than in reality.", author: "Seneca", category: "philosophy" },
  { text: "He who has a why to live can bear almost any how.", author: "Friedrich Nietzsche", category: "philosophy" },
  { text: "In the midst of winter, I found there was, within me, an invincible summer.", author: "Albert Camus", category: "philosophy" },
  { text: "Life can only be understood backwards; but it must be lived forwards.", author: "Søren Kierkegaard", category: "philosophy" },
  { text: "Whereof one cannot speak, thereof one must be silent.", author: "Ludwig Wittgenstein", category: "philosophy" },
  { text: "Sapere aude! Have courage to use your own understanding.", author: "Immanuel Kant", category: "philosophy" },
  { text: "When we are no longer able to change a situation, we are challenged to change ourselves.", author: "Viktor Frankl", category: "philosophy" },
  { text: "Knowing others is intelligence; knowing yourself is true wisdom.", author: "Laozi, Tao Te Ching", category: "philosophy" },
  { text: "The mind is its own place, and in itself can make a Heaven of Hell, a Hell of Heaven.", author: "John Milton", category: "philosophy" },

  // Advice
  { text: "You have a right to your actions, never to their fruits.", author: "Bhagavad Gita 2.47 (translated)", category: "advice" },
  { text: "A journey of a thousand miles begins with a single step.", author: "Laozi, Tao Te Ching", category: "advice" },
  { text: "First say to yourself what you would be; then do what you have to do.", author: "Epictetus", category: "advice" },
  { text: "It is not that we have a short time to live, but that we waste much of it.", author: "Seneca", category: "advice" },
  { text: "Trust thyself: every heart vibrates to that iron string.", author: "Ralph Waldo Emerson", category: "advice" },
  { text: "Rather than love, than money, than fame, give me truth.", author: "Henry David Thoreau", category: "advice" },
  { text: "Be patient toward all that is unsolved in your heart.", author: "Rainer Maria Rilke", category: "advice" },
  { text: "Tell me, what is it you plan to do with your one wild and precious life?", author: "Mary Oliver", category: "advice" },
  { text: "Tread softly because you tread on my dreams.", author: "W. B. Yeats", category: "advice" },
  { text: "The road of excess leads to the palace of wisdom.", author: "William Blake", category: "advice" },
  { text: "It does not matter how slowly you go as long as you do not stop.", author: "Attributed to Confucius", category: "advice" },

  // Poetry
  { text: "Beauty is truth, truth beauty,—that is all ye know on earth, and all ye need to know.", author: "John Keats", category: "poetry" },
  { text: "Hope is the thing with feathers that perches in the soul.", author: "Emily Dickinson", category: "poetry" },
  { text: "All the world's a stage, and all the men and women merely players.", author: "William Shakespeare", category: "poetry" },
  { text: "The fool doth think he is wise, but the wise man knows himself to be a fool.", author: "William Shakespeare, As You Like It", category: "poetry" },
  { text: "To see a World in a Grain of Sand, and a Heaven in a Wild Flower.", author: "William Blake", category: "poetry" },
  { text: "All that we see or seem is but a dream within a dream.", author: "Edgar Allan Poe", category: "poetry" },
  { text: "I am large, I contain multitudes.", author: "Walt Whitman", category: "poetry" },
  { text: "Where the mind is without fear and the head is held high.", author: "Rabindranath Tagore", category: "poetry" },
  { text: "Every day is a journey, and the journey itself is home.", author: "Matsuo Bashō", category: "poetry" },
  { text: "Your pain is the breaking of the shell that encloses your understanding.", author: "Kahlil Gibran", category: "poetry" },
  { text: "Two roads diverged in a wood, and I—I took the one less traveled by, and that has made all the difference.", author: "Robert Frost", category: "poetry" },

  // Science
  { text: "If I have seen further it is by standing on the shoulders of Giants.", author: "Isaac Newton", category: "science" },
  { text: "Nothing in life is to be feared, it is only to be understood.", author: "Marie Curie", category: "science" },
  { text: "Ignorance more frequently begets confidence than does knowledge.", author: "Charles Darwin", category: "science" },
  { text: "The first principle is that you must not fool yourself and you are the easiest person to fool.", author: "Richard Feynman", category: "science" },
  { text: "We can only see a short distance ahead, but we can see plenty there that needs to be done.", author: "Alan Turing", category: "science" },
  { text: "A mathematician, like a painter or a poet, is a maker of patterns.", author: "G. H. Hardy", category: "science" },
  { text: "We must know. We will know.", author: "David Hilbert", category: "science" },
  { text: "An equation for me has no meaning unless it expresses a thought of God.", author: "Attributed to Srinivasa Ramanujan", category: "science" },
  { text: "Mathematics is the queen of the sciences and number theory is the queen of mathematics.", author: "Attributed to Carl Friedrich Gauss", category: "science" },
  { text: "The heart has its reasons which reason knows nothing of.", author: "Blaise Pascal", category: "science" },

  // Wisdom
  { text: "Lead me from the unreal to the real; from darkness to light; from death to immortality.", author: "Brihadaranyaka Upanishad", category: "wisdom" },
  { text: "The mind is everything. What you think, you become.", author: "Proverb attributed to the Buddha", category: "wisdom" },
  { text: "Peace comes from within. Do not seek it without.", author: "Attributed to the Buddha", category: "wisdom" },
  { text: "Where there is love there is life.", author: "Attributed to Mahatma Gandhi", category: "wisdom" },
  { text: "Knowledge gives humility; from humility comes worthiness.", author: "Hitopadesha (translated)", category: "wisdom" },
  { text: "Knowledge is power.", author: "Francis Bacon", category: "wisdom" },
  { text: "The teacher who is indeed wise does not bid you enter the house of his wisdom but leads you to the threshold of your mind.", author: "Kahlil Gibran", category: "wisdom" },
  { text: "I am still learning.", author: "Attributed to Michelangelo", category: "wisdom" },
];

/**
 * "Words to carry" - the owner-curated subset shown one line at a time in the
 * footer box. Same entry format as [WORDS]; order is the owner's list:
 * mysteries, motivation, philosophy, advice, poetry, science, wisdom.
 */
export const WORDS_TO_CARRY: readonly WordEntry[] = [
  { text: "The most beautiful thing we can experience is the mysterious.", author: "Albert Einstein", category: "mystery" },
  { text: "Two things fill the mind with ever new and increasing admiration and awe: the starry heavens above me and the moral law within me.", author: "Immanuel Kant", category: "mystery" },
  { text: "The eternal silence of these infinite spaces frightens me.", author: "Blaise Pascal", category: "mystery" },
  { text: "We are a way for the cosmos to know itself.", author: "Carl Sagan", category: "mystery" },

  { text: "To strive, to seek, to find, and not to yield.", author: "Alfred, Lord Tennyson", category: "motivation", source: ULYSSES },
  { text: "We are all in the gutter, but some of us are looking at the stars.", author: "Oscar Wilde", category: "motivation", source: LADY_WINDERMERE },
  { text: "I am the master of my fate: I am the captain of my soul.", author: "William Ernest Henley", category: "motivation", source: INVICTUS },
  { text: "Arise, awake, and stop not till the goal is reached.", author: "Swami Vivekananda, on the Katha Upanishad", category: "motivation" },

  { text: "That which we are, we are.", author: "Alfred, Lord Tennyson", category: "philosophy", source: ULYSSES },
  { text: "The unexamined life is not worth living.", author: "Socrates, in Plato's Apology", category: "philosophy" },
  { text: "Wonder is the beginning of wisdom.", author: "Socrates, quoted by Plato", category: "philosophy" },
  { text: "No man ever steps in the same river twice.", author: "Heraclitus (traditional paraphrase)", category: "philosophy" },

  { text: "You have a right to your actions, never to their fruits.", author: "Bhagavad Gita 2.47 (translated)", category: "advice" },
  { text: "A journey of a thousand miles begins with a single step.", author: "Laozi, Tao Te Ching", category: "advice" },
  { text: "First say to yourself what you would be; then do what you have to do.", author: "Epictetus", category: "advice" },
  { text: "It is not that we have a short time to live, but that we waste much of it.", author: "Seneca", category: "advice" },

  { text: "And though much is taken, much abides.", author: "Alfred, Lord Tennyson", category: "poetry", source: ULYSSES },
  { text: "Beauty is truth, truth beauty,—that is all ye know on earth, and all ye need to know.", author: "John Keats", category: "poetry" },
  { text: "Hope is the thing with feathers that perches in the soul.", author: "Emily Dickinson", category: "poetry" },
  { text: "All the world's a stage, and all the men and women merely players.", author: "William Shakespeare", category: "poetry" },

  { text: "If I have seen further it is by standing on the shoulders of Giants.", author: "Isaac Newton", category: "science" },
  { text: "Nothing in life is to be feared, it is only to be understood.", author: "Marie Curie", category: "science" },
  { text: "Ignorance more frequently begets confidence than does knowledge.", author: "Charles Darwin", category: "science" },
  { text: "The first principle is that you must not fool yourself and you are the easiest person to fool.", author: "Richard Feynman", category: "science" },

  { text: "Lead me from the unreal to the real; from darkness to light; from death to immortality.", author: "Brihadaranyaka Upanishad", category: "wisdom" },
  { text: "The mind is everything. What you think, you become.", author: "Proverb attributed to the Buddha", category: "wisdom" },
  { text: "Peace comes from within. Do not seek it without.", author: "Attributed to the Buddha", category: "wisdom" },
  { text: "Where there is love there is life.", author: "Attributed to Mahatma Gandhi", category: "wisdom" },
];

/** Deterministic daily pick: same day, same line; never repeats within a day. */
export function wordOfTheDay(date: Date, pool: readonly WordEntry[] = WORDS): WordEntry {
  const day = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000);
  return pool[day % pool.length];
}

/** One line per category, in the category order above. */
export function wordsByCategory(pool: readonly WordEntry[] = WORDS): Array<{ category: WordCategory; entries: WordEntry[] }> {
  const order: WordCategory[] = ["mystery", "motivation", "philosophy", "advice", "poetry", "science", "wisdom"];
  return order.map((category) => ({ category, entries: pool.filter((entry) => entry.category === category) }));
}
