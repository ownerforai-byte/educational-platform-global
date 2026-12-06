// Real optional-field content — English, Nepali (Devanagari), class-11 mathematics.

export const RECORDS = {
  "class-11/english/language-development/01-unit-1-education-and-humanity": {
    formulas: [
      "Essay frame for 'Education and Humanity': hook (a person or scene) → define education broadly (character, not just certificates) → three arguments with examples → counterpoint (education without humanity) → resolution.",
      "Vocabulary clusters: educate/edify/civilise (formal), nurture/upbring (personal), enlighten (metaphorical) — choose by register, not by synonym lists.",
    ],
  },
  "class-11/english/language-development/02-unit-2-communication": {
    formulas: [
      "Communication model: sender → message → channel → receiver → feedback (with 'noise' at every arrow) — label the seven elements when analysing any breakdown.",
      "Register ladder: frozen (ceremony) → formal (reports) → consultative (business) → casual (friends) → intimate (family) — pick by audience and setting.",
    ],
  },
  "class-11/english/language-development/03-unit-3-media-and-society": {
    formulas: [
      "Media-literacy checklist: Who made this? For whom? With what evidence? What is left out? Who profits? — five questions that decode any report or advert.",
      "News-structure frame: inverted pyramid — lead (who/what/when/where) → key details → background → quotes — summarise from the top down.",
    ],
  },
  "class-11/english/reading-and-comprehension/04-short-story-1-the-selfish-giant-oscar-wilde": {
    formulas: [
      "Character-arc frame: The Giant: selfish (wall, 'my garden') → awakening (child's tears, spring's return) → sacrifice (tree, cross-shaped marks) → redemption — quote one line per stage.",
      "Allegory reading: the garden = the human heart; winter = selfishness; the little child = innocence/divine love; the wounds = sacrificial love — Wilde's Christian allegory stated plainly.",
    ],
  },
  "class-11/english/reading-and-comprehension/05-short-story-2-the-oval-portrait-edgar-allan-poe": {
    formulas: [
      "Gothic elements checklist: ruined chateau, candlelight, the delirious narrator, life-and-art fusion, the frame narrative ('found' book passage) — tick each with a line reference.",
      "Theme statement: art consumes the life it captures — the wife 'was but the shadow' while the portrait 'was life itself'; frame every answer around this exchange.",
    ],
  },
  "class-11/english/writing-and-composition/05-email-writing": {
    formulas: [
      "Email skeleton: subject line (6–10 words, specific) → salutation → purpose in first line → context in 2–3 short paragraphs → clear action request → sign-off — every element one glance long.",
      "Register pairings: 'Dear Ms Sharma ... Yours sincerely' for formal; 'Hi Asha ... Best' for familiar — mixing registers is the most common fault.",
    ],
    importantStatements: [
      "A subject line functions as the email's headline: specific, informative and under about ten words.",
      "Formal emails close with 'Yours sincerely' when the recipient is named and 'Yours faithfully' when only the role is known.",
    ],
  },
  "class-11/english/writing-and-composition/06-essay-writing": {
    formulas: [
      "Essay architecture: introduction (hook + thesis), 3 body paragraphs (topic sentence → evidence → analysis → link), conclusion (restate thesis in fresh words + wider implication) — the skeleton that fits argumentative, expository and discursive alike.",
      "Cohesion devices: however, moreover, consequently, in contrast, for instance — one connective per paragraph transition keeps the examiner's eye moving.",
    ],
  },
  "class-11/english/writing-and-composition/07-article-writing": {
    formulas: [
      "Article frame: catchy headline → byline → lead paragraph (the news peg) → 2–3 arguments with examples → a quotable line → call to action or balanced close.",
      "Article vs essay: articles address a READER (second person allowed, punchy) while essays address an EXAMINER (formal, measured) — tune voice accordingly.",
    ],
    importantStatements: [
      "An article's opening paragraph must establish the issue and the writer's stance within the first two sentences.",
      "Effective article conclusions return to the headline idea and end with a memorable, actionable line.",
    ],
  },
  "class-11/english/writing-and-composition/07-letter-writing": {
    formulas: [
      "Formal letter blocks: sender's address → date → receiver's address → salutation → subject line → body (purpose, details, request) → 'Yours faithfully' → signature — block order never varies.",
      "Informal letter voice: opening pleasantries → news in paragraphs → warm close ('Write back soon') — contractions welcome, unlike formal letters.",
    ],
  },
  "class-11/english/writing-and-composition/10-dialogue-writing": {
    formulas: [
      "Dialogue mechanics: alternate speakers, give each a distinct VOICE (vocabulary, pace), keep turns under 2–3 sentences, and let the LAST exchange resolve the topic — four rules, one page.",
      "Punctuation: comma inside the quotation marks, new line per speaker, tag verbs varied (said, replied, objected) — format carries marks.",
    ],
    importantStatements: [
      "In dialogue writing each speaker's turn begins on a new line with the speech enclosed in quotation marks.",
      "Effective dialogue reveals character through word choice rather than through narration.",
    ],
  },
  "class-11/mathematics/analytic-geometry/geometry-9-1": {
    formulas: [
      "Distance: d = √((x₂−x₁)² + (y₂−y₁)²); midpoint M = ((x₁+x₂)/2, (y₁+y₂)/2)",
      "Slope: m = (y₂−y₁)/(x₂−x₁); parallel m₁ = m₂; perpendicular m₁·m₂ = −1",
      "Section formula (m:n internal): ((mx₂+nx₁)/(m+n), (my₂+ny₁)/(m+n)); centroid = mean of vertices",
      "Line forms: y − y₁ = m(x − x₁); ax + by + c = 0; distance from point = |ax₁+by₁+c|/√(a²+b²)",
    ],
    examples: [
      "Example: vertices A(1,2), B(4,6): d = √(9+16) = 5; slope = 4/3 → a perpendicular line through A has slope −3/4: y − 2 = −3/4(x − 1).",
      "Example: triangle A(0,0), B(6,0), C(2,4): centroid = ((0+6+2)/3, (0+0+4)/3) = (8/3, 4/3).",
    ],
    universalFacts: [
      "The shortest distance from a point to a line is along the perpendicular — the formula's modulus and normalisation encode this.",
      "Three points are collinear exactly when the area of the triangle they form is zero: ½|x₁(y₂−y₃) + x₂(y₃−y₁) + x₃(y₁−y₂)| = 0.",
    ],
  },
  "class-11/mathematics/vectors/02-dot-product-of-two-vectors": {
    formulas: [
      "a·b = |a||b|cos θ = a₁b₁ + a₂b₂ + a₃b₃ (a scalar)",
      "Perpendicular ⇔ a·b = 0; cos θ = a·b/(|a||b|)",
      "Work: W = F·d; |a ± b|² = |a|² + |b|² ± 2a·b",
    ],
    examples: [
      "Example: a = (2,3,1), b = (1,−2,4): a·b = 2−6+4 = 0 → perpendicular, no angle computation needed.",
      "Example: |a| = 5, |b| = 3, θ = 60°: a·b = 15 × 0.5 = 7.5.",
    ],
    examShortTricks: [
      "Test perpendicularity by the component dot before computing any angle — many 'find θ' questions secretly have cos θ = 0.",
      "Expand |a+b|² = |a|²+|b|²+2a·b to recover a·b from resultant magnitudes — the reverse-question trick.",
    ],
    importantStatements: [
      "The dot product of two vectors equals the product of their magnitudes and the cosine of the angle between them.",
      "Two non-zero vectors are perpendicular if and only if their dot product is zero.",
    ],
    keyPoints: [
      "Dot product is commutative and distributive over addition but yields a SCALAR, not a vector.",
      "a·a = |a|², the fastest magnitude route.",
      "Sign of a·b tells the angle class: positive acute, zero right, negative obtuse.",
    ],
    universalFacts: [
      "The work done by a constant force is the dot product of force and displacement — physics reads this chapter directly.",
      "Projection of a on b has magnitude a·b/|b| — dot products measure shadows.",
    ],
  },
  "class-11/mathematics/vectors/03-cross-product-of-two-vectors": {
    formulas: [
      "a×b = |a||b|sin θ n̂ = determinant |i j k; a₁ a₂ a₃; b₁ b₂ b₃| (a vector)",
      "Area: parallelogram |a×b|; triangle ½|a×b|; anti-commutative a×b = −b×a",
      "Coplanarity of points: (B−A)×(C−A) ≠ 0 for a genuine triangle",
    ],
    examples: [
      "Example: a = (2,3,0), b = (1,0,4): a×b = (3×4−0, 0−8, −3) = (12, −8, −3); area = ½√(144+64+9) = ½√217 ≈ 7.4 square units.",
      "Example: A(1,1,1), B(4,5,6), C(2,3,4): (B−A) = (3,4,5), (C−A) = (1,2,3) → cross = (2,−4,2) ≠ 0 → not collinear, triangle area = ½√24 = √6.",
    ],
    examShortTricks: [
      "Expand the 3×3 determinant along the top row and SUBTRACT the j-term — the sign slip is the single most common cross-product error.",
      "Area questions never need the angle: compute the cross product directly from components.",
    ],
    importantStatements: [
      "The vector product of two vectors is perpendicular to both, with magnitude equal to the area of the parallelogram they span.",
      "The cross product vanishes exactly when the two vectors are parallel or one of them is zero.",
    ],
    keyPoints: [
      "Anti-commutativity: swapping the factors reverses the direction of the result.",
      "a×a = 0 for every vector — parallel vectors enclose no area.",
      "Right-hand rule fixes the direction of n̂; the result's direction is conventional, its magnitude physical.",
    ],
    universalFacts: [
      "Torque (τ = r×F) and angular momentum are cross products — mechanics consumes this chapter wholesale.",
      "The scalar triple product [a·(b×c)] equals the parallelepiped volume and tests coplanarity in one determinant.",
    ],
  },
  "class-11/nepali/sahitya-adhyayan/01-कविता-र-गीत-रस-अलङ्कार-छन्द": {
    importantStatements: [
      "रस भनेको कविताको आत्मा हो — पाठकको हृदयमा उत्पन्न हुने स्थायी भाव (शृङ्गार, हास्य, करुण, रौद्र, वीर, भयानक, वीभत्स, अद्भुत, शान्त) र तिनका आश्रय भावहरूको संयोगबाट रस बन्छ।",
      "अलङ्कार शब्द र अर्थको सौन्दर्य बढाउने युक्ति हो — उपमा (समानता बताउने 'जस्तै' सहित), रूपक (समानता लुकाएर सीधै पहिचान गराउने), अतिशयोक्ति (बढाएर भन्ने) तीन सबैभन्दा परीक्षामा सोधिने अलङ्कार हुन्।",
      "छन्द भनेको भारतीय काव्यशास्त्रको गणितमा आधारित मात्राको योजना हो — गाथा, बिरुल्ली, भुजंगप्रयात, मणिमञ्जरी जस्ता छन्दहरू मात्रा गणनाबाट पहिचान गरिन्छन्।",
    ],
  },
  "class-11/nepali/sahitya-adhyayan/02-निर्धारित-पाठ-कथा-उपन्यास-नाटक": {
    importantStatements: [
      "कथा भनेको घटनामा आधारित छोटो गद्य रचना हो — एक मुख्य घटना, थोरै पात्र र एक समग्र प्रभाव (एकल प्रभावको सिद्धान्त) यसका विशेषता हुन्।",
      "उपन्यास भनेको विस्तृत, बहुपात्रीय र बहुघटनात्मक गद्य कथा हो — कथावस्त्र, चरित्र-चित्रण, परिवेश र कथावाचक (कथक) को दृष्टिकोण यसका मूल तत्व हुन्।",
      "नाटक मञ्चमा अभिनयका लागि लेखिने संवादप्रधान साहित्यिक विधा हो — अङ्क, दृश्य, पात्र-संवाद र स्थिति-वर्णन (विधापत्र) यसका संरचनात्मक अंग हुन्।",
    ],
  },
  "class-11/english/literature-essays-plays/04-essay-4-what-is-poverty-jo-goodwin-parker": {
    examShortTricks: [
      "Parker's technique is repetition: 'Poverty is...' repeated like a drumbeat — quote two instances and name the anaphora for the style mark.",
      "Her strategy is second-person accusation: 'You ask me what is poverty?' — she indicts the reader's comfortable distance; frame analysis answers around this confrontation.",
    ],
  },
  "class-11/english/writing-and-composition/01-report-writing-and-summarisation": {
    examShortTricks: [
      "Report blocks: heading → by whom/when → intro (what/where/when) → sequence of events → casualties/statistics → action taken → conclusion — event reports follow this fixed order.",
      "Summarisation rules: one-third length, no personal opinion, keep the author's order, use reported speech — four rules, four marks.",
    ],
  },
  "class-11/english/writing-and-composition/01-summary-and-note-making": {
    examShortTricks: [
      "Note-making mechanics: heading → indented sub-points → abbreviations + key → no full sentences — the format earns marks before content does.",
      "Summary discipline: third person, past tense for narratives, one-third of the original, single paragraph — check each rule off before submitting.",
    ],
  },
  "class-12/english/grammar/03-voice-and-narration": {
    examShortTricks: [
      "Passive recipe: object → verb (be + V3) → by-agent; keep the TENSE of 'be' identical to the active verb — tense-matching is 80% of the marks.",
      "Narration: reporting verb said→told (with object), pronoun shifts (I→he/she), time shifts (now→then, today→that day) — three shift tables in one revision card.",
    ],
  },
  "class-12/english/grammar/05-punctuation-and-capitalisation": {
    examShortTricks: [
      "Apostrophe rules: singular 'student's', plural 'students'', irregular 'children's' — three cases cover every exam item.",
      "Capitalise: sentence starts, proper nouns, 'I', first word of direct speech, titles — five triggers, no more.",
    ],
  },
  "class-12/english/literary-analysis/11-poem-4-the-awakening-age-ben-okri": {
    examShortTricks: [
      "Okri's imagery pairs hunger of mind with hunger of body — quote 'hunger of choice' or the awakening lines and tie them to postcolonial Nigeria's hope.",
      "Tone arc: admonition → hope → resolve — structure your theme answer along the three movements of the poem.",
    ],
  },
  "class-12/english/literary-analysis/15-essay-3-knowledge-and-wisdom-bertrand-russell": {
    examShortTricks: [
      "Russell's thesis in one line: knowledge without wisdom serves destruction — the atomic scientist example carries the essay; quote it.",
      "His method is definition-by-negation: he says what wisdom is NOT (mere accumulation of information) before what it is — structure answers around this rhetorical move.",
    ],
  },
  "class-12/english/writing-skills/01-article-writing": {
    formulas: [
      "Article frame: headline → byline → lead (issue + stance) → arguments with data/examples → counterpoint → memorable close — 150–200 words for exams.",
    ],
    examShortTricks: [
      "Score with a statistic or striking fact in the lead — 'Every year Nepal loses...' beats 'Nowadays pollution is a problem...'.",
      "End with a call to action ('Citizens must...') — articles persuade, essays discuss; register the difference.",
    ],
    importantStatements: [
      "An article's headline should be short, vivid and point to the writer's central claim.",
      "The lead paragraph of an article states the issue and the writer's position in the first two sentences.",
    ],
  },
  "class-12/english/writing-skills/01-essay-writing-argumentative-descriptive-narrative-expository": {
    formulas: [
      "Four essay types, four skeletons: argumentative (thesis → arguments → counterargument → rebuttal), descriptive (sense-order spatial), narrative (chronological + climax), expository (define → classify → explain) — identify the type before planning.",
    ],
    examShortTricks: [
      "Argumentative credit comes from CONCEDING then rebutting: 'Admittedly... however...' — the concession structure doubles your persuasion marks.",
      "Narrative credit comes from the climax sentence and reflective close — end with what the event taught, not what happened.",
    ],
    importantStatements: [
      "An argumentative essay states a position, supports it with evidence, acknowledges opposing views and answers them.",
      "A narrative essay organises events chronologically and builds to a turning point.",
    ],
  },
  "class-12/english/writing-skills/02-letter-writing-formal-and-informal": {
    formulas: [
      "Formal: address-date-address → salutation → subject → 3-paragraph body → 'Yours faithfully/sincerely'; Informal: address-date → 'Dear X' → chatty body → 'Yours, N.' — two templates, zero improvisation.",
    ],
    examShortTricks: [
      "Job application order: source of vacancy → qualification summary → experience → enclosure mention (CV) — the four-paragraph body fits almost every advert.",
      "Complaint letters stay factual: date, model number, fault, remedy sought — emotion reduces effectiveness and marks.",
    ],
    importantStatements: [
      "A formal letter includes the sender's and recipient's addresses, a subject line stating the purpose, and a courteous complimentary close.",
      "The tone of a formal letter is objective and courteous, presenting facts and requests without emotional language.",
    ],
  },
  "class-12/english/writing-skills/03-email-writing": {
    formulas: [
      "Email frame: subject (specific) → greeting → purpose in line one → supporting detail in short paragraphs → explicit action + deadline → sign-off matching register.",
    ],
    examShortTricks: [
      "Put the REQUEST in the first sentence — burying the ask in paragraph three is the most penalised habit.",
      "CC/BCC awareness: CC for transparency, BCC for privacy — one line of digital etiquette earns discussion marks.",
    ],
    importantStatements: [
      "The subject line of an email announces its content and purpose in a few words.",
      "Professional emails state their purpose immediately and end with a clear indication of the action required.",
    ],
  },
  "class-12/english/writing-skills/04-report-writing-and-summarisation": {
    formulas: [
      "News report: headline → lead (5 Ws) → elaboration → quotes → background — passive voice acceptable, third person compulsory.",
      "Summary: one-third length, no commentary, connective flow (moreover/however), past tense — four checks before submission.",
    ],
    examShortTricks: [
      "The 5-W lead answers who/what/when/where/why in ONE sentence — that sentence alone earns the structure mark.",
      "Never add your opinion to a summary — 'I think' signals instant failure in summary tasks.",
    ],
    importantStatements: [
      "A news report begins with a lead paragraph containing the essential facts of the event.",
      "A summary reproduces the source text's meaning in condensed form without the summariser's opinion.",
    ],
  },
  "class-12/english/writing-skills/06-note-making-and-summary": {
    examShortTricks: [
      "Note format: title → numbered main points → lettered sub-points → abbreviations with a key — the KEY is compulsory and often forgotten.",
      "Convert notes to summary: merge sub-points into sentences, keep the logical order, compress examples to 'e.g.' — notes are the summary's skeleton.",
    ],
  },
  "class-12/english/writing-skills/07-story-writing": {
    formulas: [
      "Story frame: setting sentence → rising complication → climax → resolution → closing line (often moral or twist) — 150–200 words, past tense, dialogue optional.",
    ],
    examShortTricks: [
      "Open in medias res ('The phone rang at midnight.') — a scene-starting opener outscores weather-report openings.",
      "End with a twist or irony in ONE sentence — examiners remember the last line they read.",
    ],
    importantStatements: [
      "A short story establishes setting and character quickly, introduces a conflict, and resolves it by the end.",
      "The climax of a story is the point of highest tension after which the resolution follows.",
    ],
  },
  "class-12/english/writing-skills/08-speech-and-dialogue-writing": {
    formulas: [
      "Speech frame: greeting → engaging opener (question/quote/anecdote) → 2–3 arguments → refutation → call to action → thanks — spoken rhythm (short sentences) throughout.",
    ],
    examShortTricks: [
      "Rhetorical devices score visibly: a rule of three ('We need, we demand, we deserve...'), a rhetorical question, and a direct address ('Friends,...') — plant all three.",
      "Dialogue must CONFLICT productively: give each speaker a different goal — two speakers agreeing wastes the format.",
    ],
    importantStatements: [
      "A speech opens by engaging the audience, states its message clearly, and ends with a memorable call to action.",
      "Dialogue writing presents an exchange between speakers, each turn on a new line and enclosed in quotation marks.",
    ],
  },
  "class-12/english/writing-skills/09-review-writing-book-and-film": {
    formulas: [
      "Review frame: title/creator → brief premise (no spoilers) → strengths (plot/acting/prose) → weaknesses → verdict with recommendation — balanced praise and criticism is the format's essence.",
    ],
    examShortTricks: [
      "Quote ONE line of dialogue or prose — a specific quotation converts a vague review into a credible one.",
      "Name the intended audience in the verdict ('for readers who enjoy...') — recommendation marks reward this precision.",
    ],
    importantStatements: [
      "A review evaluates a work's strengths and weaknesses and recommends it to a specific audience.",
      "A good review supports its judgements with specific evidence from the work, such as scenes or quotations.",
    ],
  },
  "class-12/english/writing-skills/10-comprehension-and-paraphrasing": {
    formulas: [
      "Comprehension method: read questions FIRST → scan for keyword matches → answer in your own words, quoting only when asked — question-first reading halves the time.",
      "Paraphrase rules: keep the meaning, change BOTH vocabulary and structure, keep the length — changing only synonyms is not paraphrase.",
    ],
    examShortTricks: [
      "Inferential questions: the answer is implied, never stated — look for the word 'suggest', 'imply', 'indicate' in the question to spot them.",
      "Vocabulary-in-context: replace the word with each option and test the sentence's logic — context decides, not the dictionary.",
    ],
    importantStatements: [
      "Answers to comprehension questions should express ideas in the reader's own words unless direct quotation is requested.",
      "Paraphrasing restates a passage's meaning in different words while preserving its sense and approximate length.",
    ],
  },
  "class-12/english/writing-skills/11-grammar-for-writing-sentences-clauses-punctuation": {
    formulas: [
      "Clause anatomy: independent clause stands alone; dependent starts with subordinator (because, although, if); fragment = missing subject or verb — spot the verb to spot the clause.",
      "Comma rules that matter: after introductory phrases, around non-essential appositives, before coordinating conjunctions joining two independent clauses — three rules, most of the marks.",
    ],
    examShortTricks: [
      "Run-on fix menu: full stop, semicolon, comma + conjunction, subordinator — four repairs, choose by desired emphasis.",
      "Misplaced modifier test: read the sentence aloud; whatever the modifier accidentally touches is where it sits — relocate modifiers next to their targets.",
    ],
    importantStatements: [
      "A complete sentence requires at least one independent clause containing a subject and a finite verb.",
      "A comma splice joins two independent clauses with only a comma and should be corrected with a conjunction, semicolon or full stop.",
    ],
  },
  "class-12/mathematics/differentiation/04-higher-order-derivatives-12": {
    formulas: [
      "y″ = d²y/dx²; concavity: y″ > 0 convex, y″ < 0 concave",
      "Patterns: dⁿ/dxⁿ (e^(ax)) = aⁿe^(ax); dⁿ/dxⁿ (sin x) = sin(x + nπ/2); dⁿ/dxⁿ (1/(x+a)) = (−1)ⁿ n!/(x+a)^(n+1)",
      "Physics: displacement → velocity → acceleration = second derivative",
    ],
    examples: [
      "Example: y = 1/(x+1): y′ = −1/(x+1)², y″ = 2/(x+1)³, y⁽ⁿ⁾ = (−1)ⁿ n!/(x+1)^(n+1) — factorial pattern from repeated quotient rule.",
      "Example: s = t³ − 6t² + 9t: v = 3t² − 12t + 9, a = 6t − 12; a = 0 at t = 2 s.",
    ],
    examShortTricks: [
      "For sin/cos nth derivatives use the phase-shift formula — never iterate n times in the exam.",
      "Concavity questions: compute y″, test its SIGN on either side of the point — sign change means inflection.",
    ],
    importantStatements: [
      "The second derivative measures the rate of change of the first derivative and determines the concavity of the graph.",
      "Higher-order derivatives of elementary functions follow recognisable patterns of amplitude scaling and phase shifting.",
    ],
  },
  "class-12/mathematics/differentiation/09-applications-rate-of-change-approximation-error-estimation": {
    examShortTricks: [
      "Related rates: differentiate the relation with respect to time FIRST, substitute numbers LAST — reversing this order is the classic blunder.",
      "Error propagation: for V = (4/3)πr³, ΔV/V = 3Δr/r — percentage error multiplies by the power.",
    ],
  },
  "class-12/mathematics/integration/03-definite-integrals-and-properties": {
    examShortTricks: [
      "Symmetry first: odd function over [−a,a] = 0; even = 2× half — test f(−x) before any antiderivative.",
      "King's property ∫ₐᵇ f(x)dx = ∫ₐᵇ f(a+b−x)dx — apply when the transformed integrand sums with the original to something simple.",
    ],
  },
  "class-12/mathematics/limits-and-continuity/05-differentiability": {
    examShortTricks: [
      "At piecewise joints compute left and right derivatives from the DEFINITION; equality → differentiable, inequality → continuous but kinked (quote |x|).",
      "One-way implication: differentiable ⇒ continuous; disprove the converse with |x| at 0 — two-line answers score fully.",
    ],
  },
  "class-12/mathematics/probability/01-conditional-probability-and-multiplication-theorem": {
    examShortTricks: [
      "Without replacement = conditional: P(second|first) shrinks the sample space — write the conditional explicitly before multiplying.",
      "Independence test: P(A|B) = P(A)? If yes, multiply freely; if no, the multiplication theorem needs the conditional form.",
    ],
  },
  "class-12/mathematics/probability/02-independent-events": {
    examShortTricks: [
      "Independence ≠ mutually exclusive: exclusive events (both can't happen) with positive probabilities are NEVER independent — the favourite trap.",
      "Two coins/dice: separate physical processes are independent by default; card draws without replacement are not.",
    ],
  },
  "class-12/mathematics/probability-12/01-conditional-probability": {
    examShortTricks: [
      "Bayes structure: rows = causes (bags/machines), columns = prior × likelihood — the denominator is the column sum, the answer one cell over it.",
      "Conditional probability re-weights the sample space to B: divide by P(B) and everything inside B renormalises.",
    ],
  },
  "class-12/physics/communication-systems/02-modulation": {
    examShortTricks: [
      "μ = A_m/A_c ≤ 1; over-modulation distorts the envelope — quote the condition with the definition.",
      "AM bandwidth = 2 f_m; sidebands at ω_c ± ω_m — one multiplication gives the spectrum.",
    ],
  },
  "class-12/physics/communication-systems/02-modulation-amplitude-modulation-and-frequency-modulation": {
    examShortTricks: [
      "AM: amplitude varies, noise-prone, 10 kHz channels; FM: frequency varies, noise-resistant, 200 kHz — a two-row comparison answers all contrast questions.",
      "Modulation necessity: λ/4 antenna for audio (kHz) would be 75 km — carriers shrink antennas to metres; say it with numbers.",
    ],
  },
  "class-12/physics/current-electricity/01-electric-current-drift": {
    importantConcepts: [
      "Current is charge flow rate I = Q/t; drift velocity v_d = I/(neA) — tiny (~mm/s) because carrier density n is huge (~10²⁹ m⁻³ in copper).",
      "The electric field travels at near light speed, not the electrons — lights respond instantly despite slow drift.",
    ],
    examShortTricks: [
      "Compute v_d and immediately compare to thermal speed (~10⁶ m/s) — the contrast is the discussion mark.",
      "Relaxation time τ = mv_d/(eE) connects microscopic collisions to Ohm's law — quote the chain I = neAv_d = σEA.",
    ],
  },
  "class-12/physics/current-electricity/01-electric-current-drift-velocity-and-relaxation-time": {
    examShortTricks: [
      "v_d = eEτ/m — mobility μ = eτ/m; higher τ (fewer collisions) → higher conductivity.",
      "Numericals: I = neAv_d with n = 8.5×10²⁸ m⁻³ for copper — one substitution, then discuss the tiny result.",
    ],
  },
  "class-12/physics/electrostatics/03-electric-potential": {
    examShortTricks: [
      "Potential is scalar: V = Σkqᵢ/rᵢ — no directions; field is vector — resolve and add. Mixing them is the classic error.",
      "Equipotential ⊥ E everywhere; W = qΔV = 0 along an equipotential — two facts settle most conceptual items.",
    ],
  },
  "class-12/physics/electrostatics/03-electric-potential-and-potential-difference": {
    examShortTricks: [
      "E = −dV/dr: field points from high to low potential (for positive sources) — the gradient relation converts between the two quantities.",
      "Energy: U = qV; work by external agent against E is qΔV — sign discipline earns the mark.",
    ],
  },
  "class-12/physics/electrostatics/04-capacitance": {
    examShortTricks: [
      "C = ε₀A/d: thinner gap or dielectric K raises C — ratios answer most numericals without recomputing ε₀.",
      "Energy forms: ½CV² (V constant), Q²/2C (Q constant), ½QV — match the form to what is held fixed.",
    ],
  },
  "class-12/physics/electrostatics/04-capacitance-and-capacitors-parallel-plate-series-and-parallel-combination": {
    examShortTricks: [
      "Capacitor combinations are the RESISTOR rules swapped: series → reciprocals add; parallel → direct add — flip your resistor reflex.",
      "Battery connected: V fixed, Q and U rise with inserted dielectric; disconnected: Q fixed, V and U fall — case-split first.",
    ],
  },
  "class-12/physics/modern-physics/01-photoelectric-effect-and-einstein-s-photoelectric-equation": {
    examShortTricks: [
      "hν = φ + KEmax: frequency sets KE (slope h on the KE–ν line), intensity sets current only — separate the two knobs in every answer.",
      "Stopping potential eV₀ = KEmax = h(ν − ν₀) — one subtraction then one division by e.",
    ],
  },
  "class-12/physics/modern-physics/06-logic-gates-and-or-not-nand-nor": {
    examShortTricks: [
      "De Morgan: NAND = Ā + B̄ (OR of inverted inputs); NOR = Ā·B̄ — write both identities and most gate-circuit questions collapse.",
      "Truth-table discipline: list all 2ⁿ input combinations in binary order — skipping rows loses the marks the table was meant to earn.",
    ],
  },
  "class-12/physics/modern-physics-12/01-photoelectric-effect": {
    examShortTricks: [
      "I–V graph: intensity shifts the saturation CURRENT, frequency shifts the STOPPING POTENTIAL — label both axes' dependencies.",
      "Instant emission ( <10⁻⁹ s) even at dim light defeats wave theory — the historical argument that forced quanta.",
    ],
  },
  "class-12/physics/modern-physics-12/06-logic-gates": {
    examShortTricks: [
      "Gate identification from Boolean forms: AB → AND, A+B → OR, complement → NAND/NOR — translate before truth-tabling.",
      "NAND is universal: show NOT (both inputs tied), AND (NAND + NOT), OR (NAND on inverted inputs) — three constructions prove it.",
    ],
  },
};

export const ALIASES = {
  "class-12/mathematics/limits-and-continuity/05-differentiability-and-its-relation-with-continuity": "class-12/mathematics/limits-and-continuity/05-differentiability",
  "class-12/mathematics/differentiation/04-higher-order-derivatives": "class-12/mathematics/differentiation/04-higher-order-derivatives-12",
  "class-12/mathematics/integration/03-definite-integrals": "class-12/mathematics/integration/03-definite-integrals-and-properties",
  "class-12/mathematics/limits-and-continuity/05-differentiability-and-its-relation-with-continuity": "class-12/mathematics/limits-and-continuity/05-differentiability",
};
