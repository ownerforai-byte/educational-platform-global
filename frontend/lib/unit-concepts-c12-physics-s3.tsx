/**
 * Concept packs: class 12 physics, electromagnetic induction.
 * Build entries with the shared kit; see unit-concepts-extra.ts for the rules.
 */

import { C, br, leaf, sub, type UnitConcept } from "./unit-concept-kit";
import type { UnitDepth } from "./mindmap-depth";

export const CONCEPTS: Record<string, UnitConcept> = {
  "electromagnetic-induction": {
    name: "Electromagnetic Induction",
    summary: "Magnetic flux, Faraday's law, Lenz's law, motional emf, self and mutual inductance, LR circuits and energy stored in an inductor",
    annotations: [
      { id: "flux", label: "Magnetic flux", formulaOrValue: "Φ = B·A cos θ", examNote: "NEB: Flux is a scalar in weber (Wb); only the field perpendicular to the area links the coil, so θ is measured from the NORMAL.", labelX: 130, labelY: 90, targetX: 330, targetY: 190, controlX: 220, controlY: 140, color: C.blue },
      { id: "faraday", label: "Faraday's law", formulaOrValue: "ε = −N dΦ/dt", examNote: "NEB: emf equals the rate of change of flux linkage; use ΔΦ/Δt for the average and dΦ/dt for the instantaneous value.", labelX: 660, labelY: 90, targetX: 500, targetY: 190, controlX: 590, controlY: 140, color: C.green },
      { id: "lenz", label: "Lenz's law", formulaOrValue: "induced field opposes ΔΦ", examNote: "CEE: The induced current opposes the CHANGE in flux, not the flux itself; this is conservation of energy.", labelX: 130, labelY: 360, targetX: 340, targetY: 290, controlX: 210, controlY: 350, color: C.amber },
      { id: "motional", label: "Motional emf", formulaOrValue: "ε = Bvl", examNote: "NEB: Free charges in a rod moving through B feel qv×B, so the rod acts as a battery of emf Bvl.", labelX: 660, labelY: 360, targetX: 520, targetY: 290, controlX: 600, controlY: 350, color: C.purple },
      { id: "inductance", label: "Self & mutual inductance", formulaOrValue: "ε = −L dI/dt · M = N₂Φ₂₁/I₁", examNote: "CEE: L and M are fixed by geometry and the core medium; M = k√(L₁L₂) with k ≤ 1.", labelX: 660, labelY: 460, targetX: 440, targetY: 350, controlX: 560, controlY: 430, color: C.red },
    ],
    renderSvg: () => (
      <g>
        <rect x="60" y="60" width="220" height="400" fill="none" stroke={C.slate} strokeWidth="1.2" strokeDasharray="5 5" />
        <text x="72" y="80" fill={C.gray} fontSize="9">changing B region</text>
        {[110, 150, 190, 230, 270, 310, 350].map((y) => (
          <line key={y} x1="75" y1={y} x2="265" y2={y} stroke={C.blue} strokeWidth="1" strokeOpacity="0.5" />
        ))}
        {[100, 140, 180, 220, 260, 300, 340, 380, 420].map((cy) => (
          <ellipse key={cy} cx="330" cy={cy} rx="55" ry="14" fill="none" stroke={C.amber} strokeWidth="2.4" />
        ))}
        <text x="395" y="120" fill={C.amber} fontSize="10">N-turn coil</text>
        <line x1="385" y1="270" x2="470" y2="270" stroke={C.slate} strokeWidth="2" />
        <line x1="470" y1="240" x2="470" y2="330" stroke={C.slate} strokeWidth="2" />
        <line x1="470" y1="330" x2="640" y2="330" stroke={C.slate} strokeWidth="2" />
        <line x1="640" y1="330" x2="640" y2="150" stroke={C.slate} strokeWidth="2" />
        <line x1="640" y1="150" x2="470" y2="150" stroke={C.slate} strokeWidth="2" />
        <line x1="470" y1="150" x2="470" y2="240" stroke={C.slate} strokeWidth="2" />
        <line x1="540" y1="120" x2="540" y2="360" stroke={C.purple} strokeWidth="3" />
        <polygon points="540,360 533,344 547,344" fill={C.purple} />
        <text x="550" y="250" fill={C.purple} fontSize="10">v</text>
        <text x="480" y="190" fill={C.blue} fontSize="10">× B</text>
        <text x="470" y="380" fill={C.green} fontSize="10">ε = Bvl</text>
        <text x="620" y="380" fill={C.red} fontSize="10">I opposes motion</text>
        <text x="120" y="480" fill={C.gray} fontSize="9">Φ = B·A cos θ · ε = −N dΦ/dt</text>
      </g>
    ),
    branches: [
      br("uc-ei-flux", "Flux & Faraday", C.blue, -60, 1, [
        sub("uc-ei-1", "Flux, Faraday & Lenz", "The induction laws.", [
          leaf("c12p-ei-b1l1", "Magnetic flux & Faraday's law", "Rate of change of flux drives emf", "Φ = B·A cos θ · ε = −N dΦ/dt", "NEB: State Faraday's two laws and note that emf appears only while the flux CHANGES.", 1),
          leaf("c12p-ei-b1l2", "Lenz's law & conservation of energy", "Direction of the induced current", "induced B opposes ΔΦ", "CEE: Use Lenz to fix the current direction; the work done against it equals the electrical energy produced.", 2),
        ]),
      ]),
      br("uc-ei-coil", "Motional & Inductance", C.amber, 60, 2, [
        sub("uc-ei-2", "Motional emf, L and M", "Rods, coils, LR decay.", [
          leaf("c12p-ei-b2l1", "Motional emf & eddy currents", "Rod moving through a field", "ε = Bvl · I = Bvl/R", "NEB: Show ε = Bvl from qv×B and that the magnetic force BIl opposes the motion.", 1),
          leaf("c12p-ei-b2l2", "Self & mutual inductance, LR circuit", "Inductance and its energy", "ε = −L dI/dt · U = ½LI²", "CEE: In an LR circuit I = I₀(1 − e^(−t/τ)) with τ = L/R; the inductor stores ½LI².", 2),
        ]),
      ]),
    ],
  },
};

export const SUBJECTS: Record<string, string> = {
  "electromagnetic-induction": "physics",
};

export const DEPTH: Record<string, UnitDepth> = {
  "electromagnetic-induction": {
    unitFacts: [
      "Faraday's law is the whole unit in one line: ε = −N dΦ/dt. Everything else (motional emf, L, M) is a special case of a changing flux linkage.",
      "The minus sign is Lenz's law: the induced current makes a field that opposes the CHANGE in flux, which is energy conservation in disguise.",
      "Inductance is the magnetic analogue of capacitance: L stores energy ½LI² in the field, and an inductor opposes changes in CURRENT just as a capacitor opposes changes in VOLTAGE.",
    ],
    unitEdgeCases: [
      "Flux can change with B, with area A, or with the angle θ: a coil rotating in a steady field still generates emf even though B and A are fixed.",
      "A steady flux (even a huge one) gives ZERO emf: the emf depends on dΦ/dt, not on Φ itself.",
      "At the instant a switch is closed on an LR circuit the inductor acts as an open circuit (I = 0); a long time later it acts as a plain wire (ideal inductor has zero resistance).",
    ],
    unitExamAsked: [
      "NEB: 'State and explain Faraday's laws of electromagnetic induction.'",
      "NEB: 'Derive an expression for the emf induced in a rod moving in a uniform magnetic field.' — ε = Bvl.",
      "CEE: 'A coil of 100 turns, area 0.02 m², in a field changing at 0.5 T/s. Find the emf.' — ε = 100 × 0.02 × 0.5 = 1 V.",
    ],
    unitCommonMistakes: [
      "Using the flux Φ = BA directly as the emf, or forgetting the factor N in ε = −N dΦ/dt.",
      "Getting Lenz's direction backwards: the induced current opposes the change, so a decreasing flux gives a current that tries to MAINTAIN the old flux.",
      "Mixing the units of L (henry) with mH or μH, or using τ = L/R with R in kilo-ohms without converting.",
    ],
    leaves: {
      "c12p-ei-b1l1": {
        keyFacts: [
          "Φ = BA cos θ is maximal when the field is perpendicular to the coil's plane (θ = 0 measured from the normal) and zero when B lies in the plane.",
          "The SI unit of flux is the weber: 1 Wb = 1 T·m²; flux linkage NΦ is measured in weber-turns and is what Faraday's law differentiates.",
        ],
        edgeCases: [
          "A coil rotating at angular speed ω in a steady field has Φ = BA cos ωt, so ε = NBAω sin ωt: the emf is zero when the flux is maximum and maximum when the flux is zero.",
          "If B and A are both fixed but the field is non-uniform, use the average flux or integrate B·dA over the surface.",
        ],
        examAsked: [
          "NEB: 'State Faraday's laws of electromagnetic induction and define magnetic flux.'",
          "CEE: 'A circular coil of radius 10 cm, 50 turns, faces a field of 0.2 T that drops to zero in 0.1 s. Find the average emf.'",
        ],
        commonMistakes: [
          "Measuring θ from the PLANE of the coil instead of its normal, which swaps sine and cosine.",
          "Forgetting N in ε = −N dΦ/dt when the question gives a multi-turn coil.",
        ],
      },
      "c12p-ei-b1l2": {
        keyFacts: [
          "Lenz's law is a restatement of energy conservation: if the current aided the change, the system would gain energy from nothing.",
          "The induced current direction follows the right-hand rule from the induced field that OPPOSES the change: flux increasing → induced field opposite; flux decreasing → induced field in the same direction.",
        ],
        edgeCases: [
          "When a magnet is pushed into a coil the induced current repels it; when pulled out the current attracts it. Either way, the magnetic force opposes the MOTION.",
          "For a superconducting ring, the induced current persists and keeps flux through the ring constant (flux expulsion / Meissner-like behaviour).",
        ],
        examAsked: [
          "NEB: 'State Lenz's law and show that it is a consequence of conservation of energy.'",
          "CEE: 'A magnet falls through a copper tube. Why does it fall slowly?' — eddy currents produce a field that opposes the motion, dissipating the magnet's energy as heat.",
        ],
        commonMistakes: [
          "Saying the induced current opposes the FLUX; it opposes the CHANGE in flux.",
          "Reversing the direction when the flux is decreasing, because the 'oppose' rule applies to ΔΦ not Φ.",
        ],
      },
      "c12p-ei-b2l1": {
        keyFacts: [
          "A rod of length l moving with speed v perpendicular to a field B develops ε = Bvl; if it slides on rails closed by resistance R the current is I = Bvl/R.",
          "The magnetic force on the induced current, F = BIl = B²l²v/R, always opposes the motion, so a steady pull P = Fv = B²l²v²/R is needed to keep the rod moving uniformly.",
        ],
        edgeCases: [
          "If the rod moves at an angle, only the component of v perpendicular to B and to l contributes: ε = Bvl sin θ.",
          "Eddy currents in a solid conductor produce the same braking: a metal pendulum stops quickly between magnet poles, and laminations reduce the loss.",
        ],
        examAsked: [
          "NEB: 'Derive ε = Bvl for a rod moving in a uniform magnetic field and state its direction.'",
          "CEE: 'A 0.5 m rod moves at 4 m/s perpendicular to a 0.8 T field. Find the emf.' — ε = 0.8 × 4 × 0.5 = 1.6 V.",
        ],
        commonMistakes: [
          "Stopping at ε = Bvl when the question also asks for the force or power; substitute I = Bvl/R into F = BIl.",
          "Assuming the emf depends on the rod's resistance; the induced emf is set by B, v and l, while the resistance sets only the current.",
        ],
      },
      "c12p-ei-b2l2": {
        keyFacts: [
          "Self-inductance L = NΦ/I links a circuit's flux to its own current: ε = −L dI/dt, unit henry (1 H = 1 Wb/A = 1 V·s/A).",
          "Mutual inductance M = N₂Φ₂₁/I₁: the flux through coil 2 per unit current in coil 1, with M₁₂ = M₂₁, and M = k√(L₁L₂) where k ≤ 1 is the coupling factor.",
        ],
        edgeCases: [
          "LR circuit with a battery: I = I₀(1 − e^(−t/τ)), τ = L/R; after one time constant it reaches 63% of I₀ = V/R.",
          "Switching off: I = I₀e^(−t/τ); the inductor can produce a large voltage spike, which is why sparking occurs at a switch and why a diode is placed across coils.",
          "Energy stored U = ½LI² equals ∫εI dt; a solenoid has L = μ₀n²Al.",
        ],
        examAsked: [
          "NEB: 'Define self-inductance and derive its expression for a solenoid.'",
          "CEE: 'An LR circuit has L = 0.2 H and R = 10 Ω across 5 V. Find τ and the current after one τ.' — τ = 0.02 s, I ≈ 0.316 A.",
        ],
        commonMistakes: [
          "Using τ = R/L instead of L/R (contrast RC where τ = RC).",
          "Treating an inductor as a resistor at t = 0; at closing it carries zero current, and long after it behaves like a wire.",
        ],
      },
    },
  },
};
