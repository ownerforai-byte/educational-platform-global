// Optional-field content — keyPoints keyed at the SHORT-named duplicate files
// (earlier parts already key these directly, so aliases do not engage).

export const RECORDS = {
  "class-12/mathematics/differential-equations/01-formation-differential-equations": {
    keyPoints: [
      "Order = number of arbitrary constants: differentiate the family's equation once per constant, then eliminate — y = Ae^(3x) + Be^(−3x) needs two differentiations to reach y″ = 9y.",
      "Degree is read after clearing fractional powers of DERIVATIVES: (√(y′))³ = x has degree 3, while y′² + y = 0 has order 1 and degree 2 — read the highest-order derivative's power.",
    ],
  },
  "class-12/mathematics/differential-equations/02-variable-separable": {
    keyPoints: [
      "Separable means rearrangeable to f(y)dy = g(x)dx: integrate each side independently and keep ONE constant — dy/y² = x dx gives −1/y = x²/2 + C.",
      "Not every equation separates: check the type first (homogeneous, linear) before forcing algebra that leads nowhere.",
    ],
  },
  "class-12/mathematics/differential-equations/03-homogeneous-linear-de": {
    keyPoints: [
      "Homogeneous means dy/dx depends only on the ratio y/x: the substitution y = vx converts it to a separable equation in v and x.",
      "Remember the product rule in the substitution: dy/dx = v + x·dv/dx — forgetting the x·dv/dx term is the standard error.",
    ],
  },
  "class-12/mathematics/differential-equations/04-growth-decay-applications": {
    keyPoints: [
      "dN/dt = kN integrates to N = N₀e^(kt): population growth, radioactive decay and continuous interest share this one model.",
      "Half-life t½ = ln2/|k| is process property, not sample property: every gram of carbon-14 decays on the same 5,730-year clock.",
    ],
  },
  "class-12/mathematics/differentiation/01-derivatives-algebraic-trig": {
    keyPoints: [
      "Core table: xⁿ → nxⁿ⁻¹, sin → cos, cos → −sin, tan → sec², eˣ → eˣ, ln x → 1/x, sin⁻¹x → 1/√(1−x²), tan⁻¹x → 1/(1+x²) — compose everything else from these.",
      "Sign pairs: cos⁻¹ and cot⁻¹ derivatives are the negatives of sin⁻¹ and tan⁻¹'s — the sign slip is the most common table error.",
    ],
  },
  "class-12/mathematics/differentiation/02-chain-product-quotient-rules": {
    keyPoints: [
      "Product rule keeps both factors: (uv)′ = u′v + uv′ — never u′v′; verify with x·x² → 3x².",
      "Chain rule reads inside-out: differentiate the outer function with the inner intact, then multiply by the inner's derivative — sin(x²) → cos(x²)·2x.",
    ],
  },
  "class-12/mathematics/differentiation/03-parametric-implicit-functions": {
    keyPoints: [
      "Parametric slope: dy/dx = (dy/dt)/(dx/dt) — divide the velocity components; second derivatives need the quotient form, not a ratio of second derivatives.",
      "Implicit: every y-term contributes a chain-rule y′ factor; solve the resulting linear equation for y′ — x² + y² = 25 gives y′ = −x/y.",
    ],
  },
  "class-12/mathematics/differentiation/06-leibniz-theorem": {
    keyPoints: [
      "Pick u = the polynomial so the sum terminates: (x²eˣ)⁽ⁿ⁾ has only three surviving terms — x² + 2nx + n(n−1), all times eˣ.",
      "Binomial coefficients C(n, r) weigh the terms exactly as in (a+b)ⁿ — Leibniz is the product rule raised to the nth power.",
    ],
  },
  "class-12/mathematics/differentiation/07-tangent-normal": {
    keyPoints: [
      "Tangent slope = the derivative at the point; normal slope = −1 over it — undefined when the tangent is horizontal.",
      "Both lines come from y − y₁ = m(x − x₁) with the two slopes substituted — one derivative, two lines.",
    ],
  },
  "class-12/mathematics/differentiation/08-maxima-minima": {
    keyPoints: [
      "Sign chart of f′ reads the monotonic intervals: f′ > 0 increasing, f′ < 0 decreasing, sign change at c locates the extremum.",
      "Second-derivative test: f″ > 0 minimum, f″ < 0 maximum, f″ = 0 inconclusive — x⁴ at 0 is the standing counterexample.",
    ],
  },
  "class-12/mathematics/differentiation/09-applications-derivative": {
    keyPoints: [
      "Related rates: differentiate the constraint with respect to t FIRST, substitute numbers AFTER — reversing the order is the classic error.",
      "Linearisation f(x+dx) ≈ f(x) + f′(x)dx: relative errors scale by the logarithmic derivative, so a power n multiplies them by n.",
    ],
  },
  "class-12/mathematics/integration/01-integration-inverse-differentiation": {
    keyPoints: [
      "Every integral rule is a derivative rule reversed — verify any answer by differentiating it back to the integrand.",
      "The n = −1 exception: ∫x⁻¹dx = ln|x| — the power rule's blind spot and the most-tested special case.",
    ],
  },
  "class-12/mathematics/integration/02-methods-integration": {
    keyPoints: [
      "Match method to shape: composite → substitution; product of unlike types → parts with LIATE choosing u; rational with factorable denominator → partial fractions.",
      "By parts, choose u so the NEW integral is easier: ∫x eˣdx = xeˣ − eˣ + C works because eˣ integrates unchanged.",
    ],
  },
  "class-12/mathematics/integration/04-trigonometric-integration": {
    keyPoints: [
      "Odd powers: peel one factor, convert the rest with sin² + cos² = 1, substitute — one line each for sin³x, cos⁵x.",
      "Even powers: half-angle formulas halve the exponent — cos²x = (1 + cos 2x)/2 reduces any even power to a sum of cosines.",
    ],
  },
  "class-12/mathematics/integration/05-area-under-curve-12": {
    keyPoints: [
      "Intersections first: solve f = g to get the limits; between them integrate upper minus lower.",
      "Geometric area is never negative — split at the function's zeros and add magnitudes when the curve crosses the axis.",
    ],
  },
  "class-12/mathematics/integration/06-area-between-curves-12": {
    keyPoints: [
      "Between curves: A = ∫(upper − lower)dx between the crossing points — sketch first so 'upper' is never guessed.",
      "When upper and lower swap mid-interval, split the integral at each crossing — one setup per region.",
    ],
  },
  "class-12/mathematics/limits-and-continuity/01-concept-limit": {
    keyPoints: [
      "The limit is about approach, not arrival: (x²−4)/(x−2) → 4 as x → 2 despite the hole at 2.",
      "Left and right limits must agree for the limit to exist — a jump is exactly their disagreement.",
    ],
  },
  "class-12/mathematics/limits-and-continuity/02-standard-limits-evaluation": {
    keyPoints: [
      "Standards: sin x/x → 1, tan x/x → 1, (1−cos x)/x² → ½, (eˣ−1)/x → 1, ln(1+x)/x → 1, (1+1/x)ˣ → e — rewrite unfamiliar limits into these shapes.",
      "Radian measure is assumed: sin x/x → 1 fails in degrees.",
    ],
  },
  "class-12/mathematics/limits-and-continuity/03-indeterminate-forms-12": {
    keyPoints: [
      "Substitute first to identify the form: 0/0 or ∞/∞ invites factoring or L'Hôpital; a determinate number is already the answer.",
      "Power forms (1^∞, 0⁰, ∞⁰) fall to logarithms: take ln, evaluate the 0·∞ quotient, exponentiate.",
    ],
  },
  "class-12/mathematics/limits-and-continuity/04-continuity-functions-12": {
    keyPoints: [
      "Three-part test at a: f(a) exists, the limit exists, they are equal — check suspect points (denominator zeros, joins, domain edges).",
      "Defaults: polynomials everywhere; rationals off denominator zeros; sin/cos everywhere; tan off odd π/2; ln on (0, ∞).",
    ],
  },
  "class-12/mathematics/linear-programming/01-lpp-formulation": {
    keyPoints: [
      "Formulation order: define variables with units, write Z, write every constraint — the unit margin catches per-day/per-week slips.",
      "Non-negativity x, y ≥ 0 is part of the problem: omit it and the feasible region is wrong before any drawing starts.",
    ],
  },
  "class-12/mathematics/linear-programming/02-graphical-method-lpp": {
    keyPoints: [
      "Feasible region = intersection of all constraint half-planes: shade the rejected sides, keep the common polygon.",
      "Corner-point theorem: the optimum sits at a vertex — evaluate Z at each and compare; bounded regions always have both extremes.",
    ],
  },
  "class-12/mathematics/linear-programming/03-maximization-minimization": {
    keyPoints: [
      "Corner-point theorem is the whole method: evaluate Z at each vertex, compare, and report BOTH the value and the vertex.",
      "When two corners tie, every point on the joining edge is optimal — a tie is information, not an error.",
    ],
  },
  "class-12/mathematics/probability-12/02-bayes-theorem": {
    keyPoints: [
      "Bayes reverses conditioning: P(cause | evidence) = prior × likelihood ÷ total probability of the evidence.",
      "Base rates dominate rare events: a 99 % accurate test on a 0.1 % condition gives only ≈ 9 % posterior — compute, never trust intuition.",
    ],
  },
  "class-12/mathematics/probability-12/03-random-variable-distribution": {
    keyPoints: [
      "A random variable maps outcomes to numbers: X = heads in two coins takes 0, 1, 2 with probabilities ¼, ½, ¼.",
      "Every distribution table must pass two checks: all probabilities ≥ 0 and the sum = 1.",
    ],
  },
  "class-12/mathematics/probability-12/04-mean-variance-rv": {
    keyPoints: [
      "E(X) = Σxᵢpᵢ is the long-run average: one die's 3.5 is never thrown but always averaged.",
      "Var(X) = E(X²) − [E(X)]², σ = √Var — compute both variance routes to cross-check.",
    ],
  },
  "class-12/mathematics/probability-12/05-binomial-distribution": {
    keyPoints: [
      "Binomial checklist: fixed n, independent trials, constant p, counting successes — fail one and the model does not apply.",
      "μ = np and σ² = npq: n = 10, p = 0.7 gives mean 7, variance 2.1 — quote both with the distribution.",
    ],
  },
  "class-12/mathematics/probability-12/06-poisson-distribution": {
    keyPoints: [
      "One parameter runs everything: P(X = r) = e^(−λ)λʳ/r! with E(X) = Var(X) = λ — mean equals variance is the fingerprint.",
      "Poisson is the rare-event binomial limit: large n, small p, λ = np — typos per page, calls per minute, defects per metre.",
    ],
  },
  "class-12/mathematics/three-dimensional-geometry/01-direction-cosines-ratios": {
    keyPoints: [
      "l² + m² + n² = 1 is the consistency check: ratios (a,b,c) become cosines by dividing by √(a²+b²+c²).",
      "Direction has two sign conventions: (l, m, n) and (−l, −m, −n) name the same line.",
    ],
  },
  "class-12/mathematics/three-dimensional-geometry/02-equation-line-space": {
    keyPoints: [
      "Vector form r = a + λb and Cartesian (x−x₁)/a = (y−y₁)/b = (z−z₁)/c say the same thing: point plus direction.",
      "Through two points: subtract them for the direction — P₂ − P₁ IS the direction vector.",
    ],
  },
  "class-12/mathematics/three-dimensional-geometry/03-equation-plane": {
    keyPoints: [
      "The coefficients ARE the normal: ax + by + cz + d = 0 has normal (a, b, c) — read it off instantly.",
      "Fix the constant by substitution: a known point turns r·n = r₀·n into a number.",
    ],
  },
  "class-12/mathematics/three-dimensional-geometry/04-angle-lines-planes": {
    keyPoints: [
      "Lines use directions (cos θ), planes use normals (cos θ), but line-to-plane uses SIN θ — the complement is the formula's whole difference.",
      "Perpendicularity shortcuts: dot products zero (lines, planes); direction parallel to normal (line ⟂ plane).",
    ],
  },
  "class-12/mathematics/three-dimensional-geometry/05-distance-point-plane": {
    keyPoints: [
      "Point-to-plane: one substitution over one square root — |ax₁+by₁+cz₁+d|/√(a²+b²+c²).",
      "Point-to-line: cross product, never dot — d = |(r₀ − a) × b|/|b|; the dot product would measure the along-line component.",
    ],
  },
  "class-12/mathematics/vector-algebra/01-vector-quantities-types": {
    keyPoints: [
      "Direction needs a unit vector: â = a/|a| — magnitude first, then divide every component.",
      "Collinearity is proportionality: one vector a scalar multiple of the other.",
    ],
  },
  "class-12/mathematics/vector-algebra/02-vector-addition-subtraction": {
    keyPoints: [
      "Triangle law for addition, parallelogram law from a common tail — same diagonal, pick the picture that fits.",
      "a − b runs from b's head to a's head (tail-to-tail): the displacement 'how to get from b to a'.",
    ],
  },
  "class-12/mathematics/vector-algebra/03-dot-product-applications": {
    keyPoints: [
      "a·b = |a||b|cos θ is a scalar whose SIGN classifies the angle: positive acute, zero perpendicular, negative obtuse.",
      "Work is the model: W = F·d pays only the along-displacement component; perpendicular forces do no work.",
    ],
  },
  "class-12/mathematics/vector-algebra/04-cross-product-applications": {
    keyPoints: [
      "a × b is a vector: magnitude |a||b|sin θ, right-hand-rule direction, and b × a = −(a × b).",
      "|a × b| is an area: the parallelogram from a and b; half of it for the triangle.",
    ],
  },
  "class-12/mathematics/vector-algebra/05-triple-products": {
    keyPoints: [
      "[a b c] = a·(b × c) is the signed volume: zero ⇔ coplanar — test and volume are the same number.",
      "Vector triple product obeys BAC-CAB: a × (b × c) = (a·c)b − (a·b)c — the brackets are NOT removable.",
    ],
  },
};

export const ALIASES = {};
