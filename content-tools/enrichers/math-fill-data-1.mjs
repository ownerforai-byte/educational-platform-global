// Mathematics — empty-tab fill data, part 1: Class 11 algebra and
// analytic geometry. Compact NEB-style items; filler only touches
// missing/empty arrays and replaces generator junk.

export const TOPICS = {
  "logic-sets": {
    exercises: [
      { id: "1", question: "Construct the truth table of p → q.", steps: ["p, q each T/F → four rows", "p→q false only when T→F", "Rows: TT→T, TF→F, FT→T, FF→T"], answer: "False only in the T→F row." },
      { id: "2", question: "If A = {1,2,3,4} and B = {3,4,5}, find A∪B, A∩B, A−B.", steps: ["Union — all elements of either", "Intersection — common elements {3,4}", "A−B — in A not in B {1,2}"], answer: "A∪B={1,2,3,4,5}, A∩B={3,4}, A−B={1,2}." },
      { id: "3", question: "Verify De Morgan's law for A={1,2,3}, B={2,3,4} within U={1,2,3,4,5}.", steps: ["(A∪B)′ = U − {1,2,3,4} = {5}", "A′∩B′ = {4,5}∩{1,5} = {5}", "Both sides equal"], answer: "(A∪B)′ = A′∩B′ = {5}." },
      { id: "4", question: "Write the contrapositive of 'if x is even then x² is even'.", steps: ["Converse: x² even → x even", "Inverse: x odd → x² odd", "Contrapositive: x² odd → x odd"], answer: "If x² is not even (odd), then x is not even (odd)." },
    ],
    numericals: [
      "In a class of 40, 25 like maths, 20 like physics, 8 like both: n(M∪P) = 25+20−8 = 37 → 3 like neither (inclusion-exclusion).",
      "n(A)=20, n(B)=15, n(A∩B)=5 → n(A∪B)=30; n(A only)=15, n(B only)=10.",
    ],
    mcs: [
      { question: "p → q is false only when:", options: ["p true, q true", "p true, q false", "p false, q true", "p false, q false"], answer: "B", explanation: "A true antecedent with a false consequent breaks the implication." },
      { question: "n(A∪B) equals:", options: ["n(A)+n(B)", "n(A)+n(B)−n(A∩B)", "n(A)·n(B)", "n(A)−n(B)"], answer: "B", explanation: "Inclusion–exclusion removes the double count." },
      { question: "If A ⊂ B, then A∩B =", options: ["A", "B", "U", "∅"], answer: "A", explanation: "A subset shares all its elements with B." },
    ],
    specialNotes: [
      "Order of operations in logic: ¬ binds tightest, then ∧, then ∨, then → — brackets override.",
      "Venn-diagram region counting solves survey problems fastest — label two-circle regions first.",
    ],
    importantTasks: [
      "Build one full truth table for (p∧q)→r and identify the tautology check.",
      "Solve one three-set survey problem with the inclusion-exclusion formula.",
    ],
  },
  "real-numbers": {
    exercises: [
      { id: "1", question: "Represent [−2, 3) on the number line and state whether endpoints are included.", steps: ["[−2 — closed end: included", "3) — open end: excluded", "Hollow dot at 3, solid at −2"], answer: "−2 included, 3 excluded." },
      { id: "2", question: "Solve |x − 2| < 3 and write the solution set.", steps: ["|x−2| < 3 ⇒ −3 < x−2 < 3", "Add 2: −1 < x < 5"], answer: "(−1, 5)." },
      { id: "3", question: "Solve |2x + 1| ≥ 5.", steps: ["2x+1 ≥ 5 or 2x+1 ≤ −5", "x ≥ 2 or x ≤ −3"], answer: "(−∞, −3] ∪ [2, ∞)." },
      { id: "4", question: "Distinguish rational and irrational numbers with two examples each.", steps: ["Rational — p/q form, terminating/repeating decimals: 3/4, 0.333…", "Irrational — non-terminating non-repeating: √2, π"], answer: "3/4, 0.3̄ rational; √2, π irrational." },
    ],
    numericals: [
      "Solve 2 < |x − 1| ≤ 4: strip the absolute value → x−1 ∈ (−4,−2] ∪ [2,4) → x ∈ (−3,−1] ∪ [3,5).",
      "Distance interpretation: |x−a| < d means x lies within d of a → interval (a−d, a+d).",
    ],
    mcs: [
      { question: "The solution of |x| ≤ 4 is:", options: ["(−4, 4)", "[−4, 4]", "(−∞,−4]∪[4,∞)", "{4,−4}"], answer: "B", explanation: "≤ keeps both endpoints." },
      { question: "√2 is:", options: ["Rational", "Irrational", "An integer", "Undefined"], answer: "B", explanation: "Non-terminating, non-repeating decimal — classic irrational." },
      { question: "(a, b] denotes:", options: ["Both open", "a open, b closed", "a closed, b open", "Both closed"], answer: "B", explanation: "Round = excluded, square = included." },
    ],
    specialNotes: [
      "Absolute-value equations split into two cases connected by OR; inequalities flip when multiplying by a negative.",
      "Interval notation convention: round bracket excludes, square bracket includes — mixing them loses the mark.",
    ],
    importantTasks: [
      "Solve one 'greater-than' and one 'less-than' absolute-value inequality with number-line sketches.",
      "Classify ten numbers as rational/irrational including 0.101001000… and 22/7.",
    ],
  },
  "functions": {
    exercises: [
      { id: "1", question: "Find the domain of f(x) = 1/(x² − 4).", steps: ["Denominator ≠ 0", "x² ≠ 4 → x ≠ ±2"], answer: "ℝ − {−2, 2}." },
      { id: "2", question: "Find the range of f(x) = x² + 1.", steps: ["x² ≥ 0 for all real x", "x² + 1 ≥ 1", "Every value ≥ 1 attained"], answer: "[1, ∞)." },
      { id: "3", question: "If f(x) = 2x + 3 and g(x) = x², find (f∘g)(x) and (g∘f)(x).", steps: ["f∘g: f(g(x)) = 2x² + 3", "g∘f: g(f(x)) = (2x+3)²", "They differ — composition is not commutative"], answer: "(f∘g)(x) = 2x²+3; (g∘f)(x) = (2x+3)²." },
      { id: "4", question: "Show f(x) = 2x + 5 is one-one and onto (bijective) on ℝ.", steps: ["One-one: f(a)=f(b) → 2a+5=2b+5 → a=b", "Onto: y = 2x+5 → x = (y−5)/2 exists for every y", "Both hold → bijection"], answer: "Bijective; f⁻¹(x) = (x−5)/2." },
    ],
    numericals: [
      "f(x) = (x−1)/(x+2): domain x ≠ −2; solving y = (x−1)/(x+2) for x gives x = (y+1)/(1−y) → range y ≠ 1.",
      "Inverse check: f(x) = 3x − 4 → f⁻¹(x) = (x+4)/3; verify f(f⁻¹(x)) = x.",
    ],
    mcs: [
      { question: "The domain of √(x − 3) is:", options: ["ℝ", "[3, ∞)", "(3, ∞)", "(−∞, 3]"], answer: "B", explanation: "Radical needs x − 3 ≥ 0; the endpoint is allowed." },
      { question: "f is one-one if:", options: ["f(a) = f(b) ⇒ a = b", "Every y has a pre-image", "f is continuous", "f(0) = 0"], answer: "A", explanation: "Distinct inputs give distinct outputs." },
      { question: "(f∘g)(x) means:", options: ["f(x)·g(x)", "f(g(x))", "g(f(x))", "f(x) + g(x)"], answer: "B", explanation: "Composition applies g first, then f." },
    ],
    specialNotes: [
      "Domain blockers: division by zero, even roots of negatives, log of non-positives — scan for all three before answering.",
      "Inverse exists only for bijections; graph of f⁻¹ is the mirror of f in y = x.",
    ],
    importantTasks: [
      "Compute domain and range for one rational and one radical function.",
      "Verify one inverse function by composing both ways.",
    ],
  },
  "sequence-series": {
    exercises: [
      { id: "1", question: "Find the 20th term of the AP 3, 7, 11, …", steps: ["a = 3, d = 4", "tₙ = a + (n−1)d = 3 + 19×4"], answer: "79." },
      { id: "2", question: "Find the sum of the first 15 terms of the AP above.", steps: ["Sₙ = n/2 [2a + (n−1)d]", "S₁₅ = 15/2 [6 + 14×4] = 15/2 × 62"], answer: "465." },
      { id: "3", question: "The 3rd term of a GP is 12 and the 6th is 96. Find the series.", steps: ["ar² = 12, ar⁵ = 96 → r³ = 8 → r = 2", "a = 12/4 = 3", "Series: 3, 6, 12, 24, …"], answer: "3, 6, 12, 24, … (a = 3, r = 2)." },
      { id: "4", question: "Find the sum to infinity of 8 + 4 + 2 + …", steps: ["|r| = 1/2 < 1 → sum exists", "S∞ = a/(1−r) = 8/(1/2)"], answer: "16." },
    ],
    numericals: [
      "AM–GM check: AM of 4 and 16 = 10; GM = 8; AM > GM always (equal when a = b).",
      "Which term of the AP 5, 8, 11, … is 62? 62 = 5 + (n−1)3 → n = 20.",
    ],
    mcs: [
      { question: "The sum of the first n odd numbers is:", options: ["n(n+1)", "n²", "2n − 1", "n³"], answer: "B", explanation: "1 + 3 + 5 + … + (2n−1) = n²." },
      { question: "A GP converges only when:", options: ["r > 1", "|r| < 1", "r = 1", "a is small"], answer: "B", explanation: "S∞ = a/(1−r) needs |r| < 1." },
      { question: "The harmonic mean of 2 and 6 is:", options: ["4", "3", "6", "2"], answer: "B", explanation: "HM = 2ab/(a+b) = 24/8 = 3." },
    ],
    specialNotes: [
      "Identify the sequence type first: constant difference → AP; constant ratio → GP — the formulas never interchange.",
      "Inserting n AMs/GMs/HMs between a and b: use the resulting AP/GP/HP's common difference/ratio.",
    ],
    importantTasks: [
      "Derive Sₙ = n/2[2a + (n−1)d] by writing the series forward and backward.",
      "Solve one word problem converting a savings/growth story into an AP or GP.",
    ],
  },
  "matrices": {
    exercises: [
      { id: "1", question: "If A = [[2,3],[1,4]], find A² and 2A.", steps: ["A² = A·A: [[4+3, 6+12],[2+4, 3+16]] = [[7,18],[6,19]]", "2A = [[4,6],[2,8]]"], answer: "A² = [[7,18],[6,19]]; 2A = [[4,6],[2,8]]." },
      { id: "2", question: "Find the determinant of [[3,1],[4,2]].", steps: ["det = ad − bc = 6 − 4"], answer: "2." },
      { id: "3", question: "Find the inverse of [[2,1],[5,3]].", steps: ["det = 6 − 5 = 1", "A⁻¹ = (1/det)[[d,−b],[−c,a]] = [[3,−1],[−5,2]]"], answer: "[[3,−1],[−5,2]]." },
      { id: "4", question: "State when a square matrix is singular.", steps: ["Singular ⇔ det A = 0", "No inverse exists", "Rows/columns linearly dependent"], answer: "det A = 0 (e.g. [[1,2],[2,4]])." },
    ],
    numericals: [
      "Solve by inverse method: x + y = 3, 2x − y = 0 → A = [[1,1],[2,−1]], det = −3, X = A⁻¹B gives x = 1, y = 2.",
      "2×2 adjoint: adj[[a,b],[c,d]] = [[d,−b],[−c,a]]; verify A·adj(A) = det(A)·I.",
    ],
    mcs: [
      { question: "AB is defined when:", options: ["Both square", "columns(A) = rows(B)", "rows(A) = rows(B)", "Always"], answer: "B", explanation: "Inner dimensions must match." },
      { question: "A square matrix with det = 0 is:", options: ["Invertible", "Singular", "Symmetric", "Orthogonal"], answer: "B", explanation: "Zero determinant → no inverse." },
      { question: "(AB)ᵀ equals:", options: ["AᵀBᵀ", "BᵀAᵀ", "AB", "BA"], answer: "B", explanation: "Transpose reverses the product order." },
    ],
    specialNotes: [
      "Matrix multiplication is not commutative (AB ≠ BA in general) — but it IS associative and distributive.",
      "Solving Ax = B needs det A ≠ 0; for 2×2 use the inverse or Cramer's rule consistently.",
    ],
    importantTasks: [
      "Verify A·A⁻¹ = I for one 2×2 matrix end to end.",
      "Solve one 2-variable system by the matrix-inverse method.",
    ],
  },
  "quadratic": {
    exercises: [
      { id: "1", question: "Find the nature of roots of 2x² − 4x + 3 = 0.", steps: ["D = b² − 4ac = 16 − 24 = −8", "D < 0"], answer: "No real roots (complex conjugate pair)." },
      { id: "2", question: "If α, β are roots of x² − 5x + 6 = 0, find α+β and αβ.", steps: ["Sum = −b/a = 5", "Product = c/a = 6", "Roots 2 and 3 confirm"], answer: "α+β = 5, αβ = 6." },
      { id: "3", question: "Form the quadratic equation whose roots are 3 and −2.", steps: ["Sum = 1, product = −6", "x² − (sum)x + product = 0"], answer: "x² − x − 6 = 0." },
      { id: "4", question: "For which k does x² + kx + 9 = 0 have equal roots?", steps: ["Equal roots ⇔ D = 0", "k² − 36 = 0"], answer: "k = ±6." },
    ],
    numericals: [
      "Roots differing by 2 for x² + px + q: (α−β)² = (α+β)² − 4αβ = p² − 4q — derive and apply.",
      "Solve 2x² − 7x + 3 = 0 by formula: D = 49 − 24 = 25 → x = (7±5)/4 → x = 3 or 1/2.",
    ],
    mcs: [
      { question: "The discriminant of ax² + bx + c is:", options: ["b² + 4ac", "b² − 4ac", "4ac − b²", "2b − 4ac"], answer: "B", explanation: "D decides the nature of the roots." },
      { question: "If D = 0, the roots are:", options: ["Real and distinct", "Real and equal", "Complex", "Imaginary"], answer: "B", explanation: "The parabola touches the x-axis." },
      { question: "α³ + β³ equals:", options: ["(α+β)³", "(α+β)³ − 3αβ(α+β)", "αβ(α+β)", "(α+β)² − 2αβ"], answer: "B", explanation: "Standard symmetric-function identity." },
    ],
    specialNotes: [
      "Symmetric functions of roots are always expressible via α+β and αβ — reduce every asked expression to these two.",
      "A quadratic is ≥ 0 for all x iff a > 0 and D ≤ 0 — the inequality version of the discriminant test.",
    ],
    importantTasks: [
      "Derive the quadratic formula by completing the square.",
      "Solve one 'root location' problem (both roots positive: sum > 0, product > 0, D ≥ 0).",
    ],
  },
  "complex": {
    exercises: [
      { id: "1", question: "Express (3 + 4i)(2 − i) in a + bi form.", steps: ["6 − 3i + 8i − 4i²", "= 6 + 5i + 4", "i² = −1"], answer: "10 + 5i." },
      { id: "2", question: "Find the modulus and argument of z = 1 + i√3.", steps: ["|z| = √(1+3) = 2", "tanθ = √3/1 → θ = 60°"], answer: "|z| = 2, arg = 60° (π/3)." },
      { id: "3", question: "Find the conjugate of z = 2 − 5i and compute z·z̄.", steps: ["z̄ = 2 + 5i", "z·z̄ = 4 + 25 = 29 = |z|²"], answer: "z̄ = 2 + 5i; z·z̄ = 29." },
      { id: "4", question: "Solve x² + 4 = 0 over ℂ.", steps: ["x² = −4", "x = ±√(−4) = ±2i"], answer: "x = ±2i." },
    ],
    numericals: [
      "Divide (3+2i)/(1−i): multiply by conjugate → (3+2i)(1+i)/2 = (1+5i)/2 = 0.5 + 2.5i.",
      "Cube roots of unity: 1, ω, ω² with 1 + ω + ω² = 0 and ω³ = 1 — verify (ω)³.",
    ],
    mcs: [
      { question: "i⁴ⁿ equals:", options: ["i", "−1", "1", "−i"], answer: "C", explanation: "i⁴ = 1; powers cycle in fours." },
      { question: "|z|² equals:", options: ["z²", "z·z̄", "z̄²", "Re(z)"], answer: "B", explanation: "Modulus squared = z times its conjugate." },
      { question: "The conjugate of 3 − 4i is:", options: ["3 + 4i", "−3 + 4i", "−3 − 4i", "4 − 3i"], answer: "A", explanation: "Flip the sign of the imaginary part only." },
    ],
    specialNotes: [
      "Every complex operation reduces to a + bi form by using i² = −1 — conjugate multiplication clears denominators.",
      "Polar form z = r(cosθ + i sinθ) makes multiplication (add angles) and powers (De Moivre) easy.",
    ],
    importantTasks: [
      "Plot 3 complex numbers on the Argand plane with moduli and arguments labelled.",
      "Prove |z₁z₂| = |z₁||z₂| using conjugates.",
    ],
  },
  "straight-lines": {
    exercises: [
      { id: "1", question: "Find the length of the perpendicular from (2, 3) to the line 3x + 4y − 5 = 0.", steps: ["d = |ax₁ + by₁ + c|/√(a²+b²)", "= |6 + 12 − 5|/5 = 13/5"], answer: "13/5 = 2.6 units." },
      { id: "2", question: "Find the equations of the bisectors of the angles between x + 2y − 3 = 0 and 2x + y − 3 = 0.", steps: ["Bisectors: (a₁x+b₁y+c₁)/√(a₁²+b₁²) = ±(a₂x+b₂y+c₂)/√(a₂²+b₂²)", "(x+2y−3)/√5 = ±(2x+y−3)/√5"], answer: "x + 2y − 3 = ±(2x + y − 3)." },
      { id: "3", question: "Find the foot of the perpendicular from (1, 2) to the line x + y = 4.", steps: ["Perpendicular through (1,2): slope 1 → y − 2 = x − 1", "Intersect with x + y = 4: x = 1.5, y = 2.5"], answer: "(3/2, 5/2)." },
      { id: "4", question: "Convert 3x − 4y + 12 = 0 to normal form and find p.", steps: ["Normalize: divide by √(9+16) = 5", "x·(3/5) − y·(4/5) + 12/5 = 0 → rearrange sign"], answer: "p = 12/5 ≈ 2.4 (perpendicular distance from origin)." },
    ],
    numericals: [
      "Distance between parallel lines 3x+4y+5=0 and 3x+4y−10=0: |c₂−c₁|/√(a²+b²) = 15/5 = 3.",
      "Image of (2,1) in the line x = 3: mirror across a vertical line → (4, 1).",
    ],
    mcs: [
      { question: "Distance of (x₁,y₁) from ax+by+c=0 is:", options: ["(ax₁+by₁+c)/√(a²+b²)", "|ax₁+by₁+c|/√(a²+b²)", "ax₁+by₁+c", "√(a²+b²)"], answer: "B", explanation: "Absolute value makes the distance non-negative." },
      { question: "The two angle bisectors are:", options: ["Parallel", "Perpendicular to each other", "Identical", "Skew"], answer: "B", explanation: "Internal and external bisectors meet at 90°." },
      { question: "Lines a₁x+b₁y+c₁=0 and a₂x+b₂y+c₂=0 are perpendicular when:", options: ["a₁a₂ + b₁b₂ = 0", "a₁/a₂ = b₁/b₂", "m₁ = m₂", "c₁ = c₂"], answer: "A", explanation: "m₁m₂ = −1 translates to a₁a₂ + b₁b₂ = 0." },
    ],
    specialNotes: [
      "Choose the ± sign of the bisector pair by testing a point to label internal vs external.",
      "Normal form needs the constant term positive after normalising — flip all signs first if needed.",
    ],
    importantTasks: [
      "Derive the perpendicular-distance formula via projection or triangle area.",
      "Solve one triangle problem: find the bisector, verify it is equidistant from both lines.",
    ],
  },
  "angle-bisector": {
    exercises: [
      { id: "1", question: "Find the bisector of the angle containing the origin for x − y + 1 = 0 and 2x + y − 2 = 0.", steps: ["d₁ = (x−y+1)/√2, d₂ = (2x+y−2)/√5", "Same-sign rule: equations with c₁, c₂ of opposite sign — flip one", "Origin side: take (x−y+1)/√2 = −(2x+y−2)/√5"], answer: "(x − y + 1)/√2 = −(2x + y − 2)/√5 (origin side)." },
      { id: "2", question: "Verify that the two bisectors of two lines are perpendicular.", steps: ["Bisectors: L₁/√(a₁²+b₁²) = ±L₂/√(a₂²+b₂²)", "Slopes m₁, m₂ satisfy m₁·m₂ = −1 (algebra on the ± forms)", "Product of slopes = −1"], answer: "Always perpendicular — property of bisector pairs." },
      { id: "3", question: "Find tan(θ/2) between lines with slopes m₁ = 1 and m₂ = −1/3.", steps: ["Angle between lines: tanθ = |(m₂−m₁)/(1+m₁m₂)| = |(−4/3)/(2/3)| = 2", "tan(θ/2) = sinθ/(1+cosθ) — or use the bisector-slope formula tan(θ/2) = (m₁−m₂)/(1+m₁m₂ ± √(...))... compute directly: half-angle of θ where tanθ = 2"], answer: "tanθ = 2 → θ ≈ 63.43° → tan(θ/2) ≈ 0.618 (from tan(θ/2) = (√(1+tan²θ) − 1)/tanθ)." },
    ],
    numericals: [
      "Bisector equations of 3x−4y+5=0 and 12x+5y−2=0: (3x−4y+5)/5 = ±(12x+5y−2)/13 — expand both.",
      "Point equidistant from two lines lies on a bisector — verify (1,1) for a given pair by computing the two distances.",
    ],
    mcs: [
      { question: "The bisectors of angles between two lines pass through:", options: ["The origin", "Their point of intersection", "Midpoint of intercepts", "None"], answer: "B", explanation: "Angle bisectors meet where the lines meet." },
      { question: "Bisector selection rule (same-sign method) uses:", options: ["Slopes only", "Signs of c₁c₂ after making them same sign", "Distances from origin", "Intercepts"], answer: "B", explanation: "Align constants' signs, then the + branch bisects the angle containing the origin." },
      { question: "A point on an angle bisector is:", options: ["Equidistant from the two lines", "Midway between intercepts", "On the shorter line", "At the origin"], answer: "A", explanation: "Defining property of angle bisectors." },
    ],
    specialNotes: [
      "Before applying the ± bisector formula, make c₁ and c₂ the same sign — otherwise the origin-side identification flips.",
      "tan(θ/2) formula saves the half-angle computation: tan(θ/2) = (√(a²+b²) relations) — derive once, reuse.",
    ],
    importantTasks: [
      "Compute both bisectors for one line pair and mark internal/external on a sketch.",
      "Verify one computed bisector by checking distances of a point on it from both lines.",
    ],
  },
  "pair-lines": {
    exercises: [
      { id: "1", question: "Find the separate equations of the lines represented by x² − 5xy + 6y² = 0.", steps: ["Factor: (x − 2y)(x − 3y) = 0", "Lines: x − 2y = 0 and x − 3y = 0"], answer: "x − 2y = 0 and x − 3y = 0." },
      { id: "2", question: "Find the angle between the lines of 2x² − 5xy + 2y² = 0.", steps: ["tanθ = 2√(h²−ab)/|a+b| with a=2, h=−5/2, b=2", "h²−ab = 25/4 − 4 = 9/4 → √ = 3/2", "tanθ = 2(3/2)/4 = 3/4"], answer: "tanθ = 3/4 (θ ≈ 36.9°)." },
      { id: "3", question: "Find the condition that ax² + 2hxy + by² = 0 represents perpendicular lines.", steps: ["Perpendicular ⇔ angle 90° ⇔ a + b = 0", "Coefficient of x² plus coefficient of y² vanish"], answer: "a + b = 0." },
    ],
    numericals: [
      "Point of intersection of pair 6x² − xy − y² = 0: solve the two factored lines 3x+y=0, 2x−y=0 → intersection (0,0) through origin.",
      "Homogeneous pair passes through origin — state why (no constant/linear terms).",
    ],
    mcs: [
      { question: "ax² + 2hxy + by² = 0 always represents:", options: ["A circle", "Two straight lines through the origin", "A parabola", "A point"], answer: "B", explanation: "Homogeneous second-degree equation factors into two lines through O." },
      { question: "Lines are perpendicular when:", options: ["h² = ab", "a + b = 0", "a − b = 0", "h = 0"], answer: "B", explanation: "Sum of x² and y² coefficients zero." },
      { question: "Lines are coincident when:", options: ["h² − ab = 0", "h² − ab > 0", "h² − ab < 0", "a = b"], answer: "A", explanation: "Zero discriminant → single (double) line." },
    ],
    specialNotes: [
      "h² − ab compares with zero: > 0 real distinct, = 0 coincident, < 0 imaginary — quote all three cases.",
      "The pair-of-lines formulas extend: bisectors of the pair come from x² − y²/(a−b) = xy/h — for advanced questions.",
    ],
    importantTasks: [
      "Factor three homogeneous pairs into their line equations.",
      "Derive tanθ = 2√(h²−ab)/(a+b) from the individual slopes.",
    ],
  },
  "space-coords": {
    exercises: [
      { id: "1", question: "Find the distance between A(1, 2, 3) and B(4, 6, 3).", steps: ["d = √((4−1)² + (6−2)² + (3−3)²)", "= √(9 + 16 + 0) = 5"], answer: "5 units." },
      { id: "2", question: "Find the direction cosines of the line joining (1,2,3) to (4,6,3).", steps: ["Direction ratios: 3, 4, 0", "Magnitude √(9+16+0) = 5", "l = 3/5, m = 4/5, n = 0"], answer: "(3/5, 4/5, 0)." },
      { id: "3", question: "Verify l² + m² + n² = 1 for the direction cosines above.", steps: ["9/25 + 16/25 + 0 = 25/25 = 1"], answer: "Verified — the identity always holds." },
      { id: "4", question: "A line makes angles 60°, 60°, θ with the axes. Find θ.", steps: ["cos²60 + cos²60 + cos²θ = 1", "1/4 + 1/4 + cos²θ = 1 → cos²θ = 1/2"], answer: "θ = 45° or 135°." },
    ],
    numericals: [
      "Direction ratios from two points P(x₁,y₁,z₁), Q(x₂,y₂,z₂): (x₂−x₁, y₂−y₁, z₂−z₁) — convert to cosines by dividing by PQ.",
      "Check collinearity of three points by comparing direction ratios of AB and BC.",
    ],
    mcs: [
      { question: "l² + m² + n² equals:", options: ["0", "1", "2", "3"], answer: "B", explanation: "Direction cosines of any line satisfy this identity." },
      { question: "Direction ratios are:", options: ["Unique for a line", "Proportional to direction cosines", "Always equal to cosines", "Angles"], answer: "B", explanation: "Any proportional triple (a,b,c) gives the same line." },
      { question: "A line equally inclined to the three axes has direction cosines:", options: ["(1/3, 1/3, 1/3)", "(1/√3, 1/√3, 1/√3)", "(1/2, 1/2, 1/2)", "(1, 1, 1)"], answer: "B", explanation: "3cos²θ = 1 → cosθ = 1/√3 (θ ≈ 54.7°)." },
    ],
    specialNotes: [
      "Direction ratios are NOT unique — any scalar multiple works; direction cosines are unique (up to sign for direction).",
      "Distance formula in 3D is the 2D formula plus (z₂−z₁)² — mechanical extension.",
    ],
    importantTasks: [
      "Convert one direction-ratio triple to direction cosines and verify the identity.",
      "Find the angle between two lines given their direction cosines (cosθ = l₁l₂ + m₁m₂ + n₁n₂).",
    ],
  },
};
