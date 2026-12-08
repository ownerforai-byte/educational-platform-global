/**
 * Concept packs: class 12 mathematics, applications batch.
 * Build entries with the shared kit; see unit-concepts-extra.ts for the rules.
 */

import { C, br, leaf, sub, type UnitConcept } from "./unit-concept-kit";

export const CLASS12_MATHS_C: Record<string, UnitConcept> = {
  "linear-programming": {
    name: "Linear Programming",
    summary: "Formulating a LPP, the feasible region, graphical method and optimisation",
    annotations: [
      { id: "obj", label: "Objective function", formulaOrValue: "Maximise/minimise Z = ax + by", examNote: "NEB: Z is what you optimise; state whether it is max or min.", labelX: 130, labelY: 90, targetX: 330, targetY: 190, controlX: 220, controlY: 140, color: C.blue },
      { id: "cons", label: "Constraints", formulaOrValue: "Inequalities: ax + by ≤ c, x, y ≥ 0", examNote: "CEE: Non-negative constraints (x, y ≥ 0) are always part of a real LPP.", labelX: 660, labelY: 90, targetX: 500, targetY: 190, controlX: 590, controlY: 140, color: C.green },
      { id: "feas", label: "Feasible region", formulaOrValue: "Region satisfying ALL constraints", examNote: "NEB: Shade the feasible region; its corners are the candidate solutions.", labelX: 120, labelY: 360, targetX: 340, targetY: 290, controlX: 210, controlY: 350, color: C.amber },
      { id: "corner", label: "Corner-point theorem", formulaOrValue: "The optimum lies at a corner of the feasible region", examNote: "CEE: Evaluate Z at every corner: the extreme value is the answer.", labelX: 660, labelY: 360, targetX: 520, targetY: 290, controlX: 600, controlY: 350, color: C.purple },
      { id: "unb", label: "Special cases", formulaOrValue: "Unbounded region · no feasible region", examNote: "NEB: A problem may have no solution (empty region) or an unbounded optimum.", labelX: 430, labelY: 460, targetX: 440, targetY: 350, controlX: 435, controlY: 410, color: C.red },
    ],
    renderSvg: () => (
      <g>
        <line x1="150" y1="400" x2="700" y2="400" stroke={C.gray} strokeWidth="2" />
        <line x1="150" y1="400" x2="150" y2="140" stroke={C.gray} strokeWidth="2" />
        <polygon points="150,400 150,200 320,140 560,260 540,400" fill={C.green} fillOpacity="0.15" stroke={C.green} strokeWidth="2.5" />
        {[[150, 200], [320, 140], [560, 260], [540, 400], [150, 400]].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="6" fill={C.red} />
        ))}
        <text x="360" y="300" fill={C.green} fontSize="11" fontWeight="bold">feasible region</text>
        <text x="680" y="420" fill={C.gray} fontSize="10">x</text>
        <text x="130" y="150" fill={C.gray} fontSize="10">y</text>
        <text x="450" y="450" fill={C.red} textAnchor="middle" fontSize="10">optimum at a corner point</text>
      </g>
    ),
    branches: [
      br("uc-lp-form", "Formulation", C.blue, -60, 1, [
        sub("uc-lp-1", "Word Problem → Model", "Translate the story.", [
          leaf("c12m-lp-b1l1", "Identifying variables & constraints", "Let x, y be the real-world quantities", "ax + by ≤ c, x, y ≥ 0", "NEB: Define x and y in words, list each constraint, then state Z.", 1),
          leaf("c12m-lp-b1l2", "Objective function", "What is maximised/minimised", "Z = profit or cost", "CEE: Profit → maximise; cost → minimise: get the direction right.", 2),
        ]),
      ]),
      br("uc-lp-solve", "Graphical Solution", C.amber, 0, 2, [
        sub("uc-lp-2", "Plot, Corner, Evaluate", "The algorithm.", [
          leaf("c12m-lp-b2l1", "Graphing the region", "Plot each line, test a point", "shade the common region", "NEB: Draw all constraint lines, shade the feasible region and mark its corners.", 1),
          leaf("c12m-lp-b2l2", "Corner evaluation", "Best Z among corners", "Z at each vertex", "CEE: If two corners tie, every point on that edge is optimal.", 2),
        ]),
      ]),
    ],
  },

  probability: {
    name: "Probability",
    summary: "Conditional probability, independence, Bayes' theorem and random variables",
    annotations: [
      { id: "def", label: "Probability", formulaOrValue: "P(A) = n(A)/n(S) · 0 ≤ P ≤ 1", examNote: "NEB: Equally likely outcomes only: state the sample space first.", labelX: 130, labelY: 90, targetX: 330, targetY: 190, controlX: 220, controlY: 140, color: C.blue },
      { id: "add", label: "Addition rule", formulaOrValue: "P(A ∪ B) = P(A) + P(B) − P(A ∩ B)", examNote: "CEE: Mutually exclusive ⇒ P(A ∩ B) = 0; then just add.", labelX: 660, labelY: 90, targetX: 500, targetY: 190, controlX: 590, controlY: 140, color: C.green },
      { id: "cond", label: "Conditional probability", formulaOrValue: "P(A|B) = P(A ∩ B)/P(B)", examNote: "NEB: 'Given B' restricts the sample space to B.", labelX: 120, labelY: 360, targetX: 340, targetY: 290, controlX: 210, controlY: 350, color: C.amber },
      { id: "indep", label: "Independence", formulaOrValue: "P(A ∩ B) = P(A)·P(B) ⟺ P(A|B) = P(A)", examNote: "CEE: Independent ≠ mutually exclusive (mutually exclusive events are dependent unless one has P = 0).", labelX: 660, labelY: 360, targetX: 520, targetY: 290, controlX: 600, controlY: 350, color: C.purple },
      { id: "bayes", label: "Bayes' theorem", formulaOrValue: "P(Aᵢ|B) = P(Aᵢ)P(B|Aᵢ)/Σ P(Aⱼ)P(B|Aⱼ)", examNote: "NEB: Use the tree diagram (prior probabilities on branches) to avoid formula errors.", labelX: 430, labelY: 460, targetX: 440, targetY: 350, controlX: 435, controlY: 410, color: C.red },
    ],
    renderSvg: () => (
      <g>
        <ellipse cx="330" cy="280" rx="130" ry="85" fill={C.blue} fillOpacity="0.1" stroke={C.blue} strokeWidth="2" />
        <ellipse cx="520" cy="280" rx="130" ry="85" fill={C.green} fillOpacity="0.1" stroke={C.green} strokeWidth="2" />
        <text x="245" y="285" fill={C.blue} fontSize="13" fontWeight="bold">A</text>
        <text x="605" y="285" fill={C.green} fontSize="13" fontWeight="bold">B</text>
        <text x="425" y="285" fill={C.amber} fontSize="11" fontWeight="bold" textAnchor="middle">A∩B</text>
        <rect x="200" y="130" width="450" height="250" rx="12" fill="none" stroke={C.gray} strokeWidth="1.5" strokeDasharray="5 4" />
        <text x="640" y="150" fill={C.gray} fontSize="10">S (sample space)</text>
      </g>
    ),
    branches: [
      br("uc-pr-basic", "Basic Probability", C.blue, -60, 1, [
        sub("uc-pr-1", "Counting and Rules", "From the sample space.", [
          leaf("c12m-pr-b1l1", "Classical definition & addition rule", "Equally likely outcomes", "P(A∪B) = P(A)+P(B)−P(A∩B)", "NEB: One card from a deck: find P(king or heart). (16/52)", 1),
          leaf("c12m-pr-b1l2", "Conditional & independence", "Given B, then untest dependence", "P(A|B) = P(A∩B)/P(B)", "CEE: Test whether two events are independent by comparing P(A∩B) with P(A)P(B).", 2),
        ]),
      ]),
      br("uc-pr-bayes", "Bayes & Random Variables", C.purple, 0, 2, [
        sub("uc-pr-2", "Updating and Distributions", "Reverse the condition.", [
          leaf("c12m-pr-b2l1", "Bayes' theorem", "Posterior from prior × likelihood", "P(Aᵢ|B) = P(Aᵢ)P(B|Aᵢ)/Σ…", "NEB: Two bags with different balls; a white ball is drawn. Find P(it came from bag 1).", 1),
          leaf("c12m-pr-b2l2", "Random variable & binomial", "Discrete X, its distribution", "P(X = r) = C(n, r)pʳqⁿ⁻ʳ · E(X) = np", "CEE: A coin tossed 5 times: P(exactly 2 heads). (10/32)", 2),
        ]),
      ]),
    ],
  },
};

export const CLASS12_MATHS_C_SUBJECTS: Record<string, string> = {
  "linear-programming": "mathematics",
  probability: "mathematics",
};
