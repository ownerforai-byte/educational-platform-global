import type { UnitDepth } from "./mindmap-depth";

/** Depth for the class-12 maths packs in unit-concepts-c12-maths-b.tsx. */
export const C12_MATHS_B_DEPTH: Record<string, UnitDepth> = {
  "differential-equations": {
    unitFacts: [
      "Order = highest derivative present; degree = its exponent when the equation is polynomial in derivatives.",
      "The number of arbitrary constants to eliminate equals the order of the resulting differential equation.",
    ],
    unitEdgeCases: [
      "Degree is undefined for equations with transcendental derivative terms like sin(dy/dx) or e^(dy/dx).",
      "A homogeneous equation becomes separable only after substituting y = vx, not before.",
    ],
    unitExamAsked: [
      "NEB: 'Form the differential equation of y = A·cos x + B·sin x.' (d²y/dx² + y = 0)",
      "CEE: 'Solve dy/dx + y/x = x².' (y = x³/4 + C/x)",
    ],
    unitCommonMistakes: [
      "Adding C twice after integrating both sides of a separable equation.",
      "Mixing the order and degree of an equation.",
    ],
    leaves: {
      "c12m-de-b1l1": {
        keyFacts: ["Order of d²y/dx² + (dy/dx)³ = 0 is 2; degree is 1 because the highest derivative (2nd) has power 1."],
        edgeCases: ["The degree of (d²y/dx²)² + dy/dx = 0 is 2, not 3: only the highest derivative's power counts."],
        examAsked: ["NEB: 'Find order and degree of (dy/dx)² + sin(dy/dx) = 0.' (order 1, degree undefined)"],
        commonMistakes: ["Reading degree from the wrong (lower) derivative."],
      },
      "c12m-de-b1l2": {
        keyFacts: ["n constants need n differentiations to eliminate."],
        edgeCases: ["If constants are constrained (e.g. A² + B² = 1) fewer differentiations may suffice."],
        examAsked: ["CEE: 'Form the DE of y = ax² + bx by eliminating a, b.' (order 2)"],
        commonMistakes: ["Eliminating one constant but forgetting the other."],
      },
      "c12m-de-b2l1": {
        keyFacts: ["Separable: gather y-terms with dy and x-terms with dx, then integrate.", "Homogeneous: substitute y = vx so dy/dx = v + x·dv/dx."],
        edgeCases: ["After substitution, the v-terms must cancel completely in a homogeneous equation: if not, it wasn't homogeneous."],
        examAsked: ["NEB: 'Solve x·dy/dx = y (separable).' (y = Cx)", "CEE: 'Solve dy/dx = (x + y)/x.' (y = x·ln|x| + Cx)"],
        commonMistakes: ["Forgetting to replace dx properly after y = vx."],
      },
      "c12m-de-b2l2": {
        keyFacts: ["For dy/dx + Py = Q, IF = e^∫P dx, then y·IF = ∫Q·IF dx + C."],
        edgeCases: ["If P is negative, the IF is still e^∫P (a positive exponential): don't drop the sign."],
        examAsked: ["NEB: 'Solve dy/dx + 2y = 4.' (y = 2 + Ce^(−2x))"],
        commonMistakes: ["Multiplying only the y-term by the IF instead of the whole equation."],
      },
    },
  },

  "vector-algebra": {
    unitFacts: [
      "Dot product gives a scalar (|A||B|cosθ); cross product gives a vector (|A||B|sinθ, perpendicular by the right-hand rule).",
      "Scalar triple product = volume of the parallelepiped; zero means coplanar.",
    ],
    unitEdgeCases: [
      "A⃗·B⃗ = 0 means perpendicular; A⃗×B⃗ = 0 means parallel: the two products test the opposite relations.",
      "The cross product is not commutative: A⃗×B⃗ = −(B⃗×A⃗).",
    ],
    unitExamAsked: [
      "NEB: 'Find the unit vector in the direction of A⃗ = 2i − j + 2k.' ((2i − j + 2k)/3)",
      "CEE: 'Show that A⃗ = i + 2j and B⃗ = 2i − j are perpendicular.'",
    ],
    unitCommonMistakes: [
      "Writing the dot product as a vector (it is a scalar).",
      "Dropping the sign in |A⃗×B⃗| (magnitudes are non-negative).",
    ],
    leaves: {
      "c12m-va-b1l1": {
        keyFacts: ["A⃗·B⃗ = a₁b₁ + a₂b₂ + a₃b₃ = |A||B|cosθ."],
        edgeCases: ["For a unit vector, A⃗·B̂ is the projection length of A⃗ along B̂ (can be negative)."],
        examAsked: ["NEB: 'Find the angle between i + j and j + k.' (60°)", "CEE: 'Work done by F⃗ = 2i + 3j moving through s⃗ = i − j?' (−1 unit)"],
        commonMistakes: ["Forgetting that a negative dot product means an obtuse angle."],
      },
      "c12m-va-b1l2": {
        keyFacts: ["A⃗×B⃗ is perpendicular to both, with magnitude |A||B|sinθ = area of the parallelogram."],
        edgeCases: ["i×j = k, j×k = i, k×i = j, but j×i = −k: order matters."],
        examAsked: ["NEB: 'Find a unit vector perpendicular to both i + j and j + k.' ((i − j + k)/√3)"],
        commonMistakes: ["Treating A⃗×B⃗ as commutative."],
      },
      "c12m-va-b2l1": {
        keyFacts: ["[A B C] = A⃗·(B⃗×C⃗): a scalar equal to ± the parallelepiped volume."],
        edgeCases: ["Sign changes with the cyclic order: [A B C] = [B C A] = [C A B] but swaps give the negative."],
        examAsked: ["NEB: 'Show that i+2j, 2i+k and 3i+2j+k are coplanar.' (triple product = 0)"],
        commonMistakes: ["Ignoring the sign of the triple product when asked for the volume."],
      },
      "c12m-va-b2l2": {
        keyFacts: ["Area = |A⃗×B⃗| for a parallelogram; diagonal-based area for a triangle = ½|d₁×d₂|."],
        edgeCases: ["A quadrilateral's area is not simply |A⃗×B⃗| for its sides: split it into triangles."],
        examAsked: ["CEE: 'Area of parallelogram with adjacent sides i + j and j + k?' (√3)"],
        commonMistakes: ["Using the dot product for area (it gives a scalar not a vector, and the wrong value)."],
      },
    },
  },

  "three-dimensional-geometry": {
    unitFacts: [
      "Direction cosines satisfy l² + m² + n² = 1; direction ratios are any proportional triple.",
      "A line needs a point + direction; a plane needs a point + normal.",
    ],
    unitEdgeCases: [
      "The angle between a LINE and a PLANE uses sinθ (the line and the normal are complementary), not cosθ.",
      "Two planes with parallel normals are parallel; with n₁·n₂ = 0 they are perpendicular.",
    ],
    unitExamAsked: [
      "NEB: 'Find the shortest distance between two skew lines.'",
      "CEE: 'Find the angle between the planes x + y + z = 1 and x − y + z = 1.' (≈ 70.5°)",
    ],
    unitCommonMistakes: [
      "Using the normal's direction for a line's direction (a plane's normal is perpendicular to the plane, not the line in it).",
      "Forgetting the absolute value in distance formulas.",
    ],
    leaves: {
      "c12m-3d-b1l1": {
        keyFacts: ["Direction ratios (a, b, c) normalise to cosines by dividing by √(a²+b²+c²)."],
        edgeCases: ["A line has two opposite direction-cosine sets (both satisfy l²+m²+n²=1): direction can be reversed."],
        examAsked: ["NEB: 'Find direction cosines of (2, −1, 2).' ((2, −1, 2)/3)"],
        commonMistakes: ["Leaving direction ratios unnormalised and calling them cosines."],
      },
      "c12m-3d-b1l2": {
        keyFacts: ["Symmetric form (x − x₁)/a = (y − y₁)/b = (z − z₁)/c uses a point and direction ratios."],
        edgeCases: ["If a direction ratio is 0 you cannot write it as a fraction denominator: handle it as a separate equation."],
        examAsked: ["CEE: 'Line through (2, 1, 0) and (3, 4, 5)?' ((x−2)/1 = (y−1)/3 = z/5)"],
        commonMistakes: ["Using the wrong point in the two-point form."],
      },
      "c12m-3d-b2l1": {
        keyFacts: ["Plane through (x₁, y₁, z₁) with normal (a, b, c): a(x − x₁) + b(y − y₁) + c(z − z₁) = 0."],
        edgeCases: ["The xy-plane has normal k and equation z = 0: a degenerate-looking but important special case."],
        examAsked: ["NEB: 'Find the plane through (1, −1, 2) perpendicular to i + j − k.' (x + y − z + 2 = 0)"],
        commonMistakes: ["Substituting the normal components as the point."],
      },
      "c12m-3d-b2l2": {
        keyFacts: ["Between planes: cosθ = |n₁·n₂|/(|n₁||n₂|). Point to plane: |ax₀+by₀+cz₀−d|/√(a²+b²+c²)."],
        edgeCases: ["The distance formula needs the plane in general form ax + by + cz = d with the point (x₀, y₀, z₀)."],
        examAsked: ["CEE: 'Distance from origin to 2x − 3y + 6z = 14?' (2)"],
        commonMistakes: ["Omitting the absolute value and reporting a negative distance."],
      },
    },
  },
};
