// Class 6 — Layer 3 enrichment, part 10: mathematics-6 number-system (4) + arithmetic-operations (5)
export default {
  "mathematics-6/number-system/natural-numbers-whole-numbers-integers": {
    confusion: [
      "Students think 0 is not a number — 0 is a whole number (but not a natural number); the two sets differ only by 0.",
      "Negative numbers feel 'less real' — yet −5°C in Jumla and −40 m in a mine are everyday integers; the minus shows position below zero, not smallness.",
    ],
    practice: [
      "Draw a number line from −5 to 5 and place: −4, 0, 3, −1, 2. Mark the greatest and least.",
      "List five real-life uses of negative numbers (temperature, depth, debt, floors below ground, golf scores).",
    ],
    practiceQuestions: [
      "Q: Is 0 natural, whole or both? A: Whole only — natural numbers start at 1.",
      "Q: Arrange −4, 0, 7, −1, 3 in increasing order. A: −4 < −1 < 0 < 3 < 7.",
    ],
    exercises: [
      "Write the successor and predecessor of 999 and of −1.",
      "Which is greater: −7 or −2? Explain using the number line.",
    ],
    formulas: [
      "Set relations: N ⊂ W ⊂ Z (naturals inside wholes inside integers).",
      "Number-line rule: a number is greater than another if it lies to its right: −2 > −5.",
      "Successor = n + 1; predecessor = n − 1.",
    ],
    universalFacts: [
      "Negative numbers were used in ancient India (Brahmagupta, 7th century) as 'debts' centuries before Europe accepted them.",
      "The symbol 0 reached Europe through Arab scholars from Indian mathematics.",
      "Altitude above sea level is positive; the Dead Sea shore lies below sea level — negative altitude.",
    ],
    examples: [
      "Temperature: Kathmandu 18°C, Jumla −5°C — the difference is 18 − (−5) = 23°C.",
      "Lift floors: B2 means two floors below ground — negative floor numbers.",
    ],
    examShortTricks: [
      "For 'which is greater' with negatives, remember: closer to zero = greater.",
      "Sketch the number line before answering ordering questions — visual beats memory.",
    ],
    importantStatements: [
      "Every whole number is an integer; not every integer is a whole number.",
      "On the number line, right side always wins.",
    ],
    importantNotes: [
      "Z (integers) comes from the German 'Zahlen' (numbers) — the letter is convention, not logic.",
    ],
    importantConcepts: [
      "Integer: any whole number with its sign — positive, zero or negative.",
      "Number line: the visual model where position decides order.",
    ],
    importantTasks: [
      "Record five days of maximum/minimum temperature of your district and mark both on a number line.",
    ],
    specialNotes: [
      "Successor/predecessor of negative integers work the same way: successor of −3 is −2 (towards the right).",
    ],
    examNotes: [
      "Set-membership questions (N/W/Z) are answered with the three-set nesting — draw the boxes if unsure.",
    ],
    mcs: [
      {
        question: "Which statement is true?",
        options: ["0 is a natural number", "Every natural number is a whole number", "Whole numbers are bigger than naturals", "Integers exclude negatives"],
        answer: "B",
        explanation: "N ⊂ W ⊂ Z — naturals sit inside wholes.",
      },
      {
        question: "Which is greater?",
        options: ["−7", "−2", "both equal", "cannot compare"],
        answer: "B",
        explanation: "−2 lies to the right of −7 on the number line.",
      },
      {
        question: "The predecessor of −1 is:",
        options: ["0", "−2", "1", "−1"],
        answer: "B",
        explanation: "Predecessor = one step left: −1 − 1 = −2.",
      },
    ],
  },

  "mathematics-6/number-system/even-and-odd-numbers": {
    confusion: [
      "Students think 0 is odd because 'it has nothing' — 0 is even: 0 ÷ 2 leaves no remainder.",
      "Even + odd is assumed even — the sum of an even and an odd is always odd (4 + 3 = 7).",
    ],
    practice: [
      "Test the last digit of ten numbers around you (bus numbers, phone digits) and label each even/odd.",
      "Verify the parity rules with five sums: even+even, odd+odd, even+odd — twice each.",
    ],
    practiceQuestions: [
      "Q: Is 0 even or odd? A: Even — it divides exactly by 2 (0 = 2 × 0).",
      "Q: Odd + odd = ? A: Always even (3 + 5 = 8).",
    ],
    exercises: [
      "Fill even or odd: 248 + 135 = ___ (predict, then check).",
      "Write five consecutive odd numbers starting at 37.",
    ],
    formulas: [
      "Parity sums: even+even = even; odd+odd = even; even+odd = odd.",
      "Parity products: even × anything = even; odd × odd = odd.",
      "Even test: last digit ∈ {0, 2, 4, 6, 8}; odd test: last digit ∈ {1, 3, 5, 7, 9}.",
    ],
    universalFacts: [
      "Pairing proves parity: 7 items cannot fully pair — one always remains, so 7 is odd.",
      "Consecutive even numbers differ by 2: 2, 4, 6, 8...",
      "In binary (computer) numbers, the last bit decides parity — the same last-digit idea.",
    ],
    examples: [
      "47 + 38 = 85 — odd + even = odd ✓ (check the units: 7 + 8 = 15, ends in 5).",
      "Sharing: 10 modi pair into 5 pairs (even); 7 rotis leave one unpaired (odd).",
    ],
    examShortTricks: [
      "Only the last digit decides parity — ignore the rest of the number.",
      "Use parity to sanity-check big sums before computing: two odds must give an even answer.",
    ],
    importantStatements: [
      "The last digit is the parity judge.",
      "Two odds always marry into an even.",
    ],
    importantNotes: [
      "Parity checks catch copying errors in exams faster than recomputing — use them as a free second method.",
    ],
    importantConcepts: [
      "Even number: divisible by 2 with no remainder.",
      "Parity: the even/odd property of a number.",
    ],
    importantTasks: [
      "Play the parity game: partner names any two numbers, you predict the parity of the sum before computing.",
    ],
    specialNotes: [
      "Negative integers keep parity: −4 is even, −7 is odd — parity ignores sign.",
    ],
    examNotes: [
      "Prediction questions (odd + odd = ?) expect the rule, not one example — state the rule, then verify.",
    ],
    mcs: [
      {
        question: "0 is:",
        options: ["odd", "even", "neither", "both"],
        answer: "B",
        explanation: "0 ÷ 2 = 0 with no remainder — even.",
      },
      {
        question: "Odd + odd =",
        options: ["always odd", "always even", "sometimes odd", "always zero"],
        answer: "B",
        explanation: "3 + 5 = 8; two odds pair into an even.",
      },
      {
        question: "Which is odd?",
        options: ["248", "106", "345", "912"],
        answer: "C",
        explanation: "Only the last digit matters: 5 is odd.",
      },
    ],
  },

  "mathematics-6/number-system/prime-and-composite-numbers": {
    confusion: [
      "Students call 1 prime — 1 has exactly one factor, so it is neither prime nor composite.",
      "All odd numbers are assumed prime — 9 = 3 × 3, 15 = 3 × 5, 21 = 3 × 7 are odd composites.",
    ],
    practice: [
      "Sieve the numbers 1–50: cross multiples of 2, 3, 5, 7 and list the 15 primes that survive.",
      "Test five numbers for primality using primes up to their square roots.",
    ],
    practiceQuestions: [
      "Q: Why is 2 the only even prime? A: Any other even number has 2 as an extra factor, making it composite.",
      "Q: Is 97 prime? A: Yes — test primes ≤ √97 ≈ 9.8 (2, 3, 5, 7); none divide 97.",
    ],
    exercises: [
      "List all prime numbers between 40 and 60.",
      "Factorise 91 completely and state whether it is prime or composite.",
    ],
    formulas: [
      "Primality test: try dividing n by every prime p ≤ √n; if none divides, n is prime.",
      "Count of primes below 100: 25 (2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97).",
    ],
    universalFacts: [
      "Eratosthenes (Greek, c. 240 BCE) invented the sieve still used in classrooms.",
      "The largest known primes are Mersenne primes — found by computers with millions of digits.",
      "Primes are the 'atoms' of numbers: every integer > 1 factors uniquely into primes ( Fundamental theorem of arithmetic).",
    ],
    examples: [
      "91 = 7 × 13 → composite, despite looking prime.",
      "97: √97 ≈ 9.8, test 2, 3, 5, 7 → no divisor → prime.",
    ],
    examShortTricks: [
      "√n shortcut: for n < 121, testing only 2, 3, 5, 7 is enough.",
      "Memorise the first ten primes — most class-6 questions live inside them.",
    ],
    importantStatements: [
      "A prime has exactly two factors: 1 and itself.",
      "1 is a citizen of neither country — neither prime nor composite.",
    ],
    importantNotes: [
      "Unique prime factorisation is the reason HCF and LCM methods work — remember the connection.",
    ],
    importantConcepts: [
      "Prime number: exactly two factors.",
      "Sieve of Eratosthenes: crossing out multiples to expose primes.",
    ],
    importantTasks: [
      "Build a 1–100 sieve chart for the classroom wall and colour the 25 primes.",
    ],
    specialNotes: [
      "Twin primes (3,5), (5,7), (11,13) differ by 2 — a favourite bonus question.",
    ],
    examNotes: [
      "Primality answers must show the tested divisors — '97 is prime' without the √n check earns half marks.",
    ],
    mcs: [
      {
        question: "Which is neither prime nor composite?",
        options: ["0", "1", "2", "9"],
        answer: "B",
        explanation: "1 has exactly one factor.",
      },
      {
        question: "The only even prime is:",
        options: ["0", "2", "4", "all evens"],
        answer: "B",
        explanation: "Every other even number has 2 as an extra factor.",
      },
      {
        question: "91 is:",
        options: ["prime", "composite (7 × 13)", "neither", "a perfect square"],
        answer: "B",
        explanation: "91 = 7 × 13 — two primes, so composite.",
      },
    ],
  },

  "mathematics-6/number-system/factors-and-multiples": {
    confusion: [
      "Factors and multiples swap roles: factors of 12 are few and end at 12; multiples of 12 are endless and start at 12.",
      "Students stop hunting factors before √n and miss pairs like 6 × 6 in 36.",
    ],
    practice: [
      "Find all factors of 24, 36 and 48 by pairing up to √n.",
      "List the first six multiples of 7 and of 9; circle the common ones.",
    ],
    practiceQuestions: [
      "Q: How many factors does 36 have? A: Nine — 1, 2, 3, 4, 6, 9, 12, 18, 36 (odd count because 36 = 6²).",
      "Q: Divisibility of 471 by 3? A: Digit sum 4+7+1 = 12, divisible by 3 → yes.",
    ],
    exercises: [
      "Find all factors of 60 and write them as factor pairs.",
      "Use divisibility rules to test 2,340 for 2, 3, 5, 9, 10.",
    ],
    formulas: [
      "Factor pairing: a × b = n → both a and b are factors; hunt pairs with a ≤ √n.",
      "Divisibility rules: 2 (last digit even), 3/9 (digit sum), 5 (ends 0/5), 10 (ends 0).",
      "Perfect squares have an odd number of factors.",
    ],
    universalFacts: [
      "Every number is its own largest factor and its own smallest (non-zero) multiple.",
      "HCF (greatest common factor) and LCM (least common multiple) both grow from this topic.",
      "A number with exactly two factors is prime — the factor list is the primality test.",
    ],
    examples: [
      "Factors of 60: 1×60, 2×30, 3×20, 4×15, 5×12, 6×10 → twelve factors.",
      "Digit-sum test: 2,340 → 2+3+4+0 = 9 → divisible by 3 and 9; ends in 0 → divisible by 2, 5, 10.",
    ],
    examShortTricks: [
      "Stop the factor hunt at √n — pairs mirror after that point.",
      "Digit-sum once tests 3 and 9 together: if the sum divides by 9, both pass.",
    ],
    importantStatements: [
      "Factors close the door at √n; multiples never close it.",
      "The digit sum is the mirror of division by 3 and 9.",
    ],
    importantNotes: [
      "Write factors in pairs, smallest-first — the missing-pair error disappears.",
    ],
    importantConcepts: [
      "Factor: a number that divides n exactly.",
      "Multiple: the product of n and any whole number.",
    ],
    importantTasks: [
      "Make a factor-multiple poster for your birth date's number: all factors, first ten multiples, prime or not.",
    ],
    specialNotes: [
      "1 is a factor of every number; every number is a factor of itself — the two boundary facts.",
    ],
    examNotes: [
      "Factor-list questions are marked on completeness — a missed pair costs more than a wrong extra.",
    ],
    mcs: [
      {
        question: "How many factors does 36 have?",
        options: ["6", "8", "9", "12"],
        answer: "C",
        explanation: "1, 2, 3, 4, 6, 9, 12, 18, 36 — nine (36 = 6²).",
      },
      {
        question: "Which divides 471 exactly?",
        options: ["2", "3", "5", "10"],
        answer: "B",
        explanation: "Digit sum 12 is divisible by 3; 471 is odd and doesn't end in 0/5.",
      },
      {
        question: "The smallest multiple of 7 greater than 30 is:",
        options: ["35", "28", "42", "49"],
        answer: "A",
        explanation: "7 × 5 = 35 is the first multiple above 30.",
      },
    ],
  },

  "mathematics-6/arithmetic-operations/addition-subtraction-with-regrouping": {
    confusion: [
      "Students add the carry to the wrong column — the carry always joins the NEXT left column, not the current one.",
      "Borrowing across zeros (5000 − 1234) is skipped: 5000 must be regrouped as 4 thousands, 9 hundreds, 9 tens, 10 ones.",
    ],
    practice: [
      "Compute five 4-digit additions with carrying and check each by subtraction.",
      "Compute 5000 − 1234, 8005 − 2999 — two zero-heavy subtractions — and check by addition.",
    ],
    practiceQuestions: [
      "Q: 3,856 + 2,978 = ? A: 6,834 (carries: 1, 1, 1 across ones–tens–hundreds).",
      "Q: Check 6,834 − 2,978. A: Should return 3,856 — addition and subtraction undo each other.",
    ],
    exercises: [
      "Compute: 4,567 + 3,885 and 9,002 − 4,678. Check both by inverse operations.",
      "A farmer earns Rs 12,450 from paddy and Rs 8,760 from maize, then spends Rs 5,285 on fertiliser. Find the balance.",
    ],
    formulas: [
      "Column algorithm: work ones → tens → hundreds → thousands; carry when a column exceeds 9; borrow from the next left column when the top digit is smaller.",
      "Inverse check: sum − addend = other addend; difference + subtrahend = minuend.",
    ],
    universalFacts: [
      "Estimation before computation catches digit-shifts: 3,856 + 2,978 must be near 7,000.",
      "The word 'regroup' replaces the older 'carry/borrow' — both mean the same place-value exchange.",
      "10 ones = 1 ten; 10 tens = 1 hundred — every carry/borrow is this exchange.",
    ],
    examples: [
      "3,856 + 2,978: ones 6+8=14 → 4 carry 1; tens 5+7+1=13 → 3 carry 1; hundreds 8+9+1=18 → 8 carry 1; thousands 3+2+1=6 → 6,834.",
      "Shopkeeper: income 21,210 − expense 5,285 = Rs 15,925 remaining.",
    ],
    examShortTricks: [
      "Estimate first to the nearest thousand; a wild answer means a column slipped.",
      "Always check subtraction by adding back — it takes ten seconds and saves full marks.",
    ],
    importantStatements: [
      "Place value is the engine; regrouping is its gear change.",
      "Every subtraction can be checked by one addition.",
    ],
    importantNotes: [
      "Write carries small above the column — loose carries cause repeated errors in multi-step problems.",
    ],
    importantConcepts: [
      "Regrouping: exchanging 10 of one place for 1 of the next.",
      "Inverse operation: the check that undoes a computation.",
    ],
    importantTasks: [
      "Audit a shop's daily book: five income and five expense entries; compute the closing balance with checks.",
    ],
    specialNotes: [
      "Zeros in the minuend (5000) need chained borrowing — practise this pattern until automatic.",
    ],
    examNotes: [
      "Word problems with regrouping expect the computation AND a sentence answer with units (Rs).",
    ],
    mcs: [
      {
        question: "3,856 + 2,978 =",
        options: ["6,734", "6,834", "5,834", "6,934"],
        answer: "B",
        explanation: "Column addition with three carries gives 6,834.",
      },
      {
        question: "5000 − 1234 =",
        options: ["3,766", "3,866", "3,776", "4,766"],
        answer: "A",
        explanation: "Chained borrowing across zeros gives 3,766.",
      },
      {
        question: "The quick way to catch a wrong column is:",
        options: ["recompute twice", "estimate first", "use a calculator", "add zeros"],
        answer: "B",
        explanation: "Estimation flags wild answers instantly.",
      },
    ],
  },

  "mathematics-6/arithmetic-operations/multiplication-and-division": {
    confusion: [
      "Students forget the place-shift in multi-digit multiplication: 234 × 56 needs 234×6 and 234×50, the second row shifted one place left.",
      "Remainder confusion: the remainder must always be smaller than the divisor — 527 ÷ 9 gives remainder 5, not 9+.",
    ],
    practice: [
      "Compute 234 × 56 by the split method (×6 and ×50) and by column form; compare.",
      "Long-divide 527 ÷ 9 and 504 ÷ 8; verify each with divisor × quotient + remainder.",
    ],
    practiceQuestions: [
      "Q: 37 × 24 = ? A: 888 (37×20 = 740; 37×4 = 148; sum 888).",
      "Q: 527 ÷ 9 = ? A: 58 remainder 5 (9 × 58 = 522; 527 − 522 = 5).",
    ],
    exercises: [
      "Compute 456 × 25 using ×100 ÷ 4 and check by column form.",
      "Divide 738 by 6 with long division and write the check equation.",
    ],
    formulas: [
      "Distributive split: a × (b + c) = a×b + a×c — the engine of mental and column multiplication.",
      "Division check: divisor × quotient + remainder = dividend.",
      "Remainder law: 0 ≤ remainder < divisor.",
    ],
    universalFacts: [
      "×25 = ×100 ÷ 4 — a workshop trick used by cashiers and carpenters.",
      "Long division's cycle is divide → multiply → subtract → bring down, repeated per digit.",
      "Division by 1 and by the number itself are the two boundary facts: n ÷ 1 = n; n ÷ n = 1.",
    ],
    examples: [
      "234 × 56 = 234×6 (1,404) + 234×50 (11,700) = 13,104.",
      "504 ÷ 8 = 63 because 8 × 63 = 504 — exact, no remainder.",
    ],
    examShortTricks: [
      "×25 and ×50 shortcuts (×100 ÷ 4; ×100 ÷ 2) beat long columns in mental rounds.",
      "After long division, run the check equation before moving on — it costs one multiplication.",
    ],
    importantStatements: [
      "Multiplication repeats addition; division undoes it.",
      "A remainder can never outgrow its divisor.",
    ],
    importantNotes: [
      "In word problems, decide whether the remainder is ignored, rounded up or shared — the context decides (buses needed: round up).",
    ],
    importantConcepts: [
      "Distributive property: multiplying a sum by splitting it.",
      "Quotient and remainder: the two outputs of division.",
    ],
    importantTasks: [
      "Cost a class trip: 45 students × Rs 175 each, then divide the total by 5 share-holders to check.",
    ],
    specialNotes: [
      "Zeros in quotients (408 ÷ 4 = 102) are the standard slip — hold the place with 0.",
    ],
    examNotes: [
      "Division answers must include quotient AND remainder when asked — a bare quotient loses the remainder mark.",
    ],
    mcs: [
      {
        question: "234 × 56 =",
        options: ["12,104", "13,104", "13,144", "12,944"],
        answer: "B",
        explanation: "234×6 + 234×50 = 1,404 + 11,700 = 13,104.",
      },
      {
        question: "527 ÷ 9 =",
        options: ["58 r 5", "58 r 6", "59 r 2", "57 r 14"],
        answer: "A",
        explanation: "9 × 58 = 522; remainder 5 (< 9).",
      },
      {
        question: "456 × 25 is quickest as:",
        options: ["456 × 25 column", "456 × 100 ÷ 4", "456 × 20 + 456 × 5 only", "456 × 24 + 456"],
        answer: "B",
        explanation: "×25 = ×100 ÷ 4 = 45,600 ÷ 4 = 11,400.",
      },
    ],
  },

  "mathematics-6/arithmetic-operations/bodmas-pemdas-order-of-operations": {
    confusion: [
      "Students compute strictly left to right: 12 + 8 × 3 read as (12+8)×3 = 60 — BODMAS fixes it: 12 + 24 = 36.",
      "Equal-rank operations are given priority over each other: 16 ÷ 4 × 2 must go left to right = 8, not 16 ÷ 8 = 2.",
    ],
    practice: [
      "Evaluate ten mixed expressions, writing B over M over A over S as you go.",
      "Insert brackets to make three false equations true: 12 + 8 × 3 = 60 → (12 + 8) × 3.",
    ],
    practiceQuestions: [
      "Q: 12 + 8 × 3 − 4 ÷ 2 = ? A: 12 + 24 − 2 = 34.",
      "Q: 20 of ½ + 5 = ? A: 'of' = multiply → 10 + 5 = 15.",
    ],
    exercises: [
      "Evaluate: 48 ÷ 6 × 2 + 3²  (treat 3² as an order) and (48 ÷ 6) × (2 + 3) — compare.",
      "Insert brackets: 10 − 4 + 3 = 3.",
    ],
    formulas: [
      "BODMAS: Brackets → Of/Orders → Division & Multiplication (left to right) → Addition & Subtraction (left to right).",
      "PEMDAS is the same ladder with American names.",
      "Bracket power: brackets override every other rule.",
    ],
    universalFacts: [
      "The order of operations is a worldwide convention so every calculator and country agrees.",
      "'Of' (fraction multiplication, e.g. 'half of 20') ranks with orders in the Nepali BODMAS form.",
      "Nested brackets are worked from the innermost outward.",
    ],
    examples: [
      "16 ÷ 4 × 2 = 4 × 2 = 8 (left to right within equal rank).",
      "10 − 4 + 3 = 6 + 3 = 9 (subtraction and addition share rank).",
    ],
    examShortTricks: [
      "Write the BODMAS letters over the expression and tick each layer as done — visual discipline.",
      "Equal-rank pairs go strictly left to right; say it aloud while computing.",
    ],
    importantStatements: [
      "Multiplication before addition — always.",
      "Brackets shout louder than any other rule.",
    ],
    importantNotes: [
      "In word problems, translate the story into one expression and let BODMAS do the ordering — do not pre-add.",
    ],
    importantConcepts: [
      "Order of operations: the agreed priority ladder of arithmetic.",
      "Equal rank: operations processed left to right at the same tier.",
    ],
    importantTasks: [
      "BODMAS relay: teams get one expression each; first correct answer with shown layers wins.",
    ],
    specialNotes: [
      "Fraction 'of' questions (⅓ of 90) are BODMAS questions in disguise — multiply at the Orders tier.",
    ],
    examNotes: [
      "Show each tier's result in steps — marks are given for correct ordering, not just the final number.",
    ],
    mcs: [
      {
        question: "12 + 8 × 3 − 4 ÷ 2 =",
        options: ["34", "60", "28", "38"],
        answer: "A",
        explanation: "12 + 24 − 2 = 34 under BODMAS.",
      },
      {
        question: "16 ÷ 4 × 2 =",
        options: ["2", "8", "32", "4"],
        answer: "B",
        explanation: "Equal rank: left to right → 4 × 2 = 8.",
      },
      {
        question: "(12 + 8) × 3 − 4 =",
        options: ["56", "44", "36", "60"],
        answer: "A",
        explanation: "Brackets first: 20 × 3 − 4 = 56.",
      },
    ],
  },

  "mathematics-6/arithmetic-operations/word-problems-with-operations": {
    confusion: [
      "Students grab numbers and compute before understanding — the four-step method (given → operation → compute → sentence) prevents it.",
      "Multi-step problems are attempted in one jump — chain operations in story order instead.",
    ],
    practice: [
      "Solve five word problems using the four steps, writing the number sentence before computing.",
      "Circle the signal words in ten problems and name each implied operation.",
    ],
    practiceQuestions: [
      "Q: A shopkeeper buys 12 packets at Rs 45 and sells at Rs 50. Profit? A: Profit per packet 50−45 = Rs 5; total 12 × 5 = Rs 60.",
      "Q: A bus has 54 passengers; 18 get off, 11 get on. Now? A: 54 − 18 + 11 = 47.",
    ],
    exercises: [
      "Translate into a number sentence: 'Three friends share Rs 450 equally.' Then solve.",
      "Two-step: A tank holds 250 L; 40 L is used daily for 3 days, then 85 L added. Find the water left.",
    ],
    formulas: [
      "Signal-word map: total/sum/altogether → +; left/remaining/difference → −; times/each group/per → ×; share/equal parts → ÷.",
      "Four steps: 1) list givens 2) choose operations 3) compute 4) sentence answer with units.",
    ],
    universalFacts: [
      "Units decide realism: people cannot be 8.5 — a fractional answer flags a misread.",
      "Reading the problem twice before computing is the single highest-yield habit.",
      "Nepali bazaar problems (buying, selling, profit) are the standard exam genre.",
    ],
    examples: [
      "Profit chain: cost 12 × 45 = Rs 540; sales 12 × 50 = Rs 600; profit = Rs 60 — two multiplications and one subtraction, in order.",
      "Tank: 250 − (3 × 40) + 85 = 250 − 120 + 85 = 215 L — follow the story's timeline.",
    ],
    examShortTricks: [
      "Write the number sentence first; computing without it hides logic errors.",
      "Finish every answer with units and a sentence — Rs 60 profit, not just 60.",
    ],
    importantStatements: [
      "A word problem is a story wearing a number costume.",
      "Signal words are the story's signposts.",
    ],
    importantNotes: [
      "When two answers are possible (share or remainder?), the question's wording picks one — read the last line carefully.",
    ],
    importantConcepts: [
      "Number sentence: the equation form of a word problem.",
      "Multi-step problem: a chain of operations in story order.",
    ],
    importantTasks: [
      "Write three original word problems from your family's market trip and exchange with a partner to solve.",
    ],
    specialNotes: [
      "Round-up rule: when a remainder means 'not enough', round the quotient UP (buses, boats, packets).",
    ],
    examNotes: [
      "Marks split across setup, computation and sentence — a correct number with no units still loses a mark.",
    ],
    mcs: [
      {
        question: "'Altogether' signals:",
        options: ["subtraction", "addition", "division", "multiplication"],
        answer: "B",
        explanation: "Altogether/total/sum point to addition.",
      },
      {
        question: "12 packets bought at Rs 45, sold at Rs 50 → profit:",
        options: ["Rs 5", "Rs 60", "Rs 45", "Rs 600"],
        answer: "B",
        explanation: "(50−45) × 12 = Rs 60.",
      },
      {
        question: "54 − 18 + 11 passengers =",
        options: ["37", "47", "61", "25"],
        answer: "B",
        explanation: "Story order: 54−18 = 36; 36+11 = 47.",
      },
    ],
  },

  "mathematics-6/arithmetic-operations/mental-arithmetic-strategies": {
    confusion: [
      "Mental maths is seen as speed tricks only — each strategy is a property of numbers (compensation, distribution) with a reason.",
      "×9 = ×10 − number is misapplied to ×19 — the trick needs the right anchor (×20 − number for ×19).",
    ],
    practice: [
      "Compute 197 + 256, 63 × 5, 84 − 39 mentally; write which strategy each used.",
      "Race: two methods for five products (×5, ×9, ×25, ×50, ×11) — compare speed and accuracy.",
    ],
    practiceQuestions: [
      "Q: 298 + 457 mentally? A: (300 + 457) − 2 = 755 — compensation.",
      "Q: 34 × 9 mentally? A: 340 − 34 = 306.",
    ],
    exercises: [
      "Use decomposition: 47 + 38, 83 − 47.",
      "Use ×25 trick: 28 × 25; use ×5 trick: 46 × 5.",
    ],
    formulas: [
      "Compensation: round one number, compute, correct the difference.",
      "Decomposition: split by place value — 47 + 38 = (40+30) + (7+8).",
      "Multiplier tricks: ×5 = ×10 ÷ 2; ×9 = ×10 − n; ×25 = ×100 ÷ 4; ×11 = ×10 + n.",
    ],
    universalFacts: [
      "Shopkeepers mentally round prices to nearest rupees and adjust — compensation in daily trade.",
      "Compatible numbers (25 + 75) make round totals — spotting them is the first mental step.",
      "Mental strategies reduce writing, not thinking — show the strategy name in exams.",
    ],
    examples: [
      "84 − 39 = 84 − 40 + 1 = 45 — compensation in subtraction.",
      "28 × 25 = 2,800 ÷ 4 = 700 — the ×25 shortcut.",
    ],
    examShortTricks: [
      "Name the strategy next to your mental answer — it is often a marked requirement.",
      "×5 = ×10 ÷ 2 works for any number, odd or even; halve after multiplying by 10.",
    ],
    importantStatements: [
      "Mental maths is number properties worn as speed.",
      "Round, compute, correct — the compensation trio.",
    ],
    importantNotes: [
      "Verify mental answers with a different strategy — same answer twice from different routes is strong evidence.",
    ],
    importantConcepts: [
      "Compensation: adjusting after rounding to an easy number.",
      "Compatible numbers: pairs that make round totals (25+75).",
    ],
    importantTasks: [
      "Daily 2-minute mental drill: five sums using a named strategy each; log accuracy for two weeks.",
    ],
    specialNotes: [
      "×11 trick: 34 × 11 = 340 + 34 = 374 — split the digits for two-digit numbers (3_4 → 374 works for digit sums < 10).",
    ],
    examNotes: [
      "Mental-strategy questions award marks for the named route, not only the result — show the trick.",
    ],
    mcs: [
      {
        question: "298 + 457 =",
        options: ["745", "755", "765", "655"],
        answer: "B",
        explanation: "300 + 457 − 2 = 755 (compensation).",
      },
      {
        question: "34 × 9 =",
        options: ["306", "296", "316", "276"],
        answer: "A",
        explanation: "×10 − number: 340 − 34 = 306.",
      },
      {
        question: "46 × 5 is quickest as:",
        options: ["46 × 5 column", "460 ÷ 2", "46 × 10 − 46", "40 × 5 + 6"],
        answer: "B",
        explanation: "×5 = ×10 ÷ 2 = 230.",
      },
    ],
  },
};
