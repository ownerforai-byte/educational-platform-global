/**
 * Concept packs: class 12 physics, magnetism and magnetic effect of current.
 * One unit: Biot-Savart, Ampere's law, force on current and moving charge,
 * torque on a loop, moving coil galvanometer and magnetic materials.
 */

import { C, br, leaf, sub, type UnitConcept } from "./unit-concept-kit";
import type { UnitDepth } from "./mindmap-depth";

export const CONCEPTS: Record<string, UnitConcept> = {
  "magnetism-and-magnetic-effect": {
    name: "Magnetism & Magnetic Effect of Current",
    summary: "Magnetic field of currents (Biot-Savart, Ampere), force on conductors and moving charges, torque on a loop, moving coil galvanometer and magnetic materials",
    annotations: [
      { id: "field", label: "Field at a point", formulaOrValue: "B = (μ₀/4π)·nI∫dl·sinθ/r²", examNote: "NEB: Biot-Savart dB = (μ₀/4π)(I dl sinθ)/r²; μ₀/4π = 10⁻⁷ T·m/A and the direction comes from the right-hand rule.", labelX: 130, labelY: 90, targetX: 330, targetY: 190, controlX: 220, controlY: 140, color: C.blue },
      { id: "straight", label: "Long straight wire", formulaOrValue: "B = μ₀I/2πd", examNote: "CEE: B falls as 1/d, field lines are concentric circles; infinite solenoid B = μ₀nI independent of the radius.", labelX: 660, labelY: 90, targetX: 500, targetY: 190, controlX: 590, controlY: 140, color: C.green },
      { id: "ampere", label: "Ampere's circuital law", formulaOrValue: "∮B·dl = μ₀I_enclosed", examNote: "NEB: The loop is imaginary and I_enclosed counts signed current only through it; choose the loop by symmetry.", labelX: 130, labelY: 360, targetX: 340, targetY: 290, controlX: 210, controlY: 350, color: C.amber },
      { id: "force", label: "Force on conductor / charge", formulaOrValue: "F = BIl sinθ · F = qvB sinθ", examNote: "CEE: Maximum when v ⊥ B, zero when parallel; the charge's path is a circle r = mv/qB with period T = 2πm/qB.", labelX: 660, labelY: 360, targetX: 520, targetY: 290, controlX: 600, controlY: 350, color: C.purple },
      { id: "galv", label: "Moving coil galvanometer", formulaOrValue: "I = (k/NBA)·θ · τ = NIAB sinθ", examNote: "NEB: Radial field keeps the plane of the coil parallel to B, so τ = NIAB and the deflection is proportional to I.", labelX: 660, labelY: 460, targetX: 440, targetY: 350, controlX: 560, controlY: 430, color: C.red },
    ],
    renderSvg: () => (
      <g>
        <line x1="250" y1="300" x2="650" y2="300" stroke={C.blue} strokeWidth="4" />
        <polygon points="650,300 632,292 632,308" fill={C.blue} />
        <text x="255" y="288" fill={C.blue} fontSize="10">I</text>
        {[280, 330, 380, 430, 480, 530, 580].map((x) => (
          <circle key={x} cx={x} cy="300" r="4" fill={C.blue} fillOpacity="0.5" />
        ))}
        <ellipse cx="450" cy="300" rx="150" ry="60" fill="none" stroke={C.gray} strokeWidth="1.2" strokeDasharray="6 5" />
        <ellipse cx="450" cy="300" rx="90" ry="36" fill="none" stroke={C.gray} strokeWidth="1.2" strokeDasharray="6 5" />
        <circle cx="450" cy="300" r="7" fill={C.amber} fillOpacity="0.9" />
        <text x="458" y="322" fill={C.amber} fontSize="9">P</text>
        <line x1="450" y1="300" x2="450" y2="262" stroke={C.red} strokeWidth="2" />
        <polygon points="450,262 445,272 455,272" fill={C.red} />
        <text x="455" y="256" fill={C.red} fontSize="10">B</text>
        <text x="380" y="386" fill={C.green} fontSize="10">B = μ₀I/2πd</text>
        <text x="360" y="410" fill={C.gray} fontSize="9">field lines are concentric circles</text>
        <rect x="560" y="120" width="120" height="56" fill={C.purple} fillOpacity="0.12" stroke={C.purple} strokeWidth="1.5" />
        <text x="572" y="144" fill={C.purple} fontSize="9">F = BIl sinθ</text>
        <text x="572" y="160" fill={C.purple} fontSize="9">F = qvB sinθ</text>
        <rect x="200" y="150" width="120" height="56" fill={C.amber} fillOpacity="0.1" stroke={C.amber} strokeWidth="1.5" />
        <text x="212" y="174" fill={C.amber} fontSize="9">∮B·dl = μ₀I</text>
        <text x="212" y="190" fill={C.amber} fontSize="9">(Ampere)</text>
        <path d="M 620 420 q 40 20 80 0" fill="none" stroke={C.red} strokeWidth="2" />
        <text x="610" y="444" fill={C.red} fontSize="9">τ = NIAB</text>
      </g>
    ),
    branches: [
      br("uc-mag-field", "Fields of Currents", C.blue, -60, 1, [
        sub("uc-mag-1", "Biot-Savart & Ampere", "Field of a wire, loop and solenoid.", [
          leaf("c12p-mg-b1l1", "Biot-Savart law", "Field of an element, applied to a straight wire", "dB = (μ₀/4π)(I dl sinθ)/r² · B = μ₀I/2πd", "NEB: State the law, then integrate for a long wire: B = μ₀I/2πd, direction by the right-hand rule.", 1),
          leaf("c12p-mg-b1l2", "Ampere's circuital law", "Line integral equals μ₀ times enclosed current", "∮B·dl = μ₀I_enclosed · B = μ₀nI (solenoid)", "CEE: Use it for a solenoid or toroid where symmetry makes B constant on the loop; quoting it for a finite wire is wrong.", 2),
        ]),
      ]),
      br("uc-mag-force", "Forces & Galvanometer", C.amber, 60, 2, [
        sub("uc-mag-2", "Force, Torque & Meters", "Conductors, charges, loops and the moving coil.", [
          leaf("c12p-mg-b2l1", "Force on conductor & moving charge", "F = BIl sinθ and F = qvB sinθ", "F = BIl sinθ · F = qvB sinθ · r = mv/qB", "NEB: The magnetic force is always perpendicular to v, so it does no work and changes direction only.", 1),
          leaf("c12p-mg-b2l2", "Torque on a loop & galvanometer", "Magnetic moment and the moving coil meter", "τ = NIAB sinθ · I = (k/NBA)·θ", "CEE: A radial field makes sinθ = 1 for every position, so galvanometer deflection is linear in current.", 2),
        ]),
      ]),
    ],
  },
};

export const SUBJECTS: Record<string, string> = {
  "magnetism-and-magnetic-effect": "physics",
};

export const DEPTH: Record<string, UnitDepth> = {
  "magnetism-and-magnetic-effect": {
    unitFacts: [
      "The magnetic force F = qv × B is always perpendicular to v, so it does NO work: a charged particle moves in a circle at constant speed with period T = 2πm/qB, independent of speed.",
      "Ampere's circuital law ∮B·dl = μ₀I_enclosed gives the long straight wire B = μ₀I/2πd, the infinite solenoid B = μ₀nI and the toroid B = μ₀NI/2πr.",
      "Parallel currents attract, antiparallel currents repel, with force per unit length F/L = μ₀I₁I₂/2πd.",
    ],
    unitEdgeCases: [
      "A charge moving parallel to B feels no magnetic force (F = qvB sinθ, θ = 0), and a charge at rest feels none either.",
      "Biot-Savart's dB along the axis of a current loop is B = μ₀I/2R at the centre; far away it falls as a dipole, B ∝ 1/r³, not 1/r².",
      "The magnetic field of a current element is not conservative / not radial: field lines close on themselves, so there is no magnetic monopole and ∮B·dl is not always zero.",
    ],
    unitExamAsked: [
      "NEB: 'State Biot-Savart law and use it to find the magnetic field due to a long straight current-carrying conductor.'",
      "NEB: 'State Ampere's circuital law and apply it to an infinitely long solenoid.'",
      "CEE: 'An electron moves with 10⁷ m/s perpendicular to a 0.1 T field. Find the radius of its path.'",
    ],
    unitCommonMistakes: [
      "Using the left-hand rule or dropping sinθ in F = BIl sinθ; the maximum force needs the conductor perpendicular to B.",
      "Confusing the magnetic force's direction with the velocity's: F is perpendicular to BOTH v and B, so the speed never changes, only the direction.",
      "Taking B = μ₀I/2πd for a field at a point on the wire's axis (B = 0 there) or inside a thick wire (B = μ₀Ir/2πR², rising linearly).",
    ],
    leaves: {
      "c12p-mg-b1l1": {
        keyFacts: [
          "dB = (μ₀/4π)(I dl sinθ)/r²: the field is zero along the element's axis (θ = 0) and maximum perpendicular to it.",
          "For a long straight wire B = μ₀I/2πd and for a circular loop at the centre B = μ₀I/2R; a solenoid is many loops stacked, B = μ₀nI.",
        ],
        edgeCases: [
          "At the centre of a circular loop, dB from every element adds perpendicular to the plane; at a point on the axis B = μ₀IR²/2(R² + x²)^{3/2}.",
          "Inside a thick wire (radius R) B grows linearly: B = μ₀Ir/2πR² for r < R, then falls as 1/r outside.",
        ],
        examAsked: [
          "NEB: 'Derive B = μ₀I/2πd for a long straight conductor using Biot-Savart law.'",
          "CEE: 'Find B at 5 cm from a 10 A straight wire.'",
        ],
        commonMistakes: [
          "Forgetting the μ₀/4π factor or mixing it with the 1/2π in the integrated result.",
          "Adding field magnitudes from two wires without considering their directions (they may cancel at a midpoint).",
        ],
      },
      "c12p-mg-b1l2": {
        keyFacts: [
          "Ampere's law is the magnetic analogue of Gauss's law: it converts a symmetric field problem into an algebra problem.",
          "For an ideal solenoid B = μ₀nI inside and ≈ 0 outside; for a toroid B = μ₀NI/2πr, zero outside the doughnut.",
        ],
        edgeCases: [
          "The enclosed current counts only current passing THROUGH the Amperian loop; a loop that circles no wire gives ∮B·dl = 0 without B being zero everywhere.",
          "A solenoid's B near the open ends is ≈ μ₀nI/2, half the inside value.",
        ],
        examAsked: [
          "NEB: 'State and explain Ampere's circuital law. Use it to find B inside a long solenoid.'",
          "CEE: 'A solenoid of 1000 turns per metre carries 2 A. Find B inside.'",
        ],
        commonMistakes: [
          "Treating ∮B·dl as the total field times loop length even when B is not constant along the loop.",
          "Using n = total turns instead of turns per metre in B = μ₀nI.",
        ],
      },
      "c12p-mg-b2l1": {
        keyFacts: [
          "F = qvB sinθ is perpendicular to both v and B (F = qv × B): for a negative charge the direction flips.",
          "A charge in a uniform B moves in a circle of radius r = mv/qB and period T = 2πm/qB; a helical path appears if v has a component along B.",
        ],
        edgeCases: [
          "θ = 0 or 180° gives zero force, so a charge can travel along a field line unaccelerated.",
          "For a current-carrying conductor the same force reads F = BIl sinθ; between parallel wires F/L = μ₀I₁I₂/2πd.",
        ],
        examAsked: [
          "NEB: 'Derive the expression for the force on a current-carrying conductor in a magnetic field.'",
          "CEE: 'A proton enters a 0.5 T field with 2×10⁶ m/s perpendicular. Find r.'",
        ],
        commonMistakes: [
          "Writing F = qvB without sinθ or using θ as the angle between v and the force.",
          "Expecting the magnetic force to change the particle's speed or kinetic energy.",
        ],
      },
      "c12p-mg-b2l2": {
        keyFacts: [
          "A current loop behaves as a magnetic dipole of moment M = NIA, with torque τ = NIAB sinθ and potential energy U = −MB cosθ.",
          "A moving coil galvanometer uses a radial field so θ between the coil plane and B is always 0: τ = NIAB and I = (k/NBA)·θ with k the restoring couple per radian.",
        ],
        edgeCases: [
          "When the coil plane is perpendicular to B, sinθ = 0 and the torque vanishes even though B is maximum there.",
          "An ammeter is a galvanometer with a low shunt in parallel (multiplying factor g = 1 + G/S); a voltmeter adds a high series resistance.",
        ],
        examAsked: [
          "NEB: 'Derive the torque on a current-carrying rectangular coil in a uniform magnetic field.'",
          "CEE: 'How is a galvanometer converted into an ammeter?'",
        ],
        commonMistakes: [
          "Using θ as the angle between the coil's normal and B in one formula and between the plane and B in another.",
          "Putting the shunt in series for an ammeter instead of in parallel.",
        ],
      },
    },
  },
};
