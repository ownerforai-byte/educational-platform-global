// Mathematics — empty-tab fill data, part 5: Class 12 limits/continuity,
// linear programming, probability, 3D geometry, vector algebra.

export const TOPICS = {
  "l12-concept": {
    exercises: [
      { id: "1", question: "Give the physical interpretation of a limit.", steps: ["Instantaneous velocity = lim Δt→0 Δs/Δt", "Slope of tangent = lim Δx→0 Δy/Δx", "Limits capture 'approaching' behaviour"], answer: "Limits define instantaneous rates and tangent slopes." },
      { id: "2", question: "Evaluate lim(x→1) (x² + 2x + 3).", steps: ["Polynomial — direct substitution", "1 + 2 + 3"], answer: "6." },
      { id: "3", question: "When does lim(x→a) f(x) = f(a) hold automatically?", steps: ["When f is continuous at a", "Polynomials, sin, cos, eˣ qualify", "Rational functions at non-poles"], answer: "At continuity points." },
    ],
    numericals: [
      "Velocity from s = t²: v(3) = lim(h→0)[(3+h)² − 9]/h = 6 m/s — the derivative as a limit.",
      "lim(x→2) (x² − 3x + 2)/(x − 2) = (x−1) → 1 — factor and substitute.",
    ],
    examNotes: [
      "12-level limit questions expect: classify form → choose method (substitution/factor/standard) → evaluate — write the classification.",
      "Link limits to derivatives explicitly — the whole calculus chain rests on this definition.",
    ],
    mcs: [
      { question: "The derivative is defined as a:", options: ["Product", "Limit of a difference quotient", "Integral", "Series"], answer: "B", explanation: "lim [f(x+h) − f(x)]/h." },
      { question: "Direct substitution works when the function is:", options: ["Any function", "Continuous at the point", "Linear only", "Undefined"], answer: "B", explanation: "Continuity makes limit = value." },
      { question: "lim(h→0) ((2+h)³ − 8)/h =", options: ["8", "12", "6", "0"], answer: "B", explanation: "Derivative of x³ at x = 2 = 3·4 = 12." },
    ],
    specialNotes: [
      "Physical interpretation questions (velocity, slope) reward the two-line limit setup — show Δx → 0 explicitly.",
      "Graphical reading: open/closed dots encode limit vs value distinctions.",
    ],
    importantTasks: [
      "Compute two derivatives from the limit definition.",
      "Evaluate five limits classifying each form first.",
    ],
    importantNotes: [
      "Derivative = limit of the difference quotient; tangent slope = limit of secant slopes.",
      "Substitution is legal exactly at continuity points.",
    ],
  },
  "l12-standard": {
    exercises: [
      { id: "1", question: "Evaluate lim(x→0) (sin 5x)/(tan 3x).", steps: ["sin5x ≈ 5x, tan3x ≈ 3x (standard limits)", "5/3"], answer: "5/3." },
      { id: "2", question: "Evaluate lim(x→0) (1 − cos 4x)/(2x²).", steps: ["1 − cos4x ≈ (4x)²/2 = 8x²", "8x²/2x²"], answer: "4." },
      { id: "3", question: "Evaluate lim(x→0) (ln(1+3x))/x.", steps: ["ln(1+u) ≈ u", "3x/x"], answer: "3." },
    ],
    numericals: [
      "lim(x→0) (e^(5x) − 1)/(sin 2x) = 5/2 — pair the exp and sine standard limits.",
      "lim(x→∞) (1 + 3/x)^(2x) = e⁶ — rewrite to the compound form ((1+k/n)^(n/k))^k.",
    ],
    examNotes: [
      "Standard-limit toolbox: sin u/u → 1, (1−cos u)/u² → 1/2, (eᵏᵘ−1)/u → k, ln(1+u)/u → 1, (1+k/n)ⁿ → eᵏ.",
      "Rescale arguments to match the standard form BEFORE applying — show the rescaling step.",
    ],
    mcs: [
      { question: "lim(x→0) (tan 4x)/(sin 2x) =", options: ["2", "1/2", "1", "4"], answer: "A", explanation: "4x/2x = 2 in the small-angle limit." },
      { question: "lim(x→0) (1 − cos x)/(3x²) =", options: ["1/2", "1/6", "3", "1"], answer: "B", explanation: "(1/2)/3 = 1/6." },
      { question: "lim(x→0) (aˣ − bˣ)/x =", options: ["a − b", "ln a − ln b", "ln(ab)", "0"], answer: "B", explanation: "Split into (aˣ−1)/x − (bˣ−1)/x." },
    ],
    specialNotes: [
      "Small-angle equivalences (sin u ≈ u, tan u ≈ u, ln(1+u) ≈ u, eᵘ−1 ≈ u) compress every standard-limit question.",
      "Keep a one-page equivalences card — these five lines solve 90% of the limit paper.",
    ],
    importantTasks: [
      "Evaluate six limits by equivalence substitution.",
      "Derive two equivalences from the standard limits.",
    ],
    importantNotes: [
      "Equivalences at 0: sin u ≈ u; tan u ≈ u; 1−cos u ≈ u²/2; eᵘ−1 ≈ u; ln(1+u) ≈ u.",
      "Rescale (kx → u) before applying; equivalences may replace factors inside products/quotients.",
    ],
  },
  "l12-indeterminate": {
    exercises: [
      { id: "1", question: "List the indeterminate forms.", steps: ["0/0, ∞/∞, 0·∞, ∞−∞", "1^∞, 0⁰, ∞⁰", "Each needs conversion before evaluation"], answer: "The seven classical indeterminate forms." },
      { id: "2", question: "Evaluate lim(x→0) x·ln x.", steps: ["0·∞ form", "Rewrite ln x/(1/x) → ∞/∞", "L'Hôpital: (1/x)/(−1/x²) = −x → 0"], answer: "0." },
      { id: "3", question: "Evaluate lim(x→0⁺) xˣ.", steps: ["1^... no — 0⁰ form", "ln y = x ln x → 0 (from previous)", "y → e⁰ = 1"], answer: "1." },
    ],
    numericals: [
      "lim(x→∞) (1 + a/x)ˣ = eᵃ — the 1^∞ template via logarithm.",
      "lim(x→π/2) (sec x − tan x) = 0 — the ∞−∞ form solved by rewriting with (1−sin x)/cos x.",
    ],
    examNotes: [
      "For 1^∞ and 0⁰: take ln first, evaluate the log-limit, then exponentiate — the two-step frame.",
      "L'Hôpital applies ONLY to 0/0 and ∞/∞ — convert other forms first, then differentiate.",
    ],
    mcs: [
      { question: "Which is NOT indeterminate?", options: ["0/0", "∞/∞", "5/0", "0·∞"], answer: "C", explanation: "5/0 → ±∞ definitively." },
      { question: "lim(x→0⁺) x ln x =", options: ["1", "0", "∞", "−1"], answer: "B", explanation: "Log grows slower than 1/x falls." },
      { question: "For 1^∞ forms, first take:", options: ["The derivative", "The logarithm", "The reciprocal", "The square"], answer: "B", explanation: "ln converts the power to a product." },
    ],
    specialNotes: [
      "ln is the universal converter for power-form indeterminacy — memorise the ln-then-exponentiate pattern.",
      "∞−∞ yields to algebra (common denominator or conjugate) more often than to L'Hôpital.",
    ],
    importantTasks: [
      "Evaluate one example of each indeterminate form.",
      "Solve one 1^∞ limit via the logarithm route.",
    ],
    importantNotes: [
      "Seven indeterminate forms: 0/0, ∞/∞, 0·∞, ∞−∞, 1^∞, 0⁰, ∞⁰.",
      "Powers → logs first; products → quotients; differences → common denominators.",
    ],
  },
  "l12-continuity": {
    exercises: [
      { id: "1", question: "State the three continuity conditions at a point.", steps: ["f(a) defined", "lim(x→a) f exists", "limit = f(a)"], answer: "All three together define continuity." },
      { id: "2", question: "Where is f(x) = (x+2)/(x²−4) discontinuous?", steps: ["Denominator zero at x = ±2", "At x = −2: removable (factor cancels)", "At x = 2: infinite (pole)"], answer: "Removable at −2, infinite at 2." },
      { id: "3", question: "Find k for continuity: f(x) = {kx², x ≤ 2; 3x + k, x > 2}.", steps: ["Match at 2: 4k = 6 + k", "k = 2"], answer: "k = 2." },
    ],
    numericals: [
      "Continuity of sin x/x after defining f(0) = 1 — the repaired sinc function.",
      "Algebraic/trig/exp/log functions are continuous on their domains — state the general theorem.",
    ],
    examNotes: [
      "Discontinuity classification (removable/jump/infinite) with one-line reasons is the standard 3-mark question.",
      "Unknown-constant problems: equate one-sided limits at the joint — one linear equation.",
    ],
    mcs: [
      { question: "Continuity requires:", options: ["Limit exists", "Value exists", "Limit = value", "Differentiability"], answer: "C", explanation: "The third condition is the binding one." },
      { question: "Polynomials are continuous:", options: ["On positives", "Everywhere", "At integers", "Nowhere"], answer: "B", explanation: "All ℝ." },
      { question: "f(x) = |x| is:", options: ["Discontinuous at 0", "Continuous but not differentiable at 0", "Differentiable", "Undefined"], answer: "B", explanation: "Corner, not a break." },
    ],
    specialNotes: [
      "Every elementary function is continuous on its domain — discontinuities only at poles, joints and definitions.",
      "Continuous on closed interval ⇒ bounded (EVT) — the theorem behind max/min existence.",
    ],
    importantTasks: [
      "Classify discontinuities of four functions with reasons.",
      "Solve two unknown-constant continuity problems.",
    ],
    importantNotes: [
      "Continuity = limit exists AND equals the value — test all three legs.",
      "Elementary functions are continuous wherever defined; look only at poles/joints.",
    ],
  },
  "l12-differentiability": {
    exercises: [
      { id: "1", question: "Define differentiability at a point via one-sided derivatives.", steps: ["Left derivative: lim(h→0⁻) [f(a+h) − f(a)]/h", "Right derivative similarly", "Equal ⇒ differentiable"], answer: "Left and right derivative exist and agree." },
      { id: "2", question: "Show |x| is not differentiable at 0.", steps: ["Right derivative: +1", "Left derivative: −1", "Disagree → no derivative"], answer: "One-sided slopes ±1 differ — corner." },
      { id: "3", question: "State the relation between differentiability and continuity.", steps: ["Differentiable ⇒ continuous (proof via limit algebra)", "Continuous ⇏ differentiable (|x| counterexample)", "One-way implication"], answer: "Differentiability is strictly stronger." },
    ],
    numericals: [
      "f(x) = x² for x ≤ 1, 2x−1 for x > 1: continuous at 1 (1 = 1); left derivative 2 = right derivative 2 → differentiable.",
      "f(x) = x|x| is differentiable everywhere (smoothing the corner) — a contrast to |x|.",
    ],
    examNotes: [
      "Differentiability checks: compute both one-sided derivatives at the joint — unequal means non-differentiable.",
      "The theorem chain: differentiable → continuous → limit exists — quote in increasing-weakness order.",
    ],
    mcs: [
      { question: "Differentiability implies:", options: ["Discontinuity", "Continuity", "Uniform continuity only", "Nothing"], answer: "B", explanation: "Smoothness forces no gaps." },
      { question: "A corner point has:", options: ["No limit", "One-sided slopes that differ", "Infinite slope", "No value"], answer: "B", explanation: "Left ≠ right derivative." },
      { question: "If f is differentiable at a, the derivative equals:", options: ["The left derivative", "The right derivative", "Both (they agree)", "Zero"], answer: "C", explanation: "Common value of the one-sided derivatives." },
    ],
    specialNotes: [
      "Vertical tangents (y = x^(1/3) at 0) are continuous with infinite slope — a third failure mode besides corners.",
      "Piecewise differentiability checks happen at the joints only — interior pieces are smooth by construction.",
    ],
    importantTasks: [
      "Test differentiability of three piecewise functions at their joints.",
      "Prove differentiable ⇒ continuous in four lines.",
    ],
    importantNotes: [
      "Differentiable ⇔ one-sided derivatives exist and agree — the operational test.",
      "differentiable ⊂ continuous (strict): |x| is the canonical counterexample.",
    ],
  },
  "lp-formulation": {
    exercises: [
      { id: "1", question: "Define LPP and its components.", steps: ["Objective function — linear function to maximise/minimise", "Constraints — linear inequalities/equations", "Non-negativity — x, y ≥ 0"], answer: "Objective + constraints + non-negativity." },
      { id: "2", question: "Formulate: a diet needs ≥ 2 units protein and ≥ 3 units carbs; food A gives (1,2) at Rs 4, food B gives (2,1) at Rs 3. Minimise cost.", steps: ["Variables: x = units A, y = units B", "Minimise Z = 4x + 3y", "x + 2y ≥ 2, 2x + y ≥ 3, x,y ≥ 0"], answer: "Z = 4x + 3y subject to the three constraints." },
      { id: "3", question: "Why must constraints be linear?", steps: ["Graphical method relies on straight-line boundaries", "Feasible region = convex polygon", "Corner-point theorem needs linearity"], answer: "Linearity gives the convex polygon structure." },
    ],
    numericals: [
      "Manufacturer problem: two products, machine-hours and labour constraints → two inequalities; maximise profit — the standard frame.",
      "Convert 'at most 40 hours' to 2x + 3y ≤ 40 and 'at least' to ≥ — inequality direction vocabulary.",
    ],
    examNotes: [
      "Formulation marks: define variables in WORDS, write objective, write each constraint with units — the full sentence frame.",
      "Non-negativity constraints are part of the formulation — omitting them loses a mark.",
    ],
    mcs: [
      { question: "The objective function in LPP is:", options: ["A constraint", "A linear function to optimise", "Always minimised", "Non-linear"], answer: "B", explanation: "Z = ax + by form." },
      { question: "The feasible region of an LPP is:", options: ["A circle", "A convex polygon", "Any shape", "A line"], answer: "B", explanation: "Intersection of half-planes." },
      { question: "Non-negativity constraints mean:", options: ["x = y", "x, y ≥ 0", "x + y = 0", "No constraints"], answer: "B", explanation: "Physical quantities cannot be negative." },
    ],
    specialNotes: [
      "Slack variables convert inequalities to equations for the algebraic (simplex) view — mention for context.",
      "Real modelling: read the units off the constraint sentences — mismatched units wreck the formulation.",
    ],
    importantTasks: [
      "Formulate two LPPs from word problems with complete variable definitions.",
      "Identify objective, constraints and non-negativity in a given formulation.",
    ],
    importantNotes: [
      "LPP = objective (optimise) + linear constraints + x,y ≥ 0.",
      "Variables must be defined in words before any inequality is written.",
    ],
  },
  "lp-graphical": {
    exercises: [
      { id: "1", question: "Describe the graphical method steps.", steps: ["Draw each constraint as a line, shade the feasible side", "Feasible region = common shaded area", "Evaluate Z at each corner vertex"], answer: "Plot → feasible region → corner-point evaluation." },
      { id: "2", question: "State the corner-point theorem.", steps: ["Optimum of a linear objective occurs at a vertex of the feasible region", "Bounded region → max and min both exist", "Evaluate Z at all vertices"], answer: "The optimum sits at a corner (vertex)." },
      { id: "3", question: "When is the LPP infeasible or unbounded?", steps: ["Infeasible — no common shaded region", "Unbounded — region open in the optimising direction", "Check by inspecting the region"], answer: "Empty region or unbounded objective direction." },
    ],
    numericals: [
      "Max Z = 3x + 4y over vertices (0,0), (4,0), (0,3), (2,2) → Z values 0, 12, 12, 14 → max 14 at (2,2).",
      "Open region: Z = x + y with x + y ≥ 2, x,y ≥ 0 is unbounded — no maximum.",
    ],
    examNotes: [
      "Graphical answers need the plotted region AND a vertex table — the table is where the marks concentrate.",
      "Always state whether the region is bounded before claiming max/min exist.",
    ],
    mcs: [
      { question: "The optimal LPP solution lies:", options: ["Anywhere in the region", "At a corner point", "At the origin", "On a curve"], answer: "B", explanation: "Corner-point theorem." },
      { question: "An unbounded feasible region may give:", options: ["Always a max", "No finite optimum", "A circle", "Two optima only"], answer: "B", explanation: "Objective can grow forever." },
      { question: "Infeasibility means:", options: ["No vertices", "No common feasible region", "Z = 0", "Multiple optima"], answer: "B", explanation: "Constraints contradict." },
    ],
    specialNotes: [
      "Multiple optima occur when the objective line is parallel to an edge — the whole edge optimises.",
      "Integer solutions are not guaranteed by the graphical method — note the practical caveat.",
    ],
    importantTasks: [
      "Solve two LPPs graphically with full vertex tables.",
      "Construct one infeasible and one unbounded example.",
    ],
    importantNotes: [
      "Graphical method: plot → intersect → vertices → evaluate Z — four steps, always.",
      "Bounded region ⇒ optimum exists at a vertex; unbounded needs a direction check.",
    ],
  },
  "lp-maxmin": {
    exercises: [
      { id: "1", question: "Maximise Z = 5x + 4y subject to x ≤ 4, y ≤ 6, x + y ≤ 9, x,y ≥ 0.", steps: ["Vertices: (0,0), (4,0), (4,5), (3,6), (0,6)", "Z: 0, 20, 40, 39, 24", "Max at (4,5)"], answer: "Z = 40 at x = 4, y = 5." },
      { id: "2", question: "How do you minimise with a lower-bound constraint set?", steps: ["Same method — corner evaluation", "Minimum of Z at a vertex", "Feasible region often unbounded below-left"], answer: "Same corner-point procedure; pick the smallest Z." },
      { id: "3", question: "What does a diet problem minimise?", steps: ["Cost objective", "Subject to nutrition minimums", "Classic minimisation LPP"], answer: "Cost subject to ≥ nutrient constraints." },
    ],
    numericals: [
      "Minimisation Z = 2x + 3y with x + y ≥ 4, x ≥ 1, y ≥ 1: vertices (1,3), (3,1) → Z = 11, 9 → min 9.",
      "Transportation flavour: supply ≤ capacities, demand ≥ requirements — both ≥ and ≤ constraints mix.",
    ],
    examNotes: [
      " Maximisation and minimisation share the machinery — only the choice of best vertex flips.",
      "For minimisation with ≥ constraints, the origin is usually infeasible — the region sits away from O.",
    ],
    mcs: [
      { question: "In a minimisation LPP the best vertex has:", options: ["Largest Z", "Smallest Z", "Z = 0", "No Z"], answer: "B", explanation: "Minimise = smallest objective value." },
      { question: "Multiple optimal solutions appear when:", options: ["Region is a point", "Objective is parallel to a binding edge", "Z is negative", "Constraints are equalities"], answer: "B", explanation: "Constant Z along that edge." },
      { question: "Diet problems typically:", options: ["Maximise nutrients", "Minimise cost", "Maximise weight", "Ignore constraints"], answer: "B", explanation: "Cheapest way to meet nutrition." },
    ],
    specialNotes: [
      "Read the question's direction (max profit vs min cost) before choosing the vertex — misreading flips the answer.",
      "Binding constraints (through the optimal vertex) identify which resources are exhausted — the managerial reading.",
    ],
    importantTasks: [
      "Solve one maximisation and one minimisation LPP completely.",
      "Identify the binding constraints at an optimum and interpret them.",
    ],
    importantNotes: [
      "Same corner-point method for max and min; direction decides which vertex wins.",
      "Binding constraints pass through the optimal vertex — interpret them as exhausted resources.",
    ],
  },
  "prob-conditional": {
    exercises: [
      { id: "1", question: "Define conditional probability.", steps: ["P(A|B) = P(A∩B)/P(B)", "Probability of A given B occurred", "P(B) > 0 required"], answer: "P(A|B) = P(A∩B)/P(B)." },
      { id: "2", question: "State the multiplication theorem.", steps: ["P(A∩B) = P(A)·P(B|A) = P(B)·P(A|B)", "Chain version for three events", "Order of conditioning matters"], answer: "P(A∩B) = P(A)P(B|A)." },
      { id: "3", question: "Two cards drawn without replacement. P(both kings)?", steps: ["P(1st king) = 4/52", "P(2nd king | 1st) = 3/51", "Product = 12/2652 = 1/221"], answer: "1/221." },
    ],
    numericals: [
      "Urn problem: 3 red, 2 black; draw two without replacement — P(RR) = (3/5)(2/4) = 3/10.",
      "Conditional reduces the sample space: P(A|B) re-weights the universe to B — the mental model.",
    ],
    examNotes: [
      "Without replacement = conditional probabilities chained — compute successive fractions explicitly.",
      "Distinguish P(A∩B) from P(A|B) in notation — the bar means 'given', not multiplication.",
    ],
    mcs: [
      { question: "P(A|B) equals:", options: ["P(A)P(B)", "P(A∩B)/P(B)", "P(A) + P(B)", "P(B|A)"], answer: "B", explanation: "Conditioning shrinks the universe to B." },
      { question: "The multiplication theorem states P(A∩B) =", options: ["P(A) + P(B)", "P(A)P(B|A)", "P(A)/P(B)", "P(A|B)/P(B)"], answer: "B", explanation: "Chain rule foundation." },
      { question: "If P(A|B) = P(A), then A and B are:", options: ["Exclusive", "Independent", "Identical", "Complementary"], answer: "B", explanation: "B carries no information about A." },
    ],
    specialNotes: [
      "With replacement → independent draws; without → conditional — the physical setup decides the formula.",
      "Tree diagrams encode conditional probabilities on branches — multiply along paths.",
    ],
    importantTasks: [
      "Solve two without-replacement problems with tree diagrams.",
      "Prove P(A∩B∩C) = P(A)P(B|A)P(C|A∩B).",
    ],
    importantNotes: [
      "P(A|B) = P(A∩B)/P(B); multiplication: P(A∩B) = P(A)P(B|A).",
      "Conditioning = new sample space; tree diagrams multiply along branches.",
    ],
  },
  "prob-independent": {
    exercises: [
      { id: "1", question: "Define independent events.", steps: ["P(A∩B) = P(A)P(B)", "Occurrence of one does not affect the other", "Equivalent to P(A|B) = P(A)"], answer: "Product rule holds." },
      { id: "2", question: "A coin and a die are thrown. P(head and six)?", steps: ["Independent experiments", "P = (1/2)(1/6) = 1/12"], answer: "1/12." },
      { id: "3", question: "Contrast independent with mutually exclusive.", steps: ["Independent — both can occur; probabilities multiply", "Exclusive — cannot both occur; P(A∩B) = 0", "Exclusive events (both with positive probability) are never independent"], answer: "Opposite concepts — often confused." },
    ],
    numericals: [
      "P(at least one head in 3 tosses) = 1 − (1/2)³ = 7/8 — independence of tosses powers the complement.",
      "System reliability: components with failure probabilities p₁, p₂ in series fail with probability... series works if both work → P(success) = (1−p₁)(1−p₂).",
    ],
    examNotes: [
      "'Both positive probability and mutually exclusive' ⇒ dependent — the classic conceptual check.",
      "At-least problems: complement × independence — write P(none) first.",
    ],
    mcs: [
      { question: "Independent events satisfy:", options: ["P(A∩B) = 0", "P(A∩B) = P(A)P(B)", "P(A∪B) = 1", "P(A) = P(B)"], answer: "B", explanation: "The defining product rule." },
      { question: "Mutually exclusive events with P(A), P(B) > 0 are:", options: ["Independent", "Dependent", "Identical", "Complementary"], answer: "B", explanation: "P(A∩B) = 0 ≠ P(A)P(B)." },
      { question: "Three independent events all occur with probability:", options: ["Sum", "Product", "Min", "Average"], answer: "B", explanation: "Extend the product rule." },
    ],
    specialNotes: [
      "Independence is a property of probabilities, not of looks — verify via the product rule, never by intuition alone.",
      "Series vs parallel reliability: series multiplies successes; parallel multiplies failures — the applied frame.",
    ],
    importantTasks: [
      "Verify independence for two event pairs from a contingency table.",
      "Solve one series-circuit reliability problem.",
    ],
    importantNotes: [
      "Independent: P(A∩B) = P(A)P(B) ⇔ P(A|B) = P(A).",
      "Exclusive ≠ independent — exclusive events cannot co-occur, independent events can.",
    ],
  },
  "prob-bayes": {
    exercises: [
      { id: "1", question: "State the total probability theorem.", steps: ["Partition: B₁, B₂, … exhaust the space", "P(A) = ΣP(Bᵢ)P(A|Bᵢ)", "Weighted average of conditional probabilities"], answer: "P(A) = Σ P(Bᵢ)P(A|Bᵢ)." },
      { id: "2", question: "State Bayes' theorem.", steps: ["P(Bᵢ|A) = P(Bᵢ)P(A|Bᵢ)/P(A)", "Reverse conditioning — cause from effect", "Denominator is the total probability"], answer: "P(Bᵢ|A) = P(Bᵢ)P(A|Bᵢ) / Σ P(Bⱼ)P(A|Bⱼ)." },
      { id: "3", question: "Factory I produces 2% defectives (60% of output), factory II 1% (40%). An item is defective — probability it came from I?", steps: ["P(D) = 0.6(0.02) + 0.4(0.01) = 0.016", "P(I|D) = 0.012/0.016"], answer: "3/4." },
    ],
    numericals: [
      "Two-urn problem: ball drawn from a randomly chosen urn — reverse-assign with Bayes.",
      "Medical test: 99% sensitivity, 5% false positive, 1% prevalence → P(disease|positive) ≈ 0.166 — the base-rate lesson.",
    ],
    examNotes: [
      "Bayes answers: define the partition, compute the total probability denominator, then the ratio — the three-step frame.",
      "Prior vs posterior vocabulary: P(Bᵢ) prior, P(Bᵢ|A) posterior — quote the terms.",
    ],
    mcs: [
      { question: "Bayes' theorem computes:", options: ["P(A∩B)", "P(cause|effect)", "P(A∪B)", "P(A)P(B)"], answer: "B", explanation: "Posterior probability of the partition cell." },
      { question: "The denominator in Bayes is:", options: ["1", "P(A) by total probability", "P(B|A)", "0"], answer: "B", explanation: "Normalising total probability." },
      { question: "Total probability requires the partition to be:", options: ["Independent", "Exhaustive (and mutually exclusive)", "Equal", "Binary"], answer: "B", explanation: "Complete cover, no overlaps." },
    ],
    specialNotes: [
      "Base-rate fallacy: rare conditions make positive tests weak evidence — the classic Bayes teaching example.",
      "Tree diagram layout: partitions as first branches, event as second — multiply along, then re-normalise.",
    ],
    importantTasks: [
      "Solve two Bayes problems (factory, test) with complete partitions.",
      "Compute a total probability before the posterior in each.",
    ],
    importantNotes: [
      "Total probability: P(A) = Σ P(Bᵢ)P(A|Bᵢ) over an exhaustive partition.",
      "Bayes: posterior = prior·likelihood ÷ total probability.",
    ],
  },
  "prob-rv": {
    exercises: [
      { id: "1", question: "Define a random variable with an example.", steps: ["Real-valued function on the sample space", "X = number of heads in 3 tosses: 0,1,2,3", "Discrete vs continuous types"], answer: "A numerical valued function of outcomes." },
      { id: "2", question: "State the properties of a probability distribution.", steps: ["0 ≤ pᵢ ≤ 1 for each value", "Σpᵢ = 1", "Table: xᵢ with probabilities pᵢ"], answer: "Non-negative, total 1." },
      { id: "3", question: "X = number of tails in 2 tosses. Write the distribution.", steps: ["P(0) = 1/4, P(1) = 1/2, P(2) = 1/4", "Sum = 1 ✓"], answer: "(0: 1/4, 1: 1/2, 2: 1/4)." },
    ],
    numericals: [
      "Missing probability: values 1,2,3 with p = 0.2, 0.3, k → k = 0.5.",
      "Distribution from a two-dice sum: P(sum = 7) = 6/36 = 1/6 — build the full 11-row table.",
    ],
    examNotes: [
      "Distribution tables must sum to 1 — use the check to find unknowns.",
      "Distinguish the random variable (function) from its values (numbers) in definitions.",
    ],
    mcs: [
      { question: "A random variable is:", options: ["Always positive", "A real function on outcomes", "An event", "A probability"], answer: "B", explanation: "Outcome → number mapping." },
      { question: "The probabilities in a distribution sum to:", options: ["0", "1", "n", "∞"], answer: "B", explanation: "Total certainty." },
      { question: "A discrete random variable takes:", options: ["Any real value", "Countable values", "Only 0/1", "Negative values only"], answer: "B", explanation: "Countable support." },
    ],
    specialNotes: [
      "Bernoulli trial: two outcomes (success/failure) — the atom of every discrete distribution.",
      "Continuous RVs use density functions (area = probability) — contrast with point probabilities.",
    ],
    importantTasks: [
      "Build the distribution for two dice (sum) and verify the sum.",
      "Find the unknown probability in three given tables.",
    ],
    importantNotes: [
      "Distribution table: values xᵢ with pᵢ ≥ 0 summing to 1.",
      "Random variable = numerical outcome function; discrete vs continuous by support.",
    ],
  },
  "prob-meanvar": {
    exercises: [
      { id: "1", question: "Define the mean (expectation) of a random variable.", steps: ["E(X) = Σxᵢpᵢ", "Weighted average by probabilities", "Long-run average value"], answer: "E(X) = Σ xᵢpᵢ." },
      { id: "2", question: "Define variance and SD of a random variable.", steps: ["Var(X) = E(X²) − [E(X)]²", "SD = √Var", "Spread around the mean"], answer: "Var = E(X²) − μ²; σ = √Var." },
      { id: "3", question: "For X = 0,1,2 with p = 1/4, 1/2, 1/4, find mean and variance.", steps: ["E(X) = 0 + 1/2 + 1/2 = 1", "E(X²) = 0 + 1/2 + 1 = 3/2", "Var = 3/2 − 1 = 1/2"], answer: "Mean 1, variance 1/2." },
    ],
    numericals: [
      "Fair die: E(X) = 3.5, Var = 35/12 ≈ 2.92 — the canonical table computation.",
      "Linearity: E(aX + b) = aE(X) + b — expectation is linear, variance is not (Var(aX) = a²Var(X)).",
    ],
    examNotes: [
      "Compute E(X²) separately from [E(X)]² — the variance formula needs BOTH; conflating them is the standard error.",
      "Interpretation line: mean = centre, SD = typical spread — quote both in word answers.",
    ],
    mcs: [
      { question: "E(X) equals:", options: ["Σpᵢ", "Σxᵢpᵢ", "x̄ of values only", "1"], answer: "B", explanation: "Probability-weighted average." },
      { question: "Var(X) =", options: ["E(X)²", "E(X²) − E(X)²", "E(X²)", "σ"], answer: "B", explanation: "Second moment minus square of first." },
      { question: "Var(aX) =", options: ["aVar(X)", "a²Var(X)", "Var(X)", "a²Var(X) + b"], answer: "B", explanation: "Scaling squares; shifts do not affect variance." },
    ],
    specialNotes: [
      "E(g(X)) = Σg(xᵢ)pᵢ — compute moments of transformed variables directly from the table.",
      "SD units match X's units; variance units are squared — quote units in interpretation answers.",
    ],
    importantTasks: [
      "Compute mean and variance for two distributions including the fair die.",
      "Prove E(aX+b) = aE(X)+b from the definition.",
    ],
    importantNotes: [
      "E(X) = Σxᵢpᵢ; Var(X) = E(X²) − μ²; σ = √Var.",
      "E is linear; Var(aX+b) = a²Var(X) — shifts don't spread.",
    ],
  },
  "prob-binomial": {
    exercises: [
      { id: "1", question: "State the binomial distribution and its conditions.", steps: ["P(X = r) = ⁿCᵣ pʳ q^(n−r)", "n fixed trials, p constant, two outcomes, independent trials", "q = 1 − p"], answer: "P(X=r) = ⁿCᵣ pʳq^(n−r), r = 0…n." },
      { id: "2", question: "Find the mean and variance of a binomial distribution.", steps: ["Mean = np", "Variance = npq", "SD = √(npq)"], answer: "Mean np, variance npq." },
      { id: "3", question: "A die is thrown 5 times. Find P(exactly two sixes).", steps: ["p = 1/6, q = 5/6, n = 5", "⁵C₂ (1/6)² (5/6)³", "= 10 · 25/6⁵ = 250/7776"], answer: "125/3888 ≈ 0.032." },
    ],
    numericals: [
      "Mean/variance check: n = 10, p = 0.3 → mean 3, variance 2.1 — variance < mean always (q < 1).",
      "P(at least one success) = 1 − qⁿ — the complement inside binomial.",
    ],
    examNotes: [
      "Binomial numericals: identify n, p, r from the story, write ⁿCᵣpʳq^(n−r), then compute — the four-item layout.",
      "Mean np > variance npq always (since q < 1) — use this to verify answers.",
    ],
    mcs: [
      { question: "Binomial mean and variance are:", options: ["np, np", "np, npq", "npq, np", "p, pq"], answer: "B", explanation: "Mean np ≥ variance npq." },
      { question: "P(X = 0) in binomial equals:", options: ["pⁿ", "qⁿ", "1", "np"], answer: "B", explanation: "All failures." },
      { question: "Binomial trials must be:", options: ["Dependent", "Independent with constant p", "Unlimited", "Continuous"], answer: "B", explanation: "The two core conditions." },
    ],
    specialNotes: [
      "The binomial coefficient counts ARRANGEMENTS of successes — the ⁿCᵣ is combinatorial, not decorative.",
      "Poisson is the n → ∞, p → 0 limit (np fixed) — the bridge to the next topic.",
    ],
    importantTasks: [
      "Compute three binomial probabilities (exact r, at least, at most).",
      "Derive mean = np from the distribution sum.",
    ],
    importantNotes: [
      "P(X=r) = ⁿCᵣpʳq^(n−r); mean np, variance npq.",
      "Conditions: fixed n, two outcomes, constant p, independent trials.",
    ],
  },
  "prob-poisson": {
    exercises: [
      { id: "1", question: "State the Poisson distribution.", steps: ["P(X = r) = e^(−λ)λʳ/r!", "Rare events over fixed time/space", "λ = mean = variance"], answer: "P(X=r) = e^(−λ)λʳ/r!, r = 0,1,2,…" },
      { id: "2", question: "State the mean and variance of Poisson.", steps: ["Mean = λ", "Variance = λ", "The defining equality"], answer: "Both λ." },
      { id: "3", question: "Calls arrive at 3 per minute. P(no calls in a minute)?", steps: ["λ = 3", "P(0) = e^(−3)"], answer: "e⁻³ ≈ 0.05." },
    ],
    numericals: [
      "P(X ≥ 1) = 1 − e^(−λ) — the complement again.",
      "Binomial → Poisson: n = 100, p = 0.03 → λ = 3; compare P(X=2) values — the limiting relationship.",
    ],
    examNotes: [
      "Poisson questions: extract λ from the mean (or from np), then compute e^(−λ)λʳ/r! — quote the formula before numbers.",
      "Mean = variance = λ is the identity check for Poisson data.",
    ],
    mcs: [
      { question: "Poisson mean and variance are:", options: ["np, npq", "λ, λ", "λ, λ²", "0, λ"], answer: "B", explanation: "Equal — the Poisson signature." },
      { question: "P(X = 0) in Poisson equals:", options: ["λ", "e^(−λ)", "1", "e^λ"], answer: "B", explanation: "Zeroth term of the series." },
      { question: "Poisson approximates binomial when:", options: ["n large, p small", "n small", "p = 1/2", "q = 0"], answer: "A", explanation: "Rare events, many trials." },
    ],
    specialNotes: [
      "Poisson models counts of rare events per interval: calls, typos, accidents — the applied recognition skill.",
      "Σ λʳ/r! = e^λ — the normalisation fact behind the probabilities summing to 1.",
    ],
    importantTasks: [
      "Compute three Poisson probabilities from given rates.",
      "Show a binomial-to-Poisson limit numerically for one parameter pair.",
    ],
    importantNotes: [
      "P(X=r) = e^(−λ)λʳ/r!; mean = variance = λ.",
      "Use when: rare events, fixed interval, independent arrivals.",
    ],
  },
  "g12-direction": {
    exercises: [
      { id: "1", question: "Define direction cosines and direction ratios.", steps: ["DCs: (l, m, n) — cosines of angles with axes", "DRs: (a, b, c) — any proportional triple", "l = a/√(a²+b²+c²), etc."], answer: "DCs are normalised DRs." },
      { id: "2", question: "Find the DCs of the line through (1,2,3) and (4,5,6).", steps: ["DRs: 3, 3, 3", "Magnitude 3√3", "(1/√3, 1/√3, 1/√3)"], answer: "Equal cosines 1/√3 — line equally inclined." },
      { id: "3", question: "Verify l² + m² + n² = 1.", steps: ["3 × (1/3) = 1", "Always holds"], answer: "Verified — the DC identity." },
    ],
    numericals: [
      "Angles given → DCs: 60°, 45°, θ with axes: cos²θ = 1 − 1/4 − 1/2 = 1/4 → θ = 60°.",
      "Line through two points: DRs = difference of coordinates; normalise for DCs.",
    ],
    examNotes: [
      "Convert DRs → DCs by dividing by the magnitude — show the square-root normalisation step.",
      "The l²+m²+n² = 1 identity resolves 'missing angle' problems — one equation, one unknown.",
    ],
    mcs: [
      { question: "Direction cosines satisfy:", options: ["l+m+n = 1", "l²+m²+n² = 1", "lmn = 1", "l = m = n"], answer: "B", explanation: "Unit-vector property." },
      { question: "Direction ratios are:", options: ["Unique", "Defined up to a scalar", "Cosines", "Angles"], answer: "B", explanation: "Any proportional triple works." },
      { question: "A line perpendicular to the z-axis has n =", options: ["1", "0", "−1", "1/2"], answer: "B", explanation: "No z-component." },
    ],
    specialNotes: [
      "DRs (a,b,c) with c = 0 mean the line lies parallel to the xy-plane — geometric reading of zero components.",
      "Angle between lines from DCs: cosθ = l₁l₂+m₁m₂+n₁n₂ — the 3D dot product.",
    ],
    importantTasks: [
      "Convert three DR triples to DCs and verify the identity.",
      "Find one missing angle using l²+m²+n² = 1.",
    ],
    importantNotes: [
      "DC identity: l² + m² + n² = 1; DRs are proportional triples.",
      "Angle between lines: cosθ = sum of products of corresponding DCs.",
    ],
  },
  "g12-line": {
    exercises: [
      { id: "1", question: "Write the vector and Cartesian equations of a line through a point with direction d.", steps: ["Vector: r = a + λd", "Cartesian: (x−x₁)/a = (y−y₁)/b = (z−z₁)/c", "λ the parameter"], answer: "r = a + λd ↔ symmetric form." },
      { id: "2", question: "Find the line through (1,2,3) with DRs (2,−1,3).", steps: ["(x−1)/2 = (y−2)/(−1) = (z−3)/3", "Vector: r = i+2j+3k + λ(2i−j+3k)"], answer: "Both forms as above." },
      { id: "3", question: "Find the line through two points A(1,1,1), B(2,3,4).", steps: ["DRs: AB = (1,2,3)", "(x−1)/1 = (y−1)/2 = (z−1)/3"], answer: "Symmetric form through A with DRs (1,2,3)." },
    ],
    numericals: [
      "Convert symmetric form to vector: read point and DRs, assemble r = a + λd — and back.",
      "Perpendicular DRs check: (a₁,b₁,c₁)·(a₂,b₂,c₂) = 0 for perpendicular lines.",
    ],
    examNotes: [
      "Line equations: the symmetric (Cartesian) form exposes point and DRs directly — convert forms fluently both ways.",
      "Lines from two points: DRs = B − A; either point serves as the anchor.",
    ],
    mcs: [
      { question: "r = a + λb is the:", options: ["Plane equation", "Vector line equation", "Sphere", "Distance"], answer: "B", explanation: "Point plus scaled direction." },
      { question: "In symmetric form, denominators are:", options: ["Random", "Direction ratios", "Coordinates", "Zero"], answer: "B", explanation: "(x−x₁)/a etc." },
      { question: "Two lines intersect when the system in λ, μ:", options: ["Has no solution", "Has a common solution", "Is parallel", "Is skew"], answer: "B", explanation: "Consistent parameters → common point." },
    ],
    specialNotes: [
      "Skew lines: non-parallel, non-intersecting — the 3D-only category; test by parametrising both and solving.",
      "Zero denominator in symmetric form means the coordinate is constant — handle the x = x₁ case separately.",
    ],
    importantTasks: [
      "Write three lines in both forms and convert between them.",
      "Test one pair of lines for intersection, parallelism or skewness.",
    ],
    importantNotes: [
      "Line: r = a + λd ↔ (x−x₁)/a = (y−y₁)/b = (z−z₁)/c.",
      "Two-point form: DRs = coordinate differences; anchor either point.",
    ],
  },
  "g12-plane": {
    exercises: [
      { id: "1", question: "State the vector and normal forms of a plane.", steps: ["Vector: r·n̂ = d (distance from origin)", "Cartesian: ax + by + cz = d with (a,b,c) the normal", "Normal form: divide by √(a²+b²+c²)"], answer: "r·n = d; ax + by + cz = d." },
      { id: "2", question: "Find the plane through (1,2,1) with normal (2,1,−1).", steps: ["2(x−1) + 1(y−2) − 1(z−1) = 0", "2x + y − z − 3 = 0"], answer: "2x + y − z = 3." },
      { id: "3", question: "Find the plane through three non-collinear points.", steps: ["Set plane ax+by+cz = d", "Substitute all three points → 3 equations", "Solve for ratios a:b:c:d"], answer: "Solve the 3×3 system for the coefficients." },
    ],
    numericals: [
      "Distance of (x₁,y₁,z₁) from ax+by+cz+d = 0: |ax₁+by₁+cz₁+d|/√(a²+b²+c²) — the 3D point-to-plane formula.",
      "Plane intercepts form: x/a + y/b + z/c = 1 — read intercepts directly.",
    ],
    examNotes: [
      "Plane answers: normal vector is (a,b,c) — extracting it from the equation is the recurring first step.",
      "Three-point planes: solve the linear system or use the determinant form — show the setup.",
    ],
    mcs: [
      { question: "The coefficients (a,b,c) of ax+by+cz=d represent:", options: ["A point on the plane", "A normal vector", "The intercepts", "The direction of a line in it"], answer: "B", explanation: "Normal to the plane." },
      { question: "The normal form divides by:", options: ["d", "√(a²+b²+c²)", "a+b+c", "2"], answer: "B", explanation: "Makes n a unit vector; d becomes the distance." },
      { question: "Two planes are parallel when their normals are:", options: ["Perpendicular", "Parallel", "Equal length", "Zero"], answer: "B", explanation: "Same direction, different d." },
    ],
    specialNotes: [
      "Perpendicularity of a line and plane: line DRs ∥ plane normal — dot product test on (a,b,c).",
      "Plane through origin has d = 0 — check before computing distances.",
    ],
    importantTasks: [
      "Write three planes in normal form and read off distances from the origin.",
      "Find one plane through three points.",
    ],
    importantNotes: [
      "Plane: r·n = d; Cartesian ax+by+cz = d with normal (a,b,c).",
      "Distance formula |ax₁+by₁+cz₁+d|/√(a²+b²+c²) — the workhorse.",
    ],
  },
  "g12-angles": {
    exercises: [
      { id: "1", question: "Find the angle between two lines with DRs (1,1,2) and (2,−1,1).", steps: ["cosθ = (a₁a₂+b₁b₂+c₁c₂)/(mag·mag)", "= (2−1+2)/(√6·√6) = 3/6", "θ = 60°"], answer: "60°." },
      { id: "2", question: "Find the angle between planes 2x−y+z=3 and x+y−2z=1.", steps: ["Cosine of angle between NORMALS = cos of angle between planes", "Normals (2,−1,1), (1,1,−2): dot = 2−1−2 = −1", "cosθ = 1/6 (absolute)"], answer: "cosθ = |−1|/6 → θ ≈ 80.4°." },
      { id: "3", question: "State when a line is parallel to a plane.", steps: ["Line DRs ⊥ plane normal", "a₁a₂ + b₁b₂ + c₁c₂ = 0", "Angle between them = 90°... line lies in/parallel"], answer: "DR·normal = 0." },
    ],
    numericals: [
      "Line-plane angle: sinθ = |DR·n|/(|DR||n|) — note the sine, not cosine, for line-to-plane.",
      "Perpendicular line-plane: DR ∥ normal — the dot product maximal case.",
    ],
    examNotes: [
      "Angle between planes = angle between normals (cosine formula); line–plane uses SINE — the pair of formulas differ.",
      "Parallel/perpendicular tests reduce to dot-product zeros — write them once each.",
    ],
    mcs: [
      { question: "Angle between two planes equals the angle between their:", options: ["Traces", "Normals", "Intercepts", "Distances"], answer: "B", explanation: "Normal directions encode orientation." },
      { question: "Line parallel to plane when:", options: ["DR·normal = 0", "DR ∥ normal", "d = 0", "Slopes equal"], answer: "A", explanation: "Direction lies in the plane." },
      { question: "cosθ between lines uses:", options: ["Sine", "Dot product of DRs normalised", "Cross product only", "Areas"], answer: "B", explanation: "cosθ = (d₁·d₂)/(|d₁||d₂|)." },
    ],
    specialNotes: [
      "Line–plane angle is the complement of the line–normal angle — hence the sine formula.",
      "Absolute values keep angles in [0, π/2] — state the convention.",
    ],
    importantTasks: [
      "Compute two line-line, two plane-plane and one line-plane angle.",
      "Classify three line-plane pairs as parallel, perpendicular or oblique.",
    ],
    importantNotes: [
      "Line-line: cosθ = d₁·d₂/(|d₁||d₂|); plane-plane: normals; line-plane: sinθ = |d·n|/(|d||n|).",
      "Dot product zero tests: perpendicularity of lines, parallelism of line-plane.",
    ],
  },
  "g12-distance": {
    exercises: [
      { id: "1", question: "Find the distance of (1,2,3) from the plane 2x + y − 2z + 5 = 0.", steps: ["|2+2−6+5|/√(4+1+4)", "= 3/3"], answer: "1 unit." },
      { id: "2", question: "Find the distance between parallel planes x+2y+2z=5 and x+2y+2z=−4.", steps: ["|d₂−d₁|/√(a²+b²+c²) — align signs first", "|−4−5|/3 = 3"], answer: "3 units." },
      { id: "3", question: "Find the distance of a point from a line in 3D (vector method).", steps: ["Foot of perpendicular or cross product", "d = |(P−A)×d̂| with A on the line, d̂ unit direction", "Cross-product magnitude gives the perpendicular distance"], answer: "d = |(P − A) × d̂|." },
    ],
    numericals: [
      "Sign check: distance formula uses the absolute value — the sign tells which side of the plane the point lies on.",
      "Distance point-to-line example: P(1,0,0), line through origin with direction (1,1,1): |(1,0,0)×(1,1,1)|/√3 = √2/√3.",
    ],
    examNotes: [
      "Parallel-plane distance requires IDENTICAL normal directions — flip signs of one equation first.",
      "Point-to-line in 3D: the cross-product formula avoids solving for the foot — quote it.",
    ],
    mcs: [
      { question: "Distance from point to plane ax+by+cz+d=0 is:", options: ["ax+by+cz+d", "|ax₁+by₁+cz₁+d|/√(a²+b²+c²)", "d", "√(a²+b²+c²)"], answer: "B", explanation: "Normalised perpendicular distance." },
      { question: "Distance between parallel planes uses:", options: ["Point distance only", "|d₂−d₁|/|n| with same normal", "Cross product", "Origin"], answer: "B", explanation: "Constant-normal separation." },
      { question: "Point-to-line 3D distance uses:", options: ["Dot product", "Cross product magnitude", "Plane equation", "Symmetric form"], answer: "B", explanation: "|(P−A)×d̂|." },
    ],
    specialNotes: [
      "The sign of ax₁+by₁+cz₁+d locates the point relative to the plane — useful in half-space questions.",
      "Foot of perpendicular: parametrise the line, impose perpendicularity — the alternative full-length method.",
    ],
    importantTasks: [
      "Compute four point-to-plane distances including one with sign analysis.",
      "Find one point-to-line distance via the cross-product method.",
    ],
    importantNotes: [
      "Point-plane: |ax₁+by₁+cz₁+d|/|n|; parallel planes: Δd/|n|.",
      "Point-line (3D): |(P−A)×d̂| — cross product does the geometry.",
    ],
  },
  "v12-types": {
    exercises: [
      { id: "1", question: "Classify vectors: zero, unit, equal, collinear, coplanar.", steps: ["Zero — 0 magnitude", "Unit — magnitude 1", "Equal — same magnitude and direction", "Collinear — parallel to one line; coplanar — parallel to one plane"], answer: "Five classifications with definitions." },
      { id: "2", question: "Find a unit vector in the direction of 2i − j + 2k.", steps: ["Magnitude √9 = 3", "Divide by 3"], answer: "(2i − j + 2k)/3." },
      { id: "3", question: "State the position vector formula for a point dividing AB in ratio m:n.", steps: ["Internal: (na + mb)/(m+n)", "External: (mb − na)/(m − n)", "Midpoint: (a+b)/2"], answer: "Section formula in vector form." },
    ],
    numericals: [
      "Position vectors and distances: |OP| for P(2,−3,1) → √14.",
      "Check collinearity: A, B, C collinear ⇔ AB ∥ BC (proportional components).",
    ],
    examNotes: [
      "12-level vector questions open with classification and notation — write definitions precisely.",
      "Section formula in vectors mirrors coordinate geometry — quote both forms.",
    ],
    mcs: [
      { question: "A unit vector has magnitude:", options: ["0", "1", "|a|", "n"], answer: "B", explanation: "Direction indicator." },
      { question: "The position vector of the midpoint of a and b is:", options: ["a − b", "(a+b)/2", "a×b", "|a|+|b|"], answer: "B", explanation: "Average of endpoints." },
      { question: "Collinear vectors are:", options: ["Coplanar only", "Parallel to the same line", "Perpendicular", "Unit"], answer: "B", explanation: "Same-line parallelism." },
    ],
    specialNotes: [
      "Free vectors slide parallel to themselves; position vectors are anchored at O — the distinction matters in applications.",
      "Direction cosines of a vector: components/|a| — the link to the 3D geometry unit.",
    ],
    importantTasks: [
      "Compute unit vectors for three given vectors.",
      "Apply the section formula internally and externally once each.",
    ],
    importantNotes: [
      "Unit vector: a/|a|; section formula: (na+mb)/(m+n) internal.",
      "Collinear ⇔ proportional components; coplanar ⇔ zero scalar triple product.",
    ],
  },
  "v12-addition": {
    exercises: [
      { id: "1", question: "State the triangle and parallelogram laws.", steps: ["Triangle: a + b along the third side head-to-tail", "Parallelogram: diagonal from common origin", "Same resultant, two constructions"], answer: "Both give a + b." },
      { id: "2", question: "If a = i + 2j − k, b = 3i − j + 2k, find a + b, a − b, 2a + 3b.", steps: ["a+b = 4i + j + k", "a−b = −2i + 3j − 3k", "2a+3b = 11i + j + 4k"], answer: "Component-wise arithmetic." },
      { id: "3", question: "State the properties of vector addition.", steps: ["Commutative: a+b = b+a", "Associative: (a+b)+c = a+(b+c)", "Zero vector identity; a + (−a) = 0"], answer: "Commutative, associative, with identity and inverse." },
    ],
    numericals: [
      "Magnitude of a sum: |a+b|² = |a|² + |b|² + 2a·b — the law of cosines in vector clothing.",
      "Vector from one point to another: PQ = q − p — the subtraction meaning.",
    ],
    examNotes: [
      "Vector addition is component-wise — align i, j, k columns before adding; scalars multiply each component.",
      "|a+b| needs the dot product — never add magnitudes unless vectors are parallel.",
    ],
    mcs: [
      { question: "Vector addition is:", options: ["Non-commutative", "Commutative and associative", "Only associative", "Undefined"], answer: "B", explanation: "Full vector-space arithmetic." },
      { question: "PQ (vector from P to Q) equals:", options: ["p − q", "q − p", "p + q", "|q| − |p|"], answer: "B", explanation: "Head minus tail." },
      { question: "|a + b| equals |a| + |b| only when:", options: ["⊥", "Parallel same direction", "Equal", "Unit"], answer: "B", explanation: "cosθ = 1 maximises the sum." },
    ],
    specialNotes: [
      "The triangle inequality |a+b| ≤ |a|+|b| governs resultant bounds — equality iff parallel.",
      "Scalar multiplication distributes over vector addition: k(a+b) = ka + kb.",
    ],
    importantTasks: [
      "Perform five vector arithmetic operations component-wise.",
      "Verify the triangle inequality for two non-parallel vectors.",
    ],
    importantNotes: [
      "Addition: component-wise; subtraction: q − p gives the vector from p to q.",
      "|a+b|² = |a|² + |b|² + 2a·b — the cosine rule.",
    ],
  },
  "v12-dot": {
    exercises: [
      { id: "1", question: "Define the scalar product and give its uses.", steps: ["a·b = |a||b|cosθ = a₁b₁ + a₂b₂ + a₃b₃", "Angle finding, work, perpendicularity", "Commutative, distributive over addition"], answer: "Scalar product with geometric and algebraic forms." },
      { id: "2", question: "Find the angle between a = 2i + 2j + k and b = i − j + k.", steps: ["a·b = 2 − 2 + 1 = 1", "|a| = 3, |b| = √3", "cosθ = 1/(3√3)"], answer: "θ = cos⁻¹(1/(3√3)) ≈ 79°." },
      { id: "3", question: "Find λ so that a = i + λj + 2k ⊥ b = 2i − j + k.", steps: ["a·b = 2 − λ + 2 = 0", "λ = 4"], answer: "λ = 4." },
    ],
    numericals: [
      "Work: W = F·d — 5 N along (1,1,0) over (2,0,0) m → 10/√2·... compute: F = 5(i+j)/√2, W = 5√2 J.",
      "Cauchy–Schwarz: |a·b| ≤ |a||b| with equality iff parallel — the inequality behind angle bounds.",
    ],
    examNotes: [
      "Angle questions: dot product → cosθ → θ — quote the formula before substituting.",
      "Perpendicularity is the dot-product zero test — the most-used special case.",
    ],
    mcs: [
      { question: "a·b is maximum when the angle is:", options: ["90°", "0°", "180°", "45°"], answer: "B", explanation: "cos 0 = 1 — parallel." },
      { question: "a·b < 0 means the angle is:", options: ["Acute", "Obtuse", "Right", "Zero"], answer: "B", explanation: "Negative cosine." },
      { question: "Projection of a on b is:", options: ["a·b", "(a·b)/|b|", "(a·b)/|a|", "|a||b|"], answer: "B", explanation: "Scalar projection length." },
    ],
    specialNotes: [
      "Vector projection: (a·b/|b|²)b — the vector version vs the scalar length (a·b)/|b|.",
      "Direction cosines are dot products with î, ĵ, k̂ — l = a·î/|a|.",
    ],
    importantTasks: [
      "Compute three angles via the dot product.",
      "Solve two perpendicularity conditions for unknowns.",
    ],
    importantNotes: [
      "a·b = |a||b|cosθ = a₁b₁+a₂b₂+a₃b₃.",
      "Uses: angle, perpendicularity (zero test), projection, work.",
    ],
  },
  "v12-cross": {
    exercises: [
      { id: "1", question: "Define the vector product and its properties.", steps: ["a×b = |a||b|sinθ n̂", "Right-hand rule direction; anti-commutative", "|a×b| = parallelogram area"], answer: "Vector product: magnitude and right-hand direction." },
      { id: "2", question: "Compute a×b for a = i + 2j − k, b = 2i − j + 3k.", steps: ["Determinant expansion", "i(6+1) − j(3+2) + k(−1−4)", "7i − 5j − 5k"], answer: "(7, −5, −5)." },
      { id: "3", question: "Find the area of the triangle with vertices A(1,2,3), B(2,3,1), C(3,1,2).", steps: ["AB = (1,1,−2), AC = (2,−1,−1)", "AB×AC = (−3, −3, −3)", "Area = ½|AB×AC| = (3√3)/2"], answer: "(3√3)/2 square units." },
    ],
    numericals: [
      "Unit normal to a plane through three points: (AB×AC)/|AB×AC| — the normal-finding recipe.",
      "Parallel test: a×b = 0 ⇔ collinear — contrast with the dot-product perpendicular test.",
    ],
    examNotes: [
      "Determinant expansion: i(a₂b₃−a₃b₂) − j(a₁b₃−a₃b₁) + k(a₁b₂−a₂b₁) — the j-sign is the classic slip.",
      "Areas: parallelogram |a×b|, triangle ½|a×b| — quote the factor.",
    ],
    mcs: [
      { question: "a×b = 0 (non-zero vectors) means:", options: ["⊥", "Parallel", "Unit", "Equal magnitudes"], answer: "B", explanation: "sinθ = 0." },
      { question: "|a×b| equals:", options: ["|a||b|", "|a||b|cosθ", "|a||b|sinθ", "a·b"], answer: "C", explanation: "Sine — area of the parallelogram." },
      { question: "a×(b+c) =", options: ["a×b + a×c", "(a·b)c", "b×a", "0"], answer: "A", explanation: "Distributive over addition." },
    ],
    specialNotes: [
      "Cross products of basis vectors cycle: i×j = k, j×k = i, k×i = j — reversed order flips sign.",
      "Cross product exists only in 3D — a structural limitation worth stating.",
    ],
    importantTasks: [
      "Compute four cross products and verify perpendicularity by dotting back.",
      "Find two areas (parallelogram, triangle) via cross products.",
    ],
    importantNotes: [
      "a×b: |a||b|sinθ n̂, anti-commutative, distributive.",
      "|a×b| = parallelogram area; ½ of it = triangle area.",
    ],
  },
  "v12-triple": {
    exercises: [
      { id: "1", question: "Define the scalar triple product and its applications.", steps: ["[a b c] = a·(b×c) = determinant of rows", "Volume of parallelepiped; coplanarity test", "Cyclic invariance"], answer: "Volume and coplanarity tool." },
      { id: "2", question: "Compute [a b c] for a = (1,2,1), b = (2,1,2), c = (1,1,1).", steps: ["Determinant |1 2 1; 2 1 2; 1 1 1|", "= 1(1−2) − 2(2−2) + 1(2−1)", "= −1 + 0 + 1 = 0"], answer: "0 — the vectors are coplanar." },
      { id: "3", question: "State the vector triple product rule.", steps: ["a×(b×c) = (a·c)b − (a·b)c", "BAC–CAB", "Not associative"], answer: "BAC–CAB rule." },
    ],
    numericals: [
      "Tetrahedron volume: (1/6)|[a b c]| for coterminous edges — one computed example.",
      "Coplanarity of four points: [AB AC AD] = 0 — translate points to vectors first.",
    ],
    examNotes: [
      "Scalar triple product = 3×3 determinant of components — expand along the first row.",
      "Four points coplanar ⇔ the three edge vectors from one point have zero triple product.",
    ],
    mcs: [
      { question: "[a b c] = 0 means:", options: ["Orthogonal", "Coplanar", "Collinear", "Unit"], answer: "B", explanation: "Flat parallelepiped." },
      { question: "The scalar triple product changes sign when:", options: ["Cycled", "Two vectors swapped", "Squared", "Dotted"], answer: "B", explanation: "Anti-symmetric under swaps." },
      { question: "a×(b×c) equals:", options: ["(a·b)c − (a·c)b", "(a·c)b − (a·b)c", "b(a·c) only", "[abc]"], answer: "B", explanation: "BAC–CAB ordering." },
    ],
    specialNotes: [
      "Interchange theorem: a·(b×c) = (a×b)·c — dot and cross may swap inside the triple product.",
      "Linear dependence of three vectors ⇔ zero triple product — the general dimension-3 test.",
    ],
    importantTasks: [
      "Compute three triple products and classify coplanarity.",
      "Verify BAC–CAB on one numerical example.",
    ],
    importantNotes: [
      "[a b c] = determinant; zero ⇔ coplanar; |·| = parallelepiped volume.",
      "Vector triple: a×(b×c) = (a·c)b − (a·b)c — brackets matter.",
    ],
  },
  "v12-applications": {
    exercises: [
      { id: "1", question: "Compute the work done by F = (2,3,1) N over d = (1,2,2) m.", steps: ["W = F·d = 2 + 6 + 2", "= 10 J"], answer: "10 J." },
      { id: "2", question: "Find the torque of F = (1,2,0) about O acting at r = (2,1,0).", steps: ["τ = r×F", "i(1·0−0·2) − j(2·0−0·1) + k(2·2−1·1)", "= (0, 0, 3)"], answer: "τ = 3k N·m." },
      { id: "3", question: "Express angular momentum and its conservation.", steps: ["L = r × p = r × mv", "dL/dt = τ", "τ = 0 ⇒ L conserved"], answer: "L = r×mv; conserved under zero torque." },
    ],
    numericals: [
      "Moment about a point A (not origin): τ = (r − a)×F — shift the origin first.",
      "Work with angle: W = |F||d|cosθ — compute both ways (dot product and cosine) to cross-check.",
    ],
    examNotes: [
      "Application answers: name the product (dot for work, cross for torque), write the formula, substitute with units.",
      "Moment about non-origin points needs the shifted position vector (r − a) — the frequent oversight.",
    ],
    mcs: [
      { question: "Work done is computed with the:", options: ["Cross product", "Dot product", "Triple product", "Sum"], answer: "B", explanation: "Force·displacement." },
      { question: "Torque is computed with the:", options: ["Dot product", "Cross product r×F", "Ratio", "Difference"], answer: "B", explanation: "Moment of force." },
      { question: "Angular momentum L equals:", options: ["mv", "r×mv", "r·mv", "m/r"], answer: "B", explanation: "Rotational momentum about a point." },
    ],
    specialNotes: [
      "Dot ↔ translational effects (work, power); cross ↔ rotational effects (torque, angular momentum) — the physical taxonomy.",
      "Power = F·v — the instantaneous work rate.",
    ],
    importantTasks: [
      "Compute one work, one torque and one angular-momentum example with units.",
      "Explain why torque vanishes when force passes through the pivot.",
    ],
    importantNotes: [
      "W = F·d; τ = r×F; L = r×mv — the three applied formulas.",
      "Moments about A use (r − a)×F.",
    ],
  },
};
