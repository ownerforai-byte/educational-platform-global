/**
 * Concept packs: class 11 physics, electric charges batch.
 * Build entries with the shared kit; see unit-concepts-extra.ts for the rules.
 */

import { C, br, leaf, sub, type UnitConcept } from "./unit-concept-kit";
import type { UnitDepth } from "./mindmap-depth";

export const CONCEPTS: Record<string, UnitConcept> = {
  "electric-charges": {
    name: "Electric Charges & Fields",
    summary: "Charge, quantization, conservation, Coulomb's law, charging by friction and induction, conductors and insulators",
    annotations: [
      { id: "quant", label: "Quantization", formulaOrValue: "q = ne, e = 1.6×10⁻¹⁹ C", examNote: "NEB: State it as 'charge exists only in integral multiples of e' and always check n is an integer.", labelX: 130, labelY: 90, targetX: 330, targetY: 190, controlX: 220, controlY: 140, color: C.blue },
      { id: "cons", label: "Conservation", formulaOrValue: "Σq before = Σq after", examNote: "CEE: In charging by friction or induction the total of the system stays zero; one body gains what the other loses.", labelX: 660, labelY: 90, targetX: 500, targetY: 190, controlX: 590, controlY: 140, color: C.green },
      { id: "coulomb", label: "Coulomb's law", formulaOrValue: "F = kq₁q₂/r², k = 9×10⁹ N·m²/C²", examNote: "NEB: The answer must state the force acts along the line joining the charges and that k = 1/4πε₀.", labelX: 130, labelY: 360, targetX: 340, targetY: 290, controlX: 210, controlY: 350, color: C.amber },
      { id: "friction", label: "Charging by friction", formulaOrValue: "glass + silk → glass +", examNote: "NEB: Explain it by electron transfer between materials, not by 'creating' charge.", labelX: 660, labelY: 360, targetX: 520, targetY: 290, controlX: 600, controlY: 350, color: C.purple },
      { id: "induction", label: "Induction & materials", formulaOrValue: "free electrons move · like repels, unlike attracts", examNote: "CEE: In induction the charged body gives NO charge; it only redistributes the electrons of the neutral one.", labelX: 660, labelY: 460, targetX: 440, targetY: 350, controlX: 560, controlY: 430, color: C.red },
    ],
    renderSvg: () => (
      <g>
        <line x1="200" y1="260" x2="700" y2="260" stroke={C.slate} strokeWidth="1.2" strokeDasharray="6 5" />
        <circle cx="330" cy="260" r="22" fill={C.red} fillOpacity="0.85" />
        <text x="324" y="265" fill="#ffffff" fontSize="14">+</text>
        <text x="315" y="225" fill={C.red} fontSize="10">q₁</text>
        <circle cx="570" cy="260" r="22" fill={C.blue} fillOpacity="0.85" />
        <text x="564" y="265" fill="#ffffff" fontSize="14">−</text>
        <text x="558" y="225" fill={C.blue} fontSize="10">q₂</text>
        <line x1="352" y1="260" x2="440" y2="260" stroke={C.amber} strokeWidth="2" />
        <polygon points="440,260 430,255 430,265" fill={C.amber} />
        <line x1="548" y1="260" x2="460" y2="260" stroke={C.amber} strokeWidth="2" />
        <polygon points="460,260 470,255 470,265" fill={C.amber} />
        <text x="412" y="285" fill={C.amber} fontSize="10">r</text>
        <line x1="330" y1="283" x2="330" y2="238" stroke={C.gray} strokeWidth="1" />
        <line x1="570" y1="283" x2="570" y2="238" stroke={C.gray} strokeWidth="1" />
        <text x="350" y="180" fill={C.amber} fontSize="10">F = kq₁q₂/r²</text>
        <text x="350" y="196" fill={C.amber} fontSize="10">k = 9×10⁹ N·m²/C²</text>
        <line x1="120" y1="400" x2="250" y2="400" stroke={C.purple} strokeWidth="3" />
        <rect x="250" y="390" width="50" height="20" fill={C.purple} fillOpacity="0.35" stroke={C.purple} />
        <text x="112" y="385" fill={C.purple} fontSize="9">glass rod</text>
        <text x="252" y="385" fill={C.purple} fontSize="9">silk: e⁻ →</text>
        <text x="120" y="420" fill={C.gray} fontSize="9">friction transfers electrons</text>
        <rect x="560" y="380" width="120" height="40" fill="none" stroke={C.green} strokeWidth="1.5" />
        <text x="586" y="405" fill={C.green} fontSize="10">conductor</text>
        <circle cx="585" cy="450" r="7" fill={C.red} fillOpacity="0.7" />
        <circle cx="615" cy="450" r="7" fill={C.blue} fillOpacity="0.7" />
        <circle cx="645" cy="450" r="7" fill={C.red} fillOpacity="0.7" />
        <text x="560" y="470" fill={C.gray} fontSize="9">free charges redistribute</text>
      </g>
    ),
    branches: [
      br("uc-ec-charge", "Charge", C.blue, -60, 1, [
        sub("uc-ec-1", "Charge & Its Laws", "Quantization and conservation.", [
          leaf("c11p-ec-b1l1", "Quantization of charge", "Charge comes in packets of e", "q = ne", "NEB: e = 1.6×10⁻¹⁹ C; a charge of 2.4×10⁻¹⁹ C is impossible because n would be 1.5.", 1),
          leaf("c11p-ec-b1l2", "Conservation of charge", "Total charge of an isolated system is unchanged", "Σq_initial = Σq_final", "CEE: Pair annihilation +e + (−e) → 0 photons keeps the sum zero; charging by friction only transfers electrons.", 2),
        ]),
      ]),
      br("uc-ec-force", "Force & Charging", C.amber, 60, 2, [
        sub("uc-ec-2", "Coulomb & Methods", "Force law and how bodies get charged.", [
          leaf("c11p-ec-b2l1", "Coulomb's law", "Force between two point charges", "F = kq₁q₂/r²", "NEB: State the inverse-square dependence, the along-the-line direction and k = 1/4πε₀ = 9×10⁹ N·m²/C².", 1),
          leaf("c11p-ec-b2l2", "Charging & materials", "Friction, induction, conductors vs insulators", "glass + silk → glass + · q_induced = −q_near", "CEE: Induction never gives charge to the neutral body's total; conductors have free electrons, insulators hold them bound.", 2),
        ]),
      ]),
    ],
  },
};

export const SUBJECTS: Record<string, string> = {
  "electric-charges": "physics",
};

export const DEPTH: Record<string, UnitDepth> = {
  "electric-charges": {
    unitFacts: [
      "Charge is QUANTIZED in units of e = 1.6×10⁻¹⁹ C: every measured charge is q = ne with n an integer, and the elementary charge is the same magnitude for the electron and the proton.",
      "Charge is CONSERVED: friction, induction and even annihilation only move or convert charge; the algebraic sum over an isolated system never changes.",
      "Coulomb's law F = kq₁q₂/r² has k = 1/4πε₀ = 9×10⁹ N·m²/C²; the constant is the same for both signs, only the direction of the force changes.",
    ],
    unitEdgeCases: [
      "A conductor with a cavity shields its interior: a charge outside leaves E = 0 inside, and a charge inside the cavity induces an equal charge on the cavity wall.",
      "In induction the neutral body ends with net charge only if it is GROUNDED (or split) while the charged body is near; otherwise it merely redistributes its electrons and stays neutral overall.",
      "Coulomb's law is only exact for point charges at rest; for extended or moving charges the field near the body is not a simple 1/r².",
    ],
    unitExamAsked: [
      "NEB: 'State Coulomb's law and express it in vector form.' — F₁₂ = kq₁q₂/r² r̂₁₂, with r̂ pointing from 1 to 2.",
      "NEB: 'Explain charging by friction and by induction with examples.' — electron transfer for friction; redistribution plus grounding for induction.",
      "CEE: 'How many electrons make up 1 C of charge?' — n = 1/1.6×10⁻¹⁹ = 6.25×10¹⁸.",
    ],
    unitCommonMistakes: [
      "Claiming a body 'gets positive charge by gaining protons' in friction; the protons are fixed in the nucleus, only electrons move.",
      "Substituting r in centimetres into F = kq₁q₂/r²: convert to metres first, since k assumes SI units.",
      "Treating the quantization e as a continuous limit in numerical problems and reporting a non-integer n as acceptable.",
    ],
    leaves: {
      "c11p-ec-b1l1": {
        keyFacts: [
          "The smallest free charge magnitude is e = 1.6×10⁻¹⁹ C; quarks carry ±e/3 or ±2e/3 but never appear free, so measured charges stay integral multiples of e.",
          "1 C is a very large charge: it equals 6.25×10¹⁸ electrons, which is why laboratory charges are usually fractions of a coulomb.",
        ],
        edgeCases: [
          "A charge of 3.2×10⁻¹⁹ C is fine (n = 2), but 1.0×10⁻¹⁹ C is not measurable as a free charge; the quantization rule kills such answers immediately.",
          "Inside a conductor the net charge sits on the surface, but the quantization applies to the total, not to the local density.",
        ],
        examAsked: [
          "NEB: 'What is meant by quantization of charge? Write q = ne.'",
          "CEE: 'A body has −4.8×10⁻¹⁷ C. Find the number of excess electrons.' — n = 4.8×10⁻¹⁷/1.6×10⁻¹⁹ = 300.",
        ],
        commonMistakes: [
          "Dropping the sign: −4.8×10⁻¹⁷ C means 300 EXCESS electrons, not a deficit.",
          "Using e = 1.6×10⁻¹⁶ C (a slipped power of ten) and reporting n as 3 instead of 300.",
        ],
      },
      "c11p-ec-b1l2": {
        keyFacts: [
          "Conservation holds for the algebraic sum, so a neutral pair splitting into +q and −q still totals zero.",
          "In pair production/annihilation, charge is conserved even though particles disappear: γ → e⁺ + e⁻ keeps the sum zero.",
        ],
        edgeCases: [
          "Conservation is about the TOTAL, not each body: one body can lose charge as long as another gains exactly that much.",
          "In a circuit a capacitor plate gains +q while the other gains −q; the net of the device is zero, which is why the whole circuit stays neutral.",
        ],
        examAsked: [
          "NEB: 'State the law of conservation of charge and give one evidence.'",
          "CEE: 'Two identical spheres carry +5 μC and −3 μC and touch. Find the charge on each.' — each gets (5 − 3)/2 = +1 μC.",
        ],
        commonMistakes: [
          "Adding magnitudes (5 + 3 = 8) instead of algebraic values when spheres touch.",
          "Saying charge is 'destroyed' in annihilation; it is converted into particles of opposite sign, keeping the sum.",
        ],
      },
      "c11p-ec-b2l1": {
        keyFacts: [
          "F ∝ q₁q₂ and F ∝ 1/r²: doubling either charge doubles the force, but halving the separation quadruples it.",
          "The force is a pair force: F₁₂ = −F₂₁ (Newton's third law), and it is central, acting along the joining line.",
        ],
        edgeCases: [
          "When a third charge is added, the forces on it are found by VECTOR superposition, not by adding magnitudes.",
          "At r → 0 the point-charge formula diverges; real charges have size, so the formula only applies outside them.",
        ],
        examAsked: [
          "NEB: 'State Coulomb's law and define one coulomb from it.'",
          "CEE: 'Two charges 2 μC and 3 μC are 30 cm apart. Find F.' — F = 9×10⁹·6×10⁻¹²/0.09 = 0.6 N.",
        ],
        commonMistakes: [
          "Forgetting to square r, or leaving r in cm, in F = kq₁q₂/r².",
          "Using the magnitudes with a minus sign for attraction instead of stating the direction in words.",
        ],
      },
      "c11p-ec-b2l2": {
        keyFacts: [
          "Friction charges two bodies oppositely: glass rubbed with silk becomes positive because the silk takes electrons.",
          "Induction needs a nearby charged body plus a path for electrons (grounding) to leave the neutral body with net charge of the opposite sign.",
          "Conductors have free electrons that move throughout the body; insulators hold electrons bound, so charge stays where it was placed.",
        ],
        edgeCases: [
          "A charged insulator rubbed on a conductor transfers charge only at the contact patch, while the conductor spreads it over the surface.",
          "A conductor near a charged body is attracted whether it was neutral or oppositely charged: polarization gives an induced opposite charge on the near side.",
        ],
        examAsked: [
          "NEB: 'Distinguish between conductors and insulators with examples.'",
          "CEE: 'A positively charged rod is brought near an insulated neutral sphere. Describe the charge distribution.'",
        ],
        commonMistakes: [
          "Saying induction 'adds' charge from the rod; the rod gives nothing, it only polarizes.",
          "Claiming the neutral sphere becomes positive without grounding or splitting.",
        ],
      },
    },
  },
};
