import type { UnitDepth } from "./mindmap-depth";

/** Depth for the class-12 maths packs in unit-concepts-c12-maths-a.tsx. */
export const C12_MATHS_A_DEPTH: Record<string, UnitDepth> = {
  "limits-and-continuity": {
    unitFacts: [
      "A limit exists only when the left-hand and right-hand limits are equal; the value of f at the point does not matter.",
      "Continuity at a point needs all three: f(a) defined, the limit exists, and the limit equals f(a).",
    ],
    unitEdgeCases: [
      "lim(x→0) sin x/x = 1 uses radians; the same limit in degrees is π/180. The formula silently assumes radians.",
      "A function can be continuous yet have no derivative at a point: f(x) = |x| at x = 0 (a corner).",
    ],
    unitExamAsked: [
      "NEB: 'Evaluate lim(x→0) (1 − cos x)/x².' (½)",
      "CEE: 'Is f(x) = |x|/x continuous at x = 0? Justify.' (no, jump)",
    ],
    unitCommonMistakes: [
      "Substituting x = a directly into 0/0 form instead of factorising or rationalising.",
      "Testing continuity by checking only the limit, not whether it equals f(a).",
    ],
    leaves: {
      "c12m-lc-b1l1": {
        keyFacts: ["Limits add, multiply and divide (when the divisor limit is non-zero): lim(f·g) = lim f · lim g."],
        edgeCases: ["A limit can exist even if f is undefined at that point: f(x) = (x² − 1)/(x − 1) at x = 1 → 2."],
        examAsked: ["NEB: 'Evaluate lim(x→2) (x² − 4)/(x − 2).' (4)", "CEE: 'When does a limit not exist?'"],
        commonMistakes: ["Claiming the limit equals f(a) without checking."],
      },
      "c12m-lc-b1l2": {
        keyFacts: ["0/0, ∞/∞, ∞ − ∞, 0·∞, 1^∞, 0⁰, ∞⁰ are indeterminate: the value is not fixed by the form."],
        edgeCases: ["1^∞ uses the standard limit lim(1 + x)^(1/x) = e: take logs to see it."],
        examAsked: ["NEB: 'Evaluate lim(x→0) (eˣ − 1)/x.' (1)", "CEE: 'Evaluate lim(x→∞) (1 + 1/x)ˣ.' (e)"],
        commonMistakes: ["Treating ∞/∞ as 1: both infinities grow at different rates."],
      },
      "c12m-lc-b2l1": {
        keyFacts: ["Continuity: f(a) defined AND lim(x→a) f(x) = f(a). Polynomials are continuous everywhere."],
        edgeCases: ["A function with a removable discontinuity can be made continuous by redefining f(a)."],
        examAsked: ["NEB: 'Find k if f(x) = (x² − 9)/(x − 3) for x ≠ 3 and k at x = 3 is continuous.' (k = 6)"],
        commonMistakes: ["Forgetting to check both one-sided limits for piecewise functions."],
      },
      "c12m-lc-b2l2": {
        keyFacts: ["Removable: limit exists but ≠ f(a); jump: one-sided limits differ; infinite: f → ±∞."],
        edgeCases: ["A jump discontinuity cannot be repaired by redefining one point."],
        examAsked: ["CEE: 'Classify the discontinuity of 1/x at x = 0.' (infinite)"],
        commonMistakes: ["Calling every discontinuity removable."],
      },
    },
  },

  differentiation: {
    unitFacts: [
      "The derivative is the limit of a difference quotient: the slope of the tangent line.",
      "Product, quotient and chain rules let any elementary function be differentiated from the standard table.",
    ],
    unitEdgeCases: [
      "Differentiability implies continuity, but not the converse: |x| at 0 is continuous yet not differentiable.",
      "For parametric curves, dy/dx = (dy/dt)/(dx/dt): never divide by dx/dt if it can be zero (vertical tangent).",
    ],
    unitExamAsked: [
      "NEB: 'Differentiate √x from first principles.'",
      "CEE: 'Find the maximum/minimum of y = x³ − 3x.' (x = 1 min, x = −1 max)",
    ],
    unitCommonMistakes: [
      "Forgetting the chain rule factor when differentiating a composite function.",
      "Using the quotient rule with the wrong sign order (u′v − uv′, not uv′ − u′v).",
    ],
    leaves: {
      "c12m-df-b1l1": {
        keyFacts: ["f′(x) = lim(h→0) [f(x+h) − f(x)]/h: expand, cancel the h, then let h → 0."],
        edgeCases: ["The derivative may not exist at a corner, cusp or vertical tangent: check the limit from both sides."],
        examAsked: ["NEB: 'Differentiate x² + 3x from first principles.' (2x + 3)"],
        commonMistakes: ["Cancelling h before expanding completely, or dividing by h = 0."],
      },
      "c12m-df-b1l2": {
        keyFacts: ["(uv)′ = u′v + uv′; (u/v)′ = (u′v − uv′)/v²; d/dx f(g(x)) = f′(g(x))·g′(x)."],
        edgeCases: ["The chain rule nests: sin(x² + 1) needs the outer and inner derivatives."],
        examAsked: ["CEE: 'Differentiate x·sin x.' (sin x + x cos x)", "NEB: 'Differentiate ln(x² + 1).' (2x/(x² + 1))"],
        commonMistakes: ["Differentiating a product as u′v′."],
      },
      "c12m-df-b2l1": {
        keyFacts: ["Implicit: differentiate both sides with respect to x, treating y as y(x). Parametric: use dy/dx = (dy/dt)/(dx/dt)."],
        edgeCases: ["For x² + y² = 25, dy/dx = −x/y is undefined where y = 0: vertical tangent, consistent with the circle."],
        examAsked: ["NEB: 'Find dy/dx if x² + y² = 25.' (−x/y)", "CEE: 'x = t², y = t³: find dy/dx.' (3t/2)"],
        commonMistakes: ["Forgetting to multiply by dy/dx when differentiating y terms implicitly."],
      },
      "c12m-df-b2l2": {
        keyFacts: ["Stationary points: f′(x) = 0; classify by f″(x): < 0 maximum, > 0 minimum, = 0 inconclusive."],
        edgeCases: ["f″ = 0 at a stationary point can still be an inflection, not an extremum (y = x³ at 0)."],
        examAsked: ["NEB: 'Find the maxima and minima of y = 2x³ − 6x.' (x = 1 min, −1 max)", "CEE: 'What does d²y/dx² < 0 at a point indicate?' (local maximum)"],
        commonMistakes: ["Concluding maximum/minimum from f′ = 0 alone."],
      },
    },
  },

  integration: {
    unitFacts: [
      "Integration is the inverse operation of differentiation (up to the constant C).",
      "The fundamental theorem: ∫ₐᵇ f(x) dx = F(b) − F(a) where F′ = f.",
    ],
    unitEdgeCases: [
      "For areas below the x-axis the definite integral is negative: use |f| or split the interval for a true area.",
      "∫x⁻¹ dx = ln|x| + C, the n = −1 exception to the power rule.",
    ],
    unitExamAsked: [
      "NEB: 'Evaluate ∫x·eˣ dx by parts.' (eˣ(x − 1) + C)",
      "CEE: 'Evaluate ∫₀^(π/2) cos x dx.' (1)",
    ],
    unitCommonMistakes: [
      "Forgetting + C in an indefinite integral.",
      "Choosing u and dv badly in by-parts (choose u by ILATE).",
    ],
    leaves: {
      "c12m-in-b1l1": {
        keyFacts: ["Substitution reverses the chain rule: pick u so that du appears in the integrand."],
        edgeCases: ["After substituting in a definite integral you must also change the limits to u-values."],
        examAsked: ["NEB: 'Evaluate ∫2x·cos(x²) dx.' (sin(x²) + C)"],
        commonMistakes: ["Keeping x-limits after substituting to u."],
      },
      "c12m-in-b1l2": {
        keyFacts: ["By parts: ∫u dv = uv − ∫v du, with u chosen by ILATE (Inverse, Log, Algebra, Trig, Exponential)."],
        edgeCases: ["Some integrals need by parts twice (e.g. ∫x²eˣ dx) or a loop (e.g. ∫eˣ sin x dx)."],
        examAsked: ["CEE: 'Evaluate ∫ln x dx.' (x·ln x − x + C)"],
        commonMistakes: ["Choosing u = eˣ in ∫x·eˣ dx (harder, not easier)."],
      },
      "c12m-in-b2l1": {
        keyFacts: ["The definite integral of a continuous function is the limit of a sum of strips."],
        edgeCases: ["∫ₐᵃ f dx = 0 and ∫ₐᵇ f = −∫ᵦᵃ f: orientation matters."],
        examAsked: ["NEB: 'Evaluate ∫₁² (2x + 1) dx.' (4)", "CEE: 'State and use the fundamental theorem of calculus.'"],
        commonMistakes: ["Reversing the limits without changing the sign."],
      },
      "c12m-in-b2l2": {
        keyFacts: ["Area between two curves: ∫(upper − lower) dx over the intersection interval."],
        edgeCases: ["If the curves cross inside the interval, split it: upper and lower swap."],
        examAsked: ["NEB: 'Find the area bounded by y = x² and y = x.' (1/6)", "CEE: 'Why split the interval at the roots?'"],
        commonMistakes: ["Computing a signed area and calling it the area."],
      },
    },
  },
};
