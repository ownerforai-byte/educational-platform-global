// Optional-field content — class-12 mathematics: limits & continuity, differentiation.
// Fills only EMPTY/missing fields; genuine content is never overwritten.

export const RECORDS = {
  "class-12/mathematics/limits-and-continuity/01-concept-of-limit-geometric-and-physical-interpretation": {
    importantConcepts: [
      "The limit describes the VALUE a function approaches, not the value it reaches: lim(x→2) (x²−4)/(x−2) = 4 even though the function is undefined AT x = 2 — the hole is irrelevant to the approach.",
      "Geometric interpretation: on the graph, y = f(x) squeezes toward the point (a, L) from both sides as x squeezes toward a — the two branches must agree for the limit to exist.",
      "Physical interpretation: instantaneous velocity is lim(Δt→0) Δs/Δt — average velocity over a shrinking interval; the limit turns 'average over an interval' into 'rate at an instant'.",
      "Left and right limits: lim(x→a⁻) and lim(x→a⁺) must be equal for lim(x→a) to exist — a jump discontinuity is exactly the case where they differ.",
    ],
    importantStatements: [
      "The limit of a function at a point is the value the function approaches, independent of whether the function is defined at that point.",
      "A limit exists at a point if and only if the left-hand limit and the right-hand limit exist and are equal.",
    ],
  },
  "class-12/mathematics/limits-and-continuity/02-standard-limits-and-evaluation-algebraic-trigonometric-exponential-logarithmic": {
    importantConcepts: [
      "The three standard trigonometric limits: lim(x→0) sin x/x = 1, lim(x→0) tan x/x = 1, lim(x→0) (1 − cos x)/x² = ½ — nearly every trig limit reduces to these by substitution.",
      "Exponential standards: lim(x→0) (eˣ − 1)/x = 1 and lim(x→∞) (1 + 1/x)ˣ = e — the second defines e itself as the continuous-growth limit.",
      "Logarithmic standard: lim(x→0) ln(1 + x)/x = 1 — the inverse statement of the exponential standard; differentiating log at 1 gives slope 1.",
      "Algebraic technique: for 0/0 rational forms, factor and cancel the vanishing term — lim(x→3) (x²−9)/(x−3) = lim(x→3)(x+3) = 6.",
    ],
    importantStatements: [
      "Standard limits convert unfamiliar indeterminate forms into known values once the expression is rewritten in the standard shape.",
      "For any angle x in radians, sin x / x approaches 1 as x approaches 0; the radian measure is essential to this limit.",
    ],
  },
  "class-12/mathematics/limits-and-continuity/03-indeterminate-forms-0-0-0-1-0-0-0": {
    importantConcepts: [
      "0/0 and ∞/∞ are INDETERMINATE, not undefined: the form signals that more algebra is needed, not that the limit fails. Example: x/x and x/(2x) are both 0/0 at 0 but give limits 1 and ½.",
      "0 · ∞ and ∞ − ∞: rewrite into a quotient — write x·ln x as ln x/(1/x) to get ∞/∞, then apply L'Hôpital or rearrangement. Example: lim(x→0⁺) x ln x = 0 despite the ∞ factor.",
      "Powers 1^∞, 0⁰, ∞⁰: take the logarithm to convert to 0·∞, evaluate, then exponentiate. Example: lim(x→∞)(1 + 1/x)ˣ = e^(lim x·ln(1+1/x)) = e¹.",
      "L'Hôpital's rule: for genuine 0/0 or ∞/∞, lim f/g = lim f′/g′ when the latter exists — differentiated SEPARATELY, never by the quotient rule. Example: lim(x→0) (1−cos x)/x² = sin x/2x = ½ after one application.",
    ],
    examShortTricks: [
      "Check the form FIRST: substitute the limit point — if you get 0/0, ∞/∞ or a power form, factor, rationalise or apply L'Hôpital; if you get a determinate number, the substitution IS the answer.",
      "Never apply L'Hôpital to a form that is not 0/0 or ∞/∞ — check by substitution first, and re-check after each application because the new quotient may be determinate.",
    ],
    importantStatements: [
      "An indeterminate form indicates that the limiting behaviour depends on the relative rates of the numerator and denominator, not on the form itself.",
      "L'Hôpital's rule applies only to the indeterminate forms 0/0 and ∞/∞, and only when the limit of the ratio of derivatives exists.",
    ],
  },
  "class-12/mathematics/limits-and-continuity/04-continuity-of-algebraic-trigonometric-exponential-logarithmic-functions": {
    importantConcepts: [
      "Continuity at a point needs three things: f(a) exists, lim(x→a) f(x) exists, and the two are equal — fail any one and the point is discontinuous. Example: f(x) = (x²−4)/(x−2) fails the first at x = 2 (undefined) although the limit is 4.",
      "Polynomials are continuous everywhere; rational functions are continuous wherever the denominator is nonzero — the default assumptions of every continuity question. Example: (x+1)/(x²−1) is continuous except at x = ±1.",
      "Trigonometric functions are continuous on their domains: sin and cos everywhere, tan everywhere except odd multiples of π/2. Example: tan x blows up at x = π/2, so continuity resumes only on (π/2, 3π/2).",
      "Exponential and logarithmic: eˣ is continuous everywhere; ln x is continuous on (0, ∞) — its only discontinuity is the domain edge at 0. Example: piecewise functions are tested at the JOIN: match the one-sided limits there.",
    ],
    importantStatements: [
      "A function is continuous at a point when its value there equals the limit of its values approaching that point from both sides.",
      "Every polynomial is continuous on the whole real line, and every rational function is continuous at every point where its denominator is nonzero.",
    ],
  },
  "class-12/mathematics/limits-and-continuity/05-differentiability-and-its-relation-with-continuity": {
    formulas: [
      "Differentiability at a: f′(a) = lim(h→0) [f(a+h) − f(a)]/h, requiring the two one-sided difference quotients to agree.",
      "Differentiability implies continuity: if f′(a) exists, then lim(x→a) f(x) = f(a) — write f(x) − f(a) = (x−a)·(difference quotient) and take the limit.",
      "The converse fails: |x| is continuous at 0 but f′(0) does not exist — left slope −1, right slope +1.",
      "One-sided derivatives: f′₋(a) = lim(h→0⁻)[f(a+h)−f(a)]/h and f′₊(a) similarly; differentiability ⇔ both exist and are equal.",
    ],
    examples: [
      "Example: f(x) = |x| at a = 0 — the left quotient gives −1, the right gives +1, so the derivative fails while the function is perfectly continuous: the standard counterexample to the converse.",
      "Example: f(x) = x sin(1/x) for x ≠ 0, f(0) = 0 — continuous at 0 (|f(x)| ≤ |x|) but not differentiable there (the difference quotient sin(1/x) oscillates): continuity with a wiggle too fast to slope.",
    ],
    universalFacts: [
      "Differentiability ⇒ continuity, always; continuity ⇏ differentiability — |x| is the permanent counterexample.",
      "A corner, a cusp, a vertical tangent or a jump each kill differentiability in its own way — corners give unequal one-sided slopes; cusps give infinite ones.",
    ],
    importantConcepts: [
      "Differentiability is stricter than continuity: a differentiable function is smooth (no corners, no jumps); a continuous function may fold sharply. Example: |x| folds at 0 — continuous, not differentiable.",
      "The derivative as a limit of slopes: f′(a) = lim(h→0)[f(a+h) − f(a)]/h exists exactly when the secant slopes settle to one number from both sides. Example: y = x² at a = 1 settles to 2 from both sides.",
      "Failure modes: corners (|x|), cusps (x^(2/3) at 0), vertical tangents (x^(1/3) at 0) and discontinuities each break the limit differently — identify which by examining one-sided quotients.",
    ],
    importantStatements: [
      "If a function is differentiable at a point, then it is continuous at that point; the converse is false.",
      "A function is differentiable at a point precisely when its left and right derivatives exist and are equal.",
    ],
  },
  "class-12/mathematics/differentiation/01-derivatives-of-algebraic-trigonometric-inverse-trigonometric-exponential-and-logarithmic-functio": {
    importantConcepts: [
      "The standard table is the toolbox: d/dx xⁿ = nxⁿ⁻¹, sin → cos, cos → −sin, tan → sec², eˣ → eˣ, ln x → 1/x, and the inverse-trig set (sin⁻¹ → 1/√(1−x²), tan⁻¹ → 1/(1+x²)). Example: d/dx x⁵ = 5x⁴; d/dx tan⁻¹ x = 1/(1+x²).",
      "Inverse-trig derivatives come in reciprocal pairs: d/dx sin⁻¹x = 1/√(1−x²) while d/dx cos⁻¹x is its NEGATIVE — the sign difference is the classic slip. Example: both are defined only for |x| < 1.",
      "Exponential with any base: d/dx aˣ = aˣ ln a — eˣ is the special case ln e = 1, which is why e is the natural base. Example: d/dx 2ˣ = 2ˣ × 0.693.",
      "The derivative measures instantaneous rate: for s(t) position, s′(t) is velocity; for V(r) volume, V′ is the rate of change of volume per unit radius. Example: V = (4/3)πr³ gives dV/dr = 4πr² — the sphere's surface area.",
    ],
    importantStatements: [
      "The derivative of a function at a point is the limit of the average rate of change over a shrinking interval around that point.",
      "Every standard derivative follows from the first-principles limit; the table is a shortcut, not a definition.",
    ],
  },
  "class-12/mathematics/differentiation/02-rules-of-differentiation-product-rule-quotient-rule-chain-rule": {
    importantConcepts: [
      "Product rule: (uv)′ = u′v + uv′ — both factors contribute. Example: d/dx (x² sin x) = 2x sin x + x² cos x.",
      "Quotient rule: (u/v)′ = (u′v − uv′)/v² — numerator's derivative first, minus numerator times denominator's derivative. Example: d/dx (sin x/x) = (x cos x − sin x)/x².",
      "Chain rule: dy/dx = dy/du · du/dx — differentiate the outer function at the inner, then multiply by the inner's derivative. Example: d/dx sin(x²) = cos(x²) · 2x.",
      "Combination order: peel the structure from the outside in — quotient of a product of composites uses all three rules in one expression. Example: d/dx [sin(x²)/(x+1)] = [(2x cos(x²))(x+1) − sin(x²)]/(x+1)².",
    ],
    examShortTricks: [
      "Chain-rule shortcut for powers: d/dx [u(x)]ⁿ = n[u(x)]ⁿ⁻¹ · u′(x) — 'pull the power down, reduce it, multiply by the inner derivative'.",
      "For products of THREE factors, apply the product rule twice or use the logarithmic pattern: (uvw)′ = u′vw + uv′w + uvw′ — each factor differentiates in turn.",
    ],
    importantStatements: [
      "The derivative of a product is not the product of the derivatives; each factor must be differentiated in turn while the other is held.",
      "The chain rule states that the derivative of a composite function is the product of the outer derivative evaluated at the inner function and the inner derivative.",
    ],
  },
  "class-12/mathematics/differentiation/03-derivatives-of-parametric-and-implicit-functions": {
    importantConcepts: [
      "Parametric differentiation: dy/dx = (dy/dt)/(dx/dt) — divide the two parametric derivatives. Example: x = at², y = 2at gives dy/dx = 2a/2at = 1/t, the parabola's slope parameterised.",
      "Second derivatives parametrically: d²y/dx² = d(dy/dx)/dt ÷ dx/dt — differentiate the FIRST derivative, then divide again. Example: for the parabola above, d²y/dx² = (−1/t²)/(2at) = −1/(2at³).",
      "Implicit differentiation: differentiate both sides with respect to x, treating y as y(x) so every y-term contributes a dy/dx factor by the chain rule. Example: x² + y² = 25 gives 2x + 2y·y′ = 0, so y′ = −x/y.",
      "When to use implicit: when y cannot be isolated (x³ + y³ = 3xy, the folium) implicit is the only route — solve for y′ algebraically after differentiating. Example: the folium gives 3x² + 3y²y′ = 3y + 3xy′, hence y′ = (y − x²)/(y² − x).",
    ],
    examShortTricks: [
      "Implicit slope at a point: substitute the point's coordinates AFTER solving for y′ — never before; the derivative depends on where on the curve you stand.",
      "Parametric tangent: dy/dx = (dy/dt)/(dx/dt) evaluated at the parameter — quote t with the slope, since the same curve has many slopes.",
    ],
    importantStatements: [
      "For a curve given parametrically, the derivative dy/dx is the ratio of the velocity components dy/dt and dx/dt.",
      "Implicit differentiation applies the chain rule to every occurrence of y, producing an equation that is then solved for dy/dx.",
    ],
  },
  "class-12/mathematics/differentiation/04-higher-order-derivatives": {
    keyPoints: [
      "The second derivative d²y/dx² is the derivative of the derivative: it measures how the SLOPE changes — concavity, not steepness. Example: s(t) = t³ gives v = 3t², a = 6t — position, velocity, acceleration in one chain.",
      "Notation: f″(x), d²y/dx², y₂ all mean the same thing; for parametric curves the second derivative needs the special quotient form, NOT (d²y/dt²)/(d²x/dt²).",
      "Applications: f″ > 0 means the curve bends upward (convex, minimum-shaped); f″ < 0 bends downward — the second-derivative test classifies stationary points. Example: y = x³ has f″ = 6x, changing sign at 0, the inflection.",
    ],
    universalFacts: [
      "Physics chain: position s(t) → velocity s′(t) → acceleration s″(t) — for s = t³ − 3t: v = 3t² − 3 (zero at t = 1), a = 6t (2 m/s² at the turning instant); each derivative strips one layer of motion.",
    ],
  },
  "class-12/mathematics/differentiation/05-logarithmic-differentiation": {
    keyPoints: [
      "The method: take ln of both sides, simplify with log laws, differentiate implicitly, solve for y′ — built for y = f(x)^g(x) where neither power nor product rules apply. Example: y = xˣ gives ln y = x ln x, so y′/y = ln x + 1, hence y′ = xˣ(ln x + 1).",
      "Log laws do the heavy lifting: products become sums, quotients become differences, powers come down as coefficients — a messy product of many factors differentiates term by term. Example: y = x²·√(x+1)/(x+3) differentiates to y′/y = 2/x + 1/(2(x+1)) − 1/(x+3).",
    ],
    universalFacts: [
      "Works for any positive function: taking ln requires y > 0 on the interval — state the domain; for y = xˣ the domain is x > 0, and the answer y′ = xˣ(ln x + 1) inherits it.",
    ],
  },
  "class-12/mathematics/differentiation/06-leibniz-s-theorem-for-nth-derivative": {
    importantConcepts: [
      "Leibniz theorem: (uv)⁽ⁿ⁾ = Σ C(n,r) u⁽ⁿ⁻ʳ⁾ v⁽ʳ⁾ — the product rule generalised to n derivatives, with binomial coefficients weighing the terms. Example: for u = eˣ (all derivatives eˣ) the sum collapses: (eˣ·v)⁽ⁿ⁾ = eˣ Σ C(n,r) v⁽ʳ⁾.",
      "Strategy: pick u = the polynomial factor (its derivatives die after finitely many steps) and v = the factor that repeats (sin, cos, eˣ). Example: (x² eˣ)⁽ⁿ⁾ = eˣ[x² + 2nx + n(n−1)] — only three surviving terms.",
      "Standard nth derivatives: dⁿ/dxⁿ(sin ax) = aⁿ sin(ax + nπ/2), (cos ax) = aⁿ cos(ax + nπ/2), (e^ax) = aⁿe^ax, (1/(x+a)) = (−1)ⁿ n!/(x+a)ⁿ⁺¹. Example: the 10th derivative of sin 2x is 2¹⁰ sin(2x + 5π) = −1024 sin 2x.",
    ],
    importantStatements: [
      "Leibniz's theorem expresses the nth derivative of a product as a binomial-weighted sum of products of lower-order derivatives of the factors.",
      "Choosing the polynomial factor as u ensures the Leibniz sum terminates, because high derivatives of a polynomial vanish.",
    ],
  },
  "class-12/mathematics/differentiation/07-geometric-interpretation-tangent-and-normal": {
    importantConcepts: [
      "Tangent slope: m_t = dy/dx at the point — the derivative IS the tangent's gradient. Example: y = x² at (1,1) has slope 2, tangent y = 2x − 1.",
      "Normal slope: m_n = −1/m_t (product −1 for perpendicular lines), undefined when the tangent is horizontal. Example: at (1,1) the normal has slope −½, line y = −x/2 + 3/2.",
      "Tangent line equation: y − y₁ = m(x − x₁) with m from the derivative — one substitution finishes it. Example: the parabola's tangent at (2,4) is y = 4x − 4.",
      "Angle between curves: tan θ = |(m₁ − m₂)/(1 + m₁m₂)| — curves are orthogonal when m₁m₂ = −1. Example: y = x² and x = y² intersect orthogonally at (1,1): slopes 2 and ½... verify — product 1, so the angle is tan⁻¹(3/4), not 90°; orthogonality needs the product −1.",
    ],
    importantStatements: [
      "The tangent to a curve at a point is the straight line through that point with slope equal to the derivative there.",
      "The normal at a point is perpendicular to the tangent, so its slope is the negative reciprocal of the tangent's slope.",
    ],
  },
  "class-12/mathematics/differentiation/08-monotonicity-maxima-and-minima-first-and-second-derivative-tests": {
    importantConcepts: [
      "Monotonicity from the sign of f′: f′ > 0 means increasing, f′ < 0 decreasing — read intervals off the sign chart of f′. Example: f = x³ − 3x has f′ = 3x² − 3 > 0 for |x| > 1, < 0 on (−1, 1).",
      "First-derivative test: f′ changes + to − at c gives a local MAXIMUM; − to + gives a local MINIMUM; no sign change gives neither. Example: f = x³ has f′ = 3x² ≥ 0 with no sign change at 0 — a stationary inflection, not an extremum.",
      "Second-derivative test: at a stationary point, f″ > 0 ⇒ minimum (bowl up), f″ < 0 ⇒ maximum (dome), f″ = 0 ⇒ inconclusive, use the first test. Example: f = x⁴ at 0 has f″ = 0 but is a minimum — the caveat is real.",
      "Absolute vs local: local extrema are peaks/valleys relative to neighbours; the absolute maximum on a closed interval is the largest among local extrema and the endpoints. Example: f = x³ − 3x on [−2, 2]: endpoints give ±2, locals give ±2 — compare before concluding.",
    ],
    importantStatements: [
      "A function is increasing on an interval where its derivative is positive and decreasing where its derivative is negative.",
      "At a local maximum the first derivative changes sign from positive to negative; at a local minimum, from negative to positive.",
    ],
  },
  "class-12/mathematics/differentiation/09-applications-rate-of-change-approximation-error-estimation": {
    importantConcepts: [
      "Related rates: differentiate the constraint equation with respect to time, chaining d(dependent)/dt terms. Example: sphere V = (4/3)πr³ with dV/dt = 8 cm³/s: dV/dt = 4πr²·dr/dt gives dr/dt = 2/(πr²) — at r = 2, dr/dt = 1/(2π) cm/s.",
      "Differentials: dy = f′(x)dx approximates the actual change Δy for small dx — the linearisation. Example: √(25.1) ≈ 5 + (1/(2·5))(0.1) = 5.01, error less than 0.0001 at this scale.",
      "Percentage error: Δy/y ≈ (f′(x)/f(x))Δx — relative error propagates by the logarithmic derivative. Example: measuring a sphere's radius with 1 % error gives 3 % error in volume (the power 3 multiplies the relative error).",
      "Approximation quality: the error is second-order, (dx)² scale, so halving dx quarters the error — why linearisation is trustworthy near the expansion point. Example: cos(61°) ≈ ½ − (√3/2)(π/180) ≈ 0.485, accurate to 4 decimal places.",
    ],
    importantStatements: [
      "For small changes, the differential dy = f′(x) dx approximates the actual change in the function's value.",
      "In related-rate problems, differentiate the relationship between the quantities with respect to time before substituting the instantaneous values.",
    ],
  },
};

export const ALIASES = {
  "class-12/mathematics/limits-and-continuity/01-concept-limit": "class-12/mathematics/limits-and-continuity/01-concept-of-limit-geometric-and-physical-interpretation",
  "class-12/mathematics/limits-and-continuity/02-standard-limits-evaluation": "class-12/mathematics/limits-and-continuity/02-standard-limits-and-evaluation-algebraic-trigonometric-exponential-logarithmic",
  "class-12/mathematics/limits-and-continuity/03-indeterminate-forms-12": "class-12/mathematics/limits-and-continuity/03-indeterminate-forms-0-0-0-1-0-0-0",
  "class-12/mathematics/limits-and-continuity/04-continuity-functions-12": "class-12/mathematics/limits-and-continuity/04-continuity-of-algebraic-trigonometric-exponential-logarithmic-functions",
  "class-12/mathematics/differentiation/01-derivatives-algebraic-trig": "class-12/mathematics/differentiation/01-derivatives-of-algebraic-trigonometric-inverse-trigonometric-exponential-and-logarithmic-functio",
  "class-12/mathematics/differentiation/02-chain-product-quotient-rules": "class-12/mathematics/differentiation/02-rules-of-differentiation-product-rule-quotient-rule-chain-rule",
  "class-12/mathematics/differentiation/03-parametric-implicit-functions": "class-12/mathematics/differentiation/03-derivatives-of-parametric-and-implicit-functions",
  "class-12/mathematics/differentiation/06-leibniz-theorem": "class-12/mathematics/differentiation/06-leibniz-s-theorem-for-nth-derivative",
  "class-12/mathematics/differentiation/07-tangent-normal": "class-12/mathematics/differentiation/07-geometric-interpretation-tangent-and-normal",
  "class-12/mathematics/differentiation/08-maxima-minima": "class-12/mathematics/differentiation/08-monotonicity-maxima-and-minima-first-and-second-derivative-tests",
  "class-12/mathematics/differentiation/09-applications-derivative": "class-12/mathematics/differentiation/09-applications-rate-of-change-approximation-error-estimation",
};
