// Mathematics — empty-tab fill data, part 2: Class 11 calculus,
// computational methods/mechanics, statistics-probability, trigonometry,
// vectors.

export const TOPICS = {
  "limits": {
    exercises: [
      { id: "1", question: "Evaluate lim(x→2) (x² − 4)/(x − 2).", steps: ["0/0 form — factor the numerator", "(x−2)(x+2)/(x−2) → x+2", "Substitute x = 2"], answer: "4." },
      { id: "2", question: "Evaluate lim(x→0) (sin 3x)/x.", steps: ["Standard limit (sin u)/u → 1", "Write as 3·(sin 3x)/(3x)", "u = 3x → 0"], answer: "3." },
      { id: "3", question: "Evaluate lim(x→∞) (3x² + 2x)/(5x² − 1).", steps: ["Divide by x² (highest power)", "(3 + 2/x)/(5 − 1/x²)", "x → ∞ kills the 1/x terms"], answer: "3/5." },
    ],
    numericals: [
      "lim(x→0) (1 − cos x)/x² = 1/2 — from 1 − cos x = 2sin²(x/2) and the standard sine limit.",
      "lim(x→∞) (1 + 2/n)ⁿ = e² — the compound-interest limit (1 + k/n)ⁿ → eᵏ.",
    ],
    mcs: [
      { question: "lim(x→0) sin x / x equals:", options: ["0", "1", "∞", "Undefined"], answer: "B", explanation: "The foundational standard limit (x in radians)." },
      { question: "A 0/0 form means:", options: ["The limit is 0", "Simplify first, then substitute", "Limit does not exist", "Limit is infinite"], answer: "B", explanation: "Indeterminate — factor/cancel or use standard limits." },
      { question: "Left and right limits must ______ for the limit to exist.", options: ["Differ", "Agree", "Be zero", "Be infinite"], answer: "B", explanation: "LHL = RHL is the existence condition." },
    ],
    specialNotes: [
      "Always try direct substitution first; only 0/0, ∞/∞ etc. need factoring or standard limits.",
      "Radian measure is compulsory in (sin x)/x — degree inputs give a different value.",
    ],
    importantTasks: [
      "Evaluate five limits mixing factoring, standard forms and ∞ behaviour.",
      "Graph one function to see the jump where LHL ≠ RHL.",
    ],
  },
  "continuity": {
    exercises: [
      { id: "1", question: "Define continuity of f at x = a.", steps: ["f(a) defined", "lim(x→a) f(x) exists (LHL = RHL)", "Limit equals f(a)"], answer: "All three conditions together." },
      { id: "2", question: "Is f(x) = (x²−9)/(x−3) continuous at x = 3?", steps: ["f(3) undefined → not continuous as given", "But the limit exists: x+3 → 6", "Removable discontinuity — redefine f(3) = 6"], answer: "Removable discontinuity at x = 3." },
      { id: "3", question: "Name the three types of discontinuity with one example each.", steps: ["Removable — hole: (x²−1)/(x−1)", "Jump — LHL ≠ RHL: greatest integer / sign function", "Infinite — vertical asymptote: 1/x at 0"], answer: "Removable, jump, infinite." },
    ],
    numericals: [
      "Find k so that f(x) = (x² − 16)/(x − 4), x ≠ 4; k, x = 4 is continuous: limit = 8 → k = 8.",
      "Sign function sgn(x) at 0: LHL = −1, RHL = +1, f(0) = 0 → jump discontinuity.",
    ],
    mcs: [
      { question: "Continuity at a point requires:", options: ["Limit exists", "f(a) exists", "Limit = f(a)", "All of these"], answer: "D", explanation: "Three-part definition." },
      { question: "A jump discontinuity has:", options: ["LHL = RHL", "LHL ≠ RHL", "Infinite limit", "A removable hole"], answer: "B", explanation: "The one-sided limits disagree." },
      { question: "Every polynomial is:", options: ["Discontinuous at 0", "Continuous everywhere", "Continuous only on positives", "Undefined"], answer: "B", explanation: "Polynomials are continuous on all of ℝ." },
    ],
    specialNotes: [
      "Removable = fixable by redefining one point; jump and infinite are not fixable — classify before 'repairing'.",
      "Continuity checks on piecewise functions happen at the joints — equate the pieces' limits there.",
    ],
    importantTasks: [
      "Classify the discontinuity of five given functions with one-line reasons.",
      "Find the unknown constant making one piecewise function continuous.",
    ],
  },
  "derivatives-basics": {
    exercises: [
      { id: "1", question: "Define the derivative from first principles.", steps: ["f′(x) = lim(h→0) [f(x+h) − f(x)]/h", "Rate of change / slope of tangent", "Exists only when the limit exists"], answer: "f′(x) = lim(h→0) Δf/Δx." },
      { id: "2", question: "Differentiate x² from first principles.", steps: ["[(x+h)² − x²]/h = (2xh + h²)/h", "= 2x + h", "h → 0"], answer: "2x." },
      { id: "3", question: "Differentiate sin x and eˣ.", steps: ["(sin x)′ = cos x (standard)", "(eˣ)′ = eˣ — the fixed point of differentiation"], answer: "cos x and eˣ." },
    ],
    numericals: [
      "First principles for 1/x: [(1/(x+h)) − 1/x]/h = (−h)/(x(x+h)h) → −1/x².",
      "Slope of y = x³ at x = 2: 3x² = 12 — tangent line y = 12x − 16.",
    ],
    mcs: [
      { question: "f′(a) geometrically is:", options: ["Area under f", "Slope of the tangent at a", "Value of f(a)", "Curvature"], answer: "B", explanation: "Limit of secant slopes = tangent slope." },
      { question: "d/dx (ln x) is:", options: ["1/x", "x", "eˣ", "ln x"], answer: "A", explanation: "Standard derivative for x > 0." },
      { question: "If f is differentiable at a, then f is:", options: ["Discontinuous", "Continuous at a", "Constant", "Linear"], answer: "B", explanation: "Differentiability implies continuity (converse false)." },
    ],
    specialNotes: [
      "Differentiable ⇒ continuous, but continuous ⇏ differentiable (|x| at 0 is the counterexample) — quote both directions.",
      "First principles is the required method when the question says 'from first principles' — rule-based shortcuts lose marks.",
    ],
    importantTasks: [
      "Derive d/dx(xⁿ) = n·xⁿ⁻¹ from first principles for positive integer n.",
      "Show |x| is continuous but not differentiable at 0 via one-sided slopes.",
    ],
  },
  "differentiation-rules": {
    exercises: [
      { id: "1", question: "Differentiate y = x²·sin x.", steps: ["Product rule: (uv)′ = u′v + uv′", "u = x², v = sin x", "2x·sin x + x²·cos x"], answer: "2x sin x + x² cos x." },
      { id: "2", question: "Differentiate y = sin(x²) — state the rule used.", steps: ["Chain rule: outer′ × inner′", "cos(x²) · 2x"], answer: "2x cos(x²)." },
      { id: "3", question: "Differentiate y = x/(x+1).", steps: ["Quotient rule: (u′v − uv′)/v²", "[1·(x+1) − x·1]/(x+1)²"], answer: "1/(x+1)²." },
      { id: "4", question: "If x = t², y = 2t, find dy/dx.", steps: ["dy/dt = 2, dx/dt = 2t", "dy/dx = (dy/dt)/(dx/dt) = 2/(2t) = 1/t"], answer: "1/t (parametric rule)." },
    ],
    numericals: [
      "Implicit: x² + y² = 25 → 2x + 2y·y′ = 0 → y′ = −x/y (slope of the circle at a point).",
      "Second derivative of x³ − 3x²: 6x − 6; use for concavity at x = 1 (−ve → concave).",
    ],
    mcs: [
      { question: "The chain rule gives d/dx f(g(x)) =", options: ["f′(x)g′(x)", "f′(g(x))·g′(x)", "f(g′(x))", "g′(f(x))"], answer: "B", explanation: "Differentiate the outer at the inner value, times the inner derivative." },
      { question: "d/dx (u/v) is:", options: ["u′/v", "(u′v − uv′)/v²", "(uv′ − u′v)/v²", "u′v′"], answer: "B", explanation: "Quotient rule — order matters in the numerator." },
      { question: "For parametric curves, dy/dx =", options: ["dy/dt × dx/dt", "(dy/dt)/(dx/dt)", "dx/dy", "dt/dx"], answer: "B", explanation: "Chain through the parameter." },
    ],
    specialNotes: [
      "Product/quotient/chain order of application: simplify first — rewriting x/(x+1) as 1 − 1/(x+1) makes differentiation trivial.",
      "Implicit differentiation: differentiate every term, attaching y′ to y-terms, then solve for y′.",
    ],
    importantTasks: [
      "Differentiate five functions covering product, quotient, chain, parametric and implicit cases.",
      "Find the second derivative of one function and interpret its sign (concavity).",
    ],
  },
  "applications-derivatives": {
    exercises: [
      { id: "1", question: "Find the intervals of increase of f(x) = x² − 4x + 3.", steps: ["f′(x) = 2x − 4 > 0", "x > 2"], answer: "Increasing on (2, ∞), decreasing on (−∞, 2)." },
      { id: "2", question: "Find the extreme values of f(x) = x³ − 3x.", steps: ["f′ = 3x² − 3 = 0 → x = ±1", "f″ = 6x: at x=1 f″>0 (min, f=−2); x=−1 f″<0 (max, f=2)"], answer: "Local max 2 at x = −1; local min −2 at x = 1." },
      { id: "3", question: "State the tangent and normal to y = x² at x = 1.", steps: ["Slope m = 2x = 2", "Tangent: y − 1 = 2(x − 1) → y = 2x − 1", "Normal slope = −1/2"], answer: "Tangent y = 2x − 1; normal y = (−x/2) + 3/2." },
    ],
    numericals: [
      "Maximise area of a rectangle with perimeter 40: sides 10×10 (square) — set A = x(20−x), A′ = 0.",
      "Rate: ladder sliding, dx/dt related to dy/dt via x² + y² = k² — related-rates template.",
    ],
    mcs: [
      { question: "At a local maximum of a differentiable function:", options: ["f′ = 0, f″ > 0", "f′ = 0, f″ < 0", "f′ > 0", "f″ = 0"], answer: "B", explanation: "Second-derivative test for maxima." },
      { question: "The tangent slope to y = f(x) at x = a is:", options: ["f(a)", "f′(a)", "f″(a)", "1/f′(a)"], answer: "B", explanation: "Derivative = slope of tangent." },
      { question: "A point of inflection has:", options: ["f′ = 0 always", "f″ changing sign", "f = 0", "Vertical tangent"], answer: "B", explanation: "Concavity flips there." },
    ],
    specialNotes: [
      "f′ = 0 gives stationary points — classify with f″ (or a sign chart); endpoints can hold absolute extrema.",
      "Monotonicity: f′ > 0 → increasing, f′ < 0 → decreasing on an interval — state intervals, not points.",
    ],
    importantTasks: [
      "Complete one full max/min investigation: critical points, second-derivative test, values.",
      "Find tangent and normal lines for one curve at a given point.",
    ],
  },
  "integration": {
    exercises: [
      { id: "1", question: "Evaluate ∫(3x² + 2x + 1) dx.", steps: ["Term-by-term power rule", "x³ + x² + x + C", "Always add C for indefinite integrals"], answer: "x³ + x² + x + C." },
      { id: "2", question: "Evaluate ∫2x·(x² + 1)³ dx by substitution.", steps: ["u = x² + 1 → du = 2x dx", "∫u³ du = u⁴/4"], answer: "(x² + 1)⁴/4 + C." },
      { id: "3", question: "Evaluate ∫x·eˣ dx.", steps: ["By parts: ∫u dv = uv − ∫v du", "u = x, dv = eˣ dx", "x·eˣ − ∫eˣ dx"], answer: "x eˣ − eˣ + C." },
    ],
    numericals: [
      "∫₀¹ (3x²) dx = [x³]₀¹ = 1 — definite integral via antiderivative (FTC).",
      "∫₁ᵉ (1/x) dx = [ln x]₁ᵉ = 1 — the natural-log integral.",
    ],
    mcs: [
      { question: "∫(1/x) dx =", options: ["ln|x| + C", "x⁻¹⁰/... ", "−1/x² + C", "eˣ + C"], answer: "A", explanation: "The log integral — absolute value for negative x." },
      { question: "Integration by parts formula:", options: ["uv − ∫v du", "u′v − uv′", "uv′ + u′v", "∫u∫v"], answer: "A", explanation: "∫u dv = uv − ∫v du." },
      { question: "The constant C in indefinite integrals:", options: ["Is optional", "Represents a family of antiderivatives", "Is always 0", "Is the slope"], answer: "B", explanation: "Antiderivatives differ by a constant." },
    ],
    specialNotes: [
      "Substitution choice: pick u = the inner function whose derivative also appears — match du with the rest of the integrand.",
      "By-parts LIATE ordering (Log, Inverse trig, Algebraic, Trig, Exponential) picks u; the wrong choice loops forever.",
    ],
    importantTasks: [
      "Integrate six functions: power, 1/x, substitution, by parts, trig, exponential.",
      "State and verify the Fundamental Theorem of Calculus on one definite integral.",
    ],
  },
  "definite-area": {
    exercises: [
      { id: "1", question: "Find the area under y = x² from x = 0 to x = 3.", steps: ["A = ∫₀³ x² dx = [x³/3]₀³", "= 9"], answer: "9 square units." },
      { id: "2", question: "Find the area between y = x and y = x².", steps: ["Intersections: x = 0, 1", "A = ∫₀¹ (x − x²) dx", "= 1/2 − 1/3"], answer: "1/6 square units." },
      { id: "3", question: "Why must the integrand be 'top minus bottom'?", steps: ["Area is non-negative", "Upper curve − lower curve over [a,b]", "Flip the sign if the curves swap"], answer: "A = ∫(upper − lower) dx keeps area positive." },
    ],
    numericals: [
      "Area of y = sin x above the axis from 0 to π: ∫₀π sin x dx = [−cos x] = 2.",
      "Area between y² = x and x = 4 (integrate in y): 2∫₀² (4 − y²) dy = 2(8 − 8/3) = 32/3.",
    ],
    mcs: [
      { question: "The area under y = f(x) ≥ 0 from a to b is:", options: ["f(b) − f(a)", "∫ₐᵇ f(x) dx", "f′(b)", "π ab"], answer: "B", explanation: "Definite integral of the height function." },
      { question: "Area between two curves uses:", options: ["Sum of both", "Upper minus lower", "Product", "Ratio"], answer: "B", explanation: "Non-negative height difference." },
      { question: "∫ₐᵇ f(x) dx with f < 0 gives:", options: ["Area above the x-axis", "Negative of the area", "Zero", "Undefined"], answer: "B", explanation: "Signed area — take |f| for geometric area." },
    ],
    specialNotes: [
      "Always find intersection points first — they are the limits of integration.",
      "For y-simple regions integrate with respect to y (x = g(y)) — choose the direction that avoids splitting the region.",
    ],
    importantTasks: [
      "Compute three areas: single curve, curve vs axis, curve vs curve.",
      "Explain the FTC link between antiderivative and area in two sentences.",
    ],
  },
  "numerical-roots": {
    exercises: [
      { id: "1", question: "Perform one bisection step for x³ − 2 = 0 on [1, 2].", steps: ["f(1) = −1 < 0, f(2) = 6 > 0 — root inside", "Midpoint x = 1.5: f(1.5) = 1.375 > 0", "Root in [1, 1.5]"], answer: "New interval [1, 1.5]." },
      { id: "2", question: "State the Newton–Raphson formula.", steps: ["x_{n+1} = xₙ − f(xₙ)/f′(xₙ)", "Tangent intersection with the x-axis", "Quadratic convergence near the root"], answer: "x_{n+1} = xₙ − f(xₙ)/f′(xₙ)." },
      { id: "3", question: "Apply one Newton–Raphson step to x² − 5 = 0 from x₀ = 2.", steps: ["f = 4 − 5 = −1, f′ = 4", "x₁ = 2 − (−1)/4 = 2.25", "True √5 ≈ 2.236"], answer: "x₁ = 2.25." },
    ],
    numericals: [
      "Bisection halves the interval each step: after n steps error ≤ (b−a)/2ⁿ — 5 steps on [1,2] gives ≤ 1/32.",
      "Newton–Raphson on cos x = x from x₀ = 1 → x₁ ≈ 0.7504, x₂ ≈ 0.7391 (converging to 0.739).",
    ],
    mcs: [
      { question: "Bisection requires:", options: ["Derivative", "f(a)·f(b) < 0", "Monotonic f", "Convex f"], answer: "B", explanation: "Sign change guarantees a root by IVT." },
      { question: "Newton–Raphson fails when:", options: ["f′ = 0 at the iterate", "f is continuous", "The interval is small", "Root is simple"], answer: "A", explanation: "Division by zero / tangent parallel to axis." },
      { question: "Bisection convergence is:", options: ["Quadratic", "Linear (halving)", "Instant", "Divergent"], answer: "B", explanation: "Error halves each iteration — slow but sure." },
    ],
    specialNotes: [
      "Bisection always converges but slowly; Newton–Raphson is fast but can diverge — trade-off to state.",
      "Initial guess near the root and f′ ≠ 0 are the practical Newton–Raphson safeguards.",
    ],
    importantTasks: [
      "Run three bisection iterations on one equation tabulating a, b, mid, f(mid).",
      "Run two Newton–Raphson iterations and compare with the bisection rate.",
    ],
  },
  "numerical-integration": {
    exercises: [
      { id: "1", question: "State the trapezoidal rule for n subintervals.", steps: ["∫ ≈ (h/2)[y₀ + 2(y₁+…+y_{n−1}) + yₙ]", "h = (b−a)/n", "Chords replace the curve"], answer: "T = (h/2)[y₀ + 2Σy_i + yₙ]." },
      { id: "2", question: "State Simpson's 1/3 rule (n even).", steps: ["S = (h/3)[y₀ + 4(odd y) + 2(even y) + yₙ]", "Parabolas replace chords", "More accurate than trapezoidal"], answer: "S = (h/3)[y₀ + 4Σodd + 2Σeven + yₙ]." },
      { id: "3", question: "Approximate ∫₀¹ x² dx with 2 trapezoids.", steps: ["h = 0.5; y₀=0, y₁=0.25, y₂=1", "T = 0.25[0 + 2(0.25) + 1] = 0.375", "Exact = 1/3 ≈ 0.333 — overestimate (convex)"], answer: "0.375 (exact 0.333)." },
    ],
    numericals: [
      "Same integral with Simpson (2 intervals, n even): S = (0.5/3)[0 + 4(0.25) + 1] = 1/3 — exact for quadratics!",
      "Error order: trapezoidal O(h²), Simpson O(h⁴) — halving h quarters vs 16th-reduces the error.",
    ],
    mcs: [
      { question: "Simpson's 1/3 rule requires the number of intervals to be:", options: ["Odd", "Even", "Prime", "Any"], answer: "B", explanation: "Pairs of intervals for each parabola." },
      { question: "Trapezoidal rule overestimates when the curve is:", options: ["Concave down", "Convex (concave up)", "Linear", "Constant"], answer: "B", explanation: "Chords lie above a convex curve." },
      { question: "Simpson's rule is exact for polynomials up to degree:", options: ["1", "2", "3", "4"], answer: "C", explanation: "Cubic accuracy from parabolic fits — a famous bonus." },
    ],
    specialNotes: [
      "Both rules need a tabulated function — they are the tools when antidifferentiation is impossible (e.g. e^(−x²)).",
      "Check n parity before Simpson; switch to trapezoidal for odd n.",
    ],
    importantTasks: [
      "Approximate one integral with both rules (4 intervals) and compare with the exact value.",
      "Halve h once and verify the error-reduction prediction for each rule.",
    ],
  },
  "statics": {
    exercises: [
      { id: "1", question: "State the parallelogram law of forces.", steps: ["Two forces from a point → diagonal of the completed parallelogram", "R = √(P² + Q² + 2PQ cosθ)", "θ = angle between P and Q"], answer: "R = √(P² + Q² + 2PQ cosθ)." },
      { id: "2", question: "Find the resultant of 3 N and 4 N at right angles.", steps: ["θ = 90° → cosθ = 0", "R = √(9 + 16) = 5"], answer: "5 N (at tan⁻¹(4/3) to the 3 N force)." },
      { id: "3", question: "State the conditions of equilibrium of concurrent forces.", steps: ["ΣFx = 0 and ΣFy = 0", "Resultant zero → no acceleration", "Closed force triangle"], answer: "Sum of components along two perpendicular axes is zero." },
    ],
    numericals: [
      "Two equal forces P at angle 120°: R = √(P² + P² + 2P²cos120) = √(P²) = P — resultant equals each force.",
      "Resolve 10 N at 30° to horizontal: Fx = 10cos30 = 8.66 N, Fy = 5 N.",
    ],
    mcs: [
      { question: "Maximum resultant of P and Q occurs when they are:", options: ["Opposite", "Perpendicular", "Parallel (same direction)", "At 120°"], answer: "C", explanation: "R = P + Q when θ = 0." },
      { question: "Minimum resultant of two forces:", options: ["P + Q", "P − Q (|difference|)", "0 always", "√(PQ)"], answer: "B", explanation: "Opposite directions give |P − Q|." },
      { question: "A body in equilibrium has resultant:", options: ["Maximum", "Zero", "Unity", "Along motion"], answer: "B", explanation: "Zero net force (and torque) for equilibrium." },
    ],
    specialNotes: [
      "Resolve-then-add beats the parallelogram formula for 3+ forces — components along chosen axes.",
      "Lami's theorem (P/sinα = Q/sinβ = R/sinγ) handles three-force equilibrium directly — quote for three concurrent forces.",
    ],
    importantTasks: [
      "Compute the resultant of two forces at 0°, 60°, 90°, 180° and tabulate.",
      "Solve one three-force equilibrium with Lami's theorem.",
    ],
  },
  "dynamics": {
    exercises: [
      { id: "1", question: "Derive v = u + at for uniform acceleration.", steps: ["a = (v − u)/t by definition", "Rearrange"], answer: "v = u + at." },
      { id: "2", question: "A body starts from rest with a = 2 m/s². Find v and s after 5 s.", steps: ["v = u + at = 10 m/s", "s = ut + ½at² = 25 m"], answer: "v = 10 m/s, s = 25 m." },
      { id: "3", question: "State the three equations of motion.", steps: ["v = u + at", "s = ut + ½at²", "v² = u² + 2as"], answer: "The three standard kinematic equations (uniform a)." },
    ],
    numericals: [
      "Braking: 20 m/s to rest in 4 s → a = −5 m/s², s = 40 m (v² = u² + 2as).",
      "Drop from 45 m: t = √(2s/g) = √9 = 3 s, impact v = 29.4 m/s (g = 9.8).",
    ],
    mcs: [
      { question: "For uniform acceleration, the v–t graph is:", options: ["Horizontal", "Straight line", "Parabola", "Hyperbola"], answer: "B", explanation: "v changes linearly with t." },
      { question: "The area under a v–t graph gives:", options: ["Acceleration", "Displacement", "Force", "Jerk"], answer: "B", explanation: "∫v dt = displacement." },
      { question: "A body thrown up has velocity zero:", options: ["Always", "At maximum height", "At launch", "Never"], answer: "B", explanation: "v = 0 momentarily at the top; a = g still acts." },
    ],
    specialNotes: [
      "Choose the equation by what is unknown: no s → v = u + at; no v → s = ut + ½at²; no t → v² = u² + 2as.",
      "Sign discipline: take one direction positive; g is −9.8 m/s² if up is positive.",
    ],
    importantTasks: [
      "Solve two problems each with a different equation of motion.",
      "Sketch v–t and s–t graphs for uniform acceleration and read slopes/areas.",
    ],
  },
  "dispersion": {
    exercises: [
      { id: "1", question: "Find the variance of 2, 4, 6, 8, 10.", steps: ["Mean = 6", "Deviations²: 16, 4, 0, 4, 16 → sum 40", "σ² = 40/5 = 8"], answer: "Variance 8, SD = 2√2 ≈ 2.83." },
      { id: "2", question: "Define the coefficient of variation.", steps: ["CV = (σ/mean) × 100%", "Unit-free comparison of spread", "Lower CV → more consistent"], answer: "CV = (σ/x̄)·100%." },
      { id: "3", question: "State Karl Pearson's coefficient of skewness.", steps: ["Sk = 3(mean − median)/σ", "Sk > 0 → right-skewed", "Sk = 0 → symmetric"], answer: "Sk = 3(x̄ − median)/σ." },
    ],
    numericals: [
      "Series A: mean 50, SD 10 → CV 20%; Series B: mean 40, SD 8 → CV 20% — equal consistency despite different SDs.",
      "Mean 40, median 42, σ = 6 → Sk = 3(40−42)/6 = −1 → left-skewed.",
    ],
    mcs: [
      { question: "Standard deviation is the:", options: ["Mean of deviations", "Square root of variance", "Range/2", "Median error"], answer: "B", explanation: "σ = √variance." },
      { question: "A lower coefficient of variation means:", options: ["More spread", "More consistent data", "Higher mean", "More skew"], answer: "B", explanation: "Relative variability is smaller." },
      { question: "Skewness > 0 means the tail is:", options: ["Left", "Right", "Both", "None"], answer: "B", explanation: "Positive skew — mean pulled right of median." },
    ],
    specialNotes: [
      "SD uses squared deviations — always non-negative and sensitive to outliers; state this vs mean deviation.",
      "CV makes series with different units/means comparable — the reason it exists.",
    ],
    importantTasks: [
      "Compute mean, variance, SD and CV for one data set of 6 values.",
      "Interpret one skewness coefficient in a sentence.",
    ],
  },
  "probability-basics": {
    exercises: [
      { id: "1", question: "Define empirical probability with an example.", steps: ["P(E) = favourable observed outcomes ÷ total trials", "Coin tossed 100 times, 55 heads → P(head) ≈ 0.55", "Approaches 0.5 as trials grow (law of large numbers)"], answer: "Relative frequency of the event." },
      { id: "2", question: "State the two basic laws of probability.", steps: ["Addition: P(A∪B) = P(A) + P(B) − P(A∩B)", "Mutually exclusive: P(A∪B) = P(A) + P(B)", "Complement: P(A′) = 1 − P(A)"], answer: "Addition law (with/without overlap) and complement." },
      { id: "3", question: "A card is drawn from 52. Find P(king or heart).", steps: ["P(K) = 4/52, P(H) = 13/52, P(K∩H) = 1/52", "Addition law: 4/52 + 13/52 − 1/52"], answer: "16/52 = 4/13." },
    ],
    numericals: [
      "Two dice: P(sum 8) = 5/36 (favourable pairs 2-6, 3-5, 4-4, 5-3, 6-2).",
      "P(at least one head in 3 tosses) = 1 − P(no head) = 1 − (1/2)³ = 7/8.",
    ],
    mcs: [
      { question: "P(A) + P(A′) equals:", options: ["0", "1", "P(A)²", "1/2"], answer: "B", explanation: "Complement law." },
      { question: "For mutually exclusive events, P(A∩B) =", options: ["1", "P(A)P(B)", "0", "P(A)+P(B)"], answer: "C", explanation: "They cannot occur together." },
      { question: "Probability lies in:", options: ["(−1, 1)", "[0, 1]", "(0, ∞)", "[−1, 1]"], answer: "B", explanation: "From impossible (0) to certain (1)." },
    ],
    specialNotes: [
      "'At least one' problems are fastest via the complement — P(at least) = 1 − P(none).",
      "Independent events multiply (P(A)P(B)); mutually exclusive events cannot both happen — do not confuse the two concepts.",
    ],
    importantTasks: [
      "Solve one card, one dice and one coin problem with the laws shown.",
      "Explain the difference between independent and mutually exclusive with an example pair.",
    ],
  },
  "inverse-circular": {
    exercises: [
      { id: "1", question: "Find the principal value of sin⁻¹(1/2).", steps: ["Range of sin⁻¹ = [−π/2, π/2]", "sin(π/6) = 1/2"], answer: "π/6." },
      { id: "2", question: "Find cos⁻¹(−1/2).", steps: ["Range of cos⁻¹ = [0, π]", "cos(2π/3) = −1/2"], answer: "2π/3." },
      { id: "3", question: "Evaluate tan⁻¹1 + tan⁻¹2 + tan⁻¹3.", steps: ["tan⁻¹1 + tan⁻¹2 = tan⁻¹((1+2)/(1−2)) + π = tan⁻¹(−3) + π", "Add tan⁻¹3: tan⁻¹(−3) + tan⁻¹3 = ... use identity carefully → total = π"], answer: "π (standard result)." },
    ],
    numericals: [
      "Prove tan⁻¹x + tan⁻¹y = tan⁻¹((x+y)/(1−xy)) for xy < 1 — verify with x = 1/2, y = 1/3 → tan⁻¹(1).",
      "sin(2tan⁻¹x) = 2x/(1+x²) — derive via the right-triangle substitution.",
    ],
    mcs: [
      { question: "The principal range of sin⁻¹ is:", options: ["[0, π]", "[−π/2, π/2]", "(−π/2, π/2)", "ℝ"], answer: "B", explanation: "Includes both endpoints for the sine branch." },
      { question: "cos⁻¹x + sin⁻¹x equals:", options: ["0", "π/2", "π", "x"], answer: "B", explanation: "Complementary inverse relation, x ∈ [−1,1]." },
      { question: "tan⁻¹x + tan⁻¹(1/x) (x > 0) equals:", options: ["π/2", "π", "0", "tan⁻¹2x"], answer: "A", explanation: "Product xy = 1 → the pair is complementary." },
    ],
    specialNotes: [
      "Inverse trig values are ANGLES — always state the principal branch before solving.",
      "tan⁻¹ addition needs the xy < 1 check; add/subtract π when xy > 1 — the branch adjustment is where marks go.",
    ],
    importantTasks: [
      "Tabulate principal values for sin⁻¹, cos⁻¹, tan⁻¹ at 0, ±1/2, ±1, ±√3.",
      "Prove two inverse identities (sum formula and complementary pairs).",
    ],
  },
  "trig-equations": {
    exercises: [
      { id: "1", question: "Solve sin θ = 1/2 for all θ.", steps: ["Principal: θ = π/6", "General: θ = nπ + (−1)ⁿ(π/6)"], answer: "θ = nπ + (−1)ⁿ π/6, n ∈ ℤ." },
      { id: "2", question: "Solve cos θ = √3/2 generally.", steps: ["Principal θ = ±π/3", "General: 2nπ ± π/3"], answer: "θ = 2nπ ± π/3." },
      { id: "3", question: "Solve tan θ = 1 generally.", steps: ["Principal θ = π/4", "tan has period π"], answer: "θ = nπ + π/4." },
    ],
    numericals: [
      "Solve 2sin²θ = 1 in [0, 2π): sinθ = ±1/√2 → θ = π/4, 3π/4, 5π/4, 7π/4.",
      "Solve sin 2θ = sin θ: 2sinθcosθ = sinθ → sinθ(2cosθ − 1) = 0 → θ = nπ or 2nπ ± π/3.",
    ],
    mcs: [
      { question: "The general solution of sin θ = 0 is:", options: ["nπ", "2nπ", "nπ/2", "(2n+1)π/2"], answer: "A", explanation: "Sine vanishes at every integer multiple of π." },
      { question: "The general solution of tan θ = tan α is:", options: ["nπ + α", "2nπ + α", "nπ ± α", "(2n+1)π − α"], answer: "A", explanation: "Tangent's period is π." },
      { question: "cos θ = cos α gives:", options: ["nπ + α", "2nπ ± α", "nπ ± α", "2nπ + α"], answer: "B", explanation: "Cosine's even symmetry — ± with period 2π." },
    ],
    specialNotes: [
      "Memorise the three general-solution forms (sin: nπ + (−1)ⁿα; cos: 2nπ ± α; tan: nπ + α) — half the unit rides on them.",
      "Square both sides only with a check — squaring can add extraneous roots.",
    ],
    importantTasks: [
      "Convert three principal solutions to general forms.",
      "Solve one equation in a specified interval, listing all solutions in it.",
    ],
  },
  "vector-basics": {
    exercises: [
      { id: "1", question: "Classify vectors: equal, negative, unit, zero, position — define each.", steps: ["Equal — same magnitude and direction", "Negative — same magnitude, opposite direction", "Unit — |a| = 1; zero — 0 magnitude; position — from origin to the point"], answer: "All five definitions with a,b,d,b−a notations." },
      { id: "2", question: "If a = 2i − j + 2k, find |a| and a unit vector along a.", steps: ["|a| = √(4+1+4) = 3", "â = a/|a| = (2i − j + 2k)/3"], answer: "|a| = 3; â = (2/3, −1/3, 2/3)." },
      { id: "3", question: "Find the vector from A(1,2,3) to B(4,6,3) and its magnitude.", steps: ["AB = B − A = (3, 4, 0)", "|AB| = 5"], answer: "AB = 3i + 4j; |AB| = 5." },
    ],
    numericals: [
      "Triangle law: a + b = resultant; for a perpendicular b, |a+b| = √(|a|² + |b|²).",
      "Section formula: point dividing AB in m:n has position (n·a + m·b)/(m+n) — internal division.",
    ],
    mcs: [
      { question: "A unit vector has magnitude:", options: ["0", "1", "|a|", "∞"], answer: "B", explanation: "Direction carriers with unit length." },
      { question: "a − b equals:", options: ["b − a", "a + (−b)", "|a| − |b|", "0"], answer: "B", explanation: "Subtracting = adding the negative vector." },
      { question: "Two vectors are equal when they have:", options: ["Same magnitude", "Same direction", "Both magnitude and direction", "Same initial point"], answer: "C", explanation: "Free vectors: translation does not change equality." },
    ],
    specialNotes: [
      "Vectors are free — only magnitude and direction matter, not the starting point (position vectors are the exception).",
      "Triangle law and parallelogram law give the same resultant; the diagonal of the parallelogram IS a + b.",
    ],
    importantTasks: [
      "Compute magnitudes and unit vectors for five given vectors.",
      "Prove the triangle inequality |a+b| ≤ |a| + |b| with the dot product.",
    ],
  },
  "dot-product": {
    exercises: [
      { id: "1", question: "Define the scalar (dot) product and its geometric meaning.", steps: ["a·b = |a||b|cosθ", "Projection of a on b times |b|", "Scalar result — commutative"], answer: "a·b = |a||b|cosθ (θ = angle between them)." },
      { id: "2", question: "If a = 2i + 3j − k and b = i − 2j + 2k, find a·b and the angle between them.", steps: ["a·b = 2 − 6 − 2 = −6", "|a| = √14, |b| = 3", "cosθ = −6/(3√14)"], answer: "a·b = −6; cosθ = −2/√14 → θ ≈ 122°." },
      { id: "3", question: "State the perpendicularity condition and find λ if (i + λj − k) ⊥ (2i − j + 2k).", steps: ["a ⊥ b ⇔ a·b = 0", "2 − λ − 2 = 0 → −λ = 0"], answer: "λ = 0." },
    ],
    numericals: [
      "Work done: W = F·d = |F||d|cosθ — 10 N force, 5 m displacement at 60° → 25 J.",
      "Projection of a on b = (a·b)/|b| — compute for a = (1,2,2), b = (2,0,1): (2+0+2)/√5 = 4/√5.",
    ],
    mcs: [
      { question: "a·b = 0 with both non-zero means:", options: ["Parallel", "Perpendicular", "Equal", "Opposite"], answer: "B", explanation: "cos 90° = 0." },
      { question: "a·a equals:", options: ["0", "|a|", "|a|²", "1"], answer: "C", explanation: "cos 0 = 1 → a·a = |a|²." },
      { question: "The dot product is:", options: ["A vector", "A scalar", "Always positive", "Anti-commutative"], answer: "B", explanation: "Scalar output; a·b = b·a." },
    ],
    specialNotes: [
      "Dot product tests perpendicularity instantly — the go-to tool for right angles in 3D.",
      "cosθ = a·b/(|a||b|) gives the angle between vectors AND between lines (via direction vectors).",
    ],
    importantTasks: [
      "Compute five dot products and the corresponding angles.",
      "Prove the Cauchy–Schwarz inequality |a·b| ≤ |a||b| from cos²θ ≤ 1.",
    ],
  },
  "linear-combination": {
    exercises: [
      { id: "1", question: "Express d = (5, 7) as a linear combination of a = (1, 2) and b = (2, 1).", steps: ["d = xa + yb → 5 = x + 2y, 7 = 2x + y", "Solve: x = 3, y = 1"], answer: "d = 3a + b." },
      { id: "2", question: "Define linearly dependent and independent vectors.", steps: ["Dependent — one is a scalar combination of the others (c₁a + c₂b + c₃c = 0 with non-trivial c)", "Independent — only the trivial combination gives 0", "Two non-zero vectors: dependent ⇔ parallel"], answer: "Dependence = non-trivial zero combination exists." },
      { id: "3", question: "Are a = (1, 2) and b = (2, 4) independent?", steps: ["b = 2a — scalar multiple", "Dependent"], answer: "Dependent (parallel)." },
    ],
    numericals: [
      "Collinearity via determinant: |a₁ a₂; b₁ b₂| = 0 ⇔ dependent — test (2,3) and (4,6): det = 12−12 = 0 → collinear with origin.",
      "Coplanarity of three vectors in 3D: scalar triple product = 0 — the test to memorise.",
    ],
    mcs: [
      { question: "Two non-zero vectors are linearly dependent iff they are:", options: ["Perpendicular", "Parallel", "Unit", "Equal"], answer: "B", explanation: "One is a scalar multiple of the other." },
      { question: "Three vectors are coplanar when their scalar triple product is:", options: ["1", "0", "Max", "Negative"], answer: "B", explanation: "Zero volume of the parallelepiped." },
      { question: "In ℝ², any three vectors are:", options: ["Independent", "Dependent", "Unit", "Orthogonal"], answer: "B", explanation: "More vectors than the dimension → dependent." },
    ],
    specialNotes: [
      "Dependence test for 2D: determinant of components; for 3D: scalar triple product — mechanical checks.",
      "Basis = spanning + independent; î, ĵ, k̂ is the standard basis of ℝ³.",
    ],
    importantTasks: [
      "Express two vectors as combinations of two given ones and note when it is impossible.",
      "Decide dependence for four vector sets with the determinant/triple-product tests.",
    ],
  },
  "cross-product": {
    exercises: [
      { id: "1", question: "Define the vector (cross) product and its direction.", steps: ["a×b = |a||b|sinθ n̂", "Direction by right-hand rule — perpendicular to both", "Anti-commutative: a×b = −b×a"], answer: "Vector product with magnitude |a||b|sinθ." },
      { id: "2", question: "Compute i×j, j×k, k×i.", steps: ["Right-hand cyclic order", "i×j = k, j×k = i, k×i = j", "Reversed order gives minus"], answer: "k, i, j respectively." },
      { id: "3", question: "Find a×b for a = (1,2,3), b = (2,1,2) and its magnitude.", steps: ["a×b = |i j k; 1 2 3; 2 1 2| = i(4−3) − j(2−6) + k(1−4)", "= (1, 4, −3)", "|a×b| = √26"], answer: "(1, 4, −3), magnitude √26." },
    ],
    numericals: [
      "Area of parallelogram from a, b: |a×b| — area of triangle = ½|a×b|.",
      "Parallel test: a×b = 0 ⇔ sinθ = 0 ⇔ parallel — contrast with dot-product perpendicular test.",
    ],
    mcs: [
      { question: "a×b is:", options: ["A scalar", "A vector ⊥ to a and b", "Zero always", "Commutative"], answer: "B", explanation: "Right-hand-rule direction; anti-commutative." },
      { question: "|a×b| equals the area of:", options: ["Triangle", "Parallelogram on a and b", "Circle", "Rectangle"], answer: "B", explanation: "Base × height = |a||b|sinθ." },
      { question: "a×b = 0 (non-zero vectors) means:", options: ["Perpendicular", "Parallel", "Unit", "Equal"], answer: "B", explanation: "sinθ = 0 → collinear." },
    ],
    specialNotes: [
      "Determinant expansion of a×b: i(a₂b₃−a₃b₂) − j(a₁b₃−a₃b₁) + k(a₁b₂−a₂b₁) — mind the minus on j.",
      "Cross product is the 3D-only tool; it does not exist in 2D — scope note worth stating.",
    ],
    importantTasks: [
      "Compute four cross products via the determinant and verify perpendicularity by dotting back.",
      "Find one triangle area using ½|AB×AC|.",
    ],
  },
  "triple-products": {
    exercises: [
      { id: "1", question: "Define the scalar triple product and its geometric meaning.", steps: ["[a b c] = a·(b×c)", "Volume of the parallelepiped on the three vectors", "Zero ⇔ coplanar"], answer: "V = |[a b c]| (signed volume)." },
      { id: "2", question: "Compute [a b c] for a = (1,2,1), b = (2,1,3), c = (1,1,2).", steps: ["Determinant of rows a, b, c", "= 1(2−3) − 2(4−3) + 1(2−1)", "= −1 − 2 + 1 = −2"], answer: "[a b c] = −2 (volume 2)." },
      { id: "3", question: "State the vector triple product expansion.", steps: ["a×(b×c) = (a·c)b − (a·b)c", "The 'BAC–CAB' rule", "NOT associative — brackets matter"], answer: "a×(b×c) = (a·c)b − (a·b)c." },
    ],
    numericals: [
      "Coplanarity test: [a b c] = 0 — verify for a=(1,2,3), b=(2,4,6), c=(1,1,1): rows proportional → 0.",
      "Volume of tetrahedron = (1/6)|[a b c]| with coterminous edges — one computed example.",
    ],
    mcs: [
      { question: "[a b c] = 0 means the vectors are:", options: ["Orthogonal", "Coplanar", "Unit", "Collinear"], answer: "B", explanation: "Degenerate (zero-volume) box." },
      { question: "The vector triple product is:", options: ["Associative", "Not associative — BAC-CAB", "Commutative", "Scalar"], answer: "B", explanation: "Bracket position changes the result." },
      { question: "Volume of a tetrahedron on three edges is:", options: ["|[a b c]|", "(1/6)|[a b c]|", "(1/3)|[a b c]|", "(1/2)|[a b c]|"], answer: "B", explanation: "Tetrahedron = 1/6 of the parallelepiped." },
    ],
    specialNotes: [
      "Cyclic permutations preserve the scalar triple product: [a b c] = [b c a] = [c a b]; swapping two flips the sign.",
      "Dot and cross in a triple product may interchange: a·(b×c) = (a×b)·c — the interchange theorem.",
    ],
    importantTasks: [
      "Compute three scalar triple products and classify coplanar/non-coplanar.",
      "Derive the BAC–CAB rule by expanding with components.",
    ],
  },
  "vector-applications": {
    exercises: [
      { id: "1", question: "Express work done as a vector product.", steps: ["W = F·d (dot product)", "= |F||d|cosθ", "Zero when force ⊥ displacement"], answer: "W = F·d — scalar product of force and displacement." },
      { id: "2", question: "Express moment of a force (torque).", steps: ["τ = r × F", "Magnitude |r||F|sinθ — lever arm", "Direction along the rotation axis"], answer: "τ = r × F (vector product)." },
      { id: "3", question: "Express angular momentum.", steps: ["L = r × p (p = mv)", "Conserved when torque = 0", "Rotational analogue of linear momentum"], answer: "L = r × mv." },
    ],
    numericals: [
      "F = (2, 3, 0) N acting at r = (1, 0, 2) m: τ = r×F = (6, −4, −3) N·m.",
      "Work: F = (3, 4) N over d = (2, 0) m → W = 6 J.",
    ],
    mcs: [
      { question: "Work done is maximum when force and displacement are:", options: ["Perpendicular", "Parallel", "At 45°", "Opposite"], answer: "B", explanation: "cosθ = 1 for parallel." },
      { question: "Torque is zero when:", options: ["r ⊥ F", "r ∥ F", "r = F", "F is large"], answer: "B", explanation: "sinθ = 0 — force through the pivot." },
      { question: "Angular momentum is conserved when:", options: ["Force = 0", "Torque = 0", "Mass = 0", "Speed constant"], answer: "B", explanation: "dL/dt = τ — zero torque conserves L." },
    ],
    specialNotes: [
      "Dot product ↔ work (scalar transfer); cross product ↔ torque/angular momentum (rotational effect) — the physical pairing to remember.",
      "Power = F·v (instantaneous) — the time-derivative companion of work.",
    ],
    importantTasks: [
      "Compute one work, one torque and one angular momentum from given vectors.",
      "Explain why the pedal force is maximum when the crank arm is perpendicular to the force.",
    ],
  },
};
