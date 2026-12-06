// Mathematics — empty-tab fill data, part 3: Class 11 limits-and-continuity
// unit (one record per lesson) + the class-11 file→topic MAP.

export const TOPICS = {
  "intro-limits": {
    confusion: [
      "❌ The limit equals the function value. ✅ The limit describes the approach value; f(a) may not even exist while the limit does (holes).",
      "❌ If a function is defined at a, the limit there is f(a). ✅ Only when LHL = RHL = f(a) is the function continuous; defined ≠ equal to the limit.",
    ],
    exercises: [
      { id: "1", question: "Explain the geometric meaning of a limit.", steps: ["Trace the curve toward x = a from both sides", "The y-value the curve approaches", "Independently of the point's own value"], answer: "The y-value approached as x → a." },
      { id: "2", question: "Give a function where the limit exists but f(a) does not.", steps: ["f(x) = (x²−1)/(x−1) at x = 1", "Limit = 2 (factor and cancel)", "f(1) undefined"], answer: "(x²−1)/(x−1): limit 2, no value at 1." },
      { id: "3", question: "Does lim(x→0) |x| exist?", steps: ["LHL: x→0⁻ gives −x → 0", "RHL: x→0⁺ gives x → 0", "Equal → limit 0"], answer: "Yes, 0." },
    ],
    numericals: [
      "Estimate lim(x→2) (x² − 4)/(x − 2) numerically: values at 1.9, 1.99, 2.01 → 3.9, 3.99, 4.01 → limit 4.",
      "lim(x→0) sin(x)/x table: 0.998, 0.9999, 1.0000… → limit 1 (radians).",
    ],
    mcs: [
      { question: "The limit of f as x → a depends on:", options: ["f(a)", "Behaviour near a", "f(a) only if continuous", "The domain"], answer: "B", explanation: "Neighbourhood behaviour, not the point itself." },
      { question: "lim(x→a) c (constant) =", options: ["0", "c", "a", "Undefined"], answer: "B", explanation: "Constants never move." },
      { question: "lim(x→a) x equals:", options: ["0", "1", "a", "a²"], answer: "C", explanation: "Identity function approaches a." },
    ],
    specialNotes: [
      "Limit ≠ value: the 'hole' picture (open dot at (a, L)) is the standard sketch for defined-but-different cases.",
      "One-sided limits exist even when the two-sided limit fails — the staircase (integer) function example.",
    ],
    importantTasks: [
      "Sketch three functions: limit ≠ value, limit = value, limit does not exist.",
      "Complete one numerical-estimation table and read the limit from it.",
    ],
  },
  "function-notation": {
    confusion: [
      "❌ f(x) means f times x. ✅ f(x) is the function's output at input x — a name, not a product.",
      "❌ f(x+1) = f(x) + 1 always. ✅ Only linear functions with slope 1 behave that way; generally substitute x+1 into the rule.",
    ],
    exercises: [
      { id: "1", question: "If f(x) = x² − 3x, find f(2), f(−1), f(a+1).", steps: ["f(2) = 4 − 6 = −2", "f(−1) = 1 + 3 = 4", "f(a+1) = (a+1)² − 3(a+1) = a² − a − 2"], answer: "−2, 4, a² − a − 2." },
      { id: "2", question: "State the difference between a relation and a function.", steps: ["Relation — any set of ordered pairs", "Function — every first component maps to exactly one second", "Vertical-line test on the graph"], answer: "Function = single-valued relation." },
      { id: "3", question: "Find the domain of f(x) = √(4 − x²).", steps: ["4 − x² ≥ 0", "x² ≤ 4"], answer: "[−2, 2]." },
    ],
    numericals: [
      "f(x) = 2x + 1: solve f(x) = 7 → x = 3; f⁻¹(x) = (x−1)/2 — inverse from the rule.",
      "f(x) = x/(x−1): compute f(f(x)) = (x/(x−1))/((x/(x−1))−1) = x — self-inverse!",
    ],
    mcs: [
      { question: "A function assigns to each input:", options: ["Two outputs", "Exactly one output", "No output", "Infinitely many outputs"], answer: "B", explanation: "Single-valuedness is the definition." },
      { question: "The domain of 1/(x−1) is:", options: ["ℝ", "ℝ − {1}", "(1,∞)", "x > 0"], answer: "B", explanation: "Exclude the pole." },
      { question: "f(x) = 5 is:", options: ["Not a function", "A constant function", "A relation only", "Undefined"], answer: "B", explanation: "One output for every input — still a function." },
    ],
    specialNotes: [
      "Function notation f: X → Y names domain and codomain; range = actual outputs — distinguish codomain vs range.",
      "Piecewise functions: evaluate using the piece whose condition catches the input.",
    ],
    importantTasks: [
      "Evaluate three functions at given points including a piecewise one.",
      "Find domain and range for one radical and one rational function.",
    ],
  },
  "value-at-point": {
    confusion: [
      "❌ Substituting always gives the limit. ✅ Substitution works only for continuous pieces; 0/0 demands factoring or standard limits.",
    ],
    exercises: [
      { id: "1", question: "Evaluate lim(x→3) (x² + 2x − 1).", steps: ["Polynomial — direct substitution", "9 + 6 − 1"], answer: "14." },
      { id: "2", question: "Evaluate lim(x→1) (x³ − 1)/(x − 1).", steps: ["0/0 → factor difference of cubes", "(x−1)(x²+x+1)/(x−1)", "Substitute 1"], answer: "3." },
      { id: "3", question: "Evaluate lim(x→2) √(x² + 5).", steps: ["Continuous inside the root", "√(4+5) = 3"], answer: "3." },
    ],
    numericals: [
      "lim(x→−2) (x²+5x+6)/(x+2) = (x+2)(x+3)/(x+2) → x+3 → 1.",
      "lim(h→0) ((2+h)² − 4)/h = lim (4h + h²)/h = 4 — the derivative of x² at 2 in disguise.",
    ],
    mcs: [
      { question: "Direct substitution fails when it gives:", options: ["A number", "0/0", "Negative value", "Fraction"], answer: "B", explanation: "Indeterminate forms need algebra first." },
      { question: "lim(x→a) [f(x) ± g(x)] =", options: ["lim f ∓ lim g", "lim f ± lim g", "f(a)g(a)", "Undefined"], answer: "B", explanation: "Limit laws distribute over addition." },
      { question: "lim(x→a) f(x)g(x) =", options: ["lim f + lim g", "lim f · lim g", "f′g", "0"], answer: "B", explanation: "Product law of limits." },
    ],
    specialNotes: [
      "Limit laws (sum, product, quotient, power) hold when the individual limits exist — quote the condition.",
      "The derivative-at-a-point difference quotient is the most important 'value at a point' limit — connect the topics.",
    ],
    importantTasks: [
      "Evaluate five limits: two by substitution, two by factoring, one by conjugate multiplication.",
      "List the four limit laws with one example each.",
    ],
  },
  "right-limit": {
    confusion: [
      "❌ RHL means the value at points right of a anywhere. ✅ It is the limit as x approaches a from values greater than a — arbitrarily close, only from the right.",
    ],
    exercises: [
      { id: "1", question: "Define the right-hand limit with notation.", steps: ["lim(x→a⁺) f(x)", "x = a + h, h → 0⁺", "Value approached from above a"], answer: "lim(x→a⁺) f(x) using x > a." },
      { id: "2", question: "Find lim(x→0⁺) 1/x.", steps: ["x positive tiny", "1/x → +∞"], answer: "+∞ (diverges to infinity)." },
      { id: "3", question: "For f(x) = {x+1, x < 2; x², x ≥ 2}, find lim(x→2⁺) f(x).", steps: ["Right side uses x²", "2² = 4"], answer: "4." },
    ],
    numericals: [
      "lim(x→2⁺) (x−2)/|x−2|: right side |x−2| = x−2 → limit 1.",
      "Greatest integer [x] at x = 1: RHL = 1 (values 1 for 1 ≤ x < 2).",
    ],
    mcs: [
      { question: "lim(x→a⁺) means x approaches a:", options: ["From the left", "From the right", "Both sides", "Exactly at a"], answer: "B", explanation: "Values greater than a." },
      { question: "lim(x→0⁺) 1/x is:", options: ["0", "1", "+∞", "−∞"], answer: "C", explanation: "Positive small denominator → large positive." },
      { question: "RHL of [x] (floor) at integer n is:", options: ["n−1", "n", "n+1", "0"], answer: "B", explanation: "Just right of n the floor equals n." },
    ],
    specialNotes: [
      "One-sided limits are the tools for piecewise and integer-valued functions — compute each side separately.",
      "∞ as a 'limit' means the function grows without bound — say 'diverges', never 'equals infinity'.",
    ],
    importantTasks: [
      "Compute three right-hand limits including one piecewise function.",
      "Sketch f(x) = [x] and mark RHL/LHL at the integers.",
    ],
  },
  "left-limit": {
    confusion: [
      "❌ LHL uses x < a far away. ✅ It uses x arbitrarily close to a but smaller — the approach, not the region.",
    ],
    exercises: [
      { id: "1", question: "Define the left-hand limit.", steps: ["lim(x→a⁻) f(x)", "x = a − h, h → 0⁺", "Approach from below a"], answer: "lim(x→a⁻) f(x) using x < a." },
      { id: "2", question: "Find lim(x→0⁻) 1/x.", steps: ["x negative tiny", "1/x → −∞"], answer: "−∞." },
      { id: "3", question: "For the sign function sgn(x), find lim(x→0⁻) sgn(x).", steps: ["Left of 0, sgn = −1", "Constant → −1"], answer: "−1." },
    ],
    numericals: [
      "lim(x→1⁻) (x²−1)/(x−1) = (x+1) → 2 (same as RHL — continuous there).",
      "[x] at x = 2: LHL = 1, RHL = 2 → jump of size 1 at every integer.",
    ],
    mcs: [
      { question: "lim(x→a⁻) uses x values:", options: ["> a", "< a", "= a", "Any"], answer: "B", explanation: "Left neighbourhood." },
      { question: "lim(x→0⁻) 1/x is:", options: ["+∞", "−∞", "0", "1"], answer: "B", explanation: "Negative tiny denominator." },
      { question: "LHL of [x] at integer n is:", options: ["n", "n−1", "n+1", "∞"], answer: "B", explanation: "Just left of n the floor is n−1." },
    ],
    specialNotes: [
      "Write x = a − h with h → 0⁺ to convert LHL problems into h-limits — the standard substitution.",
      "At jump points LHL and RHL both exist but differ — the function is still discontinuous there.",
    ],
    importantTasks: [
      "Compute three left-hand limits and pair them with their right-hand partners.",
      "Identify jump sizes for the floor function at two integers.",
    ],
  },
  "existence-limit": {
    confusion: [
      "❌ If LHL and RHL both exist, the limit exists. ✅ They must also be EQUAL — existence of each alone is not enough.",
      "❌ An infinite limit means the limit exists. ✅ Divergence to ∞ is a description of behaviour, not an existing (finite) limit.",
    ],
    exercises: [
      { id: "1", question: "State the condition for existence of a limit.", steps: ["LHL and RHL both exist (finite)", "LHL = RHL", "Then the two-sided limit exists"], answer: "LHL = RHL (finite)." },
      { id: "2", question: "Does lim(x→0) 1/x exist?", steps: ["LHL = −∞, RHL = +∞", "Unequal — and not finite"], answer: "No — the limit does not exist." },
      { id: "3", question: "Does lim(x→0) |x|/x exist?", steps: ["RHL = 1, LHL = −1", "Unequal"], answer: "No — jump between ±1." },
    ],
    numericals: [
      "f(x) = {x, x<1; 3, x≥1}: LHL=1, RHL=3 → limit does not exist at 1.",
      "Oscillation test: sin(1/x) near 0 oscillates between −1 and 1 — no one-sided limit at all.",
    ],
    mcs: [
      { question: "The two-sided limit exists when:", options: ["LHL exists", "RHL exists", "LHL = RHL", "f(a) exists"], answer: "C", explanation: "Agreement of the one-sided limits." },
      { question: "sin(1/x) as x → 0:", options: ["→ 0", "→ 1", "Oscillates — no limit", "→ ∞"], answer: "C", explanation: "Ever-faster oscillation between ±1." },
      { question: "A limit equal to ∞ is:", options: ["A finite limit", "Divergence", "A jump", "A hole"], answer: "B", explanation: "Infinite behaviour = no (finite) limit." },
    ],
    specialNotes: [
      "Three failure modes: jump (LHL≠RHL), infinite blow-up, oscillation — classify which one you see.",
      "Checking existence is the FIRST step of every limit problem — before evaluating.",
    ],
    importantTasks: [
      "Test existence for five functions at their suspicious points.",
      "Sketch one jump and one oscillation failure case.",
    ],
  },
  "standard-limits": {
    confusion: [
      "❌ (sin x)/x → 1 for x in degrees. ✅ The standard limit holds only in radian measure — degrees give π/180 factors.",
    ],
    exercises: [
      { id: "1", question: "List four standard limits.", steps: ["sin x/x → 1", "(1 − cos x)/x² → 1/2", "(1 + 1/n)ⁿ → e", "(aˣ − 1)/x → ln a"], answer: "The four workhorses of limit evaluation." },
      { id: "2", question: "Evaluate lim(x→0) (tan 5x)/x.", steps: ["tan 5x = sin5x/cos5x", "(sin5x/5x)·5·(1/cos5x)"], answer: "5." },
      { id: "3", question: "Evaluate lim(x→0) (e³ˣ − 1)/x.", steps: ["Standard: (aˣ−1)/x → ln a", "Here a = e → ln e = 1, scaled by 3"], answer: "3." },
    ],
    numericals: [
      "lim(x→0) (1 − cos 2x)/x² = 4·(1/2) = 2 — rescale the argument before applying the standard limit.",
      "lim(x→∞) (1 + 3/x)ˣ = e³ — rewrite as ((1 + 3/x)^(x/3))³.",
    ],
    mcs: [
      { question: "lim(x→0) (1 − cos x)/x² =", options: ["1", "1/2", "2", "0"], answer: "B", explanation: "From 1 − cos x = 2sin²(x/2)." },
      { question: "lim(x→∞) (1 + 1/x)ˣ =", options: ["1", "e", "0", "∞"], answer: "B", explanation: "The definition of e." },
      { question: "lim(x→0) (eˣ − 1)/x =", options: ["0", "1", "e", "∞"], answer: "B", explanation: "Derivative of eˣ at 0." },
    ],
    specialNotes: [
      "Rescale before applying: (sin kx)/x = k·(sin kx)/(kx) — the coefficient extraction trick.",
      "Standard limits ARE the short proofs of basic derivatives — the two topics reinforce each other.",
    ],
    importantTasks: [
      "Derive lim (1 − cos x)/x² = 1/2 from the sine limit.",
      "Apply each standard limit in one original example.",
    ],
  },
  "continuity-intuitive": {
    confusion: [
      "❌ A continuous function can be drawn without lifting the pen, so polynomials are the only continuous functions. ✅ Many non-polynomial functions (sin, eˣ, √x on [0,∞)) are continuous too — the pen test is intuition, not a proof.",
    ],
    exercises: [
      { id: "1", question: "State the intuitive definition of continuity.", steps: ["Small change in x → small change in f(x)", "No jumps, holes or breaks", "Graph drawn in one stroke"], answer: "No break in the graph near the point." },
      { id: "2", question: "Which functions are continuous everywhere?", steps: ["Polynomials", "sin x, cos x, eˣ", "|x| too (continuous, corner non-differentiable)"], answer: "Polynomials, sin, cos, eˣ, |x|." },
      { id: "3", question: "Where can f(x) = 1/x fail continuity?", steps: ["Denominator zero at x = 0", "Infinite discontinuity", "Continuous on ℝ − {0}"], answer: "Only at x = 0." },
    ],
    numericals: [
      "Rational functions P/Q are continuous wherever Q ≠ 0 — state the domain of (x+1)/(x²−1): x ≠ ±1.",
      "Composition of continuous functions is continuous — sin(x²) is continuous everywhere.",
    ],
    mcs: [
      { question: "A continuous function's graph:", options: ["Has holes", "Has jumps", "Has no breaks", "Is always a line"], answer: "C", explanation: "Unbroken curve." },
      { question: "If f and g are continuous, f∘g is:", options: ["Discontinuous", "Continuous", "Undefined", "Linear"], answer: "B", explanation: "Composition preserves continuity." },
      { question: "tan x is discontinuous at:", options: ["0", "π/2 + nπ", "π", "Nowhere"], answer: "B", explanation: "cos x = 0 — vertical asymptotes." },
    ],
    specialNotes: [
      "Continuity type checklist: polynomials/sin/cos/eˣ always; rationals except poles; roots on their domain.",
      "Corner points (|x| at 0) are continuous but not differentiable — don't confuse the two failures.",
    ],
    importantTasks: [
      "List the continuity status of eight standard functions.",
      "Identify discontinuity points of two rational and one trig function.",
    ],
  },
  "continuity-formal": {
    confusion: [
      "❌ Continuity means the limit exists. ✅ It means limit = f(a) AND both exist — the value condition is the third leg.",
    ],
    exercises: [
      { id: "1", question: "State the ε–δ definition of continuity (in words).", steps: ["For every tolerance ε > 0 around f(a)", "There is a window δ > 0 around a", "|x − a| < δ ⇒ |f(x) − f(a)| < ε"], answer: "Inputs within δ keep outputs within ε of f(a)." },
      { id: "2", question: "Prove f(x) = 2x + 1 is continuous at x = 1.", steps: ["lim(x→1) (2x+1) = 3", "f(1) = 3", "Limit = value"], answer: "Continuous — limit 3 equals f(1) = 3." },
      { id: "3", question: "Find k making f(x) = {x², x ≤ 2; kx + 1, x > 2} continuous.", steps: ["Match at the joint", "4 = 2k + 1 → k = 3/2"], answer: "k = 3/2." },
    ],
    numericals: [
      "Continuity of f(x) = (x²−4)/(x−2) at x = 2 after defining f(2) = 4: limit 4 = value → continuous now.",
      "Piecewise with two unknowns: match both joints to get two equations — solve the small system.",
    ],
    mcs: [
      { question: "Continuity at a needs:", options: ["Limit exists", "f(a) exists", "limit = f(a)", "All three"], answer: "D", explanation: "The three-part definition." },
      { question: "Making a piecewise function continuous means:", options: ["Matching slopes", "Matching one-sided limits at joints", "Equal values everywhere", "Differentiability"], answer: "B", explanation: "LHL = RHL = shared value at each joint." },
      { question: "A function continuous on a closed interval [a,b]:", options: ["May be unbounded", "Attains max and min (Extreme Value Theorem)", "Is constant", "Is differentiable"], answer: "B", explanation: "EVT — bounded and achieves its extremes." },
    ],
    specialNotes: [
      "Unknown-constant continuity problems: set LHL = RHL at the joint — one linear equation per joint.",
      "The ε–δ frame also defines limits; continuity is the special case L = f(a).",
    ],
    importantTasks: [
      "Solve three unknown-constant continuity problems.",
      "Restate the ε–δ definition for f(x) = x² at x = 2 with concrete ε, δ.",
    ],
  },
  "removable-discontinuity": {
    confusion: [
      "❌ A removable discontinuity is a jump. ✅ It is a single hole: the limit exists but f(a) is missing or different — redefining one point repairs it.",
    ],
    exercises: [
      { id: "1", question: "Identify and remove the discontinuity of f(x) = (x² − 1)/(x − 1).", steps: ["f(1) undefined", "Limit: (x+1) → 2", "Define f(1) = 2"], answer: "Removable at 1; repaired by f(1) = 2." },
      { id: "2", question: "How does a removable discontinuity appear on a graph?", steps: ["Open circle at (a, L)", "Curve otherwise smooth", "Possibly a filled dot elsewhere"], answer: "An isolated hole at height L." },
      { id: "3", question: "Contrast removable with a 'defined but wrong value' case.", steps: ["f(x) = (x²−1)/(x−1), f(1) = 5", "Limit still 2 ≠ 5", "Same repair: redefine f(1) = 2"], answer: "Both are removable — mismatch or absence of f(a)." },
    ],
    numericals: [
      "f(x) = sin x/x at 0: limit 1 → define f(0) = 1 — the sinc function becomes continuous.",
      "Find the removable point of (x³ − 8)/(x − 2): limit = 12 (3a² rule) → define f(2) = 12.",
    ],
    mcs: [
      { question: "A removable discontinuity has:", options: ["LHL ≠ RHL", "Limit exists, f(a) missing/mismatched", "Infinite limit", "No limit at all"], answer: "B", explanation: "Hole — repairable by redefining the point." },
      { question: "Repairing a removable discontinuity means:", options: ["Changing the whole function", "Defining f(a) = limit", "Shifting the graph", "Restricting domain"], answer: "B", explanation: "One-point redefinition." },
      { question: "Which has a removable discontinuity at 0?", options: ["1/x", "|x|/x", "sin x/x", "x²"], answer: "C", explanation: "Limit 1 exists; value missing." },
    ],
    specialNotes: [
      "Test order: factor first — a cancelled factor signals a removable hole, not a pole.",
      "After repair the function is continuous but the domain statement in the original form stays (x ≠ a).",
    ],
    importantTasks: [
      "Repair three removable discontinuities with the correct redefinition.",
      "Classify five discontinuities as removable/jump/infinite.",
    ],
  },
  "jump-discontinuity": {
    confusion: [
      "❌ A jump discontinuity can be fixed by redefining the point. ✅ No — the one-sided limits differ; no single value can bridge the gap.",
    ],
    exercises: [
      { id: "1", question: "Define jump discontinuity.", steps: ["LHL and RHL both exist (finite)", "But LHL ≠ RHL", "The graph steps across a gap"], answer: "Finite one-sided limits that disagree." },
      { id: "2", question: "Show the greatest-integer function jumps at integers.", steps: ["[x] = n on [n, n+1)", "LHL at n: n−1, RHL: n", "Jump size 1"], answer: "Jump of 1 at every integer." },
      { id: "3", question: "Find the jump of f(x) = {x+2, x<1; 5−x, x≥1} at x = 1.", steps: ["LHL = 3, RHL = 4", "Jump = RHL − LHL = 1"], answer: "Jump size 1." },
    ],
    numericals: [
      "Post-office/step tariff functions are jump functions — bill jumps at weight thresholds.",
      "sgn(x) at 0: jump from −1 to +1 — size 2.",
    ],
    mcs: [
      { question: "At a jump discontinuity:", options: ["Limit exists", "One-sided limits exist but differ", "Limit is infinite", "Function undefined"], answer: "B", explanation: "Finite but unequal one-sided limits." },
      { question: "The greatest integer function is:", options: ["Continuous", "Jump discontinuous at integers", "Removable", "Infinite"], answer: "B", explanation: "Steps of size 1." },
      { question: "A jump can be removed by:", options: ["Redefining one point", "Nothing — it is not removable", "Changing the domain", "Squaring"], answer: "B", explanation: "No single value bridges both sides." },
    ],
    specialNotes: [
      "Jump size = RHL − LHL — compute both one-sided limits before declaring the size.",
      "Piecewise tariffs and tax brackets are real jump functions — applied examples to quote.",
    ],
    importantTasks: [
      "Compute jumps for three piecewise functions at their joints.",
      "Sketch [x] and sgn(x) marking all jump points.",
    ],
  },
  "infinite-discontinuity": {
    confusion: [
      "❌ 1/x is discontinuous everywhere. ✅ It is continuous on ℝ − {0}; only x = 0 is an infinite discontinuity.",
      "❌ A vertical asymptote means the limit exists. ✅ The one-sided limits diverge — no finite limit exists there.",
    ],
    exercises: [
      { id: "1", question: "Define infinite discontinuity.", steps: ["Function blows up near a", "One or both one-sided limits infinite", "Vertical asymptote at x = a"], answer: "Unbounded behaviour at a point." },
      { id: "2", question: "Analyse f(x) = 1/(x−2)² at x = 2.", steps: ["Denominator ≥ 0, zero at 2", "Both sides → +∞", "Same-sign infinite discontinuity"], answer: "Both sides +∞ (even pole)." },
      { id: "3", question: "Contrast the pole of 1/x and 1/x².", steps: ["1/x: LHL −∞, RHL +∞ (odd pole)", "1/x²: both +∞ (even pole)", "Parity decides the side behaviour"], answer: "Odd pole flips sign; even pole does not." },
    ],
    numericals: [
      "Locate the poles of (x+1)/(x²−3x+2): factor (x−1)(x+2) → poles at 1 and −2.",
      "tan x has infinite discontinuities at π/2 + nπ — the periodic pole family.",
    ],
    mcs: [
      { question: "An infinite discontinuity shows:", options: ["A hole", "A step", "A vertical asymptote", "A corner"], answer: "C", explanation: "Unbounded approach." },
      { question: "1/(x−a)² near a:", options: ["LHL −∞, RHL +∞", "Both +∞", "Both −∞", "Finite"], answer: "B", explanation: "Squared denominator stays positive." },
      { question: "Rational functions are discontinuous exactly at:", options: ["All integers", "Zeros of the denominator", "Zeros of the numerator", "Nowhere"], answer: "B", explanation: "Poles where Q(x) = 0." },
    ],
    specialNotes: [
      "Factor the denominator to find ALL poles before classifying — cancelled factors become removable holes instead.",
      "Vertical asymptote ≠ hole: asymptote = no finite limit; hole = finite limit missing a value.",
    ],
    importantTasks: [
      "Find and classify the discontinuities of two rational functions.",
      "Sketch one odd and one even pole side by side.",
    ],
  },
  "trig-limits": {
    confusion: [
      "❌ lim (sin x)/x needs L'Hôpital always. ✅ The standard limit (or squeeze theorem) is the intended method; L'Hôpital is circular for this one — it depends on sin′ = cos.",
    ],
    exercises: [
      { id: "1", question: "Evaluate lim(x→0) (sin 4x)/(2x).", steps: ["= 4/2 · (sin4x)/(4x)", "Standard limit → 1", "Scale 4/2"], answer: "2." },
      { id: "2", question: "Evaluate lim(x→0) (1 − cos 3x)/x².", steps: ["1 − cos u ≈ u²/2", "= (9x²/2)/x²"], answer: "9/2." },
      { id: "3", question: "Evaluate lim(x→0) (tan x)/x.", steps: ["tan x = sin x/cos x", "(sin x)/x · 1/cos x → 1·1"], answer: "1." },
    ],
    numericals: [
      "lim(x→0) (sin x − x)/x³ = −1/6 (Taylor/squeeze extension).",
      "Squeeze proof sketch: cos x < sin x/x < 1 on (0, π/2) → both bounds → 1.",
    ],
    mcs: [
      { question: "lim(x→0) (sin kx)/(mx) =", options: ["k/m", "m/k", "1", "0"], answer: "A", explanation: "Scale both arguments to the standard form." },
      { question: "lim(x→0) (tan 2x)/(sin 3x) =", options: ["2/3", "3/2", "1", "0"], answer: "A", explanation: "Both → their arguments; ratio 2/3." },
      { question: "The squeeze theorem is used because:", options: ["It is faster", "It bounds sin x/x between two functions with the same limit", "Limits fail", "Of degrees"], answer: "B", explanation: "Geometric sandwich argument." },
    ],
    specialNotes: [
      "Radian measure everywhere — converting degrees silently wrecks the standard limits.",
      "Half-angle identities convert 1 − cos forms into sin² forms — the standard reduction step.",
    ],
    importantTasks: [
      "Evaluate six trig limits using scaling and the two standard forms.",
      "Reproduce the squeeze-theorem diagram for sin x/x.",
    ],
  },
  "log-exp-limits": {
    confusion: [
      "❌ lim (1 + 1/n)ⁿ = 1 because the base → 1. ✅ The exponent grows — the product tends to e ≈ 2.718; base-and-exponent tug-of-war.",
      "❌ ln appears only with base e. ✅ (aˣ − 1)/x → ln a for ANY a > 0 — the limit defines the natural log of the base.",
    ],
    exercises: [
      { id: "1", question: "Evaluate lim(x→0) (e²ˣ − 1)/x.", steps: ["Standard: (eᵏˣ − 1)/x → k", "k = 2"], answer: "2." },
      { id: "2", question: "Evaluate lim(x→0) (3ˣ − 1)/x.", steps: ["Standard → ln 3"], answer: "ln 3 ≈ 1.0986." },
      { id: "3", question: "Evaluate lim(x→∞) (1 + 2/x)ˣ.", steps: ["Rewrite: [(1 + 2/x)^(x/2)]²", "Inner → e"], answer: "e²." },
    ],
    numericals: [
      "lim(x→0) ln(1+x)/x = 1 — the companion standard limit (from e-limit inversion).",
      "Continuous compounding: P(1 + r/n)^(nt) → Pe^(rt) as n → ∞ — the applied e-limit.",
    ],
    mcs: [
      { question: "lim(x→0) (aˣ − 1)/x equals:", options: ["a", "ln a", "1", "eᵃ"], answer: "B", explanation: "The natural-log definitional limit." },
      { question: "lim(n→∞) (1 + k/n)ⁿ =", options: ["1", "e", "eᵏ", "k"], answer: "C", explanation: "Compound-growth limit." },
      { question: "lim(x→0) ln(1 + 5x)/x =", options: ["1", "5", "ln 5", "0"], answer: "B", explanation: "ln(1+u) ≈ u for small u." },
    ],
    specialNotes: [
      "e is DEFINED by the (1 + 1/n)ⁿ limit — this limit is the definition, not a consequence.",
      "Log/exp limits and derivatives share the same standard forms — build the pair table once.",
    ],
    importantTasks: [
      "Evaluate five exp/log limits with the two standard forms.",
      "Derive the continuous-compounding formula from the e-limit.",
    ],
  },
  "limits-exercise-a": {
    confusion: [
      "❌ Every 0/0 limit is 1. ✅ 0/0 is indeterminate — factoring or standard limits decide the actual value.",
    ],
    exercises: [
      { id: "1", question: "Evaluate lim(x→3) (x² − 9)/(x − 3).", steps: ["Factor (x−3)(x+3)", "Cancel", "Substitute 3"], answer: "6." },
      { id: "2", question: "Evaluate lim(x→0) (√(x+4) − 2)/x.", steps: ["Conjugate: multiply by (√(x+4)+2)/(same)", "(x+4−4)/(x(√(x+4)+2)) = 1/(√(x+4)+2)", "Substitute 0"], answer: "1/4." },
      { id: "3", question: "Evaluate lim(x→2) (x³ − 8)/(x − 2).", steps: ["Difference of cubes", "(x−2)(x²+2x+4)/(x−2)", "4 + 4 + 1... substitute 2 → 4+4+4"], answer: "12." },
    ],
    numericals: [
      "lim(x→1) (x² − 3x + 2)/(x² − 1) = (x−1)(x−2)/((x−1)(x+1)) = (x−2)/(x+1) → −1/2.",
      "lim(x→0) (√(1+x) − 1)/x = 1/2 — the conjugate technique's signature result.",
    ],
    mcs: [
      { question: "The conjugate method suits limits with:", options: ["Polynomials", "Square roots", "Trig only", "Logs only"], answer: "B", explanation: "Rationalising clears the 0/0." },
      { question: "lim(x→a) (xⁿ − aⁿ)/(x − a) =", options: ["1", "n·aⁿ⁻¹", "aⁿ", "0"], answer: "B", explanation: "Factorisation generalised — the derivative link." },
      { question: "After cancelling, evaluation is:", options: ["Skipped", "Direct substitution", "Another factoring", "L'Hôpital"], answer: "B", explanation: "The function is now continuous at the point." },
    ],
    specialNotes: [
      "Three 0/0 toolkits: factor, conjugate, standard limits — pick by the integrand's shape.",
      "The (xⁿ − aⁿ)/(x−a) → n·aⁿ⁻¹ result IS differentiation from first principles — flag the link.",
    ],
    importantTasks: [
      "Solve five mixed 0/0 limits choosing the right toolkit each time.",
      "Connect two of them to derivative computations.",
    ],
  },
  "limits-exercise-b": {
    confusion: [
      "❌ ∞/∞ always equals 1. ✅ Compare degrees: ratio of leading coefficients, or 0, or ∞ — three outcomes.",
    ],
    exercises: [
      { id: "1", question: "Evaluate lim(x→∞) (2x² + 3x)/(x² + 5).", steps: ["Divide by x²", "(2 + 3/x)/(1 + 5/x²)"], answer: "2." },
      { id: "2", question: "Evaluate lim(x→∞) (3x + 1)/(x² + 2).", steps: ["Divide by x²", "(3/x + 1/x²)/(1 + 2/x²) → 0/1"], answer: "0." },
      { id: "3", question: "Evaluate lim(x→∞) (x³ + 1)/(2x² + 3).", steps: ["Numerator degree higher", "Grows like x/2"], answer: "∞ (diverges)." },
    ],
    numericals: [
      "Degree rule: top < bottom → 0; equal → leading coefficient ratio; top > bottom → ±∞.",
      "lim(x→∞) (√(x²+x) − x) = 1/2 — conjugate plus degree reasoning combined.",
    ],
    mcs: [
      { question: "If numerator degree < denominator degree, the limit is:", options: ["∞", "0", "1", "Undefined"], answer: "B", explanation: "Denominator dominates." },
      { question: "Equal degrees give:", options: ["0", "Ratio of leading coefficients", "∞", "1"], answer: "B", explanation: "Leading terms decide." },
      { question: "lim(x→∞) (5x²+1)/(3x²+2) =", options: ["5/3", "3/5", "1", "0"], answer: "A", explanation: "Leading coefficients." },
    ],
    specialNotes: [
      "The divide-by-highest-power technique makes degree comparison automatic — show the division in working.",
      "Watch hidden degree: √(x²+x) behaves like x (degree 1), not degree ½ — roots shift parity.",
    ],
    importantTasks: [
      "Evaluate six ∞-type limits covering all three degree cases.",
      "Solve one root-subtraction limit (√(x²+px) − x).",
    ],
  },
  "limits-exercise-c": {
    confusion: [
      "❌ Sandwich/Squeeze is a last resort. ✅ For sin x/x and oscillation-bounded functions it is the primary (and honest) tool.",
    ],
    exercises: [
      { id: "1", question: "State the squeeze (sandwich) theorem.", steps: ["g(x) ≤ f(x) ≤ h(x) near a", "lim g = lim h = L", "Then lim f = L"], answer: "Bounded between two functions with a common limit." },
      { id: "2", question: "Evaluate lim(x→0) x·sin(1/x).", steps: ["−1 ≤ sin(1/x) ≤ 1", "−|x| ≤ x sin(1/x) ≤ |x|", "Both bounds → 0"], answer: "0 (squeeze)." },
      { id: "3", question: "Evaluate lim(x→∞) (sin x)/x.", steps: ["|sin x| ≤ 1", "−1/x ≤ sin x/x ≤ 1/x → 0"], answer: "0." },
    ],
    numericals: [
      "cos x/x² → 0 as x → ∞ (bounded ÷ growing) — squeeze reasoning in one line.",
      "lim(x→0) x²·cos(1/x²) = 0 — the oscillation killer: bounded × vanishing.",
    ],
    mcs: [
      { question: "Bounded function × function tending to 0 gives:", options: ["∞", "0", "1", "Oscillation"], answer: "B", explanation: "Squeeze argument." },
      { question: "The squeeze theorem needs:", options: ["One bound", "Two bounds with equal limits", "Continuity", "Derivatives"], answer: "B", explanation: "Same-limit sandwich." },
      { question: "lim(x→∞) (cos x)/x =", options: ["1", "0", "∞", "Does not exist"], answer: "B", explanation: "Bounded numerator, growing denominator." },
    ],
    specialNotes: [
      "'Bounded × → 0' is the workhorse squeeze pattern — recognise it on sight.",
      "sin(1/x)-type oscillation without the x factor does NOT converge — the x factor is essential.",
    ],
    importantTasks: [
      "Apply the squeeze theorem to four bounded-times-vanishing limits.",
      "Write the two-bound inequality explicitly for each.",
    ],
  },
};

/** class-11 file → topic key */
export const MAP = {
  // algebra
  "algebra/01-function-domain-and-range-of-a-function-inverse-function.json": "functions",
  "algebra/01-logic-and-set-statements-logical-connectives-truth-tables-theorems-based-on-set-operations.json": "logic-sets",
  "algebra/02-real-numbers-geometric-representation-of-real-numbers-interval-absolute-value.json": "real-numbers",
  "algebra/02-sequence-and-series-arithmetic-geometric-harmonic-sequences.json": "sequence-series",
  "algebra/03-function-domain-and-range-of-a-function-inverse-function-composite-function-algebraic-linear-qua.json": "functions",
  "algebra/03-function-domain-range.json": "functions",
  "algebra/03-matrices-and-determinants-transpose-properties-inverse.json": "matrices",
  "algebra/04-curve-sketching-odd-and-even-functions-periodicity-symmetry-about-origin-x-and-y-axis-monotonici.json": "functions",
  "algebra/05-sequence-and-series-arithmetic-geometric-harmonic-sequences-and-series-and-their-properties-a-m-.json": "sequence-series",
  "algebra/05-sequence-series.json": "sequence-series",
  "algebra/06-matrices-and-determinants-transpose-of-a-matrix-and-its-properties-minors-and-cofactors-adjoint-.json": "matrices",
  "algebra/07-quadratic-equation-nature-and-roots-of-a-quadratic-equation-relation-between-roots-and-coefficie.json": "quadratic",
  "algebra/08-complex-number-imaginary-unit-algebra-of-complex-numbers-geometric-representation-absolute-modul.json": "complex",
  "algebra/minors-cofactors-determinants.json": "matrices",
  // analytic-geometry
  "analytic-geometry/01-angle-bisector-a1a2-plus-b1b2-rule.json": "angle-bisector",
  "analytic-geometry/01-straight-line-length-of-perpendicular-from-a-given-point-to-a-given-line-bisectors-of-the-angles.json": "straight-lines",
  "analytic-geometry/02-angle-bisector-worked-example--2.json": "angle-bisector",
  "analytic-geometry/02-angle-bisector-worked-example.json": "angle-bisector",
  "analytic-geometry/02-pair-of-straight-lines-general-equation-of-second-degree-in-x-and-y-condition-for-representing-a.json": "pair-lines",
  "analytic-geometry/03-angle-bisector-tan-theta-verification--2.json": "angle-bisector",
  "analytic-geometry/03-angle-bisector-tan-theta-verification.json": "angle-bisector",
  "analytic-geometry/03-coordinates-in-space-points-in-space-distance-between-two-points-direction-cosines-and-ratios-of.json": "space-coords",
  "analytic-geometry/geometry-9-1.json": "straight-lines",
  // calculus
  "calculus/01-lhopital-rule.json": "limits",
  "calculus/01-limits-and-continuity-limits-of-a-function-indeterminate-forms-algebraic-properties-of-limits-wi.json": "limits",
  "calculus/01-limits-of-function.json": "limits",
  "calculus/02-continuity-of-a-function-types-of-discontinuity-graphs-of-discontinuous-function.json": "continuity",
  "calculus/03-algebraic-properties-of-limits.json": "limits",
  "calculus/03-derivatives-derivative-of-a-function-derivatives-of-algebraic-trigonometric-inverse-trigonometri.json": "differentiation-rules",
  "calculus/04-derivatives-derivative-of-a-function-derivatives-of-algebraic-and-trigonometric-functions.json": "derivatives-basics",
  "calculus/04-limits-algebraic-trig-exp-log.json": "limits",
  "calculus/04-rules-of-differentiation-derivatives-of-parametric-and-implicit-functions-higher-order-derivativ.json": "differentiation-rules",
  "calculus/05-geometric-interpretation-of-derivative-monotonicity-of-a-function-interval-of-monotonicity-extre.json": "applications-derivatives",
  "calculus/05-the-definite-integral-as-an-area-under-a-curve.json": "definite-area",
  "calculus/06-anti-derivatives-integration-using-basic-integrals-integration-by-substitution-and-by-parts-meth.json": "integration",
  "calculus/06-limits-of-exponential-and-logarithmic-functions.json": "limits",
  "calculus/06-types-of-discontinuity.json": "continuity",
  "calculus/07-continuity-of-a-function.json": "continuity",
  "calculus/07-graphs-of-discontinuous-function.json": "continuity",
  "calculus/07-the-definite-integral-the-definite-integral-as-an-area-under-the-given-curve-area-between-two-cu.json": "definite-area",
  "calculus/08-derivatives-definition.json": "derivatives-basics",
  "calculus/09-derivatives-algebraic-trig.json": "derivatives-basics",
  "calculus/10-derivatives-inverse-trig-exp-log.json": "derivatives-basics",
  "calculus/11-rules-of-differentiation.json": "differentiation-rules",
  "calculus/12-parametric-implicit-derivatives.json": "differentiation-rules",
  "calculus/13-higher-order-derivatives.json": "differentiation-rules",
  "calculus/14-geometric-interpretation-derivative.json": "applications-derivatives",
  "calculus/15-monotonicity-extreme-values.json": "applications-derivatives",
  "calculus/16-concavity-points-of-inflection.json": "applications-derivatives",
  "calculus/17-anti-derivatives-integration.json": "integration",
  "calculus/18-integration-substitution-parts.json": "integration",
  "calculus/19-definite-integral.json": "definite-area",
  "calculus/20-area-under-curve.json": "definite-area",
  "calculus/21-area-between-two-curves.json": "definite-area",
  "calculus/continuity.json": "continuity",
  "calculus/indeterminate-forms.json": "limits",
  "calculus/limit5-01.json": "limits",
  "calculus/limitc.json": "limits",
  "calculus/limits-intro.json": "limits",
  "calculus/limits.json": "limits",
  "calculus/limits5-1.json": "limits",
  "calculus/limits5-2.json": "limits",
  "calculus/limits5-3.json": "limits",
  // computational-methods-or-mechanics
  "computational-methods-or-mechanics/01-numerical-computation-roots-of-algebraic-and-transcendental-equations-bisection-and-newton-raphs.json": "numerical-roots",
  "computational-methods-or-mechanics/02-mechanics-statics-and-dynamics.json": "statics",
  "computational-methods-or-mechanics/02-numerical-integration-trapezoidal-rule-and-simpson-s-rule.json": "numerical-integration",
  "computational-methods-or-mechanics/03-mechanics-optional-statics-forces-and-resultant-forces-parallelogram-law-of-forces-composition-a.json": "statics",
  "computational-methods-or-mechanics/04-mechanics-optional-dynamics-motion-of-particle-in-a-straight-line-motion-with-uniform-accelerati.json": "dynamics",
  // limits-and-continuity (granular unit)
  "limits-and-continuity/01-introduction-to-limits-and-continuity.json": "intro-limits",
  "limits-and-continuity/02-function-definition-and-notation.json": "function-notation",
  "limits-and-continuity/03-value-of-function-at-a-point.json": "value-at-point",
  "limits-and-continuity/04-right-hand-limit.json": "right-limit",
  "limits-and-continuity/05-left-hand-limit.json": "left-limit",
  "limits-and-continuity/06-existence-of-limit.json": "existence-limit",
  "limits-and-continuity/07-standard-limits.json": "standard-limits",
  "limits-and-continuity/08-continuity-intuitive.json": "continuity-intuitive",
  "limits-and-continuity/09-continuity-formal.json": "continuity-formal",
  "limits-and-continuity/10-removable-discontinuity.json": "removable-discontinuity",
  "limits-and-continuity/11-jump-discontinuity.json": "jump-discontinuity",
  "limits-and-continuity/12-infinite-discontinuity.json": "infinite-discontinuity",
  "limits-and-continuity/13-trigonometric-limits.json": "trig-limits",
  "limits-and-continuity/14-log-exp-limits.json": "log-exp-limits",
  "limits-and-continuity/15-exercise-15-1.json": "limits-exercise-a",
  "limits-and-continuity/16-exercise-15-2.json": "limits-exercise-b",
  "limits-and-continuity/17-exercise-15-3.json": "limits-exercise-c",
  // statistics-and-probability
  "statistics-and-probability/01-measure-of-dispersion-standard-deviation-variance-coefficient-of-variation-skewness-karl-pearson.json": "dispersion",
  "statistics-and-probability/02-probability-independent-cases-mathematical-and-empirical-definition-of-probability-two-basic-law.json": "probability-basics",
  // trigonometry
  "trigonometry/01-inverse-circular-functions.json": "inverse-circular",
  "trigonometry/02-trigonometric-equations-and-general-values.json": "trig-equations",
  "trigonometry/06-trigonometric-ratios-and-identities.json": "trig-equations",
  // vectors
  "vectors/01-collinear-and-non-collinear-vectors-coplanar-and-non-coplanar-vectors.json": "linear-combination",
  "vectors/01-collinear-non-collinear-vectors.json": "linear-combination",
  "vectors/01-vector-algebra-types-addition-and-scalar-multiplication.json": "vector-basics",
  "vectors/02-dot-product-and-its-applications.json": "dot-product",
  "vectors/02-dot-product-of-two-vectors.json": "dot-product",
  "vectors/02-linear-combination-of-vectors-linearly-dependent-and-independent-vectors.json": "linear-combination",
  "vectors/02-linear-combination-vectors.json": "linear-combination",
  "vectors/03-cross-product-and-its-applications.json": "cross-product",
  "vectors/03-cross-product-of-two-vectors.json": "cross-product",
  "vectors/04-scalar-and-vector-triple-products.json": "triple-products",
  "vectors/05-applications-work-torque-angular-momentum.json": "vector-applications",
};
