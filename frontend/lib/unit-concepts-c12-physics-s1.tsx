/**
 * Concept packs: class 12 physics, electrostatics.
 * Build entries with the shared kit; see unit-concepts-extra.ts for the rules.
 */

import { C, br, leaf, sub, type UnitConcept } from "./unit-concept-kit";
import type { UnitDepth } from "./mindmap-depth";

export const CONCEPTS: Record<string, UnitConcept> = {
  electrostatics: {
    name: "Electrostatics",
    summary: "Coulomb's law, electric field and Gauss's law, potential and potential energy, capacitance, dielectrics and stored energy",
    annotations: [
      { id: "coulomb", label: "Coulomb's law", formulaOrValue: "F = kq₁q₂/r²", examNote: "NEB: State it with the medium: F = q₁q₂/4πε₀εᵣr², inverse-square in r.", labelX: 130, labelY: 90, targetX: 330, targetY: 190, controlX: 220, controlY: 140, color: C.blue },
      { id: "field", label: "Electric field", formulaOrValue: "E = F/q₀ = kQ/r²", examNote: "CEE: E is a vector (N/C); field lines start on + and end on −, never cross.", labelX: 660, labelY: 90, targetX: 500, targetY: 190, controlX: 590, controlY: 140, color: C.green },
      { id: "gauss", label: "Gauss's law", formulaOrValue: "Φ = ∮E·dA = q_enclosed/ε₀", examNote: "NEB: Flux depends only on enclosed charge; the field on the surface still depends on the shape of the rest.", labelX: 130, labelY: 360, targetX: 340, targetY: 290, controlX: 210, controlY: 350, color: C.amber },
      { id: "potential", label: "Potential & energy", formulaOrValue: "V = kQ/r · U = qV", examNote: "CEE: V is a scalar added algebraically; E = −dV/dr points toward decreasing V.", labelX: 660, labelY: 360, targetX: 520, targetY: 290, controlX: 600, controlY: 350, color: C.purple },
      { id: "capacitor", label: "Capacitor & energy", formulaOrValue: "C = ε₀εᵣA/d · U = ½CV²", examNote: "NEB: With a dielectric, battery connected → V fixed; disconnected → Q fixed. Say which before using U.", labelX: 660, labelY: 460, targetX: 440, targetY: 350, controlX: 560, controlY: 430, color: C.red },
    ],
    renderSvg: () => (
      <g>
        <circle cx="450" cy="260" r="140" fill="none" stroke={C.gray} strokeWidth="1.2" strokeDasharray="6 5" />
        <circle cx="450" cy="260" r="95" fill="none" stroke={C.gray} strokeWidth="1.2" strokeDasharray="6 5" />
        <circle cx="450" cy="260" r="12" fill={C.red} fillOpacity="0.85" />
        <text x="457" y="245" fill={C.red} fontSize="10">+Q</text>
        {[-60, 0, 60, 120, 180, 240].map((deg) => {
          const rad = (deg * Math.PI) / 180;
          const x1 = 450 + 22 * Math.cos(rad);
          const y1 = 260 + 22 * Math.sin(rad);
          const x2 = 450 + 135 * Math.cos(rad);
          const y2 = 260 + 135 * Math.sin(rad);
          return <line key={deg} x1={x1} y1={y1} x2={x2} y2={y2} stroke={C.blue} strokeWidth="1.6" />;
        })}
        <line x1="330" y1="400" x2="570" y2="400" stroke={C.slate} strokeWidth="3" />
        <line x1="330" y1="440" x2="570" y2="440" stroke={C.slate} strokeWidth="3" />
        <line x1="380" y1="400" x2="380" y2="440" stroke={C.red} strokeWidth="1.6" />
        <line x1="450" y1="400" x2="450" y2="440" stroke={C.red} strokeWidth="1.6" />
        <line x1="520" y1="400" x2="520" y2="440" stroke={C.red} strokeWidth="1.6" />
        <text x="300" y="394" fill={C.red} fontSize="10">+Q</text>
        <text x="300" y="452" fill={C.blue} fontSize="10">−Q</text>
        <text x="355" y="480" fill={C.gray} fontSize="9">C = ε₀εᵣA/d · U = ½CV²</text>
        <text x="595" y="255" fill={C.blue} fontSize="10">E = kQ/r²</text>
        <text x="270" y="255" fill={C.amber} fontSize="10">V = kQ/r</text>
        <text x="255" y="180" fill={C.gray} fontSize="9">field lines</text>
      </g>
    ),
    branches: [
      br("uc-es-field", "Charge & Field", C.blue, -60, 1, [
        sub("uc-es-1", "Force & Field", "Coulomb force, field and Gauss.", [
          leaf("c12p-es-b1l1", "Coulomb's law & field", "Inverse-square force and E of a point charge", "F = kq₁q₂/r² · E = kQ/r²", "NEB: Force is along the line joining charges and obeys Newton's third law; E = F/q₀ is defined with a tiny positive test charge.", 1),
          leaf("c12p-es-b1l2", "Gauss's law & flux", "Enclosed charge sets the flux", "Φ = ∮E·dA = q/ε₀", "CEE: A closed surface in a uniform field has zero net flux; only enclosed charge counts.", 2),
        ]),
      ]),
      br("uc-es-energy", "Potential & Capacitance", C.amber, 60, 2, [
        sub("uc-es-2", "Potential & Storage", "V, U, capacitors and dielectrics.", [
          leaf("c12p-es-b2l1", "Potential & potential energy", "Work per unit charge", "V = kQ/r · U = qV", "NEB: V is the work bringing +1 C from infinity; U = kq₁q₂/r gives the PAIR's energy with its sign.", 1),
          leaf("c12p-es-b2l2", "Capacitance, dielectric & energy", "Charge stored per volt", "C = ε₀εᵣA/d · U = ½CV²", "CEE: Fix Q or V before applying a dielectric; series shares Q, parallel shares V.", 2),
        ]),
      ]),
    ],
  },
};

export const SUBJECTS: Record<string, string> = { "electrostatics": "physics" };

export const DEPTH: Record<string, UnitDepth> = {
  electrostatics: {
    unitFacts: [
      "Every electrostatic result descends from two pillars: Coulomb's inverse-square force F = kq₁q₂/r² and the superposition principle, which lets you add fields of many charges vectorially.",
      "Gauss's law Φ = q_enclosed/ε₀ is Coulomb's law wrapped in geometry: it is the fast route to E for spheres, infinite lines and infinite sheets.",
      "Electrostatic field is conservative, so a potential V exists with E = −dV/dr; the work done moving a charge between two points is path-independent.",
    ],
    unitEdgeCases: [
      "Inside a charged conducting shell E = 0 but V = kQ/R (constant, equal to the surface value): zero field does NOT mean zero potential.",
      "At r = 0 a point charge gives E → ∞ and V → ∞; the 1/r² and 1/r formulas only hold outside the charge distribution.",
      "Inserting a dielectric with the battery CONNECTED (V fixed) raises stored energy, while DISCONNECTED (Q fixed) lowers it — the fixed quantity decides.",
    ],
    unitExamAsked: [
      "NEB: 'State Coulomb's law and derive the electric field due to a point charge.' — E = F/q₀ = kQ/r², direction radial.",
      "NEB: 'Use Gauss's law to find the field due to an infinitely charged plane sheet.' — E = σ/2ε₀, independent of distance.",
      "NEB: 'Derive C = ε₀A/d for a parallel plate capacitor and find the energy stored.' — U = ½CV² = ½ε₀E²Ad.",
      "CEE: 'Two capacitors 2 μF and 4 μF in series across 12 V. Find Q.' — Cₛ = 4/3 μF, Q = 16 μC, same on both.",
    ],
    unitCommonMistakes: [
      "Adding electric fields or forces as scalars: E and F are vectors and must be combined with direction (components for non-collinear charges).",
      "Using C = Q/V to conclude C changes when the charge changes; C is set by geometry and the dielectric only.",
      "Forgetting to convert cm² to m² and μC to C before substituting in F = kq₁q₂/r² or C = ε₀A/d, producing wrong powers of ten.",
    ],
    leaves: {
      "c12p-es-b1l1": {
        keyFacts: [
          "k = 1/4πε₀ ≈ 9×10⁹ N·m²/C² in vacuum; in a medium of relative permittivity εᵣ the force is weaker by εᵣ (water εᵣ ≈ 80 shrinks it ~80 times).",
          "Field lines of a positive charge point outward and of a negative charge inward; their density pictures |E| and they never cross because a point cannot have two field directions.",
        ],
        edgeCases: [
          "For a continuous distribution sum by integration, e.g. a uniformly charged ring gives E = kQx/(R² + x²)^{3/2} on its axis, zero at the centre (x = 0).",
          "The field inside a uniformly charged solid sphere grows linearly: E = kQr/R³, reaching the surface value at r = R.",
        ],
        examAsked: [
          "NEB: 'State Coulomb's law and show that the electric field of a point charge is E = kQ/r².'",
          "CEE: 'Two charges 4 μC and −2 μC are 10 cm apart. Find the force.' — F = 9×10⁹·8×10⁻¹²/0.01 = 7.2 N attractive.",
        ],
        commonMistakes: [
          "Squaring the sum of charges or forgetting to square r (using 1/r instead of 1/r²).",
          "Ignoring the vector direction and reporting only magnitudes when three charges act on one point.",
        ],
      },
      "c12p-es-b1l2": {
        keyFacts: [
          "Net flux through a closed surface depends ONLY on enclosed charge: Φ = q_enclosed/ε₀, whatever the surface shape or outside charges.",
          "Applying Gauss's law with a symmetric Gaussian surface gives the classic results: E = kQ/r² (sphere), E = λ/2πε₀r (infinite line), E = σ/2ε₀ (infinite sheet), E = σ/ε₀ just outside a conductor.",
        ],
        edgeCases: [
          "A charge located exactly OUTSIDE a closed surface contributes zero net flux even though it makes E nonzero on the surface.",
          "Inside a conductor in electrostatic equilibrium E = 0, hence any net charge resides on the outer surface and the cavity field cancels.",
        ],
        examAsked: [
          "NEB: 'State Gauss's law and use it to derive the electric field due to an infinitely long charged wire.'",
          "CEE: 'A cube encloses +2 μC. What is the electric flux through it?' — Φ = 2×10⁻⁶/8.85×10⁻¹² ≈ 2.26×10⁵ N·m²/C.",
        ],
        commonMistakes: [
          "Using the total charge of the universe instead of only the enclosed charge in Φ = q/ε₀.",
          "Assuming E is constant over an asymmetric surface and pulling it out of ∮E·dA; choose a surface where symmetry makes it constant.",
        ],
      },
      "c12p-es-b2l1": {
        keyFacts: [
          "Potential is a scalar: at a point V = Σ kqᵢ/rᵢ added with signs, so opposite charges can give V = 0 while E ≠ 0.",
          "U = qV is the energy of a charge q placed in an external potential V; U = kq₁q₂/r is the shared energy of a pair (positive for like, negative for unlike).",
        ],
        edgeCases: [
          "For a charged conducting sphere V = kQ/R everywhere inside and on it, while E = 0 inside.",
          "At the midpoint between two equal opposite charges V = 0 but E points from + to − and is doubled; between equal same charges E = 0 but V is doubled.",
        ],
        examAsked: [
          "NEB: 'Define electric potential and derive V = kQ/r for a point charge.'",
          "CEE: 'Find the potential energy of two protons 1 fm apart.' — U = k e²/r ≈ 2.3×10⁻¹³ J ≈ 1.4 MeV.",
        ],
        commonMistakes: [
          "Treating V as a vector and taking a resultant direction instead of adding the signed numbers.",
          "Double-counting the pair energy in a multi-charge system (add each pair once).",
        ],
      },
      "c12p-es-b2l2": {
        keyFacts: [
          "Three equivalent energy forms U = ½CV² = ½QV = Q²/2C; the field energy density is u = ½ε₀E² (½ε₀εᵣE² in a dielectric).",
          "Series capacitors share the same Q with voltages adding; parallel capacitors share the same V with charges adding. Series equivalent is smaller than the smallest member.",
        ],
        edgeCases: [
          "Battery disconnected: Q fixed, so inserting a dielectric K reduces V by K and U by K (the slab is pulled in).",
          "Battery connected: V fixed, so inserting K raises Q and U by K.",
          "A dielectric partly filling the gap is two capacitors in series: C = ε₀A/(d_air + d_K/K).",
        ],
        examAsked: [
          "NEB: 'Derive the expression for energy stored in a charged capacitor.'",
          "NEB: 'What is a dielectric? Define dielectric constant and explain its effect on capacitance.'",
          "CEE: 'A 4 μF capacitor charged to 200 V. Find the energy stored.' — U = ½·4×10⁻⁶·(200)² = 0.08 J.",
        ],
        commonMistakes: [
          "Adding series capacitances directly (C₁ + C₂) instead of reciprocals.",
          "Keeping the OLD C in U = ½CV² after a dielectric is inserted, or assuming energy always rises.",
          "Assuming equal voltage across series capacitors rather than equal charge.",
        ],
      },
    },
  },
};
