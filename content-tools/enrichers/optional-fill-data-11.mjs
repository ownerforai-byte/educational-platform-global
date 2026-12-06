// Optional-field content — class-12 mathematics: integration, differential equations,
// linear programming, probability. Fills only EMPTY/missing fields.

export const RECORDS = {
  "class-12/mathematics/integration/01-integration-as-inverse-of-differentiation": {
    importantConcepts: [
      "Integration is the inverse of differentiation: ∫f(x)dx = F(x) means F′(x) = f(x) — every derivative rule read backwards is an integral rule. Example: d/dx(x³/3) = x², so ∫x²dx = x³/3 + C.",
      "The arbitrary constant C: an antiderivative is a FAMILY of curves differing by vertical shift — indefinite integration recovers the family, not one curve. Example: ∫2x dx = x² + C covers y = x², y = x² + 5, y = x² − 3, all with slope 2x.",
      "Definite vs indefinite: the definite integral ∫ₐᵇf(x)dx is a NUMBER (signed area via the FTC), while ∫f(x)dx is a function family. Example: ∫₀²2x dx = x²|₀² = 4, no constant survives.",
      "Linearity: ∫(af + bg)dx = a∫f dx + b∫g dx — split sums and pull constants out before integrating. Example: ∫(3x² + 2 sin x)dx = x³ − 2 cos x + C.",
    ],
    examShortTricks: [
      "Verify any indefinite integral by differentiating your answer — d/dx of the result must return the integrand; the check takes seconds and catches sign slips.",
      "Spot the standard patterns: xⁿ → xⁿ⁺¹/(n+1) (n ≠ −1), 1/x → ln|x|, eˣ → eˣ — the n = −1 exception is the most-tested trap.",
    ],
    importantStatements: [
      "An antiderivative of f is any function whose derivative is f, and two antiderivatives of the same function differ only by a constant.",
      "The indefinite integral of a function is the family of all its antiderivatives, written with the arbitrary constant C.",
    ],
  },
  "class-12/mathematics/integration/02-standard-integrals-and-methods-substitution-parts-partial-fractions": {
    importantConcepts: [
      "Substitution (u-substitution): choose u = an inner function whose du appears in the integrand — the chain rule reversed. Example: ∫2x·(x²+1)⁵ dx with u = x²+1 becomes ∫u⁵du = (x²+1)⁶/6 + C.",
      "Integration by parts: ∫u dv = uv − ∫v du, reversing the product rule; choose u by LIATE (Log, Inverse trig, Algebraic, Trig, Exponential — first-listed becomes u). Example: ∫x eˣdx = xeˣ − ∫eˣdx = xeˣ − eˣ + C.",
      "Partial fractions: for rational functions with factorable denominators, split into simpler fractions and integrate termwise. Example: 1/(x²−1) = ½[1/(x−1) − 1/(x+1)] integrates to ½ln|(x−1)/(x+1)| + C.",
      "Method choice: substitution for composites, parts for products of unlike types, partial fractions for rationals — classify the integrand before touching algebra. Example: ∫x sin x dx is a product → parts; ∫sin³x cos x dx is a composite → substitution.",
    ],
    importantStatements: [
      "Integration by parts trades one integral for another: ∫u dv = uv − ∫v du, and the choice of u should make the new integral simpler.",
      "Any rational function with a factorable denominator can be written as a sum of partial fractions, each of which integrates to a logarithm or an arctangent.",
    ],
  },
  "class-12/mathematics/integration/03-definite-integrals-and-properties": {
    formulas: [
      "Fundamental theorem: ∫ₐᵇ f(x)dx = F(b) − F(a) where F′ = f — evaluate the antiderivative at the endpoints; no constant appears.",
      "Reversal: ∫ₐᵇ f dx = −∫_bᵃ f dx — swapping the limits negates the integral.",
      "Splitting: ∫ₐᵇ f dx = ∫ₐᶜ f dx + ∫_ᶜᵇ f dx for any c between a and b — additivity over intervals.",
      "Same-limits and even/odd: ∫ₐᵃ f dx = 0; for symmetric limits ∫₋ₐᵃ f dx = 2∫₀ᵃ f if f is even, and 0 if f is odd. Example: ∫₋₁¹ x³ dx = 0 (odd), ∫₋₁¹ x² dx = 2/3 (even).",
      "King's property: ∫₀ᵃ f(x)dx = ∫₀ᵃ f(a−x)dx — substituting x → a−x often halves the work. Example: ∫₀^(π/2) sin x/(sin x + cos x) dx = ∫₀^(π/2) cos x/(sin x + cos x) dx, and adding gives π/4.",
    ],
    keyPoints: [
      "The definite integral is a number, not a family: ∫₁³(2x)dx = [x²]₁³ = 8 — the antiderivative is only a tool, the endpoints give the value.",
      "Signed area: regions below the axis contribute negatively — ∫₀^(2π) sin x dx = 0 because the two lobes cancel, not because there is no area.",
      "Even/odd symmetry is the fastest evaluation: check parity before any antiderivative — ∫₋π^π x cos x dx = 0 instantly (odd integrand).",
    ],
    examples: [
      "Example: ∫₀¹ x² dx = [x³/3]₀¹ = 1/3 — the area under y = x² from 0 to 1 is exactly one third of the unit square.",
      "Example: King's property in action — I = ∫₀^(π/2) sin x/(sin x + cos x) dx; applying x → π/2 − x gives I = ∫₀^(π/2) cos x/(sin x + cos x) dx; adding, 2I = ∫₀^(π/2) 1 dx = π/2, so I = π/4 with no antiderivative at all.",
    ],
    universalFacts: [
      "The FTC connects two worlds: accumulation (area) and rates (derivative) — ∫ₐᵇ f dx = F(b) − F(a) is the theorem that makes calculus one subject.",
      "Discontinuities matter: the definite integral exists for piecewise-continuous integrands; split at the breaks and add the pieces.",
    ],
    importantConcepts: [
      "Definite integral as signed area: ∫ₐᵇ f dx sums f(x)Δx rectangles, positive above the axis, negative below. Example: ∫₀^(2π) sin x dx = 0 — the hump and the dip cancel exactly.",
      "The fundamental theorem: evaluation needs only antiderivative values at endpoints — ∫₁³ (2x)dx = [x²]₁³ = 9 − 1 = 8. Example: the constant C never appears in a definite integral.",
      "Properties as labour-savers: reversal changes sign, splitting adds, even/odd symmetry kills work, King's property converts stubborn integrands. Example: ∫₋₁¹ x³ dx = 0 by oddness alone.",
    ],
    importantStatements: [
      "The definite integral of a continuous function from a to b equals the difference of any antiderivative evaluated at b and at a.",
      "If f is odd and the interval is symmetric about zero, its definite integral over that interval is zero.",
    ],
  },
  "class-12/mathematics/integration/04-integration-of-trigonometric-functions": {
    importantConcepts: [
      "Basic trig integrals: ∫sin x dx = −cos x + C, ∫cos x dx = sin x + C, ∫sec²x dx = tan x + C — read the derivative table backwards, watching the sign on sine. Example: ∫sec²(3x)dx = tan(3x)/3 + C (chain correction).",
      "Power reduction: for odd powers peel one factor and substitute; for even powers use half-angle identities. Example: ∫sin³x dx = ∫(1−cos²x)sin x dx = −cos x + cos³x/3 + C with u = cos x.",
      "Product-to-sum: convert sin mx · cos nx into half-angle sums before integrating. Example: ∫sin 3x cos x dx = ½∫(sin 4x + sin 2x)dx = −cos 4x/8 − cos 2x/4 + C.",
      "The universal substitution t = tan(x/2) turns any rational function of sin x and cos x into a rational function of t — the method of last resort. Example: ∫dx/(1 + sin x) falls to t = tan(x/2) with sin x = 2t/(1+t²), dx = 2dt/(1+t²).",
    ],
    examShortTricks: [
      "Odd power of sine or cosine: peel one factor, convert the rest with Pythagorean identity, substitute — sin³x, sin⁵x all fall in one line.",
      "Even powers: use the half-angle formulas cos²x = (1+cos 2x)/2 and sin²x = (1−cos 2x)/2 — repeatedly if needed; the powers halve each round.",
    ],
    importantStatements: [
      "Every integral of a rational combination of sines and cosines can be reduced to an integral of a rational function by the half-angle substitution.",
      "Products of sines and cosines of different frequencies are integrated by converting them to sums with the product-to-sum identities.",
    ],
  },
  "class-12/mathematics/integration/05-applications-area-under-curve-area-between-two-curves": {
    importantConcepts: [
      "Area under a curve: A = ∫ₐᵇ f(x)dx when f ≥ 0 — the Riemann sum limit realised. Example: under y = x² from 0 to 3: [x³/3]₀³ = 9 square units.",
      "Area between curves: A = ∫ₐᵇ (upper − lower) dx — integrate the VERTICAL gap. Example: between y = x and y = x² from 0 to 1: ∫₀¹(x − x²)dx = 1/2 − 1/3 = 1/6.",
      "Find the intersections first: the limits of integration are the curves' crossing points — solve f(x) = g(x) before setting up. Example: y = x² and y = 2x meet at x = 0 and x = 2; between them the line is upper.",
      "Sign discipline: if the curve dips below the axis, integrate |f| by splitting at the zeros — area is never negative. Example: ∫₀^(3π/2)|sin x| dx needs splitting at π: (2) + (1) = 3, not 1.",
    ],
    examShortTricks: [
      "Sketch first, integrate second: one rough graph settles which curve is upper, where they cross, and whether a split is needed — five seconds of drawing prevents the classic sign error.",
      "Symmetry check before integrating: odd functions over symmetric limits give zero area under the CURVE but not geometric area — the |·| split doubles the positive half instead.",
    ],
    importantStatements: [
      "The area between two curves over an interval is the integral of the difference between the upper and the lower function.",
      "Geometric area requires integrating the absolute value of the function, splitting the interval at its zeros when the function changes sign.",
    ],
  },
  "class-12/mathematics/differential-equations/01-formation-of-differential-equations": {
    importantConcepts: [
      "Formation by elimination: differentiate the family's equation as many times as there are arbitrary constants, then eliminate the constants — order equals the number of constants. Example: y = Ax² differentiates to y′ = 2Ax; dividing, y′ = 2y/x, so x·y′ = 2y — order 1 for one constant.",
      "Order vs degree: order is the highest derivative's order; degree is the power of that highest derivative AFTER clearing radicals/fractions in derivatives. Example: (√(y″))² = 1 + y′ has order 2, degree 1 once squared.",
      "From physics: every rate statement is a differential equation — dN/dt = −λN (decay), dP/dt = kP (growth), m·d²x/dt² = −kx (SHM). Example: the SHM equation's solution x = A sin(ωt + φ) carries exactly two constants, matching its order 2.",
      "Verification: a proposed solution is checked by substituting it and its derivatives into the equation — the identity must hold for all parameter values. Example: y = Ce^(2x) in y′ = 2y: y′ = 2Ce^(2x) = 2y holds for every C.",
    ],
    examShortTricks: [
      "Count constants to predict order before differentiating: a family with n arbitrary constants needs n differentiations — write the plan before the algebra.",
      "Degree is read after clearing fractional powers OF DERIVATIVES only: (√y′)² has degree 1, but y″ + (y′)² = 0 has degree 1 too — the power is on the highest derivative that matters.",
    ],
    importantStatements: [
      "The order of a differential equation equals the number of independent arbitrary constants in the family of curves it represents.",
      "Forming a differential equation from a family of curves requires differentiating until every arbitrary constant can be eliminated.",
    ],
  },
  "class-12/mathematics/differential-equations/02-solving-first-order-first-degree-equations-variable-separable-homogeneous-linear": {
    importantConcepts: [
      "Variable separable: arrange as f(y)dy = g(x)dx and integrate both sides independently. Example: dy/dx = xy² separates to dy/y² = x dx, giving −1/y = x²/2 + C.",
      "Homogeneous: dy/dx = F(y/x) falls to the substitution y = vx, turning it into separable in v and x. Example: dy/dx = (x+y)/x becomes v + x·dv/dx = 1 + v, so x·dv/dx = 1 — separable.",
      "Linear first-order: dy/dx + Py = Q solved by the integrating factor IF = e^∫P dx; then y·IF = ∫Q·IF dx. Example: dy/dx + y/x = x² has IF = x, so d(x·y)/dx = x³ and y = x⁴/4 + C/x.",
      "Recognising the type first saves everything: check separable → homogeneous (ratio of functions of x,y only) → linear (y′ + Py = Q shape). Example: dy/dx = (y/x) + tan(y/x) is homogeneous by inspection; forcing linearity wastes a page.",
    ],
    importantStatements: [
      "A first-order differential equation is solved by reducing it, through substitution or an integrating factor, to a form where the variables separate.",
      "For a linear equation dy/dx + Py = Q, multiplication by the integrating factor e^∫P dx renders the left side an exact derivative of y times that factor.",
    ],
  },
  "class-12/mathematics/differential-equations/03-applications-growth-and-decay-population-dynamics": {
    importantConcepts: [
      "Exponential growth/decay: dN/dt = kN solves to N = N₀e^(kt) — rate proportional to amount. Example: bacteria doubling every 3 h have k = ln2/3 ≈ 0.231/h; N(t) = N₀·2^(t/3).",
      "Half-life and doubling time: the constant t½ = ln2/|k| is independent of the starting amount — the exponential's signature. Example: carbon-14 (t½ = 5,730 y) at 25 % of living level dates to 2 × 5,730 = 11,460 years.",
      "Newton's cooling: dθ/dt = −k(θ − θ₀) gives θ − θ₀ = (θ₁ − θ₀)e^(−kt) — the EXCESS decays exponentially. Example: tea 55 K above the room halves its excess every ln2/k seconds.",
      "Population dynamics: logistic dP/dt = rP(1 − P/K) models growth that saturates at carrying capacity K. Example: early-phase logistic looks exponential; near K the growth stalls — the difference between bacteria in a broth and bacteria in a jar.",
    ],
    examShortTricks: [
      "Read k from any two data points: k = ln(N₂/N₁)/(t₂ − t₁) — one division gives the rate constant; then N(t) = N₁e^(k(t−t₁)) reproduces everything else.",
      "Half-life arithmetic: after n half-lives, N = N₀/2ⁿ — 3 half-lives leave one-eighth; no exponentials needed for whole multiples.",
    ],
    importantStatements: [
      "When a quantity changes at a rate proportional to itself, it follows an exponential law, and equal time intervals multiply the quantity by a fixed factor.",
      "In Newton's law of cooling it is the difference between the body's temperature and the surroundings' temperature that decays exponentially.",
    ],
  },
  "class-12/mathematics/linear-programming/01-linear-programming-formulation-of-lpp": {
    importantConcepts: [
      "Decision variables: the unknowns the problem controls — x and y for two products, defined with units and meaning. Example: 'x = number of tables, y = number of chairs' — writing the units prevents nonsense constraints later.",
      "Objective function: the linear quantity to maximise or minimise, Z = ax + by. Example: profit Z = 500x + 300y — each table nets Rs 500, each chair Rs 300.",
      "Constraints: linear inequalities from resources — labour hours, material, demand caps, and the implicit non-negativity x, y ≥ 0. Example: 5x + 3y ≤ 120 (carpenter-hours), x + 2y ≤ 40 (finisher-hours).",
      "Formulation checklist: define variables, write Z, write every constraint with consistent units — a mis-stated constraint (hours vs days) invalidates the whole solution. Example: mixing 'per day' with 'per week' rates is the classic formulation error.",
    ],
    examShortTricks: [
      "Always add x ≥ 0, y ≥ 0: examiners deduct for missing non-negativity even when the feasible region is drawn correctly.",
      "Translate words to inequalities with units in the margin: 'each table takes 5 h, 120 h available' → 5x ≤ 120·(days) — the unit line catches factor-of-7 and factor-of-24 slips.",
    ],
    importantStatements: [
      "A linear programming problem consists of a linear objective function to be optimised subject to linear constraints on non-negative variables.",
      "The feasible region is the set of all points satisfying every constraint simultaneously, including non-negativity.",
    ],
  },
  "class-12/mathematics/linear-programming/02-graphical-method-for-solving-lpp-with-two-variables": {
    importantConcepts: [
      "Feasible region: the intersection of all constraint half-planes — shade the rejected sides, keep the common region. Example: 5x + 3y ≤ 120 keeps the side of the line containing the origin; stacking all constraints leaves a polygon.",
      "Corner-point theorem: the optimum of a linear objective over a bounded feasible region occurs at a vertex — evaluate Z at every corner. Example: corners (0,0), (24,0), (12,20), (0,20) with Z = 500x + 300y give 0, 12000, 12000, 6000 — two optima tie.",
      "Bounded vs unbounded: an unbounded region may have no maximum (Z grows forever) but can still have a minimum; bounded regions always have both. Example: 'at least' constraints only (x + y ≥ 10) leave an unbounded region — Z = 3x + 3y minimises on the line, never maximises.",
      "Multiple optima: when Z is constant along an edge of the region, every point of that edge is optimal — the tie is information, not an error. Example: the tie at (24,0) and (12,20) means any mix on that edge earns Rs 12,000.",
    ],
    importantStatements: [
      "The optimal value of a linear objective function over a feasible region, when it exists, is attained at a vertex of the region.",
      "If the feasible region is bounded, the objective function attains both a maximum and a minimum on it.",
    ],
  },
  "class-12/mathematics/linear-programming/03-maximization-minimization": {
    importantConcepts: [
      "Maximisation: evaluate Z at each vertex of the bounded feasible region; the largest value is the answer, with the vertex naming the production plan. Example: Z = 5x + 4y over corners (0,0), (8,0), (5,6), (0,9) gives 0, 40, 49, 36 — optimum 49 at (5,6).",
      "Minimisation (diet/cost): the same corner test, choosing the smallest Z; unbounded regions need care because the minimum still sits at a vertex but the maximum does not exist. Example: cost Z = 2x + 3y with minimum at the vertex nearest the origin.",
      "Reading the answer: state Z AND the vertex — 'maximum profit Rs 49 at x = 5, y = 6' is a complete answer; the number alone is half credit. Example: the vertex's coordinates ARE the production plan the manager needs.",
      "Integer caveats: if products must be whole units, check integer points near the optimal vertex when the vertex itself is fractional. Example: optimum at (4.5, 7) needs testing (4,7), (5,7), (4,8) for the true integer optimum.",
    ],
    examShortTricks: [
      "Slide-the-line trick: draw one Z-constant line and slide it across the region — the last vertex it touches before leaving gives the maximum (or minimum); faster than evaluating all corners.",
      "Compare endpoints AND corners: for closed intervals of a single variable, check the endpoints too — the extreme-value logic carries over verbatim.",
    ],
    importantStatements: [
      "The maximum or minimum of the objective function over a bounded feasible polygon is found by evaluating the function at each corner point.",
      "When two corner points give the same optimal value, every point on the edge joining them is also optimal.",
    ],
  },
  "class-12/mathematics/probability/01-conditional-probability-and-multiplication-theorem": {
    formulas: [
      "Conditional probability: P(A|B) = P(A∩B)/P(B), defined when P(B) > 0 — probability of A within the shrunken sample space B.",
      "Multiplication theorem: P(A∩B) = P(B)·P(A|B) = P(A)·P(B|A) — the joint probability as a product of a prior and a conditional.",
      "Chain extension: P(A∩B∩C) = P(A)·P(B|A)·P(C|A∩B) — draw without replacement is the natural example.",
      "Partition: P(B) = P(A)P(B|A) + P(A′)P(B|A′) — total probability over an event and its complement.",
    ],
    examples: [
      "Example: two cards drawn without replacement — P(both kings) = (4/52)·(3/51) = 1/221; the second factor is conditional on the first king being gone.",
      "Example: die rolled twice — P(sum is 8 | first is 5) = P(2nd is 3) = 1/6; knowing the first die changes the sample space but not the second die's independence here.",
    ],
    universalFacts: [
      "P(A|B) lives in the shrunken world: divide by P(B) to renormalise — conditioning re-weights the sample space, it does not change the outcomes.",
      "The multiplication theorem is the definition of conditional probability rearranged — both statements carry the same information.",
    ],
    importantConcepts: [
      "Conditional probability shrinks the sample space: P(A|B) re-asks the question inside B alone. Example: P(king | face card) = 3/12 = 1/4 — among face cards only, a quarter are kings.",
      "Multiplication theorem chains stages: P(A∩B) = P(A)·P(B|A) — first event's probability times the second's updated probability. Example: drawing two aces without replacement: 4/52 × 3/51.",
      "With vs without replacement changes the conditionals: with replacement the draws are independent; without, each draw conditions the next. Example: two kings with replacement: (1/13)² = 1/169; without: 1/221 — the difference IS dependence.",
    ],
    importantStatements: [
      "The conditional probability of A given B is the ratio of the probability of A and B together to the probability of B.",
      "The probability that both of two events occur equals the probability of the first multiplied by the conditional probability of the second given the first.",
    ],
  },
  "class-12/mathematics/probability/02-independent-events": {
    importantConcepts: [
      "Independence defined: A and B are independent when P(A∩B) = P(A)·P(B) — the equivalent statement P(B|A) = P(B). Example: two coins: P(HH) = ½·½ = ¼.",
      "Independence is NOT mutual exclusivity: mutually exclusive events with positive probabilities are DEPENDENT — one occurring excludes the other. Example: a card cannot be both a king and a queen, so knowing 'king' destroys P(queen): dependence.",
      "Independence propagates through complements: if A, B independent, so are A & B′, A′ & B, A′ & B′. Example: P(neither works) = P(A′)P(B′) — alarm systems and backup fuses multiply survival odds.",
      "Three-way independence needs care: pairwise independence does not imply mutual independence — the classic three-coin counterexample has all pairs independent but P(ABC) ≠ P(A)P(B)P(C). Example: check the triple condition explicitly when it matters.",
    ],
    importantStatements: [
      "Two events are independent when the probability of their intersection equals the product of their individual probabilities.",
      "Mutually exclusive events with nonzero probabilities can never be independent.",
    ],
  },
  "class-12/mathematics/probability/03-bayes-theorem-and-its-applications": {
    importantConcepts: [
      "Bayes reverses conditioning: P(Aᵢ|B) = P(Aᵢ)P(B|Aᵢ)/ΣP(Aⱼ)P(B|Aⱼ) — from 'test result given disease' back to 'disease given test result'. Example: a 99 %-accurate test on a 1-in-1000 disease still yields P(disease|positive) ≈ 9 % — the base rate dominates.",
      "Prior and posterior: P(Aᵢ) is the belief BEFORE evidence, P(Aᵢ|B) after — Bayes is the update rule. Example: the 0.001 prior becomes a 0.09 posterior after one positive test; a second positive lifts it further.",
      "Total probability in the denominator: ΣP(Aⱼ)P(B|Aⱼ) is P(B) computed by partitioning the causes — every route to B is summed. Example: a defective screw may come from either machine; P(defective) = Σ machine share × defect rate.",
      "Classic applications: medical screening, factory quality (which machine produced the defective part), and eyewitness/test reliability — any 'result back to cause' question. Example: machine I makes 60 % of screws with 1 % defect rate, machine II 40 % with 2 %: P(source = I | defective) = 0.006/0.014 = 3/7.",
    ],
    importantStatements: [
      "Bayes' theorem expresses the posterior probability of a cause as the product of its prior probability and the likelihood of the evidence, divided by the total probability of the evidence.",
      "The denominator of Bayes' theorem is the total probability of the observed event, obtained by summing over all mutually exclusive causes.",
    ],
  },
  "class-12/mathematics/probability/04-random-variable-and-its-probability-distribution": {
    importantConcepts: [
      "Random variable: a function from outcomes to numbers — X maps the experiment's results to the number line. Example: two coins, X = number of heads: X takes 0, 1, 2 with probabilities ¼, ½, ¼.",
      "Probability distribution: the list of X's values with P(X = xᵢ), satisfying each ≥ 0 and Σ = 1 — the random variable's identity card. Example: the heads table sums to 1: ¼ + ½ + ¼.",
      "Discrete vs continuous: a discrete X counts (0, 1, 2…); a continuous X measures on an interval with probabilities as areas under a density. Example: X = waiting time in minutes is continuous; P(X = exactly 3.000…) = 0, only intervals carry probability.",
      "Distribution from the experiment: build the table by enumerating outcomes and grouping — the mapping does the work, not intuition. Example: two dice, X = sum: 36 outcomes group into sums 2…12 with probabilities 1/36, 2/36, …, 1/36, symmetric about 7.",
    ],
    importantStatements: [
      "A random variable assigns a real number to each outcome of a random experiment, and its probability distribution lists the probability of each value.",
      "The probabilities in any distribution are non-negative and sum to one.",
    ],
  },
  "class-12/mathematics/probability/05-mean-variance-and-standard-deviation-of-a-random-variable": {
    importantConcepts: [
      "Mean (expectation): E(X) = Σxᵢpᵢ — the long-run average per trial, a weighted mean with probabilities as weights. Example: one die: E(X) = (1+2+3+4+5+6)/6 = 3.5 — not an attainable value, an average.",
      "Variance: Var(X) = E(X²) − [E(X)]² — the mean SQUARE minus the SQUARE of the mean; both routes must agree. Example: one die: E(X²) = 91/6 ≈ 15.17, Var = 15.17 − 12.25 = 35/12 ≈ 2.92.",
      "Standard deviation: σ = √Var(X) — the spread in the same units as X, the number quoted with the mean. Example: the die's σ ≈ 1.71: typical throws sit within about ±1.7 of 3.5.",
      "Linearity of expectation: E(aX + b) = aE(X) + b — means shift and scale simply; variance scales as a² and ignores b. Example: doubling a payout doubles the mean and QUADRUPLES the variance.",
    ],
    importantStatements: [
      "The expectation of a discrete random variable is the sum of each value weighted by its probability.",
      "The variance of a random variable is the expectation of its square minus the square of its expectation.",
    ],
  },
  "class-12/mathematics/probability/06-binomial-distribution-definition-mean-variance": {
    importantConcepts: [
      "Binomial conditions: n independent trials, each with the same success probability p, counting X = number of successes — the four-part checklist. Example: 10 free throws at 70 %: binomial with n = 10, p = 0.7.",
      "Probability formula: P(X = r) = C(n,r)pʳqⁿ⁻ʳ with q = 1 − p — the binomial coefficients weight the success/failure patterns. Example: exactly 7 of 10: C(10,7)(0.7)⁷(0.3)³ ≈ 0.267.",
      "Mean and variance: μ = np, σ² = npq — mean and spread in one substitution. Example: n = 10, p = 0.7: μ = 7, σ² = 2.1, σ ≈ 1.45.",
      "Shape: p < ½ skews right, p > ½ skews left, p = ½ is symmetric — the distribution's skew mirrors the success probability. Example: coin flips (p = ½) peak at n/2 with perfect symmetry.",
    ],
    importantStatements: [
      "In a binomial distribution with parameters n and p, the mean is np and the variance is npq, where q = 1 − p.",
      "The binomial distribution gives the probability of exactly r successes in n independent trials, each with the same success probability.",
    ],
  },
  "class-12/mathematics/probability/07-poisson-distribution-definition-mean-variance": {
    importantConcepts: [
      "Poisson as the rare-event limit: binomial with large n, small p, fixed np becomes Poisson with mean λ — the law of rare events. Example: typos per page: many words (large n), each rarely wrong (small p), λ = 0.5 typos/page.",
      "Probability formula: P(X = r) = e^(−λ)λʳ/r! — one parameter runs everything. Example: λ = 0.5: P(X = 0) = e^(−0.5) ≈ 0.607, P(X = 1) ≈ 0.303.",
      "Mean equals variance: E(X) = Var(X) = λ — the identifying signature; data whose mean and variance disagree wildly is not Poisson. Example: accident counts with mean 2 and variance 2.1 fit Poisson; variance 8 suggests clustering.",
      "Applications: arrivals per minute at a counter, defects per metre of wire, goals per match — counts of events in a fixed window of opportunity. Example: a call centre averaging 4 calls/min: P(quiet minute, X = 0) = e^(−4) ≈ 0.018.",
    ],
    importantStatements: [
      "In a Poisson distribution the mean and the variance are equal, both equal to the parameter λ.",
      "The Poisson distribution approximates the binomial distribution when the number of trials is large and the probability of success is small.",
    ],
  },
};

export const ALIASES = {
  "class-12/mathematics/differential-equations/01-formation-differential-equations": "class-12/mathematics/differential-equations/01-formation-of-differential-equations",
  "class-12/mathematics/differential-equations/02-variable-separable": "class-12/mathematics/differential-equations/02-solving-first-order-first-degree-equations-variable-separable-homogeneous-linear",
  "class-12/mathematics/differential-equations/03-homogeneous-linear-de": "class-12/mathematics/differential-equations/02-solving-first-order-first-degree-equations-variable-separable-homogeneous-linear",
  "class-12/mathematics/differential-equations/04-growth-decay-applications": "class-12/mathematics/differential-equations/03-applications-growth-and-decay-population-dynamics",
  "class-12/mathematics/integration/01-integration-inverse-differentiation": "class-12/mathematics/integration/01-integration-as-inverse-of-differentiation",
  "class-12/mathematics/integration/02-methods-integration": "class-12/mathematics/integration/02-standard-integrals-and-methods-substitution-parts-partial-fractions",
  "class-12/mathematics/integration/04-trigonometric-integration": "class-12/mathematics/integration/04-integration-of-trigonometric-functions",
  "class-12/mathematics/integration/05-area-under-curve-12": "class-12/mathematics/integration/05-applications-area-under-curve-area-between-two-curves",
  "class-12/mathematics/integration/06-area-between-curves-12": "class-12/mathematics/integration/05-applications-area-under-curve-area-between-two-curves",
  "class-12/mathematics/linear-programming/01-lpp-formulation": "class-12/mathematics/linear-programming/01-linear-programming-formulation-of-lpp",
  "class-12/mathematics/linear-programming/02-graphical-method-lpp": "class-12/mathematics/linear-programming/02-graphical-method-for-solving-lpp-with-two-variables",
  "class-12/mathematics/linear-programming/03-maximization-minimization": "class-12/mathematics/linear-programming/03-maximization-and-minimization-problems",
  "class-12/mathematics/probability-12/02-bayes-theorem": "class-12/mathematics/probability/03-bayes-theorem-and-its-applications",
  "class-12/mathematics/probability-12/03-random-variable-distribution": "class-12/mathematics/probability/04-random-variable-and-its-probability-distribution",
  "class-12/mathematics/probability-12/04-mean-variance-rv": "class-12/mathematics/probability/05-mean-variance-and-standard-deviation-of-a-random-variable",
  "class-12/mathematics/probability-12/05-binomial-distribution": "class-12/mathematics/probability/06-binomial-distribution-definition-mean-variance",
  "class-12/mathematics/probability-12/06-poisson-distribution": "class-12/mathematics/probability/07-poisson-distribution-definition-mean-variance",
};
