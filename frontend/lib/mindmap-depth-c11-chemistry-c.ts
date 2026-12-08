import type { UnitDepth } from "./mindmap-depth";

/** Depth for the class-11 chemistry packs in unit-concepts-c11-chemistry-c.tsx. */
export const C11_CHEMISTRY_C_DEPTH: Record<string, UnitDepth> = {
  "atomic-structure": {
    unitFacts: [
      "Bohr's model gives rₙ ∝ n² and Eₙ = −13.6/n² eV for hydrogen, matching its line spectrum.",
      "Electronic configuration follows Aufbau (lowest energy first), Pauli (no identical quantum-number set) and Hund (maximise parallel spins).",
    ],
    unitEdgeCases: [
      "Half-filled and fully-filled d-subshells can be extra stable, so Cr is 4s¹3d⁵ and Cu is 4s¹3d¹⁰ rather than the naive fill order.",
      "The uncertainty principle forbids a simultaneous exact position and momentum, so Bohr's circular orbit is no longer a literal picture.",
    ],
    unitExamAsked: [
      "NEB: 'Derive Eₙ = −13.6/n² eV for hydrogen using Bohr's postulates.'",
      "CEE: 'Which series of the hydrogen spectrum lies in the visible region?' (Balmer)",
    ],
    unitCommonMistakes: [
      "Using the Bohr model for multi-electron atoms: it only works exactly for one-electron species.",
      "Assuming 4s is always filled before 3d: the anomaly cases prove otherwise.",
    ],
    leaves: {
      "c11c-at-b1l1": {
        keyFacts: ["Most α-particles passed straight; only a few deflected strongly, implying a tiny positive nucleus in a mostly empty atom."],
        edgeCases: ["Neutral atoms are electrically neutral overall: the nucleus's positive charge is balanced by the electrons."],
        examAsked: ["NEB: 'What conclusions did Rutherford draw from α-scattering?'", "CEE: 'What was the flaw of the Thomson model?'"],
        commonMistakes: ["Claiming α-particles were attracted to the nucleus: they are deflected by repulsion."],
      },
      "c11c-at-b1l2": {
        keyFacts: ["Bohr: angular momentum mvr = nh/2π; orbital radius r = 0.53·n² Å; energy E = −13.6/n² eV."],
        edgeCases: ["The Bohr model fails for helium onward (electron-electron repulsion) and says nothing about fine structure."],
        examAsked: ["NEB: 'Give two limitations of Bohr's model.'", "CEE: 'Ionisation energy of H from n = 1?' (13.6 eV)"],
        commonMistakes: ["Forgetting the negative sign of bound-state energy (E → 0 at n → ∞)."],
      },
      "c11c-at-b2l1": {
        keyFacts: ["Transitions between quantised levels give discrete photon energies: line spectra.", "Balmer (n₁ = 2) is the visible series; Lyman (n₁ = 1) is UV."],
        edgeCases: ["A continuous spectrum comes from a hot solid, not from an isolated atom."],
        examAsked: ["NEB: 'Calculate the wavelength of the first Balmer line (Hα).' (≈ 656 nm)"],
        commonMistakes: ["Using n₁ = 1 for the visible series."],
      },
      "c11c-at-b2l2": {
        keyFacts: ["Quantum numbers n (shell), l (shape), m (orientation), s (spin); the Pauli exclusion principle allows only one electron per full set.", "The maximum number of electrons in a shell is 2n²."],
        edgeCases: ["Cr (24) = [Ar] 4s¹3d⁵ and Cu (29) = [Ar] 4s¹3d¹⁰ are the standard exceptions."],
        examAsked: ["NEB: 'State and explain Pauli's exclusion principle.'", "CEE: 'Maximum electrons with n = 3?' (18)"],
        commonMistakes: ["Writing 3d before 4s in energy order (4s fills first) while the configuration is usually written 3d first."],
      },
    },
  },

  "states-of-matter": {
    unitFacts: [
      "The ideal gas equation PV = nRT comes from combining Boyle, Charles and Avogadro's laws.",
      "Real gases deviate from ideality at high pressure and low temperature, where molecular volume and attraction become significant.",
    ],
    unitEdgeCases: [
      "Vapour pressure of a liquid depends only on temperature, not on surface area or the amount of liquid.",
      "A gas can have Z = PV/nRT > 1 (repulsion-dominated, high P) or < 1 (attraction-dominated, moderate P).",
    ],
    unitExamAsked: [
      "NEB: 'Derive the pressure of an ideal gas from kinetic theory.'",
      "CEE: 'Why does a gas deviate from ideal behaviour at high pressure?'",
    ],
    unitCommonMistakes: [
      "Using °C instead of kelvin in the combined gas law.",
      "Claiming vapour pressure depends on the liquid's volume.",
    ],
    leaves: {
      "c11c-st-b1l1": {
        keyFacts: ["Kinetic theory postulates: many molecules, random motion, elastic collisions, negligible volume, no long-range forces.", "P = ⅓(mN/V)c̄² leads to PV = ⅓mNc̄² and, with KE = 3/2kT, to PV = NkT."],
        edgeCases: ["At low T the 'negligible forces' postulate fails: real molecules attract, so P is lower than ideal."],
        examAsked: ["NEB: 'Derive PV = ⅓mNc̄².'"],
        commonMistakes: ["Using the average speed instead of the rms speed in P = ⅓ρc̄²."],
      },
      "c11c-st-b1l2": {
        keyFacts: ["Z = PV/nRT: Z = 1 ideal, Z < 1 attraction-dominated, Z > 1 volume-dominated."],
        edgeCases: ["At very high pressure Z rises above 1 because finite molecular volume dominates attractions."],
        examAsked: ["CEE: 'What does Z < 1 indicate?'", "NEB: 'Why do real gases not follow PV = nRT exactly?'"],
        commonMistakes: ["Thinking deviation only ever lowers pressure."],
      },
      "c11c-st-b2l1": {
        keyFacts: ["Boiling: saturated vapour pressure equals external pressure.", "Surface tension acts along the surface; viscosity resists flow; both usually fall with rising temperature."],
        edgeCases: ["Water boils below 100°C on a mountain: lower atmospheric pressure is the reason."],
        examAsked: ["NEB: 'Why does water boil at a lower temperature at high altitude?'", "CEE: 'Effect of temperature on surface tension?' (decreases)"],
        commonMistakes: ["Saying vapour pressure depends on the volume of liquid present."],
      },
      "c11c-st-b2l2": {
        keyFacts: ["Crystals have long-range order and sharp melting points; amorphous solids do not.", "Atoms per unit cell: SC 1, BCC 2, FCC 4."],
        edgeCases: ["Graphite conducts (delocalised electrons) while diamond does not, despite both being carbon crystals."],
        examAsked: ["NEB: 'Distinguish crystalline and amorphous solids.'", "CEE: 'Coordination number in FCC?' (12)"],
        commonMistakes: ["Calling glass a crystal because it is solid and transparent."],
      },
    },
  },
};
