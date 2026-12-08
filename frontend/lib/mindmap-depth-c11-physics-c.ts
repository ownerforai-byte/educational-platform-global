import type { UnitDepth } from "./mindmap-depth";

/** Depth for the class-11 modern-physics packs in unit-concepts-c11-physics-c.tsx. */
export const C11_PHYSICS_C_DEPTH: Record<string, UnitDepth> = {
  "nuclear-physics": {
    unitFacts: [
      "Nuclear density is roughly constant (≈ 2.3×10¹⁷ kg/m³) for all nuclei because R ∝ A^(1/3) while mass ∝ A.",
      "Binding energy per nucleon peaks near A ≈ 56: fission of heavy nuclei and fusion of light ones both release energy moving toward that peak.",
    ],
    unitEdgeCases: [
      "The mass of a nucleus is always LESS than the sum of its free nucleons' masses: the difference (mass defect) is the binding energy.",
      "In β⁻ decay the mass number A is unchanged, yet a new element appears: Z increases by 1.",
    ],
    unitExamAsked: [
      "NEB: 'Show that nuclear density is independent of mass number.'",
      "CEE: 'What fraction of a radioactive sample remains after 4 half-lives?' (1/16)",
    ],
    unitCommonMistakes: [
      "Forgetting 1 u converts to ≈ 931.5 MeV when computing BE from a mass defect in atomic mass units.",
      "Saying γ decay changes Z: it does not.",
    ],
    leaves: {
      "c11p-nuc-b1l1": {
        keyFacts: ["R = R₀A^(1/3) with R₀ ≈ 1.2 fm; density ρ = 3m(A)/(4πR₃A) is A-independent."],
        edgeCases: ["A nucleus is ~10⁻¹⁴ m: 10,000 times smaller than an atom, yet holds nearly all its mass."],
        examAsked: ["NEB: 'Derive that nuclear density is constant.'", "CEE: 'Order of nuclear density?' (≈ 10¹⁷ kg/m³)"],
        commonMistakes: ["Using the atom's radius instead of the nucleus's."],
      },
      "c11p-nuc-b1l2": {
        keyFacts: ["BE = [Z·m(H) + N·m(n) − M(nucleus)]·c²; BE per nucleon measures stability."],
        edgeCases: ["A nucleus with a higher total BE can be less stable if it has more nucleons: compare per-nucleon values."],
        examAsked: ["NEB: 'Define mass defect and binding energy.'", "CEE: 'Why is iron-56 the most stable nucleus?'"],
        commonMistakes: ["Using the mass of a proton instead of a hydrogen atom when atomic masses are given."],
      },
      "c11p-nuc-b2l1": {
        keyFacts: ["α: A−4, Z−2; β⁻: A same, Z+1; γ: A and Z unchanged (excited state relaxes)."],
        edgeCases: ["β⁺ (positron) emission reduces Z by 1: not every beta is β⁻."],
        examAsked: ["NEB: 'Balance the reaction ²³⁸U → ²³⁴Th + α.'", "CEE: 'Which decay changes the atomic number?'"],
        commonMistakes: ["Writing γ decay as changing A or Z."],
      },
      "c11p-nuc-b2l2": {
        keyFacts: ["N = N₀e^(−λt); after n half-lives N = N₀/2ⁿ; activity A = λN also halves every T(½)."],
        edgeCases: ["Half-life is statistical: a single nucleus can decay at any moment within it."],
        examAsked: ["NEB: 'Derive T(½) = 0.693/λ.'", "CEE: 'A sample has T(½) = 5 days. After 15 days, remaining fraction?' (1/8)"],
        commonMistakes: ["Linearising decay (subtracting half each half-life from 100% gives wrong values: it is 50 → 25 → 12.5)."],
      },
    },
  },

  solids: {
    unitFacts: [
      "Crystalline solids have long-range order and sharp melting points; amorphous ones (glass) don't.",
      "Band theory classifies solids by their band gap: 0 eV (conductor), ~1 eV (semiconductor), > 3 eV (insulator).",
    ],
    unitEdgeCases: [
      "Diamond (an insulator) and graphite (a conductor along the layer) are both pure carbon: structure decides conduction.",
      "Semiconductor conductivity INCREASES with temperature, unlike metals: the number of carriers matters more than their mobility.",
    ],
    unitExamAsked: [
      "NEB: 'Distinguish conductors, semiconductors and insulators using energy bands.'",
      "CEE: 'Why does a semiconductor's resistance fall on heating?'",
    ],
    unitCommonMistakes: [
      "Calling all solids crystals: glass is amorphous.",
      "Thinking doping adds charge: n-type overall remains neutral (donor ions compensate).",
    ],
    leaves: {
      "c11p-sol-b1l1": {
        keyFacts: ["Crystals are anisotropic and have a sharp melting point; amorphous solids are isotropic and soften over a range."],
        edgeCases: ["Some polymers are partly crystalline, showing both behaviours: crystallinity is often a degree, not a binary."],
        examAsked: ["NEB: 'Give three differences between crystalline and amorphous solids.'"],
        commonMistakes: ["Classifying rubber as crystalline: it is amorphous."],
      },
      "c11p-sol-b1l2": {
        keyFacts: ["Ionic (NaCl), covalent network (diamond), metallic (Fe), molecular (ice), hydrogen-bonded (ice extra)."],
        edgeCases: ["Graphite combines covalent in-plane bonds with weak van der Waals between layers, mixing two bond types."],
        examAsked: ["CEE: 'Which solid is a conductor of electricity as a solid: NaCl or copper? Why?' (copper, free electrons)"],
        commonMistakes: ["Expecting ionic solids to conduct as solids: they conduct only when molten or dissolved."],
      },
      "c11p-sol-b2l1": {
        keyFacts: ["Conductors have overlapping/partly filled bands; semiconductors have a small gap; insulators a large gap."],
        edgeCases: ["A semiconductor can conduct at high temperature despite Eg ≠ 0: thermal energy promotes electrons."],
        examAsked: ["NEB: 'Draw energy-band diagrams for the three classes of solids.'"],
        commonMistakes: ["Using the gap alone: band filling also matters."],
      },
      "c11p-sol-b2l2": {
        keyFacts: ["n-type: pentavalent donor (P, As); p-type: trivalent acceptor (B, Al). Intrinsic: n = p."],
        edgeCases: ["At high temperature intrinsic carriers can exceed the doped ones: the doping effect fades."],
        examAsked: ["CEE: 'Why is a p-type semiconductor neutral overall?'"],
        commonMistakes: ["Saying p-type has positive charge overall: it is neutral with holes as majority carriers."],
      },
    },
  },

  "recent-trends-in-physics": {
    unitFacts: [
      "At the nanoscale surface-to-volume ratio grows, so surface effects dominate over bulk properties.",
      "Gravitational waves were predicted by Einstein (1916) and first detected by LIGO in 2015.",
    ],
    unitEdgeCases: [
      "A qubit is not 'both 0 and 1 at once' in a classical sense: it is a superposition that collapses on measurement.",
      "Dark matter and dark energy are inferred from gravitational and expansion effects, not directly observed: they are labels for unexplained observations.",
    ],
    unitExamAsked: [
      "NEB: 'Write short notes on nanotechnology and its applications.'",
      "CEE: 'What are gravitational waves and how were they detected?'",
    ],
    unitCommonMistakes: [
      "Mixing dark matter (attracts, clusters) with dark energy (expands, drives acceleration).",
      "Treating the Higgs boson as a force particle: it is the quantum of the Higgs field that gives mass.",
    ],
    leaves: {
      "c11p-tr-b1l1": {
        keyFacts: ["At 1–100 nm the surface/volume ratio rises sharply, changing optical, chemical and mechanical properties."],
        edgeCases: ["A nanoparticle can behave differently from the same material in bulk: gold nanoparticles are red, not golden."],
        examAsked: ["NEB: 'What is nanotechnology? Give two applications.'"],
        commonMistakes: ["Equating nanotech with microelectronics: it spans medicine, materials and energy."],
      },
      "c11p-tr-b1l2": {
        keyFacts: ["Standard Model: 6 quarks, 6 leptons, force carriers (photon, gluon, W/Z), plus the Higgs."],
        edgeCases: ["Gravity is not included in the Standard Model: the graviton is hypothetical."],
        examAsked: ["CEE: 'Which force is mediated by gluons?' (strong nuclear)"],
        commonMistakes: ["Saying the Higgs is a force carrier."],
      },
      "c11p-tr-b2l1": {
        keyFacts: ["Hubble's law v = H₀d: galaxies recede faster with distance; gravitational waves are ripples in spacetime from accelerating masses."],
        edgeCases: ["Local gravitationally bound systems (the Milky Way) do not expand with the universe."],
        examAsked: ["NEB: 'State Hubble's law and its significance.'"],
        commonMistakes: ["Using Hubble's law for nearby bound galaxies."],
      },
      "c11p-tr-b2l2": {
        keyFacts: ["A qubit holds a superposition α|0⟩ + β|1⟩ (|α|² + |β|² = 1), unlike a classical bit."],
        edgeCases: ["Quantum advantage needs entanglement and error correction, not just superpositions."],
        examAsked: ["CEE: 'What is a qubit?'"],
        commonMistakes: ["Claiming a quantum computer simply tries all answers at once."],
      },
    },
  },
};
