// Real optional-field content for class-12 mathematics — limits & differentiation.

export const RECORDS = {
  "class-12/mathematics/limits-and-continuity/01-concept-limit": {
    formulas: [
      "Left limit lim(x→a⁻) f(x); right limit lim(x→a⁺) f(x); limit exists iff both are equal",
      "Limit laws: lim[f±g] = lim f ± lim g; lim[f·g] = lim f · lim g; lim f/g = lim f / lim g (denominator ≠ 0)",
      "Sandwich theorem: if g(x) ≤ f(x) ≤ h(x) and lim g = lim h = L, then lim f = L",
    ],
    examples: [
      "Example: lim(x→0) x·sin(1/x) = 0 by sandwich — since −|x| ≤ x sin(1/x) ≤ |x| and both bounds → 0.",
      "Example: f(x) = |x|/x: left limit −1, right +1 → limit does not exist at 0; a one-sided disagreement kills the limit.",
    ],
    importantConcepts: [
      "A limit describes the VALUE APPROACHED, not the value at the point — f(a) may be undefined or different while the limit exists (removable discontinuity).",
      "One-sided limits are the diagnostic tool: they exist independently and must agree for the two-sided limit to exist.",
    ],
    examShortTricks: [
      "For |x|-type functions always split into x<0 and x>0 cases and compare one-sided limits — guessing 'exists' is the classic error.",
      "Use the sandwich theorem whenever a function oscillates (x sin(1/x), sin x/x as x→∞) — direct substitution fails but bounds work.",
    ],
    importantStatements: [
      "The limit of a function at a point is the value the function approaches as the input approaches that point from either side.",
      "A two-sided limit exists only when the left-hand and right-hand limits are equal.",
    ],
  },
  "class-12/mathematics/limits-and-continuity/02-standard-limits-evaluation": {
    formulas: [
      "lim(x→0) sin x/x = 1; lim(x→0) tan x/x = 1; lim(x→0) (1−cos x)/x² = 1/2",
      "lim(x→0) (eˣ−1)/x = 1; lim(x→0) (aˣ−1)/x = ln a; lim(x→0) ln(1+x)/x = 1",
      "lim(x→∞) (1+1/x)ˣ = e; lim(x→0) (1+x)^(1/x) = e; lim(x→0) (1+kx)^(1/x) = e^k",
      "lim(x→a) (xⁿ−aⁿ)/(x−a) = n·aⁿ⁻¹",
    ],
    examples: [
      "Example: lim(x→0) sin 5x/3x = (5/3)·lim sin5x/5x = 5/3 — multiply and divide to force the standard form.",
      "Example: lim(x→0) (e^(3x)−1)/x = 3 (standard limit with a = e³).",
    ],
    importantConcepts: [
      "The sin x/x limit is proven geometrically from areas (triangle ≤ sector ≤ triangle) and underlies ALL trigonometric limit work — quote it as the parent result.",
      "The (1+1/x)ˣ limit defines e; every compound-interest and continuous-growth problem routes through it.",
    ],
    examShortTricks: [
      "Force every limit into a standard form by multiplying and dividing — sin ax/bx becomes (a/b)(sin ax/ax); no L'Hôpital needed at this level.",
      "Memorise the six standard limits as a set; recognition beats derivation in exams.",
    ],
    importantStatements: [
      "The fundamental trigonometric limit sin x/x → 1 as x → 0 follows from the squeeze between two geometric bounds on a unit circle sector.",
      "The number e is defined by the limit (1 + 1/x)ˣ as x → ∞ and equivalently by (1 + x)^(1/x) as x → 0.",
    ],
  },
  "class-12/mathematics/limits-and-continuity/03-indeterminate-forms-12": {
    formulas: [
      "Seven indeterminate forms: 0/0, ∞/∞, 0·∞, ∞−∞, 0⁰, ∞⁰, 1^∞",
      "L'Hôpital: for 0/0 or ∞/∞, lim f/g = lim f′/g′ (if the latter exists)",
      "1^∞ handling: lim f^g = e^(lim g·(f−1)) when f → 1 and g → ∞",
    ],
    examples: [
      "Example: lim(x→0) (1+3x)^(1/x) = e³ by the 1^∞ rule (g·(f−1) = (1/x)(3x) = 3).",
      "Example: lim(x→0) (x − sin x)/x³ = lim (1−cos x)/3x² = lim sin x/6x = 1/6 — two rounds of L'Hôpital.",
    ],
    importantConcepts: [
      "Indeterminate ≠ undefined: 0/0 means the ratio's value is decided by rates of approach, not by arithmetic — that is why derivatives (rates) resolve it.",
      "Convert 0·∞ to 0/0 by moving a factor to the denominator (x·ln x = ln x / (1/x)); convert 1^∞ via the exponential identity.",
    ],
    examShortTricks: [
      "Verify the form BEFORE applying L'Hôpital — applying it to a determinate form (e.g. 2/3) gives a wrong answer and zero marks.",
      "Iterate L'Hôpital only while the form persists; stop the moment the ratio becomes determinate.",
    ],
    importantStatements: [
      "An indeterminate form signals that the limit depends on the relative rates at which numerator and denominator approach their bounds.",
      "L'Hôpital's rule states that for indeterminate 0/0 or ∞/∞ forms, the limit of the quotient equals the limit of the quotient of derivatives.",
    ],
  },
  "class-12/mathematics/limits-and-continuity/04-continuity-functions-12": {
    formulas: [
      "Continuity at a: lim(x→a⁻) f = f(a) = lim(x→a⁺) f — three values must exist and agree",
      "Polynomials, sin x, cos x, eˣ continuous everywhere; rational functions continuous except where the denominator is 0",
      "f·g and f+g continuous where both are; f/g continuous where g ≠ 0",
    ],
    examples: [
      "Example: f(x) = (x²−1)/(x−1) is discontinuous at x = 1 (removable — define f(1) = 2 to fix it); g(x) = 1/x is non-removable at 0.",
      "Example: f(x) = x for x ≤ 1, x² for x > 1: left limit 1, right limit 1, f(1) = 1 → continuous at 1 despite the formula change.",
    ],
    importantConcepts: [
      "Discontinuity types: removable (limit exists, value wrong/absent — redefine), jump (one-sided limits differ — floor function), infinite (function blows up — 1/x).",
      "Continuity of composite: if g is continuous at a and f at g(a), then f∘g is continuous at a — chains of standard functions inherit continuity.",
    ],
    examShortTricks: [
      "For piecewise functions check THREE things at the joint: left limit, right limit, value — all three equal means continuous; write all three explicitly for method marks.",
      "Modulus functions are continuous but not differentiable at the kink — continuity and differentiability are separate checks.",
    ],
    importantStatements: [
      "A function is continuous at a point when its limit equals its value there, which for piecewise functions requires the two one-sided limits to agree with the defined value.",
      "Sums, products and quotients (non-zero denominator) of continuous functions are continuous, and so are compositions of continuous functions.",
    ],
  },
  "class-12/mathematics/limits-and-continuity/05-differentiability": {
    formulas: [
      "f′(a) = lim(h→0) [f(a+h) − f(a)]/h (first-principles definition)",
      "Differentiable ⇒ continuous; continuous ⇏ differentiable (|x| at 0 is the counterexample)",
      "Left derivative = right derivative is the differentiability condition at a point",
    ],
    examples: [
      "Example: f(x) = |x|: left derivative −1, right +1 → not differentiable at 0, though continuous there — the standard counterexample to memorise.",
      "Example: f(x) = x·sin(1/x) for x≠0, f(0)=0: continuous at 0 but the difference quotient oscillates → not differentiable at 0.",
    ],
    importantConcepts: [
      "Differentiability is local smoothness: no kinks, no vertical tangents, no oscillation — geometrically the graph has a unique non-vertical tangent.",
      "The implication chain is one-way: differentiable → continuous → limit exists → bounded near the point; each arrow fails in reverse.",
    ],
    examShortTricks: [
      "At piecewise joints compute BOTH one-sided derivatives via the definition — if they differ, the function is continuous but not differentiable (say exactly that).",
      "Quote |x| at 0 whenever asked 'continuous implies differentiable?' — one counterexample kills the converse.",
    ],
    importantStatements: [
      "A function is differentiable at a point when the defining difference quotient has a unique two-sided limit there.",
      "Differentiability implies continuity, but continuity alone does not guarantee differentiability.",
    ],
  },
  "class-12/mathematics/limits-and-continuity/05-differentiability-and-its-relation-with-continuity": {
    examShortTricks: [
      "Answer 'relation' questions in two lines: differentiable → continuous (proof by adding/subtracting f(a)); converse false with the |x| counterexample — the two-line structure is the mark scheme.",
    ],
  },
  "class-12/mathematics/differentiation/01-derivatives-algebraic-trig": {
    formulas: [
      "d/dx xⁿ = n·xⁿ⁻¹; d/dx sin x = cos x; d/dx cos x = −sin x; d/dx tan x = sec²x",
      "d/dx eˣ = eˣ; d/dx aˣ = aˣ ln a; d/dx ln x = 1/x; d/dx log_a x = 1/(x ln a)",
      "d/dx sec x = sec x tan x; d/dx cosec x = −cosec x cot x; d/dx cot x = −cosec²x",
      "d/dx sin⁻¹x = 1/√(1−x²); d/dx tan⁻¹x = 1/(1+x²); d/dx sec⁻¹x = 1/(|x|√(x²−1))",
    ],
    examples: [
      "Example: d/dx (x³ sin x) = 3x² sin x + x³ cos x (product rule); d/dx tan(2x) = 2 sec²(2x) (chain rule).",
      "Example: d/dx e^(−x²) = −2x e^(−x²) — chain the inner derivative −2x.",
    ],
    importantConcepts: [
      "The derivative is an instantaneous rate of change = slope of the tangent; negative derivatives mean decreasing functions — quote the meaning, not just the mechanics.",
      "Inverse trig derivatives come with absolute values where needed (sec⁻¹) because the domains are restricted — forgetting |x| loses a mark.",
    ],
    examShortTricks: [
      "Memorise the four inverse-trig derivatives with their 1−x² vs 1+x² denominators — they appear in every integration paper later.",
      "For products of three functions, group two first: (uvw)′ = u′vw + uv′w + uvw′ — apply the two-rule twice.",
    ],
    importantStatements: [
      "The derivative of a function at a point measures the instantaneous rate of change, computed as the limit of the average rate over a shrinking interval.",
      "Differentiation rules for sums, products, quotients and compositions allow derivatives of all elementary functions to be computed mechanically.",
    ],
  },
  "class-12/mathematics/differentiation/02-chain-product-quotient-rules": {
    formulas: [
      "Product: (uv)′ = u′v + uv′; Quotient: (u/v)′ = (u′v − uv′)/v²",
      "Chain: dy/dx = dy/du · du/dx (differentiate outside-in, multiply along the way)",
      "Combined example: d/dx [u(x)]ⁿ = n·uⁿ⁻¹·u′ (power rule + chain)",
    ],
    examples: [
      "Example: d/dx [(2x+1)⁵] = 5(2x+1)⁴·2 = 10(2x+1)⁴ — outer power then inner linear.",
      "Example: d/dx (x²/(x+1)) = [2x(x+1) − x²]/(x+1)² = (x² + 2x)/(x+1)² — quotient rule, then simplify the numerator.",
    ],
    importantConcepts: [
      "The chain rule is the derivative of a composition — think of y as a function of u, u of x; rates multiply like chained gear ratios.",
      "Order of operations: identify the OUTERMOST function first (sin of something, something⁵, ln of something), differentiate it, then multiply by the derivative of what is inside.",
    ],
    examShortTricks: [
      "For nested functions write the structure first: 'this is ln(quadratic)' → 1/(quadratic) × (derivative of quadratic) — labelling layers prevents dropped factors.",
      "Never forget the inner derivative: d/dx sin(3x) = 3cos3x — the missing factor of 3 is the most common differentiation error in NEB papers.",
    ],
    importantStatements: [
      "The chain rule states that the derivative of a composite function is the product of the derivative of the outer function evaluated at the inner function and the derivative of the inner function.",
      "The product and quotient rules express the derivative of combined functions in terms of the derivatives of their factors.",
    ],
  },
  "class-12/mathematics/differentiation/03-parametric-implicit-functions": {
    formulas: [
      "Parametric: dy/dx = (dy/dt)/(dx/dt); second derivative d²y/dx² = d(dy/dx)/dt ÷ dx/dt",
      "Implicit: differentiate both sides w.r.t. x treating y as y(x) — every y-term produces a dy/dx factor; then solve algebraically",
      "Example structure: x² + y² = 25 → 2x + 2y(dy/dx) = 0 → dy/dx = −x/y",
    ],
    examples: [
      "Example: x = at², y = 2at → dx/dt = 2at, dy/dt = 2a → dy/dx = 2a/2at = 1/t (parabola's slope in parameter form).",
      "Example: find dy/dx for x² + xy + y² = 4: 2x + y + x(dy/dx) + 2y(dy/dx) = 0 → dy/dx = −(2x+y)/(x+2y).",
    ],
    importantConcepts: [
      "Implicit differentiation uses the chain rule on every y: d/dx(y²) = 2y·dy/dx — the dy/dx factor is the whole trick.",
      "Parametric curves describe x and y independently through t; the slope combines the two rates as a ratio.",
    ],
    examShortTricks: [
      "In implicit work, collect all dy/dx terms on one side BEFORE solving — mixing them with constants is the standard algebra slip.",
      "For second parametric derivatives, differentiate the FIRST result (a function of t) with respect to t, then divide by dx/dt — two steps, in that order.",
    ],
    importantStatements: [
      "For a curve given parametrically, the derivative dy/dx is the ratio of the rates of change of y and x with respect to the parameter.",
      "Implicit functions are differentiated by applying the chain rule to each occurrence of the dependent variable and solving the resulting linear equation for dy/dx.",
    ],
  },
  "class-12/mathematics/differentiation/04-higher-order-derivatives": {
    formulas: [
      "f″(x) = d²y/dx² — derivative of the derivative; concavity: f″ > 0 concave up, f″ < 0 concave down",
      "nth derivative notation: y, y′, y″, ..., y⁽ⁿ⁾; dⁿ/dxⁿ (eˣ) = eˣ for all n; dⁿ/dxⁿ (sin x) = sin(x + nπ/2)",
      "Velocity–acceleration link: s(t) → v = s′, a = s″",
    ],
    examples: [
      "Example: y = sin 2x → y′ = 2cos2x → y″ = −4 sin 2x → y⁽ⁿ⁾ = 2ⁿ sin(2x + nπ/2) — amplitude multiplies, phase shifts.",
      "Example: s(t) = t³ − 6t² → v = 3t² − 12t, a = 6t − 12; a = 0 at t = 2 s (zero acceleration instant).",
    ],
    importantConcepts: [
      "Second derivative as curvature: f″ > 0 → the curve bends upward (minima candidates); f″ < 0 → bends downward (maxima candidates); f″ = 0 → possible inflection — test sign change.",
      "Higher derivatives of e^(ax) scale by a each time: dⁿ/dxⁿ e^(ax) = aⁿ e^(ax) — the neatest pattern in the chapter.",
    ],
    examShortTricks: [
      "For sin/cos nth derivatives use the phase-shift formula sin(x + nπ/2) — never differentiate n times mechanically in exams.",
      "Physics-flavoured problems: name s, v, a explicitly and mark t-values where each is zero — the question usually asks for those instants.",
    ],
    importantStatements: [
      "The second derivative measures the rate of change of the slope, i.e. the concavity of the graph.",
      "Higher-order derivatives of exponential and trigonometric functions follow simple cyclic or scaling patterns.",
    ],
  },
  "class-12/mathematics/differentiation/05-logarithmic-differentiation": {
    formulas: [
      "Method: take ln of both sides → ln y = f(x)·ln g(x) → differentiate → y′/y = f′·ln g + f·g′/g → y′ = y × (that)",
      "For y = u^v (both functions of x): y′ = u^v [v′ ln u + v·u′/u]",
      "Also useful for messy products/quotients: ln y = Σ ln factors turns products into sums",
    ],
    examples: [
      "Example: y = x^x → ln y = x ln x → y′/y = ln x + 1 → y′ = x^x (1 + ln x) — the classic x^x result.",
      "Example: y = ((x+1)²(x+2)³)/(x+3)⁴ → ln y = 2ln(x+1) + 3ln(x+2) − 4ln(x+3); differentiate term-by-term and multiply by y.",
    ],
    importantConcepts: [
      "Log differentiation turns products into sums and powers into coefficients — it is the only clean route for variable-base, variable-power functions.",
      "Always finish by multiplying back by y itself — forgetting the final y′ = y × (...) step halves the answer.",
    ],
    examShortTricks: [
      "Trigger words for the method: variable base AND variable exponent (x^sin x, x^x) → logarithmic differentiation immediately.",
      "For long products, log first even when not required — the algebra shrinks by an order of magnitude.",
    ],
    importantStatements: [
      "Logarithmic differentiation computes derivatives of functions of the form u(x)^v(x) by differentiating the natural logarithm of both sides.",
      "Taking logarithms converts products and quotients into sums and differences and powers into coefficients, simplifying differentiation.",
    ],
  },
  "class-12/mathematics/differentiation/06-leibniz-theorem": {
    formulas: [
      "Leibniz: (uv)⁽ⁿ⁾ = Σ C(n,r) u⁽ⁿ⁻ʳ⁾ v⁽ʳ⁾ — the product rule generalised to n derivatives with binomial coefficients",
      "Worked pattern for (x·eˣ)⁽ⁿ⁾: take u = x (dies after 2nd derivative), v = eˣ → result = eˣ(x + n)",
      "For (x² eˣ)⁽ⁿ⁾: eˣ(x² + 2nx + n(n−1))",
    ],
    examples: [
      "Example: nth derivative of x eˣ: expand C(n,0)xeˣ + C(n,1)·1·eˣ = eˣ(x + n) — only two terms survive because higher derivatives of x vanish.",
      "Example: y = x² sin x: keep u = x² (three non-zero derivatives), v = sin x shifted phases — assemble with binomial weights.",
    ],
    importantConcepts: [
      "Leibniz's theorem is the product rule lifted to nth derivatives — each term differentiates u some times and v the rest, weighted by binomial coefficients.",
      "Termination trick: polynomials have finitely many non-zero derivatives, so pairing a polynomial with a cyclic function (eˣ, sin x) keeps the sum short.",
    ],
    examShortTricks: [
      "Choose u = the POLYNOMIAL factor (its derivatives terminate) and v = the cyclic factor (eˣ, sin, cos) — the sum collapses to a few terms.",
      "Write the first three terms of the expansion with binomial coefficients, verify with n = 1 (should reproduce the ordinary product rule), then pattern-extend.",
    ],
    importantStatements: [
      "Leibniz's theorem gives the nth derivative of a product as a binomial-weighted sum of cross derivatives of the two factors.",
      "The theorem reduces to the ordinary product rule when n = 1 and is most efficient when one factor is a polynomial whose higher derivatives vanish.",
    ],
  },
  "class-12/mathematics/differentiation/07-tangent-normal": {
    formulas: [
      "Slope at (x₁,y₁): m = dy/dx|(x₁,y₁); tangent: y − y₁ = m(x − x₁)",
      "Normal slope = −1/m (m ≠ 0); normal: y − y₁ = −(1/m)(x − x₁)",
      "For implicit/parametric curves compute dy/dx first, then plug the point",
    ],
    examples: [
      "Example: y = x² at (2,4): m = 4 → tangent y = 4x − 4; normal y − 4 = −(1/4)(x − 2) → x + 4y = 18.",
      "Example: circle x² + y² = 25 at (3,4): dy/dx = −x/y = −3/4 → tangent 3x + 4y = 25 (radically perpendicular to radius — the radius IS the normal).",
    ],
    importantConcepts: [
      "Tangent ⊥ normal always (product of slopes −1); for circles the normal passes through the centre — a geometric shortcut that saves half the work.",
      "Horizontal tangent: dy/dx = 0 (max/min candidates); vertical tangent: dx/dy = 0 (dy/dx infinite).",
    ],
    examShortTricks: [
      "Convert both lines to the form y − y₁ = m(x − x₁) with the SAME point — sharing the point is what makes them tangent and normal to the same curve.",
      "Circle shortcut: write the normal through the centre (slope of radius) and the tangent perpendicular to it — no implicit differentiation needed.",
    ],
    importantStatements: [
      "The tangent to a curve at a point is the line through that point with slope equal to the derivative there; the normal is perpendicular to it.",
      "For a circle, the normal at any point passes through the centre, since the radius is perpendicular to the tangent.",
    ],
  },
  "class-12/mathematics/differentiation/08-maxima-minima": {
    formulas: [
      "First-derivative test: f′ = 0 at c, and f′ changes + → − (maximum) or − → + (minimum)",
      "Second-derivative test: f′(c) = 0 and f″(c) < 0 → maximum; f″(c) > 0 → minimum",
      "Optimisation recipe: model the quantity → single variable via constraint → f′ = 0 → verify with f″ → answer the ASKED quantity",
    ],
    examples: [
      "Example: maximum area rectangle with perimeter 40: sides x, 20−x → A = 20x − x² → A′ = 20 − 2x = 0 → x = 10, A″ = −2 < 0 → square of area 100.",
      "Example: open-top box from a 12×12 sheet with corner squares x: V = x(12−2x)² → V′ = 0 gives x = 2 → V = 128 cm³.",
    ],
    importantConcepts: [
      "Critical points are candidates only — endpoints and non-differentiable points must also be compared for global maxima/minima on closed intervals.",
      "Point of inflection: f″ = 0 WITH sign change of f″ — concavity flips there; f″ = 0 alone proves nothing.",
    ],
    examShortTricks: [
      "Always run the second-derivative check after f′ = 0 — answering 'x = 10' without proving max/min loses the verification mark.",
      "Word problems: write the constraint equation FIRST and substitute it to reduce to one variable — two-variable optimisation is the classic dead end.",
    ],
    importantStatements: [
      "At a local extremum of a differentiable function the first derivative vanishes; the sign of the second derivative distinguishes maxima from minima.",
      "Constrained optimisation problems are reduced to unconstrained ones by expressing the objective function in a single variable using the constraint.",
    ],
  },
  "class-12/mathematics/differentiation/09-applications-derivative": {
    formulas: [
      "Rate of change: dV/dt = (dV/dr)(dr/dt) — chain related rates",
      "Approximation: f(x + Δx) ≈ f(x) + f′(x)·Δx; error: Δy ≈ dy = f′(x)dx",
      "Increasing/decreasing: f′ > 0 up, f′ < 0 on the interval",
    ],
    examples: [
      "Example: sphere r = 5 cm, dr/dt = 0.2 cm/s → dV/dt = 4πr²·dr/dt = 4π(25)(0.2) = 20π ≈ 62.8 cm³/s.",
      "Example: approximate √25.3: f = √x, f′ = 1/(2√x); √25.3 ≈ 5 + (0.3)(1/10) = 5.03.",
    ],
    importantConcepts: [
      "Related rates: differentiate the RELATION (not the numbers) with respect to time, then substitute instantaneous values — substituting first is the classic blunder.",
      "Percentage error: (Δy/y)×100 = (f′(x)/f(x))·Δx × 100 — relative errors multiply through products (errors add).",
    ],
    examShortTricks: [
      "Related-rates recipe: equation → differentiate w.r.t. t → substitute known values LAST — three fixed steps, always in that order.",
      "For approximations pick x where f(x) is exact and easy (√25 for 25.3) — the quality of the anchor controls the accuracy of the estimate.",
    ],
    importantStatements: [
      "Differentials approximate small changes of a function linearly: Δy ≈ f′(x) Δx, with the approximation improving as Δx shrinks.",
      "In related-rate problems the chain rule converts known rates of change into rates of change of other dependent quantities.",
    ],
  },
};

export const ALIASES = {
  "class-12/mathematics/limits-and-continuity/05-differentiability-and-its-relation-with-continuity": "class-12/mathematics/limits-and-continuity/05-differentiability",
  "class-12/mathematics/differentiation/04-higher-order-derivatives": "class-12/mathematics/differentiation/04-higher-order-derivatives-12",
};
