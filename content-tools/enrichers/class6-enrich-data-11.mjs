// Class 6 — Layer 3 enrichment, part 11: mathematics-6 fractions-decimals (5) + ratio-proportion (4)
export default {
  "mathematics-6/fractions-decimals/proper-improper-and-mixed-fractions": {
    confusion: [
      "Students call 7/4 'bigger than 1 so wrong' — improper fractions are valid; they simply equal mixed numbers (7/4 = 1¾).",
      "Equivalent fractions are treated as different amounts — 1/2 and 2/4 are the same quantity in different names.",
    ],
    practice: [
      "Convert five improper fractions to mixed numbers and back (7/4, 11/3, 9/2, 17/5, 23/6).",
      "Reduce six fractions to simplest form using the HCF (18/24, 20/30, 16/40, 45/60, 12/18, 36/48).",
    ],
    practiceQuestions: [
      "Q: Convert 7/4 to a mixed number. A: 7 ÷ 4 = 1 remainder 3 → 1¾.",
      "Q: Simplify 18/24. A: HCF(18,24) = 6 → 18÷6/24÷6 = 3/4.",
    ],
    exercises: [
      "Classify: 3/8, 9/8, 2½, 5/5, 11/12 — proper, improper or mixed?",
      "Write two equivalent fractions for 3/5 and shade diagrams to prove it.",
    ],
    formulas: [
      "Improper → mixed: divide numerator by denominator; quotient = whole, remainder = new numerator.",
      "Mixed → improper: whole × denominator + numerator over denominator (1¾ = 7/4).",
      "Simplest form: divide both parts by their HCF.",
    ],
    universalFacts: [
      "A proper fraction is always less than 1; an improper fraction is 1 or more.",
      "Equivalent fractions multiply or divide top and bottom by the SAME number — never one only.",
      "The dahi-pot model: 4 cups = 1 pot; eating 3 cups = ¾ pot; a whole second pot makes 7/4 = 1¾ pots.",
    ],
    examples: [
      "11/3 = 3⅔ (3 × 3 = 9; remainder 2).",
      "45/60 → HCF 15 → 3/4 — the largest common divisor finishes in one step.",
    ],
    examShortTricks: [
      "Simplest-form questions: find the HCF first; one division beats repeated small ones.",
      "Mixed → improper: (whole × bottom) + top, all over bottom — say it as a chant.",
    ],
    importantStatements: [
      "Improper is not wrong — it is whole plus part.",
      "Equivalent fractions are one amount wearing many names.",
    ],
    importantNotes: [
      "Always finish fraction answers in simplest form — unmatched simplification loses the final mark.",
    ],
    importantConcepts: [
      "Proper/improper/mixed: the three fraction forms.",
      "HCF reduction: dividing by the greatest common factor.",
    ],
    importantTasks: [
      "Cook a double batch: write a recipe with mixed-number quantities and convert every one to improper for scaling.",
    ],
    specialNotes: [
      "Zero numerator: 0/5 = 0; zero denominator is undefined — never write it.",
    ],
    examNotes: [
      "Conversion questions want BOTH forms shown when asked 'express as' — give the mixed and the improper.",
    ],
    mcs: [
      {
        question: "7/4 as a mixed number is:",
        options: ["1¾", "1¼", "2¾", "1½"],
        answer: "A",
        explanation: "7 ÷ 4 = 1 remainder 3.",
      },
      {
        question: "18/24 in simplest form is:",
        options: ["2/3", "3/4", "9/12", "6/8"],
        answer: "B",
        explanation: "Divide both by HCF 6.",
      },
      {
        question: "Which is a proper fraction?",
        options: ["9/8", "5/5", "3/8", "2½"],
        answer: "C",
        explanation: "Proper: numerator < denominator.",
      },
    ],
  },

  "mathematics-6/fractions-decimals/adding-and-subtracting-fractions": {
    confusion: [
      "Students add numerators AND denominators: 1/4 + 1/6 = 2/10 is wrong — denominators are unified (via LCM), not added.",
      "Mixed-number subtraction skips regrouping: 3¼ − 1¾ needs borrowing 1 = 4/4.",
    ],
    practice: [
      "Add and subtract six unlike-denominator pairs by LCM conversion (1/4+1/6, 2/3+1/5, 3/4−1/8, ...).",
      "Add three mixed numbers with regrouping: 2½ + 1¾ + 1⅓.",
    ],
    practiceQuestions: [
      "Q: 1/4 + 1/6 = ? A: LCM 12 → 3/12 + 2/12 = 5/12.",
      "Q: 3¼ − 1¾ = ? A: Borrow: 2 5/4 − 1¾ = 1½.",
    ],
    exercises: [
      "Compute: 2/5 + 1/3 and 5/9 − 1/6; reduce each answer.",
      "Ram eats 2/5 of a sel-roti, Hari eats 1/3. How much is left?",
    ],
    formulas: [
      "Like denominators: add/subtract numerators only; denominator unchanged.",
      "Unlike denominators: convert both with the LCM, then operate on numerators.",
      "Mixed regrouping: borrow 1 = denominator/denominator (1 = 4/4).",
    ],
    universalFacts: [
      "The LCM of the denominators is the smallest common 'piece size' both fractions can speak.",
      "Fraction answers must finish in simplest form — an unreduced answer is half-answered.",
      "Adding denominators would change the piece size — that is why it is forbidden.",
    ],
    examples: [
      "2/5 + 1/3: LCM 15 → 6/15 + 5/15 = 11/15; leftover 4/15.",
      "2½ + 1¾ = 2 2/4 + 1 3/4 = 3 5/4 = 4¼ — regroup five quarters into one whole and a quarter.",
    ],
    examShortTricks: [
      "Find the LCM of denominators before touching numerators — order saves half the errors.",
      "Check every final answer for reducibility; 5/10 is not finished until 1/2.",
    ],
    importantStatements: [
      "Denominators unify; numerators operate.",
      "Borrowing 1 in fractions means denominator over denominator.",
    ],
    importantNotes: [
      "In word problems, ask 'same size pieces?' before adding — different piece sizes (denominators) must be equalised first.",
    ],
    importantConcepts: [
      "LCM conversion: rewriting fractions with the least common denominator.",
      "Regrouping in fractions: exchanging a whole for denominator-many parts.",
    ],
    importantTasks: [
      "Split a pizza: plan three toppings covering ½, ⅓ and ⅙; find the uncovered fraction.",
    ],
    specialNotes: [
      "When one denominator divides the other (1/4 + 1/8), the LCM is simply the larger one — no full LCM work needed.",
    ],
    examNotes: [
      "Show the LCM conversion step — skipping it hides your method and loses process marks.",
    ],
    mcs: [
      {
        question: "1/4 + 1/6 =",
        options: ["2/10", "5/12", "1/10", "2/24"],
        answer: "B",
        explanation: "LCM 12: 3/12 + 2/12 = 5/12.",
      },
      {
        question: "3¼ − 1¾ =",
        options: ["2½", "1½", "1¼", "2¼"],
        answer: "B",
        explanation: "Borrow 1 = 4/4 → 2 5/4 − 1¾ = 1½.",
      },
      {
        question: "2/5 + 1/3 leaves how much of the whole?",
        options: ["4/15", "2/15", "1/3", "1/5"],
        answer: "A",
        explanation: "Sum = 11/15; whole − sum = 4/15.",
      },
    ],
  },

  "mathematics-6/fractions-decimals/decimal-representation": {
    confusion: [
      "Students think 0.5 and 0.50 differ — trailing zeros after the point change nothing (0.5 = 0.50 = 0.500).",
      "Comparing decimals digit by digit from the left end fails — align the decimal POINTS first, then compare place by place.",
    ],
    practice: [
      "Write five decimals in words and five words as decimals (tenths to thousandths).",
      "Order six decimals: 0.7, 0.68, 0.702, 0.5, 0.75, 0.07 — after aligning points.",
    ],
    practiceQuestions: [
      "Q: Compare 0.508 and 0.48. A: Align: 0.508 vs 0.480 → tenths 5 > 4 → 0.508 > 0.48.",
      "Q: What is 0.308 in words? A: Three hundred eight thousandths.",
    ],
    exercises: [
      "Write as decimals: 7/10, 25/100, 308/1000, 5/1000.",
      "Rs 25.50 — name the rupees and the paisa as decimal parts.",
    ],
    formulas: [
      "Place values after the point: tenths (1/10), hundredths (1/100), thousandths (1/1000).",
      "Trailing-zero rule: appending zeros after the decimal point does not change value.",
      "Comparison: align points, fill zeros, compare digit by digit from left.",
    ],
    universalFacts: [
      "Money is the daily decimal: Rs 25.50 = 25 rupees + 50 paisa (50/100 rupee).",
      "Each step right of the point divides by 10; each step left of the point multiplies by 10.",
      "Measurement (1.75 m, 2.5 kg) and temperature readings are decimals in daily use.",
    ],
    examples: [
      "0.7 = 7/10; 0.70 = 70/100 = 7/10 — same amount, different names.",
      "Order check: 0.702 > 0.7 > 0.68 (fill zeros: 0.702, 0.700, 0.680).",
    ],
    examShortTricks: [
      "Draw the point-alignment before any comparison — never compare digit counts.",
      "To read a decimal, name the last place (thousandths) and read all digits as one number.",
    ],
    importantStatements: [
      "Trailing zeros are free; the point is the anchor.",
      "Align the points, then the digits line up honestly.",
    ],
    importantNotes: [
      "In money problems keep two decimal places — 25.5 rupees should be written Rs 25.50.",
    ],
    importantConcepts: [
      "Decimal place value: the extending place-value system past the point.",
      "Equivalent decimals: decimals equal in value with different zeros.",
    ],
    importantTasks: [
      "Record five shop prices and five lengths this week; write each in words and as a decimal.",
    ],
    specialNotes: [
      "0.07 has value 7 hundredths — the zero between point and 7 is a place-holder, not 'nothing'.",
    ],
    examNotes: [
      "Ordering questions expect the aligned working shown — marks live in the alignment step.",
    ],
    mcs: [
      {
        question: "0.50 is equal to:",
        options: ["0.5", "0.05", "5.0", "0.5001"],
        answer: "A",
        explanation: "Trailing zeros after the point don't change value.",
      },
      {
        question: "Which is greatest: 0.68, 0.7, 0.702?",
        options: ["0.68", "0.7", "0.702", "all equal"],
        answer: "C",
        explanation: "Aligned: 0.702 > 0.700 > 0.680.",
      },
      {
        question: "0.308 means:",
        options: ["308 tenths", "308 hundredths", "308 thousandths", "3.08"],
        answer: "C",
        explanation: "Three decimal places = thousandths.",
      },
    ],
  },

  "mathematics-6/fractions-decimals/conversion-between-fractions-and-decimals": {
    confusion: [
      "Students divide top by bottom incorrectly (3/8 → 3 ÷ 8 = 0.375 needs careful long division; many stop at 0.37).",
      "Recurring decimals are written as if they terminate: 1/3 ≠ 0.3 — it is 0.333... (repeating).",
    ],
    practice: [
      "Convert eight fractions to decimals by division (3/8, 5/6, 7/20, 22/25, 1/3, 5/8, 9/40, 7/16).",
      "Convert six decimals to fractions and reduce (0.45, 0.125, 0.6, 0.05, 0.875, 0.88).",
    ],
    practiceQuestions: [
      "Q: 22/25 as a decimal? A: Scale to hundredths: 88/100 = 0.88.",
      "Q: 0.125 as a fraction? A: 125/1000 = 1/8 (divide by HCF 125).",
    ],
    exercises: [
      "Convert: 3/5, 7/8, 9/20 to decimals; 0.75, 0.04, 0.375 to fractions.",
      "State which terminate: 1/4, 1/7, 5/8, 3/11 — and why.",
    ],
    formulas: [
      "Fraction → decimal: divide numerator by denominator; or scale denominator to 10/100/1000.",
      "Decimal → fraction: read the last place as denominator, then reduce by the HCF.",
      "Termination rule: denominators made only of 2s and 5s terminate; others repeat.",
    ],
    universalFacts: [
      "Memory table: 1/2 = 0.5, 1/4 = 0.25, 3/4 = 0.75, 1/5 = 0.2, 1/8 = 0.125, 1/10 = 0.1, 1/20 = 0.05.",
      "Money makes hundredths natural: 25 paisa = Rs 0.25.",
      "⅓ = 0.333... never ends — the bar or dots show the repetition.",
    ],
    examples: [
      "3/5 = 6/10 = 0.6 — scaling beats division here.",
      "7/8 = 0.875 (terminates: 8 = 2³); 1/7 = 0.142857... (repeats).",
    ],
    examShortTricks: [
      "Try scaling to 100 first (×4, ×5, ×20 multipliers) — division is the slower route.",
      "Check the denominator's prime factors for 2s and 5s to predict termination instantly.",
    ],
    importantStatements: [
      "Divide to go fraction → decimal; read the place to come back.",
      "Only 2s and 5s in the denominator let a decimal stop.",
    ],
    importantNotes: [
      "Reduce every decimal-converted fraction — 0.45 = 45/100 is unfinished until 9/20.",
    ],
    importantConcepts: [
      "Terminating decimal: ends after finite places.",
      "Recurring decimal: a digit pattern repeats forever.",
    ],
    importantTasks: [
      "Make a fraction–decimal wall chart of the twelve most common values and test yourself weekly.",
    ],
    specialNotes: [
      "0.05 = 1/20 — the hundredths reading with reduction is the pattern to rehearse.",
    ],
    examNotes: [
      "Two-way conversion questions ask for both directions — label your answer 'decimal' and 'fraction' clearly.",
    ],
    mcs: [
      {
        question: "22/25 =",
        options: ["0.88", "0.22", "0.825", "0.9"],
        answer: "A",
        explanation: "×4 → 88/100 = 0.88.",
      },
      {
        question: "0.125 as a fraction is:",
        options: ["1/8", "1/6", "1/5", "1/12"],
        answer: "A",
        explanation: "125/1000 reduces by 125 to 1/8.",
      },
      {
        question: "Which terminates?",
        options: ["1/7", "1/3", "5/8", "3/11"],
        answer: "C",
        explanation: "8 = 2³ — only 2s, so it terminates (0.625).",
      },
    ],
  },

  "mathematics-6/fractions-decimals/operations-with-decimals": {
    confusion: [
      "Students multiply then forget to count decimal places: 2.4 × 3.6 is NOT 864 — two decimal places make it 8.64.",
      "Division point-shifting is misapplied: 7.2 ÷ 0.9 needs BOTH points shifted equally (72 ÷ 9), not just the divisor's.",
    ],
    practice: [
      "Compute six sums aligning points (12.5 + 3.75; 9 − 4.37; 0.06 + 1.2; ...).",
      "Compute six products/quotients with place-counting and point-shifting.",
    ],
    practiceQuestions: [
      "Q: 2.4 × 3.6 = ? A: 24 × 36 = 864; two decimal places → 8.64.",
      "Q: 7.2 ÷ 0.9 = ? A: Shift both points one place: 72 ÷ 9 = 8.",
    ],
    exercises: [
      "Money: 3 notebooks at Rs 87.50 each; pay Rs 500 — find change.",
      "Divide: 5.76 ÷ 1.2 (shift both one place → 57.6 ÷ 12).",
    ],
    formulas: [
      "Add/subtract: align decimal points; fill missing places with zeros.",
      "Multiply: multiply as whole numbers, then place the point counting total decimal places of both factors.",
      "Divide: shift the point in BOTH numbers until the divisor is whole.",
    ],
    universalFacts: [
      "Estimation guards the point: 2.4 × 3.6 ≈ 2.5 × 3.5 ≈ 8.75, so 864 or 0.864 are instantly wrong.",
      "Shopping is decimal arithmetic: totals, change and unit prices all use it.",
      "Length conversions (1.5 m = 150 cm) are point-shifts by powers of ten.",
    ],
    examples: [
      "3 × 87.50 = 262.50; change from 500 = 237.50 — money arithmetic with aligned points.",
      "9 − 4.37: write 9.00 − 4.37 = 4.63 — fill zeros before subtracting.",
    ],
    examShortTricks: [
      "After multiplying, count decimal places across BOTH factors before placing the point.",
      "In division, shift both points equally — say 'equal shift' aloud to avoid one-sided moves.",
    ],
    importantStatements: [
      "Align points to add; count places to multiply; shift both to divide.",
      "Estimate first — the point's position is a guess you can check.",
    ],
    importantNotes: [
      "Keep money answers to exactly two decimal places with the Rs symbol.",
    ],
    importantConcepts: [
      "Decimal place counting: the sum of decimal places in factors fixes the product's point.",
      "Equal shift: multiplying dividend and divisor by the same power of ten.",
    ],
    importantTasks: [
      "Plan a Rs 1,000 market trip: five priced items, compute the total, the change and the average price.",
    ],
    specialNotes: [
      "Appending a zero to the DIVISOR changes its value — only equal shifts on both sides are legal.",
    ],
    examNotes: [
      "Show the place-counting or point-shift step — the marked method is the shift, not just the answer.",
    ],
    mcs: [
      {
        question: "2.4 × 3.6 =",
        options: ["864", "8.64", "0.864", "86.4"],
        answer: "B",
        explanation: "24 × 36 = 864; two decimal places → 8.64.",
      },
      {
        question: "7.2 ÷ 0.9 =",
        options: ["0.8", "8", "80", "0.08"],
        answer: "B",
        explanation: "Equal shift: 72 ÷ 9 = 8.",
      },
      {
        question: "Rs 500 − Rs 262.50 =",
        options: ["Rs 247.50", "Rs 237.50", "Rs 238.50", "Rs 248.50"],
        answer: "B",
        explanation: "500.00 − 262.50 = 237.50 with aligned points.",
      },
    ],
  },

  "mathematics-6/ratio-proportion/ratio-and-simplification": {
    confusion: [
      "Ratio order matters: 3 : 2 (red to blue) is not 2 : 3 — read the sentence carefully before writing the ratio.",
      "Students simplify by subtracting a common number (12:18 → 10:16) — only division by a common factor is legal.",
    ],
    practice: [
      "Simplify eight ratios via HCF (12:18, 25:35, 40:64, 81:27, ...).",
      "Divide amounts in ratios: Rs 500 in 3:2; 60 sweets in 4:1; 90 marks in 2:3:4.",
    ],
    practiceQuestions: [
      "Q: Simplify 12 : 18. A: HCF 6 → 2 : 3.",
      "Q: Share Rs 500 between Ram and Sita in 3 : 2. A: 5 parts → Rs 100/part → Ram Rs 300, Sita Rs 200.",
    ],
    exercises: [
      "15 boys and 10 girls — write the ratio of boys to girls in simplest form.",
      "Divide 84 pencils among three friends in 2 : 3 : 2.",
    ],
    formulas: [
      "Simplification: divide both terms by their HCF.",
      "Equivalent ratios: multiply/divide BOTH terms by the same number (2:3 = 4:6 = 10:15).",
      "Division of amount: total parts → value of one part → multiply per share.",
    ],
    universalFacts: [
      "Ratios compare same-kind quantities with no units — km with km, not km with hours.",
      "A ratio is dimensionless: 3:2 stays 3:2 whether marbles or metres.",
      "Ratios scale recipes: double a 2:1 rice-to-dal mix by doubling both terms.",
    ],
    examples: [
      "15 boys : 10 girls = 3 : 2 — divide both by 5.",
      "Three-way share: 2+3+4 = 9 parts of Rs 900 → Rs 100/part → Rs 200, Rs 300, Rs 400.",
    ],
    examShortTricks: [
      "Find the HCF of both terms in one glance (small numbers) — most ratios simplify in one step.",
      "For shares, compute 'one part' first and circle it — every share multiplies it.",
    ],
    importantStatements: [
      "Only common-factor division changes a ratio honestly.",
      "Total parts first, one part next, shares last.",
    ],
    importantNotes: [
      "In three-term ratios, simplify all three terms by one common factor at once.",
    ],
    importantConcepts: [
      "Ratio: a comparison of two same-kind quantities.",
      "Part-value: the amount represented by one ratio part.",
    ],
    importantTasks: [
      "Mix a drink at 2:3 syrup-to-water for six glasses; compute each ingredient for 1, 3 and 6 glasses.",
    ],
    specialNotes: [
      "Ratios can exceed 1 (5:2) — they are comparisons, not fractions capped at a whole.",
    ],
    examNotes: [
      "Share questions require the per-part working shown — Rs 100/part is the marked step.",
    ],
    mcs: [
      {
        question: "12 : 18 in simplest form is:",
        options: ["6:9", "2:3", "4:6", "1:2"],
        answer: "B",
        explanation: "Divide both by HCF 6.",
      },
      {
        question: "Rs 500 in ratio 3:2 gives Ram:",
        options: ["Rs 200", "Rs 250", "Rs 300", "Rs 350"],
        answer: "C",
        explanation: "5 parts → Rs 100/part → 3 × 100 = Rs 300.",
      },
      {
        question: "Which is equivalent to 2 : 3?",
        options: ["3 : 2", "10 : 15", "4 : 9", "6 : 8"],
        answer: "B",
        explanation: "Multiply both terms by 5.",
      },
    ],
  },

  "mathematics-6/ratio-proportion/proportion-and-cross-multiplication": {
    confusion: [
      "Students cross-multiply across different kinds (pens with rupees) — a proportion needs two ratios of the SAME kind pair on both sides.",
      "Extremes and means are memorised without use — the rule is product of extremes = product of means (2 × 6 = 3 × 4).",
    ],
    practice: [
      "Solve five proportions by cross-multiplication (4/80 = 7/x; 3/5 = x/25; ...).",
      "Solve the same five by the unitary method; compare routes.",
    ],
    practiceQuestions: [
      "Q: 4 pens cost Rs 80; cost of 7 pens? A: 4/80 = 7/x → 4x = 560 → x = Rs 140.",
      "Q: 5 workers finish a job in 12 days; 10 workers? A: Inverse: 5 × 12 = 10 × d → d = 6 days.",
    ],
    exercises: [
      "If 3 kg of rice costs Rs 180, find the cost of 8 kg by unitary method.",
      "Check whether 2:3 and 10:16 form a proportion; justify.",
    ],
    formulas: [
      "Proportion: a/b = c/d ⇔ a × d = b × c (extremes × extremes = means × means).",
      "Unitary method: find the value of ONE, then multiply for the asked quantity.",
    ],
    universalFacts: [
      "The unitary method is the everyday shopkeeper's method — price per piece first.",
      "A proportion's two sides must compare the same kinds: pens with pens, cost with cost.",
      "Cross-multiplication is just clearing denominators — the algebra behind the trick.",
    ],
    examples: [
      "3 kg → Rs 180, so 1 kg → Rs 60, so 8 kg → Rs 480 — unitary in three steps.",
      "Check: 2/3 vs 10/16 → 2 × 16 = 32, 3 × 10 = 30 → not equal → not a proportion.",
    ],
    examShortTricks: [
      "Write the proportion with matching kinds in the same positions (pens over pens, rupees over rupees).",
      "For 'is this a proportion?' questions, compute both cross-products and compare numbers.",
    ],
    importantStatements: [
      "Extremes × extremes = means × means — the proportion's heartbeat.",
      "One unit first; the rest follows.",
    ],
    importantNotes: [
      "Keep the unknown on one side only — mixing unknowns into both ratios doubles the algebra.",
    ],
    importantConcepts: [
      "Proportion: an equation of two equal ratios.",
      "Unitary method: solving via the value of one unit.",
    ],
    importantTasks: [
      "Price a bulk order: one notebook's price from a 12-pack price, then cost for 30 and for 45.",
    ],
    specialNotes: [
      "Direct proportion keeps the ratio constant; inverse keeps the product constant — pick the type before solving.",
    ],
    examNotes: [
      "Show the cross-multiplication step (4x = 560) — the equation line carries process marks.",
    ],
    mcs: [
      {
        question: "4 pens cost Rs 80. 7 pens cost:",
        options: ["Rs 120", "Rs 140", "Rs 160", "Rs 180"],
        answer: "B",
        explanation: "4x = 560 → x = 140.",
      },
      {
        question: "Do 2:3 and 10:16 form a proportion?",
        options: ["Yes", "No (32 ≠ 30)", "Yes, if simplified", "Cannot tell"],
        answer: "B",
        explanation: "2 × 16 = 32; 3 × 10 = 30 — unequal.",
      },
      {
        question: "The unitary method first finds:",
        options: ["the total", "the value of one", "the difference", "the average"],
        answer: "B",
        explanation: "Value of one unit, then scale.",
      },
    ],
  },

  "mathematics-6/ratio-proportion/percentage-basics": {
    confusion: [
      "Students treat % as a unit — percent means 'per hundred': 25% = 25/100 = 0.25, a pure number.",
      "Finding percentage OF a number is confused with finding WHAT PERCENT: 20% of 850 (multiply) vs 170 out of 850 (divide and ×100).",
    ],
    practice: [
      "Convert eight values across the trio: fraction ↔ decimal ↔ percent.",
      "Compute: 20% of Rs 850; 15% added to Rs 850; 55% of 40 students.",
    ],
    practiceQuestions: [
      "Q: 20% of Rs 850? A: 850 × 20/100 = Rs 170.",
      "Q: 3/5 as percent? A: 3/5 = 60/100 = 60%.",
    ],
    exercises: [
      "Fill the chain: 1/4 = ___ = ___%; 0.4 = ___ = ___/___.",
      "In a class of 40, 55% are girls. Find girls and boys.",
    ],
    formulas: [
      "Percent of a quantity: quantity × percent/100.",
      "Increase by p%: quantity × (1 + p/100); decrease: × (1 − p/100).",
      "Fraction ↔ decimal ↔ percent: divide/multiply by 100 at each hop.",
    ],
    universalFacts: [
      "Memory set: 50% = 1/2, 25% = 1/4, 20% = 1/5, 10% = 1/10, 75% = 3/4.",
      "100% means the whole; percentages above 100 mean more than the whole (120% = 1.2×).",
      "Discount and VAT problems are percentage applications in every Nepali market.",
    ],
    examples: [
      "Rs 850 jacket with 20% discount: 850 × 0.80 = Rs 680 to pay.",
      "Class of 40, 55% girls: 40 × 55/100 = 22 girls, 18 boys.",
    ],
    examShortTricks: [
      "Memorise the five fraction-percent twins — they turn most questions mental.",
      "Increase/decrease: multiply by (1 ± p/100) in one step instead of two.",
    ],
    importantStatements: [
      "Percent is a fraction wearing a % badge.",
      "20% off means paying 80%.",
    ],
    importantNotes: [
      "Keep percent, fraction and decimal of the same value side by side in your notes — conversion speed wins marks.",
    ],
    importantConcepts: [
      "Percent: parts per hundred.",
      "Percentage increase/decrease: scaling by (1 ± p/100).",
    ],
    importantTasks: [
      "Shop survey: record five discount offers and compute the final price of each.",
    ],
    specialNotes: [
      "VAT-style additions: 850 + 15% = 850 × 1.15 = Rs 977.50 — one multiplication replaces two steps.",
    ],
    examNotes: [
      "Percent-of questions must show the fraction form (× 20/100) — the bare answer hides the method.",
    ],
    mcs: [
      {
        question: "20% of Rs 850 =",
        options: ["Rs 17", "Rs 170", "Rs 180", "Rs 175"],
        answer: "B",
        explanation: "850 × 20/100 = 170.",
      },
      {
        question: "3/5 as a percent is:",
        options: ["35%", "53%", "60%", "65%"],
        answer: "C",
        explanation: "3/5 = 60/100.",
      },
      {
        question: "Rs 850 with 20% discount costs:",
        options: ["Rs 680", "Rs 170", "Rs 830", "Rs 700"],
        answer: "A",
        explanation: "850 × 0.80 = 680 (pay 80%).",
      },
    ],
  },

  "mathematics-6/ratio-proportion/direct-and-inverse-proportion": {
    confusion: [
      "Students apply cross-multiplication to inverse cases: more workers do NOT take more days — inverse problems keep the PRODUCT constant.",
      "The type test is skipped: doubling one quantity and watching the other decide direct (doubles) or inverse (halves).",
    ],
    practice: [
      "Classify ten situations as direct or inverse, then solve five of each.",
      "Speed–time set: 60 km/h takes 2 h; find time at 40 km/h and at 80 km/h (distance fixed).",
    ],
    practiceQuestions: [
      "Q: 5 workers finish in 12 days; 10 workers? A: Inverse: 5 × 12 = 10 × d → 6 days.",
      "Q: 4 taps fill a tank in 9 h; 6 taps? A: 4 × 9 = 6 × t → t = 6 h.",
    ],
    exercises: [
      "Direct: 5 notebooks cost Rs 250; find the cost of 8.",
      "Inverse: 6 workers take 10 days; find the days for 12 workers and for 4 workers.",
    ],
    formulas: [
      "Direct proportion: x₁/y₁ = x₂/y₂ (ratio constant) — more of one, more of the other.",
      "Inverse proportion: x₁ × y₁ = x₂ × y₂ (product constant) — more of one, less of the other.",
      "Speed–time: speed × time = distance (constant for a fixed journey).",
    ],
    universalFacts: [
      "The 10% energy rule in science is a proportion idea; proportion is everywhere across subjects.",
      "Recipe scaling is direct proportion: double guests, double ingredients.",
      "Work-rate problems (workers–days, taps–hours) are the classic inverse family.",
    ],
    examples: [
      "Direct: Rs 250 for 5 notebooks → Rs 400 for 8 (rate Rs 50 each stays fixed).",
      "Inverse: 6 workers × 10 days = 60 worker-days → 12 workers need 60 ÷ 12 = 5 days.",
    ],
    examShortTricks: [
      "Run the double-test first: double one quantity — does the other double or halve?",
      "Inverse problems: compute the total product (worker-days) once, then divide.",
    ],
    importantStatements: [
      "Direct shares the ratio; inverse shares the product.",
      "More hands, fewer days — the inverse signature.",
    ],
    importantNotes: [
      "Draw arrows: same direction ↑↑ = direct; opposite ↑↓ = inverse — the arrow sketch prevents wrong formulas.",
    ],
    importantConcepts: [
      "Direct proportion: quantities rise or fall together.",
      "Inverse proportion: one rises as the other falls; product fixed.",
    ],
    importantTasks: [
      "Plan a school-clean-up: if 8 students finish in 3 periods, how long for 6? for 12? Show both products.",
    ],
    specialNotes: [
      "Speed–time is the most common inverse pair: halving speed doubles time for the same distance.",
    ],
    examNotes: [
      "Name the proportion type in your answer — type identification itself carries a mark.",
    ],
    mcs: [
      {
        question: "5 workers finish in 12 days. 10 workers take:",
        options: ["24 days", "12 days", "6 days", "3 days"],
        answer: "C",
        explanation: "Inverse: 60 worker-days ÷ 10 = 6 days.",
      },
      {
        question: "5 notebooks cost Rs 250. 8 cost:",
        options: ["Rs 300", "Rs 400", "Rs 450", "Rs 500"],
        answer: "B",
        explanation: "Direct: Rs 50 each × 8 = Rs 400.",
      },
      {
        question: "Doubling one quantity halves the other. This is:",
        options: ["direct proportion", "inverse proportion", "no proportion", "percentage"],
        answer: "B",
        explanation: "Opposite movement with constant product = inverse.",
      },
    ],
  },
};
