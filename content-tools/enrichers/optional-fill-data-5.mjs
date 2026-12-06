// Real optional-field content for class-12 mathematics — integration, DEs, LPP, probability, 3D geometry, vectors.

export const RECORDS = {
  "class-12/mathematics/integration/01-integration-inverse-differentiation": {
    formulas: [
      "∫xⁿ dx = xⁿ⁺¹/(n+1) + C (n ≠ −1); ∫dx/x = ln|x| + C",
      "∫eˣ dx = eˣ + C; ∫aˣ dx = aˣ/ln a + C; ∫sin x dx = −cos x + C; ∫sec²x dx = tan x + C",
      "∫f′(x)/f(x) dx = ln|f(x)| + C; ∫f′(x)·f(x)ⁿ dx = f(x)ⁿ⁺¹/(n+1) + C",
      "Definite integral: ∫ₐᵇ f dx = F(b) − F(a) where F′ = f",
    ],
    examples: [
      "Example: ∫tan x dx = ∫(sin x/cos x)dx = −ln|cos x| + C = ln|sec x| + C — recognise f′/f with f = cos x.",
      "Example: ∫₀¹ (3x² + 2x)dx = [x³ + x²]₀¹ = 2 — evaluate at the upper limit then subtract the lower.",
    ],
    importantConcepts: [
      "Integration is anti-differentiation up to a constant: the +C exists because derivatives kill constants — indefinite integrals are FAMILIES of curves.",
      "The two recognition patterns that solve half of all integrals: f′/f → ln|f| and f′·fⁿ → power form — train your eye to spot derivative-inside integrand.",
    ],
    examShortTricks: [
      "Check every indefinite integral by differentiating the answer — 5 seconds of verification prevents sign and coefficient errors.",
      "Definite integrals need no +C (it cancels); writing one loses a mark.",
    ],
    importantStatements: [
      "Integration is the inverse process of differentiation: any function whose derivative is the integrand is an antiderivative, determined up to an additive constant.",
      "The definite integral over [a, b] equals the change in any antiderivative between the endpoints.",
    ],
  },
  "class-12/mathematics/integration/02-methods-integration": {
    formulas: [
      "Substitution: ∫f(g(x))g′(x)dx = ∫f(u)du with u = g(x)",
      "By parts: ∫u·v dx = u∫v dx − ∫(u′·∫v dx)dx; ILATE priority (Inverse, Log, Algebraic, Trig, Exponential) picks u",
      "Partial fractions: proper rational → sum of A/(x−a), B/(x−b)², (Cx+D)/(quadratic) pieces",
      "∫eˣ[f(x) + f′(x)]dx = eˣ f(x) + C (the 'eˣ special')",
    ],
    examples: [
      "Example: ∫x eˣ dx = x eˣ − eˣ + C — ILATE picks u = x, v = eˣ; the eˣ special form confirms it.",
      "Example: ∫dx/(x²−a²) = (1/2a)ln|(x−a)/(x+a)| + C — partial fractions then two logs.",
    ],
    importantConcepts: [
      "Substitution reverses the chain rule; by parts reverses the product rule — every integration method is an differentiation rule run backwards.",
      "ILATE ordering: differentiate the factor that comes first alphabetically-priority (log before algebraic before trig); wrong choice makes the next integral HARDER, which is how you detect it.",
    ],
    examShortTricks: [
      "Cyclic by-parts trap: ∫eˣ sin x dx returns to itself — solve algebraically (call it I, rearrange, 2I = ...), never integrate a third time.",
      "Spot f′/f and eˣ[f+f′] patterns before trying anything heavier — recognition beats technique.",
    ],
    importantStatements: [
      "Integration by substitution transforms an integral by replacing an inner function with a single variable, undoing the chain rule.",
      "Integration by parts, derived from the product rule, is essential when the integrand is a product of unlike function types.",
    ],
  },
  "class-12/mathematics/integration/03-definite-integrals": {
    formulas: [
      "Properties: ∫ₐᵇ f = −∫ᵇₐ f; ∫ₐᵇ f = ∫ₐᶜ f + ∫ᶜᵇ f; ∫₋ₐᵃ f(x)dx = 2∫₀ᵃ f if f even, 0 if f odd",
      "King's property: ∫ₐᵇ f(x)dx = ∫ₐᵇ f(a+b−x)dx — often halves the work",
      "∫₀ᵃ f(x)dx = ∫₀ᵃ f(a−x)dx",
    ],
    examples: [
      "Example: ∫₀^{π/2} sin x/(sin x + cos x) dx = π/4 by King's property — adding the transformed integral gives ∫1 dx = π/2, so each is π/4.",
      "Example: ∫₋₁¹ x³ dx = 0 (odd function, symmetric limits) — no computation needed.",
    ],
    importantConcepts: [
      "Even/odd symmetry with symmetric limits is the fastest definite-integral tool: check f(−x) before writing any antiderivative.",
      "King's property shines when f(x) + f(a+b−x) simplifies — a designed feature of exam integrals.",
    ],
    examShortTricks: [
      "For sin/(sin+cos)-type fractions apply King's property and ADD the two forms — the denominator sums to 1 and the answer is half the interval.",
      "Always test odd/even first; a zero answer by symmetry takes ten seconds.",
    ],
    importantStatements: [
      "Definite integrals obey algebraic properties of additivity, reversal of limits and symmetry that follow from the definition as a limit of sums.",
      "For an odd function integrated over a symmetric interval the positive and negative area contributions cancel exactly.",
    ],
  },
  "class-12/mathematics/integration/04-trigonometric-integration": {
    formulas: [
      "Power reduction: ∫sin²x dx = x/2 − sin2x/4 + C; ∫cos²x dx = x/2 + sin2x/4 + C",
      "Product-to-sum: ∫sin mx cos nx dx = −cos(m+n)x/(2(m+n)) − cos(m−n)x/(2(m−n)) + C",
      "∫dx/(a sin x + b cos x) → multiply top and bottom by (a cos x − b sin x) or use t = tan(x/2)",
      "∫sec³x dx = ½sec x tan x + ½ln|sec x + tan x| + C",
    ],
    examples: [
      "Example: ∫sin²x dx uses sin²x = (1−cos2x)/2 → x/2 − sin2x/4 — always convert squares to double angles first.",
      "Example: ∫sin 2x cos 3x dx → product-to-sum: ½∫(sin5x − sin x)dx = −cos5x/10 + cos x/2.",
    ],
    importantConcepts: [
      "Every trig integral reduces to one of: powers (double-angle), products (product-to-sum), or rational in sin/cos (t = tan x/2 universal substitution).",
      "The t-substitution converts any rational trig integrand into a rational algebraic integral — the guaranteed last resort.",
    ],
    examShortTricks: [
      "See sin²/cos² → write the half-angle identity immediately; see sin·cos of different angles → product-to-sum — two reflexes handle 90% of questions.",
      "∫dx/(a+b cos x) family: t = tan(x/2) turns it into a standard quadratic-denominator form.",
    ],
    importantStatements: [
      "Integrals of even powers of sine and cosine are reduced by the half-angle identities to integrals of cosines of multiple angles.",
      "The substitution t = tan(x/2) expresses sin x and cos x rationally in t, converting trigonometric integrals into integrals of rational functions.",
    ],
  },
  "class-12/mathematics/integration/05-area-under-curve-12": {
    formulas: [
      "Area = ∫ₐᵇ (upper − lower) dx; below the x-axis take the modulus or integrate −f",
      "Area w.r.t. y-axis: ∫ (right − left) dy (swap roles when the curve is x = g(y))",
      "Parabola–line standard: area between y² = 4ax and x = a is (16√2 a²)/3... standard result: (8/3)a·√(4a·a)/... use integration of 2√(4ax)",
    ],
    examples: [
      "Example: area under y = x² from 0 to 3 = [x³/3]₀³ = 9 square units.",
      "Example: area of y² = 4x cut by x = 4: A = ∫₀⁴ 2√(4x) dx = 4∫₀⁴ √x dx = 4·(2/3)·8 = 64/3 square units.",
    ],
    importantConcepts: [
      "Sketch FIRST: the intersection points define the limits, and which curve is upper decides the integrand — integration without a sketch is guesswork.",
      "Area below the axis contributes negative integral values; physical area needs |·| or splitting the interval at the roots.",
    ],
    examShortTricks: [
      "Find intersection points by solving the two equations — the x-values ARE your limits; never integrate beyond them.",
      "For y² = 4ax-type parabolas integrate the ±√ branches (2√(ax) form) rather than solving for x.",
    ],
    importantStatements: [
      "The area of the region bounded by a curve, the x-axis and two ordinates equals the definite integral of the function between the abscissae.",
      "Where the curve lies below the axis the integral is negative, and the geometric area is its absolute value.",
    ],
  },
  "class-12/mathematics/integration/06-area-between-curves-12": {
    formulas: [
      "A = ∫ₐᵇ [f(x) − g(x)]dx where f is the upper curve on [a, b]",
      "Split the interval at every crossing of the two curves and integrate each piece with the correct sign",
      "Circle–line standard: area of circle cut by a chord, or area common to two circles",
    ],
    examples: [
      "Example: area between y = x and y = x² (they meet at 0 and 1): A = ∫₀¹ (x − x²)dx = 1/2 − 1/3 = 1/6 square units.",
      "Example: area common to y² = 4x and x² = 4y: intersect at (0,0) and (4,4); A = ∫₀⁴ (2√x − x²/4)dx = 16/3 square units.",
    ],
    importantConcepts: [
      "Which curve is upper can CHANGE between intersections — test a point in each sub-interval before writing the integrand.",
      "Curves given as x = g(y) (sideways parabolas) are often easier integrated along y — choose the axis that needs fewer branch functions.",
    ],
    examShortTricks: [
      "Between-curves area = single integral of (upper − lower) — never compute two areas against the axis and subtract unless the curves do not cross.",
      "Check with a midpoint value: plug the middle of the interval into both curves; the bigger one is upper on that stretch.",
    ],
    importantStatements: [
      "The area between two curves over an interval is the integral of their difference, using whichever function is greater on each sub-interval.",
      "When two curves intersect more than once the interval must be partitioned at the intersection points.",
    ],
  },
  "class-12/mathematics/differential-equations/01-formation-differential-equations": {
    formulas: [
      "Formation: differentiate the family equation as many times as there are arbitrary constants, then eliminate the constants",
      "n arbitrary constants → nth-order differential equation",
      "Order = highest derivative present; degree = power of the highest derivative (after clearing radicals/fractions)",
    ],
    examples: [
      "Example: y = Ax + B (2 constants): y′ = A, y″ = 0 → the DE is d²y/dx² = 0 (order 2).",
      "Example: y = Ae^(3x): y′ = 3Ae^(3x) = 3y → dy/dx = 3y (order 1, degree 1).",
    ],
    importantConcepts: [
      "The order of the DE equals the number of arbitrary constants in the family — a counting rule that also checks your differentiation count.",
      "Degree is defined only for polynomial-in-derivatives equations; (d²y/dx²)^(1/2) = x must be squared first, changing degree to 1.",
    ],
    examShortTricks: [
      "Count arbitrary constants first — it tells you how many times to differentiate before you start.",
      "Clear radicals and fractions in derivatives before reading off order and degree — degree questions are usually disguised root questions.",
    ],
    importantStatements: [
      "A differential equation of a family of curves is obtained by differentiating the general equation once for each arbitrary constant and eliminating those constants.",
      "The order of a differential equation is the order of its highest derivative and its degree is the power of that derivative after rationalisation.",
    ],
  },
  "class-12/mathematics/differential-equations/02-variable-separable": {
    formulas: [
      "Form: dy/dx = f(x)g(y) → separate: dy/g(y) = f(x)dx → integrate both sides",
      "Standard separable results: ∫dy/(y) = ln|y|; growth/decay: dy/dt = ky → y = Ae^(kt)",
      "Check by differentiating the solution — it must reproduce the DE",
    ],
    examples: [
      "Example: dy/dx = xy → dy/y = x dx → ln|y| = x²/2 + C → y = Ae^(x²/2).",
      "Example: dy/dx = e^(x+y) = eˣeʸ → ∫e^(−y)dy = ∫eˣdx → −e^(−y) = eˣ + C.",
    ],
    importantConcepts: [
      "Separability test: the right side must factor into a pure-x times a pure-y product — sums like dy/dx = x + y are NOT separable (need other methods).",
      "The constant of integration appears once, on either side — merging the two constants into one A = e^C is standard.",
    ],
    examShortTricks: [
      "Factor before you conclude: e^(x+y) separates (product) but e^(x+y) + 1 does not — check the algebraic form, not the look.",
      "Initial-value problems: find C from the condition immediately after integrating — carrying a live C to the end doubles the algebra.",
    ],
    importantStatements: [
      "A variable-separable equation can be written with all y-terms on one side and all x-terms on the other, allowing term-by-term integration.",
      "Exponential growth and decay models arise from the separable equation dy/dt = ky, whose solution is proportional exponential growth.",
    ],
  },
  "class-12/mathematics/differential-equations/03-homogeneous-linear-de": {
    formulas: [
      "Homogeneous DE: dy/dx = F(y/x) → substitute y = vx → dy/dx = v + x(dv/dx) → separable in v and x",
      "Linear first-order: dy/dx + Py = Q → integrating factor IF = e^(∫P dx) → solution: y·IF = ∫Q·IF dx + C",
      "Check linearity: y and dy/dx appear to power 1 and are not inside other functions",
    ],
    examples: [
      "Example: dy/dx = (x + y)/x → homogeneous: y = vx gives v + x dv/dx = 1 + v → x dv/dx = 1 → v = ln x + C → y = x ln x + Cx.",
      "Example: dy/dx + y/x = x² → IF = e^(ln x) = x → y·x = ∫x³ dx = x⁴/4 + C → y = x³/4 + C/x.",
    ],
    importantConcepts: [
      "Homogeneity test: replace x → tx, y → ty; if the equation is unchanged in form (all terms same degree), substitute y = vx.",
      "The integrating factor is chosen precisely so that (IF·y)′ = IF·Q — the left side becomes an exact product derivative.",
    ],
    examShortTricks: [
      "Compute IF with ∫P dx — for P = 1/x it is x, for P = 2x it is e^(x²); never integrate P itself into the solution.",
      "Homogeneous substitution: replace EVERY y by vx including inside dy/dx via the product rule — forgetting the x(dv/dx) term is the top error.",
    ],
    importantStatements: [
      "A homogeneous first-order equation in x and y reduces to a separable equation by the substitution y = vx.",
      "A linear first-order equation is solved by multiplying through by the integrating factor e^(∫P dx), which renders the left side an exact derivative.",
    ],
  },
  "class-12/mathematics/differential-equations/04-growth-decay-applications": {
    formulas: [
      "Model: dN/dt = kN → N = N₀e^(kt) (k > 0 growth, k < 0 decay)",
      "Half-life: t½ = ln2/|k| ≈ 0.693/|k|; N(t) = N₀(1/2)^(t/t½)",
      "Newton's cooling: dT/dt = −k(T − Ts) → T = Ts + (T₀ − Ts)e^(−kt)",
    ],
    examples: [
      "Example: radioactive sample halves in 5 days → k = −0.693/5 ≈ −0.139/day; after 15 days, N = N₀(1/2)³ = N₀/8.",
      "Example: coffee at 90 °C in a 20 °C room cools to 60 °C in 10 min → e^(−10k) = 40/70 → k ≈ 0.056/min; at 20 min: T = 20 + 70e^(−1.12) ≈ 43 °C.",
    ],
    importantConcepts: [
      "The exponential model assumes the rate is proportional to the amount PRESENT — constant-percentage change, not constant-amount change.",
      "Cooling problems are the same model applied to the temperature DIFFERENCE (T − Ts), not the temperature itself.",
    ],
    examShortTricks: [
      "Convert 'halves every t½' to k = −0.693/t½ immediately — then any time-point is N₀e^(kt), no logarithms needed again.",
      "Cooling: work with the excess temperature (T − Ts); it decays exponentially with the SAME k regardless of room temperature.",
    ],
    importantStatements: [
      "If the rate of change of a quantity is proportional to the quantity itself, the quantity changes exponentially with time.",
      "Newton's law of cooling states that the rate of fall of temperature is proportional to the excess of the body's temperature over that of its surroundings.",
    ],
  },
  "class-12/mathematics/linear-programming/01-lpp-formulation": {
    formulas: [
      "LPP anatomy: decision variables (x, y ≥ 0), objective function Z = ax + by, constraints (linear inequalities)",
      "Feasible region = intersection of all half-planes; corner points are where constraint lines intersect",
      "Optimal Z occurs at a corner point (Corner Point Theorem)",
    ],
    examples: [
      "Example: a diet problem — minimise 4x + 6y subject to x + 2y ≥ 8, 3x + 2y ≥ 12, x, y ≥ 0: formulate before any graphing.",
      "Example: manufacturing mix — maximise 30x + 20y with 2x + y ≤ 10 (machine hours), x + y ≤ 6 (labour): two constraints bound the region.",
    ],
    importantConcepts: [
      "Non-negativity constraints x, y ≥ 0 are part of the problem, not decoration — omitting them shifts the feasible region wrongly.",
      "A linear objective over a convex polygon attains its maximum/minimum at a vertex; if two vertices tie, the whole edge between them is optimal.",
    ],
    examShortTricks: [
      "Write variables, objective, constraints in three labelled lines before solving — formulation carries separate marks from solution.",
      "Convert 'at least' to ≥ and 'at most' to ≤ mechanically; mis-flipping an inequality moves a boundary line to the wrong side.",
    ],
    importantStatements: [
      "A linear programming problem consists of a linear objective function to be optimised subject to linear constraints and non-negativity conditions.",
      "The optimal value of the objective function of an LPP, when it exists, is attained at a vertex of the feasible region.",
    ],
  },
  "class-12/mathematics/linear-programming/02-graphical-method-lpp": {
    formulas: [
      "Graph each constraint as a line; shade the half-plane containing a test point (usually origin) that satisfies it",
      "Feasible region = common shaded area; find corner points by solving constraint pairs simultaneously",
      "Evaluate Z at every corner; pick max/min",
    ],
    examples: [
      "Example: maximise Z = 3x + 4y over region with corners (0,0), (4,0), (4,2), (0,3): Z values 0, 12, 20, 12 → optimum at (4,2), Z = 20.",
      "Example: a constraint 2x + y ≤ 10 — test (0,0): 0 ≤ 10 true → shade the origin side.",
    ],
    importantConcepts: [
      "Unbounded feasible regions may have NO maximum (Z grows forever) — check boundedness before declaring an optimum.",
      "Infeasible problems have an empty feasible region (contradictory constraints) — the graph shows it instantly.",
    ],
    examShortTricks: [
      "Use the origin as test point whenever it is not ON the line — one substitution shades the correct half-plane.",
      "List ALL corner points in a table with their Z values — the table itself is the method-mark evidence.",
    ],
    importantStatements: [
      "The graphical method solves two-variable LPPs by locating the feasible region as the intersection of half-planes and evaluating the objective at its vertices.",
      "If the feasible region is unbounded in the direction of optimisation, the objective function may have no finite optimum.",
    ],
  },
  "class-12/mathematics/linear-programming/03-maximization-minimization": {
    formulas: [
      "Maximisation: evaluate Z = ax + by at all corners, take the largest",
      "Minimisation with ≥ constraints: feasible region lies AWAY from origin; corners often on the constraint lines",
      "Multiple optima: equal Z at two adjacent corners → every point on that edge is optimal (alternate optima)",
    ],
    examples: [
      "Example: minimise Z = 200x + 400y with 2x + y ≥ 10, x + 2y ≥ 12: corners (10,0), (8/3? compute), (0,6) — evaluate each and pick the least.",
      "Example: diet problem answer check — the minimum cost must still meet BOTH nutrient constraints; verify by substituting back.",
    ],
    importantConcepts: [
      "Minimisation problems usually use ≥ constraints (at least this much nutrition), so the feasible region is unbounded away from the origin — the optimum sits on a constraint edge.",
      "Alternate optima mean many production plans cost the same — a real-world flexibility signal, and a favourite theory question.",
    ],
    examShortTricks: [
      "Verify the optimal corner satisfies every constraint — arithmetic slips in the corner coordinates are common; substitution catches them.",
      "For minimum-cost questions, state 'minimum Z = ... at (x, y)' with both values — answers without the point lose the interpretation mark.",
    ],
    importantStatements: [
      "The maximum or minimum of the objective function over the feasible region is found by comparing its values at the corner points.",
      "When two adjacent corner points give the same optimal value, every feasible point on the segment joining them is also optimal.",
    ],
  },
  "class-12/mathematics/probability-12/01-conditional-probability": {
    formulas: [
      "P(A|B) = P(A ∩ B)/P(B), P(B) > 0",
      "Multiplication theorem: P(A ∩ B) = P(A)·P(B|A) = P(B)·P(A|B)",
      "Independence: P(A ∩ B) = P(A)·P(B) — equivalently P(A|B) = P(A)",
      "Partition/Bayes: P(Eᵢ|A) = P(Eᵢ)P(A|Eᵢ) / Σ P(Eⱼ)P(A|Eⱼ)",
    ],
    examples: [
      "Example: two cards drawn without replacement: P(second king | first king) = 3/51 = 1/17 — the conditional shrinks the sample space.",
      "Example: bag problem — Bag I (3 red, 2 black), Bag II (1 red, 4 black); a red is drawn: P(Bag I|red) = (1/2)(3/5) / [(1/2)(3/5) + (1/2)(1/5)] = 3/4 (Bayes).",
    ],
    importantConcepts: [
      "Conditional probability re-weights the sample space: given B, only B-outcomes matter, so the denominator is P(B) — the intuition behind every formula.",
      "Independence means knowledge of one event does not change the other's probability — mathematically the product rule with no conditioning.",
    ],
    examShortTricks: [
      "'Without replacement' problems are conditional by nature — write P(second|first) explicitly instead of multiplying raw fractions.",
      "Bayes questions are reverse-conditioning (cause from effect): identify the partitions (bags/machines/diseases) and the observed effect, then plug the formula mechanically.",
    ],
    importantStatements: [
      "The conditional probability of A given B is the proportion of B-outcomes in which A also occurs.",
      "Bayes' theorem updates the probabilities of mutually exclusive causes after observing an effect, weighting each cause by its prior and likelihood.",
    ],
  },
  "class-12/mathematics/probability-12/02-bayes-theorem": {
    formulas: [
      "Bayes: P(Eᵢ|A) = P(Eᵢ)P(A|Eᵢ) / Σⱼ P(Eⱼ)P(A|Eⱼ)",
      "Total probability: P(A) = Σ P(Eⱼ)P(A|Eⱼ) over the partition {Eⱼ}",
      "Posterior ∝ prior × likelihood",
    ],
    examples: [
      "Example: machine M1 produces 60% of items with 2% defective; M2 produces 40% with 5% defective. A defective item is found: P(M2|defective) = (0.4×0.05)/[(0.6×0.02)+(0.4×0.05)] = 0.02/0.032 = 5/8.",
      "Example: disease test — prevalence 1%, sensitivity 99%, false-positive 5%: P(disease|positive) = (0.01×0.99)/[(0.01×0.99)+(0.99×0.05)] ≈ 16.7% — counterintuitive but correct.",
    ],
    importantConcepts: [
      "Bayes flips the conditioning: you know P(A|Eᵢ) (test results given disease) but want P(Eᵢ|A) (disease given results) — the prior P(Eᵢ) does the heavy lifting.",
      "Low-prevalence + mediocre-specificity tests yield low posterior probabilities — the medical-testing example is the standard discussion point.",
    ],
    examShortTricks: [
      "Build a two-row table: rows = causes, columns = prior, likelihood, product — the denominator is the column sum; the answer is one cell over it.",
      "Verify probabilities sum to 1 across causes before starting — an invalid prior poisons the whole computation.",
    ],
    importantStatements: [
      "Bayes' theorem expresses the posterior probability of a cause as its prior probability times the likelihood of the observation, normalised over all causes.",
      "The theorem of total probability computes the probability of an event by partitioning the sample space and summing conditional contributions.",
    ],
  },
  "class-12/mathematics/probability-12/03-random-variable-distribution": {
    formulas: [
      "Discrete RV: X maps outcomes to numbers; P(X = xᵢ) with Σpᵢ = 1, each 0 ≤ pᵢ ≤ 1",
      "Mean E(X) = Σ xᵢpᵢ; Variance = E(X²) − [E(X)]²; SD = √Var",
      "CDF: F(x) = P(X ≤ x) — non-decreasing, right-continuous, from 0 to 1",
    ],
    examples: [
      "Example: two coins — X = number of heads: P(0)=1/4, P(1)=1/2, P(2)=1/4; E(X) = 0(1/4)+1(1/2)+2(1/4) = 1.",
      "Example: die — X = number shown: E(X) = 21/6 = 3.5; Var = E(X²) − 3.5² = 91/6 − 12.25 ≈ 2.92.",
    ],
    importantConcepts: [
      "A probability distribution is a function, not an experiment: its 'sums to 1' property is the discrete analogue of total area under a density curve.",
      "Variance measures spread around the mean; two distributions can share a mean and differ wildly in variance — mean alone is never enough.",
    ],
    examShortTricks: [
      "Validate any given distribution: probabilities non-negative and summing to 1 — a quick sanity check examiners reward.",
      "Compute E(X²) from the table directly (Σxᵢ²pᵢ) — never square E(X) to get it.",
    ],
    importantStatements: [
      "A random variable assigns a real number to each outcome of a random experiment, and its probability distribution lists the probability of each value.",
      "The expectation of a random variable is the probability-weighted average of its possible values.",
    ],
  },
  "class-12/mathematics/probability-12/04-mean-variance-rv": {
    formulas: [
      "E(X) = Σxᵢpᵢ; E(aX + b) = aE(X) + b (linearity)",
      "Var(X) = E(X²) − μ²; Var(aX + b) = a²Var(X)",
      "E(X + Y) = E(X) + E(Y) always; E(XY) = E(X)E(Y) only for independent X, Y",
    ],
    examples: [
      "Example: X = sum of two dice: E(X) = 3.5 + 3.5 = 7 (linearity); Var = 2.92 + 2.92 ≈ 5.83 (independence).",
      "Example: ticket game — win Rs 500 with p = 0.01, ticket costs Rs 10: E(gain) = 500(0.01) − 10(0.99) = 5 − 9.9 = −4.9 → unfair to buyer.",
    ],
    importantConcepts: [
      "Linearity of expectation holds WITHOUT independence — that is why E(X+Y) needs no distribution of the sum.",
      "Variance scales by a², not a: doubling a random variable quadruples its variance; shifting by b leaves variance unchanged (shift moves the centre, not the spread).",
    ],
    examShortTricks: [
      "Game-fairness questions: E(gain) = 0 defines fair; compute the expectation of NET gain (winnings minus cost), not of winnings alone.",
      "Decompose sums into per-die/per-coin expectations and add — never build the full distribution when linearity applies.",
    ],
    importantStatements: [
      "Expectation is linear: the mean of a sum equals the sum of the means regardless of dependence between the variables.",
      "The variance of a random variable measures the average squared deviation from its mean and scales with the square of any linear scaling factor.",
    ],
  },
  "class-12/mathematics/probability-12/05-binomial-distribution": {
    formulas: [
      "B(n, p): P(X = r) = C(n,r) pʳ qⁿ⁻ʳ, q = 1 − p",
      "Mean = np; Variance = npq (SD = √npq); mean > variance always",
      "Conditions: fixed n trials, two outcomes, constant p, independent trials",
    ],
    examples: [
      "Example: 5 coins tossed, P(exactly 3 heads) = C(5,3)(1/2)⁵ = 10/32 = 5/16.",
      "Example: 6% defective, sample of 10: P(no defective) = (0.94)¹⁰ ≈ 0.539; E(defectives) = 0.6.",
    ],
    importantConcepts: [
      "Binomial needs all four conditions; drawing WITHOUT replacement from a small population violates independence — that case is hypergeometric, not binomial (exam trap).",
      "Mean > variance is the binomial fingerprint; Poisson (its limit) has mean = variance — comparing these two statistics identifies the distribution in data questions.",
    ],
    examShortTricks: [
      "'At least one' → 1 − P(none) — the complement is always shorter than summing the upper tail.",
      "Memorise mean = np and variance = npq as a pair; questions give one and ask for the other via p and q.",
    ],
    importantStatements: [
      "The binomial distribution models the number of successes in n independent trials each with the same success probability p.",
      "For a binomial distribution the mean is np and the variance is npq, so the variance is always less than the mean.",
    ],
  },
  "class-12/mathematics/probability-12/06-poisson-distribution": {
    formulas: [
      "P(X = r) = e^(−m) mʳ/r!; single parameter m (mean)",
      "Mean = m; Variance = m (equal — the defining signature)",
      "Binomial limit: n → ∞, p → 0, np = m fixed (rare events)",
    ],
    examples: [
      "Example: a call centre averages 4 calls/minute: P(no calls) = e⁻⁴ ≈ 0.018; P(exactly 2) = e⁻⁴·16/2 ≈ 0.147.",
      "Example: 1% of 500 LED bulbs fail in a year: m = np = 5 → P(no failure) = e⁻⁵ ≈ 0.0067.",
    ],
    importantConcepts: [
      "Poisson = counting rare random events per unit time/space — calls, typos per page, accidents per day — with no fixed upper bound n.",
      "Mean = variance is both the definition-check and the identification tool in applied problems.",
    ],
    examShortTricks: [
      "Given 'n large, p small', convert to m = np and use Poisson — even moderate n (≥ 50) with p ≤ 0.05 works.",
      "Compute e^(−m) once per problem and reuse its value for all r — a calculator-time saver.",
    ],
    importantStatements: [
      "The Poisson distribution gives the probability of r occurrences of an event in a fixed interval when events occur independently at a constant average rate.",
      "It arises as the limiting form of the binomial distribution when the number of trials is large and the success probability small.",
    ],
  },
  "class-12/mathematics/three-dimensional-geometry/01-direction-cosines-ratios": {
    formulas: [
      "Direction cosines: l, m, n with l² + m² + n² = 1; l = cos α etc. (α, β, γ = angles with axes)",
      "Direction ratios a, b, c → l = a/√(a²+b²+c²) etc.",
      "Angle between lines with cosines (l₁,m₁,n₁), (l₂,m₂,n₂): cos θ = l₁l₂ + m₁m₂ + n₁n₂",
    ],
    examples: [
      "Example: line with ratios (2, −3, 6): √(4+9+36) = 7 → cosines (2/7, −3/7, 6/7); check squares sum to 1.",
      "Example: perpendicular lines satisfy l₁l₂ + m₁m₂ + n₁n₂ = 0; parallel have proportional ratios.",
    ],
    importantConcepts: [
      "Direction cosines are normalised direction ratios — the identity l² + m² + n² = 1 is the validity check and the fastest error-catcher.",
      "Any scalar multiple (ka, kb, kc) gives the same line direction — direction ratios are not unique; cosines are.",
    ],
    examShortTricks: [
      "Always normalise by dividing by the modulus before calling them cosines — a set whose squares do not sum to 1 is ratios, not cosines.",
      "Perpendicularity/parallelism questions: dot product zero vs proportional components — two checks, no formula derivation needed.",
    ],
    importantStatements: [
      "The direction cosines of a line are the cosines of the angles it makes with the positive coordinate axes and satisfy l² + m² + n² = 1.",
      "The angle between two lines equals the angle between their direction vectors, computed by the dot product formula.",
    ],
  },
  "class-12/mathematics/three-dimensional-geometry/02-equation-line-space": {
    formulas: [
      "Vector form: r = a + λb; Cartesian: (x−x₁)/a = (y−y₁)/b = (z−z₁)/c",
      "Line through two points: r = a + λ(b − a); direction ratios = (x₂−x₁, y₂−y₁, z₂−z₁)",
      "Skew lines: non-parallel, non-intersecting; check by shortest distance > 0",
    ],
    examples: [
      "Example: through (1,2,3) with direction (2,−1,4): (x−1)/2 = (y−2)/(−1) = (z−3)/4.",
      "Example: through (1,0,2) and (3,4,6): direction (2,4,4) → simplify (1,2,2) → (x−1)/1 = y/2 = (z−2)/2.",
    ],
    importantConcepts: [
      "A line in space needs a POINT and a DIRECTION — every equation form encodes exactly these two data; identify them before manipulating.",
      "Unlike 2D, two lines in 3D generally do not meet (skew) — absence of intersection does not imply parallel.",
    ],
    examShortTricks: [
      "Convert between vector and Cartesian forms by matching components — a is the point, b is the direction, always in that role.",
      "Direction ratios may be divided by their GCD for cleaner numbers — 2,4,4 → 1,2,2 with no change in the line.",
    ],
    importantStatements: [
      "The equation of a line in space is determined by one point on it and a direction vector parallel to it.",
      "Lines in three-dimensional space can be skew — neither parallel nor intersecting — a possibility absent in the plane.",
    ],
  },
  "class-12/mathematics/three-dimensional-geometry/03-equation-plane": {
    formulas: [
      "Normal form: r·n̂ = d; Cartesian: ax + by + cz = d with (a,b,c) = normal",
      "Plane through point with normal: a(x−x₁) + b(y−y₁) + c(z−z₁) = 0",
      "Intercept form: x/a + y/b + z/c = 1; Plane through 3 points: solve for coefficients",
    ],
    examples: [
      "Example: plane through (1,2,−1) with normal (3,2,2): 3(x−1) + 2(y−2) + 2(z+1) = 0 → 3x + 2y + 2z = 5.",
      "Example: plane through (2,0,0), (0,3,0), (0,0,4): x/2 + y/3 + z/4 = 1 → multiply by 12: 6x + 4y + 3z = 12.",
    ],
    importantConcepts: [
      "A plane needs a POINT and a NORMAL (perpendicular direction) — the normal comes from the cross product of two in-plane vectors when three points are given.",
      "The constant d in r·n̂ = d is the perpendicular distance from the origin when n̂ is a unit vector — normalise before reading distances.",
    ],
    examShortTricks: [
      "Normal from three points: take the cross product of (B−A) and (C−A) — the cross product is the normal, no exceptions.",
      "Check your plane equation by substituting all given points — every point must satisfy it exactly.",
    ],
    importantStatements: [
      "The equation of a plane is determined by a point on it and a vector normal to it.",
      "Three non-collinear points determine a unique plane, whose normal is the cross product of the two difference vectors.",
    ],
  },
  "class-12/mathematics/three-dimensional-geometry/04-angle-lines-planes": {
    formulas: [
      "Line–plane angle: sin θ = |b·n|/(|b||n|) — note the SINE, because the line's angle with the plane complements its angle with the normal",
      "Plane–plane angle: cos θ = |n₁·n₂|/(|n₁||n₂|)",
      "Line ∥ plane ⇔ b·n = 0; line ⊥ plane ⇔ b ∥ n",
    ],
    examples: [
      "Example: line direction (1,1,2), plane x + 2y + 3z = 5: sin θ = |1+2+6|/(√6·√14) = 9/√84 ≈ 0.982 → θ ≈ 79°.",
      "Example: planes x+y+z = 1 and x−y = 0: cos θ = |1−1+0|/(√3·√2) = 0 → perpendicular planes.",
    ],
    importantConcepts: [
      "Line–plane uses sine, line–line and plane–plane use cosine — mixing these up is the single most common 3D angle error.",
      "Perpendicularity conditions differ: line ⊥ plane means direction ∥ normal (cross product zero); plane ⊥ plane means normals perpendicular.",
    ],
    examShortTricks: [
      "For line–plane angles, compute with the normal first and then take the complement (use sin) — or reason: if the line is parallel to the normal it meets the plane at 90°.",
      "Verify special cases: b·n = 0 → θ = 0 (line lies in/parallel to plane); b ∥ n → θ = 90°.",
    ],
    importantStatements: [
      "The angle between a line and a plane is the complement of the angle between the line and the plane's normal.",
      "The angle between two planes equals the angle between their normals.",
    ],
  },
  "class-12/mathematics/three-dimensional-geometry/05-distance-point-plane": {
    formulas: [
      "Point–plane: d = |ax₁ + by₁ + cz₁ + d|/√(a²+b²+c²)",
      "Distance between parallel planes ax+by+cz = d₁ and = d₂: |d₁ − d₂|/√(a²+b²+c²)",
      "Foot of perpendicular and image of a point in a plane follow from the normal direction",
    ],
    examples: [
      "Example: distance of (1,2,3) from 2x + 3y − z + 5 = 0: |2+6−3+5|/√(4+9+1) = 10/√14 ≈ 2.67.",
      "Example: parallel planes x+y+z = 2 and x+y+z = 8: distance = 6/√3 = 2√3.",
    ],
    importantConcepts: [
      "The formula is the projection of the point-to-plane vector onto the unit normal — understanding it as a projection explains the modulus and the denominator.",
      "Parallel planes share normals; the distance between them needs the SAME (a,b,c) — normalise the second equation first if they differ by a scalar.",
    ],
    examShortTricks: [
      "Bring the plane equation to ax+by+cz+d = 0 form BEFORE substituting — the sign of d matters inside the modulus.",
      "For parallel planes, make the coefficients identical by multiplying one equation; then subtract the constants.",
    ],
    importantStatements: [
      "The perpendicular distance from a point to a plane equals the absolute value of the plane equation evaluated at the point, divided by the norm of the normal vector.",
      "The distance between two parallel planes is the difference of their constants divided by the norm of the common normal vector.",
    ],
  },
  "class-12/mathematics/vector-algebra/01-vector-quantities-types": {
    formulas: [
      "Magnitude: |a| = √(a₁² + a₂² + a₃²); unit vector â = a/|a|",
      "Position vector of P(x,y,z) = xi + yj + zk; |OP| = distance from origin",
      "Section formula (internal): r = (m b + n a)/(m+n) for division in ratio m:n",
    ],
    examples: [
      "Example: a = 2i − 3j + 6k → |a| = 7 → â = (2/7, −3/7, 6/7) — the unit vector in the same direction.",
      "Example: midpoint of A(1,2,3), B(5,8,7): r = (a+b)/2 = (3,5,5).",
    ],
    importantConcepts: [
      "Vectors carry magnitude AND direction; equal vectors have both — position in space is irrelevant to vector equality.",
      "Scalar multiple changes length (|ka| = |k||a|) and flips direction if k < 0 — collinear vectors are scalar multiples of each other.",
    ],
    examShortTricks: [
      "Unit vector questions always divide by the modulus — compute |a| first, and never skip the square-root step.",
      "Section-formula sign: internal (m b + n a)/(m+n); external (m b − n a)/(m−n) — mixing these is the classic error.",
    ],
    importantStatements: [
      "A vector quantity possesses both magnitude and direction, represented geometrically by a directed line segment.",
      "A unit vector has magnitude one and preserves only the direction of the original vector.",
    ],
  },
  "class-12/mathematics/vector-algebra/02-vector-addition-subtraction": {
    formulas: [
      "Triangle law: a + b is the third side of the triangle formed by placing a and b head-to-tail",
      "Parallelogram law: diagonals a + b and a − b of the parallelogram on a, b",
      "Properties: commutative, associative; |a + b| ≤ |a| + |b| (triangle inequality)",
    ],
    examples: [
      "Example: a = i + 2j, b = 3i − j → a + b = 4i + j, a − b = −2i + 3j — component-wise arithmetic.",
      "Example: when |a + b| = |a| + |b|, the vectors are parallel (same direction) — equality case of the triangle inequality.",
    ],
    importantConcepts: [
      "Subtraction is adding the reversed vector: a − b = a + (−b) — the 'difference' diagonal runs from b's head to a's head in the parallelogram.",
      "The triangle inequality bounds the resultant — if a question gives |a| = 3, |b| = 4, the resultant must lie between 1 and 7.",
    ],
    examShortTricks: [
      "For magnitude of a resultant at angle θ: R = √(a² + b² + 2ab cos θ) — θ = 0 gives a+b, θ = 180° gives |a−b|, θ = 90° gives √(a²+b²).",
      "Resultant-maximum/minimium questions: same direction (sum) and opposite direction (difference) — extremes first, then general angle.",
    ],
    importantStatements: [
      "Vector addition follows the triangle law: the sum is the vector from the tail of the first to the head of the second when placed head to tail.",
      "The magnitude of a resultant of two vectors depends on the angle between them, ranging from the difference to the sum of the magnitudes.",
    ],
  },
  "class-12/mathematics/vector-algebra/03-dot-product-applications": {
    formulas: [
      "a·b = |a||b|cos θ = a₁b₁ + a₂b₂ + a₃b₃ (scalar)",
      "Perpendicular ⇔ a·b = 0; angle: cos θ = a·b/(|a||b|)",
      "Projection of a on b: (a·b)/|b|; vector projection: (a·b/|b|²)b",
      "Work done: W = F·d",
    ],
    examples: [
      "Example: a = (1,2,3), b = (4,−1,2): a·b = 4−2+6 = 8; |a| = √14, |b| = √21 → cos θ = 8/√294 ≈ 0.467 → θ ≈ 62°.",
      "Example: force F = 2i + 3j N moving through d = 5i m: W = 10 J — dot product IS work.",
    ],
    importantConcepts: [
      "The dot product measures alignment: 1 = parallel, 0 = perpendicular, negative = obtuse angle — a single number encoding the geometry.",
      "a·a = |a|² — the fastest way to get magnitudes and the basis of |a ± b|² expansions.",
    ],
    examShortTricks: [
      "Perpendicularity checks are pure arithmetic (dot = 0) — verify before computing any angle.",
      "Expand |a + b|² = |a|² + |b|² + 2a·b to find angles from resultant magnitudes — the reverse-direction question appears often.",
    ],
    importantStatements: [
      "The scalar (dot) product of two vectors is the product of their magnitudes and the cosine of the angle between them.",
      "Two non-zero vectors are perpendicular if and only if their dot product is zero.",
    ],
  },
  "class-12/mathematics/vector-algebra/04-cross-product-applications": {
    formulas: [
      "a×b = |a||b|sin θ n̂ (vector, perpendicular to both); magnitude = area of parallelogram on a, b",
      "Determinant form: |i j k; a₁ a₂ a₃; b₁ b₂ b₃|",
      "a×b = −b×a (anti-commutative); a×a = 0; area of triangle = ½|a×b|",
      "Parallelogram on diagonals: area = ½|d₁ × d₂|",
    ],
    examples: [
      "Example: a = (1,2,3), b = (4,5,6): a×b = i(12−15) − j(6−12) + k(5−8) = (−3, 6, −3); |a×b| = √54 ≈ 7.35 = parallelogram area.",
      "Example: area of triangle with vertices A, B, C = ½|(B−A)×(C−A)| — subtract first, cross second.",
    ],
    importantConcepts: [
      "Cross product encodes perpendicularity AND orientation: the result points by right-hand rule; magnitude measures how perpendicular the vectors are (sin θ).",
      "Parallel vectors have zero cross product (sin 0 = 0) — the area-zero test for collinearity of three points.",
    ],
    examShortTricks: [
      "Area questions: parallelogram → |a×b|; triangle → half of it; points → differences then cross — the chain never varies.",
      "Determinant expansion sign: the j-term is SUBTRACTED — writing +j(...) is the classic determinant error.",
    ],
    importantStatements: [
      "The vector (cross) product of two vectors is a vector perpendicular to both, with magnitude equal to the area of the parallelogram they span.",
      "The cross product is anti-commutative and vanishes exactly when the vectors are parallel.",
    ],
  },
  "class-12/mathematics/vector-algebra/05-triple-products": {
    formulas: [
      "Scalar triple product [a b c] = a·(b×c) = determinant of the three component rows = volume of the parallelepiped",
      "Coplanar ⇔ [a b c] = 0; volume of tetrahedron = (1/6)|[a b c]|",
      "Vector triple product: a×(b×c) = (a·c)b − (a·b)c (the 'bac-cab' rule) — NOT associative",
    ],
    examples: [
      "Example: a = (1,2,3), b = (−1,0,2), c = (0,1,1): [abc] = |1 2 3; −1 0 2; 0 1 1| = 1(0−2) − 2(−1−0) + 3(−1−0) = −2+2−3 = −1 → volume 1 cubic unit.",
      "Example: a×(b×c) with a = i, b = j, c = i: = (a·c)b − (a·b)c = 1·j − 0·i = j — while (a×b)×c gives −j; order matters.",
    ],
    importantConcepts: [
      "The scalar triple product is cyclic-invariant: [abc] = [bca] = [cab] but flips sign on any swap — volume problems exploit the cyclic property.",
      "The vector triple product is NOT associative: a×(b×c) ≠ (a×b)×c in general — the bac-cab rule resolves it into in-plane components.",
    ],
    examShortTricks: [
      "Coplanarity of four points: make three difference vectors from one point and test [abc] = 0 — one determinant decides.",
      "For a×(b×c) write bac-cab immediately — never attempt to expand the double cross directly.",
    ],
    importantStatements: [
      "The scalar triple product of three vectors equals the volume of the parallelepiped formed on them and vanishes exactly when they are coplanar.",
      "The vector triple product satisfies the expansion a×(b×c) = (a·c)b − (a·b)c and is not associative.",
    ],
  },
};

export const ALIASES = {};
