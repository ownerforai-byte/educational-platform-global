// Mathematics — empty-tab fill data, part 4: Class 12 differential
// equations, differentiation, integration.

export const TOPICS = {
  "de-formation": {
    exercises: [
      { id: "1", question: "Form the differential equation of y = Ax².", steps: ["Differentiate: dy/dx = 2Ax", "Eliminate A: A = (dy/dx)/(2x)", "Substitute back: y = x²·(y′/2x)"], answer: "x·(dy/dx) = 2y." },
      { id: "2", question: "Form the DE of y = Aeˣ + Be⁻ˣ.", steps: ["y′ = Aeˣ − Be⁻ˣ", "y″ = Aeˣ + Be⁻ˣ = y", "Constants eliminated by the second derivative"], answer: "y″ = y (i.e. y″ − y = 0)." },
      { id: "3", question: "What is the order and degree of (d²y/dx²)³ + (dy/dx)⁵ = 0?", steps: ["Order — highest derivative: 2", "Degree — power of the highest derivative: 3"], answer: "Order 2, degree 3." },
    ],
    numericals: [
      "Family y = A cos x + B sin x → y″ + y = 0 (eliminate A, B via two differentiations).",
      "Order of a DE = number of arbitrary constants in the general solution — y = Ae^(kx) gives a first-order DE.",
    ],
    examNotes: [
      "Formation = differentiate as many times as there are constants, then eliminate them — state this recipe explicitly.",
      "Order vs degree: order counts derivatives, degree counts powers of the highest derivative (after clearing radicals/fractions).",
    ],
    mcs: [
      { question: "The order of a differential equation is the:", options: ["Highest power of x", "Highest derivative present", "Number of terms", "Degree of y"], answer: "B", explanation: "Order counts differentiations." },
      { question: "y = Aeˣ + Be²ˣ gives a DE of order:", options: ["1", "2", "3", "0"], answer: "B", explanation: "Two arbitrary constants → order 2." },
      { question: "Degree is defined after:", options: ["Integrating", "Clearing radicals/fractions in derivatives", "Differentiating", "Substituting"], answer: "B", explanation: "Polynomial form in derivatives first." },
    ],
    specialNotes: [
      "A family with n arbitrary constants yields an nth-order DE — the counting rule behind every formation question.",
      "Degree is undefined when derivatives appear inside radicals or transcendentally (e.g. sin(y′)) — note the exception.",
    ],
    importantTasks: [
      "Form DEs for three families: one polynomial, one exponential, one trigonometric.",
      "Classify order and degree for five given equations.",
    ],
    importantNotes: [
      "Formation recipe: differentiate n times for n constants, eliminate the constants — the order follows automatically.",
      "Order counts the highest derivative; degree is the power of that derivative after clearing radicals.",
    ],
  },
  "de-solving": {
    exercises: [
      { id: "1", question: "Solve dy/dx = xy (variable separable).", steps: ["dy/y = x dx", "ln y = x²/2 + C", "y = Ce^(x²/2)"], answer: "y = Ce^(x²/2)." },
      { id: "2", question: "Solve (x + y)dx − xdy = 0 (homogeneous).", steps: ["Substitute y = vx → dy/dx = v + x(dv/dx)", "v + x v′ = 1 + v → x v′ = 1", "v = ln x + C → y = x ln x + Cx"], answer: "y = x(ln x + C)." },
      { id: "3", question: "Solve dy/dx + y/x = x² (linear).", steps: ["Integrating factor IF = e^∫(1/x)dx = x", "(yx)′ = x³", "yx = x⁴/4 + C"], answer: "yx = x⁴/4 + C." },
    ],
    numericals: [
      "Newton cooling: dT/dt = −k(T − 20); solution T = 20 + Ce^(−kt) — fit C, k from two readings.",
      "Linear DE dy/dx − 2y = eˣ: IF = e^(−2x) → (ye^(−2x))′ = e^(−x) → y = −eˣ + Ce^(2x).",
    ],
    examNotes: [
      "Identify the type first: separable → split variables; homogeneous → y = vx; linear → integrating factor — the decision tree is the mark-winner.",
      "Linear DE answers must show the IF computation explicitly — the factor carries the method marks.",
    ],
    mcs: [
      { question: "dy/dx = f(x)g(y) is solved by:", options: ["Integrating factor", "Separating variables", "Substitution y = vx", "Exact form"], answer: "B", explanation: "Split: dy/g(y) = f(x)dx." },
      { question: "The integrating factor of dy/dx + P(x)y = Q(x) is:", options: ["e^∫Q dx", "e^∫P dx", "P(x)eˣ", "1/P"], answer: "B", explanation: "IF = e^(∫P dx)." },
      { question: "A homogeneous DE is solved with:", options: ["y = vx", "Integrating factor", "Trial solution", "Separation only"], answer: "A", explanation: "y = vx makes it separable." },
    ],
    specialNotes: [
      "After the y = vx substitution the equation always becomes separable in v and x — say so when justifying the method.",
      "Verify each solution by substituting back into the DE — cheap insurance against algebra slips.",
    ],
    importantTasks: [
      "Solve one DE of each type: separable, homogeneous, linear.",
      "Fit one physical problem (cooling/growth) to its DE solution.",
    ],
    importantNotes: [
      "Type decision tree: separable → separate; same degree in x,y → y = vx; linear form → integrating factor.",
      "Always add +C at the integration step, then apply initial conditions — the constant is where marks hide.",
    ],
  },
  "de-applications": {
    exercises: [
      { id: "1", question: "Model population growth dP/dt = kP.", steps: ["Separate: dP/P = k dt", "P = Ce^(kt)", "P₀ initial at t = 0"], answer: "P = P₀e^(kt) — exponential growth." },
      { id: "2", question: "Radioactive decay: half-life derivation.", steps: ["dN/dt = −λN → N = N₀e^(−λt)", "Half-life: N₀/2 = N₀e^(−λT)", "T = ln2/λ"], answer: "T½ = ln 2/λ ≈ 0.693/λ." },
      { id: "3", question: "A bacteria culture doubles in 3 hours. Find P after 9 hours.", steps: ["2 = e^(3k) → k = ln2/3", "P(9) = P₀e^(9k) = P₀e^(3ln2) = 8P₀"], answer: "8 times the initial population." },
    ],
    numericals: [
      "Newton's law of cooling: coffee 90 °C in a 20 °C room, 80 °C after 10 min → T = 20 + 70e^(−t·k), k = ln(70/60)/10 ≈ 0.0154/min.",
      "Decay: substance reduces to 25% in 8 days → two half-lives → T½ = 4 days.",
    ],
    examNotes: [
      "Application answers: write the DE, solve it, THEN fit the data — the modelling frame earns the structure marks.",
      "Half-life questions: convert 'halves every T' to k = ln2/T before any other algebra.",
    ],
    mcs: [
      { question: "Exponential growth satisfies:", options: ["dP/dt = kP", "dP/dt = kt", "d²P = 0", "P = kt"], answer: "A", explanation: "Growth rate proportional to population." },
      { question: "Half-life relates to decay constant as:", options: ["T = 1/λ", "T = ln2/λ", "T = λ/ln2", "T = λ²"], answer: "B", explanation: "N₀/2 = N₀e^(−λT)." },
      { question: "Doubling time of e^(kt) growth is:", options: ["ln2/k", "k/ln2", "2/k", "k²"], answer: "A", explanation: "Same algebra as half-life with sign reversed." },
    ],
    specialNotes: [
      "Growth/decay sign: k > 0 grows, k < 0 decays — the same equation, the sign decides the story.",
      "Cooling problems model the EXCESS over room temperature — subtract ambient first.",
    ],
    importantTasks: [
      "Solve one growth and one decay application end to end.",
      "Explain why exponential models cannot apply indefinitely (resource limits).",
    ],
    importantNotes: [
      "dP/dt = kP → P = P₀e^(kt) — one equation covers bacteria, radioactive decay (k < 0) and cooling (on the excess).",
      "Half-life/doubling time = ln2/|k| — compute k from data first.",
    ],
  },
  "d12-basics": {
    exercises: [
      { id: "1", question: "Differentiate x² sin x·eˣ (product of three).", steps: ["Pair two factors first: u = x² sin x", "u′ = 2x sin x + x² cos x", "y′ = u′eˣ + ueˣ"], answer: "eˣ(2x sin x + x² cos x + x² sin x)." },
      { id: "2", question: "Differentiate tan⁻¹x and e^(3x).", steps: ["(tan⁻¹x)′ = 1/(1+x²)", "(e^(3x))′ = 3e^(3x) (chain)"], answer: "1/(1+x²) and 3e^(3x)." },
      { id: "3", question: "Differentiate ln(sin x).", steps: ["Chain: 1/sin x · cos x"], answer: "cot x." },
    ],
    numericals: [
      "d/dx (xˣ) = xˣ(1 + ln x) — logarithmic differentiation preview.",
      "d/dx (sin⁻¹(2x)) = 2/√(1−4x²) — chain rule on inverse trig.",
    ],
    examNotes: [
      "Differentiation tables must be automatic: algebraic, trig, inverse trig, exp, log — quote the rule used at each step.",
      "Chain rule: differentiate the OUTSIDE function at the inside value, then multiply by the inside derivative.",
    ],
    mcs: [
      { question: "d/dx (tan⁻¹x) =", options: ["1/(1+x²)", "−1/(1+x²)", "1/√(1−x²)", "tan x"], answer: "A", explanation: "Standard inverse-trig derivative." },
      { question: "d/dx (ln(sin x)) =", options: ["cot x", "tan x", "1/sin x", "cos x"], answer: "A", explanation: "Chain rule collapses to cot." },
      { question: "d/dx (aˣ) =", options: ["xa^(x−1)", "aˣ ln a", "aˣ", "ln a"], answer: "B", explanation: "Exponential with base a carries ln a." },
    ],
    specialNotes: [
      "aˣ differentiates to aˣ ln a — the missing ln a is the classic error versus eˣ.",
      "Inverse trig derivatives come in reciprocal pairs (sin⁻¹/cos⁻¹ differ by sign).",
    ],
    importantTasks: [
      "Differentiate eight functions covering all five families.",
      "Write the derivative table from memory and verify two entries by first principles.",
    ],
    importantNotes: [
      "Chain rule = outside′(inside) × inside′ — every composite derivative reduces to this.",
      "Memorise: (tan⁻¹x)′ = 1/(1+x²), (sin⁻¹x)′ = 1/√(1−x²), (ln x)′ = 1/x, (aˣ)′ = aˣ ln a.",
    ],
  },
  "d12-rules": {
    exercises: [
      { id: "1", question: "Differentiate x²·eˣ·sin x (three-factor product).", steps: ["Group (x²eˣ) = u: u′ = eˣ(x² + 2x)", "y′ = u′ sin x + u cos x"], answer: "eˣ(x² + 2x)sin x + x²eˣ cos x." },
      { id: "2", question: "Differentiate (ln x)/x by quotient rule.", steps: ["(u′v − uv′)/v² = ((1/x)x − ln x)/x²"], answer: "(1 − ln x)/x²." },
      { id: "3", question: "Differentiate sin(ln x) then x^sin x state-of-method.", steps: ["sin(ln x): cos(ln x)/x (chain)", "x^sin x needs logarithmic differentiation"], answer: "cos(ln x)/x; x^sin x via logs." },
    ],
    numericals: [
      "Nested chain: e^(sin²x) → e^(sin²x)·2 sin x cos x = e^(sin²x) sin 2x.",
      "Quotient simplification first: (x²−1)/(x+1) = x − 1 → derivative 1 (no quotient rule needed).",
    ],
    examNotes: [
      "Simplify BEFORE differentiating — many quotient-rule questions collapse to one-line answers.",
      "For three-factor products, group into u·v pairs and apply the product rule twice.",
    ],
    mcs: [
      { question: "d/dx (x eˣ) =", options: ["eˣ", "eˣ(x+1)", "xeˣ", "x eˣ + 1"], answer: "B", explanation: "Product rule: eˣ + xeˣ." },
      { question: "d/dx (sin x / x) =", options: ["cos x/x", "(x cos x − sin x)/x²", "(sin x − x cos x)/x²", "cos x"], answer: "B", explanation: "Quotient rule order: u′v − uv′." },
      { question: "d/dx f(g(h(x))) has:", options: ["One factor", "Two factors", "Three factors chained", "No rule"], answer: "C", explanation: "Nested chains multiply all layers." },
    ],
    specialNotes: [
      "Product rule extends by grouping; quotient rule is a product rule on v⁻¹ — know both derivations.",
      "Logarithmic differentiation is the rule for variable bases x^g(x) — take ln first.",
    ],
    importantTasks: [
      "Differentiate five products/quotients and one three-layer chain.",
      "Solve one x^g(x) form by logarithmic differentiation.",
    ],
    importantNotes: [
      "Product: (uv)′ = u′v + uv′; Quotient: (u′v − uv′)/v²; Chain: outside′ × inside′.",
      "Simplify first, differentiate second — the cheapest marks in the paper.",
    ],
  },
  "d12-parametric": {
    exercises: [
      { id: "1", question: "If x = at², y = 2at, find dy/dx.", steps: ["dx/dt = 2at, dy/dt = 2a", "dy/dx = 2a/(2at) = 1/t"], answer: "1/t." },
      { id: "2", question: "Find dy/dx when x = a(θ − sinθ), y = a(1 − cosθ).", steps: ["dx/dθ = a(1 − cosθ), dy/dθ = a sinθ", "dy/dx = sinθ/(1 − cosθ) = cot(θ/2)"], answer: "cot(θ/2)." },
      { id: "3", question: "Find d²y/dx² for x = t², y = t³.", steps: ["dy/dx = 3t/2", "d²y/dx² = d(dy/dx)/dt ÷ dx/dt = (3/2)/(2t)"], answer: "3/(4t)." },
    ],
    numericals: [
      "Slope of the cycloid at θ = π/2: cot(π/4) = 1 — tangent at 45°.",
      "Second derivatives for parametric curves need the extra ÷(dx/dt) — the most-missed step.",
    ],
    examNotes: [
      "Parametric answers: compute BOTH dx/dt and dy/dt before dividing — writing dy/dx directly loses method marks.",
      "Second derivative: differentiate dy/dx with respect to t, then divide by dx/dt — quote the formula.",
    ],
    mcs: [
      { question: "For parametric curves dy/dx =", options: ["dy/dt · dx/dt", "(dy/dt)/(dx/dt)", "dx/dy", "dt²"], answer: "B", explanation: "Chain rule through the parameter." },
      { question: "d²y/dx² for parametric curves equals:", options: ["d²y/dt² ÷ d²x/dt²", "d(dy/dx)/dt ÷ (dx/dt)", "(dy/dt)/(dx/dt)", "y″"], answer: "B", explanation: "Differentiate the first derivative again through t." },
      { question: "x = cos t, y = sin t gives dy/dx =", options: ["tan t", "−cot t", "−tan t", "cot t"], answer: "C", explanation: "cos t/−sin t = −cot t... check: dy/dt = cos t, dx/dt = −sin t → −cot t." },
    ],
    specialNotes: [
      "The parametric second derivative is NOT (y″/x″) — differentiate the first derivative, then divide by dx/dt.",
      "Eliminate the parameter when a Cartesian check is possible — verification beats doubt.",
    ],
    importantTasks: [
      "Find dy/dx and d²y/dx² for two parametric pairs.",
      "Verify one parametric result by eliminating the parameter.",
    ],
    importantNotes: [
      "dy/dx = (dy/dt)/(dx/dt); d²y/dx² = [d(dy/dx)/dt]/(dx/dt) — the division by dx/dt is the exam trap.",
      "Cycloid/astroid standard results are worth memorising with their slopes.",
    ],
  },
  "d12-higher": {
    exercises: [
      { id: "1", question: "Find the nth derivative of e^(ax).", steps: ["First: ae^(ax)", "Pattern: aⁿe^(ax)"], answer: "dⁿ/dxⁿ e^(ax) = aⁿe^(ax)." },
      { id: "2", question: "Find the nth derivative of sin(ax+b).", steps: ["Each derivative shifts by π/2 and multiplies by a", "aⁿ sin(ax + b + nπ/2)"], answer: "aⁿ sin(ax + b + nπ/2)." },
      { id: "3", question: "Find y₂ for y = x ln x.", steps: ["y′ = ln x + 1", "y₂ = 1/x"], answer: "1/x." },
    ],
    numericals: [
      "nth derivative of 1/(x+a): (−1)ⁿ n!/(x+a)^(n+1) — the factorial pattern from repeated differentiation.",
      "nth derivative of cos(ax+b): aⁿ cos(ax + b + nπ/2) — the phase-shift rule mirrors sine.",
    ],
    examNotes: [
      "Higher-order patterns: exponential (power of a), trig (π/2 phase shifts), 1/(x+a) (factorial) — three families cover the exam.",
      "Notation: y₂ = d²y/dx²; write nth results with n explicit.",
    ],
    mcs: [
      { question: "The nth derivative of e^(ax) is:", options: ["e^(ax)", "aⁿe^(ax)", "na^(n−1)", "aⁿxⁿ"], answer: "B", explanation: "Each differentiation multiplies by a." },
      { question: "y″ of sin x is:", options: ["sin x", "−sin x", "cos x", "−cos x"], answer: "B", explanation: "Two quarter-turn shifts." },
      { question: "dⁿ/dxⁿ (1/x) carries:", options: ["n!", "(−1)ⁿn!", "n", "2ⁿ"], answer: "B", explanation: "Alternating sign with growing factorial." },
    ],
    specialNotes: [
      "Trig nth derivatives shift the phase by nπ/2 — write the general formula before differentiating blindly.",
      "Higher-order derivatives feed Leibniz's theorem — the next topic uses these patterns directly.",
    ],
    importantTasks: [
      "Derive the nth derivative formulas for e^(ax), sin(ax+b), 1/(x+a).",
      "Compute y₃ for one product-free function and verify the pattern.",
    ],
    importantNotes: [
      "Three nth-derivative families: aⁿe^(ax), aⁿ sin/cos(ax+b+nπ/2), (−1)ⁿn!/(x+a)^(n+1).",
      "Higher derivatives of products need Leibniz — spot products early.",
    ],
  },
  "d12-log": {
    exercises: [
      { id: "1", question: "Differentiate y = x^x.", steps: ["ln y = x ln x", "y′/y = ln x + 1", "y′ = xˣ(1 + ln x)"], answer: "xˣ(1 + ln x)." },
      { id: "2", question: "Differentiate y = (sin x)^x.", steps: ["ln y = x ln(sin x)", "y′/y = ln(sin x) + x cot x"], answer: "(sin x)ˣ[ln(sin x) + x cot x]." },
      { id: "3", question: "Differentiate y = (x+1)²/(x+2)³ by logs.", steps: ["ln y = 2ln(x+1) − 3ln(x+2)", "y′/y = 2/(x+1) − 3/(x+2)"], answer: "y′ = (x+1)²/(x+2)³ · [2/(x+1) − 3/(x+2)]." },
    ],
    numericals: [
      "u^v forms ALWAYS need logarithmic differentiation — identify on sight (x^tan x, (ln x)^x).",
      "Products of many factors: log converts to a sum — differentiate term by term, multiply back.",
    ],
    examNotes: [
      "Logarithmic differentiation recipe: take ln, simplify with log laws, differentiate implicitly, solve for y′, substitute y.",
      "State 'taking logarithm of both sides' explicitly — the method mark.",
    ],
    mcs: [
      { question: "d/dx xˣ =", options: ["x·x^(x−1)", "xˣ(1 + ln x)", "xˣ ln x", "xˣ/x"], answer: "B", explanation: "Log-differentiation result." },
      { question: "Log differentiation is required for:", options: ["x²", "x^x", "sin x", "eˣ"], answer: "B", explanation: "Variable base and variable exponent." },
      { question: "ln of a product becomes:", options: ["Product of logs", "Sum of logs", "Log of sum", "Exponent"], answer: "B", explanation: "ln(ab) = ln a + ln b — the simplification power." },
    ],
    specialNotes: [
      "u^v = e^(v ln u) is the alternate route — same result, sometimes faster.",
      "Only take ln of POSITIVE quantities — note domain assumptions in the working.",
    ],
    importantTasks: [
      "Differentiate three u^v forms and one many-factor product by logs.",
      "Verify one result by rewriting u^v as e^(v ln u).",
    ],
    importantNotes: [
      "u^v forms: ln first — y′ = y·d/dx(ln y) is the whole method.",
      "Log laws turn products/quotients/powers into sums/differences/coefficients before differentiating.",
    ],
  },
  "d12-leibniz": {
    exercises: [
      { id: "1", question: "State Leibniz's theorem.", steps: ["(uv)ₙ = ⁿC₀uₙv + ⁿC₁u_{n−1}v₁ + … + ⁿCₙuvₙ", "Binomial pattern on derivatives", "uₙ = nth derivative of u, v₁ = first of v"], answer: "(uv)ₙ = Σ ⁿCᵣ u_{n−r} vᵣ." },
      { id: "2", question: "Find the nth derivative of x²eˣ (u = eˣ, v = x²).", steps: ["uₙ = eˣ for all n", "(x²eˣ)ₙ = eˣ[x² + n·2x + n(n−1)·1]", "Binomial coefficients on the polynomial"], answer: "eˣ[x² + 2nx + n(n−1)]." },
      { id: "3", question: "Why choose the polynomial as v?", steps: ["Polynomials die after finitely many derivatives", "The sum terminates early", "Fewer terms to compute"], answer: "Its higher derivatives vanish — the sum shortens." },
    ],
    numericals: [
      "nth derivative of x e^(−x): e^(−x)(−1)ⁿ(x − n) — two-term Leibniz sum.",
      "Leibniz mirrors the product rule: n = 1 gives (uv)′ = u₁v + uv₁ — consistency check.",
    ],
    examNotes: [
      "Assign u = the factor with the simpler nth derivative (usually exponential/trig), v = polynomial — the strategic choice is the mark.",
      "Write the binomial coefficients explicitly — silent coefficients lose method marks.",
    ],
    mcs: [
      { question: "Leibniz's theorem gives the nth derivative of:", options: ["A quotient", "A product of two functions", "A composition", "An integral"], answer: "B", explanation: "Product rule generalised to order n." },
      { question: "Smart assignment: u should be the factor with:", options: ["Higher degree", "Simple higher derivatives", "Larger values", "Fractional powers"], answer: "B", explanation: "Terminating or periodic derivative patterns." },
      { question: "Leibniz with v = constant gives:", options: ["Zero", "The constant × uₙ", "uv", "Undefined"], answer: "B", explanation: "All v-derivatives beyond the first vanish." },
    ],
    specialNotes: [
      "Check with n = 1 (ordinary product rule) before trusting an nth-derivative formula.",
      "Trig u-factors cycle with period 4 (sines/cosines) — reduce ⁿ mod 4 in the terms.",
    ],
    importantTasks: [
      "Apply Leibniz to find the nth derivative of x²eˣ and xe^(2x).",
      "Verify one result at n = 1 and n = 2 by direct differentiation.",
    ],
    importantNotes: [
      "(uv)ₙ = Σ ⁿCᵣ u_{n−r}vᵣ — binomial coefficients over shifted derivatives.",
      "u = exponential/trig (never dies), v = polynomial (dies fast) — the assignment rule.",
    ],
  },
  "d12-tangent": {
    exercises: [
      { id: "1", question: "Find the tangent and normal to y = x² at (2, 4).", steps: ["m = 2x = 4", "Tangent: y − 4 = 4(x − 2)", "Normal slope −1/4: y − 4 = −(x−2)/4"], answer: "Tangent y = 4x − 4; normal y = −x/4 + 9/2." },
      { id: "2", question: "Find the points where the tangent to y = x³ − 3x is horizontal.", steps: ["y′ = 3x² − 3 = 0", "x = ±1 → points (1, −2), (−1, 2)"], answer: "(1, −2) and (−1, 2)." },
      { id: "3", question: "Find the angle of intersection of y = x and y = x².", steps: ["Intersect: x = 0, 1", "Slopes 1 and 2x → tanθ = |(m₂−m₁)/(1+m₁m₂)|", "At x = 1: |(2−1)/(1+2)| = 1/3"], answer: "θ = tan⁻¹(1/3) at (1,1); at (0,0) slopes 1 and 0 → 45°." },
    ],
    numericals: [
      "Subtangent/subnormal definitions: lengths from the foot of the ordinate — quote y/y′ and y·y′.",
      "Tangent parallel to a given line: set y′ equal to that slope, solve for x, then find y.",
    ],
    examNotes: [
      "Tangent–normal answers: slope from y′, point from the curve, point-slope form — three ingredients, all shown.",
      "Normal slope = −1/y′ — the negative reciprocal; forgetting the sign flip is the classic error.",
    ],
    mcs: [
      { question: "The normal slope at a point with tangent slope m is:", options: ["m", "−m", "−1/m", "1/m"], answer: "C", explanation: "Perpendicular lines: m₁m₂ = −1." },
      { question: "A horizontal tangent means:", options: ["y′ = 0", "y = 0", "y″ = 0", "x′ = 0"], answer: "A", explanation: "Zero slope — stationary point." },
      { question: "The angle between curves uses:", options: ["Their areas", "Their tangent slopes at the intersection", "Their curvatures", "Their lengths"], answer: "B", explanation: "tanθ = |(m₂−m₁)/(1+m₁m₂)|." },
    ],
    specialNotes: [
      "Curves touching orthogonally: m₁m₂ = −1 at the intersection — the perpendicularity condition for tangents.",
      "Vertical tangents occur where dx/dy = 0 — flip the differentiation direction.",
    ],
    importantTasks: [
      "Write tangent and normal at three points on three curves.",
      "Find one angle of intersection between two curves.",
    ],
    importantNotes: [
      "Tangent: y − y₁ = y′(x − x₁); normal: slope −1/y′ — the pair always comes together.",
      "Angle between curves = angle between their tangents at the common point.",
    ],
  },
  "d12-maxima": {
    exercises: [
      { id: "1", question: "Find the extrema of f(x) = x³ − 12x.", steps: ["f′ = 3x² − 12 = 0 → x = ±2", "f″ = 6x: min at x = 2 (f = −16), max at x = −2 (f = 16)"], answer: "Max 16 at x = −2; min −16 at x = 2." },
      { id: "2", question: "Use the first-derivative test on f(x) = x⁴.", steps: ["f′ = 4x³ = 0 → x = 0", "f′ < 0 left, > 0 right → minimum", "f″ = 12x² = 0 — second test fails here"], answer: "Minimum at x = 0 (first-derivative sign change)." },
      { id: "3", question: "Maximise the volume of a box from a 12×12 square with cut corners.", steps: ["V = x(12−2x)²", "V′ = 12(12−2x)(12−6x)... solve V′ = 0 → x = 2", "V = 2·64 = 128"], answer: "x = 2 gives V = 128." },
    ],
    numericals: [
      "Absolute vs local: check endpoints for closed intervals — the absolute max may sit at a boundary.",
      "Second-derivative test fails at inflection-stationary points (x⁴ at 0) — fall back on sign charts.",
    ],
    examNotes: [
      "Word problems: define the variable, write the objective, ONE constraint, then differentiate — the modelling frame is graded.",
      "Always answer with BOTH the x-value and the extreme value — half-answers lose half the marks.",
    ],
    mcs: [
      { question: "The second-derivative test at a stationary point with f″ > 0 gives:", options: ["Maximum", "Minimum", "Inflection", "Nothing"], answer: "B", explanation: "Concave up → valley." },
      { question: "f″ = 0 at a stationary point means:", options: ["Maximum", "Minimum", "Test fails — investigate further", "No point"], answer: "C", explanation: "Use first-derivative signs or higher derivatives." },
      { question: "Absolute extrema on [a,b] can occur:", options: ["Only at f′ = 0 points", "At critical points AND endpoints", "Only at endpoints", "Nowhere"], answer: "B", explanation: "Candidates: critical points + endpoints." },
    ],
    specialNotes: [
      "Optimisation vocabulary: objective function (maximise/minimise) vs constraint — name both in the working.",
      "Practical domains often make endpoints inadmissible — state the physical domain before concluding.",
    ],
    importantTasks: [
      "Complete two optimisation word problems (box, fence) with the full frame.",
      "Contrast local vs absolute extrema on a closed interval example.",
    ],
    importantNotes: [
      "Extrema recipe: f′ = 0 → classify (f″ or sign chart) → evaluate → check endpoints for absolute.",
      "Word problems: objective + constraint + domain — write all three before differentiating.",
    ],
  },
  "d12-applications": {
    exercises: [
      { id: "1", question: "A balloon inflates at 100 cm³/s. Find dR/dt when R = 5 cm.", steps: ["V = (4/3)πR³", "dV/dt = 4πR² dR/dt", "100 = 4π·25·dR/dt"], answer: "dR/dt = 1/π ≈ 0.318 cm/s." },
      { id: "2", question: "Use differentials to estimate √25.1.", steps: ["f = √x, a = 25, dx = 0.1", "dy = f′(a)dx = (1/10)(0.1) = 0.01", "√25.1 ≈ 5.01"], answer: "≈ 5.01." },
      { id: "3", question: "State the relative error formula.", steps: ["δx/x is relative error", "For products: relative errors add", "δy/y = δx/x for y = kx"], answer: "Relative error = δx/x (×100% for percentage)." },
    ],
    numericals: [
      "Sphere volume error: δV/V = 3δR/R — the exponent becomes a multiplier in relative error.",
      "Marginal analysis: dC/dq is marginal cost — the derivative as rate in economics.",
    ],
    examNotes: [
      "Related rates: differentiate the constraint equation with respect to TIME, then substitute known rates — order matters.",
      "Differentials: dy = f′(x)dx near a known point — quote the linear-approximation idea.",
    ],
    mcs: [
      { question: "Related-rates problems differentiate with respect to:", options: ["x", "y", "Time t", "The rate"], answer: "C", explanation: "Rates are time-derivatives." },
      { question: "The differential dy equals:", options: ["f′(x)", "f′(x)dx", "f dx", "Δx"], answer: "B", explanation: "Linear part of the change." },
      { question: "For y = x³, the relative error in y is:", options: ["δx/x", "3δx/x", "δx³", "δx/3"], answer: "B", explanation: "Exponent multiplies the relative error." },
    ],
    specialNotes: [
      "Draw the picture and label what changes with time BEFORE writing any equation — related rates discipline.",
      "Error propagation: relative errors of powers multiply by the exponent — (1+r)ⁿ style bookkeeping.",
    ],
    importantTasks: [
      "Solve two related-rates problems (sphere, ladder) with labelled diagrams.",
      "Estimate two values by differentials and state the error term.",
    ],
    importantNotes: [
      "Related rates: equation → differentiate in t → substitute rates — never substitute before differentiating.",
      "Differentials estimate f(a + dx) ≈ f(a) + f′(a)dx — the linearisation idea.",
    ],
  },
  "i12-basics": {
    exercises: [
      { id: "1", question: "Define the indefinite integral and verify one by differentiating.", steps: ["∫f(x)dx = F(x) + C where F′ = f", "Verify: d/dx(x³/3 + C) = x²", "Constant vanishes on differentiation"], answer: "Antiderivative family; differentiation is the check." },
      { id: "2", question: "Evaluate ∫(2x + 3/x + sin x) dx.", steps: ["x² + 3ln|x| − cos x + C", "Term by term"], answer: "x² + 3ln|x| − cos x + C." },
      { id: "3", question: "Why is +C mandatory?", steps: ["Derivatives kill constants", "Infinitely many antiderivatives differ by constants", "C represents the family"], answer: "The antiderivative is a family, not a function." },
    ],
    numericals: [
      "∫(e^(2x) + 1/x²) dx = e^(2x)/2 − 1/x + C — verify by differentiating.",
      "Position from acceleration: v = ∫a dt + C₁, s = ∫v dt + C₂ — two constants from two initial conditions.",
    ],
    examNotes: [
      "Every indefinite integral needs +C — an omitted constant is a marked deduction, every time.",
      "Verify answers by differentiating — the fastest self-check in the paper.",
    ],
    mcs: [
      { question: "∫f(x)dx = F(x) + C means:", options: ["F = f′", "F′ = f", "F = f", "F″ = f"], answer: "B", explanation: "Antiderivative relationship." },
      { question: "∫0 dx =", options: ["0", "C", "x", "1"], answer: "B", explanation: "Constant of integration only." },
      { question: "d/dx ∫f(x)dx =", options: ["F(x)", "f(x)", "f′(x)", "C"], answer: "B", explanation: "Differentiation undoes integration." },
    ],
    specialNotes: [
      "Basic integrals mirror basic derivatives: power rule (n ≠ −1), 1/x → ln|x|, eˣ → eˣ, trig inverses.",
      "∫1/x² = −1/x + C — the negative power rule with n = −2; never confuse with the ln case.",
    ],
    importantTasks: [
      "Integrate eight standard forms and verify half of them.",
      "Recover velocity/position from one acceleration function.",
    ],
    importantNotes: [
      "Indefinite integral = antiderivative + C; the check is always differentiation.",
      "Power rule: ∫xⁿdx = x^(n+1)/(n+1) + C for n ≠ −1; n = −1 gives ln|x|.",
    ],
  },
  "i12-methods": {
    exercises: [
      { id: "1", question: "Evaluate ∫x·sin(x²) dx by substitution.", steps: ["u = x², du = 2x dx", "½∫sin u du", "−½cos(x²) + C"], answer: "−½cos(x²) + C." },
      { id: "2", question: "Evaluate ∫x·ln x dx by parts.", steps: ["u = ln x, dv = x dx", "x²ln x/2 − ∫x²·(1/x)/2 dx", "x²ln x/2 − x²/4 + C"], answer: "(x²/2)ln x − x²/4 + C." },
      { id: "3", question: "Evaluate ∫(2x+3)/(x²+3x) dx.", steps: ["Numerator is half the derivative of denominator", "u = x²+3x, du = (2x+3)dx", "ln|x²+3x| + C"], answer: "ln|x² + 3x| + C." },
    ],
    numericals: [
      "Partial fractions: 1/(x²−1) = ½[1/(x−1) − 1/(x+1)] → ½ln|(x−1)/(x+1)| + C.",
      "By parts twice on ∫eˣ sin x dx → eˣ(sin x − cos x)/2 — the classic loop solved by symmetry.",
    ],
    examNotes: [
      "Method selection: f′ present → substitution; product of unlike types → parts; rational → partial fractions — state the choice.",
      "∫f′/f = ln|f| — the derivative-over-function pattern is worth spotting before any heavy method.",
    ],
    mcs: [
      { question: "∫ f′(x)/f(x) dx =", options: ["f(x)", "ln|f(x)| + C", "f²/2", "1/f"], answer: "B", explanation: "The log pattern — substitution u = f." },
      { question: "By parts is essential for:", options: ["x²", "x ln x", "sin x", "eˣ"], answer: "B", explanation: "Product of unlike types (algebraic × log)." },
      { question: "Partial fractions suit:", options: ["Roots", "Rational functions", "Trig products", "Exponentials"], answer: "B", explanation: "Decompose P/Q into simpler fractions." },
    ],
    specialNotes: [
      "Substitution changes the limits in DEFINITE integrals — convert before integrating in u.",
      "Cyclic by-parts (eˣ·trig) returns to the start — solve the linear equation for the integral.",
    ],
    importantTasks: [
      "Integrate six functions across substitution, parts and partial fractions.",
      "Solve one cyclic by-parts integral completely.",
    ],
    importantNotes: [
      "Spot ∫f′/f first (→ ln|f|); then substitution; then parts; partial fractions last — the triage order.",
      "By-parts: u by LIATE (Log, Inverse trig, Algebraic, Trig, Exponential).",
    ],
  },
  "i12-definite": {
    exercises: [
      { id: "1", question: "State the properties of definite integrals (three).", steps: ["∫ₐᵇ = −∫ᵇₐ", "∫ₐᵇ = ∫ₐᶜ + ∫꜀ᵇ", "∫ₐᵇ f = ∫ₐᵇ f(a+b−x) (reflection)"], answer: "Reversal, splitting, reflection." },
      { id: "2", question: "Evaluate ∫₀^π/2 sin x dx.", steps: ["[−cos x]₀^(π/2)", "= 0 − (−1)"], answer: "1." },
      { id: "3", question: "Use the reflection property on ∫₀^(π/2) ln(sin x) dx.", steps: ["I = ∫ ln(cos x) by reflection", "2I = ∫ ln(sin x cos x) = ∫ ln(sin2x/2)", "Known result I = −(π/2)ln2"], answer: "I = −(π/2) ln 2." },
    ],
    numericals: [
      "∫₋₁¹ x³ dx = 0 (odd function over symmetric interval) — the symmetry shortcut.",
      "Even function: ∫₋ₐᵃ f = 2∫₀ᵃ f — halve the work for symmetric intervals.",
    ],
    examNotes: [
      "Definite integrals have NO +C — substituting limits cancels constants; writing C loses a mark.",
      "King's property (f(a+b−x)) unlocks otherwise-hard integrals — try it on symmetric limits.",
    ],
    mcs: [
      { question: "A definite integral's value is:", options: ["A function", "A number", "A family", "Always 0"], answer: "B", explanation: "Limits substituted → constant." },
      { question: "∫₋ₐᵃ (odd function) dx =", options: ["2∫₀ᵃ", "0", "1", "a"], answer: "B", explanation: "Odd symmetry cancels." },
      { question: "The King property substitutes:", options: ["x → x²", "x → a+b−x", "x → −x", "x → 1/x"], answer: "B", explanation: "Reflection about the midpoint." },
    ],
    specialNotes: [
      "Symmetry first: odd/even over symmetric intervals saves half the computation — check before integrating.",
      "Substitution in definite integrals must also transform the LIMITS — the silent error of the unit.",
    ],
    importantTasks: [
      "Evaluate five definite integrals using properties and symmetry.",
      "Reproduce the ln(sin x) classic solution with the King property.",
    ],
    importantNotes: [
      "Definite integral = number; no +C. Properties: reversal, split, reflection, odd/even symmetry.",
      "King's property (x → a+b−x) pairs equal-limit integrals to solve the insoluble.",
    ],
  },
  "i12-trig": {
    exercises: [
      { id: "1", question: "Evaluate ∫sin²x dx.", steps: ["sin²x = (1 − cos 2x)/2", "∫ = x/2 − sin 2x/4 + C"], answer: "x/2 − sin2x/4 + C." },
      { id: "2", question: "Evaluate ∫sin³x dx.", steps: ["Peel one sin: ∫sin²x·sin x", "sin²x = 1−cos²x, u = cos x", "−cos x + cos³x/3 + C"], answer: "−cos x + cos³x/3 + C." },
      { id: "3", question: "Evaluate ∫dx/(sin²x cos²x).", steps: ["1/(s²c²) = (s²+c²)/(s²c²) = sec²x + cosec²x", "tan x − cot x + C"], answer: "tan x − cot x + C." },
    ],
    numericals: [
      "Product-to-power-down strategy: odd powers peel one factor; even powers use double-angle — the two-branch recipe.",
      "∫dx/(a² + x²) = (1/a)tan⁻¹(x/a) + C — the inverse-trig standard forms list.",
    ],
    examNotes: [
      "Even powers → double-angle identities; odd powers → peel and substitute — state the branch before integrating.",
      "Memorise the three inverse-trig integral forms (1/(a²+x²), 1/√(a²−x²), 1/(x√(x²−a²))).",
    ],
    mcs: [
      { question: "∫sin²x dx uses:", options: ["Peel one factor", "Double-angle identity", "By parts", "Substitution u = sin x"], answer: "B", explanation: "Even power → half-angle form." },
      { question: "∫dx/(a²+x²) =", options: ["ln(a²+x²)", "(1/a)tan⁻¹(x/a)", "sin⁻¹(x/a)", "2a tan x"], answer: "B", explanation: "Standard arctan form." },
      { question: "Odd power of sin integrates via:", options: ["Double angle", "Peel one sin, u = cos x", "By parts", "Partial fractions"], answer: "B", explanation: "sin²x = 1 − cos²x then substitute." },
    ],
    specialNotes: [
      "Identities do the heavy lifting: sin²↔cos² via double angles; products via product-to-sum formulas.",
      "The inverse-trig integral trio answers most 'special form' questions — write them on your rough sheet first.",
    ],
    importantTasks: [
      "Integrate sin²x, cos³x, sin x cos x and 1/(4+x²).",
      "Tabulate the three inverse-trig standard integrals with substitutions.",
    ],
    importantNotes: [
      "Even power → double-angle; odd power → peel one factor and substitute.",
      "Standard forms: ∫dx/(a²+x²) = (1/a)tan⁻¹(x/a); ∫dx/√(a²−x²) = sin⁻¹(x/a); ∫dx/(x²−a²) = (1/2a)ln|(x−a)/(x+a)|.",
    ],
  },
  "i12-area": {
    exercises: [
      { id: "1", question: "Find the area under y = x² from 0 to 2.", steps: ["∫₀² x² dx = [x³/3]₀²", "8/3"], answer: "8/3 square units." },
      { id: "2", question: "Find the area between y = x² and y = 2x.", steps: ["Intersections: x = 0, 2", "∫₀² (2x − x²) dx = 4 − 8/3"], answer: "4/3 square units." },
      { id: "3", question: "Find the area of the circle x² + y² = r² (upper half method).", steps: ["y = √(r² − x²)", "A = 4∫₀ʳ √(r²−x²) dx", "Standard integral → πr²"], answer: "πr² — verifying the formula by calculus." },
    ],
    numericals: [
      "Area below the x-axis: integrate |f| or negate the negative part — signed vs geometric area.",
      "Ellipse area: 4∫₀ᵃ (b/a)√(a²−x²) dx = πab — the scaled-circle result.",
    ],
    examNotes: [
      "Sketch FIRST: intersections define limits, upper−lower defines the integrand — the drawing carries method marks.",
      "For curves crossing, split the integral at each crossing — one integral per sign region.",
    ],
    mcs: [
      { question: "Area between curves = ∫(upper − lower) requires knowing:", options: ["Derivatives", "Intersection points", "Curvature", "Slopes"], answer: "B", explanation: "Limits and stacking from the sketch." },
      { question: "∫₀² (2x − x²) dx equals:", options: ["4/3", "8/3", "2", "4"], answer: "A", explanation: "4 − 8/3 = 4/3." },
      { question: "Area under |f| vs f differs when f:", options: ["Is positive", "Crosses the x-axis", "Is linear", "Is even"], answer: "B", explanation: "Negative parts flip sign." },
    ],
    specialNotes: [
      "Standard area integral: ∫√(a²−x²)dx = (x/2)√(a²−x²) + (a²/2)sin⁻¹(x/a) — quote for circle/ellipse areas.",
      "Parametric areas: A = ∫y(dx/dt)dt — connect to the parametric differentiation unit.",
    ],
    importantTasks: [
      "Compute three areas with sketches: axis-bounded, two-curve, closed loop.",
      "Derive the circle area by integration as a demonstration.",
    ],
    importantNotes: [
      "Area recipe: sketch → intersections → ∫(upper−lower) — never integrate before sketching.",
      "Circle/ellipse areas come from ∫√(a²−x²)dx — memorise the antiderivative.",
    ],
  },
};
