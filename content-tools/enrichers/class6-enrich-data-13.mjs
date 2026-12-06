// Class 6 — Layer 3 enrichment, part 13: mathematics-6 statistics-basics (4) + intro-algebra (4) — Math complete
export default {
  "mathematics-6/statistics-basics/data-collection-and-organization": {
    confusion: [
      "Students collect data without fixing the question first — a survey without one clear question produces unsortable answers.",
      "Primary and secondary data swap: data YOU collected is primary; data from a book, record or website is secondary.",
    ],
    practice: [
      "Run a class survey on one question (favourite fruit) with fixed options; record and tally the results.",
      "Find one secondary data set (rainfall table) and one primary set you collect; compare their reliability.",
    ],
    practiceQuestions: [
      "Q: Which is primary data: your height chart or a census table? A: Your height chart — you measured it yourself.",
      "Q: What is the range of marks 32 to 95? A: 95 − 32 = 63.",
    ],
    exercises: [
      "Fix the flaw: 'What is your favourite food?' asked with no options — rewrite it survey-ready.",
      "Compute the range of daily temperatures you record for five days.",
    ],
    formulas: [
      "Range = highest value − lowest value.",
      "Survey design: one question + fixed options + every member asked the same way.",
    ],
    universalFacts: [
      "Bad questions ('Do you like good food?') force biased answers — neutral wording is a data-quality rule.",
      "Sorting raw data by value is the first organisation step before any table.",
      "Sample size matters: five friends' favourite fruit says little about the school.",
    ],
    examples: [
      "Survey: 'Which do you like most — mango, apple, banana or orange?' One circle per student — clean data.",
      "Temperature log: 24, 26, 22, 27, 25 → sorted 22–27, range 5°C.",
    ],
    examShortTricks: [
      "Check a survey question for ONE question mark and FIXED options before trusting its data.",
      "Range questions: subtract in the order highest − lowest — never reverse.",
    ],
    importantStatements: [
      "A question asked badly collects answers that cannot be trusted.",
      "Sorted data is half-analysed data.",
    ],
    importantNotes: [
      "Record data at the moment of collection (not from memory) — memory edits data silently.",
    ],
    importantConcepts: [
      "Primary data: collected first-hand by the investigator.",
      "Bias: systematic slant caused by question wording or sampling.",
    ],
    importantTasks: [
      "Design and run a five-option survey of 20 students; present the sorted data in two lines.",
    ],
    specialNotes: [
      "Name your data source in any report — 'measured by our class on 15 Asar' beats an unnamed table.",
    ],
    examNotes: [
      "Data-organisation questions award marks for sorted presentation and the stated source.",
    ],
    mcs: [
      {
        question: "Data you collected yourself is:",
        options: ["secondary", "primary", "biased", "grouped"],
        answer: "B",
        explanation: "First-hand collection = primary data.",
      },
      {
        question: "Marks from 32 to 95 have range:",
        options: ["95", "63", "32", "127"],
        answer: "B",
        explanation: "95 − 32 = 63.",
      },
      {
        question: "A good survey question has:",
        options: ["no options", "fixed options", "two questions", "leading words"],
        answer: "B",
        explanation: "Fixed options keep answers comparable.",
      },
    ],
  },

  "mathematics-6/statistics-basics/tables-and-tally-marks": {
    confusion: [
      "Students write five strokes without the cross — the fifth stroke crosses the bundle of four, making 5 readable at a glance.",
      "Frequencies are left unsummed — the tally table must total exactly the number of observations.",
    ],
    practice: [
      "Build a frequency table for 25 students' blood groups with tally bundles of five; verify the total.",
      "Group 30 heights into class intervals 120–129, 130–139, 140–149 and tally each.",
    ],
    practiceQuestions: [
      "Q: What does ||||  with a cross mean? A: 5 — four strokes crossed by the fifth.",
      "Q: Frequencies 7, 5, 4, 9 — what must they sum to? A: The total number of observations (25 here).",
    ],
    exercises: [
      "Tally these counts correctly: 3, 5, 8, 12, 17.",
      "Find the error: a tally table of 30 students whose frequencies sum to 28 — what is missing?",
    ],
    formulas: [
      "Tally bundle: |||| = 4; crossed |||| = 5; n = bundles × 5 + loose strokes.",
      "Table columns: item/class → tally → frequency; Σf = total observations.",
    ],
    universalFacts: [
      "Bundles of five are readable at a glance — the cross is the original 'five-bar gate'.",
      "Class intervals must not overlap and must cover every value — 120–129, 130–139 (not 129–130 twice).",
      "Tally tables precede every bar graph — the graph is drawn FROM the table.",
    ],
    examples: [
      "Blood groups of 25: A 7 (|||| ||), B 5 (cross), AB 4 (||||), O 9 (cross + ||||) — total 25 ✓.",
      "17 items = three bundles (15) + two loose strokes.",
    ],
    examShortTricks: [
      "Count tallies as bundles × 5 + loose strokes — never one stroke at a time.",
      "Always add the frequency column and compare with the stated total — the mismatch IS the question.",
    ],
    importantStatements: [
      "The cross turns counting into seeing.",
      "Frequencies must repay the total.",
    ],
    importantNotes: [
      "Write tally strokes in groups as you collect — regrouping after collection breeds errors.",
    ],
    importantConcepts: [
      "Frequency: the number of times a value occurs.",
      "Class interval: a band of values grouped in one row.",
    ],
    importantTasks: [
      "Tally the class's transport modes (walk/bus/bicycle) for a week and build the full table.",
    ],
    specialNotes: [
      "Ungrouped tables list exact values; grouped tables trade detail for compactness — choose by data spread.",
    ],
    examNotes: [
      "Tally-drawing questions are marked on the crossing stroke — five straight lines score zero.",
    ],
    mcs: [
      {
        question: "|||| crossed by one stroke means:",
        options: ["4", "5", "6", "10"],
        answer: "B",
        explanation: "Four strokes plus the crossing fifth = 5.",
      },
      {
        question: "Three bundles and two loose strokes =",
        options: ["13", "15", "17", "10"],
        answer: "C",
        explanation: "3 × 5 + 2 = 17.",
      },
      {
        question: "A table of 30 observations must have Σf =",
        options: ["25", "30", "any value", "the largest frequency"],
        answer: "B",
        explanation: "Frequencies must sum to the total observations.",
      },
    ],
  },

  "mathematics-6/statistics-basics/bar-graphs-and-pictographs": {
    confusion: [
      "Students draw bars of unequal width or with gaps of different sizes — bars must be equal width with equal spacing.",
      "Pictograph half-symbols are ignored — a half picture equals half the symbol's value and must be counted.",
    ],
    practice: [
      "Draw a bar graph from the fruit table (mango 12, apple 8, banana 6, orange 4) with scale 1 unit = 2 students.",
      "Read a pictograph where 1 book = 10 books and one row shows 3½ symbols.",
    ],
    practiceQuestions: [
      "Q: How many more choose mango than banana (12 vs 6)? A: 6 more students.",
      "Q: 3½ symbols at 10 books each = ? A: 35 books.",
    ],
    exercises: [
      "Choose a scale for values up to 60 and justify it (1 unit = 5? 10?).",
      "Find two errors in a faulty bar graph (uneven spacing, unlabelled axis).",
    ],
    formulas: [
      "Bar height = value ÷ scale unit.",
      "Pictograph value = symbols × unit value (+ half symbols).",
      "Graph must-haves: title, labelled axes, equal spacing, chosen scale.",
    ],
    universalFacts: [
      "Pictographs suit young readers and small counts; bar graphs scale to hundreds.",
      "The scale choice is the graph's honesty dial — a bad scale exaggerates differences.",
      "Bar graphs may be vertical or horizontal; the reading rules stay the same.",
    ],
    examples: [
      "Scale 1 = 2 students: mango 12 → 6 units tall; orange 4 → 2 units.",
      "Half-symbol row: 3.5 × 10 = 35 books.",
    ],
    examShortTricks: [
      "State the scale on your graph — an unmarked scale loses the presentation mark.",
      "Compare bars by subtraction and by fraction questions ('how many more', 'what fraction').",
    ],
    importantStatements: [
      "Equal bars, honest scale — the two laws of the bar graph.",
      "A pictograph's half-symbol is half the news.",
    ],
    importantNotes: [
      "Label axes with names AND units — an unlabelled axis is an unreadable graph.",
    ],
    importantConcepts: [
      "Scale: how many real units one graph unit represents.",
      "Pictograph: data shown by repeated symbols of fixed value.",
    ],
    importantTasks: [
      "Graph the class's favourite subjects from your tally table with a chosen scale and title.",
    ],
    specialNotes: [
      "Bars sit on the baseline — floating bars (starting above zero) mislead and lose marks.",
    ],
    examNotes: [
      "Graph-drawing marks go to title, labels, scale and equal spacing — four checkable items.",
    ],
    mcs: [
      {
        question: "Scale 1 unit = 2 students; mango 12 needs a bar of:",
        options: ["12 units", "6 units", "2 units", "24 units"],
        answer: "B",
        explanation: "12 ÷ 2 = 6 units.",
      },
      {
        question: "3½ symbols at 10 books each show:",
        options: ["30 books", "35 books", "40 books", "13 books"],
        answer: "B",
        explanation: "3 × 10 + 5 = 35.",
      },
      {
        question: "A bar graph must have:",
        options: ["unequal bars", "no title", "equal bar widths and labels", "colours only"],
        answer: "C",
        explanation: "Equal widths, labels, title and scale are required.",
      },
    ],
  },

  "mathematics-6/statistics-basics/mean-median-mode": {
    confusion: [
      "Students average unordered data for the median — the median needs the list ORDERED first.",
      "Mean and median swap roles with extreme values: one huge value drags the mean but not the median.",
    ],
    practice: [
      "Find mean, median and mode of: 4, 6, 7, 9, 14 and of 3, 5, 5, 5, 8.",
      "Compute all three for sales 12, 14, 14, 20, 60 and decide which describes a typical day.",
    ],
    practiceQuestions: [
      "Q: Mean of 4, 6, 7, 9, 14? A: Sum 40 ÷ 5 = 8.",
      "Q: Median of 12, 14, 14, 20, 60? A: Ordered already → middle value 14 (the mean 24 misleads).",
    ],
    exercises: [
      "Find the median of 8, 3, 5, 10, 6 (order first!).",
      "Find the mode of 2, 4, 4, 7, 9, 4, 2 — and say which value repeats most.",
    ],
    formulas: [
      "Mean = sum of values ÷ number of values.",
      "Median = middle of the ORDERED list; with even count, mean of the two middle values.",
      "Mode = the most frequent value (may be none, one, or two).",
    ],
    universalFacts: [
      "The median resists outliers — one billionaire does not move the median income.",
      "The mode is the only average that works for non-numeric data (favourite colour).",
      "Even-count medians average the middle pair: 4, 6, 8, 10 → (6+8)/2 = 7.",
    ],
    examples: [
      "Shop sales 12, 14, 14, 20, 60: mean 24, median 14, mode 14 — the median/mode describe a normal day.",
      "Even set: 4, 6, 8, 10 → median 7.",
    ],
    examShortTricks: [
      "Order before median — write the sorted list visibly in your working.",
      "Match the average to the question: 'most common' → mode; 'typical middle' → median; 'total share' → mean.",
    ],
    importantStatements: [
      "Three averages, three different questions.",
      "The median keeps its head when extremes shout.",
    ],
    importantNotes: [
      "In conclusions, justify your chosen average in one sentence — reasoning earns the communication mark.",
    ],
    importantConcepts: [
      "Outlier: an extreme value far from the rest.",
      "Central tendency: the general term for mean, median and mode.",
    ],
    importantTasks: [
      "Average your weekly study hours three ways and write which average best describes your routine.",
    ],
    specialNotes: [
      "A data set can have two modes (bimodal) or none — say so explicitly when asked.",
    ],
    examNotes: [
      "Mean questions must show the sum line (40 ÷ 5) — the bare answer hides the method.",
    ],
    mcs: [
      {
        question: "Mean of 4, 6, 7, 9, 14 is:",
        options: ["7", "8", "9", "40"],
        answer: "B",
        explanation: "40 ÷ 5 = 8.",
      },
      {
        question: "The median of 12, 14, 14, 20, 60 is:",
        options: ["24", "14", "20", "60"],
        answer: "B",
        explanation: "Middle of the ordered list = 14.",
      },
      {
        question: "Which average suits 'favourite colour' data?",
        options: ["mean", "median", "mode", "range"],
        answer: "C",
        explanation: "Mode works for non-numeric categories.",
      },
    ],
  },

  "mathematics-6/intro-algebra/variables-and-expressions": {
    confusion: [
      "Students treat x as a word not a number — a variable is a number placeholder; expressions gain values only when x is given.",
      "'7 less than a number' is written 7 − x — the correct form is x − 7 (subtraction flips the order).",
    ],
    practice: [
      "Translate ten phrases into expressions ('5 more than a number', 'twice a number', 'a number divided by 3').",
      "Evaluate 3x + 2 and 2x + 3y for x = 4, y = 5; show substitution lines.",
    ],
    practiceQuestions: [
      "Q: Translate '5 more than a number'. A: x + 5 (addition commutes, so 5 + x is also correct).",
      "Q: Evaluate 3x + 2 for x = 4. A: 3(4) + 2 = 14.",
    ],
    exercises: [
      "Translate: '7 less than a number', 'half of a number', 'a number squared plus 3'.",
      "Simplify by combining like terms: 5x + 3 + 2x − 1.",
    ],
    formulas: [
      "Translation map: more than/sum → +; less than/difference → − (order flips); times/product → ×; divided by → ÷.",
      "Like terms combine: ax + bx = (a + b)x; constants combine with constants only.",
    ],
    universalFacts: [
      "Expressions have values; equations have solutions — the distinction starts here.",
      "A coefficient rides the variable: in 5x, the 5 multiplies x; in x alone the coefficient is 1.",
      "Perimeter formulas are compressed addition: square perimeter s + s + s + s = 4s.",
    ],
    examples: [
      "Square perimeter: 4s — algebra as folded repetition.",
      "Substitution: 2x + 3y at x = 4, y = 5 → 8 + 15 = 23.",
    ],
    examShortTricks: [
      "'Less than' flips: the named number comes second — x − 7, not 7 − x.",
      "Substitute inside brackets: 3(4) — writing 34 is the classic slip.",
    ],
    importantStatements: [
      "A variable is a number wearing a letter.",
      "Like terms combine; unlike terms stand apart.",
    ],
    importantNotes: [
      "Keep the substitution step visible — evaluators mark the replacement, not just the total.",
    ],
    importantConcepts: [
      "Variable: a letter standing for an unknown or changing number.",
      "Coefficient: the number multiplying a variable.",
    ],
    importantTasks: [
      "Write expressions for five real quantities (cost of n pens, perimeter of a square garden, half of a share).",
    ],
    specialNotes: [
      "x means 1x — the invisible 1 explains why x + x = 2x.",
    ],
    examNotes: [
      "Translation questions are marked on operation AND order — check both before finalising.",
    ],
    mcs: [
      {
        question: "'7 less than a number' is:",
        options: ["7 − x", "x − 7", "7x", "x + 7"],
        answer: "B",
        explanation: "'Less than' reverses the order: x − 7.",
      },
      {
        question: "3x + 2 at x = 4 equals:",
        options: ["14", "12", "24", "9"],
        answer: "A",
        explanation: "3(4) + 2 = 14.",
      },
      {
        question: "5x + 2x =",
        options: ["10x", "7x", "7", "3x"],
        answer: "B",
        explanation: "Like terms: (5 + 2)x = 7x.",
      },
    ],
  },

  "mathematics-6/intro-algebra/simple-equations": {
    confusion: [
      "Students operate on one side only: x + 7 = 15 solved by writing x = 15 + 7 on the same line without doing it to both sides — the balance rule is the discipline.",
      "Two-step order is flipped: 2x + 4 = 18 needs subtraction first, then division — dividing first breaks the balance.",
    ],
    practice: [
      "Solve six one-step equations (x + 7 = 15; x − 4 = 9; 3x = 21; x/5 = 6) with the balance shown.",
      "Solve five two-step equations (2x + 4 = 18; x/3 − 2 = 5; 3x − 7 = 11) with verification lines.",
    ],
    practiceQuestions: [
      "Q: Solve 2x + 4 = 18. A: 2x = 14 → x = 7; check 2(7)+4 = 18 ✓.",
      "Q: Solve x/3 − 2 = 5. A: x/3 = 7 → x = 21; check 7 − 2 = 5 ✓.",
    ],
    exercises: [
      "Solve: x − 9 = 3; 5x = 45; x/4 = 3; 4x + 3 = 27.",
      "Find the error: 3x = 12 → x = 36. Rewrite correctly.",
    ],
    formulas: [
      "Balance rule: whatever is done to one side must be done to the other.",
      "Undo order (two-step): addition/subtraction first, then multiplication/division.",
      "Verification: substitute the root; both sides must match.",
    ],
    universalFacts: [
      "An equation is a balance scale — the equals sign is the fulcrum.",
      "Every equation solved without a check is half-solved.",
      "Inverse operations undo each other: + ↔ −, × ↔ ÷.",
    ],
    examples: [
      "x/5 = 6 → multiply both sides by 5 → x = 30; check 30/5 = 6 ✓.",
      "4x + 3 = 27 → 4x = 24 → x = 6; check 24 + 3 = 27 ✓.",
    ],
    examShortTricks: [
      "Undo in reverse order of building: what was done last gets undone first.",
      "Write the check line for every solution — it converts a maybe into a mark.",
    ],
    importantStatements: [
      "Touch both sides or touch nothing.",
      "Undo the last operation first.",
    ],
    importantNotes: [
      "Fractions in equations: multiply both sides by the denominator early — it clears the fraction in one move.",
    ],
    importantConcepts: [
      "Root (solution): the value that makes the equation true.",
      "Inverse operation: the undo move that isolates the variable.",
    ],
    importantTasks: [
      "Equation relay: teams race to solve-and-verify five equations; verification errors lose the point.",
    ],
    specialNotes: [
      "Negative solutions are legal: 2x + 9 = 3 → x = −3 — do not 'correct' them away.",
    ],
    examNotes: [
      "Marks split into solve + verify — an unchecked root typically loses the verification mark.",
    ],
    mcs: [
      {
        question: "2x + 4 = 18 gives x =",
        options: ["11", "7", "8", "10"],
        answer: "B",
        explanation: "2x = 14 → x = 7.",
      },
      {
        question: "x/3 − 2 = 5 gives x =",
        options: ["9", "15", "21", "7"],
        answer: "C",
        explanation: "x/3 = 7 → x = 21.",
      },
      {
        question: "After solving, you must:",
        options: ["erase working", "verify by substitution", "multiply again", "round"],
        answer: "B",
        explanation: "Substituting the root confirms the solution.",
      },
    ],
  },

  "mathematics-6/intro-algebra/solving-word-problems-with-equations": {
    confusion: [
      "Students answer with x when the question asks something built from x — 'the mother's age', not the son's.",
      "The variable is defined without units — 'Let the son's age be x years' anchors every later sentence.",
    ],
    practice: [
      "Solve four word problems with the five-step frame (read, define, equation, solve, answer-sentence).",
      "Write two original word problems from daily life and exchange for solving.",
    ],
    practiceQuestions: [
      "Q: Mother is 3× her son's age; in 8 years she'll be twice as old. Find both ages. A: 3x + 8 = 2(x + 8) → x = 8; son 8, mother 24.",
      "Q: Sita has Rs 50 more than Ram; together Rs 350. A: x + (x + 50) = 350 → Ram Rs 150, Sita Rs 200.",
    ],
    exercises: [
      "A number increased by 15 gives 42 — find the number.",
      "Verify the age problem's answer in the story (in 8 years: 16 and 32 ✓).",
    ],
    formulas: [
      "Five steps: read twice → define the variable (with units) → form the equation → solve → answer the question asked.",
      "Verification against the STORY, not just the equation.",
    ],
    universalFacts: [
      "The equation is the story in algebraic costume — each condition maps to one clause.",
      "Ages, money and sharing are the three standard Class 6 problem families.",
      "Answering x when the question wants 3x is the classic final-step error.",
    ],
    examples: [
      "Number problem: x + 15 = 42 → x = 27 — the number is 27.",
      "Age check: today 8 and 24; in 8 years 16 and 32 — 32 is twice 16 ✓.",
    ],
    examShortTricks: [
      "Re-read the question's last line before writing the answer — it names what is wanted.",
      "Run the story check: substitute your answer into the original sentences, not just the equation.",
    ],
    importantStatements: [
      "Define the variable with units or lose the thread.",
      "The equation's root is not always the answer.",
    ],
    importantNotes: [
      "When two quantities are compared, define the SMALLER one as x — expressions stay positive and simple.",
    ],
    importantConcepts: [
      "Modelling: translating a story into an equation.",
      "Story verification: checking the root against the original conditions.",
    ],
    importantTasks: [
      "Problem-writing workshop: author three age/money problems with full solutions for the class bank.",
    ],
    specialNotes: [
      "'In 8 years' applies to BOTH people — forgetting the elder's +8 is the classic age-problem slip.",
    ],
    examNotes: [
      "Conclude with a full sentence naming both asked values with units — the sentence carries the answer mark.",
    ],
    mcs: [
      {
        question: "Mother is 3× her son's age; in 8 years twice. The son is:",
        options: ["6", "8", "10", "12"],
        answer: "B",
        explanation: "3x + 8 = 2(x + 8) → x = 8.",
      },
      {
        question: "Sita has Rs 50 more than Ram; total Rs 350. Ram has:",
        options: ["Rs 150", "Rs 200", "Rs 175", "Rs 100"],
        answer: "A",
        explanation: "2x + 50 = 350 → x = 150.",
      },
      {
        question: "The last step of a word problem is:",
        options: ["solve for x", "verify the equation", "answer the question asked", "define x"],
        answer: "C",
        explanation: "The question, not x, defines the required answer.",
      },
    ],
  },

  "mathematics-6/intro-algebra/introduction-to-algebraic-thinking": {
    confusion: [
      "Students see algebra as letter-arithmetic with no purpose — algebra states rules true for ALL numbers in one line.",
      "Pattern formulas are memorised without derivation — 3n + 1 for matchstick squares comes from counting the shared sides.",
    ],
    practice: [
      "Build the matchstick-square pattern (4, 7, 10...) with real sticks; derive 3n + 1 from the picture.",
      "Guess-check-generalise: find the rule for 5, 9, 13, 17 and write it with n.",
    ],
    practiceQuestions: [
      "Q: The nth even number? A: 2n (n = 1 gives 2).",
      "Q: Matchstick squares: sticks for n squares? A: 3n + 1 — first square 4, each new one adds 3.",
    ],
    exercises: [
      "Write the rule for the sequence 2, 5, 8, 11 and find the 10th term.",
      "Express 'a number and its reverse differ by 9 times the digit difference' as a pattern observation.",
    ],
    formulas: [
      "nth even = 2n; nth odd = 2n − 1.",
      "Arithmetic pattern rule: term = first term + (n − 1) × common difference.",
      "Input–output: one input → exactly one output (the seed of functions).",
    ],
    universalFacts: [
      "a + b = b + a compresses infinite arithmetic facts into one algebraic line.",
      "Algebra began as rhetorical word-problems, then shorthand, then symbols (al-Khwarizmi's al-jabr).",
      "Function thinking (input → output) underlies every spreadsheet and app.",
    ],
    examples: [
      "Matchsticks: 1 square 4; 2 squares 7; n squares 3n + 1 — check n = 3: 10 ✓.",
      "Sequence 2, 5, 8, 11: rule 3n − 1; 10th term 29.",
    ],
    examShortTricks: [
      "Derive pattern rules from the PICTURE (shared sides), not from guesswork alone.",
      "Verify any formula at n = 1 and n = 2 before trusting it.",
    ],
    importantStatements: [
      "Algebra is arithmetic with the specific replaced by the general.",
      "A formula checked twice is a formula you can trust.",
    ],
    importantNotes: [
      "When generalising, test the formula on a value you already know — one mismatch exposes the error early.",
    ],
    importantConcepts: [
      "Generalisation: writing a rule true for every case with a variable.",
      "Pattern rule: the formula connecting position n to term value.",
    ],
    importantTasks: [
      "Pattern museum: collect five real growing patterns (tiles, sticks, dots) and write each rule with n.",
    ],
    specialNotes: [
      "Input–output tables with missing entries are function questions in disguise — fill by the rule, not by guessing.",
    ],
    examNotes: [
      "Pattern questions want the rule AND a verification line — n = 1 and n = 2 checks secure the marks.",
    ],
    mcs: [
      {
        question: "Matchstick squares (sharing sides) need:",
        options: ["4n sticks", "3n + 1 sticks", "2n + 2 sticks", "n + 3 sticks"],
        answer: "B",
        explanation: "First square 4; each new square adds 3.",
      },
      {
        question: "The nth even number is:",
        options: ["n + 2", "2n", "2n − 1", "n²"],
        answer: "B",
        explanation: "n = 1 → 2; n = 2 → 4.",
      },
      {
        question: "The rule for 2, 5, 8, 11 is:",
        options: ["3n", "3n − 1", "n + 3", "3n + 2"],
        answer: "B",
        explanation: "n = 1 → 2 ✓; n = 2 → 5 ✓.",
      },
    ],
  },
};
