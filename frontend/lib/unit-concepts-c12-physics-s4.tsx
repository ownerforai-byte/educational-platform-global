/**
 * Concept packs: class 12 physics, alternating current.
 * Build entries with the shared kit; see unit-concepts-c11-physics-c2.tsx for the style.
 */

import { C, br, leaf, sub, type UnitConcept } from "./unit-concept-kit";
import type { UnitDepth } from "./mindmap-depth";

export const CONCEPTS: Record<string, UnitConcept> = {
  "alternating-current": {
    name: "Alternating Current",
    summary: "RMS and peak values, phasors, reactance, impedance, series LCR resonance, power factor and transformers",
    annotations: [
      { id: "source", label: "AC source", formulaOrValue: "v = V₀ sin ωt", examNote: "NEB: The emf reverses every half cycle; the source of an AC circuit is a rotating-coil generator.", labelX: 100, labelY: 80, targetX: 200, targetY: 230, controlX: 140, controlY: 150, color: C.blue },
      { id: "rms", label: "RMS value", formulaOrValue: "V_rms = V₀/√2 = 0.707 V₀", examNote: "CEE: 220 V mains is an RMS value; its peak is 220√2 ≈ 311 V.", labelX: 90, labelY: 470, targetX: 300, targetY: 440, controlX: 180, controlY: 470, color: C.green },
      { id: "react", label: "Reactance", formulaOrValue: "X_L = ωL · X_C = 1/ωC", examNote: "NEB: Reactance is measured in ohms but consumes no power; it only shifts the phase.", labelX: 690, labelY: 80, targetX: 520, targetY: 150, controlX: 630, controlY: 110, color: C.amber },
      { id: "imped", label: "Impedance", formulaOrValue: "Z = √(R² + (X_L − X_C)²)", examNote: "CEE: Combine R and X as perpendicular phasors, never by direct addition.", labelX: 690, labelY: 210, targetX: 450, targetY: 260, controlX: 590, controlY: 230, color: C.purple },
      { id: "res", label: "Resonance", formulaOrValue: "f₀ = 1/(2π√(LC))", examNote: "NEB: At resonance X_L = X_C, Z = R is minimum and the current is maximum.", labelX: 690, labelY: 470, targetX: 700, targetY: 285, controlX: 720, controlY: 390, color: C.red },
    ],
    renderSvg: () => (
      <g>
        {/* series LCR loop */}
        <line x1="200" y1="160" x2="320" y2="160" stroke={C.slate} strokeWidth="2" />
        <line x1="420" y1="160" x2="480" y2="160" stroke={C.slate} strokeWidth="2" />
        <line x1="560" y1="160" x2="700" y2="160" stroke={C.slate} strokeWidth="2" />
        <line x1="700" y1="160" x2="700" y2="250" stroke={C.slate} strokeWidth="2" />
        <line x1="700" y1="270" x2="700" y2="360" stroke={C.slate} strokeWidth="2" />
        <line x1="700" y1="360" x2="200" y2="360" stroke={C.slate} strokeWidth="2" />
        <line x1="200" y1="360" x2="200" y2="290" stroke={C.slate} strokeWidth="2" />
        <line x1="200" y1="230" x2="200" y2="160" stroke={C.slate} strokeWidth="2" />
        {/* AC source */}
        <circle cx="200" cy="260" r="30" fill="none" stroke={C.blue} strokeWidth="2" />
        <path d="M182 260 q9 -16 18 0 q9 16 18 0" fill="none" stroke={C.blue} strokeWidth="2" />
        <text x="212" y="312" fill={C.blue} fontSize="10">AC source</text>
        {/* resistor */}
        <polyline points="320,160 330,148 340,172 350,148 360,172 370,148 380,172 390,148 400,172 410,148 420,160" fill="none" stroke={C.purple} strokeWidth="2" />
        <text x="362" y="138" fill={C.purple} fontSize="10">R</text>
        {/* inductor */}
        <path d="M480 160 q10 -22 20 0 q10 -22 20 0 q10 -22 20 0 q10 -22 20 0" fill="none" stroke={C.amber} strokeWidth="2" />
        <text x="516" y="132" fill={C.amber} fontSize="10">L</text>
        {/* capacitor */}
        <line x1="678" y1="250" x2="722" y2="250" stroke={C.red} strokeWidth="3" />
        <line x1="678" y1="270" x2="722" y2="270" stroke={C.red} strokeWidth="3" />
        <text x="728" y="266" fill={C.red} fontSize="10">C</text>
        {/* waveform */}
        <path d="M240 440 q25 -32 50 0 q25 32 50 0 q25 -32 50 0 q25 32 50 0" fill="none" stroke={C.green} strokeWidth="2" />
        <line x1="240" y1="440" x2="460" y2="440" stroke={C.gray} strokeWidth="1" strokeDasharray="4 4" />
        <text x="240" y="478" fill={C.green} fontSize="10">v = V₀ sin ωt</text>
        {/* phasor triangle */}
        <line x1="560" y1="440" x2="660" y2="440" stroke={C.purple} strokeWidth="2" />
        <line x1="660" y1="440" x2="660" y2="380" stroke={C.amber} strokeWidth="2" />
        <line x1="560" y1="440" x2="660" y2="380" stroke={C.gray} strokeWidth="2" strokeDasharray="5 4" />
        <text x="600" y="456" fill={C.purple} fontSize="10">V_R</text>
        <text x="666" y="415" fill={C.amber} fontSize="10">V_X</text>
        <text x="580" y="400" fill={C.gray} fontSize="10">V</text>
      </g>
    ),
    branches: [
      br("uc-ac-basics", "AC Fundamentals", C.blue, -60, 1, [
        sub("uc-ac-1", "RMS, Phasors & Resistance", "Peak vs RMS, rotating phasors, AC through R.", [
          leaf("c12p-ac-b1l1", "RMS & peak values", "The effective value of a sine wave", "I_rms = I₀/√2 · V_rms = V₀/√2", "NEB: Define RMS as the steady DC that produces the same heating, then square and average the sine over one cycle to get I₀/√2.", 1),
          leaf("c12p-ac-b1l2", "Phasors & AC through R", "Phase difference and in-phase load", "φ = 0 for R · P = V_rms I_rms", "CEE: Draw v and i as rotating vectors; for a resistor they point the same way, so the phase angle is zero.", 2),
        ]),
      ], "Class 12"),
      br("uc-ac-lcr", "LCR, Power & Transformers", C.amber, 60, 2, [
        sub("uc-ac-2", "Impedance, Resonance & Power", "Reactance, series LCR, power factor, transformer.", [
          leaf("c12p-ac-b2l1", "Reactance & impedance", "Opposing current without heat", "X_L = ωL · X_C = 1/ωC · Z = √(R² + (X_L − X_C)²)", "NEB: X_L and X_C are 180° out of phase, so they subtract inside Z; state the phase angle tan φ = (X_L − X_C)/R.", 1),
          leaf("c12p-ac-b2l2", "Resonance, power & transformer", "Tuned circuits and AC power", "f₀ = 1/(2π√(LC)) · P = V_rms I_rms cos φ · V_s/V_p = N_s/N_p", "CEE: At resonance Z = R and cos φ = 1; a transformer changes voltage and current while keeping the power ideally constant.", 2),
        ]),
      ], "Class 12"),
    ],
  },
};

export const SUBJECTS: Record<string, string> = {
  "alternating-current": "physics",
};

export const DEPTH: Record<string, UnitDepth> = {
  "alternating-current": {
    unitFacts: [
      "The average of a sine over a full cycle is zero, so every meter and power formula uses RMS values: V_rms is the DC voltage that would give the same heating in a resistor.",
      "Each element has its own phase story: R keeps v and i in phase, L makes the current lag by 90°, C makes the current lead by 90° (ELI the ICE man).",
      "At series resonance X_L = X_C cancel, Z = R is minimum, the current is maximum and the power factor is exactly 1.",
    ],
    unitEdgeCases: [
      "As ω → 0 a capacitor is an open circuit (X_C → ∞) and an inductor is a short (X_L → 0); at ω → ∞ the roles swap.",
      "Peak values exceed RMS by √2: a 220 V mains line actually swings to about 311 V, which is why insulation ratings use peak.",
      "A pure L or pure C has zero average power over a cycle, so all the dissipation in an LCR circuit happens in R.",
    ],
    unitExamAsked: [
      "NEB: 'Derive the expression for the RMS value of a sinusoidal alternating current.'",
      "NEB: 'In a series LCR circuit, show that resonance occurs at f = 1/(2π√(LC)) and find the current at resonance.'",
      "CEE: 'A transformer with 500 primary turns and 25 secondary turns is fed 220 V. Find the secondary voltage and turns ratio.'",
    ],
    unitCommonMistakes: [
      "Substituting peak values into P = VI cos φ instead of RMS values, which inflates the power by a factor of 2.",
      "Adding X_L and X_C arithmetically; they are 180° apart, so the net reactance is X_L − X_C.",
      "Claiming a transformer changes frequency or creates power; it changes voltage and current, ideally at constant power.",
    ],
    leaves: {
      "c12p-ac-b1l1": {
        keyFacts: [
          "RMS means root-mean-square: square the sine, average it (to I₀²/2), then take the root, giving I_rms = I₀/√2 ≈ 0.707 I₀.",
          "A hot-wire ammeter reads RMS because heating depends on i², so P = I_rms² R is the true average power.",
        ],
        edgeCases: [
          "For a square wave the RMS equals the peak; for a half-rectified sine I_rms = I₀/2.",
          "The full-cycle average of a sine is zero; the 'average value' printed in books is the half-cycle mean 2I₀/π ≈ 0.637 I₀.",
        ],
        examAsked: [
          "NEB: 'Derive I_rms = I₀/√2 for a sinusoidal alternating current.'",
          "CEE: 'An AC of peak 10 A passes through a 5 Ω resistor. Find the average power.' — P = (10/√2)² × 5 = 250 W.",
        ],
        commonMistakes: [
          "Writing I_rms = I₀/2, which is the half-cycle average, not the RMS.",
          "Treating a printed 220 V as peak; it is already the RMS value.",
        ],
      },
      "c12p-ac-b1l2": {
        keyFacts: [
          "A phasor is a rotating vector whose projection equals the instantaneous value: its length is the peak and its angle is the phase.",
          "For a pure resistor v and i are in phase, so φ = 0 and P = V_rms I_rms is the full product.",
        ],
        edgeCases: [
          "In a pure inductor the current lags the voltage by π/2; in a pure capacitor the current leads by π/2.",
          "Phasors add as vectors: V = √(V_R² + (V_L − V_C)²), never V_R + V_L + V_C.",
        ],
        examAsked: [
          "NEB: 'Show that in a pure inductor the current lags the applied voltage by π/2.'",
          "CEE: 'Draw the phasor diagram of a series LCR circuit and write the expression for the resultant voltage.'",
        ],
        commonMistakes: [
          "Adding the voltages of R, L and C arithmetically instead of as perpendicular phasors.",
          "Reversing the lag/lead rule: an inductor makes the CURRENT lag, not the voltage.",
        ],
      },
      "c12p-ac-b2l1": {
        keyFacts: [
          "X_L = ωL grows with frequency while X_C = 1/ωC shrinks; both are in ohms but store and return energy rather than dissipate it.",
          "Z = √(R² + (X_L − X_C)²) with tan φ = (X_L − X_C)/R makes V = IZ look exactly like Ohm's law.",
        ],
        edgeCases: [
          "If X_C > X_L the circuit is capacitive and the current leads; if X_L > X_C it is inductive and the current lags.",
          "X_L and X_C are 180° apart, so at one frequency they cancel exactly and Z collapses to R.",
        ],
        examAsked: [
          "NEB: 'Find the impedance of a series LCR circuit and the phase angle between voltage and current.'",
          "CEE: 'R = 30 Ω and X_L = 40 Ω in series. Find Z and φ.' — Z = 50 Ω, φ = tan⁻¹(40/30) ≈ 53°.",
        ],
        commonMistakes: [
          "Adding X_L + X_C instead of subtracting them.",
          "Forgetting to square R in Z = √(R² + X²), or using Z = R + X_L + X_C.",
        ],
      },
      "c12p-ac-b2l2": {
        keyFacts: [
          "At resonance X_L = X_C, Z = R is minimum, I = V/R is maximum, and f₀ = 1/(2π√(LC)).",
          "Power factor cos φ = R/Z: it is 1 at resonance, and the average power is P = V_rms I_rms cos φ.",
          "An ideal transformer obeys V_s/V_p = N_s/N_p = I_p/I_s, so stepping voltage up steps current down.",
        ],
        edgeCases: [
          "At resonance the voltages across L and C can each far exceed the source voltage (the Q factor), though the two phasors cancel.",
          "A transformer needs changing flux: on DC there is none, and the primary simply overheats.",
          "At φ = 90° (pure L or C) the power factor is zero and no net power is consumed.",
        ],
        examAsked: [
          "NEB: 'Derive the resonant frequency of a series LCR circuit.'",
          "NEB: 'Explain power factor and its significance in an AC circuit.'",
          "CEE: 'A transformer has 500 primary turns and 25 secondary turns on 220 V. Find the secondary voltage.' — 11 V.",
        ],
        commonMistakes: [
          "Believing a step-up transformer increases power rather than trading current for voltage.",
          "Dropping the 2π and writing f₀ = 1/√(LC).",
          "Reporting a power factor greater than 1, which is impossible because cos φ ≤ 1.",
        ],
      },
    },
  },
};
