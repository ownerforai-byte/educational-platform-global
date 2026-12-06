// Mathematics — empty-tab fill data, part 7: class-11 supplements for the
// fields the part 1–3 records did not cover (confusion, examNotes,
// importantNotes, practice, practiceQuestions).

export const TOPICS = {
  "sequence-series": {
    confusion: [
      "❌ AP and GP formulas are interchangeable. ✅ AP adds a common difference; GP multiplies by a common ratio — identify the sequence type before choosing any formula.",
      "❌ A GP always has a finite sum. ✅ Only |r| < 1 converges; r ≥ 1 diverges or oscillates.",
    ],
  },
  "angle-bisector": {
    confusion: [
      "❌ Both bisector equations come from taking the + sign. ✅ The two bisectors come from the ± pair; the origin-side one is selected by making c₁, c₂ the same sign first.",
      "❌ Angle bisectors bisect the 180° angle between the lines. ✅ They bisect the two angles formed — internal and external — which are supplementary.",
    ],
  },
  "straight-lines": {
    confusion: [
      "❌ The distance formula works without the absolute value. ✅ Distance is non-negative — the absolute value guards the sign of ax₁+by₁+c.",
      "❌ The two angle bisectors are the same line written twice. ✅ The ± in the formula gives two distinct, mutually perpendicular lines — internal and external bisectors.",
    ],
    examNotes: [
      "Distance-from-point-to-line: write the formula with absolute value and the √(a²+b²) denominator — both parts carry marks.",
      "Bisector selection: flip signs so c₁c₂ > 0, then + gives the origin-side bisector — show the sign work.",
    ],
    importantNotes: [
      "d = |ax₁+by₁+c|/√(a²+b²+c²)... (a²+b²) — normalised distance to a line.",
      "Bisectors: L₁/√(a₁²+b₁²) = ±L₂/√(a₂²+b₂²); same-sign c's pick the origin side.",
    ],
    practice: [
      "Compute perpendicular distances from three points to one line and interpret the signs.",
      "Find both bisectors of a line pair and verify one by equidistance.",
    ],
  },
  "pair-lines": {
    examNotes: [
      "Pair of lines through origin: factor the homogeneous quadratic — h²−ab decides real/coincident/imaginary.",
      "Angle between the lines: tanθ = 2√(h²−ab)/|a+b|; perpendicular ⇔ a+b = 0.",
    ],
    importantNotes: [
      "ax²+2hxy+by² = 0 → two lines through O; discriminant h²−ab compares with 0.",
      "Perpendicular pair: a + b = 0; coincident: h² = ab.",
    ],
  },
  "limits": {
    confusion: [
      "❌ If direct substitution gives a number, that number is the limit — always. ✅ True only at continuity points; at 0/0 or ∞/∞ the form must be resolved first.",
      "❌ Factoring is the only way to handle 0/0. ✅ Conjugate multiplication (roots), standard limits (trig/exp) and L'Hôpital are parallel tools — choose by the expression's shape.",
    ],
    practice: [
      "Evaluate ten mixed limits: substitution, factoring, conjugates, standard forms and ∞-behaviour.",
      "Match each limit to the method used and note why direct substitution failed.",
    ],
  },
  "definite-area": {
    examNotes: [
      "Area questions: sketch first, intersections set the limits, integrate upper − lower — the drawing is graded.",
      "Definite integrals carry no +C; odd/even symmetry over symmetric intervals halves the work.",
    ],
    importantNotes: [
      "A = ∫ₐᵇ (upper − lower) dx with limits from the intersections.",
      "∫₋ₐᵃ odd = 0; ∫₋ₐᵃ even = 2∫₀ᵃ — the symmetry shortcuts.",
    ],
  },
  "numerical-roots": {
    examNotes: [
      "Bisection needs f(a)f(b) < 0 and halves the error each step; Newton–Raphson is quadratic but needs f′ ≠ 0.",
      "Newton–Raphson: x_{n+1} = xₙ − f(xₙ)/f′(xₙ) — write the formula before any iteration.",
    ],
    importantNotes: [
      "Bisection: always converges, slowly (linear halving).",
      "Newton–Raphson: fast, but fails at f′ = 0 or a bad initial guess.",
    ],
  },
  "numerical-integration": {
    examNotes: [
      "Trapezoidal: (h/2)[y₀ + 2Σmiddle + yₙ]; Simpson (n even): (h/3)[y₀ + 4Σodd + 2Σeven + yₙ] — write the coefficient pattern.",
      "Simpson is exact for cubics; trapezoidal overestimates convex curves — the two commentary lines.",
    ],
    importantNotes: [
      "Trapezoidal error O(h²); Simpson error O(h⁴) — halving h cuts error 4× vs 16×.",
      "Both need tabulated values; Simpson needs an even number of intervals.",
    ],
  },
  "statics": {
    confusion: [
      "❌ Resultant of two forces is always their sum. ✅ R = √(P²+Q²+2PQcosθ) — it ranges from |P−Q| to P+Q depending on the angle.",
      "❌ Equilibrium means no forces act. ✅ Forces balance: the resultant (and total torque) is zero — forces act, they cancel.",
    ],
    examNotes: [
      "Parallelogram law numericals: quote R = √(P²+Q²+2PQcosθ) with the angle defined.",
      "Equilibrium: ΣFx = 0 and ΣFy = 0 (or Lami's theorem for three forces) — write the conditions explicitly.",
    ],
    importantNotes: [
      "R = √(P²+Q²+2PQcosθ); limits |P−Q| ≤ R ≤ P+Q.",
      "Equilibrium of concurrent forces: two perpendicular component sums vanish.",
    ],
  },
  "dynamics": {
    examNotes: [
      "Choose the equation of motion by the unknown: v = u+at (no s), s = ut+½at² (no v), v² = u²+2as (no t).",
      "Sign convention first: pick a positive direction; g acts opposite to upward motion.",
    ],
    importantNotes: [
      "Three equations: v = u+at; s = ut+½at²; v² = u²+2as (uniform a only).",
      "v–t graph slope = acceleration; area under it = displacement.",
    ],
  },
  "inverse-circular": {
    confusion: [
      "❌ sin⁻¹(sin x) = x for all x. ✅ Only when x lies in the principal range [−π/2, π/2]; outside it, the output shifts by multiples of π.",
      "❌ tan⁻¹x + tan⁻¹y = tan⁻¹((x+y)/(1−xy)) always. ✅ Only for xy < 1; for xy > 1 add or subtract π to land in the principal range.",
    ],
  },
  "trig-equations": {
    confusion: [
      "❌ Solving sin θ = 1/2 gives only θ = 30°. ✅ That is the principal value; the general solution nπ + (−1)ⁿ(π/6) captures infinitely many.",
      "❌ Squaring both sides of a trig equation is always safe. ✅ Squaring can introduce extraneous roots — check candidates in the original equation.",
    ],
  },
  "dot-product": {
    confusion: [
      "❌ The dot product of two vectors is a vector. ✅ It is a scalar — magnitude only, no direction.",
      "❌ a·b = 0 means one vector is zero. ✅ Non-zero vectors with a·b = 0 are perpendicular — cos 90° = 0.",
    ],
    examNotes: [
      "Angle between vectors: cosθ = a·b/(|a||b|) — quote before substituting; take the inverse cosine at the end.",
      "Perpendicularity: a·b = 0 is the fastest test in 3D — use it before any angle computation.",
    ],
    practice: [
      "Compute five dot products with angles and classify acute/right/obtuse.",
      "Solve three unknown-component perpendicularity problems.",
    ],
    practiceQuestions: [
      "Find the angle between (1,2,2) and (2,−1,2) — expect cosθ = 2/9.",
      "For which λ is (2,λ,1) ⊥ (1,−2,3)?",
      "Compute the projection of (3,4,0) on (1,0,0) and interpret it.",
    ],
    importantNotes: [
      "a·b = |a||b|cosθ = a₁b₁+a₂b₂+a₃b₃ — geometric and component forms.",
      "Key uses: angle, ⊥ test, projection (a·b)/|b|, work W = F·d.",
    ],
  },
  "cross-product": {
    confusion: [
      "❌ a×b = b×a. ✅ The cross product is anti-commutative: a×b = −b×a — order matters.",
      "❌ The cross product works in 2D. ✅ It is defined only in 3D; planar problems use the scalar (z-component) analogue.",
    ],
    examNotes: [
      "Determinant expansion with the minus sign on j — write the full determinant to avoid the sign slip.",
      "|a×b| = parallelogram area; triangle area = ½|a×b| — quote the factor of ½.",
    ],
    practice: [
      "Compute five cross products via determinants and verify each is ⊥ to both factors.",
      "Find two triangle areas using ½|AB×AC|.",
    ],
    practiceQuestions: [
      "Compute i×(j+k) and interpret.",
      "Find a unit vector perpendicular to both (1,2,3) and (2,1,0).",
      "For which λ is λi + 3j − k parallel to 2i + 6j − 2k?",
    ],
    importantNotes: [
      "a×b = |a||b|sinθ n̂; anti-commutative; distributive; zero ⇔ parallel.",
      "Determinant form: i(a₂b₃−a₃b₂) − j(a₁b₃−a₃b₁) + k(a₁b₂−a₂b₁).",
    ],
  },
  "triple-products": {
    confusion: [
      "❌ a×(b×c) = (a×b)×c. ✅ The vector triple product is NOT associative — BAC–CAB: a×(b×c) = (a·c)b − (a·b)c.",
    ],
  },
  "vector-applications": {
    confusion: [
      "❌ Work is a vector quantity. ✅ Work is scalar — the dot product F·d has magnitude only.",
      "❌ Torque r×F equals F×r. ✅ Cross products anti-commute — r×F = −F×r; the rotation direction flips.",
    ],
  },
};
