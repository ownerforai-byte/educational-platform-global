/**
 * Concept packs: class 12 mathematics, calculus batch.
 * Build entries with the shared kit; see unit-concepts-extra.ts for the rules.
 */

import { C, br, leaf, sub, type UnitConcept } from "./unit-concept-kit";

export const CLASS12_MATHS_A: Record<string, UnitConcept> = {
  "limits-and-continuity": {
    name: "Limits & Continuity",
    summary: "The limit machine, indeterminate forms, standard limits and continuity at a point",
    annotations: [
      { id: "def", label: "Limit", formulaOrValue: "lim(x→a) f(x) = L: f gets arbitrarily close to L", examNote: "NEB: The limit exists only if both one-sided limits exist and are equal.", labelX: 130, labelY: 90, targetX: 330, targetY: 190, controlX: 220, controlY: 140, color: C.blue },
      { id: "ind", label: "Indeterminate forms", formulaOrValue: "0/0 · ∞/∞ · ∞−∞ · 0·∞ · 1^∞", examNote: "CEE: Factorise, rationalise or use standard limits to remove the indeterminacy.", labelX: 660, labelY: 90, targetX: 500, targetY: 190, controlX: 590, controlY: 140, color: C.green },
      { id: "std", label: "Standard limits", formulaOrValue: "lim(sin x/x) = 1 · lim((1+x)^(1/x)) = e", examNote: "NEB: Quote these when x → 0; angles must be in radians.", labelX: 120, labelY: 360, targetX: 340, targetY: 290, controlX: 210, controlY: 350, color: C.amber },
      { id: "cont", label: "Continuity at a point", formulaOrValue: "f(a) defined · limit exists · lim = f(a)", examNote: "CEE: All three conditions are needed; a removable gap violates only the third.", labelX: 660, labelY: 360, targetX: 520, targetY: 290, controlX: 600, controlY: 350, color: C.purple },
      { id: "disc", label: "Discontinuity types", formulaOrValue: "Removable · jump · infinite", examNote: "NEB: A jump discontinuity has unequal one-sided limits; an infinite one involves 1/0.", labelX: 430, labelY: 460, targetX: 440, targetY: 350, controlX: 435, controlY: 410, color: C.red },
    ],
    renderSvg: () => (
      <g>
        <line x1="120" y1="380" x2="700" y2="380" stroke={C.gray} strokeWidth="2" />
        <line x1="330" y1="120" x2="330" y2="420" stroke={C.gray} strokeWidth="1.5" strokeDasharray="5 4" />
        <path d="M 150 330 Q 260 290 320 240" fill="none" stroke={C.blue} strokeWidth="3" />
        <path d="M 340 200 Q 420 170 620 160" fill="none" stroke={C.blue} strokeWidth="3" />
        <circle cx="330" cy="220" r="7" fill="none" stroke={C.red} strokeWidth="2.5" />
        <circle cx="330" cy="240" r="5" fill={C.red} />
        <text x="345" y="210" fill={C.red} fontSize="10">lim ≠ f(a): removable gap</text>
        <text x="330" y="110" fill={C.gray} textAnchor="middle" fontSize="10">x = a</text>
      </g>
    ),
    branches: [
      br("uc-lc-lim", "Limits", C.blue, -60, 1, [
        sub("uc-lc-1", "Evaluating Limits", "Algebra first, standards next.", [
          leaf("c12m-lc-b1l1", "Concept & algebra of limits", "Left = right for existence", "lim(f ± g) = lim f ± lim g", "NEB: Define the limit and state when it does NOT exist (unequal one-sided limits).", 1),
          leaf("c12m-lc-b1l2", "Indeterminate forms", "0/0 and friends", "lim(sin x/x) = 1 · lim xˣ = ? (use log)", "CEE: Evaluate lim(x→0) (1 − cos x)/x² using 1 − cos x ≈ x²/2. (= ½)", 2),
        ]),
      ]),
      br("uc-lc-cont", "Continuity", C.purple, 0, 2, [
        sub("uc-lc-2", "No Breaks", "Three conditions.", [
          leaf("c12m-lc-b2l1", "Continuity at a point", "f(a) = lim f(x)", "three conditions", "NEB: Test f(x) = |x|/x at x = 0 for continuity. (jump: not continuous)", 1),
          leaf("c12m-lc-b2l2", "Types of discontinuity", "Removable, jump, infinite", "limit may still exist", "CEE: Classify the discontinuity of (x² − 1)/(x − 1) at x = 1. (removable)", 2),
        ]),
      ]),
    ],
  },

  differentiation: {
    name: "Differentiation",
    summary: "Derivative from first principles, the rules, implicit and parametric forms, higher-order derivatives",
    annotations: [
      { id: "def", label: "First principle", formulaOrValue: "f′(x) = lim(h→0) [f(x+h) − f(x)]/h", examNote: "NEB: The derivative is the limit of a difference quotient, i.e. the tangent slope.", labelX: 130, labelY: 90, targetX: 330, targetY: 190, controlX: 220, controlY: 140, color: C.blue },
      { id: "std", label: "Standard derivatives", formulaOrValue: "xⁿ → nxⁿ⁻¹ · sin x → cos x · eˣ → eˣ · ln x → 1/x", examNote: "CEE: Know the table cold; most questions reduce to it.", labelX: 660, labelY: 90, targetX: 500, targetY: 190, controlX: 590, controlY: 140, color: C.green },
      { id: "rules", label: "Rules", formulaOrValue: "(uv)′ = u′v + uv′ · (u/v)′ = (u′v − uv′)/v² · dy/dx = dy/du·du/dx", examNote: "NEB: The chain rule is the one most often forgotten in composite functions.", labelX: 120, labelY: 360, targetX: 340, targetY: 290, controlX: 210, controlY: 350, color: C.amber },
      { id: "impl", label: "Implicit & parametric", formulaOrValue: "Implicit: differentiate both sides · Parametric: (dy/dt)/(dx/dt)", examNote: "CEE: For parametric, dy/dx needs both derivatives with respect to t.", labelX: 660, labelY: 360, targetX: 520, targetY: 290, controlX: 600, controlY: 350, color: C.purple },
      { id: "high", label: "Higher order", formulaOrValue: "d²y/dx² = second derivative", examNote: "NEB: The second derivative tests maxima/minima (negative → maximum).", labelX: 430, labelY: 460, targetX: 440, targetY: 350, controlX: 435, controlY: 410, color: C.red },
    ],
    renderSvg: () => (
      <g>
        <path d="M 140 380 Q 380 140 680 340" fill="none" stroke={C.blue} strokeWidth="3" />
        <line x1="330" y1="235" x2="520" y2="290" stroke={C.red} strokeWidth="2.5" />
        <circle cx="420" cy="258" r="6" fill={C.red} />
        <text x="530" y="300" fill={C.red} fontSize="10">tangent: slope = dy/dx</text>
        <text x="450" y="420" fill={C.gray} textAnchor="middle" fontSize="10">derivative = slope of the tangent at each point</text>
      </g>
    ),
    branches: [
      br("uc-diff-rule", "Rules", C.blue, -60, 1, [
        sub("uc-diff-1", "From Definition to Rules", "Build up.", [
          leaf("c12m-df-b1l1", "From first principles", "Limit of the difference quotient", "f′(x) = lim [f(x+h) − f(x)]/h", "NEB: Differentiate x² and √x from first principles.", 1),
          leaf("c12m-df-b1l2", "Product, quotient, chain", "Combine derivatives", "uv · u/v · composite", "CEE: Differentiate y = sin(x²) with the chain rule. (2x·cos x²)", 2),
        ]),
      ]),
      br("uc-diff-adv", "Advanced Forms", C.purple, 0, 2, [
        sub("uc-diff-2", "Implicit, Parametric, Second Order", "Hidden variables.", [
          leaf("c12m-df-b2l1", "Implicit & parametric", "y not isolated, or both from t", "dy/dx = (dy/dt)/(dx/dt)", "NEB: Find dy/dx for x² + y² = 25 implicitly. (−x/y)", 1),
          leaf("c12m-df-b2l2", "Higher-order derivatives", "Derivatives of the derivative", "d²y/dx²", "CEE: For y = x³ − 3x, find the stationary points and their nature. (±1; x = 1 min, −1 max)", 2),
        ]),
      ]),
    ],
  },

  integration: {
    name: "Integration",
    summary: "Antiderivatives, substitution and by parts, the definite integral as area and its properties",
    annotations: [
      { id: "anti", label: "Antiderivative", formulaOrValue: "∫xⁿ dx = xⁿ⁺¹/(n+1) + C (n ≠ −1)", examNote: "NEB: Always add the constant C for an indefinite integral.", labelX: 130, labelY: 90, targetX: 330, targetY: 190, controlX: 220, controlY: 140, color: C.blue },
      { id: "sub", label: "Substitution", formulaOrValue: "∫f(g(x))·g′(x) dx = ∫f(u) du", examNote: "CEE: Spot the inner function whose derivative is already present.", labelX: 660, labelY: 90, targetX: 500, targetY: 190, controlX: 590, controlY: 140, color: C.green },
      { id: "parts", label: "By parts", formulaOrValue: "∫u dv = uv − ∫v du", examNote: "NEB: Choose u by ILATE order (Inverse, Log, Algebra, Trig, Exponential).", labelX: 120, labelY: 360, targetX: 340, targetY: 290, controlX: 210, controlY: 350, color: C.amber },
      { id: "def", label: "Definite integral", formulaOrValue: "∫ₐᵇ f dx = F(b) − F(a)", examNote: "CEE: The fundamental theorem links area and antiderivative.", labelX: 660, labelY: 360, targetX: 520, targetY: 290, controlX: 600, controlY: 350, color: C.purple },
      { id: "area", label: "Area under a curve", formulaOrValue: "A = ∫ₐᵇ |f(x)| dx (split at roots)", examNote: "NEB: Take absolute values (split the interval) so a signed area below the axis does not cancel.", labelX: 430, labelY: 460, targetX: 440, targetY: 350, controlX: 435, controlY: 410, color: C.red },
    ],
    renderSvg: () => (
      <g>
        <line x1="140" y1="380" x2="700" y2="380" stroke={C.gray} strokeWidth="2" />
        <path d="M 180 380 Q 380 170 620 380" fill={C.blue} fillOpacity="0.12" stroke={C.blue} strokeWidth="3" />
        {[230, 290, 350, 410, 470, 530, 590].map((x, i) => (
          <rect key={i} x={x} y={380 - [40, 85, 120, 140, 120, 85, 40][i]} width="56" height={[40, 85, 120, 140, 120, 85, 40][i]} fill="none" stroke={C.green} strokeWidth="1.2" />
        ))}
        <text x="420" y="430" fill={C.gray} textAnchor="middle" fontSize="10">area ≈ Σ f(x)·Δx → ∫ f dx</text>
      </g>
    ),
    branches: [
      br("uc-int-meth", "Methods", C.blue, -60, 1, [
        sub("uc-int-1", "Choosing a Technique", "Substitute or split.", [
          leaf("c12m-in-b1l1", "Substitution", "Undo a chain rule", "u = g(x), du = g′(x) dx", "NEB: Evaluate ∫2x(x² + 1)⁵ dx by u = x² + 1.", 1),
          leaf("c12m-in-b1l2", "Integration by parts", "Undo a product rule", "∫u dv = uv − ∫v du", "CEE: Evaluate ∫x·eˣ dx. (eˣ(x − 1) + C)", 2),
        ]),
      ]),
      br("uc-int-def", "Definite Integrals", C.purple, 0, 2, [
        sub("uc-int-2", "From Area to Theorems", "Bounds matter.", [
          leaf("c12m-in-b2l1", "Fundamental theorem", "Area computed by antiderivative", "∫ₐᵇ f = F(b) − F(a)", "NEB: Evaluate ∫₀^(π/2) sin x dx. (1)", 1),
          leaf("c12m-in-b2l2", "Area under a curve", "Split where f changes sign", "A = ∫|f| dx", "CEE: Area between y = x² and y = x from 0 to 1. (1/6)", 2),
        ]),
      ]),
    ],
  },
};

export const CLASS12_MATHS_A_SUBJECTS: Record<string, string> = {
  "limits-and-continuity": "mathematics",
  differentiation: "mathematics",
  integration: "mathematics",
};
