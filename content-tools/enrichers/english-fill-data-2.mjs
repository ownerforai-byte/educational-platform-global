// English — empty-tab fill data, part 2: grammar topics and skill topics
// (reading, analysis, oral communication) shared across both classes.

export const TOPICS = {
  "grammar-tenses": {
    exercises: [
      { id: "1", question: "Fill in: 'She ______ (work) here since 2019.'", steps: ["'Since' + present state continuing now", "Present perfect continuous", "has been working"], answer: "has been working." },
      { id: "2", question: "Fill in: 'By next year, he ______ (finish) the course.'", steps: ["'By + future time' → future perfect", "will have finished"], answer: "will have finished." },
      { id: "3", question: "Convert to passive: 'They built the bridge in 1990.'", steps: ["Object → subject", "Past passive: was/were + V3", "The bridge was built in 1990"], answer: "The bridge was built in 1990." },
    ],
    numericals: [
      "Tense-logic drill: justify the tense in five sentences using their time markers (since, by, yesterday, tomorrow, now).",
      "Shift-repair drill: correct five inconsistent-tense sentences (narrative past with a stray present).",
    ],
    examNotes: [
      "Time markers decide tense: since/for → perfect; by + future → future perfect; yesterday → past; now → continuous — scan for markers first.",
      "Narrative consistency: stay in one main tense; flashbacks shift deliberately, not accidentally.",
    ],
    mcs: [
      { question: "'She has lived here for ten years' uses:", options: ["Simple past", "Present perfect", "Past perfect", "Future"], answer: "B", explanation: "Action continuing from past into present." },
      { question: "'By 2030, they will have completed it' is:", options: ["Future simple", "Future perfect", "Present perfect", "Past future"], answer: "B", explanation: "Completion before a future point." },
      { question: "Past perfect is used for:", options: ["The latest past event", "The earlier of two past events", "Future plans", "Habits"], answer: "B", explanation: "Had + V3 sequences the earlier action." },
    ],
    specialNotes: [
      "State vs action verbs: 'know/love/own' resist continuous forms — 'I am knowing' is wrong.",
      "Conditional time-shifts: if + past → would; if + past perfect → would have — link modals to tense.",
    ],
    importantTasks: [
      "Fill twenty mixed-tense blanks justifying each with its time marker.",
      "Repair five tense-consistency errors in a paragraph.",
    ],
    importantNotes: [
      "Markers map to tenses; perfect forms sequence events relative to a reference time.",
      "Consistency: one controlling narrative tense; shift only for a purpose.",
    ],
  },
  "grammar-clauses": {
    exercises: [
      { id: "1", question: "Identify the clause types: 'Although it rained, we played because we had booked the court.'", steps: ["'Although it rained' — subordinate adverbial (concession)", "'we played' — main clause", "'because we had booked' — subordinate reason"], answer: "One main clause + two adverbial subordinate clauses." },
      { id: "2", question: "Combine using a noun clause.", steps: ["Noun clause = clause functioning as subject/object", "'He said something. It surprised us.' → 'What he said surprised us.'"], answer: "'What he said surprised us.'" },
      { id: "3", question: "Reduce a relative clause to a participle phrase.", steps: ["'The man who is standing there' — active relative", "Drop who is → 'The man standing there'"], answer: "Participle phrase — tighter, same meaning." },
    ],
    numericals: [
      "Clause-identification drill: label every clause in five sentences (main, adjective, adverbial, noun).",
      "Combining drill: merge five sentence pairs using who/which/although/because/that.",
    ],
    examNotes: [
      "Relative pronoun choice: who (people), which (things), that (restrictive either), whose (possession) — match the antecedent.",
      "Commas with relative clauses: defining = no commas; non-defining = commas — meaning changes (my brother who lives in Pokhara vs my brother, who lives in Pokhara).",
    ],
    mcs: [
      { question: "'What he said' functions as a:", options: ["Adjective clause", "Noun clause", "Adverb clause", "Phrase"], answer: "B", explanation: "It acts as the subject." },
      { question: "A non-defining relative clause is:", options: ["Comma-free", "Set off by commas and removable", "Always first", "A fragment"], answer: "B", explanation: "Extra information between commas." },
      { question: "'Although' introduces a clause of:", options: ["Reason", "Concession", "Result", "Time"], answer: "B", explanation: "Contrast/concession." },
    ],
    specialNotes: [
      "Sentence type taxonomy: simple (one main), compound (main + main), complex (main + subordinate), compound-complex — classify before punctuating.",
      "Dangling modifiers: the doer of a participle phrase must be the main-clause subject — the classic repair drill.",
    ],
    importantTasks: [
      "Analyse five sentences into their clause skeleton.",
      "Repair three dangling modifiers and three faulty parallelisms.",
    ],
    importantNotes: [
      "Four clause functions: main, adjective (relative), adverbial, noun.",
      "Defining vs non-defining relative clauses change meaning — commas are grammar, not style.",
    ],
  },
  "grammar-voice": {
    exercises: [
      { id: "1", question: "Convert to passive: 'The chef prepares the meal.'", steps: ["Object → subject: the meal", "Verb → is prepared", "Agent optional: (by the chef)"], answer: "The meal is prepared (by the chef)." },
      { id: "2", question: "Change to indirect speech: He said, 'I am tired.'", steps: ["Reporting verb in past → backshift", "am → was; I → he", "Pronoun and tense shift"], answer: "He said that he was tired." },
      { id: "3", question: "Indirect speech of a question: She said, 'Where do you live?'", steps: ["Question → statement order", "do you live → you lived", "Introductory 'asked' + wh-word"], answer: "She asked where I lived." },
    ],
    numericals: [
      "Voice drill: convert five sentences active↔passive across tenses (present, past, future, modals).",
      "Narration drill: convert five direct sentences (statement, question, command) into indirect speech with correct backshift.",
    ],
    examNotes: [
      "Passive conversion map: present → am/is/are + V3; past → was/were + V3; future → will be + V3; modal → modal + be + V3.",
      "Backshift table: present → past; past → past perfect; will → would; can → could; here → there; now → then.",
    ],
    mcs: [
      { question: "Passive of 'will write' is:", options: ["will wrote", "will be written", "is written", "has written"], answer: "B", explanation: "Modal + be + past participle." },
      { question: "In indirect speech, 'tomorrow' becomes:", options: ["yesterday", "the next day", "today", "that night"], answer: "B", explanation: "Time words shift with the reporting verb." },
      { question: "Commands in indirect speech use:", options: ["said", "told/ordered + to-infinitive", "asked if", "warned that"], answer: "B", explanation: "told + object + to-infinitive." },
    ],
    specialNotes: [
      "No-backshift cases: universal truths and still-true statements — 'The earth is round' stays present.",
      "Agent-by-phrase is dropped when obvious or unknown — passive hides the doer deliberately.",
    ],
    importantTasks: [
      "Complete a 10-item voice conversion set spanning all tenses.",
      "Complete a 10-item narration set: statements, questions, commands, exclamations.",
    ],
    importantNotes: [
      "Passive = be (in the tense) + V3 (+ by-agent optionally).",
      "Indirect speech: backshift tenses, shift pronouns and time/place words, change question word order.",
    ],
  },
  "grammar-modals": {
    exercises: [
      { id: "1", question: "Choose the modal: 'You ______ smoke here — it's a hospital.'", steps: ["Prohibition", "mustn't (or cannot)"], answer: "mustn't." },
      { id: "2", question: "Choose the modal: '______ you pass the salt?'", steps: ["Polite request", "Could/Would — could is politer"], answer: "Could." },
      { id: "3", question: "Identify the conditional: 'If I had studied, I would have passed.'", steps: ["If + past perfect → third conditional", "Unreal past result: would have + V3"], answer: "Third conditional (unreal past)." },
    ],
    numericals: [
      "Modal-function grid: fill five sentences per function — ability, possibility, permission, obligation, prohibition.",
      "Conditional drill: complete ten conditionals across all four types (zero, first, second, third).",
    ],
    examNotes: [
      "Modal meanings overlap: can/could/may for permission differ in formality — 'may' most formal, 'can' most casual.",
      "Perfect modals look backward: must have (deduction), should have (regret), could have (unrealised ability).",
    ],
    mcs: [
      { question: "'You mustn't enter' expresses:", options: ["Advice", "Prohibition", "Ability", "Permission"], answer: "B", explanation: "Mustn't = forbidden." },
      { question: "The second conditional uses:", options: ["If + present, will", "If + past, would", "If + past perfect, would have", "If + will"], answer: "B", explanation: "Unreal present/future." },
      { question: "'He must have missed the bus' expresses:", options: ["Obligation", "Deduction about the past", "Permission", "Wish"], answer: "B", explanation: "Perfect modal of deduction." },
    ],
    specialNotes: [
      "Semi-modals (have to, need to) carry tense; pure modals do not — 'must' has no past, use 'had to'.",
      "Wishes: I wish + past (present regret), I wish + past perfect (past regret) — parallel to unreal conditionals.",
    ],
    importantTasks: [
      "Complete a function-labelled modal exercise (20 items).",
      "Write one sentence for each conditional type about your own life.",
    ],
    importantNotes: [
      "Modals map to functions: can (ability), may (permission), must (obligation), mustn't (prohibition), might (possibility).",
      "Conditionals: zero (general), first (real future), second (unreal present), third (unreal past).",
    ],
  },
  "grammar-punctuation": {
    exercises: [
      { id: "1", question: "Punctuate: 'however the plan failed' (as sentence opener).", steps: ["Conjunctive adverb takes a comma after it", "However, the plan failed."], answer: "'However, the plan failed.'" },
      { id: "2", question: "Use the apostrophe correctly: 'the dogs bones (one dog)'.", steps: ["Singular possessive → 's", "the dog's bones"], answer: "the dog's bones." },
      { id: "3", question: "Punctuate direct speech.", steps: ["Quotation marks around spoken words", "Comma before the quote's reporting clause", "Capital after the opening quote"], answer: "She said, \"We leave at dawn.\"" },
    ],
    numericals: [
      "Punctuation repair drill: ten unpunctuated sentences covering commas, apostrophes, colons, semicolons and quotation marks.",
      "Apostrophe drill: fifteen items across singular possessive, plural possessive and contraction.",
    ],
    examNotes: [
      "Semicolon joins two related independent clauses; colon introduces lists/explanations — the two are not interchangeable.",
      "Quotation punctuation: comma inside the closing quote before the reporting verb — '…done,' she said.",
    ],
    mcs: [
      { question: "A semicolon joins:", options: ["A list", "Two independent clauses", "A quotation", "A title"], answer: "B", explanation: "Related independent clauses without a conjunction." },
      { question: "Boys' rooms means:", options: ["One boy", "Several boys", "A contraction", "A command"], answer: "B", explanation: "Plural possessive — apostrophe after the s." },
      { question: "A colon introduces:", options: ["A pause", "A list or explanation", "A question", "A quotation only"], answer: "B", explanation: "Colon = 'here it comes'." },
    ],
    specialNotes: [
      "Comma uses in one line: lists, after openers, around non-defining clauses, before FANBOYS — four jobs, no more.",
      "Capitalisation pairs: sentence starts, proper nouns, titles, 'I' — scan for these four.",
    ],
    importantTasks: [
      "Punctuate a full unpunctuated paragraph.",
      "Audit one of your own essays for the four comma jobs and apostrophes.",
    ],
    importantNotes: [
      "Comma's four jobs; semicolon = clause-joiner; colon = introducer.",
      "Apostrophe three-way: singular 's, plural s', contraction.",
    ],
  },
  "vocabulary-building": {
    exercises: [
      { id: "1", question: "Give synonyms and antonyms for 'abundant'.", steps: ["Synonyms: plentiful, copious, ample", "Antonyms: scarce, sparse, meagre"], answer: "plentiful/ample ↔ scarce/sparse." },
      { id: "2", question: "Use 'mitigate' correctly in a sentence.", steps: ["Meaning: to make less severe", "Collocate with damage/impact/effects", "'Trees mitigate the heat-island effect.'"], answer: "A sentence with the correct collocation." },
      { id: "3", question: "Build words with the prefix 'un-' and suffix '-tion'.", steps: ["un- + happy → unhappy (reversal)", "educate + -tion → education (noun of action)", "Prefixes shift meaning; suffixes shift class"], answer: "Prefixes modify meaning; suffixes modify word class." },
    ],
    numericals: [
      "Word-family drill: build the noun/verb/adjective/adverb set for five bases (decide, analyse, critic, tense, argue).",
      "Context-vocabulary drill: infer five bold words' meanings from passage context and justify.",
    ],
    examNotes: [
      "Vocabulary-in-context beats dictionary memory: examiners test inference from surrounding words.",
      "Learn words in families and collocations, not isolation — 'commit a crime', not 'do a crime'.",
    ],
    mcs: [
      { question: "'Meticulous' most nearly means:", options: ["Careless", "Extremely careful", "Angry", "Slow"], answer: "B", explanation: "Precision-oriented carefulness." },
      { question: "The suffix '-ify' usually creates:", options: ["Nouns", "Verbs", "Adjectives", "Adverbs"], answer: "B", explanation: "clarify, simplify — verb-forming." },
      { question: "'Benevolent' contains the root meaning:", options: ["Good", "Bad", "Big", "Small"], answer: "A", explanation: "bene = good/well (benefit, benign)." },
    ],
    specialNotes: [
      "Root bank pays compound interest: bene/mal, spect (look), port (carry), dict (say) — unlock dozens of words each.",
      "Register matters: 'kids' vs 'children' vs 'offspring' — vocabulary choice IS tone.",
    ],
    importantTasks: [
      "Build word families for ten academic bases.",
      "Infer ten words from context and verify with a dictionary.",
    ],
    importantNotes: [
      "Synonym/antonym pairs + word families + collocations — three layers of vocabulary knowledge.",
      "Prefixes change meaning (un-, re-, mis-); suffixes change class (-tion, -ify, -ous).",
    ],
  },
  "critical-thinking": {
    exercises: [
      { id: "1", question: "Distinguish a claim from a fact.", steps: ["Fact — verifiable statement", "Claim — assertion needing support", "Test: can it be checked independently?"], answer: "Facts verify; claims argue." },
      { id: "2", question: "Identify the assumption behind: 'He is a doctor, so he is intelligent.'", steps: ["Unstated premise", "Assumption: all doctors are intelligent", "Clearly contestable"], answer: "The assumption that profession implies intelligence." },
      { id: "3", question: "Name three common logical fallacies with examples.", steps: ["Ad hominem — attacking the speaker", "Straw man — misrepresenting the position", "Hasty generalisation — one case to all"], answer: "Ad hominem, straw man, hasty generalisation." },
    ],
    numericals: [
      "Argument-mapping drill: diagram one editorial — claim, two reasons, evidence, assumption.",
      "Fallacy-spotting drill: label the fallacy in five short arguments.",
    ],
    examNotes: [
      "Critical-thinking answers follow the Toulmin shape: claim → reason → evidence → warrant — name the parts you discuss.",
      "Evaluating means weighing, not agreeing — a strong answer can defend a position you dislike.",
    ],
    mcs: [
      { question: "An assumption is:", options: ["Stated evidence", "An unstated premise the argument needs", "A conclusion", "A fact"], answer: "B", explanation: "The hidden bridge between reason and claim." },
      { question: "Attacking the speaker instead of the argument is:", options: ["Straw man", "Ad hominem", "Slippery slope", "Red herring"], answer: "B", explanation: "Against the person, not the point." },
      { question: "A strong argument requires:", options: ["Volume", "Reasons + evidence + valid logic", "Emotion only", "Repetition"], answer: "B", explanation: "Structure over assertion." },
    ],
    specialNotes: [
      "Weigh evidence by source, recency and representativeness — three questions about any statistic.",
      "Counter-arguments strengthen: state the best opposing view fairly before refuting it.",
    ],
    importantTasks: [
      "Map two arguments into claim/reason/evidence/assumption.",
      "Write one counter-argument and refutation for your own position.",
    ],
    importantNotes: [
      "Toulmin frame: claim, reasons, evidence, warrant (assumption).",
      "Fallacies to spot: ad hominem, straw man, hasty generalisation, false dilemma, slippery slope.",
    ],
  },
  "literary-analysis-skills": {
    exercises: [
      { id: "1", question: "Define theme vs subject.", steps: ["Subject — what the text is about (war)", "Theme — what it says about it (war destroys the innocent)", "Theme is a statement, not a word"], answer: "Subject = topic; theme = the text's claim about it." },
      { id: "2", question: "Identify a metaphor and explain its effect.", steps: ["Comparison without like/as", "Example: 'Hope is a bird'", "Effect: makes abstraction vivid and felt"], answer: "Metaphor compresses meaning and heightens feeling." },
      { id: "3", question: "Analyse a character through speech and action.", steps: ["Collect three telling quotes", "Infer traits from what they do and say", "Note contradictions — round characters"], answer: "Characterisation = speech + action + others' reactions." },
    ],
    numericals: [
      "Device hunt: find and label five figures of speech in one poem with their effects.",
      "PEE drill: write three Point–Evidence–Explanation paragraphs on one story's theme.",
    ],
    examNotes: [
      "Every analysis point needs a quotation as evidence — unsupported impressions score half.",
      "Answer the 'so what': devices matter only through their effect on meaning and feeling.",
    ],
    mcs: [
      { question: "A simile differs from a metaphor by:", options: ["Length", "Using 'like' or 'as'", "Rhyme", "Tense"], answer: "B", explanation: "Explicit comparison words." },
      { question: "Setting influences:", options: ["Nothing", "Mood, character action and plausibility", "Only weather", "Only time"], answer: "B", explanation: "Place and time shape everything." },
      { question: "First-person narration limits the reader to:", options: ["All minds", "The narrator's knowledge", "The author's biography", "The future"], answer: "B", explanation: "Point of view controls information." },
    ],
    specialNotes: [
      "Tone vs mood: tone = the writer's attitude; mood = the reader's feeling — keep the two distinct in answers.",
      "Irony has three faces: verbal (saying opposite), situational (expectation reversed), dramatic (audience knows).",
    ],
    importantTasks: [
      "Analyse one poem: theme, two devices with effects, tone.",
      "Analyse one story: character, conflict, turning point, theme.",
    ],
    importantNotes: [
      "Analysis frame: theme, plot/conflict, character, setting, point of view, devices, tone/mood.",
      "Evidence discipline: one quotation per point, followed by the effect explained.",
    ],
  },
  "reading-comprehension": {
    exercises: [
      { id: "1", question: "State skimming vs scanning.", steps: ["Skimming — fast read for gist", "Scanning — search for specific facts", "Both precede close reading"], answer: "Gist-reading vs fact-hunting." },
      { id: "2", question: "Answer a main-idea question.", steps: ["Check the opening and closing sentences", "Weigh repeated ideas", "State it in one sentence"], answer: "Main idea = the most repeated, supported point." },
      { id: "3", question: "Infer the writer's attitude.", steps: ["Collect loaded words", "Note what is praised/blamed", "Name the tone (critical, sympathetic, ironic)"], answer: "Attitude hides in word choice." },
    ],
    numericals: [
      "Timed practice: skim one passage in 90 seconds and write its gist; scan for five facts in two minutes.",
      "Tone drill: classify five short extracts' tones with the word evidence.",
    ],
    examNotes: [
      "Main-idea answers must cover the WHOLE passage — a detail, however striking, is not the main idea.",
      "Writer's-purpose questions: inform, persuade, entertain, instruct — decide before analysing language.",
    ],
    mcs: [
      { question: "Scanning is used to:", options: ["Enjoy style", "Locate specific information", "Summarise", "Memorise"], answer: "B", explanation: "Targeted search reading." },
      { question: "The main idea is usually signalled by:", options: ["The longest sentence", "Topic sentences and repetition", "Footnotes", "The title only"], answer: "B", explanation: "Structural signals." },
      { question: "Writer's purpose in an advertisement is to:", options: ["Inform neutrally", "Persuade", "Narrate", "Instruct steps"], answer: "B", explanation: "Advertising persuades by design." },
    ],
    specialNotes: [
      "Distinguish fact from opinion while reading — opinion words (should, clearly, worst) mark judgement.",
      "Organisation patterns (cause-effect, compare-contrast, problem-solution) predict question types.",
    ],
    importantTasks: [
      "Complete one full comprehension set with skimming/scanning practice.",
      "Identify purpose and tone for three different text types.",
    ],
    importantNotes: [
      "Reading strategies: skim (gist), scan (facts), close read (analysis).",
      "Attitude/tone questions are answered from diction — collect the loaded words first.",
    ],
  },
  "prose-analysis": {
    exercises: [
      { id: "1", question: "Outline the prose-analysis frame.", steps: ["Theme and subject", "Narrative technique (point of view, structure)", "Characterisation and conflict", "Language and tone"], answer: "Four lenses on any prose piece." },
      { id: "2", question: "Analyse narrative point of view in one paragraph.", steps: ["Identify the narrator (first/third, limited/omniscient)", "Note what the narrator cannot know", "Effect on sympathy and suspense"], answer: "POV controls information and empathy." },
      { id: "3", question: "Discuss conflict types in a story.", steps: ["Internal — within the character", "External — person vs person/society/nature", "Name the dominant one and its resolution"], answer: "Internal vs external conflict taxonomy." },
    ],
    numericals: [
      "PEE drill: three Point–Evidence–Explanation paragraphs on one prescribed story.",
      "Quote-integration drill: embed five quotations grammatically into sentences.",
    ],
    examNotes: [
      "Long prose answers need structure: thesis → two or three analysed aspects → conclusion returning to the thesis.",
      "Plot summary earns nothing by itself — every event mentioned must serve an analytical point.",
    ],
    mcs: [
      { question: "Omniscient narration knows:", options: ["One mind", "All minds and events", "Only dialogue", "Nothing"], answer: "B", explanation: "All-seeing narrator." },
      { question: "Conflict 'person vs society' features:", options: ["Weather", "Social norms opposing the character", "Animals", "Ghosts"], answer: "B", explanation: "Institutional or cultural opposition." },
      { question: "Foreshadowing is:", options: ["A summary", "Hints of what comes later", "A flashback", "A metaphor"], answer: "B", explanation: "Forward-pointing clues." },
    ],
    specialNotes: [
      "Flashback vs foreshadow: one looks back, one points ahead — keep the terms straight.",
      "Title analysis is cheap marks: titles often carry theme, irony or double meaning.",
    ],
    importantTasks: [
      "Write one full prose-analysis answer on a prescribed story.",
      "Collect five quotations per story into a revision bank.",
    ],
    importantNotes: [
      "Prose lenses: theme, narration, character/conflict, language/tone.",
      "PEE with embedded quotations is the answering discipline.",
    ],
    confusion: [
      "❌ Analysing prose means retelling the story. ✅ Analysis evaluates HOW the story works — narration, structure, language — not WHAT happens.",
    ],
    practice: [
      "One full four-lens analysis of any prescribed story, written to time.",
      "Rewrite one summary paragraph into one PEE analysis paragraph.",
    ],
    practiceQuestions: [
      "Question bank: for three stories — one narration question, one conflict question, one tone question each.",
      "Two title-analysis questions: literal and symbolic readings with evidence.",
    ],
  },
  "poetry-analysis": {
    exercises: [
      { id: "1", question: "State the steps of poem analysis.", steps: ["Read twice — literal sense first", "Identify speaker and situation", "Trace imagery and devices", "Arrive at theme and tone"], answer: "Literal → speaker → imagery → theme." },
      { id: "2", question: "Explain the effect of rhyme/metre in one poem.", steps: ["Identify the pattern (ABAB, couplets)", "Link to mood (regular = calm; broken = tension)", "Give one example line"], answer: "Sound patterns reinforce meaning." },
      { id: "3", question: "Comment on a poem's title.", steps: ["Literal reference", "Symbolic layer", "How it reframes the poem after reading"], answer: "Titles often hold the theme in miniature." },
    ],
    numericals: [
      "Annotation drill: annotate one prescribed poem — imagery, devices, tone shifts, theme line.",
      "Comparison drill: two poems on one theme — one paragraph of similarity, one of contrast.",
    ],
    examNotes: [
      "Poetry answers must quote line fragments — the line is the evidence unit in poetry.",
      "Avoid the paraphrase trap: explaining the poem line-by-line is not analysis; effects are.",
    ],
    mcs: [
      { question: "A stanza is:", options: ["A line", "A grouped block of lines", "A rhyme", "A poem's title"], answer: "B", explanation: "Poetry's paragraph." },
      { question: "Personification gives:", options: ["Human traits to non-humans", "Animal names", "Rhyme", "Meter"], answer: "A", explanation: "Human qualities to things/ideas." },
      { question: "Tone in poetry is conveyed by:", options: ["Diction and imagery", "Paper", "Font", "Length only"], answer: "A", explanation: "Word choice carries attitude." },
    ],
    specialNotes: [
      "Sound devices: alliteration, assonance, onomatopoeia — collect examples per poem into revision cards.",
      "Free verse still makes choices — line breaks and rhythm do the work rhyme does elsewhere.",
    ],
    importantTasks: [
      "Fully annotate two prescribed poems.",
      "Write one comparative paragraph on two poems' treatments of one theme.",
    ],
    importantNotes: [
      "Poetry frame: literal sense → speaker/situation → imagery/devices → theme/tone.",
      "Always quote line fragments; always state the device's effect, not just its name.",
    ],
    confusion: [
      "❌ A poem must be explained line by line. ✅ Paraphrase is not analysis — select the images and devices that carry the theme and analyse their effects.",
    ],
    practice: [
      "Annotate one prescribed poem against the clock: 10 minutes, all devices marked.",
      "Write one theme-and-tone paragraph for each of two poems.",
    ],
    practiceQuestions: [
      "Question bank: for three poems — one imagery question, one sound-device question, one tone question each.",
      "Two comparison questions: pair two poems on a shared theme.",
    ],
  },
  "drama-analysis": {
    exercises: [
      { id: "1", question: "State the elements of drama.", steps: ["Plot, characters, dialogue", "Stage directions and setting", "Conflict and dramatic irony"], answer: "Plot, character, dialogue, stagecraft, conflict." },
      { id: "2", question: "Explain dramatic irony with an example.", steps: ["Audience knows what a character does not", "Example from 'Refund': the audience knows the mathematician's scheme", "Effect: suspense and humour"], answer: "Knowledge gap between audience and character." },
      { id: "3", question: "Analyse a character through dialogue only.", steps: ["Drama has no narrator — speech is everything", "Collect each character's key lines", "Infer traits from tone and word choice"], answer: "Characterisation is purely vocal on the page." },
    ],
    numericals: [
      "One-act-play drill: map one play's structure — exposition, rising tension, climax, denouement.",
      "Dialogue-tone drill: mark three lines for how an actor would deliver them (pause, stress, pace).",
    ],
    examNotes: [
      "One-act plays compress: single setting, few characters, one central conflict — say so in structure answers.",
      "Stage directions are evidence too — they authorise tone and movement inferences.",
    ],
    mcs: [
      { question: "Stage directions tell us about:", options: ["Only props", "Setting, movement and tone", "The author's life", "Ticket prices"], answer: "B", explanation: "Production guidance = interpretive evidence." },
      { question: "A one-act play has:", options: ["Many acts", "One compressed act", "No dialogue", "A chorus"], answer: "B", explanation: "Single-scene compression." },
      { question: "Dramatic irony occurs when:", options: ["Characters joke", "The audience knows more than a character", "A storm happens", "Rhyme appears"], answer: "B", explanation: "Knowledge asymmetry." },
    ],
    specialNotes: [
      "Read plays twice: once as literature, once imagining the stage — the second reading unlocks performance-based answers.",
      "Props and setting carry symbolism — the phone, the letter, the room are never neutral in one-act plays.",
    ],
    importantTasks: [
      "Map the structure of two prescribed one-act plays.",
      "Collect six characterising quotations per play.",
    ],
    importantNotes: [
      "Drama frame: plot, character, dialogue, stage directions, irony.",
      "One-act compression: unity of place/time/action.",
    ],
  },
  "novel-analysis": {
    exercises: [
      { id: "1", question: "Outline novel-analysis lenses.", steps: ["Plot arc across chapters", "Character development over time", "Narrative techniques and structure", "Socio-cultural context"], answer: "Plot, character arc, technique, context." },
      { id: "2", question: "Trace one character's development.", steps: ["Note the starting state", "Mark the turning events", "Describe the changed ending state"], answer: "Character arc = change charted across the plot." },
      { id: "3", question: "Discuss how context shapes a novel.", steps: ["Identify the period and place", "Link social realities to plot pressures", "Avoid over-claiming biography"], answer: "Novels converse with their times." },
    ],
    numericals: [
      "Chapter-mapping drill: summarise each chapter in one line, then read the shape of the whole.",
      "Technique-spotting drill: find five narrative techniques (flashback, epistolary, dual timeline) with effects.",
    ],
    examNotes: [
      "Novel answers reward breadth plus depth: whole-arc claims supported by two or three pinpoint moments.",
      "Do not moralise characters — analyse their motives within the story's world.",
    ],
    mcs: [
      { question: "A character arc is:", options: ["A plot twist", "The character's change over the story", "The setting", "A theme"], answer: "B", explanation: "Development from start to end." },
      { question: "Epistolary novels tell stories through:", options: ["Songs", "Letters/documents", "Stage directions", "Indexes"], answer: "B", explanation: "Documentary form." },
      { question: "Socio-cultural context influences:", options: ["Nothing", "Characters' choices and constraints", "Only the cover", "Word count"], answer: "B", explanation: "Setting shapes possibility." },
    ],
    specialNotes: [
      "Subplots must connect to the main arc — identify the linking theme or character.",
      "Opening and closing chapters carry disproportionate meaning — analyse both in any long answer.",
    ],
    importantTasks: [
      "Chart one protagonist's arc with three turning points.",
      "Write one context-informed analysis paragraph.",
    ],
    importantNotes: [
      "Novel lenses: whole plot arc, character change, technique, context.",
      "Anchor claims at turning points — openings, reversals, endings.",
    ],
  },
  "critical-thinking-skills": {
    exercises: [
      { id: "1", question: "Apply the claim-evidence-warrant test to an editorial paragraph.", steps: ["Underline the claim", "Mark the evidence offered", "Name the warrant connecting them"], answer: "Every persuasive paragraph stands or falls on the warrant." },
      { id: "2", question: "Evaluate a statistic's use.", steps: ["Source and date", "Sample size and representativeness", "What comparison is implied"], answer: "Three questions before trusting any number." },
      { id: "3", question: "Refute a slippery-slope argument.", steps: ["Identify the claimed chain", "Test each link's inevitability", "Show a stopping point"], answer: "Chains of consequence are only as strong as their weakest link." },
    ],
    numericals: [
      "Editorial teardown drill: annotate one opinion column — claims, evidence, fallacies.",
      "Counter-position drill: write the strongest case against your own view in 100 words.",
    ],
    examNotes: [
      "Class-12 critical thinking goes further than spotting fallacies — construct and critique full arguments.",
      "Intellectual honesty marks: acknowledge what the other side gets right before refuting.",
    ],
    mcs: [
      { question: "The warrant connects:", options: ["Two claims", "Evidence to claim", "Two fallacies", "Two texts"], answer: "B", explanation: "The reasoning bridge." },
      { question: "A representative sample must be:", options: ["Large only", "Reflective of the population", "Friendly", "Recent only"], answer: "B", explanation: "Representativeness beats raw size." },
      { question: "Steelmanning means:", options: ["Attacking weakly", "Engaging the strongest form of the opposing view", "Repeating", "Ignoring"], answer: "B", explanation: "Fair engagement before critique." },
    ],
    specialNotes: [
      "Separate agreement from validity — a valid argument can support a view you reject.",
      "Keep a personal fallacy log from real media — spotting improves fastest on live examples.",
    ],
    importantTasks: [
      "Construct, then critique, one full argument of your own.",
      "Steel-man one opposing editorial and refute it.",
    ],
    importantNotes: [
      "Full argument anatomy: claim, grounds, warrant, backing, qualifier, rebuttal (Toulmin).",
      "Evaluation questions: source, currency, representativeness, alternative explanations.",
    ],
  },
  "communication-skills": {
    exercises: [
      { id: "1", question: "Outline the communication process.", steps: ["Sender → message → channel → receiver", "Feedback loop", "Noise interferes at every stage"], answer: "Sender-message-channel-receiver with feedback and noise." },
      { id: "2", question: "Adapt a message to an audience.", steps: ["Assess audience knowledge and interest", "Choose register and detail level", "Check for feedback cues"], answer: "Audience analysis precedes drafting." },
      { id: "3", question: "List barriers to communication.", steps: ["Language/jargon", "Emotional state", "Cultural difference", "Physical noise"], answer: "Semantic, emotional, cultural, physical barriers." },
    ],
    numericals: [
      "Rewrite-for-audience drill: deliver the same news to a friend, a principal and a newspaper — three registers.",
      "Barrier diagnosis drill: identify the barrier in five failed-communication scenarios.",
    ],
    examNotes: [
      "Communication answers name the MODEL components then apply them to the scenario — theory plus application.",
      "Feedback is what makes communication two-way — one-way messages are the standard failure case.",
    ],
    mcs: [
      { question: "Feedback completes the loop between:", options: ["Noise and channel", "Receiver and sender", "Two messages", "Two channels"], answer: "B", explanation: "Receiver responds to sender." },
      { question: "Jargon is a barrier of the:", options: ["Physical type", "Semantic type", "Emotional type", "Cultural type"], answer: "B", explanation: "Meaning-level obstruction." },
      { question: "Non-verbal communication includes:", options: ["Words only", "Gestures, tone, posture", "Grammar", "Punctuation"], answer: "B", explanation: "The paralanguage layer." },
    ],
    specialNotes: [
      "7-38-55 style claims about tone/body language are popularised overstatements — use them qualitatively, not numerically.",
      "Active listening: paraphrase-back and ask clarifying questions — the two trainable habits.",
    ],
    importantTasks: [
      "Diagram one communication exchange labelling all components.",
      "Role-play one barrier scenario and its repair.",
    ],
    importantNotes: [
      "Model: sender → message → channel → receiver → feedback, with noise throughout.",
      "Barriers: semantic, emotional, cultural, physical — diagnose before repairing.",
    ],
  },
  "conversation-skills": {
    exercises: [
      { id: "1", question: "State the norms of polite conversation.", steps: ["Turn-taking without interruption", "Topic maintenance and graceful shift", "Register matched to the relationship"], answer: "Turn-taking, relevance, register." },
      { id: "2", question: "Write a role-play: patient and doctor discussing symptoms.", steps: ["Patient describes symptoms specifically", "Doctor asks diagnostic questions", "Close with advice and courtesy"], answer: "Four-to-six purposeful turns." },
      { id: "3", question: "Repair a conversation breakdown.", steps: ["Notice confusion signals", "Rephrase or restate", "Confirm understanding"], answer: "Clarify → rephrase → confirm." },
    ],
    numericals: [
      "Role-play bank: practise six situations (doctor, interview, booking, complaint, directions, negotiation).",
      "Register drill: same request in three politeness levels.",
    ],
    examNotes: [
      "Oral-exam dialogues are marked on fluency, appropriacy and turn-taking — rehearse aloud with a partner.",
      "Fillers are acceptable in moderation ('well', 'you see') — overuse reads as unpreparedness.",
    ],
    mcs: [
      { question: "Turn-taking means:", options: ["Interrupting", "Alternating speaking roles politely", "Speaking longest", "Repeating"], answer: "B", explanation: "Orderly exchange of speaking rights." },
      { question: "In a role-play, staying in character requires:", options: ["Breaking to explain", "Sustaining role and register", "Reading notes", "Silence"], answer: "B", explanation: "Consistency is the assessed skill." },
      { question: "A repair strategy is:", options: ["Changing topic", "Rephrasing when misunderstood", "Speaking louder", "Ending talk"], answer: "B", explanation: "Rephrase-and-confirm." },
    ],
    specialNotes: [
      "Open and close politely even in disagreement — 'I see your point, however…' keeps doors open.",
      "Back-channel sounds (mm-hm, right) show listening — use sparingly.",
    ],
    importantTasks: [
      "Perform four role-plays with a partner and swap roles.",
      "Record yourself and audit fillers and turn-taking.",
    ],
    importantNotes: [
      "Conversation norms: turn-taking, relevance, register-matching, repair strategies.",
      "Practise aloud — oral skills only improve orally.",
    ],
  },
  "presentation-skills": {
    exercises: [
      { id: "1", question: "Structure a five-minute presentation.", steps: ["Hook + roadmap (30 s)", "Two or three main points with signposts", "Recap and memorable close"], answer: "Tell them, tell them, tell them." },
      { id: "2", question: "Design effective slides.", steps: ["One idea per slide", "Keywords, not sentences", "Visuals over text where possible"], answer: "Slides support; the speaker speaks." },
      { id: "3", question: "Handle a difficult question.", steps: ["Listen fully, pause", "Answer or park honestly", "Bridge back to your message"], answer: "Listen → answer/park → bridge." },
    ],
    numericals: [
      "Rehearsal drill: present one topic three times — cut 20% of words each time for punch.",
      "Q&A drill: generate ten likely questions for your topic and prepare one-line answers.",
    ],
    examNotes: [
      "Eye contact and pace carry more impression than content polish — practise standing, not sitting.",
      "Signposting aloud ('my second point is…') helps examiners follow and scores structure marks.",
    ],
    mcs: [
      { question: "Slides should contain:", options: ["Full sentences", "Keywords and visuals", "The whole speech", "Only text"], answer: "B", explanation: "Slides cue; speakers speak." },
      { question: "The roadmap in an opening:", options: ["Confuses", "Previews the structure", "Is optional filler", "Replaces content"], answer: "B", explanation: "Audiences follow better with a map." },
      { question: "If you cannot answer a question:", options: ["Guess wildly", "Park it honestly and offer follow-up", "Argue", "Ignore it"], answer: "B", explanation: "Honesty preserves credibility." },
    ],
    specialNotes: [
      "The first 30 seconds decide attention — memorise your opening cold.",
      "Deliberate pauses replace filler words — practise silence at transitions.",
    ],
    importantTasks: [
      "Deliver one five-minute presentation with slides and take questions.",
      "Record and audit: fillers, pace, eye contact, signposts.",
    ],
    importantNotes: [
      "Presentation spine: hook + roadmap → signposted points → recap + close.",
      "Delivery marks: pace, pause, eye contact, posture — rehearsed aloud.",
    ],
  },
  "debate-skills": {
    exercises: [
      { id: "1", question: "State the components of a debate case.", steps: ["Definition of the motion", "Contentions (two or three arguments) with evidence", "Rebuttal and summary"], answer: "Definition → contentions → rebuttal → summary." },
      { id: "2", question: "Rebut an argument in four steps.", steps: ["Signpost ('They claimed…')", "State your objection", "Give your reason/evidence", "Explain why it outweighs"], answer: "They said → but → because → therefore." },
      { id: "3", question: "Use concession to strengthen a case.", steps: ["Grant a minor point genuinely", "Show it does not overturn the main claim", "Pivot to your stronger ground"], answer: "Concede-and-pivot reads as fair, not weak." },
    ],
    numericals: [
      "Motion drill: prepare both sides of one motion — 3 arguments each, one rebuttal each.",
      "Clash drill: list the two or three central clashes of a motion and assign them to speakers.",
    ],
    examNotes: [
      "Debate marks reward clash — engaging the opponent's actual arguments beats reading a pre-written essay.",
      "Signposting every rebuttal keeps judges oriented — name what you are answering.",
    ],
    mcs: [
      { question: "The definition stage of a debate:", options: ["Is optional", "Frames the motion's terms fairly", "Is for jokes", "Comes last"], answer: "B", explanation: "Shared terms make the clash real." },
      { question: "Rebuttal should:", options: ["Repeat your case", "Answer their specific claims", "Insult", "Restate the motion"], answer: "B", explanation: "Direct engagement." },
      { question: "Concession is powerful because it:", options: ["Surrenders", "Shows fairness while pivoting to stronger ground", "Wastes time", "Confuses judges"], answer: "B", explanation: "Credibility + pivot." },
    ],
    specialNotes: [
      "Note-flow: record opponents' arguments in shorthand columns — rebuttal quality tracks note quality.",
      "Weighing language ('this outweighs because…') tells judges why your clash wins — never omit it.",
    ],
    importantTasks: [
      "Debate one motion both ways with a partner.",
      "Write two four-step rebuttals from a real opponent speech.",
    ],
    importantNotes: [
      "Case: definition → contentions → rebuttal → summary.",
      "Rebuttal: signpost → object → reason → weigh.",
    ],
  },
  "listening-skills": {
    exercises: [
      { id: "1", question: "State the stages of listening.", steps: ["Receiving — attend to the sound", "Understanding — decode meaning", "Remembering, evaluating, responding"], answer: "Hearing ≠ listening: five stages." },
      { id: "2", question: "Take notes from a spoken text.", steps: ["Keywords and numbers only", "Abbreviations and arrows", "Review within 24 hours"], answer: "Note the skeleton, not the flesh." },
      { id: "3", question: "Listen for main idea vs detail.", steps: ["First listen — gist only", "Second listen — target details", "Different tasks, different focus"], answer: "Two-pass listening separates gist from detail." },
    ],
    numericals: [
      "Dictation drill: transcribe one short audio at normal speed — trains decoding under time pressure.",
      "Note-taking drill: one five-minute talk → ten keyword notes → 60-word recall.",
    ],
    examNotes: [
      "Listening tests reward prediction: read the questions first and guess the coming vocabulary.",
      "Numbers, names and dates are the classic traps — write them as heard, then verify the spelling.",
    ],
    mcs: [
      { question: "Listening differs from hearing by adding:", options: ["Volume", "Attention and interpretation", "Speed", "Devices"], answer: "B", explanation: "Active decoding and response." },
      { question: "First-pass listening targets:", options: ["Every word", "The gist", "Grammar", "Spelling"], answer: "B", explanation: "Main idea first, details second." },
      { question: "Prediction before listening:", options: ["Distracts", "Primes vocabulary and structure", "Is cheating", "Slows you"], answer: "B", explanation: "Questions preview the content." },
    ],
    specialNotes: [
      "Accents and speed: train with varied speakers — exam audio will not match your teacher's pace.",
      "Do not panic on a missed item — the next question needs your attention more.",
    ],
    importantTasks: [
      "Complete two full listening exercises with prediction, two passes and review.",
      "Transcribe and self-correct one minute of natural speech.",
    ],
    importantNotes: [
      "Listening stages: receive, understand, remember, evaluate, respond.",
      "Two-pass strategy: gist first, targeted details second.",
    ],
  },
  "grammar-usage": {
    exercises: [
      { id: "1", question: "Correct subject-verb agreement: 'The list of items are long.'", steps: ["Find the subject: list (not items)", "Singular subject → singular verb", "The list of items is long."], answer: "is — the head noun governs agreement." },
      { id: "2", question: "Choose the right article: 'He is ___ honest man.'", steps: ["Sound, not spelling, decides a/an", "'honest' starts with a vowel sound", "an"], answer: "an." },
      { id: "3", question: "Fix the preposition: 'She is good in mathematics.'", steps: ["Adjective + preposition collocation", "good AT mathematics"], answer: "good at mathematics." },
    ],
    numericals: [
      "Error-spotting drill: 15 sentences with one error each (agreement, article, preposition, tense) — find and fix.",
      "Collocation drill: complete 20 common adjective/preposition and verb/preposition pairs.",
    ],
    examNotes: [
      "Agreement traps: phrases between subject and verb ('of items'), collective nouns, either/neither — isolate the head noun.",
      "Articles follow SOUND: an hour, a university — pronounce before choosing.",
    ],
    mcs: [
      { question: "'Each of the students ___ present.'", options: ["are", "is", "were", "be"], answer: "B", explanation: "Each is singular." },
      { question: "'___ university' takes:", options: ["an", "a", "the", "no article"], answer: "B", explanation: "Consonant sound /ju/." },
      { question: "'Married ___' pairs with:", options: ["with", "to", "at", "for"], answer: "B", explanation: "married to someone." },
    ],
    specialNotes: [
      "Keep a personal error log — recurring personal errors outnumber new ones in exams.",
      "Prepositions are memory items: learn them inside phrases, never as isolated rules.",
    ],
    importantTasks: [
      "Complete one 25-item usage error-correction set.",
      "Build a personal top-ten error list from your last three essays.",
    ],
    importantNotes: [
      "High-frequency traps: agreement with intervening phrases, a/an by sound, adjective+preposition collocations.",
      "Fix by pattern, not by feel — name the rule being applied.",
    ],
  },
};
