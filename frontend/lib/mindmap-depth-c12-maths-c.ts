import type { UnitDepth } from "./mindmap-depth";

/** Depth for the class-12 maths packs in unit-concepts-c12-maths-c.tsx. */
export const C12_MATHS_C_DEPTH: Record<string, UnitDepth> = {
  "linear-programming": {
    unitFacts: [
      "A LPP has an objective function, constraints (inequalities) and non-negativity conditions x, y ≥ 0.",
      "The corner-point theorem: a linear objective on a bounded feasible region attains its optimum at a vertex.",
    ],
    unitEdgeCases: [
      "An unbounded feasible region can still have a finite optimum, or none: the objective may improve forever.",
      "If the feasible region is empty (contradictory constraints) the problem has no solution.",
    ],
    unitExamAsked: [
      "NEB: 'Maximise Z = 3x + 2y subject to x + y ≤ 4, x ≥ 0, y ≥ 0 by the graphical method.'",
      "CEE: 'Why is the optimum at a corner point?'",
    ],
    unitCommonMistakes: [
      "Shading the wrong side of a constraint line (test the origin (0, 0) to decide).",
      "Forgetting the non-negativity constraints, which close the region.",
    ],
    leaves: {
      "c12m-lp-b1l1": {
        keyFacts: ["Define x and y in the problem's own words (e.g. 'x = number of chairs') before writing inequalities."],
        edgeCases: ["Integer restrictions (chairs can't be 2.5) make it an integer LPP: the corner optimum may not be integral."],
        examAsked: ["NEB: 'A workshop makes two products; formulate a LPP to maximise profit.'"],
        commonMistakes: ["Writing a constraint with the wrong inequality direction (≤ vs ≥)."],
      },
      "c12m-lp-b1l2": {
        keyFacts: ["The objective is a linear function Z = ax + by: profit → maximise, cost → minimise."],
        edgeCases: ["The units of Z must match the problem: mixing cost and profit in one Z is a modelling error."],
        examAsked: ["CEE: 'Given a cost table, write the objective function.'"],
        commonMistakes: ["Maximising cost when the question asks for minimum expense."],
      },
      "c12m-lp-b2l1": {
        keyFacts: ["Plot each boundary line ax + by = c, then test a point to shade the feasible side."],
        edgeCases: ["A constraint through the origin needs the test point to be something other than (0, 0)."],
        examAsked: ["NEB: 'Draw the feasible region for the given system.'"],
        commonMistakes: ["Plotting two points with the same x or y and drawing the line wrongly."],
      },
      "c12m-lp-b2l2": {
        keyFacts: ["Evaluate Z at every vertex and pick the best; equal values at two vertices mean the whole edge is optimal."],
        edgeCases: ["If the region is unbounded, also check whether Z is bounded in the improving direction."],
        examAsked: ["CEE: 'What does it mean if two adjacent corners tie for the maximum?'"],
        commonMistakes: ["Skipping a corner, especially the one on an axis."],
      },
    },
  },

  probability: {
    unitFacts: [
      "P(A ∪ B) = P(A) + P(B) − P(A ∩ B); mutually exclusive events drop the intersection term.",
      "Independent events: P(A ∩ B) = P(A)·P(B); conditional probability re-scales the sample space to B.",
    ],
    unitEdgeCases: [
      "Mutually exclusive events with non-zero probabilities are NOT independent: they cannot happen together.",
      "Bayes' theorem needs a complete set of mutually exclusive hypotheses (the priors must sum to 1).",
    ],
    unitExamAsked: [
      "NEB: 'Two cards drawn from a deck. Find P(both are kings).' (1/221)",
      "CEE: 'State and prove the multiplication theorem P(A∩B) = P(A)·P(B|A).'",
    ],
    unitCommonMistakes: [
      "Confusing independent with mutually exclusive.",
      "Drawing without replacement as if it were with replacement.",
    ],
    leaves: {
      "c12m-pr-b1l1": {
        keyFacts: ["P(A ∪ B) counts the overlap once: subtracting P(A ∩ B) prevents double counting."],
        edgeCases: ["For three events the inclusion–exclusion formula has more terms: P(A∪B∪C) = Σ − Σ pairs + triple."],
        examAsked: ["NEB: 'One card is drawn: P(king or heart).' (16/52 = 4/13)"],
        commonMistakes: ["Adding without subtracting the intersection."],
      },
      "c12m-pr-b1l2": {
        keyFacts: ["P(A|B) = P(A ∩ B)/P(B): the denominator restricts to B."],
        edgeCases: ["Independence ⟺ P(A|B) = P(A): know this as the test, not just the intuition."],
        examAsked: ["CEE: 'Are A and B independent if P(A) = 0.4, P(B) = 0.5, P(A∩B) = 0.2?' (yes)"],
        commonMistakes: ["Computing P(A|B) as P(B|A) (they are generally different)."],
      },
      "c12m-pr-b2l1": {
        keyFacts: ["Bayes: posterior ∝ prior × likelihood, normalised by total probability."],
        edgeCases: ["Prior of 0 makes the posterior 0 whatever the evidence: no evidence can revive an impossible hypothesis."],
        examAsked: ["NEB: 'Bag 1 (3 red, 2 white), Bag 2 (1 red, 4 white). A white ball is drawn. P(from bag 2)?' (4/6)"],
        commonMistakes: ["Forgetting the denominator (total probability) in the formula."],
      },
      "c12m-pr-b2l2": {
        keyFacts: ["Binomial: P(X = r) = C(n, r)pʳqⁿ⁻ʳ with E(X) = np and Var(X) = npq."],
        edgeCases: ["The binomial model needs fixed n, constant p and independent trials: dropping any one breaks it."],
        examAsked: ["NEB: 'A die is rolled 4 times. P(two 6s)?' (C(4,2)(1/6)²(5/6)²)", "CEE: 'Mean of a binomial = ?' (np)"],
        commonMistakes: ["Using the multinomial coefficient wrongly when order matters (C(n,r) already accounts for order)."],
      },
    },
  },
};
