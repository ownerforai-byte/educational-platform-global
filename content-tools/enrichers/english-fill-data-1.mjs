// English — empty-tab fill data, part 1: writing genres (shared across
// class-11 writing-and-composition and class-12 writing-skills).
// English flavour: exercises and "numericals" carry worked language tasks
// (structure drills, transformations, model-answer steps).

export const TOPICS = {
  "essay-writing": {
    exercises: [
      { id: "1", question: "Name the four NEB essay types with one identifying feature each.", steps: ["Argumentative — takes and defends a position", "Descriptive — paints sensory detail", "Narrative — tells a story with a point", "Expository — explains with facts"], answer: "Argumentative, descriptive, narrative, expository." },
      { id: "2", question: "Outline the standard essay structure.", steps: ["Introduction — hook + thesis", "Body — one idea per paragraph with evidence", "Conclusion — restate thesis, no new arguments"], answer: "Intro → body paragraphs → conclusion." },
      { id: "3", question: "Write a thesis statement for 'Social media does more harm than good'.", steps: ["Take a clear position", "Preview the main reasons", "One sentence, arguable"], answer: "Example: 'Social media harms teenagers more than it helps them, because it damages sleep, fuels comparison, and spreads misinformation faster than it spreads facts.'" },
    ],
    numericals: [
      "Word-budget drill: a 200-word essay → intro 40, three body paragraphs 40 each, conclusion 40 — practise hitting the counts.",
      "Linker substitution: replace 'and/so/but' with 'furthermore, consequently, nevertheless' in a model paragraph — five swaps.",
    ],
    examNotes: [
      "NEB essays are judged on structure + coherence + language — spend the first two minutes planning; unplanned essays wander and lose the coherence mark.",
      "Never introduce a new argument in the conclusion — synthesis only.",
    ],
    mcs: [
      { question: "The thesis statement belongs in the:", options: ["Conclusion", "Introduction", "Second body paragraph", "Title"], answer: "B", explanation: "It announces the essay's position early." },
      { question: "An argumentative essay must include:", options: ["Only your view", "Counter-arguments addressed", "A story", "Dialogue"], answer: "B", explanation: "Conceding and refuting opposing views strengthens the case." },
      { question: "'Moreover, therefore, in contrast' are:", options: ["Adjectives", "Cohesive devices (linkers)", "Verbs", "Punctuation"], answer: "B", explanation: "Linkers create coherence between ideas." },
    ],
    specialNotes: [
      "PEEL paragraphs (Point, Evidence, Explanation, Link) turn vague body paragraphs into scored ones.",
      "One idea per paragraph — two ideas crammed together is the commonest coherence failure.",
    ],
    importantTasks: [
      "Plan and write one argumentative essay in 40 minutes with a counter-argument.",
      "Convert one narrative plan into a PEEL-style expository paragraph.",
    ],
    importantNotes: [
      "Structure: hook → thesis → PEEL body paragraphs → conclusion that echoes the thesis.",
      "Linkers classify: addition (furthermore), contrast (however), cause (consequently), example (for instance).",
    ],
  },
  "paragraph-writing": {
    exercises: [
      { id: "1", question: "Name the three parts of a good paragraph.", steps: ["Topic sentence — states the main idea", "Supporting sentences — explain, evidence, examples", "Concluding sentence — closes or links"], answer: "Topic sentence, support, conclusion." },
      { id: "2", question: "Identify the topic sentence in a given paragraph and justify.", steps: ["Find the most general sentence", "Check that other sentences explain it", "Position may be first or last"], answer: "The general sentence that the rest supports." },
      { id: "3", question: "Rewrite an irrelevant sentence out of a paragraph.", steps: ["Test each sentence against the topic sentence", "Delete anything off the controlling idea", "Re-check the flow with linkers"], answer: "Unity means every sentence serves the one main idea." },
    ],
    numericals: [
      "Paragraph-length drill: expand a three-word outline ('Traffic — Kathmandu — causes') into a 120-word paragraph with two linkers.",
      "Coherence surgery: reorder five shuffled sentences into a logical paragraph and insert three linkers.",
    ],
    examNotes: [
      "Unity, coherence, completeness — the three words markers scan for; name them in your plan.",
      "A paragraph without a controlling idea is a sentence list — write the topic sentence FIRST.",
    ],
    mcs: [
      { question: "The topic sentence states the:", options: ["Example", "Main idea", "Conclusion of the essay", "Quotation"], answer: "B", explanation: "It controls everything else in the paragraph." },
      { question: "Cohesion is achieved mainly through:", options: ["Long words", "Linkers and reference words", "Punctuation only", "Capital letters"], answer: "B", explanation: "Linkers and pronoun reference tie sentences together." },
      { question: "A paragraph discussing two unrelated ideas breaks:", options: ["Spelling", "Unity", "Tense", "Punctuation"], answer: "B", explanation: "Unity = one controlling idea." },
    ],
    specialNotes: [
      "Descriptive paragraphs order details spatially; process paragraphs order them by time — match organisation to purpose.",
      "End-links ('Thus…', 'In short…') signal the examiner that the paragraph is complete.",
    ],
    importantTasks: [
      "Write one descriptive and one process paragraph with labelled parts.",
      "Repair a broken paragraph: delete off-topic sentences, add two linkers.",
    ],
    importantNotes: [
      "Topic sentence → support → concluding sentence; one controlling idea throughout.",
      "Organisation follows purpose: spatial (description), chronological (process), order-of-importance (argument).",
    ],
  },
  "formal-letter": {
    exercises: [
      { id: "1", question: "List the parts of a formal letter in order.", steps: ["Sender's address, date", "Receiver's address, salutation (Dear Sir/Madam)", "Body (purpose → details → request), complimentary close, signature"], answer: "Six parts in fixed order." },
      { id: "2", question: "Write the opening paragraph of a letter to the editor about road accidents.", steps: ["Identify yourself as a concerned citizen", "State the issue and its urgency", "Preview your request"], answer: "Example: 'I am writing to draw the attention of the authorities to the rising number of road accidents at the Tripureshwor junction, which has claimed three lives this month alone.'" },
      { id: "3", question: "Convert an informal phrase into its formal equivalent.", steps: ["'Thanks a lot' → 'Thank you for your consideration'", "'I want' → 'I would like to request'", "'As soon as you can' → 'at your earliest convenience'"], answer: "Formal register: no contractions, no slang, polite modal verbs." },
    ],
    numericals: [
      "Register drill: rewrite five informal sentences in formal register (contractions out, modals in).",
      "Layout drill: rearrange ten shuffled letter parts into the correct order.",
    ],
    examNotes: [
      "Formal letters are marked on LAYOUT first — a missing receiver's address or date costs easy marks.",
      "Match the salutation and close: 'Dear Sir/Madam' → 'Yours faithfully'; named recipient → 'Yours sincerely'.",
    ],
    mcs: [
      { question: "'Yours faithfully' is used when:", options: ["You know the name", "The recipient's name is unknown", "Writing to a friend", "Ending an email only"], answer: "B", explanation: "Dear Sir/Madam pairs with faithfully." },
      { question: "A letter to the editor opens with:", options: ["'Hi there'", "A statement of purpose/attention line", "The complaint's history", "A quotation"], answer: "B", explanation: "State why you are writing immediately." },
      { question: "Formal register avoids:", options: ["Passive voice", "Contractions and slang", "Polite requests", "Clear purpose"], answer: "B", explanation: "No contractions, colloquialisms or slang." },
    ],
    specialNotes: [
      "One purpose per letter — application, complaint, inquiry or suggestion; mixed-purpose letters lose focus marks.",
      "Close with a specific, polite request ('I would be grateful if…') — vague endings trail off.",
    ],
    importantTasks: [
      "Write one application letter and one letter to the editor in full formal layout.",
      "Convert one informal letter into formal register without changing the content.",
    ],
    importantNotes: [
      "Layout: sender → date → receiver → salutation → body → close → signature.",
      "Register: full forms, modal politeness, specific requests.",
    ],
  },
  "informal-letter": {
    exercises: [
      { id: "1", question: "List the features of an informal letter.", steps: ["Friendly salutation (Dear Mama, Hi Anita)", "Conversational tone — contractions allowed", "Personal news, feelings, questions; warm close"], answer: "Relaxed structure and personal voice." },
      { id: "2", question: "Write the opening of a letter to a friend describing your Dashain holiday.", steps: ["Ask about the friend first", "Announce the topic with excitement", "Promise details"], answer: "Example: 'How have you been? I've been dying to tell you about our Dashain — this one was the best in years!'" },
      { id: "3", question: "State three differences between formal and informal letters.", steps: ["Salutation: Dear Sir vs Dear Mama", "Tone: impersonal vs conversational", "Close: Yours faithfully vs Yours lovingly/With love"], answer: "Salutation, tone and closing all shift." },
    ],
    numericals: [
      "Tone drill: rewrite one formal paragraph as a letter to a friend — contractions, exclamations, direct address.",
      "Structure drill: plan a five-paragraph informal letter (greeting, news, main story, questions, close).",
    ],
    examNotes: [
      "Informal letters still need a clear structure — 'friendly' does not mean 'shapeless'.",
      "Include genuine questions to the receiver — examiners reward the two-way feel.",
    ],
    mcs: [
      { question: "An informal letter may include:", options: ["Contractions", "Official letterhead", "'Yours faithfully'", "Reference numbers"], answer: "A", explanation: "Conversational contractions fit the register." },
      { question: "A typical informal closing is:", options: ["Yours faithfully", "Yours lovingly / With love", "Respectfully yours", "Dear Sir"], answer: "B", explanation: "Warm closings match the relationship." },
      { question: "Informal letters usually:", options: ["State purpose formally", "Open with personal greeting/news", "Avoid feelings", "Use passive voice heavily"], answer: "B", explanation: "Personal warmth first." },
    ],
    specialNotes: [
      "Contractions (I'm, can't, won't) are REQUIRED for authenticity here — the opposite of formal register.",
      "Topic sentences still help: even a friendly letter reads better with one idea per paragraph.",
    ],
    importantTasks: [
      "Write one invitation and one thank-you letter to relatives.",
      "Compare your formal and informal versions of the same news side by side.",
    ],
    importantNotes: [
      "Informal = conversational: contractions, direct address, feelings, questions.",
      "Structure still matters: greeting → news → main content → questions → warm close.",
    ],
  },
  "notice-writing": {
    exercises: [
      { id: "1", question: "List the essential parts of a notice.", steps: ["Header NOTICE, issuing body, date", "Title/catchline", "Body: what, when, where, who", "Signature with name and designation"], answer: "Five components in a boxed layout." },
      { id: "2", question: "Draft a notice for a blood-donation programme.", steps: ["Title: BLOOD DONATION PROGRAMME", "Body: organise — what/when/where/who may donate", "Contact and signature"], answer: "A 50-word boxed notice with all details." },
      { id: "3", question: "State the word limit convention for notices.", steps: ["Notices are brief — about 50 words", "No extra politeness or paragraphs", "Information density over style"], answer: "≈50 words in the body." },
    ],
    numericals: [
      "Compression drill: turn a 120-word circular into a 50-word notice keeping the five Ws.",
      "Missing-detail drill: spot which of the five Ws is absent from three sample notices.",
    ],
    examNotes: [
      "The box matters — draw it; unboxed notices lose the layout mark.",
      "Every one of the five Ws must appear; a notice missing the venue or date is incomplete.",
    ],
    mcs: [
      { question: "A notice must be:", options: ["Long and polite", "Brief, complete and boxed", "Emotional", "Anonymous"], answer: "B", explanation: "Brevity with all five Ws, inside a box." },
      { question: "Which is NOT required in a notice?", options: ["Date", "Issuing body", "Emotive language", "Signature"], answer: "C", explanation: "Notices are factual." },
      { question: "The notice signature includes:", options: ["Only initials", "Name and designation of the issuing authority", "A stamp only", "Nothing"], answer: "B", explanation: "Accountability line." },
    ],
    specialNotes: [
      "Passive voice and nominal style keep notices impersonal ('Students are informed that…').",
      "Title in capitals catches the eye — it is part of the expected format.",
    ],
    importantTasks: [
      "Draft three notices: event, warning, meeting.",
      "Audit two sample notices against the five-W checklist.",
    ],
    importantNotes: [
      "Notice = box + header + body(5 Ws) + signature — nothing else.",
      "≈50 words; factual tone; passive constructions welcome.",
    ],
  },
  "email-writing": {
    exercises: [
      { id: "1", question: "State the structure of a formal email.", steps: ["Subject line — specific and short", "Salutation, purpose in the first line", "Body, polite close, signature with details"], answer: "Subject → salutation → body → sign-off." },
      { id: "2", question: "Write a subject line for a leave application.", steps: ["Include type and dates", "Keep under ten words"], answer: "Example: 'Leave application: 5–9 Asar (family emergency)'" },
      { id: "3", question: "Compare email and letter formats.", steps: ["Email drops the address block", "Date is automatic; subject line replaces the title", "Sign-off includes contact details"], answer: "Emails compress the header into the subject line." },
    ],
    numericals: [
      "Subject-line drill: convert five vague subjects ('Hi', 'Query') into specific ones.",
      "Concision drill: compress a 150-word email to 80 words without losing the request.",
    ],
    examNotes: [
      "The subject line is marked — vague subjects ('Hello') signal carelessness before the body is read.",
      "One topic per email; multi-request emails bury the actual ask.",
    ],
    mcs: [
      { question: "A good subject line is:", options: ["Vague", "Specific and brief", "In capitals", "A question"], answer: "B", explanation: "Tells the reader exactly what to expect." },
      { question: "Formal email sign-off:", options: ["Love", "Best regards / Kind regards", "CU soon", "Nothing"], answer: "B", explanation: "Professional closers." },
      { question: "CC means:", options: ["Carbon copy — additional recipients", "Close copy", "Central command", "Checked correctly"], answer: "A", explanation: "Visibility without action expectation." },
    ],
    specialNotes: [
      "Reply within the thread and quote enough context — receivers juggle many threads.",
      "Attach-and-mention: never attach a file without naming it in the body.",
    ],
    importantTasks: [
      "Write two emails: leave request and inquiry to a college.",
      "Rewrite one casual email into professional register.",
    ],
    importantNotes: [
      "Email = specific subject + purpose-first body + professional sign-off.",
      "One topic per email; name every attachment in the body.",
    ],
  },
  "report-writing": {
    exercises: [
      { id: "1", question: "List the parts of a formal report.", steps: ["Title, by-line (reporter, position, date)", "Introduction — what, when, where, why", "Body — factual details in order", "Conclusion — outcome/recommendation"], answer: "Four-part factual structure." },
      { id: "2", question: "Write the lead sentence of a report on a college science exhibition.", steps: ["Answer what/when/where in one sentence", "Name the organiser", "Stay factual — no feelings"], answer: "Example: 'The annual science exhibition organised by the Science Club of ABC College was held on 15 Mangsir in the college hall, featuring 40 projects from six faculties.'" },
      { id: "3", question: "Distinguish a report from an essay.", steps: ["Report — factual, structured, third person", "Essay — argued, flowing, may be personal", "Reports answer questions; essays make points"], answer: "Reports inform; essays argue." },
    ],
    numericals: [
      "Five-W audit: check a sample report against what/when/where/who/why and repair the gaps.",
      "Passive-voice drill: convert five active report sentences into impersonal report register ('The event was inaugurated by…').",
    ],
    examNotes: [
      "Reports are written in past tense, third person, passive-leaning register — feelings have no place in them.",
      "The by-line (name, position, date) is compulsory — it carries easy marks.",
    ],
    mcs: [
      { question: "A report should be written in:", options: ["First person, present tense", "Third person, past tense", "Second person", "Dialogue"], answer: "B", explanation: "Impersonal factual register." },
      { question: "The by-line contains:", options: ["The title", "Reporter's name, position and date", "A quotation", "The conclusion"], answer: "B", explanation: "Accountability block." },
      { question: "Reports conclude with:", options: ["A new topic", "Outcome or recommendation", "A question", "A joke"], answer: "B", explanation: "Factual closure." },
    ],
    specialNotes: [
      "Numbers and specifics build credibility — 'about 500 students' beats 'many students'.",
      "Headings and paragraphs keep a report scannable — one aspect per paragraph.",
    ],
    importantTasks: [
      "Write one event report and one accident report in full format.",
      "Convert one story-style account into proper report register.",
    ],
    importantNotes: [
      "Report = title + by-line + intro(5 Ws) + factual body + conclusion/recommendation.",
      "Past tense, third person, passive-leaning, specific numbers.",
    ],
  },
  "summary-note-making": {
    exercises: [
      { id: "1", question: "State the rules of summary writing.", steps: ["One-third of the original length", "Third person, past tense, own words", "No examples, repetitions or opinions"], answer: "Compressed, objective, continuous prose." },
      { id: "2", question: "Make notes on a passage using headings and sub-headings.", steps: ["Main idea per section → heading", "Supporting details → sub-points with indent", "Abbreviations with a key"], answer: "Two-level outline with a key." },
      { id: "3", question: "Convert your notes back into a summary.", steps: ["Follow the heading order", "Link points with connectors", "Compress to one third"], answer: "Notes → prose summary in the same order." },
    ],
    numericals: [
      "Compression drill: reduce a 300-word passage to 100 words keeping all main ideas.",
      "Note-format drill: convert one summary into notes with three headings and six sub-points plus a key.",
    ],
    examNotes: [
      "Count words: one-third is a marked requirement — rough-count before writing the fair copy.",
      "Notes use fragments (no verbs needed); summaries use full sentences — do not mix the two forms.",
    ],
    mcs: [
      { question: "A summary should be about:", options: ["Half the original", "One third of the original", "Equal length", "Two lines"], answer: "B", explanation: "The standard compression ratio." },
      { question: "A summary must NOT include:", options: ["Main ideas", "Examples and repetitions", "Conclusions of the author", "Key terms"], answer: "B", explanation: "Only essential content survives." },
      { question: "Notes differ from summaries because notes:", options: ["Use full prose", "Use headings, indents and abbreviations", "Are longer", "Include opinions"], answer: "B", explanation: "Outline format with a key." },
    ],
    specialNotes: [
      "Write the summary in ONE paragraph unless the passage clearly divides — segmented summaries suggest copying.",
      "Never lift phrases verbatim — paraphrase is the whole skill being tested.",
    ],
    importantTasks: [
      "Summarise one 300-word passage to one third in your own words.",
      "Produce notes + key from the same passage and compare.",
    ],
    importantNotes: [
      "Summary: ⅓ length, third person, past tense, single paragraph, no examples.",
      "Notes: headings, indented sub-points, abbreviations with a key.",
    ],
  },
  "review-writing": {
    exercises: [
      { id: "1", question: "State the structure of a book/film review.", steps: ["Identification — title, author/director, genre", "Brief context — no spoilers", "Analysis — strengths and weaknesses", "Evaluation — verdict and recommendation"], answer: "Identify → context → analyse → judge." },
      { id: "2", question: "Write an evaluation sentence for a film review.", steps: ["Judge against a stated criterion", "Support with one specific detail", "Balance praise and criticism"], answer: "Example: 'The screenplay sags in the middle act, but the climax — shot in a single unbroken take — repays the patience.'" },
      { id: "3", question: "What must a review NEVER include?", steps: ["Full plot spoilers", "Only summary — that is a retelling", "Personal abuse"], answer: "Spoilers and pure retelling." },
    ],
    numericals: [
      "Balance drill: write two strengths and two weaknesses for a familiar book/film with one detail each.",
      "Register drill: convert five chatty review lines ('it was so cool') into analytic ones.",
    ],
    examNotes: [
      "Reviews judge — every paragraph should carry an evaluative word (compelling, flawed, uneven).",
      "Give the reader a decision: recommend or not, and for whom.",
    ],
    mcs: [
      { question: "A review's core job is to:", options: ["Retell the plot", "Evaluate and recommend", "Summarise chapters", "Advertise"], answer: "B", explanation: "Judgement with evidence." },
      { question: "Reviews should avoid:", options: ["Opinions", "Major spoilers", "Comparisons", "Verdicts"], answer: "B", explanation: "Spoilers destroy the reader's experience." },
      { question: "A good review includes:", options: ["Only praise", "Balanced strengths and weaknesses", "Only criticism", "No judgement"], answer: "B", explanation: "Balanced evaluation earns credibility." },
    ],
    specialNotes: [
      "Anchor opinions to specifics — one scene, one line, one performance; vague praise reads as empty.",
      "Genre expectations set the criteria: judge a comedy by laughs, a thriller by tension.",
    ],
    importantTasks: [
      "Write one 200-word film or book review with a clear verdict.",
      "Rewrite a summary-only review into an evaluative one.",
    ],
    importantNotes: [
      "Review = identify → context (no spoilers) → analyse → verdict.",
      "Every paragraph carries an evaluative judgement anchored to a specific detail.",
    ],
  },
  "speech-writing": {
    exercises: [
      { id: "1", question: "State the structure of a speech.", steps: ["Greeting and salutation", "Hook + thesis — why you are speaking", "Body with signposted points", "Memorable close — thank the audience"], answer: "Greeting → hook → signposted body → close." },
      { id: "2", question: "Write a rhetorical hook for a speech on plastic pollution.", steps: ["Question, startling fact or image", "Connect to the audience directly"], answer: "Example: 'Every minute, one garbage truck of plastic enters our oceans. By the time this speech ends, another one will have arrived.'" },
      { id: "3", question: "Convert written sentences into speakable ones.", steps: ["Shorten sentences", "Add direct address ('friends', 'look around you')", "Use repetition for emphasis"], answer: "Spoken style: short, direct, rhythmic." },
    ],
    numericals: [
      "Timing drill: mark a 200-word speech for pauses and stress — reading time ≈ 90 seconds.",
      "Signposting drill: insert three signposts ('First…', 'Let me turn to…', 'Finally…') into a plain text.",
    ],
    examNotes: [
      "Speeches are written to be HEARD — short sentences, direct address and rhetorical questions earn the register marks.",
      "Open with the salutation appropriate to the occasion; omitting it is a format error.",
    ],
    mcs: [
      { question: "A speech differs from an essay in being:", options: ["Longer", "Written for the ear — direct and rhythmic", "More formal", "Passive"], answer: "B", explanation: "Spoken register: short sentences, direct address." },
      { question: "A good speech opening:", options: ["Lists facts", "Hooks the audience", "Apologises", "Reads the title"], answer: "B", explanation: "Question, fact or story — earn attention first." },
      { question: "Signposting helps listeners to:", options: ["Sleep", "Follow the structure", "Leave early", "Note errors"], answer: "B", explanation: "Spoken structure must be audible." },
    ],
    specialNotes: [
      "Rule of three: three grouped ideas are memorable ('reduce, reuse, recycle') — build closes with it.",
      "Repetition with variation ('We can act. We must act. We will act.') gives speeches their punch.",
    ],
    importantTasks: [
      "Write one 250-word speech with hook, signposts and a rule-of-three close.",
      "Convert one essay paragraph into a speakable speech passage.",
    ],
    importantNotes: [
      "Speech = salutation + hook + signposted body + memorable close.",
      "Spoken register: short sentences, direct address, repetition, rhetorical questions.",
    ],
  },
  "story-writing": {
    exercises: [
      { id: "1", question: "State the elements of a short story.", steps: ["Setting, characters", "Conflict/complication", "Climax and resolution", "Point of view and theme"], answer: "Setting, character, conflict, climax, resolution." },
      { id: "2", question: "Write an opening paragraph that establishes setting and mood.", steps: ["One sensory detail of place", "One hint of time", "A mood word woven in"], answer: "Example: 'The rain had stopped by dusk, and the narrow lane to the old house glistened black under the single flickering streetlight.'" },
      { id: "3", question: "Show-don't-tell: rewrite 'Maya was nervous' with action.", steps: ["Replace the label with behaviour", "Add one physical detail", "Keep it in the scene"], answer: "Example: 'Maya's thumb worried the edge of her admit card until the corner frayed.'" },
    ],
    numericals: [
      "Plot-map drill: outline a story in five boxes (setting, conflict, rising action, climax, resolution) for a given prompt.",
      "Show-don't-tell drill: convert five 'telling' sentences into 'showing' ones.",
    ],
    examNotes: [
      "NEB stories reward a single sharp conflict carried to a real ending — vignettes without a climax lose marks.",
      "Dialogue must carry character or plot; small talk is cut in revision.",
    ],
    mcs: [
      { question: "The climax of a story is the:", options: ["Opening", "Turning point of highest tension", "Background", "Title"], answer: "B", explanation: "Where the conflict peaks and turns." },
      { question: "'Show, don't tell' means:", options: ["Use pictures", "Reveal through action and detail", "Write longer", "Avoid dialogue"], answer: "B", explanation: "Behaviour shows character; labels only tell." },
      { question: "First-person narration uses:", options: ["He/she", "I/we", "They", "You"], answer: "B", explanation: "The narrator is a character in the story." },
    ],
    specialNotes: [
      "Start as close to the conflict as possible — weather-report openings waste the word budget.",
      "Consistent past tense and one point of view — accidental shifts are the commonest technical error.",
    ],
    importantTasks: [
      "Write one complete 250-word story with a clear climax and resolution.",
      "Rewrite one flat opening using show-don't-tell.",
    ],
    importantNotes: [
      "Story spine: setting → conflict → rising action → climax → resolution.",
      "Show character through action and detail; keep one tense and one point of view.",
    ],
  },
  "dialogue-writing": {
    exercises: [
      { id: "1", question: "State the conventions of dialogue writing.", steps: ["Speaker names before each turn", "Natural exchanges — questions, replies, interruptions", "Personality in word choice"], answer: "Named turns with distinct voices." },
      { id: "2", question: "Write a four-turn dialogue: student asking a librarian about a lost book.", steps: ["Turn 1 — polite query", "Turn 2 — procedural reply", "Turn 3 — follow-up question", "Turn 4 — resolution"], answer: "Each turn advances the situation — no fillers." },
      { id: "3", question: "Differentiate two speakers' voices.", steps: ["Give each a register (formal teen vs casual elder)", "Vary sentence length", "Avoid identical phrasing"], answer: "Voice = word choice + rhythm + attitude." },
    ],
    numericals: [
      "Exchange drill: complete five half-dialogues with replies that advance the scene.",
      "Tone drill: rewrite the same request in dialogue three ways — polite, desperate, angry.",
    ],
    examNotes: [
      "Every turn must do work — advance plot or reveal character; filler turns are cut in marking.",
      "Keep the exchange balanced: a monologue inside a dialogue misses the genre.",
    ],
    mcs: [
      { question: "In dialogue writing, each turn should:", options: ["Repeat the last", "Advance plot or character", "Be equal length", "Be formal"], answer: "B", explanation: "Purposeful exchanges only." },
      { question: "Distinct voices come from:", options: ["Identical grammar", "Word choice and rhythm", "Longer turns", "Capital letters"], answer: "B", explanation: "Voice = diction + rhythm + attitude." },
      { question: "A dialogue on paper is formatted with:", options: ["Paragraph indents only", "Speaker names before turns", "Footnotes", "No names"], answer: "B", explanation: "Name before each turn." },
    ],
    specialNotes: [
      "Read the dialogue aloud — unnatural lines announce themselves instantly.",
      "Context line before the exchange (scene-setting) is allowed and often rewarded.",
    ],
    importantTasks: [
      "Write two dialogues: enquiry (formal) and quarrel-and-reconciliation (emotional).",
      "Give two characters opposite registers in one exchange.",
    ],
    importantNotes: [
      "Dialogue = named turns, purposeful exchange, distinct voices.",
      "A short scene-setting line before the exchange is good practice.",
    ],
  },
  "comprehension-unseen": {
    exercises: [
      { id: "1", question: "Outline the method for unseen passages.", steps: ["Read questions first, then skim the passage", "Locate answers — underline supporting lines", "Answer in complete sentences, own words"], answer: "Questions → skim → locate → answer." },
      { id: "2", question: "Answer an 'in your own words' question.", steps: ["Find the supporting line", "Identify the key idea beneath the wording", "Rephrase with synonyms"], answer: "Paraphrase the idea, not the sentence." },
      { id: "3", question: "Distinguish literal from inferential questions.", steps: ["Literal — stated directly in the text", "Inferential — deduced from clues", "Vocabulary-in-context — meaning from surroundings"], answer: "Three question families need three response styles." },
    ],
    numericals: [
      "Timed drill: one 350-word passage, six questions in 12 minutes — train the locate-then-answer rhythm.",
      "Vocabulary-in-context drill: replace five underlined words with synonyms justified by the sentence.",
    ],
    examNotes: [
      "Quote-or-paraphrase: if the question says 'in your own words', verbatim copying scores zero.",
      "Answer length follows marks: 1 mark = one sentence; 3 marks = developed two-to-three sentences.",
    ],
    mcs: [
      { question: "'In your own words' questions require:", options: ["Copying the line", "Paraphrasing the idea", "Quoting fully", "Skipping"], answer: "B", explanation: "Paraphrase demonstrates understanding." },
      { question: "Inferential questions are answered by:", options: ["Copying", "Reasoning from textual clues", "Guessing", "Prior knowledge only"], answer: "B", explanation: "Evidence-based deduction." },
      { question: "The first reading step is:", options: ["Answering", "Skimming with questions in mind", "Memorising", "Translating"], answer: "B", explanation: "Purpose-driven reading saves time." },
    ],
    specialNotes: [
      "Underline the evidence line for every answer — checking becomes instant and marks are protected.",
      "Watch negatives and absolutes in questions ('NOT', 'EXCEPT') — misreading them is the top silly-loss.",
    ],
    importantTasks: [
      "Complete one full unseen-passage set under time pressure.",
      "Write one paraphrased and one quoted answer for the same question and compare.",
    ],
    importantNotes: [
      "Method: questions → skim → locate → answer in own words, sized to the marks.",
      "Three question types: literal, inferential, vocabulary-in-context.",
    ],
  },
  "grammar-for-writing": {
    exercises: [
      { id: "1", question: "Combine two sentences using a relative clause.", steps: ["Identify the shared noun", "Choose who/which/that", "Embed the clause next to the noun"], answer: "Example: 'The boy won the prize. He sat beside me.' → 'The boy who sat beside me won the prize.'" },
      { id: "2", question: "Fix a comma splice.", steps: ["Spot two independent clauses joined by a comma", "Repair: full stop, semicolon, or conjunction", "Re-read for flow"], answer: "'It rained, we stayed home.' → 'It rained, so we stayed home.'" },
      { id: "3", question: "Punctuate a compound sentence.", steps: ["Independent clause + comma + coordinating conjunction (FANBOYS)", "Independent clause + semicolon + independent clause"], answer: "Comma + FANBOYS, or semicolon alone." },
    ],
    numericals: [
      "Sentence-combining drill: five pairs → one sentence each using relative clauses, participles and appositives.",
      "Punctuation repair drill: correct five faulty sentences (splices, run-ons, missing apostrophes).",
    ],
    examNotes: [
      "Fragments and splices are the two automatic errors — proofread specifically for them.",
      "Apostrophes: possessive (boy's) vs plural possessive (boys') vs contraction (it's = it is) — three-way check.",
    ],
    mcs: [
      { question: "A comma splice is:", options: ["Correct", "Two independent clauses joined by only a comma", "A list", "A question"], answer: "B", explanation: "Fix with a conjunction or semicolon." },
      { question: "FANBOYS are:", options: ["Subordinators", "Coordinating conjunctions", "Adverbs", "Articles"], answer: "B", explanation: "For, and, nor, but, or, yet, so." },
      { question: "'Its' (no apostrophe) shows:", options: ["Possession", "Contraction of 'it is'", "Plural", "Nothing"], answer: "A", explanation: "Its = possessive; it's = it is." },
    ],
    specialNotes: [
      "Vary sentence openings — subject-first repetition flattens style; open with a phrase or adverb occasionally.",
      "Read aloud to catch fragments: if it cannot stand alone and make sense, it is not a sentence.",
    ],
    importantTasks: [
      "Repair five faulty sentences (splices, fragments, apostrophes).",
      "Combine five sentence pairs three different ways each.",
    ],
    importantNotes: [
      "Sentence types: simple, compound (FANBOYS/semicolon), complex (subordinators).",
      "Proof targets: fragments, comma splices, apostrophe confusion.",
    ],
  },
  "summary-of-genres": { importantNotes: ["Cross-genre invariants: purpose first, audience register second, structure third.", "All transactional writing (letters, notices, emails, reports) is format-marked — memorise layouts."] },
};
