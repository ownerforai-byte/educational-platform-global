// Optional-field content — class-12 mathematics: 3D geometry, vector algebra;
// class-11 mathematics: analytic geometry, computational methods, vectors.
// Fills only EMPTY/missing fields.

export const RECORDS = {
  "class-12/mathematics/three-dimensional-geometry/01-direction-cosines-and-direction-ratios-of-a-line": {
    importantConcepts: [
      "Direction cosines: l, m, n are the cosines of the angles the line makes with the x, y, z axes — three angles, three numbers. Example: a line equally inclined to all axes (body diagonal) has l = m = n = 1/√3, each angle 54.7°.",
      "The identity l² + m² + n² = 1: direction cosines live on the unit sphere — any two determine the third up to sign. Example: l = 1/2, m = 1/2 gives n = ±√(1 − ½) = ±1/√2.",
      "Direction ratios are proportional, not equal: (a, b, c) as ratios convert to cosines by dividing by √(a² + b² + c²). Example: (2, 3, 6) gives l = 2/7, m = 3/7, n = 6/7 since √(4+9+36) = 7.",
      "A line has TWO direction conventions: (l, m, n) and (−l, −m, −n) describe the same line — orientation is a choice, the line is not. Example: the angles 60°, 60°, 45°-line is equally described by their supplements' cosines negated.",
    ],
    examShortTricks: [
      "Convert ratios to cosines in one step: divide each by √(a² + b² + c²) — verify with l² + m² + n² = 1; a mismatch means the arithmetic slipped.",
      "Parallel lines share direction cosines; perpendicular lines satisfy l₁l₂ + m₁m₂ + n₁n₂ = 0 — the dot product in cosine clothing.",
    ],
    importantStatements: [
      "The direction cosines of a line are the cosines of the angles it makes with the positive directions of the coordinate axes, and they satisfy l² + m² + n² = 1.",
      "Direction ratios are any triple of numbers proportional to the direction cosines.",
    ],
  },
  "class-12/mathematics/three-dimensional-geometry/02-equation-of-a-line-in-space-standard-and-general-form": {
    importantConcepts: [
      "Vector form: r = a + λb — position a point on the line by stepping from a fixed point a along direction b. Example: through (1, 2, 3) along (2, −1, 4): r = i + 2j + 3k + λ(2i − j + 4k).",
      "Cartesian form: (x − x₁)/a = (y − y₁)/b = (z − z₁)/c — each coordinate's offset divided by its direction component equals the same parameter. Example: (x−1)/2 = (y−2)/(−1) = (z−3)/4.",
      "Line through two points: direction b = P₂ − P₁, anchor P₁ — subtract, then write the standard form. Example: through (1,2,3) and (3,1,7): direction (2,−1,4), same line as above.",
      "General form: two plane equations simultaneously — a line is the intersection of two non-parallel planes. Example: x + y = 3 and y + z = 5 intersect in a line; converting to standard form needs a point and a cross-product direction.",
    ],
    importantStatements: [
      "The vector equation of a line passing through a point with position vector a and parallel to vector b is r = a + λb, where λ is a scalar parameter.",
      "In Cartesian form each coordinate of a point on the line is an affine function of the same parameter.",
    ],
  },
  "class-12/mathematics/three-dimensional-geometry/03-equation-of-a-plane-normal-form-general-form": {
    importantConcepts: [
      "Normal form: r·n̂ = d — every point of the plane has the same projection onto the unit normal. Example: the plane 2x + 3y − z = 6 has n̂ = (2,3,−1)/√14 and d = 6/√14.",
      "General form: ax + by + cz + d = 0 with (a, b, c) the normal's direction — the coefficients ARE the normal vector. Example: x − 2y + 2z = 5 has normal (1, −2, 2), magnitude 3.",
      "Plane through a point with a given normal: r·(r₀'s coefficients) = n·r₀ — substitute the point to fix the constant. Example: through (1, 0, 2) with normal (1, −2, 2): x − 2y + 2z = 5 since 1 + 4 = 5.",
      "Plane through three points: find two in-plane vectors, cross them for the normal, then substitute a point. Example: points (1,0,0), (0,1,0), (0,0,1) give normal (1,1,1) and plane x + y + z = 1.",
    ],
    importantStatements: [
      "A plane is determined by a point in it and a nonzero vector perpendicular to it, its normal.",
      "In the general equation ax + by + cz + d = 0, the coefficients a, b, c are direction ratios of the normal to the plane.",
    ],
  },
  "class-12/mathematics/three-dimensional-geometry/04-angle-between-two-lines-two-planes-and-a-line-and-a-plane": {
    importantConcepts: [
      "Lines via direction cosines: cos θ = |b₁·b₂|/(|b₁||b₂|) — the acute angle between direction vectors. Example: directions (1,1,1) and (1,−1,0): cos θ = 0/√3·√2 = 0, so θ = 90° — perpendicular.",
      "Planes via normals: cos θ = |n₁·n₂|/(|n₁||n₂|) — the angle between normals equals the angle between planes (or its supplement). Example: planes x + y + z = 1 and x = 0: cos θ = 1/√3, θ ≈ 54.7°.",
      "Line and plane: sin θ = |b·n|/(|b||n|) — the SINE appears because the line's angle to the plane complements its angle to the normal. Example: line along (1,1,1), plane x + y + z = 3: sin θ = 3/(√3·√3) = 1, θ = 90° — the line is perpendicular to the plane.",
      "Parallel and perpendicular: lines parallel ⇔ direction vectors proportional; line ⟂ plane ⇔ b parallel n; planes parallel ⇔ normals proportional. Example: plane 2x + 4y + 6z = 7 parallels x + 2y + 3z = 5 (normals proportional).",
    ],
    importantStatements: [
      "The angle between two lines is the angle between their direction vectors, taken as acute.",
      "The angle between a line and a plane is the complement of the angle between the line and the plane's normal.",
    ],
  },
  "class-12/mathematics/three-dimensional-geometry/05-distance-of-a-point-from-a-plane-and-line": {
    importantConcepts: [
      "Point-to-plane: d = |ax₁ + by₁ + cz₁ + d|/√(a² + b² + c²) — substitute the point, divide by the normal's length. Example: distance from (1, 2, 3) to 2x + 3y − z + 4 = 0: |2 + 6 − 3 + 4|/√14 = 9/√14 ≈ 2.4.",
      "Point-to-line (vector): d = |(r₀ − a) × b|/|b| — the cross product's magnitude IS the perpendicular offset. Example: point (1,0,0), line through origin along (1,1,1): d = |i × (i+j+k)|/√3 = |j − k|/√3 = √2/√3 ≈ 0.82.",
      "Signed distance: without the absolute value, the expression's sign tells which side of the plane the point lies — useful for half-plane tests. Example: 2(1) + 3(2) − (3) + 4 = 9 > 0 puts the point on the positive side.",
      "Origin distance shortcut: |d|/√(a² + b² + c²) for the plane ax + by + cz + d = 0 with the point being the origin. Example: x + 2y + 2z − 9 = 0 sits 9/3 = 3 units from the origin.",
    ],
    examShortTricks: [
      "Point-to-plane is ONE substitution divided by one square root — write |ax₁+by₁+cz₁+d|/√(a²+b²+c²) before computing anything; the formula does the work.",
      "Point-to-line needs the cross product, never the dot product: |(r₀ − a) × b|/|b| — a dot product would measure the ALONG-line component instead.",
    ],
    importantStatements: [
      "The distance from a point to a plane is the length of the perpendicular from the point to the plane, obtained by substituting the point into the normalised plane equation.",
      "The distance from a point to a line in space equals the magnitude of the cross product of the line's direction with the vector from a line point to the given point, divided by the magnitude of the direction vector.",
    ],
  },
  "class-12/mathematics/vector-algebra/01-scalar-and-vector-quantities-types-of-vectors": {
    importantConcepts: [
      "Scalar vs vector: scalars carry magnitude only (mass 5 kg, time 3 s); vectors carry magnitude and direction (velocity 5 m/s north). Example: speed is a scalar, velocity a vector — the direction is the whole difference.",
      "Types by relation: equal vectors (same magnitude AND direction), negative vectors (same magnitude, opposite), collinear (parallel to one line), coplanar (in one plane). Example: i + j and 2i + 2j are collinear but not equal.",
      "Unit vector: magnitude 1 marking pure direction, written â = a/|a| — every vector is magnitude times direction. Example: (3, 4) → â = (3/5, 4/5), |â| = 1.",
      "Zero vector: magnitude 0, arbitrary direction — the only vector equal to its negative and the additive identity. Example: displacing 0 m leaves position unchanged regardless of 'direction'.",
    ],
    examShortTricks: [
      "Unit vector = vector over its magnitude: â = a/|a| — compute |a| first (√(sum of squares)), then divide each component; never quote a direction with a nonzero-magnitude vector.",
      "Position vector ≠ the point: r = OP is the vector FROM the origin — the point (3, −1, 2) has position vector 3i − j + 2k, and |r| = √14 is its distance from the origin.",
    ],
    importantStatements: [
      "A vector quantity possesses both magnitude and direction, while a scalar quantity possesses magnitude only.",
      "A unit vector has unit magnitude and specifies direction alone; any vector equals the product of its magnitude and its unit vector.",
    ],
  },
  "class-12/mathematics/vector-algebra/02-addition-subtraction-and-scalar-multiplication-of-vectors": {
    importantConcepts: [
      "Triangle law: place a's tail at b's head; the sum runs from the first tail to the last head. Example: 3 km east + 4 km north = 5 km at 53° — the resultant's magnitude by Pythagoras.",
      "Parallelogram law: from a common tail, the diagonal of the parallelogram formed by a and b is a + b — same result, different construction. Example: forces 3 N and 4 N at 90° give 5 N along the diagonal.",
      "Subtraction as addition of the negative: a − b = a + (−b) — the vector from b's head to a's head when drawn tail-to-tail. Example: displacement minus wind drift gives ground track.",
      "Scalar multiplication: ka scales the magnitude and keeps or reverses direction (k < 0) — collinearity's algebraic test. Example: 2(i + j) doubles the vector; −½(i + j) halves and reverses it, all three collinear.",
    ],
    importantStatements: [
      "Vector addition obeys the triangle and parallelogram laws and is commutative and associative.",
      "Multiplying a vector by a negative scalar reverses its direction while scaling its magnitude.",
    ],
  },
  "class-12/mathematics/vector-algebra/03-dot-product-scalar-product-and-its-applications": {
    importantConcepts: [
      "Definition: a·b = |a||b|cos θ — a scalar, positive for acute angles, zero for perpendicular, negative for obtuse. Example: (1,0)·(1,1) = 1·1·cos45° = 1/√2 ≈ 0.707.",
      "Component form: a·b = a₁b₁ + a₂b₂ + a₃b₃ — multiply pairwise, add; the angle follows from cos θ = a·b/(|a||b|). Example: (1,2,3)·(−1,0,2) = −1 + 0 + 6 = 5.",
      "Work done: W = F·d — the force's component ALONG the displacement times the displacement. Example: 10 N at 60° to a 2 m displacement: W = 10·2·cos60° = 10 J; perpendicular forces do no work.",
      "Projection: the scalar component of a along b is (a·b)/|b| — how much of a points along b. Example: (1,2,3) projected on (0,0,1) is 3 — the z-component, as the formula confirms.",
    ],
    examShortTricks: [
      "Perpendicularity test: a·b = 0 — one multiplication checks orthogonality faster than any angle computation; the zero-vector case needs a separate glance.",
      "Angle from dot product: cos θ = (a·b)/(|a||b|) — compute both magnitudes once, then one division; quote θ in degrees with the acute convention.",
    ],
    importantStatements: [
      "The scalar product of two vectors equals the product of their magnitudes and the cosine of the angle between them.",
      "Two nonzero vectors are perpendicular exactly when their scalar product is zero.",
    ],
  },
  "class-12/mathematics/vector-algebra/04-cross-product-vector-product-and-its-applications": {
    importantConcepts: [
      "Definition: a × b is a VECTOR of magnitude |a||b|sin θ, perpendicular to both, oriented by the right-hand rule — order matters: b × a = −(a × b). Example: i × j = k, j × i = −k.",
      "Component formula: a × b = determinant |i j k; a₁ a₂ a₃; b₁ b₂ b₃| — expand along the top row. Example: (1,2,3) × (4,5,6) = (2·6−3·5, 3·4−1·6, 1·5−2·4) = (−3, 6, −3).",
      "Area applications: |a × b| = area of the parallelogram with sides a, b (half of it for the triangle) — geometry from algebra. Example: sides (1,0,0) and (0,2,0): |i × 2j| = 2, the rectangle's area.",
      "Torque and moment: τ = r × F — the turning effect about a pivot; the lever arm lives in the cross product. Example: 10 N at the end of a 0.5 m wrench at 90°: τ = 5 N·m along the bolt's axis.",
    ],
    examShortTricks: [
      "Parallel test: a × b = 0 ⇔ sin θ = 0 ⇔ collinear vectors — the cross product's zero is the collinearity certificate, just as the dot product's zero certifies perpendicularity.",
      "Determinant expansion: i-component = a₂b₃ − a₃b₂, j = a₃b₁ − a₁b₃, k = a₁b₂ − a₂b₁ — memorise the three 2×2 minors; sign slips on the j-component are the classic error.",
    ],
    importantStatements: [
      "The vector product of two vectors is a vector perpendicular to both, with magnitude equal to the product of the magnitudes and the sine of the angle between them.",
      "The magnitude of the vector product of two vectors equals the area of the parallelogram whose adjacent sides are those vectors.",
    ],
  },
  "class-12/mathematics/vector-algebra/05-scalar-and-vector-triple-products": {
    importantConcepts: [
      "Scalar triple product: [a b c] = a·(b × c) — a scalar equal to the signed volume of the parallelepiped with edges a, b, c. Example: unit orthogonal edges i, j, k give [i j k] = 1, the unit cube's volume.",
      "Coplanarity test: [a b c] = 0 ⇔ the three vectors lie in one plane — volume zero means flat. Example: (1,0,0), (0,1,0), (2,3,0) all have z = 0, so their triple product is 0 — coplanar.",
      "Determinant form: [a b c] = the 3×3 determinant of the components — one expansion replaces two products. Example: det[[1,2,3],[0,1,4],[1,0,5]] = 1(5−0) − 2(0−4) + 3(0−1) = 5 + 8 − 3 = 10.",
      "Vector triple product: a × (b × c) = (a·c)b − (a·b)c — the 'BAC-CAB' rule; note it is NOT associative, so the brackets matter. Example: a × (b × c) ≠ (a × b) × c in general — the two results point in different planes.",
    ],
    importantStatements: [
      "The scalar triple product a·(b × c) gives the volume of the parallelepiped whose coterminous edges are a, b and c, and vanishes exactly when the three vectors are coplanar.",
      "The vector triple product satisfies a × (b × c) = (a·c)b − (a·b)c and is not associative.",
    ],
  },
  "class-12/mathematics/vector-algebra/06-applications-work-torque-angular-momentum": {
    importantConcepts: [
      "Work as a dot product: W = F·d = Fd cos θ — only the force component along the displacement works. Example: 20 N at 60° over 3 m: W = 20·3·0.5 = 30 J; a purely vertical force on horizontal motion does zero work.",
      "Torque as a cross product: τ = r × F — magnitude rF sin θ, direction along the rotation axis by the right-hand rule. Example: 15 N on a 0.4 m spanner at 90°: τ = 6 N·m; at 30° only 3 N·m — the sin θ penalises awkward angles.",
      "Angular momentum: L = r × p — the rotational analogue of linear momentum, conserved when torque is absent. Example: a planet's L about the Sun is constant, so equal areas are swept in equal times — Kepler's second law as a vector theorem.",
      "Power in rotation: P = τ·ω — torque dotted with angular velocity; the mechanical triplet F/τ/L mirrors the electrical V/I/Q structure. Example: an engine delivering 100 N·m at 50 rad/s outputs 5 kW.",
    ],
    importantStatements: [
      "The work done by a constant force over a displacement is the scalar product of the force and the displacement vectors.",
      "The torque of a force about a point is the cross product of the position vector of the point of application with the force vector.",
    ],
  },
  "class-11/mathematics/analytic-geometry/01-straight-line-length-of-perpendicular-from-a-given-point-to-a-given-line-bisectors-of-the-angles": {
    importantConcepts: [
      "Perpendicular distance: d = |ax₁ + by₁ + c|/√(a² + b²) — substitute the point into the normalised line equation. Example: distance from (3, 4) to 3x + 4y + 5 = 0: |9 + 16 + 5|/5 = 6 units.",
      "Distance sign tells the side: without the absolute value, positive and negative values mark the two half-planes — the algebra behind half-plane tests. Example: origin gives +5/5 = +1, so (3,4) and origin... verify by substitution: 3(0)+4(0)+5 = +5 > 0 — same side.",
      "Angle bisectors: the two lines equidistant from ax + by + c = 0 and a′x + b′y + c′ = 0 are (ax+by+c)/√(a²+b²) = ±(a′x+b′y+c′)/√(a′²+b′²) — one sign for each bisector. Example: the two signs give the internal and external bisectors.",
      "Choosing the bisector: substitute a test point (like the origin) to see which equation carries the interior — the bisector through the region where the signed distances agree is the internal one. Example: with both constants positive near the interior, the '+' equation is the internal bisector.",
    ],
    importantStatements: [
      "The length of the perpendicular from a point to a line is the absolute value of the line equation evaluated at the point, divided by the square root of the sum of the squares of the coefficients of x and y.",
      "The equations of the bisectors of the angles between two lines are obtained by equating the perpendicular distances from a point to the two lines, with equal and opposite signs.",
    ],
  },
  "class-11/mathematics/analytic-geometry/02-pair-of-straight-lines-general-equation-of-second-degree-in-x-and-y-condition-for-representing-a": {
    importantConcepts: [
      "General second-degree equation: ax² + 2hxy + by² + 2gx + 2fy + c = 0 represents a pair of lines when its discriminant condition abc + 2fgh − af² − bg² − ch² = 0 holds. Example: x² − y² = 0 factors as (x+y)(x−y) — two lines through the origin.",
      "Factoring test: a homogeneous second-degree equation ax² + 2hxy + by² = 0 always factors into two lines through the origin — solve for the slope ratio. Example: x² − 3xy + 2y² = 0 gives (x − y)(x − 2y) = 0: slopes 1 and 2.",
      "Angle between the pair: tan θ = 2√(h² − ab)/(a + b) — the angle lives in the quadratic's coefficients; perpendicularity needs a + b = 0. Example: x² − y² = 0 has a + b = 0, so the lines are perpendicular.",
      "Point of intersection: for a non-homogeneous pair, solve the two factor lines simultaneously; for the homogeneous case it is always the origin. Example: x² − y² + x + y = 0 factors (x+y)(x−y) + (x+y) = (x+y)(x−y+1) — lines meet at (−½, ½).",
    ],
    importantStatements: [
      "The general second-degree equation in x and y represents a pair of straight lines when the expression factors into two linear factors in x and y.",
      "For a homogeneous equation of second degree, the two component lines always pass through the origin.",
    ],
  },
  "class-11/mathematics/calculus/07-the-definite-integral-the-definite-integral-as-an-area-under-the-given-curve-area-between-two-cu": {
    importantConcepts: [
      "Definite integral as area: ∫ₐᵇ f(x)dx sums signed rectangles — positive above the axis, negative below. Example: ∫₀²x²dx = 8/3 square units under the parabola.",
      "Area between curves: integrate (upper − lower) between the intersection points — the vertical gap is the integrand. Example: between y² = x and x = 2 (as functions of y): ∫(2 − y²)dy from −√2 to √2 = 8√2/3.",
      "Split at sign changes: geometric area needs |f| — find the zeros, integrate the positive and negative lobes separately, add magnitudes. Example: |x| on [−1, 1] gives area 1, while the integral alone gives 0.",
      "Curves crossing mid-interval: when upper and lower swap, split the integral at each crossing — one setup per region. Example: y = x and y = x² cross at 0 and 1; on (0,1) the line is upper, and the area is 1/6.",
    ],
    examShortTricks: [
      "Intersections first: solve f = g before integrating — the crossing points are the limits, and integrating beyond them flips which curve is upper.",
      "Symmetry halves the work: even functions double the [0, a] piece; odd functions over symmetric limits integrate to zero — check parity before any antiderivative.",
    ],
    importantStatements: [
      "The definite integral of a non-negative function over an interval equals the area of the region bounded by its graph, the x-axis and the vertical lines at the endpoints.",
      "The area between two curves is the integral of the difference of the upper and lower functions over the interval between their intersection points.",
    ],
  },
  "class-11/mathematics/computational-methods-or-mechanics/01-numerical-computation-roots-of-algebraic-and-transcendental-equations-bisection-and-newton-raphs": {
    importantConcepts: [
      "Bisection method: if f is continuous and f(a)·f(b) < 0, a root lies in (a, b); halve the interval, keep the sign-changing half, repeat — guaranteed convergence, halving the error each step. Example: x³ − x − 1 on [1, 2]: f(1) = −1, f(2) = 5; midpoint 1.5 gives f = 0.875 > 0, so root lies in (1, 1.5).",
      "Newton–Raphson: xₙ₊₁ = xₙ − f(xₙ)/f′(xₙ) — slide down the tangent to the axis; quadratic convergence near a simple root. Example: √2 via f = x² − 2 from x₀ = 1: 1.5, 1.4167, 1.4142 — three steps to six digits.",
      "Transcendental equations: no algebraic solution exists for x = cos x or eˣ = 3x — numerical methods are the ONLY route. Example: x = cos x converges by iteration xₙ₊₁ = cos xₙ to ≈ 0.739.",
      "Error control: bisection's error bound is (b − a)/2ⁿ after n steps; Newton's error squares near the root — compare budgets before choosing. Example: to reach 10⁻⁶ on [1, 2], bisection needs ~20 steps; Newton needs ~4 from a good start.",
    ],
    importantStatements: [
      "The bisection method halves an interval known to contain a root, guaranteeing convergence for any continuous function with opposite signs at the endpoints.",
      "The Newton–Raphson iteration replaces the function near the current estimate by its tangent line and uses the tangent's zero as the next estimate.",
    ],
  },
  "class-11/mathematics/computational-methods-or-mechanics/02-numerical-integration-trapezoidal-rule-and-simpson-s-rule": {
    importantConcepts: [
      "Trapezoidal rule: approximate each strip by a trapezium — ∫ ≈ h/2 [y₀ + 2(y₁ + … + y_{n−1}) + y_n], error O(h²). Example: ∫₀¹x²dx with h = 0.5: 0.25/2[0 + 2(0.25) + 1] = 0.375 against the true 1/3.",
      "Simpson's rule: fit parabolas through pairs of strips — ∫ ≈ h/3 [y₀ + 4(odd y's) + 2(even interior y's) + y_n], error O(h⁴). Example: same integral, h = 0.25 with n = 4: (0.25/3)[0 + 4(0.0625 + 0.5625) + 2(0.25) + 1] = 0.3333 — exact for quadratics.",
      "When to choose which: Simpson needs an EVEN number of strips and smooth integrands; trapezoidal works for any n and any continuous f. Example: tabulated data at 5 points (4 strips) suits Simpson; 6 points suit trapezoidal only... no — 6 points = 5 strips, odd, so trapezoidal.",
      "Error intuition: trapezoidal overestimates convex functions (chords cut above the curve); Simpson is exact for cubics — the accuracy jump is the parabola's gain. Example: ∫x³ from 0 to 1: Simpson gives exactly 0.25 despite fitting parabolas.",
    ],
    importantStatements: [
      "The trapezoidal rule approximates the area under a curve by summing the areas of trapezia formed on equal subintervals.",
      "Simpson's rule approximates the integrand by parabolic arcs and is exact for polynomials of degree at most three.",
    ],
  },
  "class-11/mathematics/computational-methods-or-mechanics/03-mechanics-optional-statics-forces-and-resultant-forces-parallelogram-law-of-forces-composition-a": {
    importantConcepts: [
      "Parallelogram law: two forces from a common point have a resultant along the diagonal, magnitude R = √(P² + Q² + 2PQ cos θ). Example: 3 N and 4 N at 90°: R = 5 N; at 60°: R = √(9 + 16 + 12) = √37 ≈ 6.08 N.",
      "Equilibrium: three concurrent forces in equilibrium satisfy Lami's theorem P/sin α = Q/sin β = R/sin γ — each force over the sine of the angle between the other two. Example: a 100 N lamp on two strings at 120° to each other carries 100 N in each string... verify: symmetric case gives each T = W/(2cos30°) ≈ 57.7 N.",
      "Resolution: split any force into perpendicular components F cos θ and F sin θ — components add independently. Example: 50 N at 37°: (40, 30) N — the 3-4-5 triangle in force form.",
      "Moment of a force: M = F × perpendicular distance — the turning tendency; a force through the pivot has zero moment. Example: 20 N at the edge of a 0.5 m door: M = 10 N·m about the hinge.",
    ],
    importantStatements: [
      "If two forces acting at a point are represented in magnitude and direction by the adjacent sides of a parallelogram, their resultant is represented by the diagonal through that point.",
      "When three concurrent forces keep a particle in equilibrium, each force is proportional to the sine of the angle between the other two.",
    ],
  },
  "class-11/mathematics/computational-methods-or-mechanics/04-mechanics-optional-dynamics-motion-of-particle-in-a-straight-line-motion-with-uniform-accelerati": {
    importantConcepts: [
      "The four equations of uniform acceleration: v = u + at, s = ut + ½at², v² = u² + 2as, s = (u+v)t/2 — pick the one omitting the quantity you neither know nor need. Example: braking from 20 m/s over 50 m: v² = u² + 2as gives a = −4 m/s².",
      "Displacement vs distance: displacement is net change (signed), distance is path length — for reversing motion they differ. Example: a ball thrown up at 20 m/s returns in 4 s: displacement 0, distance 40 m.",
      "Free fall: a = g = 9.8 m/s² downward, independent of mass — Galileo's result embedded in the same equations. Example: dropped from rest, 3 s of fall covers ½(9.8)(9) = 44.1 m.",
      "Velocity–time graph: slope is acceleration, area is displacement — the graph solves problems the algebra obscures. Example: a trapezium v–t profile (accelerate, cruise, brake) has displacement equal to its area.",
    ],
    importantStatements: [
      "For motion with uniform acceleration, the velocity changes linearly with time and the displacement changes quadratically.",
      "The area under a velocity–time graph represents the displacement of the particle.",
    ],
  },
  "class-11/mathematics/vectors/02-dot-product-of-two-vectors": {
    importantConcepts: [
      "Definition and reading: a·b = |a||b|cos θ is a SCALAR — positive when the angle is acute, zero when perpendicular, negative when obtuse; the sign alone classifies the angle. Example: (1,2)·(2,−1) = 0 — perpendicular at a glance.",
      "Component formula: a·b = a₁b₁ + a₂b₂ — multiply pairwise, add; the definition and the formula are equivalent. Example: (3,4)·(1,−2) = 3 − 8 = −5, an obtuse angle since negative.",
      "Geometric meaning: a·b = |a| × (projection of b on a) — the product of one magnitude and the other's shadow. Example: |(3,4)| = 5 and b's projection = −1, so a·b = −5.",
      "Applications: work W = F·d, perpendicularity tests, and cos θ = a·b/(|a||b|) for angles — one product, three uses. Example: cos θ between (1,0) and (1,1): 1/(1·√2) = 1/√2, θ = 45°.",
    ],
  },
  "class-11/mathematics/vectors/03-cross-product-of-two-vectors": {
    importantConcepts: [
      "Definition: a × b is a vector, magnitude |a||b|sin θ, perpendicular to both by the right-hand rule — the antisymmetric partner of the dot product. Example: i × j = k while j × i = −k: swapping order flips the sign.",
      "Component formula: expand the determinant |i j k; a₁ a₂ a₃; b₁ b₂ b₃| — the three 2×2 minors give the components. Example: (2,3,1) × (1,2,3) = (3·3−1·2, 1·1−2·3, 2·2−3·1) = (7, −5, 1).",
      "Geometric meaning: |a × b| = area of the parallelogram spanned by a and b — the cross product measures spanned area. Example: (3,0) × (0,4) has magnitude 12, the rectangle's area.",
      "Area and perpendicularity uses: triangle area = ½|AB × AC|, and a × b = 0 certifies collinearity — the two workhorse facts. Example: A(0,0), B(4,0), C(0,3): ½|i·12| = 6, matching ½·4·3.",
    ],
  },
};

export const ALIASES = {
  "class-12/mathematics/three-dimensional-geometry/01-direction-cosines-ratios": "class-12/mathematics/three-dimensional-geometry/01-direction-cosines-and-direction-ratios-of-a-line",
  "class-12/mathematics/three-dimensional-geometry/02-equation-line-space": "class-12/mathematics/three-dimensional-geometry/02-equation-of-a-line-in-space-standard-and-general-form",
  "class-12/mathematics/three-dimensional-geometry/03-equation-plane": "class-12/mathematics/three-dimensional-geometry/03-equation-of-a-plane-normal-form-general-form",
  "class-12/mathematics/three-dimensional-geometry/04-angle-lines-planes": "class-12/mathematics/three-dimensional-geometry/04-angle-between-two-lines-two-planes-and-a-line-and-a-plane",
  "class-12/mathematics/three-dimensional-geometry/05-distance-point-plane": "class-12/mathematics/three-dimensional-geometry/05-distance-of-a-point-from-a-plane-and-line",
  "class-12/mathematics/vector-algebra/01-vector-quantities-types": "class-12/mathematics/vector-algebra/01-scalar-and-vector-quantities-types-of-vectors",
  "class-12/mathematics/vector-algebra/02-vector-addition-subtraction": "class-12/mathematics/vector-algebra/02-addition-subtraction-and-scalar-multiplication-of-vectors",
  "class-12/mathematics/vector-algebra/03-dot-product-applications": "class-12/mathematics/vector-algebra/03-dot-product-scalar-product-and-its-applications",
  "class-12/mathematics/vector-algebra/04-cross-product-applications": "class-12/mathematics/vector-algebra/04-cross-product-vector-product-and-its-applications",
  "class-12/mathematics/vector-algebra/05-triple-products": "class-12/mathematics/vector-algebra/05-scalar-and-vector-triple-products",
};
