/**
 * Concept packs: class 12 mathematics, algebra & geometry batch.
 * Build entries with the shared kit; see unit-concepts-extra.ts for the rules.
 */

import { C, br, leaf, sub, type UnitConcept } from "./unit-concept-kit";

export const CLASS12_MATHS_B: Record<string, UnitConcept> = {
  "differential-equations": {
    name: "Differential Equations",
    summary: "Order and degree, formation, variable-separable and homogeneous equations, linear first order",
    annotations: [
      { id: "od", label: "Order & degree", formulaOrValue: "Order = highest derivative · Degree = its power", examNote: "NEB: Order is the highest derivative present; degree is the exponent of that derivative when the equation is a polynomial in derivatives.", labelX: 130, labelY: 90, targetX: 330, targetY: 190, controlX: 220, controlY: 140, color: C.blue },
      { id: "form", label: "Formation", formulaOrValue: "Differentiate the family n times, eliminate n constants", examNote: "CEE: y = ax² has 1 constant → differentiate once and eliminate a.", labelX: 660, labelY: 90, targetX: 500, targetY: 190, controlX: 590, controlY: 140, color: C.green },
      { id: "sep", label: "Variable separable", formulaOrValue: "dy/dx = f(x)g(y) → dy/g(y) = f(x) dx", examNote: "NEB: Integrate both sides after separating, then add C only once.", labelX: 120, labelY: 360, targetX: 340, targetY: 290, controlX: 210, controlY: 350, color: C.amber },
      { id: "hom", label: "Homogeneous", formulaOrValue: "dy/dx = F(y/x): substitute y = vx", examNote: "CEE: After y = vx, dy/dx = v + x·dv/dx turns it separable.", labelX: 660, labelY: 360, targetX: 520, targetY: 290, controlX: 600, controlY: 350, color: C.purple },
      { id: "lin", label: "Linear (first order)", formulaOrValue: "dy/dx + Py = Q · IF = e^∫P dx", examNote: "NEB: Multiplying by the integrating factor makes the left side d(y·IF)/dx.", labelX: 430, labelY: 460, targetX: 440, targetY: 350, controlX: 435, controlY: 410, color: C.red },
    ],
    renderSvg: () => (
      <g>
        <rect x="200" y="200" width="220" height="120" rx="10" fill={C.blue} fillOpacity="0.08" stroke={C.blue} strokeWidth="2.5" />
        <text x="310" y="250" fill="#e2e8f0" textAnchor="middle" fontSize="13" fontWeight="bold">dy/dx = f(x, y)</text>
        <text x="310" y="275" fill={C.gray} textAnchor="middle" fontSize="10">an equation with a derivative</text>
        {[["order 1, degree 1", 470, C.amber], ["separable → integrate", 530, C.green], ["linear → IF", 590, C.purple]].map(([t, y, col], i) => (
          <g key={i}>
            <line x1="420" y1="260" x2={460 as number} y2={y as number} stroke={String(col)} strokeWidth="1.8" strokeDasharray="4 3" />
            <rect x={470 as number} y={(y as number) - 14} width="180" height="28" rx="7" fill={String(col)} fillOpacity="0.12" stroke={String(col)} strokeWidth="1.8" />
            <text x={560 as number} y={(y as number) + 4} fill="#e2e8f0" textAnchor="middle" fontSize="10">{String(t)}</text>
          </g>
        ))}
      </g>
    ),
    branches: [
      br("uc-de-basics", "Basics", C.blue, -60, 1, [
        sub("uc-de-1", "Order, Degree, Formation", "Describe and build.", [
          leaf("c12m-de-b1l1", "Order & degree", "Classify the equation", "d²y/dx² + (dy/dx)³ = 0 → order 2, degree 1", "NEB: Find the order and degree of one given equation, explaining each.", 1),
          leaf("c12m-de-b1l2", "Formation", "Eliminate arbitrary constants", "differentiate n times for n constants", "CEE: Form the DE of y = A·sin(x + B) and show it is d²y/dx² + y = 0.", 2),
        ]),
      ]),
      br("uc-de-solve", "Solving", C.purple, 0, 2, [
        sub("uc-de-2", "Three Standard Methods", "Separate, substitute, integrate.", [
          leaf("c12m-de-b2l1", "Variable separable & homogeneous", "Split variables or set y = vx", "∫dy/g = ∫f dx", "NEB: Solve dy/dx = x/y with y(0) = 2. (y² − x² = 4)", 1),
          leaf("c12m-de-b2l2", "Linear first order", "Integrating factor", "IF = e^∫P dx · y·IF = ∫Q·IF dx", "CEE: Solve dy/dx + y = eˣ. (y = eˣ/2 + C·e⁻ˣ)", 2),
        ]),
      ]),
    ],
  },

  "vector-algebra": {
    name: "Vector Algebra",
    summary: "Vector types, addition, scalar and vector products, triple products and their applications",
    annotations: [
      { id: "types", label: "Types", formulaOrValue: "Unit (|â| = 1) · null (0⃗) · collinear · coplanar", examNote: "NEB: A unit vector has magnitude 1: â = A⃗/|A⃗|.", labelX: 130, labelY: 90, targetX: 330, targetY: 190, controlX: 220, controlY: 140, color: C.blue },
      { id: "add", label: "Addition", formulaOrValue: "Triangle / parallelogram law", examNote: "CEE: Component-wise: (a₁ + b₁)i + (a₂ + b₂)j + (a₃ + b₃)k.", labelX: 660, labelY: 90, targetX: 500, targetY: 190, controlX: 590, controlY: 140, color: C.green },
      { id: "dot", label: "Scalar product", formulaOrValue: "A⃗·B⃗ = |A||B|cosθ (a scalar)", examNote: "NEB: A⃗·B⃗ = 0 ⟺ perpendicular; projection of A on B = A⃗·B̂.", labelX: 120, labelY: 360, targetX: 340, targetY: 290, controlX: 210, controlY: 350, color: C.amber },
      { id: "cross", label: "Vector product", formulaOrValue: "|A⃗×B⃗| = |A||B|sinθ (a vector)", examNote: "CEE: A⃗×B⃗ = 0 ⟺ parallel; the direction is given by the right-hand rule.", labelX: 660, labelY: 360, targetX: 520, targetY: 290, controlX: 600, controlY: 350, color: C.purple },
      { id: "triple", label: "Triple products", formulaOrValue: "Scalar: [A B C] = volume · Vector: A×(B×C)", examNote: "NEB: Scalar triple product = 0 ⟺ coplanar vectors.", labelX: 430, labelY: 460, targetX: 440, targetY: 350, controlX: 435, controlY: 410, color: C.red },
    ],
    renderSvg: () => (
      <g>
        <line x1="250" y1="350" x2="450" y2="350" stroke={C.blue} strokeWidth="3" markerEnd="url(#arrow-cyan)" />
        <text x="360" y="375" fill={C.blue} fontSize="11" fontWeight="bold">A⃗</text>
        <line x1="450" y1="350" x2="560" y2="220" stroke={C.green} strokeWidth="3" markerEnd="url(#arrow-emerald)" />
        <text x="520" y="300" fill={C.green} fontSize="11" fontWeight="bold">B⃗</text>
        <line x1="250" y1="350" x2="360" y2="220" stroke={C.amber} strokeWidth="2.5" strokeDasharray="6 4" markerEnd="url(#arrow-amber)" />
        <text x="280" y="240" fill={C.amber} fontSize="11" fontWeight="bold">R = A + B</text>
        <path d="M 285 350 A 35 35 0 0 0 272 328" fill="none" stroke={C.gray} strokeWidth="1.5" />
        <text x="300" y="330" fill={C.gray} fontSize="10">θ</text>
      </g>
    ),
    branches: [
      br("uc-va-prod", "Products", C.blue, -60, 1, [
        sub("uc-va-1", "Dot and Cross", "Scalar vs vector.", [
          leaf("c12m-va-b1l1", "Scalar product", "A measure of alignment", "A⃗·B⃗ = AB cosθ", "NEB: Show A⃗·B⃗ = 0 for perpendicular vectors and give its physical use (work = F⃗·s⃗).", 1),
          leaf("c12m-va-b1l2", "Vector product", "Gives a perpendicular vector", "|A⃗×B⃗| = AB sinθ", "CEE: Compute A⃗×B⃗ for two given vectors and explain right-hand rule.", 2),
        ]),
      ]),
      br("uc-va-app", "Triple Products & Applications", C.purple, 0, 2, [
        sub("uc-va-2", "Combining Three", "Volume and coplanarity.", [
          leaf("c12m-va-b2l1", "Scalar triple product", "Volume of a parallelepiped", "[A B C] = A⃗·(B⃗×C⃗)", "NEB: Show that [A B C] = 0 for coplanar vectors.", 1),
          leaf("c12m-va-b2l2", "Geometric applications", "Area and volume", "area = |A⃗×B⃗|", "CEE: Find the area of the parallelogram formed by two vectors.", 2),
        ]),
      ]),
    ],
  },

  "three-dimensional-geometry": {
    name: "Three-Dimensional Geometry",
    summary: "Direction cosines and ratios, equations of lines and planes, angles and shortest distances",
    annotations: [
      { id: "dir", label: "Direction cosines", formulaOrValue: "l² + m² + n² = 1 · l = a/√(a²+b²+c²)", examNote: "NEB: Direction ratios (a, b, c) are proportional; cosines are normalised.", labelX: 130, labelY: 90, targetX: 330, targetY: 190, controlX: 220, controlY: 140, color: C.blue },
      { id: "line", label: "Equation of a line", formulaOrValue: "(x−x₁)/a = (y−y₁)/b = (z−z₁)/c", examNote: "CEE: Needs one point and a direction; two points give the direction vector.", labelX: 660, labelY: 90, targetX: 500, targetY: 190, controlX: 590, controlY: 140, color: C.green },
      { id: "plane", label: "Equation of a plane", formulaOrValue: "ax + by + cz = d · n⃗ = (a, b, c)", examNote: "NEB: A plane is fixed by a point and a normal; the normal is perpendicular to every line in the plane.", labelX: 120, labelY: 360, targetX: 340, targetY: 290, controlX: 210, controlY: 350, color: C.amber },
      { id: "angle", label: "Angles", formulaOrValue: "cosθ = n⃗₁·n⃗₂/(|n⃗₁||n⃗₂|) between planes", examNote: "CEE: Between lines use their direction vectors; between plane and line use sinθ.", labelX: 660, labelY: 360, targetX: 520, targetY: 290, controlX: 600, controlY: 350, color: C.purple },
      { id: "dist", label: "Distances", formulaOrValue: "Point to plane: |ax₀+by₀+cz₀−d|/√(a²+b²+c²)", examNote: "NEB: The shortest distance between skew lines uses the triple product.", labelX: 430, labelY: 460, targetX: 440, targetY: 350, controlX: 435, controlY: 410, color: C.red },
    ],
    renderSvg: () => (
      <g>
        <line x1="250" y1="330" x2="250" y2="180" stroke={C.gray} strokeWidth="1.5" markerEnd="url(#arrow)" />
        <line x1="250" y1="330" x2="420" y2="370" stroke={C.gray} strokeWidth="1.5" markerEnd="url(#arrow)" />
        <line x1="250" y1="330" x2="180" y2="220" stroke={C.gray} strokeWidth="1.5" markerEnd="url(#arrow)" />
        <text x="255" y="172" fill={C.gray} fontSize="10">z</text>
        <text x="432" y="375" fill={C.gray} fontSize="10">y</text>
        <text x="165" y="215" fill={C.gray} fontSize="10">x</text>
        <polygon points="330,230 560,210 620,300 390,330" fill={C.amber} fillOpacity="0.1" stroke={C.amber} strokeWidth="2.5" />
        <line x1="470" y1="270" x2="520" y2="190" stroke={C.red} strokeWidth="2.5" markerEnd="url(#arrow-red)" />
        <text x="530" y="185" fill={C.red} fontSize="10" fontWeight="bold">n⃗ (normal)</text>
        <text x="470" y="310" fill={C.gray} fontSize="10">plane ax+by+cz = d</text>
      </g>
    ),
    branches: [
      br("uc-3d-line", "Lines", C.blue, -60, 1, [
        sub("uc-3d-1", "Describing a Line", "Point and direction.", [
          leaf("c12m-3d-b1l1", "Direction cosines/ratios", "Orientation of a line", "l² + m² + n² = 1", "NEB: Find the direction cosines of the line joining two points.", 1),
          leaf("c12m-3d-b1l2", "Line equations", "Symmetric and two-point form", "(x−x₁)/a = …", "CEE: Write the line through (1, 2, 3) with direction (2, −1, 4).", 2),
        ]),
      ]),
      br("uc-3d-plane", "Planes", C.purple, 0, 2, [
        sub("uc-3d-2", "Surfaces and Angles", "Normal form.", [
          leaf("c12m-3d-b2l1", "Plane equations", "Point-normal and intercept", "ax + by + cz = d", "NEB: Find the plane through a point perpendicular to a given vector.", 1),
          leaf("c12m-3d-b2l2", "Angles & distances", "Between planes, point to plane", "cosθ = n₁·n₂/(|n₁||n₂|)", "CEE: Distance from (1, 1, 1) to x + y + z = 6? (√3)", 2),
        ]),
      ]),
    ],
  },
};

export const CLASS12_MATHS_B_SUBJECTS: Record<string, string> = {
  "differential-equations": "mathematics",
  "vector-algebra": "mathematics",
  "three-dimensional-geometry": "mathematics",
};
