/**
 * Concept packs: class 11 physics, electrostatics batch.
 * Build entries with the shared kit; see unit-concepts-extra.ts for the rules.
 */

import { C, br, leaf, sub, type UnitConcept } from "./unit-concept-kit";
import type { UnitDepth } from "./mindmap-depth";

export const CONCEPTS: Record<string, UnitConcept> = {
  "potential-potential-difference-and-potential-energy": {
    name: "Electric Potential & Potential Energy",
    summary: "Potential, potential difference, potential energy, electron volt, equipotential surfaces and potential gradient",
    annotations: [
      { id: "pot", label: "Electric potential", formulaOrValue: "V = W/q = kQ/r", examNote: "NEB: Potential is a scalar; define it as work per unit positive charge brought from infinity.", labelX: 130, labelY: 90, targetX: 330, targetY: 190, controlX: 220, controlY: 140, color: C.blue },
      { id: "diff", label: "Potential difference", formulaOrValue: "V_AB = V_A − V_B = W_AB/q", examNote: "CEE: A voltmeter measures a difference, never the absolute potential of one point.", labelX: 660, labelY: 90, targetX: 500, targetY: 190, controlX: 590, controlY: 140, color: C.green },
      { id: "pe", label: "Potential energy", formulaOrValue: "U = kq₁q₂/r", examNote: "NEB: U belongs to the pair; state the sign (like charges +, unlike −).", labelX: 130, labelY: 360, targetX: 340, targetY: 290, controlX: 210, controlY: 350, color: C.amber },
      { id: "ev", label: "Electron volt", formulaOrValue: "1 eV = 1.6×10⁻¹⁹ J", examNote: "CEE: Work moving an electron through 1 V; convert to joules before using ½mv².", labelX: 660, labelY: 360, targetX: 520, targetY: 290, controlX: 600, controlY: 350, color: C.purple },
      { id: "equi", label: "Equipotential & gradient", formulaOrValue: "E = −dV/dr", examNote: "NEB: Equipotentials are perpendicular to field lines; no work is done along one.", labelX: 660, labelY: 460, targetX: 440, targetY: 350, controlX: 560, controlY: 430, color: C.red },
    ],
    renderSvg: () => (
      <g>
        <circle cx="450" cy="260" r="140" fill="none" stroke={C.gray} strokeWidth="1.2" strokeDasharray="6 5" />
        <circle cx="450" cy="260" r="95" fill="none" stroke={C.gray} strokeWidth="1.2" strokeDasharray="6 5" />
        <circle cx="450" cy="260" r="50" fill="none" stroke={C.gray} strokeWidth="1.2" strokeDasharray="6 5" />
        <circle cx="450" cy="260" r="12" fill={C.red} fillOpacity="0.85" />
        <text x="457" y="245" fill={C.red} fontSize="10">+Q</text>
        <line x1="462" y1="260" x2="545" y2="260" stroke={C.blue} strokeWidth="2" />
        <polygon points="545,260 537,255 537,265" fill={C.blue} />
        <line x1="438" y1="248" x2="375" y2="195" stroke={C.blue} strokeWidth="2" />
        <polygon points="375,195 385,198 381,206" fill={C.blue} />
        <line x1="438" y1="272" x2="375" y2="325" stroke={C.blue} strokeWidth="2" />
        <polygon points="375,325 381,314 385,322" fill={C.blue} />
        <text x="500" y="320" fill={C.blue} fontSize="10">E = −dV/dr</text>
        <text x="300" y="250" fill={C.amber} fontSize="10">V = kQ/r</text>
        <text x="300" y="265" fill={C.amber} fontSize="10">U = qV</text>
        <text x="290" y="195" fill={C.gray} fontSize="9">equipotentials</text>
      </g>
    ),
    branches: [
      br("uc-ep-pot", "Potential", C.blue, -60, 1, [
        sub("uc-ep-1", "Potential & Difference", "V, ΔV and the volt.", [
          leaf("c11p-ep-b1l1", "Electric potential", "Work per unit charge from infinity", "V = kQ/r", "NEB: Define V = W/q and note that V at the centre of a charged shell is kQ/R, not zero.", 1),
          leaf("c11p-ep-b1l2", "Potential difference", "The measurable quantity", "V_AB = V_A − V_B", "CEE: In a uniform field V_AB = E·d, so state that the field points from high to low potential.", 2),
        ]),
      ]),
      br("uc-ep-energy", "Energy & Field", C.amber, 60, 2, [
        sub("uc-ep-2", "Potential Energy", "U of a pair, eV, gradient.", [
          leaf("c11p-ep-b2l1", "Potential energy of a pair", "Work stored in the configuration", "U = kq₁q₂/r", "NEB: Like charges give U > 0 (repulsion), unlike charges U < 0; the answer must state the sign.", 1),
          leaf("c11p-ep-b2l2", "Electron volt & gradient", "Energy unit and field link", "1 eV = 1.6×10⁻¹⁹ J · E = −dV/dr", "CEE: Convert eV to joules before using ½mv², and remember E points toward decreasing V.", 2),
        ]),
      ]),
    ],
  },

  capacitor: {
    name: "Capacitor & Capacitance",
    summary: "Capacitance, parallel-plate capacitor, series/parallel combinations, stored energy and dielectrics",
    annotations: [
      { id: "cap", label: "Capacitance", formulaOrValue: "C = Q/V", examNote: "NEB: C depends only on geometry and the dielectric, not on the charge it happens to hold.", labelX: 130, labelY: 90, targetX: 330, targetY: 190, controlX: 220, controlY: 140, color: C.blue },
      { id: "pp", label: "Parallel plate", formulaOrValue: "C = ε₀A/d (air) · ε₀εᵣA/d", examNote: "CEE: Inserting a dielectric multiplies C by K = εᵣ while the field inside drops by K.", labelX: 660, labelY: 90, targetX: 500, targetY: 190, controlX: 590, controlY: 140, color: C.green },
      { id: "comb", label: "Combinations", formulaOrValue: "Series 1/C = Σ1/Cᵢ · Parallel C = ΣCᵢ", examNote: "NEB: Series behaves opposite to resistors: the same Q, voltage shared.", labelX: 130, labelY: 360, targetX: 340, targetY: 290, controlX: 210, controlY: 350, color: C.amber },
      { id: "energy", label: "Stored energy", formulaOrValue: "U = ½CV² = ½QV = Q²/2C", examNote: "CEE: When the battery is disconnected, Q is fixed, so use U = Q²/2C for dielectric changes.", labelX: 660, labelY: 360, targetX: 520, targetY: 290, controlX: 600, controlY: 350, color: C.purple },
      { id: "diel", label: "Dielectric & displacement", formulaOrValue: "D = ε₀E + P", examNote: "NEB: Polarization reduces the net field; the stored charge is unchanged when isolated.", labelX: 660, labelY: 460, targetX: 440, targetY: 350, controlX: 560, controlY: 430, color: C.red },
    ],
    renderSvg: () => (
      <g>
        <line x1="330" y1="170" x2="570" y2="170" stroke={C.slate} strokeWidth="4" />
        <line x1="330" y1="290" x2="570" y2="290" stroke={C.slate} strokeWidth="4" />
        <rect x="330" y="170" width="240" height="120" fill={C.blue} fillOpacity="0.08" />
        {[360, 410, 460, 510].map((x) => (
          <g key={x}>
            <line x1={x} y1="185" x2={x} y2="215" stroke={C.red} strokeWidth="2" />
            <line x1={x} y1="275" x2={x} y2="245" stroke={C.blue} strokeWidth="2" />
          </g>
        ))}
        <text x="300" y="162" fill={C.red} fontSize="10">+Q</text>
        <text x="300" y="300" fill={C.blue} fontSize="10">−Q</text>
        <line x1="330" y1="230" x2="220" y2="230" stroke={C.amber} strokeWidth="2" />
        <line x1="570" y1="230" x2="680" y2="230" stroke={C.amber} strokeWidth="2" />
        <text x="175" y="234" fill={C.amber} fontSize="10">V</text>
        <text x="580" y="150" fill={C.green} fontSize="10">A</text>
        <text x="580" y="310" fill={C.green} fontSize="10">d</text>
        <text x="420" y="330" fill={C.gray} fontSize="9">E = V/d</text>
      </g>
    ),
    branches: [
      br("uc-cap-basics", "Capacitance", C.blue, -60, 1, [
        sub("uc-cap-1", "Definition & Geometry", "C from geometry.", [
          leaf("c11p-cap-b1l1", "Capacitance", "Charge stored per volt", "C = Q/V", "NEB: Define capacitance and state its unit farad; C is geometry, not charge.", 1),
          leaf("c11p-cap-b1l2", "Parallel plate capacitor", "Field between plates", "C = ε₀A/d", "CEE: Derive it from E = σ/ε₀ and V = Ed, and state that the field is uniform near the centre.", 2),
        ]),
      ]),
      br("uc-cap-network", "Networks & Energy", C.amber, 60, 2, [
        sub("uc-cap-2", "Combinations & Storage", "Series, parallel, ½CV².", [
          leaf("c11p-cap-b2l1", "Series & parallel", "Opposite to resistors", "1/Cₛ = Σ1/Cᵢ · Cₚ = ΣCᵢ", "NEB: In series every capacitor holds the same Q; in parallel every one sees the same V.", 1),
          leaf("c11p-cap-b2l2", "Energy & dielectric", "Where the joules live", "U = ½CV² · K = εᵣ", "CEE: With the battery connected V is fixed; disconnected Q is fixed — say which before using U = ½CV².", 2),
        ]),
      ]),
    ],
  },
};

export const SUBJECTS: Record<string, string> = {
  "potential-potential-difference-and-potential-energy": "physics",
  capacitor: "physics",
};

export const DEPTH: Record<string, UnitDepth> = {
  "potential-potential-difference-and-potential-energy": {
    unitFacts: [
      "Potential is a SCALAR: the potential at a point is the algebraic sum of kQ/r terms, so a positive and a negative charge can cancel to zero V while the field there is not zero.",
      "V and E are linked by E = −dV/dr: the field always points toward decreasing potential, and its magnitude is the steepness of the V hill.",
      "1 eV = 1.6×10⁻¹⁹ J is the energy unit of choice in atomic physics; voltages in the kV range give keV energies for electrons.",
    ],
    unitEdgeCases: [
      "Inside a charged conducting shell V = kQ/R (constant, same as the surface) while E = 0: zero field does NOT mean zero potential.",
      "At the midpoint between two equal charges V doubles (same sign) or cancels (opposite sign), but E cancels for same sign and doubles for opposite sign.",
      "A point charge gives V → ∞ at r = 0; the formula only applies outside the charge distribution.",
    ],
    unitExamAsked: [
      "NEB: 'Derive an expression for the electric potential at a point due to a point charge.' — integrate −E·dr from infinity, giving V = kQ/r.",
      "NEB: 'What are equipotential surfaces? Show that they are perpendicular to field lines.' — no work is done moving along one, so E·dl = 0.",
      "CEE: 'An electron is accelerated through 100 V. Find its kinetic energy in eV and J.' — 100 eV = 1.6×10⁻¹⁷ J.",
    ],
    unitCommonMistakes: [
      "Adding potentials as vectors. V is scalar: add the numbers with their signs, do not take a resultant direction.",
      "Using V = kQ/r for a point INSIDE a solid sphere of charge; inside a uniformly charged solid sphere V = kQ(3R² − r²)/2R³.",
      "Forgetting the sign of the charge when computing U = kq₁q₂/r, then reporting positive energy for an attractive pair.",
    ],
    leaves: {
      "c11p-ep-b1l1": {
        keyFacts: [
          "Potential is defined with a POSITIVE test charge: V = W/q. For a negative source charge V is negative, since work is done BY the field bringing a positive charge in.",
          "For a charged conducting sphere V at the centre equals kQ/R, the surface value — the whole conductor is one equipotential.",
        ],
        edgeCases: [
          "A grounded conductor has V = 0 but E ≠ 0 near it; V = 0 is a reference choice plus induced charge, not the absence of field.",
          "V = kQ/r fails for r smaller than the charge distribution's size; use the inside-sphere formula instead.",
        ],
        examAsked: [
          "NEB: 'Define electric potential and derive V = kQ/r for a point charge.'",
          "CEE: 'Four charges +q at the corners of a square side a. Find V at the centre.' — V = 4kq/(a/√2).",
        ],
        commonMistakes: [
          "Writing V = kQ/r² by confusion with the field E = kQ/r²; V falls as 1/r, E as 1/r².",
          "Dropping the charge's sign in a superposition, so a cancellation point is missed.",
        ],
      },
      "c11p-ep-b1l2": {
        keyFacts: [
          "Potential difference is the measurable quantity: V_A − V_B = W_AB/q, which is exactly what a voltmeter reports.",
          "In a uniform field, ΔV = E·d along a field line; the field points from high V to low V.",
        ],
        edgeCases: [
          "Moving along an equipotential gives ΔV = 0 hence zero work, even if the path is long.",
          "Voltage is path-independent in electrostatics because E is conservative; the same is not true in induced (non-conservative) fields.",
        ],
        examAsked: [
          "NEB: 'Show that the work done in moving a charge along an equipotential surface is zero.'",
          "CEE: 'Two plates 2 mm apart carry a 60 V difference. Find E.' — E = 60/0.002 = 3×10⁴ V/m.",
        ],
        commonMistakes: [
          "Reporting a single point's potential from a voltmeter reading; meters only compare two terminals.",
          "Using E = V/d for a field that is not uniform.",
        ],
      },
      "c11p-ep-b2l1": {
        keyFacts: [
          "U = kq₁q₂/r is the shared energy of the PAIR: assign it to one charge alone and the bookkeeping breaks.",
          "Positive U (repulsion) means energy is released as the charges separate; negative U (attraction) means energy is released as they come closer.",
        ],
        edgeCases: [
          "For three or more charges sum over every pair, e.g. k(q₁q₂/r₁₂ + q₁q₃/r₁₃ + q₂q₃/r₂₃), not over charges.",
          "For a dipole U = −pE cos θ in a uniform field; the potential energy is minimum when p is aligned with E.",
        ],
        examAsked: [
          "NEB: 'Calculate the work to bring a charge q from infinity to distance r from Q.'",
          "CEE: 'Find the potential energy of two protons 1 fm apart.' — U = k e²/r ≈ 1.4 MeV.",
        ],
        commonMistakes: [
          "Double-counting each pair (adding both q₁q₂ and q₂q₁ terms).",
          "Confusing U = qV (charge in an external potential) with U = kq₁q₂/r (energy of a pair).",
        ],
      },
      "c11p-ep-b2l2": {
        keyFacts: [
          "1 eV is the work moving one elementary charge through 1 V: 1.6×10⁻¹⁹ J; so 1 keV ≈ 1.6×10⁻¹⁶ J.",
          "E = −dV/dr means the field magnitude equals the potential gradient; the minus sign says E points downhill.",
        ],
        edgeCases: [
          "Along a direction where V is constant, dV/dr = 0 and the component of E along it vanishes.",
          "eV is an energy, not a voltage: an 'accelerating potential of 5 eV' is loose language for 5 V.",
        ],
        examAsked: [
          "NEB: 'Define electron volt and express it in joules.'",
          "CEE: 'An electron accelerated from rest through 200 V. Find its speed.' — ½mv² = 200 eV → v ≈ 8.4×10⁶ m/s.",
        ],
        commonMistakes: [
          "Substituting eV directly into ½mv² without converting to joules first.",
          "Dropping the minus sign in E = −dV/dr and concluding the field points toward rising potential.",
        ],
      },
    },
  },

  capacitor: {
    unitFacts: [
      "Capacitance is purely geometric: C = ε₀A/d for parallel plates in air, multiplied by εᵣ with a dielectric; it does not depend on Q or V.",
      "Series capacitors add like parallel RESISTORS (reciprocally), parallel capacitors add directly: 1/Cₛ = Σ1/Cᵢ, Cₚ = ΣCᵢ.",
      "The energy ½CV² lives in the FIELD between the plates: energy density u = ½ε₀E².",
    ],
    unitEdgeCases: [
      "Battery CONNECTED → V fixed, Q changes with the dielectric; battery DISCONNECTED → Q fixed, V drops. The energy behaviour reverses between the two cases.",
      "Inserting a dielectric (K > 1) always increases C; with the battery connected the stored energy rises, disconnected it falls.",
      "A capacitor passes no steady DC after charging: it blocks current once fully charged, which is why it is an 'open circuit' in DC analysis.",
    ],
    unitExamAsked: [
      "NEB: 'Derive the expression C = ε₀A/d for a parallel plate capacitor.'",
      "NEB: 'Find the equivalent capacitance of two capacitors in series and in parallel.'",
      "CEE: 'Find the energy stored in a 4 μF capacitor charged to 200 V.' — U = ½·4×10⁻⁶·(200)² = 0.08 J.",
    ],
    unitCommonMistakes: [
      "Using U = ½CV² unchanged after disconnecting the battery: with Q fixed, U = Q²/2C, and inserting a dielectric lowers it.",
      "Adding series capacitances like resistors (Cₛ = C₁ + C₂) instead of reciprocals.",
      "Forgetting that in a series combination the smaller capacitor holds the LARGER share of the voltage.",
    ],
    leaves: {
      "c11p-cap-b1l1": {
        keyFacts: [
          "Farad is huge: most practical capacitors are pF, nF or μF; 1 μF = 10⁻⁶ F.",
          "C = Q/V means doubling the charge on an isolated capacitor doubles its voltage, leaving C unchanged.",
        ],
        edgeCases: [
          "At Q = 0 the definition C = Q/V still holds via V = 0; C is not undefined, use the geometry formula.",
          "Capacitors store energy but dissipate it when discharged through a resistor: half the stored energy goes to the resistor in charging from a fixed source.",
        ],
        examAsked: [
          "NEB: 'Define capacitance and write its SI unit.'",
          "CEE: 'A 10 μF capacitor holds 50 μC. Find V.' — V = 50×10⁻⁶/10×10⁻⁶ = 5 V.",
        ],
        commonMistakes: [
          "Treating C as depending on the stored charge; changing Q does not change C.",
          "Mixing μ (10⁻⁶) with m (10⁻³) prefixes in the final answer.",
        ],
      },
      "c11p-cap-b1l2": {
        keyFacts: [
          "The field between the plates is uniform: E = σ/ε₀ = V/d, except near the edges where fringing occurs.",
          "With a dielectric filling the gap C becomes εᵣε₀A/d while, at fixed Q, E drops by εᵣ.",
        ],
        edgeCases: [
          "Thick plates or a partial dielectric need the gap treated as capacitors in SERIES: C = ε₀A/(d_t/K + d_air).",
          "The formula assumes the plate separation is small compared with the plate dimensions, otherwise edge effects dominate.",
        ],
        examAsked: [
          "NEB: 'Derive C = ε₀A/d for a parallel plate capacitor.'",
          "CEE: 'A parallel plate capacitor of area 200 cm² and separation 1 mm. Find C.' — C = ε₀A/d ≈ 1.77×10⁻¹⁰ F.",
        ],
        commonMistakes: [
          "Using centimetres directly instead of metres in ε₀A/d.",
          "Assuming E = V/d holds outside the capacitor, where the field is not uniform.",
        ],
      },
      "c11p-cap-b2l1": {
        keyFacts: [
          "Series: same Q on every capacitor, voltages add; parallel: same V, charges add.",
          "Series equivalent is SMALLER than the smallest member; parallel equivalent is larger than the largest.",
        ],
        edgeCases: [
          "A series string's voltage divides inversely with C: the smallest capacitor takes the largest share (and can break down).",
          "With one capacitor shorted in parallel, the whole combination becomes that one's capacitance.",
        ],
        examAsked: [
          "NEB: 'Three 3 μF capacitors. Find the equivalent in series and parallel.' — 1 μF and 9 μF.",
          "CEE: 'Two capacitors 2 μF and 4 μF in series across 12 V. Find Q.' — Cₛ = 4/3 μF, Q = 16 μC.",
        ],
        commonMistakes: [
          "Adding series capacitances directly (like resistors in series).",
          "Assuming equal voltage across series capacitors rather than equal charge.",
        ],
      },
      "c11p-cap-b2l2": {
        keyFacts: [
          "Three equivalent energy forms U = ½CV² = ½QV = Q²/2C teach which quantity is fixed by the experiment.",
          "A dielectric K > 1 multiplies C; polarization rotates molecular dipoles to oppose the field, and D = ε₀E + P tracks the free charge.",
        ],
        edgeCases: [
          "Battery connected: U = ½CV² rises by factor K when a dielectric is inserted (V fixed, C rises).",
          "Battery disconnected: U = Q²/2C falls by factor K (Q fixed) — the capacitor pulls the dielectric in and does work.",
        ],
        examAsked: [
          "NEB: 'Derive the energy stored in a capacitor and discuss the effect of a dielectric.'",
          "CEE: 'A 2 μF capacitor charged to 100 V is disconnected, then a dielectric K = 2 fills it. Find the new V and U.'",
        ],
        commonMistakes: [
          "Using ½CV² with the OLD C after a dielectric is inserted.",
          "Claiming the energy rises in both connected and disconnected cases; the fixed quantity decides the sign of the change.",
        ],
      },
    },
  },
};

