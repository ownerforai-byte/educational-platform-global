/**
 * Concept packs: class 11 chemistry, second batch.
 * Build entries with the shared kit; see unit-concepts-extra.ts for the rules.
 */

import { C, br, leaf, sub, type UnitConcept } from "./unit-concept-kit";

export const CLASS11_CHEMISTRY_B: Record<string, UnitConcept> = {
  "oxidation-and-reduction": {
    name: "Oxidation, Reduction & Electrolysis",
    summary: "Oxidation numbers, balancing redox half-reactions, and the qualitative and quantitative aspects of electrolysis",
    annotations: [
      { id: "redox", label: "Redox", formulaOrValue: "Oxidation loses e⁻ (OIL RIG) · reduction gains e⁻", examNote: "NEB: Oxidation and reduction always occur together: electrons given = electrons taken.", labelX: 130, labelY: 90, targetX: 330, targetY: 190, controlX: 220, controlY: 140, color: C.red },
      { id: "on", label: "Oxidation number", formulaOrValue: "Rules: O −2, H +1, sum = charge", examNote: "CEE: In H₂O₂ oxygen is −1, not −2: the exception to quote.", labelX: 660, labelY: 90, targetX: 500, targetY: 190, controlX: 590, controlY: 140, color: C.blue },
      { id: "bal", label: "Balancing", formulaOrValue: "Oxidation-number method or ion-electron method", examNote: "NEB: In the half-reaction method, balance atoms, then O with H₂O, H with H⁺, then charge with e⁻.", labelX: 120, labelY: 360, targetX: 340, targetY: 290, controlX: 210, controlY: 350, color: C.amber },
      { id: "ely", label: "Electrolysis", formulaOrValue: "Cathode: reduction · anode: oxidation", examNote: "CEE: At the cathode cations gain electrons; at the anode anions lose them.", labelX: 660, labelY: 360, targetX: 520, targetY: 290, controlX: 600, controlY: 350, color: C.purple },
      { id: "fara", label: "Faraday's laws", formulaOrValue: "m = Z·I·t · Z = E/96500", examNote: "NEB: One faraday (96500 C) deposits one equivalent weight.", labelX: 430, labelY: 460, targetX: 440, targetY: 350, controlX: 435, controlY: 410, color: C.green },
    ],
    renderSvg: () => (
      <g>
        <rect x="220" y="200" width="460" height="180" rx="8" fill={C.blue} fillOpacity="0.08" stroke={C.slate} strokeWidth="2" />
        <line x1="350" y1="200" x2="350" y2="380" stroke={C.red} strokeWidth="6" />
        <line x1="550" y1="200" x2="550" y2="380" stroke={C.blue} strokeWidth="6" />
        <text x="350" y="420" fill={C.red} textAnchor="middle" fontSize="10" fontWeight="bold">anode (+)</text>
        <text x="550" y="420" fill={C.blue} textAnchor="middle" fontSize="10" fontWeight="bold">cathode (−)</text>
        <text x="350" y="180" fill={C.red} textAnchor="middle" fontSize="9">oxidation</text>
        <text x="550" y="180" fill={C.blue} textAnchor="middle" fontSize="9">reduction</text>
        <line x1="350" y1="140" x2="550" y2="140" stroke={C.amber} strokeWidth="2.5" markerEnd="url(#arrow-amber)" />
        <text x="450" y="130" fill={C.amber} textAnchor="middle" fontSize="10">e⁻ flow in wire</text>
        {[[400, 250], [430, 300], [470, 260], [500, 320]].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="6" fill={i % 2 ? C.red : C.blue} fillOpacity="0.5" />
        ))}
      </g>
    ),
    branches: [
      br("uc-red-bal", "Oxidation Numbers & Balancing", C.red, -60, 1, [
        sub("uc-red-1", "Tracking Electrons", "Assign then balance.", [
          leaf("c11c-red-b1l1", "Oxidation number rules", "O −2, H +1, free element 0", "sum = overall charge", "NEB: Assign the ON of Mn in KMnO₄ (Mn = +7) showing each rule used.", 1),
          leaf("c11c-red-b1l2", "Balancing redox", "Half-reaction or ON method", "atoms → O(H₂O) → H(H⁺) → charge(e⁻)", "CEE: Balance MnO₄⁻ + Fe²⁺ in acid and identify the oxidising agent.", 2),
        ]),
      ]),
      br("uc-red-ely", "Electrolysis", C.purple, 0, 2, [
        sub("uc-red-2", "Qualitative & Quantitative", "What and how much.", [
          leaf("c11c-red-b2l1", "Electrolysis reactions", "Anode oxidises, cathode reduces", "preferential discharge", "NEB: Explain the products when CuSO₄ solution is electrolysed with copper electrodes.", 1),
          leaf("c11c-red-b2l2", "Faraday's laws", "Mass ∝ charge", "m = ZIt · 1F = 96500 C", "CEE: How many faradays deposit 1 mole of Ag? (1) Of Cu²⁺? (2)", 2),
        ]),
      ]),
    ],
  },

  "chemical-equilibrium": {
    name: "Chemical Equilibrium",
    summary: "Reversible reactions, the law of mass action, equilibrium constant Kp/Kc and Le Chatelier's principle",
    annotations: [
      { id: "rev", label: "Reversible reaction", formulaOrValue: "Forward rate = backward rate at equilibrium", examNote: "NEB: Equilibrium is dynamic: both reactions continue at equal rates.", labelX: 130, labelY: 90, targetX: 330, targetY: 190, controlX: 220, controlY: 140, color: C.blue },
      { id: "ma", label: "Law of mass action", formulaOrValue: "Rate ∝ product of active masses", examNote: "CEE: Active mass of a gas is its concentration (mol/L), not its mass.", labelX: 660, labelY: 90, targetX: 500, targetY: 190, controlX: 590, controlY: 140, color: C.green },
      { id: "kc", label: "Equilibrium constant", formulaOrValue: "Kc = [products]^p / [reactants]^r", examNote: "NEB: For aA + bB ⇌ cC + dD: Kc = [C]^c[D]^d/[A]^a[B]^b; only temperature changes K.", labelX: 120, labelY: 360, targetX: 340, targetY: 290, controlX: 210, controlY: 350, color: C.amber },
      { id: "kp", label: "Kp and Kc", formulaOrValue: "Kp = Kc(RT)^Δn", examNote: "CEE: Δn = moles gas products − moles gas reactants.", labelX: 660, labelY: 360, targetX: 520, targetY: 290, controlX: 600, controlY: 350, color: C.purple },
      { id: "lc", label: "Le Chatelier", formulaOrValue: "System shifts to oppose the change imposed", examNote: "NEB: State each stress (concentration, pressure, temperature) and its shift for one reaction.", labelX: 430, labelY: 460, targetX: 440, targetY: 350, controlX: 435, controlY: 410, color: C.red },
    ],
    renderSvg: () => (
      <g>
        <line x1="120" y1="420" x2="700" y2="420" stroke={C.gray} strokeWidth="2" />
        <line x1="120" y1="420" x2="120" y2="140" stroke={C.gray} strokeWidth="2" />
        <path d="M 120 180 Q 260 250 360 310 Q 460 360 520 362 L 700 362" fill="none" stroke={C.blue} strokeWidth="2.5" />
        <path d="M 120 400 Q 260 360 360 340 Q 460 320 520 362 L 700 362" fill="none" stroke={C.red} strokeWidth="2.5" />
        <line x1="520" y1="362" x2="520" y2="420" stroke={C.green} strokeWidth="1.5" strokeDasharray="5 4" />
        <text x="530" y="400" fill={C.green} fontSize="10">equilibrium</text>
        <text x="200" y="165" fill={C.blue} fontSize="10">forward rate</text>
        <text x="230" y="385" fill={C.red} fontSize="10">backward rate</text>
        <text x="400" y="450" fill={C.gray} textAnchor="middle" fontSize="10">time →</text>
      </g>
    ),
    branches: [
      br("uc-eq-k", "The Equilibrium Constant", C.blue, -60, 1, [
        sub("uc-eq-1", "Kc and Kp", "Quantifying the position.", [
          leaf("c11c-eq-b1l1", "Law of mass action & Kc", "Ratio of concentrations", "Kc = [C]^c[D]^d/[A]^a[B]^b", "NEB: Derive the Kc expression for H₂ + I₂ ⇌ 2HI and compute it from data.", 1),
          leaf("c11c-eq-b1l2", "Kp vs Kc", "Gas partial pressures", "Kp = Kc(RT)^Δn", "CEE: For N₂ + 3H₂ ⇌ 2NH₃, Δn = −2, so Kp = Kc(RT)⁻².", 2),
        ]),
      ]),
      br("uc-eq-lec", "Le Chatelier's Principle", C.red, 0, 2, [
        sub("uc-eq-2", "Responding to Stress", "Which way does it shift?", [
          leaf("c11c-eq-b2l1", "Concentration & pressure", "Shifts to consume the change", "remove product → forward shift", "NEB: Predict the shift when H₂ is removed from N₂ + 3H₂ ⇌ 2NH₃.", 1),
          leaf("c11c-eq-b2l2", "Temperature & catalyst", "Temperature changes K; a catalyst doesn't", "exothermic: K falls as T rises", "CEE: Why does a catalyst not shift the equilibrium position? (equal speeding of both directions)", 2),
        ]),
      ]),
    ],
  },
};

export const CLASS11_CHEMISTRY_B_SUBJECTS: Record<string, string> = {
  "oxidation-and-reduction": "chemistry",
  "chemical-equilibrium": "chemistry",
};
