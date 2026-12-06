// Optional-field content — keyPoints for class-12 mathematics topics whose
// near-duplicate short-named files share records via ALIASES. Fills only EMPTY fields.

export const RECORDS = {
  "class-12/mathematics/differential-equations/01-formation-of-differential-equations": {
    keyPoints: [
      "Order = number of arbitrary constants: differentiate the family's equation once per constant, then eliminate — y = Ae^(3x) + Be^(−3x) needs two differentiations to reach y″ = 9y.",
      "Degree is read after clearing fractional powers of DERIVATIVES: (√(y′))³ = x has degree 3, while y′² + y = 0 has degree 2 on the first derivative but order 1 — read the highest-order derivative's power.",
    ],
  },
  "class-12/mathematics/differential-equations/02-solving-first-order-first-degree-equations-variable-separable-homogeneous-linear": {
    keyPoints: [
      "Classify before solving: separable (dy/dx = f(x)g(y)), homogeneous (dy/dx = F(y/x), substitute y = vx), or linear (y′ + Py = Q, integrating factor) — the type picks the method.",
      "Homogeneous substitution y = vx always works: it converts the ratio structure into a separable equation in v and x; remember dy/dx = v + x·dv/dx.",
    ],
  },
  "class-12/mathematics/differential-equations/03-applications-growth-and-decay-population-dynamics": {
    keyPoints: [
      "Rate proportional to amount ⇒ exponential: dN/dt = kN gives N = N₀e^(kt) — the model behind population growth, radioactive decay and continuous compound interest.",
      "Half-life t½ = ln2/|k| is a property of the process, not the sample: carbon-14's 5,730 years applies to any gram of it.",
    ],
  },
  "class-12/mathematics/differentiation/01-derivatives-of-algebraic-trigonometric-inverse-trigonometric-exponential-and-logarithmic-functio": {
    keyPoints: [
      "Memorise the core table: xⁿ → nxⁿ⁻¹, sin → cos, cos → −sin, tan → sec², eˣ → eˣ, ln x → 1/x, sin⁻¹x → 1/√(1−x²), tan⁻¹x → 1/(1+x²) — everything else composes from these.",
      "Watch the sign pairs: cos⁻¹ and cot⁻¹ derivatives are the NEGATIVES of sin⁻¹ and tan⁻¹'s — the sign slip is the most common table error.",
    ],
  },
  "class-12/mathematics/differentiation/02-rules-of-differentiation-product-rule-quotient-rule-chain-rule": {
    keyPoints: [
      "Product rule keeps both factors alive: (uv)′ = u′v + uv′ — never (u′)(v′); a quick numerical check (x·x² → 3x²) confirms it.",
      "Chain rule reads inside-out: differentiate the outer function with the inner left intact, then multiply by the inner's derivative — sin(x²) → cos(x²)·2x.",
    ],
  },
  "class-12/mathematics/differentiation/03-derivatives-of-parametric-and-implicit-functions": {
    keyPoints: [
      "Parametric: dy/dx = (dy/dt)/(dx/dt) — divide the velocity components; the second derivative needs d(dy/dx)/dt ÷ dx/dt, NOT a ratio of second derivatives.",
      "Implicit: differentiate every y-term with a chain-rule factor y′, then solve algebraically — x² + y² = 25 gives y′ = −x/y in one line.",
    ],
  },
  "class-12/mathematics/differentiation/06-leibniz-s-theorem-for-nth-derivative": {
    keyPoints: [
      "Choose u = the polynomial: its derivatives vanish after finitely many terms, terminating the Leibniz sum — (x²eˣ)⁽ⁿ⁾ has only three surviving terms.",
      "The binomial coefficients C(n, r) weigh the terms exactly as in (a+b)ⁿ — the product rule generalises the binomial expansion.",
    ],
  },
  "class-12/mathematics/differentiation/07-geometric-interpretation-tangent-and-normal": {
    keyPoints: [
      "Tangent slope = the derivative at the point: m_t = dy/dx|(x₁,y₁); the normal's slope is −1/m_t, undefined when m_t = 0.",
      "One line equation finishes both: y − y₁ = m(x − x₁) with m = m_t for the tangent and m = −1/m_t for the normal.",
    ],
  },
  "class-12/mathematics/differentiation/08-monotonicity-maxima-and-minima-first-and-second-derivative-tests": {
    keyPoints: [
      "f′ > 0 ⇒ increasing, f′ < 0 ⇒ decreasing: build a sign chart of f′ to read the monotonic intervals directly.",
      "Second-derivative test at a stationary point: f″ > 0 minimum, f″ < 0 maximum, f″ = 0 inconclusive (fall back to the sign change of f′) — x⁴ at 0 is the standard caveat.",
    ],
  },
  "class-12/mathematics/differentiation/09-applications-rate-of-change-approximation-error-estimation": {
    keyPoints: [
      "Related rates: differentiate the constraint with respect to t FIRST, substitute instantaneous values AFTER — reversing the order is the classic error.",
      "Linearisation: f(x + dx) ≈ f(x) + f′(x)dx — one derivative term approximates the change; relative error scales by the logarithmic derivative, so powers multiply it.",
    ],
  },
  "class-12/mathematics/integration/01-integration-as-inverse-of-differentiation": {
    keyPoints: [
      "Every integral rule is a derivative rule reversed: d/dx(x³/3) = x² gives ∫x²dx = x³/3 + C — verify answers by differentiating.",
      "The exception n = −1: ∫x⁻¹dx = ln|x| — the power rule's blind spot, and the most-tested special case.",
    ],
  },
  "class-12/mathematics/integration/02-standard-integrals-and-methods-substitution-parts-partial-fractions": {
    keyPoints: [
      "Match method to shape: composite → substitution; product of unlike types → parts (LIATE picks u); rational with factorable denominator → partial fractions.",
      "By parts, choose u so that ∫v du is EASIER than the original: ∫x eˣdx = xeˣ − eˣ + C works because eˣ integrates unchanged.",
    ],
  },
  "class-12/mathematics/integration/04-integration-of-trigonometric-functions": {
    keyPoints: [
      "Odd powers: peel one factor, convert the rest with sin² + cos² = 1, substitute — sin³x and cos⁵x fall in one line each.",
      "Even powers: half-angle formulas halve the exponent each round — cos²x = (1 + cos 2x)/2 turns any even power into a sum of cosines of multiple angles.",
    ],
  },
  "class-12/mathematics/integration/05-applications-area-under-curve-area-between-two-curves": {
    keyPoints: [
      "Find intersections first: they are the limits of integration; between them, integrate upper minus lower.",
      "Geometric area is never negative: split at zeros of the function and add magnitudes when the curve crosses the axis.",
    ],
  },
  "class-12/mathematics/limits-and-continuity/01-concept-of-limit-geometric-and-physical-interpretation": {
    keyPoints: [
      "The limit is about approach, not arrival: (x²−4)/(x−2) → 4 as x → 2 even though the function is undefined at 2.",
      "Left and right limits must agree: a jump discontinuity is exactly the case lim(x→a⁻) ≠ lim(x→a⁺).",
    ],
  },
  "class-12/mathematics/limits-and-continuity/02-standard-limits-and-evaluation-algebraic-trigonometric-exponential-logarithmic": {
    keyPoints: [
      "Memorise the standards: sin x/x → 1, tan x/x → 1, (1−cos x)/x² → ½, (eˣ−1)/x → 1, ln(1+x)/x → 1, (1+1/x)ˣ → e — most limits reduce to these by rewriting.",
      "Radian measure is assumed in every trig limit: sin x/x → 1 fails in degrees — the standard proofs and tables all use radians.",
    ],
  },
  "class-12/mathematics/limits-and-continuity/03-indeterminate-forms-0-0-0-1-0-0-0": {
    keyPoints: [
      "Substitute first to identify the form: 0/0 or ∞/∞ invites factoring, rationalising or L'Hôpital; a determinate number needs nothing.",
      "Power forms (1^∞, 0⁰, ∞⁰) fall to logarithms: take ln, evaluate the resulting 0·∞ quotient, exponentiate the answer.",
    ],
  },
  "class-12/mathematics/limits-and-continuity/04-continuity-of-algebraic-trigonometric-exponential-logarithmic-functions": {
    keyPoints: [
      "Continuity at a = f(a) exists, the limit exists, and they are equal — test all three at suspect points (denominator zeros, piecewise joins, domain edges).",
      "Default continuity: polynomials everywhere, rationals off the denominator's zeros, sin/cos everywhere, tan off odd multiples of π/2, ln on (0, ∞).",
    ],
  },
  "class-12/mathematics/linear-programming/03-maximization-and-minimization-problems": {
    importantConcepts: [
      "Maximisation over a bounded region: evaluate Z at every vertex; the largest is the answer, and the vertex names the plan. Example: Z = 5x + 4y over (0,0), (8,0), (5,6), (0,9) gives 0, 40, 49, 36 — optimum 49 at (5,6).",
      "Minimisation: the same corner test picks the smallest Z — cost and diet problems minimise; unbounded regions still attain a minimum at a vertex even when no maximum exists.",
      "Complete answers name Z and the point: 'maximum profit Rs 49 at x = 5, y = 6' — the coordinates are the decision the manager implements; the number alone is half the answer.",
    ],
    examShortTricks: [
      "Slide-the-line: draw one Z-constant line and translate it across the region — the last vertex touched gives the optimum; faster than tabulating every corner.",
      "Integer check: if units must be whole, test integer points near a fractional optimal vertex — (4.5, 7) optima need (4,7), (5,7), (4,8) compared.",
    ],
    importantStatements: [
      "The optimal value of a linear objective over a bounded feasible polygon is attained at a corner point of the polygon.",
      "When the objective function takes the same optimal value at two corners, every point on the edge joining them is also optimal.",
    ],
    keyPoints: [
      "Corner-point theorem is the whole method: linear Z over a polygon peaks and troughs at vertices — evaluate, compare, answer.",
      "Non-negativity x, y ≥ 0 is part of the feasible region: omitting it shrinks the vertex set and loses marks.",
    ],
  },
  "class-12/mathematics/probability/03-bayes-theorem-and-its-applications": {
    keyPoints: [
      "Bayes reverses the conditioning: from P(test+ | disease) to P(disease | test+) — divide the matched cause-term by the total probability of the evidence.",
      "Base rates dominate rare-event screening: a 99 % accurate test on a 0.1 % condition still leaves ≈ 9 % posterior — always compute, never trust intuition.",
    ],
  },
  "class-12/mathematics/probability/04-random-variable-and-its-probability-distribution": {
    keyPoints: [
      "A random variable is a function from outcomes to numbers: X = number of heads in two coins maps {HH, HT, TH, TT} to 2, 1, 1, 0.",
      "Every distribution table must satisfy two checks: all probabilities ≥ 0 and their sum = 1 — a table failing either is not a distribution.",
    ],
  },
  "class-12/mathematics/probability/05-mean-variance-and-standard-deviation-of-a-random-variable": {
    keyPoints: [
      "E(X) = Σxᵢpᵢ is the long-run average: one die's 3.5 is never thrown but always averaged.",
      "Var(X) = E(X²) − [E(X)]² and σ = √Var: compute both routes to cross-check; the standard deviation is the spread quoted with the mean.",
    ],
  },
  "class-12/mathematics/probability/06-binomial-distribution-definition-mean-variance": {
    keyPoints: [
      "Binomial checklist: fixed n, independent trials, constant p, counting successes — fail any one and the model does not apply.",
      "μ = np and σ² = npq in one substitution: n = 10, p = 0.7 gives mean 7, variance 2.1 — quote both with the distribution.",
    ],
  },
  "class-12/mathematics/probability/07-poisson-distribution-definition-mean-variance": {
    keyPoints: [
      "One parameter runs everything: P(X = r) = e^(−λ)λʳ/r! with E(X) = Var(X) = λ — mean equals variance is the Poisson's fingerprint.",
      "Poisson is the rare-event limit of the binomial: large n, small p, λ = np fixed — typos per page, calls per minute, defects per metre.",
    ],
  },
  "class-12/mathematics/three-dimensional-geometry/01-direction-cosines-and-direction-ratios-of-a-line": {
    keyPoints: [
      "l² + m² + n² = 1 is the consistency check: ratios (a,b,c) convert to cosines by dividing by √(a²+b²+c²).",
      "A line's direction has two sign conventions: (l, m, n) and (−l, −m, −n) name the same line.",
    ],
  },
  "class-12/mathematics/three-dimensional-geometry/02-equation-of-a-line-in-space-standard-and-general-form": {
    keyPoints: [
      "Vector form r = a + λb and Cartesian (x−x₁)/a = (y−y₁)/b = (z−z₁)/c carry identical information: point plus direction.",
      "Through two points: subtract them for the direction, anchor at either — P₂ − P₁ IS the direction vector.",
    ],
  },
  "class-12/mathematics/three-dimensional-geometry/03-equation-of-a-plane-normal-form-general-form": {
    keyPoints: [
      "The coefficients ARE the normal: ax + by + cz + d = 0 has normal (a, b, c) — reading it off is instantaneous.",
      "Fix the constant by substitution: a point in the plane turns r·n = r₀·n into a number.",
    ],
  },
  "class-12/mathematics/three-dimensional-geometry/04-angle-between-two-lines-two-planes-and-a-line-and-a-plane": {
    keyPoints: [
      "Lines use directions (cos θ), planes use normals (cos θ), but a line and a plane use SIN θ — the complement trick is the formula's whole difference.",
      "Perpendicularity shortcuts: b₁·b₂ = 0 (lines), n₁·n₂ = 0 (planes), b parallel n (line ⟂ plane).",
    ],
  },
  "class-12/mathematics/three-dimensional-geometry/05-distance-of-a-point-from-a-plane-and-line": {
    keyPoints: [
      "Point-to-plane: one substitution divided by one square root — |ax₁+by₁+cz₁+d|/√(a²+b²+c²).",
      "Point-to-line: cross product, not dot product — d = |(r₀ − a) × b|/|b|; a dot product measures the along-line component instead.",
    ],
  },
  "class-12/mathematics/vector-algebra/01-scalar-and-vector-quantities-types-of-vectors": {
    keyPoints: [
      "Direction needs a unit vector: â = a/|a| — compute the magnitude first, then divide every component.",
      "Collinearity is proportionality: a and b are collinear exactly when one is a scalar multiple of the other.",
    ],
  },
  "class-12/mathematics/vector-algebra/02-addition-subtraction-and-scalar-multiplication-of-vectors": {
    keyPoints: [
      "Triangle law for addition, parallelogram law from a common tail: both give the same diagonal — pick the picture that fits the diagram.",
      "a − b is the vector from b's head to a's head (tail-to-tail drawing) — the displacement 'how to get from b to a'.",
    ],
  },
  "class-12/mathematics/vector-algebra/03-dot-product-scalar-product-and-its-applications": {
    keyPoints: [
      "a·b = |a||b|cos θ is a scalar; its SIGN classifies the angle — positive acute, zero perpendicular, negative obtuse.",
      "Work is the model application: W = F·d pays only the force component along the displacement; perpendicular forces do no work.",
    ],
  },
  "class-12/mathematics/vector-algebra/04-cross-product-vector-product-and-its-applications": {
    keyPoints: [
      "a × b is a vector: magnitude |a||b|sin θ, direction by the right-hand rule, and b × a = −(a × b) — order matters.",
      "|a × b| is an area: parallelogram from a, b; half of it for the triangle — geometry falls out of the determinant.",
    ],
  },
  "class-12/mathematics/vector-algebra/05-scalar-and-vector-triple-products": {
    keyPoints: [
      "[a b c] = a·(b × c) is the signed volume of the parallelepiped: zero means coplanar — the test and the volume are the same number.",
      "Vector triple product obeys BAC-CAB: a × (b × c) = (a·c)b − (a·b)c, and the brackets are NOT removable.",
    ],
  },
};

export const ALIASES = {
  "class-12/mathematics/linear-programming/03-maximization-minimization": "class-12/mathematics/linear-programming/03-maximization-and-minimization-problems",
};
