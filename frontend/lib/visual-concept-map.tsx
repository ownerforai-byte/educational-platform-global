/**
 * Unit Concept Registry — the per-unit "what this chapter is really about" data
 * that makes the Visual Workspace topic-aware.
 *
 * BEFORE: every topic inside a unit saw the same 5-branch subject-level mindmap
 * and one of only ~9 hand-drawn schematics; most topics fell back to the
 * constant inclined-plane drawing. AFTER: both the Interactive Schematic and
 * the Clear Mindmap derive their content from THIS registry, keyed by the
 * exact syllabus unit id (lib/syllabus.ts), with topic-keyword refinement on
 * top.
 *
 * Shape is deliberately simple:
 *  - schematic: an annotated concept sketch (label chips + leader lines +
 *    exam pointers rendered by SchematicDiagram).
 *  - branches: 3–5 mindmap branches, each with sub-branches and leaf nodes
 *    (formula, KaTeX, derivation snippet, exam fact) rendered by TopicMindMap.
 */

import type { ConceptAnnotation } from "@/components/lab/schematic-concepts";
import type { MindMapBranch } from "@/components/lab/topic-mindmap";
import { MINDMAP_DEPTH, type UnitDepth, type LeafDepth } from "./mindmap-depth";
// side-effect import: registers every authored depth pack into MINDMAP_DEPTH
import "./mindmap-depth-index";
// concept packs authored in separate modules to keep this file manageable
import { EXTRA_UNIT_CONCEPTS, EXTRA_UNIT_SUBJECTS } from "./unit-concepts-extra";
import { C, br, leaf, sub, applyDepth, type UnitConcept } from "./unit-concept-kit";

export type { UnitConcept };

export const UNIT_CONCEPTS: Record<string, UnitConcept> = {
  // Packs authored in separate modules (parallel batches) register here.
  ...EXTRA_UNIT_CONCEPTS,
  /* ═══════════════ PHYSICS · CLASS 11 ═══════════════ */

  "physical-quantities": {
    name: "Measurement, Dimensions & Significant Figures",
    summary: "Base quantities, dimensional analysis and the error-propagation chain",
    annotations: [
      { id: "base", label: "7 Base Quantities (SI)", formulaOrValue: "m, kg, s, A, K, mol, cd", examNote: "CEE: Everything else is derived — know all 7 base units cold.", labelX: 130, labelY: 90, targetX: 330, targetY: 200, controlX: 220, controlY: 140, color: C.blue },
      { id: "derived", label: "Derived Quantity", formulaOrValue: "e.g. force = MLT⁻²", examNote: "NEB: Express any derived unit as a product of base powers.", labelX: 640, labelY: 90, targetX: 480, targetY: 190, controlX: 560, controlY: 130, color: C.green },
      { id: "dim", label: "Dimensional Homogeneity", formulaOrValue: "[LHS] = [RHS] in every valid equation", examNote: "CEE: Checking homogeneity can reject wrong formulas in MCQs instantly.", labelX: 100, labelY: 340, targetX: 360, targetY: 290, controlX: 210, controlY: 330, color: C.amber },
      { id: "conver", label: "Unit Conversion Factor", formulaOrValue: "1 N = 10⁵ dyne · n₂ = n₁(u₁/u₂)", examNote: "NEB: Numerical value inversely proportional to unit size.", labelX: 660, labelY: 340, targetX: 520, targetY: 290, controlX: 600, controlY: 330, color: C.purple },
      { id: "sig", label: "Significant Figures", formulaOrValue: "Result keeps the least precise count", examNote: "CEE: 0.00650 → 3 sig figs; multiply/divide → fewest sig figs wins.", labelX: 430, labelY: 460, targetX: 430, targetY: 350, controlX: 430, controlY: 410, color: C.red },
    ],
    renderSvg: () => (
      <g>
        <rect x="330" y="160" width="240" height="90" rx="10" fill={C.blue} fillOpacity="0.08" stroke={C.blue} strokeWidth="2.5" />
        <text x="450" y="200" fill="#e2e8f0" textAnchor="middle" fontSize="13" fontWeight="bold">PHYSICAL QUANTITY</text>
        <text x="450" y="222" fill={C.gray} textAnchor="middle" fontSize="10">= number × unit</text>
        {[330, 480].map((x, i) => (
          <g key={i}>
            <line x1={x} y1="250" x2={x === 330 ? 360 : 520} y2="285" stroke={i === 0 ? C.amber : C.purple} strokeWidth="2" />
            <rect x={x === 330 ? 300 : 470} y="285" width="120" height="46" rx="8" fill="none" stroke={i === 0 ? C.amber : C.purple} strokeWidth="2" />
            <text x={x === 330 ? 360 : 530} y="313" fill="#e2e8f0" textAnchor="middle" fontSize="10">{i === 0 ? "Measurement" : "Conversion"}</text>
          </g>
        ))}
        <ellipse cx="430" cy="345" rx="0" ry="0" />
        <rect x="330" y="345" width="200" height="40" rx="8" fill={C.red} fillOpacity="0.1" stroke={C.red} strokeWidth="2" />
        <text x="430" y="370" fill="#e2e8f0" textAnchor="middle" fontSize="10">Precision & accuracy</text>
      </g>
    ),
    branches: [
      br("uc-pq-base", "Base & Derived Quantities", C.blue, -60, 1, [
        sub("uc-pq-base-1", "The SI Base Seven", "m, kg, s, A, K, mol, cd — the irreducible vocabulary.", [
          leaf("uc-pq-1", "Base units", "Seven independent SI standards", "7 base units", "CEE: Planck constant h has dimensions of angular momentum ML²T⁻¹.", 1),
          leaf("uc-pq-2", "Derived units", "Products of base powers", "[F] = MLT⁻²", "NEB: Pressure = ML⁻¹T⁻² — same as energy density.", 2),
        ]),
      ]),
      br("uc-pq-dim", "Dimensional Analysis", C.green, 0, 2, [
        sub("uc-pq-dim-1", "Checking & Deriving Formulas", "Homogeneity test and the exponent method.", [
          leaf("uc-pq-3", "Homogeneity", "LHS and RHS dimensions must match", "[LHS] = [RHS]", "CEE: Rejects wrong formulas without any calculation.", 1),
          leaf("uc-pq-4", "Exponent method", "Find how T depends on l and g", "T = k√(l/g)", "NEB: Pendulum period derivation is the classic example.", 2),
        ]),
      ]),
      br("uc-pq-err", "Errors & Significant Figures", C.amber, 60, 3, [
        sub("uc-pq-err-1", "Propagation Rules", "How errors add, multiply and raise to powers.", [
          leaf("uc-pq-5", "Error propagation", "Relative errors add for products", "ΔZ/Z = ΔA/A + ΔB/B", "CEE: Power n multiplies the relative error n-fold.", 1),
          leaf("uc-pq-6", "Sig-fig rounding", "Least precise measurement governs", "0.00650 → 3 s.f.", "NEB: Trailing zeros after a decimal count; leading zeros never.", 2),
        ]),
      ]),
    ],
  },

  "vectors": {
    name: "Vector Algebra & Resolution",
    summary: "Addition, resolution, dot & cross products with the parallelogram construction",
    annotations: [
      { id: "res", label: "Resultant R = P + Q", formulaOrValue: "R = √(P² + Q² + 2PQ cos θ)", examNote: "CEE: Minimum resultant |P − Q|, maximum P + Q — both asked every year.", labelX: 120, labelY: 100, targetX: 430, targetY: 240, controlX: 250, controlY: 160, color: C.green },
      { id: "comp", label: "Components (x, y)", formulaOrValue: "Aₓ = A cos θ, A_y = A sin θ", examNote: "NEB: Resolution replaces every 2-D vector problem with two scalar ones.", labelX: 660, labelY: 100, targetX: 520, targetY: 210, controlX: 600, controlY: 150, color: C.blue },
      { id: "dot", label: "Scalar (Dot) Product", formulaOrValue: "A·B = AB cos θ = AₓBₓ + A_yB_y", examNote: "CEE: Zero dot product ⟺ perpendicular; work is a dot product.", labelX: 120, labelY: 400, targetX: 380, targetY: 320, controlX: 220, controlY: 380, color: C.amber },
      { id: "cross", label: "Vector (Cross) Product", formulaOrValue: "|A × B| = AB sin θ (right-hand rule)", examNote: "NEB: Zero cross product ⟺ parallel; torque and magnetic force are cross products.", labelX: 660, labelY: 400, targetX: 500, targetY: 320, controlX: 600, controlY: 380, color: C.red },
      { id: "unitv", label: "Unit Vector Â", formulaOrValue: "Â = A/|A| (direction only)", examNote: "CEE: Divide by √(Aₓ² + A_y²) — 3-4-5 triples are common.", labelX: 430, labelY: 460, targetX: 450, targetY: 350, controlX: 440, controlY: 410, color: C.purple },
    ],
    renderSvg: () => (
      <g>
        <line x1="430" y1="280" x2="620" y2="180" stroke={C.blue} strokeWidth="3.5" markerEnd="url(#arrow-cyan)" />
        <text x="630" y="175" fill={C.blue} fontSize="12" fontWeight="bold">A</text>
        <line x1="620" y1="180" x2="700" y2="280" stroke={C.blue} strokeWidth="3" strokeDasharray="6 4" />
        <line x1="430" y1="280" x2="700" y2="280" stroke={C.green} strokeWidth="3.5" markerEnd="url(#arrow-emerald)" />
        <text x="708" y="285" fill={C.green} fontSize="12" fontWeight="bold">R</text>
        <line x1="430" y1="280" x2="560" y2="345" stroke={C.amber} strokeWidth="3.5" markerEnd="url(#arrow-amber)" />
        <text x="565" y="355" fill={C.amber} fontSize="12" fontWeight="bold">B</text>
        <line x1="620" y1="180" x2="620" y2="280" stroke={C.gray} strokeWidth="1.4" strokeDasharray="4 4" />
        <path d="M 470 280 A 42 42 0 0 0 462 258" fill="none" stroke={C.purple} strokeWidth="2" />
        <text x="482" y="268" fill={C.purple} fontSize="11" fontWeight="bold">θ</text>
      </g>
    ),
    branches: [
      br("uc-vec-add", "Addition & Resultant", C.green, -60, 1, [
        sub("uc-vec-add-1", "Triangle & Parallelogram Laws", "Head-to-tail and the diagonal construction.", [
          leaf("uc-vec-1", "Resultant magnitude", "Law of cosines on the vector triangle", "R = √(P²+Q²+2PQ cos θ)", "CEE: Equal forces at 120° give R = F — the staple MCQ.", 1),
          leaf("uc-vec-2", "Subtraction", "Add the reversed vector", "A − B = A + (−B)", "NEB: Minimum resultant is |P − Q| at θ = 180°.", 2),
        ]),
      ]),
      br("uc-vec-res", "Resolution & Components", C.blue, 0, 2, [
        sub("uc-vec-res-1", "Rectangular Components", "Split along perpendicular axes.", [
          leaf("uc-vec-3", "Components", "Adjacent = cos, opposite = sin", "Aₓ = A cos θ, A_y = A sin θ", "NEB: tan θ = A_y/Aₓ gives the direction.", 1),
          leaf("uc-vec-4", "Unit vectors", "Direction carriers of magnitude 1", "Â = A/|A|", "CEE: î + ĵ + k̂ has magnitude √3 — not 1.", 2),
        ]),
      ]),
      br("uc-vec-prod", "Products of Vectors", C.red, 60, 3, [
        sub("uc-vec-prod-1", "Dot vs Cross", "Scalar projection vs oriented area.", [
          leaf("uc-vec-5", "Dot product", "AB cos θ — work, power, flux", "A·B = AₓBₓ + A_yB_y", "CEE: A·B = 0 with both nonzero ⟺ perpendicular.", 1),
          leaf("uc-vec-6", "Cross product", "AB sin θ — torque, force on charge", "|A × B| = AB sin θ", "NEB: Direction by right-hand rule; î × ĵ = k̂.", 2),
        ]),
      ]),
    ],
  },

  "work-energy-and-power": {
    name: "Work, Energy, Conservation & Power",
    summary: "Work–energy theorem, PE curves, conservation of mechanical energy and power",
    annotations: [
      { id: "w", label: "Work W = F·d·cos θ", formulaOrValue: "Area under F–x graph", examNote: "CEE: Force perpendicular to displacement does zero work (circular motion).", labelX: 120, labelY: 90, targetX: 360, targetY: 200, controlX: 220, controlY: 140, color: C.blue },
      { id: "ket", label: "Work–Energy Theorem", formulaOrValue: "W_net = ΔKE = ½mv² − ½mu²", examNote: "NEB: Holds even with friction — net work includes it.", labelX: 660, labelY: 90, targetX: 520, targetY: 200, controlX: 590, controlY: 140, color: C.green },
      { id: "pe", label: "Potential Energy Curve", formulaOrValue: "F = −dU/dx (slope reads force)", examNote: "CEE: Equilibrium where slope = 0; stable where U is minimum.", labelX: 120, labelY: 400, targetX: 380, targetY: 310, controlX: 220, controlY: 380, color: C.amber },
      { id: "cons", label: "Conservation of ME", formulaOrValue: "KE + PE = constant (no friction)", examNote: "NEB: Only conservative forces — otherwise ME leaks to heat.", labelX: 660, labelY: 400, targetX: 500, targetY: 310, controlX: 590, controlY: 380, color: C.red },
      { id: "pow", label: "Power P = F·v", formulaOrValue: "1 hp = 746 W · P = W/t", examNote: "CEE: Instantaneous power is F·v, not W/t, when v varies.", labelX: 430, labelY: 460, targetX: 440, targetY: 360, controlX: 435, controlY: 410, color: C.purple },
    ],
    renderSvg: () => (
      <g>
        <line x1="200" y1="380" x2="700" y2="380" stroke={C.gray} strokeWidth="2" />
        <line x1="200" y1="380" x2="200" y2="120" stroke={C.gray} strokeWidth="2" />
        <path d="M 200 160 Q 330 340 450 340 Q 570 340 700 160" fill="none" stroke={C.amber} strokeWidth="3" />
        <text x="210" y="140" fill={C.amber} fontSize="11" fontWeight="bold">U(x)</text>
        <line x1="450" y1="340" x2="450" y2="380" stroke={C.green} strokeWidth="2" strokeDasharray="4 3" />
        <circle cx="450" cy="340" r="6" fill={C.green} />
        <text x="450" y="405" fill={C.green} fontSize="10" textAnchor="middle">stable equilibrium</text>
        <line x1="200" y1="160" x2="240" y2="212" stroke={C.red} strokeWidth="3" markerEnd="url(#arrow-red)" />
        <text x="246" y="230" fill={C.red} fontSize="10">F = −slope</text>
      </g>
    ),
    branches: [
      br("uc-wep-work", "Work & Kinetic Energy", C.blue, -60, 1, [
        sub("uc-wep-work-1", "The Work–Energy Theorem", "Net work changes kinetic energy.", [
          leaf("uc-wep-1", "Work by constant force", "W = Fd cos θ", "W = F·d·cos θ", "CEE: Zero work when θ = 90° — uniform circular motion.", 1),
          leaf("uc-wep-2", "Graphical work", "Area under F–x curve", "W = ∫F dx", "NEB: Variable-force problems are area problems.", 2),
        ]),
      ]),
      br("uc-wep-energy", "Energy Conservation", C.green, 0, 2, [
        sub("uc-wep-energy-1", "Mechanical Energy", "KE + PE constant without friction.", [
          leaf("uc-wep-3", "Conservation", "Exchange between KE and PE", "KE + PE = const", "NEB: Falling bodies, pendulums, springs — the standard trio.", 1),
          leaf("uc-wep-4", "Spring PE", "Elastic energy storage", "U = ½kx²", "CEE: Quadruple x → 16× energy; watch option traps.", 2),
        ]),
      ]),
      br("uc-wep-power", "Power & Efficiency", C.amber, 60, 3, [
        sub("uc-wep-power-1", "Rate of Doing Work", "Average vs instantaneous.", [
          leaf("uc-wep-5", "Instantaneous power", "P = F·v cos θ", "P = F·v", "CEE: A pump lifting water — P = mgH/t classic numerical.", 1),
          leaf("uc-wep-6", "Efficiency", "Useful out over total in", "η = P_out/P_in × 100%", "NEB: Machines never exceed 100% — friction eats the rest.", 2),
        ]),
      ]),
    ],
  },

  "dc-circuits": {
    name: "DC Circuits — Ohm, Kirchhoff & Networks",
    summary: "Series/parallel networks, Kirchhoff's laws, Wheatstone bridge and cell combinations",
    annotations: [
      { id: "ohm", label: "Ohm's Law V = IR", formulaOrValue: "Holds for metallic conductors at constant T", examNote: "CEE: V–I graph straight through origin — slope is R.", labelX: 120, labelY: 90, targetX: 340, targetY: 210, controlX: 210, controlY: 140, color: C.blue },
      { id: "kcl", label: "Junction Rule (KCL)", formulaOrValue: "ΣI(in) = ΣI(out) — charge conservation", examNote: "NEB: Apply at every node before writing loop equations.", labelX: 660, labelY: 90, targetX: 560, targetY: 210, controlX: 610, controlY: 140, color: C.green },
      { id: "kvl", label: "Loop Rule (KVL)", formulaOrValue: "Σ(±V) = 0 around any closed loop — energy conservation", examNote: "CEE: Sign discipline (rise +, drop −) decides the answer.", labelX: 120, labelY: 420, targetX: 340, targetY: 330, controlX: 210, controlY: 390, color: C.amber },
      { id: "bridge", label: "Wheatstone Bridge", formulaOrValue: "Balanced when P/Q = R/S (Ig = 0)", examNote: "NEB: In a balanced bridge the galvanometer arm can be removed.", labelX: 660, labelY: 420, targetX: 560, targetY: 330, controlX: 610, controlY: 390, color: C.red },
      { id: "cell", label: "Real Cell: ε, r", formulaOrValue: "V = ε − Ir (discharging)", examNote: "CEE: Terminal voltage < emf while discharging; equal at open circuit.", labelX: 430, labelY: 460, targetX: 450, targetY: 360, controlX: 440, controlY: 410, color: C.purple },
    ],
    renderSvg: () => (
      <g>
        <rect x="300" y="180" width="320" height="180" rx="8" fill="none" stroke={C.slate} strokeWidth="3" />
        <rect x="380" y="120" width="160" height="34" rx="6" fill={C.purple} fillOpacity="0.15" stroke={C.purple} strokeWidth="2.5" />
        <text x="460" y="142" fill="#e2e8f0" textAnchor="middle" fontSize="11">cell ε, r</text>
        <rect x="280" y="230" width="50" height="80" rx="6" fill={C.blue} fillOpacity="0.12" stroke={C.blue} strokeWidth="2.5" />
        <text x="305" y="275" fill="#e2e8f0" textAnchor="middle" fontSize="10">R₁</text>
        <rect x="590" y="230" width="50" height="80" rx="6" fill={C.green} fillOpacity="0.12" stroke={C.green} strokeWidth="2.5" />
        <text x="615" y="275" fill="#e2e8f0" textAnchor="middle" fontSize="10">R₂</text>
        <circle cx="460" cy="270" r="18" fill="none" stroke={C.amber} strokeWidth="2.5" />
        <text x="460" y="275" fill={C.amber} fontSize="9" textAnchor="middle">G</text>
        <text x="460" y="395" fill={C.gray} fontSize="10" textAnchor="middle">Wheatstone network</text>
      </g>
    ),
    branches: [
      br("uc-dc-ohm", "Ohm's Law & Resistance", C.blue, -60, 1, [
        sub("uc-dc-ohm-1", "V–I Characteristics", "Linear conductors and resistivity factors.", [
          leaf("uc-dc-1", "Ohm's law", "V ∝ I at constant temperature", "V = IR", "CEE: Resistance ∝ L/A — stretch a wire 2×, R quadruples.", 1),
          leaf("uc-dc-2", "Resistivity", "Material property, not geometry", "ρ = RA/L", "NEB: Metals: ρ rises with T; semiconductors fall.", 2),
        ]),
      ]),
      br("uc-dc-kirch", "Kirchhoff's Laws", C.green, 0, 2, [
        sub("uc-dc-kirch-1", "Network Analysis", "Node and loop rules for any circuit.", [
          leaf("uc-dc-3", "Junction rule", "Charge conservation at a node", "ΣI = 0", "NEB: Currents in = currents out, always.", 1),
          leaf("uc-dc-4", "Loop rule", "Energy conservation per loop", "Σ ε = Σ IR", "CEE: Traverse rises as +, drops as −, consistently.", 2),
        ]),
      ]),
      br("uc-dc-cells", "Cells & Bridges", C.amber, 60, 3, [
        sub("uc-dc-cells-1", "EMF, Internal Resistance, Bridges", "Real sources and balanced networks.", [
          leaf("uc-dc-5", "Terminal voltage", "What the external circuit sees", "V = ε − Ir", "CEE: Max power transfer when R = r.", 1),
          leaf("uc-dc-6", "Wheatstone balance", "No galvanometer current", "P/Q = R/S", "NEB: Basis of the metre-bridge and potentiometer.", 2),
        ]),
      ]),
    ],
  },

  /* ═══════════════ CHEMISTRY ═══════════════ */

  "stoichiometry": {
    name: "Mole Concept & Stoichiometric Calculations",
    summary: "Mole, molar mass, limiting reagent, per cent yield and gas volumes at STP",
    annotations: [
      { id: "mole", label: "The Mole", formulaOrValue: "n = m/M = N/N_A = V/22.4 (STP gas)", examNote: "CEE: 22.4 L/mol only at STP — the perennial trap.", labelX: 120, labelY: 90, targetX: 340, targetY: 200, controlX: 210, controlY: 140, color: C.blue },
      { id: "na", label: "Avogadro's Number", formulaOrValue: "N_A = 6.022 × 10²³ particles/mol", examNote: "NEB: 1 mole of any gas holds the same number of molecules.", labelX: 660, labelY: 90, targetX: 540, targetY: 200, controlX: 600, controlY: 140, color: C.green },
      { id: "limit", label: "Limiting Reagent", formulaOrValue: "Reactant fully consumed first", examNote: "CEE: Divide moles by coefficient — smallest quotient is limiting.", labelX: 120, labelY: 400, targetX: 340, targetY: 310, controlX: 210, controlY: 380, color: C.red },
      { id: "yield", label: "% Yield", formulaOrValue: "actual/theoretical × 100%", examNote: "NEB: Theoretical yield comes from the limiting reagent, not excess.", labelX: 660, labelY: 400, targetX: 540, targetY: 310, controlX: 600, controlY: 380, color: C.amber },
      { id: "eqn", label: "Balanced Equation", formulaOrValue: "Coefficients = mole ratios", examNote: "CEE: Never set up mole ratios on an unbalanced equation.", labelX: 430, labelY: 460, targetX: 440, targetY: 360, controlX: 435, controlY: 410, color: C.purple },
    ],
    renderSvg: () => (
      <g>
        <rect x="300" y="160" width="300" height="80" rx="10" fill={C.blue} fillOpacity="0.08" stroke={C.blue} strokeWidth="2.5" />
        <text x="450" y="195" fill="#e2e8f0" textAnchor="middle" fontSize="13" fontWeight="bold">MOLE — the chemist's dozen</text>
        <text x="450" y="220" fill={C.gray} textAnchor="middle" fontSize="10">mass ↔ particles ↔ gas volume</text>
        {[{x: 220, c: C.green}, {x: 450, c: C.amber}, {x: 680, c: C.red}].map((p, i) => (
          <g key={i}>
            <line x1="450" y1="240" x2={p.x} y2="310" stroke={p.c} strokeWidth="2" />
            <rect x={p.x - 70} y="310" width="140" height="44" rx="8" fill="none" stroke={p.c} strokeWidth="2" />
            <text x={p.x} y="337" fill="#e2e8f0" textAnchor="middle" fontSize="9.5">{["m = n × M", "N = n × N_A", "V = n × 22.4 L"][i]}</text>
          </g>
        ))}
      </g>
    ),
    branches: [
      br("uc-st-mole", "Mole & Molar Mass", C.blue, -60, 1, [
        sub("uc-st-mole-1", "Counting by Weighing", "Mass ↔ particles conversion.", [
          leaf("uc-st-1", "Mole definition", "Amount with N_A particles", "n = m/M", "CEE: Moles in 11.2 L gas at STP = 0.5.", 1),
          leaf("uc-st-2", "Molar volume", "22.4 L per mole at STP", "V = n × 22.4", "NEB: Applies to gases only, at STP only.", 2),
        ]),
      ]),
      br("uc-st-limit", "Limiting Reagent", C.red, 0, 2, [
        sub("uc-st-limit-1", "Who Runs Out First", "Coefficients decide the cap.", [
          leaf("uc-st-3", "Identifying the limit", "Smallest mole/coefficient ratio", "nᵢ/cᵢ minimal", "CEE: Everything else is excess — compute yield from it.", 1),
          leaf("uc-st-4", "Percent yield", "Real vs perfect world", "% = actual/theoretical × 100", "NEB: Losses lower yield; impurities lower purity.", 2),
        ]),
      ]),
      br("uc-st-conc", "Concentration Measures", C.amber, 60, 3, [
        sub("uc-st-conc-1", "Solutions in Numbers", "Molarity, molality and dilution.", [
          leaf("uc-st-5", "Molarity", "Moles per litre of solution", "M = n/V(L)", "CEE: Dilution M₁V₁ = M₂V₂ — moles unchanged.", 1),
          leaf("uc-st-6", "Molality", "Moles per kg of solvent", "m = n/kg", "NEB: Temperature-independent, unlike molarity.", 2),
        ]),
      ]),
    ],
  },

  "chemical-bonding-and-shapes-of-molecules": {
    name: "Chemical Bonding, VSEPR & Hybridisation",
    summary: "Ionic vs covalent bonds, VSEPR shapes, hybrid orbitals and molecular polarity",
    annotations: [
      { id: "ionic", label: "Ionic Bond", formulaOrValue: "Metal → non-metal electron transfer", examNote: "CEE: High m.p., conduct when molten/aqueous — NaCl the model.", labelX: 120, labelY: 90, targetX: 340, targetY: 200, controlX: 210, controlY: 140, color: C.red },
      { id: "cov", label: "Covalent Bond", formulaOrValue: "Shared electron pair(s)", examNote: "NEB: σ head-on, π sidewise; π bonds break first in addition.", labelX: 660, labelY: 90, targetX: 540, targetY: 200, controlX: 600, controlY: 140, color: C.blue },
      { id: "vsepr", label: "VSEPR Repulsion Order", formulaOrValue: "lp–lp > lp–bp > bp–bp", examNote: "CEE: Lone pairs squeeze bond angles — 104.5° in water.", labelX: 120, labelY: 400, targetX: 340, targetY: 310, controlX: 210, controlY: 380, color: C.amber },
      { id: "hyb", label: "Hybridisation", formulaOrValue: "sp³/sp²/sp → 109.5°/120°/180°", examNote: "NEB: Count σ bonds + lone pairs on the central atom.", labelX: 660, labelY: 400, targetX: 540, targetY: 310, controlX: 600, controlY: 380, color: C.green },
      { id: "polar", label: "Molecular Polarity", formulaOrValue: "Symmetric dipoles cancel (CO₂) or add (H₂O)", examNote: "CEE: Shape decides polarity even with polar bonds.", labelX: 430, labelY: 460, targetX: 440, targetY: 360, controlX: 435, controlY: 410, color: C.purple },
    ],
    renderSvg: () => (
      <g>
        <circle cx="450" cy="260" r="42" fill={C.blue} fillOpacity="0.12" stroke={C.blue} strokeWidth="2.5" />
        <text x="450" y="265" fill="#e2e8f0" textAnchor="middle" fontSize="12" fontWeight="bold">A</text>
        {[0, 1, 2, 3].map((i) => {
          const ang = [-45, 45, 135, 225][i];
          const rad = (ang * Math.PI) / 180;
          const x = 450 + 110 * Math.cos(rad);
          const y = 260 + 110 * Math.sin(rad);
          return (
            <g key={i}>
              <line x1="450" y1="260" x2={x} y2={y} stroke={C.slate} strokeWidth="3.5" />
              <circle cx={x} cy={y} r="14" fill={C.amber} fillOpacity="0.2" stroke={C.amber} strokeWidth="2" />
            </g>
          );
        })}
        <text x="450" y="420" fill={C.gray} fontSize="10" textAnchor="middle">tetrahedral sp³ — 109.5°</text>
      </g>
    ),
    branches: [
      br("uc-cb-ionic", "Ionic & Covalent Bonds", C.red, -60, 1, [
        sub("uc-cb-ionic-1", "How Electrons Bind", "Transfer vs sharing.", [
          leaf("uc-cb-1", "Ionic bond", "Electrostatic lattice of ions", "Na → Cl : Na⁺Cl⁻", "CEE: Lattice energy explains high melting points.", 1),
          leaf("uc-cb-2", "Covalent σ/π", "Head-on and sidewise overlap", "σ stronger than π", "NEB: Double bond = σ + π; π electron clouds are reactive.", 2),
        ]),
      ]),
      br("uc-cb-vsepr", "VSEPR Shapes", C.amber, 0, 2, [
        sub("uc-cb-vsepr-1", "Electron-Pair Geometry", "Repulsion dictates angles.", [
          leaf("uc-cb-3", "Repulsion order", "lp–lp strongest", "lp–lp > lp–bp > bp–bp", "CEE: NH₃ 107°, H₂O 104.5° — both below 109.5°.", 1),
          leaf("uc-cb-4", "Common shapes", "Linear → tetrahedral → octahedral", "AB₂, AB₃, AB₄…", "NEB: Name the shape AND the angle for full marks.", 2),
        ]),
      ]),
      br("uc-cb-hyb", "Hybridisation & Polarity", C.green, 60, 3, [
        sub("uc-cb-hyb-1", "Mixing Orbitals", "New equivalent hybrids.", [
          leaf("uc-cb-5", "Hybrid count", "σ bonds + lone pairs", "sp³ = 4 regions", "CEE: C₂H₂ is sp (180°); C₂H₄ is sp² (120°).", 1),
          leaf("uc-cb-6", "Dipole moments", "Vector sum over the shape", "μ = q × d", "NEB: CO₂ nonpolar despite polar bonds — symmetry cancels.", 2),
        ]),
      ]),
    ],
  },

  /* ═══════════════ BIOLOGY ═══════════════ */

  "biomolecules-and-cell-biology": {
    name: "Cell Structure, Organelles & Biomolecules",
    summary: "Prokaryote vs eukaryote, the organelle map, and the four biomolecule families",
    annotations: [
      { id: "nuc", label: "Nucleus (control centre)", formulaOrValue: "Double membrane, nucleolus, chromatin", examNote: "NEB: Contains hereditary material; nucleolus makes rRNA.", labelX: 120, labelY: 90, targetX: 430, targetY: 220, controlX: 250, controlY: 140, color: C.purple },
      { id: "mito", label: "Mitochondrion", formulaOrValue: "Cristae × surface area; own circular DNA", examNote: "CEE: Powerhouse with 70S ribosomes — semi-autonomous.", labelX: 660, labelY: 90, targetX: 520, targetY: 210, controlX: 600, controlY: 140, color: C.red },
      { id: "ribo", label: "Ribosomes (80S)", formulaOrValue: "60S + 40S subunits on rough ER", examNote: "NEB: Protein factories; 70S inside organelles — the numbers trap.", labelX: 120, labelY: 420, targetX: 380, targetY: 300, controlX: 220, controlY: 390, color: C.blue },
      { id: "mem", label: "Fluid-Mosaic Membrane", formulaOrValue: "~7.5 nm bilayer + integral proteins", examNote: "CEE: Singer–Nicolson 1972; fluidity from unsaturated tails.", labelX: 660, labelY: 420, targetX: 520, targetY: 300, controlX: 600, controlY: 390, color: C.green },
      { id: "bio", label: "4 Biomolecule Families", formulaOrValue: "Carbohydrate · Lipid · Protein · Nucleic acid", examNote: "NEB: Monomers: glucose, glycerol+FA, amino acids, nucleotides.", labelX: 430, labelY: 460, targetX: 450, targetY: 360, controlX: 440, controlY: 410, color: C.amber },
    ],
    renderSvg: () => (
      <g>
        <ellipse cx="450" cy="260" rx="230" ry="150" fill={C.green} fillOpacity="0.05" stroke={C.slate} strokeWidth="3" />
        <circle cx="430" cy="230" r="52" fill={C.purple} fillOpacity="0.15" stroke={C.purple} strokeWidth="2.5" />
        <circle cx="430" cy="230" r="16" fill={C.purple} fillOpacity="0.3" />
        <ellipse cx="560" cy="290" rx="52" ry="26" fill={C.red} fillOpacity="0.15" stroke={C.red} strokeWidth="2.5" />
        <path d="M 520 290 q 10 -14 20 0 q 10 14 20 0 q 10 -14 20 0" fill="none" stroke={C.red} strokeWidth="1.5" />
        <g stroke={C.blue} strokeWidth="2.4">
          <line x1="330" y1="300" x2="390" y2="300" /><line x1="330" y1="310" x2="390" y2="310" /><line x1="330" y1="320" x2="390" y2="320" />
        </g>
        <text x="450" y="440" fill={C.gray} fontSize="10" textAnchor="middle">eukaryotic cell — cutaway</text>
      </g>
    ),
    branches: [
      br("uc-cell-org", "Organelles & Their Jobs", C.purple, -60, 1, [
        sub("uc-cell-1", "Compartmentalised Work", "Each membrane-bound organelle specialises.", [
          leaf("uc-cell-1a", "Nucleus & nucleolus", "Stores DNA; builds rRNA", "2 membranes, pores", "NEB: Nucleolus = rRNA factory, not the DNA store.", 1),
          leaf("uc-cell-1b", "Mitochondrion", "ATP via respiration; semi-autonomous", "70S ribosome, circular DNA", "CEE: Cristae multiply the inner-membrane area.", 2),
        ]),
      ]),
      br("uc-cell-mem", "Membrane Structure", C.green, 0, 2, [
        sub("uc-cell-2", "Fluid Mosaic Model", "Bilayer plus a mosaic of proteins.", [
          leaf("uc-cell-2a", "Phospholipid bilayer", "Hydrophilic heads out, tails in", "~7.5 nm thick", "CEE: Unsaturated tails keep the membrane fluid in cold.", 1),
          leaf("uc-cell-2b", "Transport proteins", "Channels and carriers", "Facilitated diffusion", "NEB: Aquaporins for water; Na⁺/K⁺ pump active.", 2),
        ]),
      ]),
      br("uc-cell-bio", "Biomolecule Families", C.amber, 60, 3, [
        sub("uc-cell-3", "Monomers & Polymers", "Four families, four monomers.", [
          leaf("uc-cell-3a", "Carbohydrates & lipids", "Fuel and storage", "Cₙ(H₂O)ₙ; glycerol + 3 FA", "CEE: Fats yield ~9 kcal/g vs 4 for carbs.", 1),
          leaf("uc-cell-3b", "Proteins & nucleic acids", "Workers and information", "AA peptide bonds; A-T/G-C", "NEB: 20 amino acids; DNA bases pair A=T, G≡C.", 2),
        ]),
      ]),
    ],
  },

  "heredity-and-evolution": {
    name: "Mendelian Genetics, DNA & Evolution",
    summary: "Punnett logic, the chromosome theory, DNA as information and Darwinian evolution",
    annotations: [
      { id: "seg", label: "Law of Segregation", formulaOrValue: "Alleles separate in anaphase I", examNote: "CEE: Monohybrid F₂ = 3:1; testcross reveals genotype.", labelX: 120, labelY: 90, targetX: 340, targetY: 200, controlX: 210, controlY: 140, color: C.green },
      { id: "ind", label: "Independent Assortment", formulaOrValue: "Dihybrid F₂ = 9:3:3:1", examNote: "NEB: Only for genes on different chromosomes.", labelX: 660, labelY: 90, targetX: 540, targetY: 200, controlX: 600, controlY: 140, color: C.blue },
      { id: "dna", label: "DNA — the Information Molecule", formulaOrValue: "Double helix; A=T, G≡C base pairing", examNote: "CEE: Semi-conservative replication (Meselson–Stahl).", labelX: 120, labelY: 400, targetX: 340, targetY: 310, controlX: 210, controlY: 380, color: C.red },
      { id: "mut", label: "Mutation & Variation", formulaOrValue: "Raw material of evolution", examNote: "NEB: Sickle-cell shows heterozygote advantage in malaria zones.", labelX: 660, labelY: 400, targetX: 540, targetY: 310, controlX: 600, controlY: 380, color: C.amber },
      { id: "sel", label: "Natural Selection", formulaOrValue: "Differential survival of heritable variants", examNote: "CEE: Darwin 1859; homology evidences common ancestry.", labelX: 430, labelY: 460, targetX: 440, targetY: 360, controlX: 435, controlY: 410, color: C.purple },
    ],
    renderSvg: () => (
      <g>
        <path d="M 380 140 C 380 180 520 180 520 220 C 520 260 380 260 380 300 C 380 340 520 340 520 380" fill="none" stroke={C.red} strokeWidth="4" />
        <path d="M 520 140 C 520 180 380 180 380 220 C 380 260 520 260 520 300 C 520 340 380 340 380 380" fill="none" stroke={C.blue} strokeWidth="4" />
        {[150, 190, 230, 270, 310, 350].map((y, i) => (
          <line key={i} x1="380" y1={y} x2="520" y2={y} stroke={C.gray} strokeWidth="2.5" />
        ))}
        <text x="450" y="430" fill={C.gray} fontSize="10" textAnchor="middle">double helix — A=T · G≡C</text>
      </g>
    ),
    branches: [
      br("uc-gen-mendel", "Mendel's Laws", C.green, -60, 1, [
        sub("uc-gen-1", "Segregation & Assortment", "How alleles travel into gametes.", [
          leaf("uc-gen-1a", "Segregation", "Allele pairs split at meiosis I", "F₂ 3:1", "CEE: Anaphase I disjunction IS the law in action.", 1),
          leaf("uc-gen-1b", "Independent assortment", "Non-homologues align freely", "9:3:3:1", "NEB: Metaphase-I orientation produces the ratio.", 2),
        ]),
      ]),
      br("uc-gen-dna", "DNA & Inheritance", C.red, 0, 2, [
        sub("uc-gen-2", "Molecular Genetics", "Structure to replication.", [
          leaf("uc-gen-2a", "Double helix", "Antiparallel complementary strands", "A=T, G≡C", "CEE: Chargaff: %A = %T in every organism.", 1),
          leaf("uc-gen-2b", "Semi-conservative replication", "Each daughter keeps one old strand", "Meselson–Stahl 1958", "NEB: Helicase unwinds; polymerase builds 5'→3'.", 2),
        ]),
      ]),
      br("uc-gen-evo", "Evolution", C.purple, 60, 3, [
        sub("uc-gen-3", "From Variation to Species", "Selection acting on mutation.", [
          leaf("uc-gen-3a", "Natural selection", "Fit phenotypes leave more offspring", "Darwin, 1859", "CEE: Homologous organs = divergent evolution.", 1),
          leaf("uc-gen-3b", "Evidence", "Fossils, homology, embryos", "Common ancestry", "NEB: Miller–Urey: amino acids from a reducing spark.", 2),
        ]),
      ]),
    ],
  },

  "chemistry-of-non-metals": {
    name: "Non-metals: H, O, N, S, Halogens & C",
    summary: "Preparations, properties and tests of the non-metal families in NEB order",
    annotations: [
      { id: "h", label: "Hydrogen & its isotopes", formulaOrValue: "¹H protium · ²H D · ³H T", examNote: "NEB: Nascent hydrogen reduces faster than molecular H₂; heavy water D₂O moderates neutrons.", labelX: 130, labelY: 90, targetX: 330, targetY: 190, controlX: 220, controlY: 140, color: C.blue },
      { id: "o", label: "Oxygen & ozone", formulaOrValue: "O₂ ⇌ O₃ · oxides: acidic/basic/amphoteric", examNote: "CEE: O₃ is bent (117°); H₂O₂ acts as both oxidising and reducing agent.", labelX: 660, labelY: 90, targetX: 500, targetY: 190, controlX: 590, controlY: 140, color: C.green },
      { id: "n", label: "Nitrogen family", formulaOrValue: "NH₃ · HNO₃ oxidiser · oxy-acids", examNote: "NEB: N₂ inert from triple bond; NH₃ gives brown ring test with nitrates.", labelX: 120, labelY: 360, targetX: 340, targetY: 290, controlX: 210, controlY: 350, color: C.amber },
      { id: "s", label: "Sulphur family", formulaOrValue: "SO₂ reducing · H₂SO₄ dehydrating", examNote: "CEE: Conc. H₂SO₄ dehydrates sugar to black carbon; SO₂ bleaches by reduction.", labelX: 660, labelY: 360, targetX: 520, targetY: 290, controlX: 600, controlY: 350, color: C.red },
      { id: "hal", label: "Halogens & haloacids", formulaOrValue: "Cl₂ > Br₂ > I₂ oxidising power", examNote: "NEB: Bleaching by Cl₂ is oxidation (permanent), by SO₂ reduction (temporary).", labelX: 430, labelY: 460, targetX: 440, targetY: 350, controlX: 435, controlY: 410, color: C.purple },
    ],
    renderSvg: () => (
      <g>
        <rect x="330" y="150" width="240" height="80" rx="10" fill={C.gray} fillOpacity="0.08" stroke={C.slate} strokeWidth="2.5" />
        <text x="450" y="185" fill="#e2e8f0" textAnchor="middle" fontSize="13" fontWeight="bold">NON-METALS</text>
        <text x="450" y="206" fill={C.gray} textAnchor="middle" fontSize="10">gain electrons → anions</text>
        {[[330, 240, C.blue, "H"], [520, 240, C.green, "O / O₃"], [330, 320, C.amber, "N"], [520, 320, C.red, "S"], [430, 300, C.purple, "X₂"]].map(([x, y, col, t], i) => (
          <g key={i}>
            <circle cx={x as number} cy={y as number} r="24" fill={String(col)} fillOpacity="0.18" stroke={String(col)} strokeWidth="2.5" />
            <text x={x as number} y={(y as number) + 5} fill="#e2e8f0" textAnchor="middle" fontSize="12" fontWeight="bold">{String(t)}</text>
          </g>
        ))}
      </g>
    ),
    branches: [
      br("uc-nm-h", "Hydrogen & Oxygen", C.blue, -60, 1, [
        sub("uc-nm-1", "Isotopes, Oxides & H₂O₂", "The reducing agent families.", [
          leaf("uc-nm-1a", "Isotopes of H", "Same protons, different neutrons", "¹H, ²H(D), ³H(T)", "NEB: D₂O is 'heavy water' used in nuclear moderators.", 1),
          leaf("uc-nm-1b", "Types of oxides", "Acidic, basic, amphoteric, neutral", "Al₂O₃ amphoteric", "CEE: CO and NO are neutral oxides.", 2),
          leaf("uc-nm-1c", "H₂O₂ dual nature", "Oxidises or reduces depending on partner", "O⁻¹ → O⁻² or O⁰", "NEB: Disproportionates: 2H₂O₂ → 2H₂O + O₂.", 3),
        ]),
      ]),
      br("uc-nm-n", "Nitrogen Family", C.amber, 0, 2, [
        sub("uc-nm-2", "Ammonia & Nitric Acid", "From Haber gas to the brown-ring test.", [
          leaf("uc-nm-2a", "Ammonia", "Weak base, lone pair on N", "NH₃ + H⁺ → NH₄⁺", "CEE: Gives white fumes with HCl; CuSO₄ turns deep blue.", 1),
          leaf("uc-nm-2b", "Nitric acid", "Strong oxidiser (conc.)", "Cu + 4HNO₃ → Cu(NO₃)₂ + 2NO₂ + 2H₂O", "NEB: Ring test: FeSO₄ + conc. H₂SO₄ → brown ring.", 2),
        ]),
      ]),
      br("uc-nm-s", "Sulphur & Halogens", C.red, 60, 3, [
        sub("uc-nm-3", "SO₂, H₂SO₄ and Halogen Tests", "Bleaching, dehydration and identification.", [
          leaf("uc-nm-3a", "Bleaching mechanisms", "Cl₂ oxidises; SO₂ reduces", "Permanent vs temporary", "CEE: SO₂-bleaching reverses on exposure to air.", 1),
          leaf("uc-nm-3b", "Halogen tests", "Colour and starch-iodide test", "I₂ + starch → blue", "NEB: Oxidising power Cl₂ > Br₂ > I₂; reducing power reverses.", 2),
        ]),
      ]),
    ],
  },

  "floral-diversity": {
    name: "Plant Diversity: Algae → Angiosperms",
    summary: "The evolutionary ladder of plants, their reproduction and economic importance",
    annotations: [
      { id: "algae", label: "Algae (Spirogyra)", formulaOrValue: "Thalloid, no vascular tissue", examNote: "NEB: Algae are the simplest chlorophyllous plants; Spirogyra reproduces by conjugation.", labelX: 130, labelY: 90, targetX: 330, targetY: 190, controlX: 220, controlY: 140, color: C.green },
      { id: "bryo", label: "Bryophyta (Marchantia)", formulaOrValue: "Amphibians of the plant kingdom", examNote: "CEE: Gametophyte dominant; dependent sporophyte; water needed for fertilisation.", labelX: 660, labelY: 90, targetX: 500, targetY: 190, controlX: 590, controlY: 140, color: C.amber },
      { id: "pteri", label: "Pteridophyta (Dryopteris)", formulaOrValue: "First true vascular plants", examNote: "NEB: Sporophyte dominant; shows alternation of generations.", labelX: 120, labelY: 360, targetX: 340, targetY: 290, controlX: 210, controlY: 350, color: C.blue },
      { id: "gymno", label: "Gymnosperm (Pinus)", formulaOrValue: "Naked seeds, cones", examNote: "CEE: No fruit; endospermic seed is haploid.", labelX: 660, labelY: 360, targetX: 520, targetY: 290, controlX: 600, controlY: 350, color: C.purple },
      { id: "angio", label: "Angiosperm flowers", formulaOrValue: "Double fertilisation → fruit + seed", examNote: "NEB: Brassicaceae (tetradynamous), Fabaceae (papilionaceous), Solanaceae, Liliaceae are the key families.", labelX: 430, labelY: 460, targetX: 440, targetY: 350, controlX: 435, controlY: 410, color: C.red },
    ],
    renderSvg: () => (
      <g>
        <path d="M 130 400 Q 250 300 320 240 Q 400 180 450 160 Q 520 150 610 170" fill="none" stroke={C.gray} strokeWidth="3" strokeDasharray="6 4" />
        {[[160, 360, C.green, "Algae"], [300, 290, C.amber, "Bryo"], [420, 220, C.blue, "Pteri"], [530, 180, C.purple, "Gymno"], [630, 170, C.red, "Angio"]].map(([x, y, col, t], i) => (
          <g key={i}>
            <circle cx={x as number} cy={y as number} r="26" fill={String(col)} fillOpacity="0.16" stroke={String(col)} strokeWidth="2.5" />
            <text x={x as number} y={(y as number) + 4} fill="#e2e8f0" textAnchor="middle" fontSize="10" fontWeight="bold">{String(t)}</text>
          </g>
        ))}
        <text x="450" y="450" fill={C.gray} fontSize="10" textAnchor="middle">increasing complexity: thallus → vascular → seed → flower</text>
      </g>
    ),
    branches: [
      br("uc-fd-evo", "Evolutionary Ladder", C.green, -60, 1, [
        sub("uc-fd-1", "Thallus to Flower", "Each group adds one structure.", [
          leaf("uc-fd-1a", "Dominant generation flips", "Gametophyte (bryo) → sporophyte (pteri+)", "2n sporophyte", "CEE: Bryophytes are gametophyte-dominant; pteridophytes and above sporophyte-dominant.", 1),
          leaf("uc-fd-1b", "Seed evolution", "Ovule exposed (gymno) → enclosed (angio)", "Gymno: naked · Angio: in ovary", "NEB: Angiosperms added flowers and double fertilisation.", 2),
        ]),
      ]),
      br("uc-fd-repro", "Reproduction", C.blue, 0, 2, [
        sub("uc-fd-2", "Alternation of Generations", "Haploid and diploid phases.", [
          leaf("uc-fd-2a", "Algal conjugation", "Zygospore in Spirogyra", "2 filaments fuse", "NEB: Conjugation is isogamous; no vascular tissue anywhere.", 1),
          leaf("uc-fd-2b", "Angiosperm double fertilisation", "Two male nuclei fuse", "Egg → embryo · Polar → 3n endosperm", "CEE: Endosperm is triploid (3n) only in angiosperms.", 2),
        ]),
      ]),
      br("uc-fd-fam", "Angiosperm Families", C.red, 60, 3, [
        sub("uc-fd-3", "Family Signatures", "Floral formula fingerprints.", [
          leaf("uc-fd-3a", "Brassicaceae & Fabaceae", "Mustard and pea", "Tetradynamous · papilionaceous", "NEB: Fabaceae fixes nitrogen via root nodules.", 1),
          leaf("uc-fd-3b", "Solanaceae & Liliaceae", "Potato/tomato and onion/lily", "Actinomorphic · trimerous", "CEE: Solanaceae: axile placentation; Liliaceae: superior ovary.", 2),
        ]),
      ]),
    ],
  },

  "faunal-diversity": {
    name: "Animal Diversity: Protozoa → Vertebrates",
    summary: "Phylum-level body plans, Earthworm and Frog anatomy",
    annotations: [
      { id: "protista", label: "Protozoa (Protista)", formulaOrValue: "Paramecium · Plasmodium", examNote: "NEB: P. falciparum causes malaria; binary fission vs conjugation in Paramecium.", labelX: 130, labelY: 90, targetX: 330, targetY: 190, controlX: 220, controlY: 140, color: C.green },
      { id: "phyla", label: "Invertebrate phyla", formulaOrValue: "Porifera → Echinodermata", examNote: "CEE: Water-vascular system = Echinodermata; canal system = Porifera; metamerism = Annelida.", labelX: 660, labelY: 90, targetX: 500, targetY: 190, controlX: 590, controlY: 140, color: C.blue },
      { id: "symm", label: "Body plan traits", formulaOrValue: "Symmetry · coelom · segmentation", examNote: "NEB: Acoelomate → pseudocoelomate → coelomate is the classic exam sequence.", labelX: 120, labelY: 360, targetX: 340, targetY: 290, controlX: 210, controlY: 350, color: C.amber },
      { id: "worm", label: "Earthworm (Pheretima)", formulaOrValue: "Nephridia · clitellum · closed circulation", examNote: "CEE: Excretory organs are nephridia; circulatory system is closed and blood is red.", labelX: 660, labelY: 360, targetX: 520, targetY: 290, controlX: 600, controlY: 350, color: C.red },
      { id: "frog", label: "Frog (Rana tigrina)", formulaOrValue: "3-chambered heart · mixed blood", examNote: "NEB: Amphibian with a 3-chambered heart; cutaneous respiration matters in water.", labelX: 430, labelY: 460, targetX: 440, targetY: 350, controlX: 435, controlY: 410, color: C.purple },
    ],
    renderSvg: () => (
      <g>
        <line x1="110" y1="300" x2="790" y2="300" stroke={C.gray} strokeWidth="2" strokeDasharray="6 4" />
        {[[150, "Protozoa", C.green], [300, "Invertebrates", C.blue], [450, "Annelida", C.amber], [600, "Amphibia", C.red], [720, "Frog", C.purple]].map(([x, t, col], i) => (
          <g key={i}>
            <circle cx={x as number} cy="300" r="9" fill={String(col)} />
            <text x={x as number} y="275" fill="#e2e8f0" textAnchor="middle" fontSize="10" fontWeight="bold">{String(t)}</text>
          </g>
        ))}
        <text x="450" y="350" fill={C.gray} fontSize="10" textAnchor="middle">increasing organisation: unicellular → tissues → organs → organ systems</text>
      </g>
    ),
    branches: [
      br("uc-fa-phyla", "Classification", C.blue, -60, 1, [
        sub("uc-fa-1", "Phylum Signatures", "One defining trait each.", [
          leaf("uc-fa-1a", "Porifera & Coelenterata", "Sponges and jellyfish", "Canal system · nematocysts", "NEB: Choanocytes drive water through sponges.", 1),
          leaf("uc-fa-1b", "Annelida & Arthropoda", "Earthworm and insects", "Metamerism · jointed legs", "CEE: Arthropoda is the largest phylum (exoskeleton of chitin).", 2),
        ]),
      ]),
      br("uc-fa-worm", "Earthworm Anatomy", C.amber, 0, 2, [
        sub("uc-fa-2", "Systems of Pheretima", "Digest to excrete.", [
          leaf("uc-fa-2a", "Excretory system", "Nephridia (3 types)", "Pharyngeal · integumentary · septal", "CEE: Nephrostome filters coelomic fluid; open to exterior, not the gut.", 1),
          leaf("uc-fa-2b", "Reproduction", "Hermaphrodite, cross-fertilisation", "Male pores 18th · female 14th segment", "NEB: Clitellum forms the cocoon; spermathecae store sperm.", 2),
        ]),
      ]),
      br("uc-fa-frog", "Frog Anatomy", C.purple, 60, 3, [
        sub("uc-fa-3", "Rana tigrina", "Amphibian body plan.", [
          leaf("uc-fa-3a", "Circulation", "3-chambered heart", "2 atria + 1 ventricle", "NEB: Mixed blood in the single ventricle limits oxygen delivery.", 1),
          leaf("uc-fa-3b", "Reproduction", "Separate sexes, external fertilisation", "Male · female organs", "CEE: Fertilisation is external in water; development is indirect (tadpole).", 2),
        ]),
      ]),
    ],
  },

  "chemistry-of-metals": {
    name: "Metals: Metallurgy, s-Block & Extraction",
    summary: "Ore → metal chain, alkali/alkaline earth properties and key industrial compounds",
    annotations: [
      { id: "ore", label: "Ore & Gangue", formulaOrValue: "Ore = metal compound + gangue (matrix)", examNote: "NEB: Flux + gangue → slag; slag is light and removed, metal sinks.", labelX: 130, labelY: 90, targetX: 330, targetY: 190, controlX: 220, controlY: 140, color: C.amber },
      { id: "conc", label: "Concentration → Roasting → Reduction", formulaOrValue: "Froth flotation · Roasting · Smelting", examNote: "CEE: Carbon reduction for ZnO/Fe₂O₃; thermite for high-melting metals.", labelX: 660, labelY: 90, targetX: 500, targetY: 190, controlX: 590, controlY: 140, color: C.red },
      { id: "refine", label: "Refining", formulaOrValue: "Poling · Electrolytic refining", examNote: "NEB: Electro-refining uses impure metal as anode in its own salt solution.", labelX: 120, labelY: 360, targetX: 340, targetY: 290, controlX: 210, controlY: 350, color: C.purple },
      { id: "alkali", label: "Alkali metals", formulaOrValue: "Down's process · Na + H₂O exothermic", examNote: "CEE: Alkali metals are soft, low-density and give characteristic flame colours.", labelX: 660, labelY: 360, targetX: 520, targetY: 290, controlX: 600, controlY: 350, color: C.blue },
      { id: "ae", label: "Alkaline earth & compounds", formulaOrValue: "Quick lime CaO · slaked lime Ca(OH)₂", examNote: "NEB: CaO + H₂O is highly exothermic; bleaching powder = Ca(OCl)Cl.", labelX: 430, labelY: 460, targetX: 440, targetY: 350, controlX: 435, controlY: 410, color: C.green },
    ],
    renderSvg: () => (
      <g>
        {[[160, 240, "ORE"], [360, 240, "CONCENTRATE"], [560, 240, "CRUDE METAL"], [760, 240, "PURE METAL"]].map(([x, y, t], i) => (
          <g key={i}>
            <rect x={(x as number) - 70} y={(y as number) - 22} width="140" height="44" rx="8" fill={C.amber} fillOpacity="0.1" stroke={C.amber} strokeWidth="2" />
            <text x={x as number} y={(y as number) + 4} fill="#e2e8f0" textAnchor="middle" fontSize="11" fontWeight="bold">{String(t)}</text>
            {i < 3 && <line x1={(x as number) + 70} y1={y as number} x2={(x as number) + 130} y2={y as number} stroke={C.gray} strokeWidth="2.5" markerEnd="url(#arrow)" />}
          </g>
        ))}
        <text x="450" y="320" fill={C.gray} fontSize="10" textAnchor="middle">concentration · roasting/calcination · reduction · refining</text>
      </g>
    ),
    branches: [
      br("uc-met-ext", "Metallurgy", C.amber, -60, 1, [
        sub("uc-met-1", "From Ore to Metal", "Each step removes impurities.", [
          leaf("uc-met-1a", "Concentration", "Remove gangue physically", "Froth flotation", "NEB: Sulphide ores froth best; magnetic separation for iron ore.", 1),
          leaf("uc-met-1b", "Roasting vs calcination", "Heat with air vs without", "Roasting = oxide + SO₂", "CEE: Carbonate ores are calcined; sulphide ores are roasted.", 2),
        ]),
      ]),
      br("uc-met-s", "s-Block Elements", C.blue, 0, 2, [
        sub("uc-met-2", "Alkali & Alkaline Earth", "Group 1 and 2 trends.", [
          leaf("uc-met-2a", "Group trends", "Reactivity increases down the group", "Ionisation energy ↓", "CEE: Na is extracted by electrolysis of molten NaCl (Down's).", 1),
          leaf("uc-met-2b", "Key compounds", "NaOH, Na₂CO₃, CaO", "Solvay process", "NEB: NaOH absorbs CO₂; Na₂CO₃ is a buffer base.", 2),
        ]),
      ]),
      br("uc-met-cmp", "Industrial Compounds", C.green, 60, 3, [
        sub("uc-met-3", "Uses in Daily Life", "From cement to bleaching powder.", [
          leaf("uc-met-3a", "Bleaching powder", "Ca(OCl)Cl by Cl₂ on slaked lime", "Ca(OH)₂ + Cl₂", "CEE: It bleaches by releasing HOCl (oxidation).", 1),
          leaf("uc-met-3b", "Plaster of Paris", "CaSO₄·½H₂O from gypsum", "CaSO₄·2H₂O → 373 K", "NEB: Sets by re-hydration; used in casts and moulds.", 2),
        ]),
      ]),
    ],
  },

  "basic-concept-of-organic-chemistry": {
    name: "Organic Chemistry Foundations",
    summary: "Tetravalency, functional groups, homologous series and structural formulas",
    annotations: [
      { id: "tetra", label: "Tetravalency of Carbon", formulaOrValue: "C forms 4 covalent bonds", examNote: "NEB: Carbon's small size + 4 valence electrons give stable strong bonds.", labelX: 130, labelY: 90, targetX: 330, targetY: 190, controlX: 220, controlY: 140, color: C.blue },
      { id: "cat", label: "Catenation", formulaOrValue: "C–C chains, rings, branches", examNote: "CEE: Catenation is why organic compounds number in the millions.", labelX: 660, labelY: 90, targetX: 500, targetY: 190, controlX: 590, controlY: 140, color: C.green },
      { id: "fg", label: "Functional Groups", formulaOrValue: "–OH · –CHO · –COOH · –NH₂ · –X", examNote: "NEB: The functional group decides the chemical properties; the hydrocarbon tail decides solubility.", labelX: 120, labelY: 360, targetX: 340, targetY: 290, controlX: 210, controlY: 350, color: C.amber },
      { id: "homo", label: "Homologous Series", formulaOrValue: "Same FG, differ by –CH₂–", examNote: "CEE: Successive members differ by 14 u (CH₂); physical properties vary gradually.", labelX: 660, labelY: 360, targetX: 520, targetY: 290, controlX: 600, controlY: 350, color: C.red },
      { id: "struct", label: "Structural formulas", formulaOrValue: "Full · condensed · bond-line", examNote: "NEB: Bond-line hides C and its H; each vertex is a carbon.", labelX: 430, labelY: 460, targetX: 440, targetY: 350, controlX: 435, controlY: 410, color: C.purple },
    ],
    renderSvg: () => (
      <g>
        <circle cx="450" cy="270" r="34" fill={C.blue} fillOpacity="0.2" stroke={C.blue} strokeWidth="2.5" />
        <text x="450" y="276" fill="#e2e8f0" textAnchor="middle" fontSize="18" fontWeight="bold">C</text>
        {[[450, 180, "–OH"], [450, 360, "–COOH"], [360, 270, "–CHO"], [540, 270, "–NH₂"]].map(([x, y, t], i) => (
          <g key={i}>
            <line x1="450" y1="270" x2={x as number} y2={y as number} stroke={C.gray} strokeWidth="2.5" />
            <rect x={(x as number) - 30} y={(y as number) - 13} width="60" height="26" rx="7" fill={C.amber} fillOpacity="0.12" stroke={C.amber} strokeWidth="1.8" />
            <text x={x as number} y={(y as number) + 4} fill="#e2e8f0" textAnchor="middle" fontSize="11" fontWeight="bold">{String(t)}</text>
          </g>
        ))}
      </g>
    ),
    branches: [
      br("uc-org-c", "Carbon's Uniqueness", C.blue, -60, 1, [
        sub("uc-org-1", "Why Organic is Separate", "Tetravalency + catenation.", [
          leaf("uc-org-1a", "Tetravalency", "Four covalent bonds", "CH₄, C₂H₆", "NEB: Carbon shares, never donates, electrons.", 1),
          leaf("uc-org-1b", "Catenation", "Self-linking into chains/rings", "–C–C–", "CEE: Compare Si (weaker Si–Si bonds) to explain why Si chains are short.", 2),
        ]),
      ]),
      br("uc-org-fg", "Functional Groups", C.amber, 0, 2, [
        sub("uc-org-2", "The Reactive Centres", "Name by the group, not the carbon.", [
          leaf("uc-org-2a", "Oxygenated groups", "Alcohol, aldehyde, ketone, acid", "–OH, –CHO, –CO–, –COOH", "CEE: Priority order decides the suffix in IUPAC names.", 1),
          leaf("uc-org-2b", "Nitrogen & halogen groups", "Amine and halo", "–NH₂, –X", "NEB: Haloalkanes are reactive toward substitution/elimination.", 2),
        ]),
      ]),
      br("uc-org-hs", "Homologous Series", C.red, 60, 3, [
        sub("uc-org-3", "Families of Compounds", "General formulas.", [
          leaf("uc-org-3a", "Alkanes/Alkenes", "Saturated vs unsaturated", "CₙH₂ₙ₊₂ / CₙH₂ₙ", "NEB: General formula reveals the degree of saturation.", 1),
          leaf("uc-org-3b", "Gradient in properties", "Physical change gradually", "ΔM = 14 per CH₂", "CEE: Boiling point rises with chain length; solubility falls.", 2),
        ]),
      ]),
    ],
  },

  "environmental-issues": {
    name: "Environmental Pollution & Global Change",
    summary: "Pollutant sources, their effects and control, plus greenhouse and ozone chemistry",
    annotations: [
      { id: "air", label: "Air pollution", formulaOrValue: "CO · SO₂ · NOₓ · PM · O₃", examNote: "NEB: CO binds haemoglobin far stronger than O₂; SO₂ + NOₓ cause acid rain.", labelX: 130, labelY: 90, targetX: 330, targetY: 190, controlX: 220, controlY: 140, color: C.red },
      { id: "water", label: "Water pollution", formulaOrValue: "BOD · eutrophication · heavy metals", examNote: "CEE: High BOD means heavy organic load; nitrates cause algal blooms.", labelX: 660, labelY: 90, targetX: 500, targetY: 190, controlX: 590, controlY: 140, color: C.blue },
      { id: "ghg", label: "Greenhouse effect", formulaOrValue: "CO₂ · CH₄ · H₂O · N₂O", examNote: "NEB: Radiative forcing traps IR; not the same as ozone depletion.", labelX: 120, labelY: 360, targetX: 340, targetY: 290, controlX: 210, controlY: 350, color: C.amber },
      { id: "ozone", label: "Ozone depletion", formulaOrValue: "CFCs → Cl radical destroys O₃", examNote: "CEE: 1 Cl atom destroys thousands of O₃; Montreal Protocol phased out CFCs.", labelX: 660, labelY: 360, targetX: 520, targetY: 290, controlX: 600, controlY: 350, color: C.purple },
      { id: "control", label: "Control measures", formulaOrValue: "Scrubbers · catalytic converters · treatment", examNote: "NEB: Precipitators and catalytic converters are the standard exam examples.", labelX: 430, labelY: 460, targetX: 440, targetY: 350, controlX: 435, controlY: 410, color: C.green },
    ],
    renderSvg: () => (
      <g>
        <circle cx="450" cy="250" r="120" fill={C.blue} fillOpacity="0.05" stroke={C.slate} strokeWidth="2.5" />
        <text x="450" y="245" fill="#e2e8f0" textAnchor="middle" fontSize="13" fontWeight="bold">EARTH</text>
        <text x="450" y="265" fill={C.gray} textAnchor="middle" fontSize="10">atmosphere + hydrosphere</text>
        {[[330, 170, C.red, "SO₂/NOₓ"], [570, 170, C.purple, "CFC→Cl"], [330, 330, C.amber, "CO₂/CH₄"], [570, 330, C.blue, "effluent"]].map(([x, y, col, t], i) => (
          <g key={i}>
            <line x1={x as number} y1={y as number} x2="450" y2="250" stroke={String(col)} strokeWidth="2" strokeDasharray="4 3" markerEnd="url(#arrow)" />
            <text x={x as number} y={(y as number) - 10} fill={String(col)} textAnchor="middle" fontSize="10" fontWeight="bold">{String(t)}</text>
          </g>
        ))}
      </g>
    ),
    branches: [
      br("uc-env-air", "Air Pollution", C.red, -60, 1, [
        sub("uc-env-1", "Pollutant → Effect → Control", "The three-column exam table.", [
          leaf("uc-env-1a", "CO & SO₂", "Toxic gas, acid rain precursor", "CO binds Hb; SO₂ → H₂SO₄", "NEB: Catalytic converters oxidise CO and NOₓ to CO₂ and N₂.", 1),
          leaf("uc-env-1b", "Particulates", "PM₂.₅ lodges in the alveoli", "Respiratory disease", "CEE: Electrostatic precipitators collect dust from smokestacks.", 2),
        ]),
      ]),
      br("uc-env-water", "Water & Soil", C.blue, 0, 2, [
        sub("uc-env-2", "Contamination and Clean-up", "From BOD to biocontrol.", [
          leaf("uc-env-2a", "Eutrophication", "Nutrients → algae → O₂ crash", "BOD ↑", "NEB: Excess N and P from fertilizers drive algal blooms.", 1),
          leaf("uc-env-2b", "Solid waste", "Reduce, reuse, recycle, recover", "Landfill → compost", "CEE: Segregation at source is the first control step.", 2),
        ]),
      ]),
      br("uc-env-global", "Global Change", C.purple, 60, 3, [
        sub("uc-env-3", "Greenhouse vs Ozone", "Two different problems.", [
          leaf("uc-env-3a", "Greenhouse effect", "Traps outgoing IR → warming", "CO₂, CH₄, N₂O", "CEE: More greenhouse gas = warmer mean surface temperature.", 1),
          leaf("uc-env-3b", "Ozone hole", "O₃ shield reduced in the stratosphere", "Cl· radical chain", "NEB: Ozone in the stratosphere protects; at ground level it is a pollutant.", 2),
        ]),
      ]),
    ],
  },

  "ecology": {
    name: "Ecology & Ecosystem Functioning",
    summary: "Biotic–abiotic interactions, pond/forest ecosystems, trophic structure and biogeochemical cycles",
    annotations: [
      { id: "factors", label: "Biotic & abiotic factors", formulaOrValue: "Light · temperature · water · pH · predators", examNote: "NEB: Abiotic = non-living environment; biotic = living interactions.", labelX: 130, labelY: 90, targetX: 330, targetY: 190, controlX: 220, controlY: 140, color: C.blue },
      { id: "inter", label: "Species interactions", formulaOrValue: "Mutualism +/+ · predation +/− · competition −/−", examNote: "CEE: Parasitism is +/− like predation but the host survives longer.", labelX: 660, labelY: 90, targetX: 500, targetY: 190, controlX: 590, controlY: 140, color: C.green },
      { id: "pond", label: "Pond ecosystem", formulaOrValue: "Producers + consumers + decomposers + abiotic", examNote: "NEB: The pond is the classic self-sustaining aquatic ecosystem.", labelX: 120, labelY: 360, targetX: 340, targetY: 290, controlX: 210, controlY: 350, color: C.amber },
      { id: "forest", label: "Forest ecosystem", formulaOrValue: "Stratified canopy, high biomass", examNote: "CEE: Litter → decomposers → nutrients back to roots.", labelX: 660, labelY: 360, targetX: 520, targetY: 290, controlX: 600, controlY: 350, color: C.red },
      { id: "bgc", label: "Biogeochemical cycles", formulaOrValue: "Carbon & nitrogen cycles · succession", examNote: "NEB: Decomposers close every nutrient cycle.", labelX: 430, labelY: 460, targetX: 440, targetY: 350, controlX: 435, controlY: 410, color: C.purple },
    ],
    renderSvg: () => (
      <g>
        <polygon points="450,120 640,400 260,400" fill={C.green} fillOpacity="0.08" stroke={C.green} strokeWidth="2.5" />
        {[{ y: 380, w: 340, t: "Producers" }, { y: 300, w: 240, t: "Primary consumers" }, { y: 220, w: 140, t: "Secondary consumers" }].map((b, i) => (
          <g key={i}>
            <rect x={450 - b.w / 2} y={b.y} width={b.w} height="46" rx="8" fill="none" stroke={[C.green, C.amber, C.red][i]} strokeWidth="2" />
            <text x="450" y={b.y + 28} fill="#e2e8f0" textAnchor="middle" fontSize="10">{b.t}</text>
          </g>
        ))}
        <line x1="450" y1="120" x2="450" y2="80" stroke={C.gray} strokeWidth="2" />
        <text x="450" y="70" fill={C.gray} textAnchor="middle" fontSize="10">energy flows up · ~10% per level</text>
      </g>
    ),
    branches: [
      br("uc-eco-comp", "Ecosystem Components", C.blue, -60, 1, [
        sub("uc-eco-1", "Biotic & Abiotic", "Living and non-living parts.", [
          leaf("uc-eco-1a", "Abiotic factors", "The physical-chemical environment", "light, temp, water, pH", "NEB: Abiotic factors limit distribution, e.g. light in a deep pond.", 1),
          leaf("uc-eco-1b", "Biotic components", "Producers → consumers → decomposers", "autotroph · heterotroph · saprotroph", "CEE: Decomposers return minerals to the abiotic pool.", 2),
        ]),
      ]),
      br("uc-eco-trophic", "Trophic Structure", C.green, 0, 2, [
        sub("uc-eco-2", "Energy Flow", "One-way flow, 10% law.", [
          leaf("uc-eco-2a", "Ecological pyramids", "Number · biomass · energy", "10% energy transfer", "NEB: The energy pyramid is always upright; a number pyramid can invert.", 1),
          leaf("uc-eco-2b", "Productivity", "GPP − respiration = NPP", "NPP = net gain", "CEE: Only NPP accumulates as biomass.", 2),
        ]),
      ]),
      br("uc-eco-cycle", "Cycles & Succession", C.purple, 60, 3, [
        sub("uc-eco-3", "Nutrient Cycling", "Carbon and nitrogen through the biosphere.", [
          leaf("uc-eco-3a", "Carbon cycle", "Photosynthesis ↔ respiration", "CO₂ ⇌ organic C", "NEB: Burning fossil fuels short-circuits the long-term store.", 1),
          leaf("uc-eco-3b", "Succession", "Hydrarch and xerarch orders", "hydrarch → mesic climax", "CEE: Climax community is stable; pioneers start the sequence.", 2),
        ]),
      ]),
    ],
  },

  "introduction-to-biology": {
    name: "Introduction to Biology",
    summary: "Scope, fields and the relation of biology to the other sciences",
    annotations: [
      { id: "scope", label: "Scope of biology", formulaOrValue: "Study of living organisms & life processes", examNote: "NEB: From molecules to ecosystems, biology spans every level of organisation.", labelX: 130, labelY: 90, targetX: 330, targetY: 190, controlX: 220, controlY: 140, color: C.blue },
      { id: "fields", label: "Fields of biology", formulaOrValue: "Botany · Zoology · Microbiology · Genetics · Ecology", examNote: "CEE: Memorise which field studies what, e.g. taxonomy = classification.", labelX: 660, labelY: 90, targetX: 500, targetY: 190, controlX: 590, controlY: 140, color: C.green },
      { id: "inter", label: "Relation with other sciences", formulaOrValue: "Biochemistry · Biophysics · Biotechnology", examNote: "NEB: Biology borrows chemistry for molecules and physics for instruments.", labelX: 120, labelY: 360, targetX: 340, targetY: 290, controlX: 210, controlY: 350, color: C.amber },
      { id: "method", label: "Scientific method", formulaOrValue: "Observation → hypothesis → experiment → conclusion", examNote: "CEE: A control group isolates the one variable being tested.", labelX: 660, labelY: 360, targetX: 520, targetY: 290, controlX: 600, controlY: 350, color: C.purple },
      { id: "app", label: "Applied biology", formulaOrValue: "Medicine · agriculture · environment", examNote: "NEB: Give one concrete application for each field in long answers.", labelX: 430, labelY: 460, targetX: 440, targetY: 350, controlX: 435, controlY: 410, color: C.red },
    ],
    renderSvg: () => (
      <g>
        <circle cx="450" cy="260" r="70" fill={C.blue} fillOpacity="0.15" stroke={C.blue} strokeWidth="2.5" />
        <text x="450" y="255" fill="#e2e8f0" textAnchor="middle" fontSize="13" fontWeight="bold">BIOLOGY</text>
        <text x="450" y="275" fill={C.gray} textAnchor="middle" fontSize="10">study of life</text>
        {[[300, 150, C.green, "Chemistry"], [600, 150, C.amber, "Physics"], [300, 370, C.purple, "Mathematics"], [600, 370, C.red, "Technology"]].map(([x, y, col, t], i) => (
          <g key={i}>
            <line x1="450" y1="260" x2={x as number} y2={y as number} stroke={String(col)} strokeWidth="2" strokeDasharray="4 3" />
            <circle cx={x as number} cy={y as number} r="30" fill={String(col)} fillOpacity="0.12" stroke={String(col)} strokeWidth="2" />
            <text x={x as number} y={(y as number) + 4} fill="#e2e8f0" textAnchor="middle" fontSize="9" fontWeight="bold">{String(t)}</text>
          </g>
        ))}
      </g>
    ),
    branches: [
      br("uc-ib-scope", "Scope & Fields", C.blue, -60, 1, [
        sub("uc-ib-1", "Branches of Biology", "Classical and modern.", [
          leaf("uc-ib-1a", "Classical fields", "Morphology, physiology, taxonomy", "form · function · classification", "NEB: Taxonomy has identification, nomenclature and classification.", 1),
          leaf("uc-ib-1b", "Modern fields", "Genetics, molecular biology, biotech", "DNA · recombinant techniques", "CEE: Biotechnology applies organisms or their parts to make useful products.", 2),
        ]),
      ]),
      br("uc-ib-inter", "Interdisciplinary", C.amber, 0, 2, [
        sub("uc-ib-2", "Biology Meets Other Sciences", "Shared tools.", [
          leaf("uc-ib-2a", "Biochemistry & biophysics", "Molecules and physical principles of life", "enzymes · diffusion", "NEB: Microscopy is physics applied to biology.", 1),
          leaf("uc-ib-2b", "Bioinformatics", "Computing applied to biological data", "sequence analysis", "CEE: Genome databases are bioinformatics tools.", 2),
        ]),
      ]),
      br("uc-ib-app", "Applications", C.red, 60, 3, [
        sub("uc-ib-3", "Where Biology Pays Off", "Health, food, environment.", [
          leaf("uc-ib-3a", "Medicine & agriculture", "Vaccines, crop improvement", "immunisation · hybrid seed", "NEB: Give one example of each in exams.", 1),
          leaf("uc-ib-3b", "Environmental biology", "Conservation and pollution control", "bioremediation", "CEE: Microbes can degrade pollutants.", 2),
        ]),
      ]),
    ],
  },

  "introductory-microbiology": {
    name: "Microorganisms: Bacteria, Virus & Biotech",
    summary: "Monera, cyanobacteria, virus structure and the role of biotechnology in microbiology",
    annotations: [
      { id: "monera", label: "Monera (bacteria)", formulaOrValue: "Prokaryote · no true nucleus", examNote: "NEB: Bacterial cell has a nucleoid, not a nucleus; 70S ribosomes.", labelX: 130, labelY: 90, targetX: 330, targetY: 190, controlX: 220, controlY: 140, color: C.blue },
      { id: "cyano", label: "Cyanobacteria", formulaOrValue: "Blue-green algae · photosynthetic prokaryotes", examNote: "CEE: They can fix nitrogen; some cells specialise as heterocysts.", labelX: 660, labelY: 90, targetX: 500, targetY: 190, controlX: 590, controlY: 140, color: C.green },
      { id: "virus", label: "Virus & bacteriophage", formulaOrValue: "Nucleic acid + protein capsid · obligate parasite", examNote: "NEB: Virus is not a cell; it multiplies only inside a host.", labelX: 120, labelY: 360, targetX: 340, targetY: 290, controlX: 210, controlY: 350, color: C.amber },
      { id: "phage", label: "Phage structure", formulaOrValue: "Head · tail · fibres", examNote: "CEE: T4 phage has a polyhedral head and a helical tail.", labelX: 660, labelY: 360, targetX: 520, targetY: 290, controlX: 600, controlY: 350, color: C.red },
      { id: "biotech", label: "Biotech in microbiology", formulaOrValue: "Antibiotics · vaccines · fermentation", examNote: "NEB: Penicillin from Penicillium is the classic example.", labelX: 430, labelY: 460, targetX: 440, targetY: 350, controlX: 435, controlY: 410, color: C.purple },
    ],
    renderSvg: () => (
      <g>
        <ellipse cx="280" cy="240" rx="90" ry="46" fill={C.blue} fillOpacity="0.12" stroke={C.blue} strokeWidth="2.5" />
        <path d="M 230 240 q 20 -14 40 0 q 20 14 40 0" fill="none" stroke={C.blue} strokeWidth="2" />
        <text x="280" y="310" fill={C.gray} textAnchor="middle" fontSize="10">bacteria (prokaryote)</text>
        <g>
          <polygon points="560,180 620,210 560,240 500,210" fill={C.amber} fillOpacity="0.18" stroke={C.amber} strokeWidth="2.5" />
          <rect x="550" y="240" width="20" height="60" fill={C.amber} fillOpacity="0.18" stroke={C.amber} strokeWidth="2.5" />
          <line x1="550" y1="300" x2="530" y2="330" stroke={C.amber} strokeWidth="2" />
          <line x1="570" y1="300" x2="590" y2="330" stroke={C.amber} strokeWidth="2" />
        </g>
        <text x="560" y="355" fill={C.gray} textAnchor="middle" fontSize="10">bacteriophage</text>
      </g>
    ),
    branches: [
      br("uc-mb-pro", "Microbial Groups", C.blue, -60, 1, [
        sub("uc-mb-1", "Prokaryotes", "Bacteria and cyanobacteria.", [
          leaf("uc-mb-1a", "Bacterial cell", "Prokaryotic: nucleoid, 70S", "capsule · wall · membrane", "NEB: Cell wall of bacteria = peptidoglycan (murein).", 1),
          leaf("uc-mb-1b", "Cyanobacteria", "Photosynthetic prokaryotes", "chlorophyll a · phycobilin", "CEE: They oxygenated the early Earth.", 2),
        ]),
      ]),
      br("uc-mb-virus", "Virus", C.amber, 0, 2, [
        sub("uc-mb-2", "Acellular Parasites", "Nucleic acid + capsid.", [
          leaf("uc-mb-2a", "Structure", "Head, tail and fibres (phage)", "DNA/RNA core", "CEE: TMV is RNA; most phages are DNA.", 1),
          leaf("uc-mb-2b", "Lytic vs lysogenic", "Destroy vs integrate", "burst vs prophage", "NEB: Lysogenic phage DNA joins the host genome.", 2),
        ]),
      ]),
      br("uc-mb-bio", "Biotech & Microbiology", C.purple, 60, 3, [
        sub("uc-mb-3", "Microbes at Work", "Industries and medicine.", [
          leaf("uc-mb-3a", "Antibiotics & vaccines", "Penicillin, attenuated vaccines", "fermentation", "NEB: Antibiotics from fungi/bacteria; vaccines from weakened pathogens.", 1),
          leaf("uc-mb-3b", "Industrial fermentation", "Alcohol, citric acid, SCP", "microbial", "CEE: Single-cell protein feeds from microbes.", 2),
        ]),
      ]),
    ],
  },

  "vegetation": {
    name: "Vegetation of Nepal",
    summary: "Vegetation types across altitude, protected areas and human impact",
    annotations: [
      { id: "types", label: "Vegetation types", formulaOrValue: "Tropical → subtropical → temperate → alpine", examNote: "NEB: Vegetation changes with altitude and climate; Nepal spans tropical to alpine zones.", labelX: 130, labelY: 90, targetX: 330, targetY: 190, controlX: 220, controlY: 140, color: C.green },
      { id: "flora", label: "Status of flora", formulaOrValue: "Rich but threatened", examNote: "CEE: Nepal has high endemic species due to its altitudinal gradient.", labelX: 660, labelY: 90, targetX: 500, targetY: 190, controlX: 590, controlY: 140, color: C.blue },
      { id: "insitu", label: "In-situ conservation", formulaOrValue: "National parks · reserves · conservation areas", examNote: "NEB: In-situ keeps species in their habitat; ex-situ moves them out.", labelX: 120, labelY: 360, targetX: 340, targetY: 290, controlX: 210, controlY: 350, color: C.amber },
      { id: "exsitu", label: "Ex-situ conservation", formulaOrValue: "Botanical gardens · seed banks", examNote: "CEE: Seed banks store genetic diversity cheaply for long periods.", labelX: 660, labelY: 360, targetX: 520, targetY: 290, controlX: 600, controlY: 350, color: C.purple },
      { id: "human", label: "Human activities", formulaOrValue: "Deforestation · grazing · fuelwood", examNote: "NEB: Anthropogenic pressure is the main threat to vegetation.", labelX: 430, labelY: 460, targetX: 440, targetY: 350, controlX: 435, controlY: 410, color: C.red },
    ],
    renderSvg: () => (
      <g>
        <polygon points="200,430 700,430 620,160 280,160" fill={C.green} fillOpacity="0.06" stroke={C.slate} strokeWidth="2.5" />
        {[[240, "Tropical"], [330, "Subtropical"], [430, "Temperate"], [530, "Sub-alpine"], [620, "Alpine"]].map(([y, t], i) => (
          <g key={i}>
            <line x1={200 + i * 20} y1={y as number} x2={700 - i * 20} y2={y as number} stroke={C.gray} strokeWidth="1.5" strokeDasharray="5 4" />
            <text x="450" y={(y as number) - 8} fill="#e2e8f0" textAnchor="middle" fontSize="10" fontWeight="bold">{String(t)}</text>
          </g>
        ))}
        <text x="450" y="455" fill={C.gray} textAnchor="middle" fontSize="10">altitude ↑ → vegetation changes</text>
      </g>
    ),
    branches: [
      br("uc-veg-types", "Vegetation Zones", C.green, -60, 1, [
        sub("uc-veg-1", "Altitude Controls Vegetation", "From Terai to Himal.", [
          leaf("uc-veg-1a", "Tropical & subtropical", "Terai sal forests, deciduous", "Shorea robusta", "NEB: Sal is the dominant Terai tree.", 1),
          leaf("uc-veg-1b", "Temperate & alpine", "Oak, rhododendron, juniper", "Quercus · Rhododendron", "CEE: Rhododendron (lali gurans) is Nepal's national flower.", 2),
        ]),
      ]),
      br("uc-veg-cons", "Conservation", C.blue, 0, 2, [
        sub("uc-veg-2", "In-situ vs Ex-situ", "Keep in habitat or move out.", [
          leaf("uc-veg-2a", "In-situ", "Protected areas keep species in place", "Chitwan · Sagarmatha", "NEB: Nepal has 12 national parks and multiple reserves/areas.", 1),
          leaf("uc-veg-2b", "Ex-situ", "Botanical garden, seed bank, zoo", "NTNC · Godavari", "CEE: Ex-situ is a backup, not a replacement for habitat protection.", 2),
        ]),
      ]),
      br("uc-veg-human", "Human Impact", C.red, 60, 3, [
        sub("uc-veg-3", "Using and Losing Vegetation", "Resources vs threats.", [
          leaf("uc-veg-3a", "Fuelwood & grazing", "Overharvest of forest products", "forest degradation", "NEB: Community forests aim to balance use and recovery.", 1),
          leaf("uc-veg-3b", "Deforestation effects", "Soil erosion, landslides, habitat loss", "landslide · flood", "CEE: Terracing and afforestation are the standard remedies.", 2),
        ]),
      ]),
    ],
  },

  "biodiversity-and-conservation": {
    name: "Biodiversity & Conservation Strategies",
    summary: "Levels of biodiversity, threats and in-situ/ex-situ conservation",
    annotations: [
      { id: "levels", label: "Levels of biodiversity", formulaOrValue: "Genetic · species · ecosystem", examNote: "NEB: Each level needs its own conservation measure.", labelX: 130, labelY: 90, targetX: 330, targetY: 190, controlX: 220, controlY: 140, color: C.blue },
      { id: "loss", label: "Biodiversity loss", formulaOrValue: "Habitat loss · overexploitation · invasive species · pollution", examNote: "CEE: Habitat destruction is the biggest single cause.", labelX: 660, labelY: 90, targetX: 500, targetY: 190, controlX: 590, controlY: 140, color: C.red },
      { id: "insitu", label: "In-situ strategies", formulaOrValue: "National parks · biosphere reserves", examNote: "NEB: Conserves both species and their interactions.", labelX: 120, labelY: 360, targetX: 340, targetY: 290, controlX: 210, controlY: 350, color: C.green },
      { id: "exsitu", label: "Ex-situ strategies", formulaOrValue: "Seed banks · zoos · tissue culture", examNote: "CEE: Cryopreservation stores genes at ultra-low temperature.", labelX: 660, labelY: 360, targetX: 520, targetY: 290, controlX: 600, controlY: 350, color: C.amber },
      { id: "iucn", label: "IUCN Red Data Book", formulaOrValue: "Extinct · Endangered · Vulnerable · Rare", examNote: "NEB: Categories rank extinction risk to prioritise action.", labelX: 430, labelY: 460, targetX: 440, targetY: 350, controlX: 435, controlY: 410, color: C.purple },
    ],
    renderSvg: () => (
      <g>
        {[[450, 200, 110, C.blue, "Genetic"], [450, 260, 75, C.green, "Species"], [450, 320, 40, C.amber, "Ecosystem"]].map(([x, y, r, col, t], i) => (
          <g key={i}>
            <circle cx={x as number} cy={y as number} r={r as number} fill={String(col)} fillOpacity="0.1" stroke={String(col)} strokeWidth="2" />
            <text x={x as number} y={(y as number) + 4} fill="#e2e8f0" textAnchor="middle" fontSize="10">{String(t)}</text>
          </g>
        ))}
        <text x="450" y="400" fill={C.gray} textAnchor="middle" fontSize="10">loss at any level threatens the whole</text>
      </g>
    ),
    branches: [
      br("uc-bio-levels", "Levels & Value", C.blue, -60, 1, [
        sub("uc-bio-1", "Three Levels", "Genes, species, ecosystems.", [
          leaf("uc-bio-1a", "Genetic diversity", "Variation within a species", "alleles", "NEB: It is the raw material for adaptation.", 1),
          leaf("uc-bio-1b", "Species & ecosystem", "Variety of species and habitats", "species richness", "CEE: Hotspots have high richness and high threat.", 2),
        ]),
      ]),
      br("uc-bio-threat", "Threats", C.red, 0, 2, [
        sub("uc-bio-2", "Why We Lose Biodiversity", "The four main pressures.", [
          leaf("uc-bio-2a", "Habitat loss & fragmentation", "The dominant cause", "deforestation", "NEB: Fragmentation isolates populations and reduces gene flow.", 1),
          leaf("uc-bio-2b", "Overexploitation & invasives", "Hunting, poaching, alien species", "invasive spread", "CEE: An invasive species can outcompete natives quickly.", 2),
        ]),
      ]),
      br("uc-bio-cons", "Conservation", C.green, 60, 3, [
        sub("uc-bio-3", "In-situ vs Ex-situ", "Where and how.", [
          leaf("uc-bio-3a", "In-situ", "Protected areas, biosphere reserves", "on-site", "NEB: Best for ecosystems, keeps species in context.", 1),
          leaf("uc-bio-3b", "Ex-situ", "Seed banks, zoos, tissue culture", "off-site", "CEE: Useful for species on the brink, but limited sample size.", 2),
        ]),
      ]),
    ],
  },

  "organisms-and-environment": {
    name: "Organisms & Their Environment",
    summary: "Adaptation, population ecology, succession and nutrient cycling",
    annotations: [
      { id: "adapt", label: "Adaptation", formulaOrValue: "Structural · physiological · behavioural", examNote: "NEB: Adaptations are heritable traits fitting an organism to its environment.", labelX: 130, labelY: 90, targetX: 330, targetY: 190, controlX: 220, controlY: 140, color: C.green },
      { id: "pop", label: "Population ecology", formulaOrValue: "dN/dt = rN(1 − N/K)", examNote: "CEE: Logistic (S-shaped) growth is limited by carrying capacity K.", labelX: 660, labelY: 90, targetX: 500, targetY: 190, controlX: 590, controlY: 140, color: C.blue },
      { id: "suc", label: "Ecological succession", formulaOrValue: "Pioneer → intermediate → climax", examNote: "NEB: Primary succession starts on bare rock; secondary after disturbance.", labelX: 120, labelY: 360, targetX: 340, targetY: 290, controlX: 210, controlY: 350, color: C.amber },
      { id: "nut", label: "Nutrient cycling", formulaOrValue: "C · N · P cycles via decomposers", examNote: "CEE: Phosphorus has no gaseous phase, unlike C and N.", labelX: 660, labelY: 360, targetX: 520, targetY: 290, controlX: 600, controlY: 350, color: C.purple },
      { id: "limits", label: "Limiting factors", formulaOrValue: "Liebig's law: the scarcest resource limits", examNote: "NEB: A population is limited by whichever factor is least available.", labelX: 430, labelY: 460, targetX: 440, targetY: 350, controlX: 435, controlY: 410, color: C.red },
    ],
    renderSvg: () => (
      <g>
        <line x1="120" y1="420" x2="420" y2="420" stroke={C.gray} strokeWidth="2" />
        <line x1="120" y1="420" x2="120" y2="140" stroke={C.gray} strokeWidth="2" />
        <path d="M 120 420 C 200 420 230 300 300 250 C 350 215 380 210 420 205" fill="none" stroke={C.blue} strokeWidth="3" />
        <line x1="120" y1="205" x2="420" y2="205" stroke={C.red} strokeWidth="1.5" strokeDasharray="5 4" />
        <text x="425" y="200" fill={C.red} fontSize="10">K (carrying capacity)</text>
        <text x="270" y="450" fill={C.gray} textAnchor="middle" fontSize="10">time →</text>
        <text x="100" y="290" fill={C.gray} fontSize="10" transform="rotate(-90 100 290)" textAnchor="middle">population</text>
      </g>
    ),
    branches: [
      br("uc-oae-pop", "Population Ecology", C.blue, -60, 1, [
        sub("uc-oae-1", "Growth & Regulation", "Exponential then logistic.", [
          leaf("uc-oae-1a", "Exponential vs logistic", "Unlimited vs limited growth", "rN vs rN(1−N/K)", "NEB: J-shape is exponential; S-shape is logistic.", 1),
          leaf("uc-oae-1b", "Regulation factors", "Density-dependent & independent", "food · disease · climate", "CEE: Disease is density-dependent; drought is density-independent.", 2),
        ]),
      ]),
      br("uc-oae-adapt", "Adaptation & Succession", C.green, 0, 2, [
        sub("uc-oae-2", "Fitting and Changing", "Adapt and succeed.", [
          leaf("uc-oae-2a", "Adaptation types", "Morphological, physiological, behavioural", "xerophyte: thick cuticle", "NEB: Xerophytes reduce water loss; hydrophytes float.", 1),
          leaf("uc-oae-2b", "Succession stages", "Pioneer to climax", "sere", "CEE: Secondary succession is faster: soil already exists.", 2),
        ]),
      ]),
      br("uc-oae-cycle", "Nutrient Cycling", C.purple, 60, 3, [
        sub("uc-oae-3", "Biogeochemical Paths", "Decomposers close loops.", [
          leaf("uc-oae-3a", "Carbon & nitrogen", "Gas-phase cycles", "CO₂ ⇌ organic C · N₂ fixation", "NEB: Nitrogen needs fixation, nitrification, denitrification.", 1),
          leaf("uc-oae-3b", "Phosphorus", "Sedimentary cycle, no gas phase", "rock P → soil P", "CEE: Why P can be a long-term limiting nutrient.", 2),
        ]),
      ]),
    ],
  },

  "biota-and-environment": {
    name: "Biota: Adaptation, Behaviour & Pollution",
    summary: "Animal adaptation and behaviour, migration and environmental pollution",
    annotations: [
      { id: "adapt", label: "Animal adaptations", formulaOrValue: "Aquatic · terrestrial · aerial", examNote: "NEB: Cursorial (running), fossorial (burrowing), arboreal (tree), volant (flying) are one-word habitat adaptations.", labelX: 130, labelY: 90, targetX: 330, targetY: 190, controlX: 220, controlY: 140, color: C.green },
      { id: "behav", label: "Animal behaviour", formulaOrValue: "Reflex action · taxes · dominance", examNote: "CEE: Taxes are directional responses to a stimulus; reflex is a quick involuntary response.", labelX: 660, labelY: 90, targetX: 500, targetY: 190, controlX: 590, controlY: 140, color: C.blue },
      { id: "mig", label: "Migration", formulaOrValue: "Fish & bird seasonal movement", examNote: "NEB: Migration balances seasonal food/temperature; birds navigate by sun, stars, magnetism.", labelX: 120, labelY: 360, targetX: 340, targetY: 290, controlX: 210, controlY: 350, color: C.amber },
      { id: "poll", label: "Environmental pollution", formulaOrValue: "Air · water · soil", examNote: "CEE: Pollutants are classified by source and by degradability.", labelX: 660, labelY: 360, targetX: 520, targetY: 290, controlX: 600, controlY: 350, color: C.red },
      { id: "pest", label: "Pesticides & effects", formulaOrValue: "Bioaccumulation · biomagnification", examNote: "NEB: Non-biodegradable pesticides concentrate up the food chain (DDT).", labelX: 430, labelY: 460, targetX: 440, targetY: 350, controlX: 435, controlY: 410, color: C.purple },
    ],
    renderSvg: () => (
      <g>
        {[[180, 220, C.green, "Adapt"], [180, 330, C.blue, "Behaviour"], [180, 440, C.amber, "Migration"]].map(([x, y, col, t], i) => (
          <g key={i}>
            <rect x={(x as number) - 60} y={(y as number) - 18} width="120" height="36" rx="8" fill={String(col)} fillOpacity="0.12" stroke={String(col)} strokeWidth="2" />
            <text x={x as number} y={(y as number) + 4} fill="#e2e8f0" textAnchor="middle" fontSize="10" fontWeight="bold">{String(t)}</text>
            <line x1={(x as number) + 60} y1={y as number} x2="420" y2="330" stroke={C.gray} strokeWidth="1.5" strokeDasharray="4 3" />
          </g>
        ))}
        <circle cx="520" cy="330" r="90" fill={C.red} fillOpacity="0.06" stroke={C.red} strokeWidth="2.5" />
        <text x="520" y="325" fill="#e2e8f0" textAnchor="middle" fontSize="12" fontWeight="bold">ENVIRONMENT</text>
        <text x="520" y="345" fill={C.gray} textAnchor="middle" fontSize="9">pollution pressures back</text>
      </g>
    ),
    branches: [
      br("uc-be-adapt", "Adaptation & Behaviour", C.green, -60, 1, [
        sub("uc-be-1", "How Animals Fit", "Structure and response.", [
          leaf("uc-be-1a", "Habitat adaptations", "Aquatic, cursorial, fossorial, arboreal, volant", "form follows habitat", "NEB: Streamlined fish (aquatic) vs webbed feet (swimming) are examples.", 1),
          leaf("uc-be-1b", "Behaviour types", "Reflex, taxes, dominance, leadership", "innate behaviour", "CEE: Taxes are directional; dominance sets a pecking order.", 2),
        ]),
      ]),
      br("uc-be-mig", "Migration", C.amber, 0, 2, [
        sub("uc-be-2", "Seasonal Movement", "Fish and birds.", [
          leaf("uc-be-2a", "Reasons", "Food, breeding, temperature", "seasonal", "NEB: Salmon return to spawn; birds move with winter.", 1),
          leaf("uc-be-2b", "Navigation", "Sun compass, stars, magnetic sense", "orientation", "CEE: Multiple cues make navigation robust.", 2),
        ]),
      ]),
      br("uc-be-poll", "Pollution", C.red, 60, 3, [
        sub("uc-be-3", "Types & Effects", "Air, water, soil.", [
          leaf("uc-be-3a", "Sources & effects", "Industry, vehicles, sewage", "SO₂ · CO · nitrates", "NEB: Air pollution → acid rain; water pollution → eutrophication.", 1),
          leaf("uc-be-3b", "Pesticides", "Bioaccumulation & biomagnification", "DDT in food chains", "CEE: Concentration rises at each trophic level.", 2),
        ]),
      ]),
    ],
  },

  "conservation-biology": {
    name: "Conservation Biology",
    summary: "Biodiversity value, protected areas, IUCN categories and conservation strategy",
    annotations: [
      { id: "value", label: "Why conserve", formulaOrValue: "Ecological · economic · aesthetic · ethical", examNote: "NEB: Biodiversity underpins ecosystem services (pollination, clean water).", labelX: 130, labelY: 90, targetX: 330, targetY: 190, controlX: 220, controlY: 140, color: C.green },
      { id: "parks", label: "Protected areas", formulaOrValue: "National park · wildlife reserve · conservation area", examNote: "CEE: Nepal protects tigers, rhinos, snow leopards and more.", labelX: 660, labelY: 90, targetX: 500, targetY: 190, controlX: 590, controlY: 140, color: C.blue },
      { id: "iucn", label: "IUCN categories", formulaOrValue: "EX · EW · CR · EN · VU · NT · LC", examNote: "NEB: Categories rank threat; Extinct (EX) vs Endangered (EN) is not the same.", labelX: 120, labelY: 360, targetX: 340, targetY: 290, controlX: 210, controlY: 350, color: C.amber },
      { id: "extinct", label: "Extinction causes", formulaOrValue: "Habitat loss · hunting · invasives · climate", examNote: "CEE: Background extinction vs mass extinction differ in rate.", labelX: 660, labelY: 360, targetX: 520, targetY: 290, controlX: 600, controlY: 350, color: C.red },
      { id: "strategy", label: "Conservation strategies", formulaOrValue: "In-situ · ex-situ · legal · awareness", examNote: "NEB: Poaching control + habitat protection + community involvement together.", labelX: 430, labelY: 460, targetX: 440, targetY: 350, controlX: 435, controlY: 410, color: C.purple },
    ],
    renderSvg: () => (
      <g>
        <path d="M 250 400 Q 450 120 650 400" fill="none" stroke={C.green} strokeWidth="3" />
        {[[300, 350, "EX"], [380, 280, "EN"], [450, 240, "VU"], [520, 280, "NT"], [600, 350, "LC"]].map(([x, y, t], i) => (
          <g key={i}>
            <circle cx={x as number} cy={y as number} r="20" fill={[C.slate, C.red, C.amber, C.blue, C.green][i] as string} fillOpacity="0.2" stroke={[C.slate, C.red, C.amber, C.blue, C.green][i] as string} strokeWidth="2" />
            <text x={x as number} y={(y as number) + 4} fill="#e2e8f0" textAnchor="middle" fontSize="9" fontWeight="bold">{String(t)}</text>
          </g>
        ))}
        <text x="450" y="430" fill={C.gray} textAnchor="middle" fontSize="10">increasing extinction risk ← → safer</text>
      </g>
    ),
    branches: [
      br("uc-cb-val", "Value & Protected Areas", C.green, -60, 1, [
        sub("uc-cb-1", "Why and Where", "Value then protection.", [
          leaf("uc-cb-1a", "Values of biodiversity", "Ecological, economic, aesthetic, ethical", "services", "NEB: Give one concrete example for each value.", 1),
          leaf("uc-cb-1b", "Protected areas of Nepal", "Parks, reserves, conservation areas, Ramsar sites", "Chitwan · Sagarmatha", "CEE: Wetlands of international importance are Ramsar sites.", 2),
        ]),
      ]),
      br("uc-cb-iucn", "Threat & Status", C.red, 0, 2, [
        sub("uc-cb-2", "IUCN Categories", "Ranking risk.", [
          leaf("uc-cb-2a", "Red Data Book categories", "Extinct → least concern", "EX EN VU", "NEB: Vulnerable ≠ Endangered: EN is the more severe category.", 1),
          leaf("uc-cb-2b", "Endangered species in Nepal", "One-horned rhino, tiger, red panda, snow leopard", "protected species", "CEE: Red panda is both Nepal's national animal-ish emblem and Endangered.", 2),
        ]),
      ]),
      br("uc-cb-strat", "Conservation Strategy", C.purple, 60, 3, [
        sub("uc-cb-3", "How to Protect", "From habitat to law.", [
          leaf("uc-cb-3a", "In-situ & ex-situ", "Habitat protection and off-site backup", "parks · seed banks", "NEB: In-situ is preferred; ex-situ is a safety net.", 1),
          leaf("uc-cb-3b", "Community & legal", "Anti-poaching, awareness, community forests", "NTNC · laws", "CEE: Local participation raises long-term success.", 2),
        ]),
      ]),
    ],
  },

  "human-health-and-diseases": {
    name: "Human Health, Immunity & Disease",
    summary: "Pathogens and diseases, innate/adaptive immunity, vaccination and allergy",
    annotations: [
      { id: "pathogen", label: "Pathogens", formulaOrValue: "Malaria · dengue · TB · typhoid · AIDS", examNote: "NEB: Malaria = Plasmodium (vector female Anopheles); dengue = virus (Aedes).", labelX: 130, labelY: 90, targetX: 330, targetY: 190, controlX: 220, controlY: 140, color: C.red },
      { id: "innate", label: "Innate immunity", formulaOrValue: "Non-specific · physical + phagocytic barrier", examNote: "CEE: Innate is present at birth, fast, and non-specific.", labelX: 660, labelY: 90, targetX: 500, targetY: 190, controlX: 590, controlY: 140, color: C.green },
      { id: "adaptive", label: "Adaptive immunity", formulaOrValue: "Specific · humoral (B) + cell-mediated (T)", examNote: "NEB: B cells make antibodies; T cells kill infected cells.", labelX: 120, labelY: 360, targetX: 340, targetY: 290, controlX: 210, controlY: 350, color: C.blue },
      { id: "ag", label: "Antigen–antibody", formulaOrValue: "Ag locks onto Ab (specific shape)", examNote: "CEE: Memory cells make the secondary response faster and stronger.", labelX: 660, labelY: 360, targetX: 520, targetY: 290, controlX: 600, controlY: 350, color: C.amber },
      { id: "vacc", label: "Vaccination & allergy", formulaOrValue: "Active vs passive immunity", examNote: "NEB: Vaccines give active (memory) immunity; snake antivenom is passive. Allergy = hypersensitivity to a harmless Ag.", labelX: 430, labelY: 460, targetX: 440, targetY: 350, controlX: 435, controlY: 410, color: C.purple },
    ],
    renderSvg: () => (
      <g>
        <circle cx="330" cy="300" r="40" fill={C.red} fillOpacity="0.18" stroke={C.red} strokeWidth="2.5" />
        <text x="330" y="305" fill="#e2e8f0" textAnchor="middle" fontSize="11" fontWeight="bold">ANTIGEN</text>
        <path d="M 450 230 C 380 230 380 300 450 300 C 520 300 520 370 450 370" fill="none" stroke={C.blue} strokeWidth="3" />
        <text x="560" y="230" fill={C.blue} fontSize="11" fontWeight="bold">ANTIBODY</text>
        <line x1="370" y1="300" x2="410" y2="270" stroke={C.amber} strokeWidth="2" strokeDasharray="4 3" />
        <text x="450" y="430" fill={C.gray} textAnchor="middle" fontSize="10">specific fit: antigen → antibody → neutralisation</text>
      </g>
    ),
    branches: [
      br("uc-hh-dis", "Diseases", C.red, -60, 1, [
        sub("uc-hh-1", "Pathogen Table", "Agent · vector · symptom.", [
          leaf("uc-hh-1a", "Malaria & dengue", "Plasmodium (Anopheles) · virus (Aedes)", "protozoan vs viral", "NEB: Malaria is caused by a protozoan, dengue by a virus.", 1),
          leaf("uc-hh-1b", "TB, typhoid, AIDS", "Bacteria · bacteria · virus", "Mycobacterium · Salmonella · HIV", "CEE: AIDS attacks T-helper cells, weakening immunity.", 2),
        ]),
      ]),
      br("uc-hh-imm", "Immunity", C.blue, 0, 2, [
        sub("uc-hh-2", "Two Lines of Defence", "Innate then adaptive.", [
          leaf("uc-hh-2a", "Innate immunity", "Non-specific barrier", "skin · mucus · phagocytes", "NEB: Fever is an innate response.", 1),
          leaf("uc-hh-2b", "Adaptive immunity", "Specific, with memory", "B (humoral) · T (cell-mediated)", "CEE: Memory cells explain why a second infection is milder.", 2),
        ]),
      ]),
      br("uc-hh-vacc", "Vaccination, Allergy", C.purple, 60, 3, [
        sub("uc-hh-3", "Training the Immune System", "Prevent and misfire.", [
          leaf("uc-hh-3a", "Active vs passive", "Own memory vs borrowed Ab", "vaccine vs antivenom", "NEB: Active is slow but lasting; passive is fast but short-lived.", 1),
          leaf("uc-hh-3b", "Allergy & autoimmune", "Overreaction or self-attack", "histamine · self-Ag", "CEE: Allergy targets a harmless antigen; autoimmunity targets self." , 2),
        ]),
      ]),
    ],
  },

  "microbes-in-human-welfare": {
    name: "Microbes in Human Welfare",
    summary: "Household products, industrial production, biocontrol, bioremediation and biogas",
    annotations: [
      { id: "house", label: "Household products", formulaOrValue: "Curd · bread · idli · cheese", examNote: "NEB: Lactobacillus makes curd; Saccharomyces (yeast) makes bread rise by CO₂.", labelX: 130, labelY: 90, targetX: 330, targetY: 190, controlX: 220, controlY: 140, color: C.green },
      { id: "ind", label: "Industrial products", formulaOrValue: "Antibiotics · alcohol · citric acid", examNote: "CEE: Penicillin from Penicillium; citric acid from Aspergillus niger.", labelX: 660, labelY: 90, targetX: 500, targetY: 190, controlX: 590, controlY: 140, color: C.blue },
      { id: "bio", label: "Biocontrol agents", formulaOrValue: "Bacillus thuringiensis · Trichoderma", examNote: "NEB: Biological control replaces chemical pesticides.", labelX: 120, labelY: 360, targetX: 340, targetY: 290, controlX: 210, controlY: 350, color: C.amber },
      { id: "rem", label: "Bioremediation", formulaOrValue: "Microbes degrade pollutants", examNote: "CEE: Oil-spill microbes and Pseudomonas for hydrocarbons.", labelX: 660, labelY: 360, targetX: 520, targetY: 290, controlX: 600, controlY: 350, color: C.red },
      { id: "biogas", label: "Biogas", formulaOrValue: "Methanogens → CH₄ + CO₂", examNote: "NEB: Methanogens are anaerobic archaea producing methane.", labelX: 430, labelY: 460, targetX: 440, targetY: 350, controlX: 435, controlY: 410, color: C.purple },
    ],
    renderSvg: () => (
      <g>
        {[[240, 250, C.green, "Household"], [450, 250, C.blue, "Industry"], [660, 250, C.amber, "Biocontrol"], [340, 360, C.red, "Remediation"], [560, 360, C.purple, "Biogas"]].map(([x, y, col, t], i) => (
          <g key={i}>
            <circle cx={x as number} cy={y as number} r="34" fill={String(col)} fillOpacity="0.13" stroke={String(col)} strokeWidth="2" />
            <text x={x as number} y={(y as number) + 4} fill="#e2e8f0" textAnchor="middle" fontSize="9" fontWeight="bold">{String(t)}</text>
          </g>
        ))}
        <text x="450" y="170" fill={C.gray} textAnchor="middle" fontSize="11" fontWeight="bold">MICROBES</text>
        <text x="450" y="440" fill={C.gray} textAnchor="middle" fontSize="10">one cell, many uses</text>
      </g>
    ),
    branches: [
      br("uc-mw-use", "Uses of Microbes", C.blue, -60, 1, [
        sub("uc-mw-1", "Home & Industry", "From curd to antibiotics.", [
          leaf("uc-mw-1a", "Household", "Curd, bread, cheese, idli", "Lactobacillus · yeast", "NEB: Yeast respires CO₂ to raise dough.", 1),
          leaf("uc-mw-1b", "Industrial", "Antibiotics, alcohol, citric acid", "Penicillium · Aspergillus", "CEE: Industrial fermentation is done in large bioreactors.", 2),
        ]),
      ]),
      br("uc-mw-bio", "Biocontrol & Bioremediation", C.amber, 0, 2, [
        sub("uc-mw-2", "Microbes as Tools", "Fight pests, clean waste.", [
          leaf("uc-mw-2a", "Biocontrol", "Replace chemical pesticides", "Bt · Trichoderma", "NEB: Bacillus thuringiensis kills specific insect larvae.", 1),
          leaf("uc-mw-2b", "Bioremediation", "Break down pollutants", "oil-degrading bacteria", "CEE: Pseudomonas is the classic hydrocarbon degrader.", 2),
        ]),
      ]),
      br("uc-mw-gas", "Biogas & Fermentation", C.purple, 60, 3, [
        sub("uc-mw-3", "Energy from Microbes", "Waste to fuel.", [
          leaf("uc-mw-3a", "Biogas plant", "Methanogens digest slurry", "CH₄ + CO₂", "NEB: Methanogens are anaerobic archaea.", 1),
          leaf("uc-mw-3b", "Alcohol fermentation", "Yeast turns sugar to ethanol", "C₆H₁₂O₆ → 2C₂H₅OH + 2CO₂", "CEE: Different microbes give different end products.", 2),
        ]),
      ]),
    ],
  },

  "strategies-for-food-production": {
    name: "Strategies for Food Production",
    summary: "Plant breeding, animal husbandry and biofertilizers for sustainable agriculture",
    annotations: [
      { id: "breed", label: "Plant breeding", formulaOrValue: "Selection · hybridisation · mutation", examNote: "NEB: Hybridisation combines desirable traits; mutation adds new variation.", labelX: 130, labelY: 90, targetX: 330, targetY: 190, controlX: 220, controlY: 140, color: C.green },
      { id: "husb", label: "Animal husbandry", formulaOrValue: "Breeds · feeding · disease control", examNote: "CEE: Breeds are chosen for milk, meat, eggs or draught; disease control is part of management.", labelX: 660, labelY: 90, targetX: 500, targetY: 190, controlX: 590, controlY: 140, color: C.blue },
      { id: "fert", label: "Biofertilizers", formulaOrValue: "Rhizobium · Azotobacter · Mycorrhiza", examNote: "NEB: Biofertilizers fix N or solubilise P without chemical pollution.", labelX: 120, labelY: 360, targetX: 340, targetY: 290, controlX: 210, controlY: 350, color: C.amber },
      { id: "scp", label: "Single-cell protein", formulaOrValue: "Protein from microbes (SCP)", examNote: "CEE: Spirulina and yeast are used as SCP feed.", labelX: 660, labelY: 360, targetX: 520, targetY: 290, controlX: 600, controlY: 350, color: C.red },
      { id: "sustain", label: "Sustainable agriculture", formulaOrValue: "Organic · integrated · crop rotation", examNote: "NEB: Sustainability balances yield, soil health and the environment.", labelX: 430, labelY: 460, targetX: 440, targetY: 350, controlX: 435, controlY: 410, color: C.purple },
    ],
    renderSvg: () => (
      <g>
        <circle cx="450" cy="270" r="80" fill={C.green} fillOpacity="0.08" stroke={C.green} strokeWidth="2.5" />
        <text x="450" y="265" fill="#e2e8f0" textAnchor="middle" fontSize="12" fontWeight="bold">FOOD</text>
        <text x="450" y="283" fill={C.gray} textAnchor="middle" fontSize="9">production</text>
        {[[320, 190, C.green, "Plants"], [580, 190, C.blue, "Animals"], [320, 350, C.amber, "Fertilizers"], [580, 350, C.purple, "Sustainability"]].map(([x, y, col, t], i) => (
          <g key={i}>
            <line x1="450" y1="270" x2={x as number} y2={y as number} stroke={String(col)} strokeWidth="1.8" strokeDasharray="4 3" />
            <rect x={(x as number) - 40} y={(y as number) - 14} width="80" height="28" rx="7" fill={String(col)} fillOpacity="0.12" stroke={String(col)} strokeWidth="1.8" />
            <text x={x as number} y={(y as number) + 4} fill="#e2e8f0" textAnchor="middle" fontSize="9" fontWeight="bold">{String(t)}</text>
          </g>
        ))}
      </g>
    ),
    branches: [
      br("uc-fp-breed", "Plant Breeding", C.green, -60, 1, [
        sub("uc-fp-1", "Improving Crops", "Select and cross.", [
          leaf("uc-fp-1a", "Methods", "Selection, hybridisation, mutation, polyploidy", "cross · mutant · 4n", "NEB: Hybridisation produces new combinations; mutation adds new alleles.", 1),
          leaf("uc-fp-1b", "Objectives", "Yield, disease resistance, quality", "traits", "CEE: Rust-resistant wheat is a classic success." , 2),
        ]),
      ]),
      br("uc-fp-husb", "Animal Husbandry", C.blue, 0, 2, [
        sub("uc-fp-2", "Managing Animals", "Breed, feed, protect.", [
          leaf("uc-fp-2a", "Breeds", "Cattle, buffalo, poultry, fish", "milk · meat · eggs", "NEB: Choose a breed for the product you want.", 1),
          leaf("uc-fp-2b", "Management", "Feeding, hygiene, disease control", "vaccination", "CEE: Nutrition and sanitation drive yield and health.", 2),
        ]),
      ]),
      br("uc-fp-sust", "Biofertilizers & Sustainability", C.purple, 60, 3, [
        sub("uc-fp-3", "Feeding Soil, Not Just Plants", "Biological inputs.", [
          leaf("uc-fp-3a", "Biofertilizers", "N-fixers, P-solubilizers, mycorrhiza", "Rhizobium · Azotobacter", "NEB: They reduce chemical fertiliser use.", 1),
          leaf("uc-fp-3b", "Sustainable practices", "Rotation, composting, integrated pest management", "organic", "CEE: Sustainability protects soil and water for the long term.", 2),
        ]),
      ]),
    ],
  },

  "kinematics": {
    name: "Kinematics: Motion in a Straight Line & Plane",
    summary: "Equations of motion, graphs, projectile motion and relative velocity",
    annotations: [
      { id: "eq", label: "Equations of motion", formulaOrValue: "v = u + at · s = ut + ½at² · v² = u² + 2as", examNote: "NEB: Valid ONLY for uniform acceleration; list them and state the condition.", labelX: 130, labelY: 90, targetX: 330, targetY: 190, controlX: 220, controlY: 140, color: C.blue },
      { id: "graph", label: "v–t graph", formulaOrValue: "slope = a · area = displacement", examNote: "CEE: The area under v–t is the distance; the slope is the acceleration.", labelX: 660, labelY: 90, targetX: 500, targetY: 190, controlX: 590, controlY: 140, color: C.green },
      { id: "proj", label: "Projectile", formulaOrValue: "R = u²sin2θ/g · H = u²sin²θ/2g · T = 2usinθ/g", examNote: "NEB: Maximum range at θ = 45°; horizontal and vertical motions are independent.", labelX: 120, labelY: 360, targetX: 340, targetY: 290, controlX: 210, controlY: 350, color: C.amber },
      { id: "rel", label: "Relative velocity", formulaOrValue: "v(AB) = v(A) − v(B)", examNote: "CEE: For rain and a moving man, use vector subtraction, not addition.", labelX: 660, labelY: 360, targetX: 520, targetY: 290, controlX: 600, controlY: 350, color: C.purple },
      { id: "sign", label: "Sign convention", formulaOrValue: "Choose a positive direction; upward usually +", examNote: "NEB: g = −9.8 m/s² if up is positive; the sign is the most common source of wrong answers.", labelX: 430, labelY: 460, targetX: 440, targetY: 350, controlX: 435, controlY: 410, color: C.red },
    ],
    renderSvg: () => (
      <g>
        <line x1="120" y1="400" x2="800" y2="400" stroke={C.gray} strokeWidth="2" />
        <path d="M 180 400 Q 450 140 720 400" fill="none" stroke={C.amber} strokeWidth="3" />
        {[260, 360, 460, 560, 660].map((x, i) => (
          <circle key={i} cx={x} cy={[300, 232, 205, 232, 300][i]} r="7" fill={C.amber} />
        ))}
        <line x1="180" y1="400" x2="250" y2="345" stroke={C.red} strokeWidth="2.5" markerEnd="url(#arrow-red)" />
        <text x="230" y="360" fill={C.red} fontSize="11" fontWeight="bold">u</text>
        <line x1="450" y1="205" x2="450" y2="150" stroke={C.blue} strokeWidth="2" strokeDasharray="4 3" />
        <text x="460" y="165" fill={C.blue} fontSize="10">H</text>
        <line x1="180" y1="420" x2="720" y2="420" stroke={C.green} strokeWidth="2" markerEnd="url(#arrow)" markerStart="url(#arrow)" />
        <text x="450" y="440" fill={C.green} textAnchor="middle" fontSize="10" fontWeight="bold">R (range)</text>
        <text x="450" y="180" fill={C.gray} textAnchor="middle" fontSize="10">parabolic path: x = u·cosθ·t, y = u·sinθ·t − ½gt²</text>
      </g>
    ),
    branches: [
      br("uc-kin-1d", "Motion in a Straight Line", C.blue, -60, 1, [
        sub("uc-kin-1", "Uniformly Accelerated Motion", "Three equations, one condition.", [
          leaf("uc-kin-1a", "The three equations", "Velocity, displacement, velocity-displacement", "v = u + at · s = ut + ½at² · v² = u² + 2as", "NEB: State that they hold only for constant acceleration, then substitute with signs.", 1),
          leaf("uc-kin-1b", "Graphs", "x–t, v–t and a–t interpretations", "slope v–t = a · area v–t = s", "CEE: In the v–t graph, the slope gives acceleration and the area gives distance travelled.", 2),
        ]),
      ]),
      br("uc-kin-proj", "Projectile Motion", C.amber, 0, 2, [
        sub("uc-kin-2", "Two Independent Motions", "Horizontal uniform, vertical accelerated.", [
          leaf("uc-kin-2a", "Time, height, range", "Derived from the two components", "T = 2usinθ/g · H = u²sin²θ/2g · R = u²sin2θ/g", "NEB: Define projectile motion, then derive R = u²sin2θ/g and note it is maximum at 45°.", 1),
          leaf("uc-kin-2b", "Independence of components", "Horizontal motion doesn't affect fall time", "same fall time for dropped and fired ball", "CEE: A ball fired horizontally and one dropped reach the ground together — vertical motion alone decides the time.", 2),
        ]),
      ]),
      br("uc-kin-rel", "Relative Velocity", C.purple, 60, 3, [
        sub("uc-kin-3", "Changing the Frame", "Vector subtraction of velocities.", [
          leaf("uc-kin-3a", "Relative velocity", "Velocity of A as seen from B", "v(AB) = v(A) − v(B)", "NEB: For a man walking in rain, the apparent direction uses v(rain) − v(man), not their sum.", 1),
          leaf("uc-kin-3b", "River crossing", "Shortest time vs shortest path", "t(min) = d/v(boat) · 0 drift when aimed upstream", "CEE: To cross straight across, aim upstream so the current cancels the sideways component.", 2),
        ]),
      ]),
    ],
  },

  "dynamics": {
    name: "Dynamics: Newton's Laws & Momentum",
    summary: "Newton's three laws, friction, linear momentum and collisions",
    annotations: [
      { id: "n1", label: "First law (inertia)", formulaOrValue: "No net force → no change in velocity", examNote: "NEB: It defines force qualitatively and implies the inertial frame.", labelX: 130, labelY: 90, targetX: 330, targetY: 190, controlX: 220, controlY: 140, color: C.blue },
      { id: "n2", label: "Second law", formulaOrValue: "F = ma = dp/dt", examNote: "CEE: The second law is really about rate of change of momentum, so it covers variable mass too.", labelX: 660, labelY: 90, targetX: 500, targetY: 190, controlX: 590, controlY: 140, color: C.green },
      { id: "n3", label: "Third law", formulaOrValue: "Action = −Reaction (on different bodies)", examNote: "NEB: The pair acts on DIFFERENT bodies, so they never cancel on one body.", labelX: 120, labelY: 360, targetX: 340, targetY: 290, controlX: 210, controlY: 350, color: C.amber },
      { id: "fric", label: "Friction", formulaOrValue: "f ≤ μN · limiting friction f(max) = μN", examNote: "CEE: Static friction adjusts to the applied force up to μN, then kinetic friction takes over.", labelX: 660, labelY: 360, targetX: 520, targetY: 290, controlX: 600, controlY: 350, color: C.red },
      { id: "mom", label: "Momentum & collision", formulaOrValue: "p = mv · elastic: e = 1 · inelastic: e = 0", examNote: "NEB: Momentum is conserved in ALL collisions; kinetic energy only in elastic ones.", labelX: 430, labelY: 460, targetX: 440, targetY: 350, controlX: 435, controlY: 410, color: C.purple },
    ],
    renderSvg: () => (
      <g>
        <line x1="150" y1="350" x2="750" y2="350" stroke={C.gray} strokeWidth="2" />
        <rect x="350" y="290" width="120" height="60" rx="6" fill={C.blue} fillOpacity="0.15" stroke={C.blue} strokeWidth="2.5" />
        <text x="410" y="325" fill="#e2e8f0" textAnchor="middle" fontSize="12" fontWeight="bold">m</text>
        <line x1="470" y1="320" x2="600" y2="320" stroke={C.green} strokeWidth="3" markerEnd="url(#arrow-emerald)" />
        <text x="560" y="308" fill={C.green} fontSize="11" fontWeight="bold">F = ma</text>
        <line x1="350" y1="320" x2="230" y2="320" stroke={C.red} strokeWidth="2.5" markerEnd="url(#arrow-red)" />
        <text x="250" y="308" fill={C.red} fontSize="10" fontWeight="bold">f (friction)</text>
        <line x1="410" y1="350" x2="410" y2="395" stroke={C.purple} strokeWidth="2.5" markerEnd="url(#arrow-purple)" />
        <text x="420" y="390" fill={C.purple} fontSize="10">mg</text>
        <line x1="410" y1="350" x2="410" y2="300" stroke={C.amber} strokeWidth="2.5" markerEnd="url(#arrow-amber)" />
        <text x="420" y="303" fill={C.amber} fontSize="10">N</text>
      </g>
    ),
    branches: [
      br("uc-dyn-laws", "Newton's Laws", C.blue, -60, 1, [
        sub("uc-dyn-1", "The Three Laws", "Statement and significance.", [
          leaf("uc-dyn-1a", "First law", "Law of inertia", "F(net) = 0 → v constant", "NEB: State the law, then give one example (passenger jerking forward when a bus stops).", 1),
          leaf("uc-dyn-1b", "Second law", "F = dp/dt", "F = ma for constant mass", "CEE: Derive F = ma from F = dp/dt when m is constant.", 2),
          leaf("uc-dyn-1c", "Third law", "Equal and opposite pair", "F(AB) = −F(BA)", "NEB: Explain why action-reaction do not cancel: they act on different bodies.", 3),
        ]),
      ]),
      br("uc-dyn-fric", "Friction", C.red, 0, 2, [
        sub("uc-dyn-2", "Types and Laws", "Static, kinetic, limiting.", [
          leaf("uc-dyn-2a", "Types", "Static adjusts; kinetic is constant", "f(s) ≤ μs·N · f(k) = μk·N", "NEB: Define limiting friction and state its three laws.", 1),
          leaf("uc-dyn-2b", "Angle of friction & repose", "tanθ = μ", "θ(repose): slide angle", "CEE: At the angle of repose, mg·sinθ = μ·mg·cosθ, so tanθ = μ.", 2),
        ]),
      ]),
      br("uc-dyn-mom", "Momentum & Collisions", C.purple, 60, 3, [
        sub("uc-dyn-3", "Conservation", "Before = after.", [
          leaf("uc-dyn-3a", "Momentum", "No external force → total p constant", "m₁u₁ + m₂u₂ = m₁v₁ + m₂v₂", "NEB: State the principle, then apply it to one collision.", 1),
          leaf("uc-dyn-3b", "Elastic vs inelastic", "KE conserved or not", "e = 1 vs e = 0", "CEE: In perfectly inelastic collision they stick and KE loss is maximum.", 2),
        ]),
      ]),
    ],
  },

  "circular-motion": {
    name: "Circular Motion: Angular Kinematics & Dynamics",
    summary: "Angular displacement-velocity-acceleration, centripetal force, banking and conical pendulum",
    annotations: [
      { id: "ang", label: "Angular quantities", formulaOrValue: "θ, ω = dθ/dt, α = dω/dt · v = ωr · a = αr", examNote: "NEB: Angular quantities are shared by every point on a rotating body; linear ones depend on r.", labelX: 130, labelY: 90, targetX: 330, targetY: 190, controlX: 220, controlY: 140, color: C.blue },
      { id: "cent", label: "Centripetal acceleration", formulaOrValue: "a = v²/r = ω²r, directed to the centre", examNote: "CEE: It changes direction, not speed; so work done by centripetal force is zero.", labelX: 660, labelY: 90, targetX: 500, targetY: 190, controlX: 590, controlY: 140, color: C.green },
      { id: "bank", label: "Banking of road", formulaOrValue: "tanθ = v²/(rg) (with friction: extra μ terms)", examNote: "NEB: Derive tanθ = v²/rg for a frictionless banked road.", labelX: 120, labelY: 360, targetX: 340, targetY: 290, controlX: 210, controlY: 350, color: C.amber },
      { id: "con", label: "Conical pendulum", formulaOrValue: "T = 2π√(Lcosθ/g) · h = Lcosθ", examNote: "CEE: The period depends on the vertical height h, not on θ alone.", labelX: 660, labelY: 360, targetX: 520, targetY: 290, controlX: 600, controlY: 350, color: C.purple },
      { id: "vert", label: "Vertical circle", formulaOrValue: "At top: v(min) = √(gr) for the string to stay taut", examNote: "NEB: At the top both mg and tension act downward, so T is minimum there.", labelX: 430, labelY: 460, targetX: 440, targetY: 350, controlX: 435, controlY: 410, color: C.red },
    ],
    renderSvg: () => (
      <g>
        <circle cx="450" cy="280" r="150" fill="none" stroke={C.slate} strokeWidth="2" strokeDasharray="6 4" />
        <circle cx="450" cy="280" r="8" fill={C.gray} />
        <circle cx="600" cy="280" r="16" fill={C.blue} fillOpacity="0.3" stroke={C.blue} strokeWidth="2.5" />
        <line x1="600" y1="280" x2="480" y2="280" stroke={C.green} strokeWidth="2.5" markerEnd="url(#arrow-emerald)" />
        <text x="530" y="270" fill={C.green} fontSize="11" fontWeight="bold">Fc = mv²/r</text>
        <line x1="600" y1="280" x2="600" y2="200" stroke={C.red} strokeWidth="2.5" markerEnd="url(#arrow-red)" />
        <text x="610" y="210" fill={C.red} fontSize="11" fontWeight="bold">v</text>
        <text x="450" y="460" fill={C.gray} textAnchor="middle" fontSize="10">v ⊥ Fc: the force turns the motion, it does no work</text>
      </g>
    ),
    branches: [
      br("uc-cm-kine", "Angular Kinematics", C.blue, -60, 1, [
        sub("uc-cm-1", "Rotation Described", "Angles, not distances.", [
          leaf("uc-cm-1a", "Angular quantities", "θ, ω, α", "v = ωr · a(t) = αr", "NEB: Define angular displacement, velocity and acceleration, then relate them to linear quantities.", 1),
          leaf("uc-cm-1b", "Equations", "Same form as linear motion", "ω = ω₀ + αt", "CEE: Rotational equations mirror v = u + at for constant α.", 2),
          leaf("uc-cm-1c", "Radians & revolutions", "One revolution = 2π rad", "ω = 2π/T = 2πf", "NEB: Convert rpm to rad/s before using v = ωr.", 3),
        ]),
      ]),
      br("uc-cm-force", "Centripetal Force", C.green, 0, 2, [
        sub("uc-cm-2", "The Force That Turns", "Toward the centre.", [
          leaf("uc-cm-2a", "Centripetal force & acceleration", "F = mv²/r = mω²r", "a = v²/r", "NEB: Show that centripetal force does zero work because it is perpendicular to velocity.", 1),
          leaf("uc-cm-2b", "Centrifugal force", "Pseudo-force in the rotating frame", "−mv²/r", "CEE: It exists only in a rotating (non-inertial) frame; the real force is centripetal.", 2),
        ]),
      ]),
      br("uc-cm-app", "Applications", C.purple, 60, 3, [
        sub("uc-cm-3", "Banking, Pendulum, Loop", "Where the formula is used.", [
          leaf("uc-cm-3a", "Banked road", "Tilt provides the centripetal component", "tanθ = v²/rg", "NEB: Derive the banking angle for a frictionless road.", 1),
          leaf("uc-cm-3b", "Conical pendulum & vertical circle", "Height h controls period; top needs √(gr)", "T = 2π√(h/g)", "CEE: In the vertical circle, the string tension is minimum at the top and maximum at the bottom.", 2),
        ]),
      ]),
    ],
  },

  "gravitation": {
    name: "Gravitation: Newton's Law & Variation of g",
    summary: "Universal law of gravitation, variation of g with height/depth/rotation, and satellite orbital speed",
    annotations: [
      { id: "law", label: "Newton's law of gravitation", formulaOrValue: "F = Gm₁m₂/r² · G = 6.67×10⁻¹¹ N·m²/kg²", examNote: "NEB: State the law, then explain that G is universal while g depends on location.", labelX: 130, labelY: 90, targetX: 330, targetY: 190, controlX: 220, controlY: 140, color: C.blue },
      { id: "gvar", label: "Variation of g", formulaOrValue: "height: g' = g(1 − 2h/R) · depth: g' = g(1 − d/R)", examNote: "CEE: At depth d = R, g = 0; at height h = R, g = g/4.", labelX: 660, labelY: 90, targetX: 500, targetY: 190, controlX: 590, controlY: 140, color: C.green },
      { id: "kepler", label: "Kepler's laws", formulaOrValue: "T² ∝ r³ (third law)", examNote: "NEB: Explain that a larger orbit has a longer period, then state T² ∝ r³.", labelX: 120, labelY: 360, targetX: 340, targetY: 290, controlX: 210, controlY: 350, color: C.amber },
      { id: "orbit", label: "Orbital velocity", formulaOrValue: "v(orbit) = √(GM/r) · v(escape) = √(2GM/R) = √2·v(orbit)", examNote: "CEE: Escape speed is √2 times orbital speed at the same radius.", labelX: 660, labelY: 360, targetX: 520, targetY: 290, controlX: 600, controlY: 350, color: C.purple },
      { id: "geo", label: "Geostationary satellite", formulaOrValue: "T = 24 h · orbits over the equator", examNote: "NEB: Must be equatorial (not polar), with period equal to Earth's rotation, to appear stationary.", labelX: 430, labelY: 460, targetX: 440, targetY: 350, controlX: 435, controlY: 410, color: C.red },
    ],
    renderSvg: () => (
      <g>
        <circle cx="300" cy="280" r="90" fill={C.blue} fillOpacity="0.15" stroke={C.blue} strokeWidth="2.5" />
        <text x="300" y="285" fill="#e2e8f0" textAnchor="middle" fontSize="12" fontWeight="bold">M (Earth)</text>
        <ellipse cx="300" cy="280" rx="220" ry="160" fill="none" stroke={C.slate} strokeWidth="1.5" strokeDasharray="6 4" />
        <circle cx="500" cy="195" r="10" fill={C.amber} stroke={C.amber} strokeWidth="2" />
        <text x="515" y="190" fill={C.amber} fontSize="10">m</text>
        <line x1="500" y1="195" x2="376" y2="250" stroke={C.red} strokeWidth="2" markerEnd="url(#arrow-red)" />
        <text x="410" y="240" fill={C.red} fontSize="10" fontWeight="bold">F ∝ 1/r²</text>
        <line x1="500" y1="195" x2="560" y2="150" stroke={C.green} strokeWidth="2" markerEnd="url(#arrow-emerald)" />
        <text x="545" y="140" fill={C.green} fontSize="10">v</text>
      </g>
    ),
    branches: [
      br("uc-grav-law", "Universal Law", C.blue, -60, 1, [
        sub("uc-grav-1", "F = Gm₁m₂/r²", "Inverse square.", [
          leaf("uc-grav-1a", "Statement & significance", "Attractive, mutual, universal", "F = Gm₁m₂/r²", "NEB: State the law, give the SI unit of G, and note it applies to point masses / spheres.", 1),
          leaf("uc-grav-1b", "g from G", "Weight at the surface", "g = GM/R²", "CEE: Derive g = GM/R², then explain why g differs from G.", 2),
        ]),
      ]),
      br("uc-grav-g", "Variation of g", C.green, 0, 2, [
        sub("uc-grav-2", "Height, Depth, Rotation", "Where g is smaller.", [
          leaf("uc-grav-2a", "With height & depth", "g falls with both", "g' = g(1 − 2h/R) · g' = g(1 − d/R)", "NEB: Derive each, then say which falls faster with the same distance (height).", 1),
          leaf("uc-grav-2b", "With rotation", "Equator vs poles", "g' = g − ω²Rcos²λ", "CEE: g is least at the equator (maximum centrifugal effect) and maximum at the poles.", 2),
        ]),
      ]),
      br("uc-grav-sat", "Satellites", C.purple, 60, 3, [
        sub("uc-grav-3", "Orbits & Escape", "Staying up or leaving.", [
          leaf("uc-grav-3a", "Orbital & escape velocity", "Circular orbit vs liberating", "v = √(GM/r) · v(e) = √(2GM/R)", "NEB: Define escape velocity and derive v(e) = √(2gR).", 1),
          leaf("uc-grav-3b", "Geostationary", "Stationary over one point", "T = 24 h, equatorial", "CEE: List the two conditions: equatorial plane and 24-hour period.", 2),
          leaf("uc-grav-3c", "Weightlessness", "Free fall: apparent weight zero", "N = m(g − a), a = g", "NEB: An astronaut in orbit is not 'outside gravity': both fall together, so the normal reaction is zero.", 3),
        ]),
      ]),
    ],
  },

  "elasticity": {
    name: "Elasticity: Stress, Strain & Elastic Moduli",
    summary: "Hooke's law, stress-strain curve, Young's modulus, bulk and shear moduli, Poisson's ratio",
    annotations: [
      { id: "hooke", label: "Hooke's law", formulaOrValue: "stress ∝ strain (within elastic limit)", examNote: "NEB: State the law with the elastic-limit condition; the constant is the modulus.", labelX: 130, labelY: 90, targetX: 330, targetY: 190, controlX: 220, controlY: 140, color: C.blue },
      { id: "curve", label: "Stress–strain curve", formulaOrValue: "proportional → elastic limit → yield → breaking", examNote: "CEE: The proportional limit is where the line stops being straight; the elastic limit is where permanent deformation starts.", labelX: 660, labelY: 90, targetX: 500, targetY: 190, controlX: 590, controlY: 140, color: C.green },
      { id: "young", label: "Young's modulus", formulaOrValue: "Y = (F/A)/(ΔL/L) = FL/(AΔL)", examNote: "NEB: Only for solids; derive the elongation formula ΔL = FL/AY.", labelX: 120, labelY: 360, targetX: 340, targetY: 290, controlX: 210, controlY: 350, color: C.amber },
      { id: "bulk", label: "Bulk & shear", formulaOrValue: "K = −P/(ΔV/V) · η = F/(A·φ)", examNote: "CEE: Bulk modulus uses pressure and volume; shear uses tangential force over area.", labelX: 660, labelY: 360, targetX: 520, targetY: 290, controlX: 600, controlY: 350, color: C.purple },
      { id: "pois", label: "Poisson's ratio", formulaOrValue: "σ = −(lateral strain)/(longitudinal strain)", examNote: "NEB: Practically 0 to 0.5; it is negative because length ↑ while width ↓.", labelX: 430, labelY: 460, targetX: 440, targetY: 350, controlX: 435, controlY: 410, color: C.red },
    ],
    renderSvg: () => (
      <g>
        <line x1="120" y1="420" x2="700" y2="420" stroke={C.gray} strokeWidth="2" />
        <line x1="120" y1="420" x2="120" y2="140" stroke={C.gray} strokeWidth="2" />
        <path d="M 120 420 L 280 300 L 360 270 Q 430 240 470 260 Q 520 290 560 380" fill="none" stroke={C.blue} strokeWidth="3" />
        <circle cx="280" cy="300" r="5" fill={C.green} />
        <text x="290" y="295" fill={C.green} fontSize="9">proportional limit</text>
        <circle cx="360" cy="270" r="5" fill={C.amber} />
        <text x="370" y="262" fill={C.amber} fontSize="9">elastic limit</text>
        <circle cx="560" cy="380" r="5" fill={C.red} />
        <text x="568" y="392" fill={C.red} fontSize="9">breaking point</text>
        <text x="400" y="450" fill={C.gray} textAnchor="middle" fontSize="10">strain →</text>
        <text x="100" y="280" fill={C.gray} fontSize="10" transform="rotate(-90 100 280)" textAnchor="middle">stress</text>
      </g>
    ),
    branches: [
      br("uc-ela-basics", "Stress, Strain & Hooke", C.blue, -60, 1, [
        sub("uc-ela-1", "The Definitions", "Normalise force and deformation.", [
          leaf("uc-ela-1a", "Stress & strain", "F/A and ΔL/L", "σ = F/A · ε = ΔL/L", "NEB: Define each with its unit (N/m² and dimensionless), then state Hooke's law within the elastic limit.", 1),
          leaf("uc-ela-1b", "Types", "Longitudinal, volume, shear", "tensile · compressive · shear", "CEE: Shear strain is the angle φ, not a length ratio.", 2),
        ]),
      ]),
      br("uc-ela-moduli", "Elastic Moduli", C.green, 0, 2, [
        sub("uc-ela-2", "Y, K, η", "Three moduli, three deformations.", [
          leaf("uc-ela-2a", "Young's modulus", "Length change of a wire", "Y = FL/(AΔL)", "NEB: Derive ΔL = FL/(AY) and give one application (measuring Y by Searle's apparatus).", 1),
          leaf("uc-ela-2b", "Bulk & shear modulus", "Volume and shape change", "K = −P/(ΔV/V)", "CEE: For liquids and gases only K applies; solids have all three.", 2),
        ]),
      ]),
      br("uc-ela-curve", "Stress–Strain Behaviour", C.amber, 60, 3, [
        sub("uc-ela-3", "Reading the Curve", "Limits and failure.", [
          leaf("uc-ela-3a", "Key points", "Proportional, elastic, yield, fracture", "ductile vs brittle", "NEB: Mark the points on the curve and explain ductile vs brittle materials.", 1),
          leaf("uc-ela-3b", "Poisson's ratio", "Lateral vs longitudinal strain", "σ = −ε(lat)/ε(long)", "CEE: Rubber can have σ near 0.5; steel is near 0.3.", 2),
          leaf("uc-ela-3c", "Elastic fatigue & hysteresis", "Repeated stress weakens; energy is lost per cycle", "elastic hysteresis loop", "NEB: Hysteresis loss is why rubber heats on repeated stretching.", 3),
        ]),
      ]),
    ],
  },

  "heat-and-temperature": {
    name: "Heat, Temperature & Thermal Energy",
    summary: "Distinguishing heat from temperature, thermal equilibrium, thermometers and the molecular picture",
    annotations: [
      { id: "heat", label: "Heat (Q)", formulaOrValue: "Energy transferred due to ΔT · unit J", examNote: "NEB: Heat is energy in transit, not a quantity 'contained' in a body.", labelX: 130, labelY: 90, targetX: 330, targetY: 190, controlX: 220, controlY: 140, color: C.red },
      { id: "temp", label: "Temperature (T)", formulaOrValue: "Measure of average KE · K", examNote: "CEE: Temperature is a state variable; heat is a process quantity.", labelX: 660, labelY: 90, targetX: 500, targetY: 190, controlX: 590, controlY: 140, color: C.blue },
      { id: "eq", label: "Thermal equilibrium", formulaOrValue: "No net heat flow when T equal", examNote: "NEB: The zeroth law defines temperature: A=B and B=C in equilibrium → A=C.", labelX: 120, labelY: 360, targetX: 340, targetY: 290, controlX: 210, controlY: 350, color: C.green },
      { id: "thermo", label: "Thermometers", formulaOrValue: "C/100 = (F−32)/180 = (K−273)/100", examNote: "CEE: −40° is the one temperature where °C and °F agree.", labelX: 660, labelY: 360, targetX: 520, targetY: 290, controlX: 600, controlY: 350, color: C.amber },
      { id: "mol", label: "Molecular picture", formulaOrValue: "KE(avg) ∝ T (kelvin)", examNote: "NEB: Absolute zero is where molecular KE would be minimum, not where molecules stop existing.", labelX: 430, labelY: 460, targetX: 440, targetY: 350, controlX: 435, controlY: 410, color: C.purple },
    ],
    renderSvg: () => (
      <g>
        <rect x="230" y="230" width="200" height="140" rx="10" fill={C.red} fillOpacity="0.1" stroke={C.red} strokeWidth="2.5" />
        <text x="330" y="290" fill="#e2e8f0" textAnchor="middle" fontSize="13" fontWeight="bold">HOT</text>
        <text x="330" y="312" fill={C.gray} textAnchor="middle" fontSize="10">T₁, high KE</text>
        <rect x="470" y="230" width="200" height="140" rx="10" fill={C.blue} fillOpacity="0.1" stroke={C.blue} strokeWidth="2.5" />
        <text x="570" y="290" fill="#e2e8f0" textAnchor="middle" fontSize="13" fontWeight="bold">COLD</text>
        <text x="570" y="312" fill={C.gray} textAnchor="middle" fontSize="10">T₂, low KE</text>
        <line x1="430" y1="300" x2="470" y2="300" stroke={C.amber} strokeWidth="3" markerEnd="url(#arrow-amber)" />
        <text x="450" y="200" fill={C.amber} textAnchor="middle" fontSize="10">Q flows hot → cold until T₁ = T₂</text>
      </g>
    ),
    branches: [
      br("uc-htt-core", "Heat vs Temperature", C.blue, -60, 1, [
        sub("uc-htt-1", "Two Different Ideas", "Energy vs average KE.", [
          leaf("uc-htt-1a", "Heat is energy transferred", "Depends on mass and material", "Q = mcΔT", "NEB: A cup of boiling water and a bucket of warm water can have the same temperature but very different heat content.", 1),
          leaf("uc-htt-1b", "Temperature is average KE", "Intensive: independent of mass", "KE(avg) ∝ T", "CEE: Doubling the mass at the same T doubles total internal energy but not temperature.", 2),
        ]),
      ]),
      br("uc-htt-scale", "Scales & Equilibrium", C.amber, 0, 2, [
        sub("uc-htt-2", "Measuring and Balancing", "Scales and the zeroth law.", [
          leaf("uc-htt-2a", "Temperature scales", "C, F, K conversions", "C/100 = (F−32)/180", "NEB: Convert 25°C to °F (77) and K (298) showing the formula.", 1),
          leaf("uc-htt-2b", "Thermal equilibrium", "Zeroth law gives meaning to T", "T(A) = T(B)", "CEE: A thermometer works because it reaches equilibrium with the body it measures.", 2),
        ]),
      ]),
    ],
  },

  "thermal-expansion": {
    name: "Thermal Expansion of Solids, Liquids & Gases",
    summary: "Linear, superficial and cubical expansion; apparent expansion of liquids; anomalous expansion of water",
    annotations: [
      { id: "lin", label: "Linear expansion", formulaOrValue: "ΔL = L₀·α·ΔT", examNote: "NEB: α is per °C, β = 2α, γ = 3α for an isotropic solid.", labelX: 130, labelY: 90, targetX: 330, targetY: 190, controlX: 220, controlY: 140, color: C.blue },
      { id: "area", label: "Superficial expansion", formulaOrValue: "ΔA = A₀·β·ΔT (β = 2α)", examNote: "CEE: The hole in a plate expands like the material: a rivet hole gets larger on heating.", labelX: 660, labelY: 90, targetX: 500, targetY: 190, controlX: 590, controlY: 140, color: C.green },
      { id: "vol", label: "Cubical expansion", formulaOrValue: "ΔV = V₀·γ·ΔT (γ = 3α)", examNote: "NEB: Liquids expand more than solids: the container's expansion must be subtracted.", labelX: 120, labelY: 360, targetX: 340, targetY: 290, controlX: 210, controlY: 350, color: C.amber },
      { id: "app", label: "Apparent expansion", formulaOrValue: "γ(apparent) = γ(real) − γ(vessel)", examNote: "CEE: The apparent rise you see in a vessel is less than the real expansion of the liquid.", labelX: 660, labelY: 360, targetX: 520, targetY: 290, controlX: 600, controlY: 350, color: C.purple },
      { id: "water", label: "Anomalous expansion of water", formulaOrValue: "Max density at 4 °C", examNote: "NEB: Ice floats because water at 0 °C is less dense than at 4 °C; this protects aquatic life.", labelX: 430, labelY: 460, targetX: 440, targetY: 350, controlX: 435, controlY: 410, color: C.red },
    ],
    renderSvg: () => (
      <g>
        <rect x="260" y="240" width="180" height="30" rx="4" fill={C.blue} fillOpacity="0.25" stroke={C.blue} strokeWidth="2" />
        <rect x="260" y="290" width="220" height="30" rx="4" fill={C.red} fillOpacity="0.18" stroke={C.red} strokeWidth="2" strokeDasharray="5 3" />
        <text x="350" y="260" fill="#e2e8f0" textAnchor="middle" fontSize="10">L₀ at T₀</text>
        <text x="370" y="310" fill="#e2e8f0" textAnchor="middle" fontSize="10">L₀ + ΔL at T₀ + ΔT</text>
        <line x1="480" y1="290" x2="520" y2="290" stroke={C.amber} strokeWidth="2.5" markerEnd="url(#arrow-amber)" />
        <text x="545" y="295" fill={C.amber} fontSize="11" fontWeight="bold">ΔL = LαΔT</text>
      </g>
    ),
    branches: [
      br("uc-exp-kinds", "Expansion of Solids", C.blue, -60, 1, [
        sub("uc-exp-1", "Three Dimensions", "Length, area, volume.", [
          leaf("uc-exp-1a", "α, β, γ", "One, two, three-dimensional", "β = 2α · γ = 3α", "NEB: Derive β = 2α and γ = 3α from (1+αΔT)ⁿ ≈ 1 + nαΔT.", 1),
          leaf("uc-exp-1b", "Applications & problems", "Bimetallic strip, gaps in rails, sagging wires", "different α → bending", "CEE: A bimetallic strip bends toward the LOW-α metal on heating.", 2),
        ]),
      ]),
      br("uc-exp-liquid", "Liquids & Water", C.amber, 0, 2, [
        sub("uc-exp-2", "Apparent vs Real", "Container matters.", [
          leaf("uc-exp-2a", "Apparent expansion", "What the vessel shows", "γ(app) = γ(real) − γ(vessel)", "NEB: Explain why a liquid appears to rise less than it really expands.", 1),
          leaf("uc-exp-2b", "Anomalous water", "Density maximum at 4 °C", "ρ(0°C) < ρ(4°C)", "CEE: Explain why lakes freeze from the top and fish survive below.", 2),
        ]),
      ]),
    ],
  },

  "quantity-of-heat": {
    name: "Quantity of Heat & Calorimetry",
    summary: "Specific heat capacity, latent heat, the principle of calorimetry and Newton's law of cooling",
    annotations: [
      { id: "q", label: "Heat gained or lost", formulaOrValue: "Q = mcΔT", examNote: "NEB: c depends on the material; water's 4200 J/kg·K is much larger than most solids.", labelX: 130, labelY: 90, targetX: 330, targetY: 190, controlX: 220, controlY: 140, color: C.red },
      { id: "latent", label: "Latent heat", formulaOrValue: "Q = mL (no ΔT during phase change)", examNote: "CEE: L(fusion) of ice ≈ 3.34×10⁵ J/kg; L(vaporisation) of water is far larger.", labelX: 660, labelY: 90, targetX: 500, targetY: 190, controlX: 590, controlY: 140, color: C.blue },
      { id: "cal", label: "Principle of calorimetry", formulaOrValue: "Heat lost = Heat gained (isolated system)", examNote: "NEB: State the assumption: no heat exchange with the surroundings.", labelX: 120, labelY: 360, targetX: 340, targetY: 290, controlX: 210, controlY: 350, color: C.green },
      { id: "cool", label: "Newton's law of cooling", formulaOrValue: "Rate ∝ (T − T(surrounding))", examNote: "CEE: Gives exponential decay: T − T₀ ∝ e^(−kt); valid for small temperature differences.", labelX: 660, labelY: 360, targetX: 520, targetY: 290, controlX: 600, controlY: 350, color: C.purple },
      { id: "phase", label: "Change of phase", formulaOrValue: "Heating curve: flat plateaus at melting and boiling", examNote: "NEB: Temperature stays constant during a phase change because energy breaks bonds, not raises KE.", labelX: 430, labelY: 460, targetX: 440, targetY: 350, controlX: 435, controlY: 410, color: C.amber },
    ],
    renderSvg: () => (
      <g>
        <line x1="120" y1="420" x2="760" y2="420" stroke={C.gray} strokeWidth="2" />
        <line x1="120" y1="420" x2="120" y2="140" stroke={C.gray} strokeWidth="2" />
        <path d="M 120 400 L 260 300 L 380 300 L 540 190 L 660 190 L 720 140" fill="none" stroke={C.red} strokeWidth="3" />
        <text x="320" y="330" fill={C.blue} fontSize="9" textAnchor="middle">melting (ice)</text>
        <text x="600" y="220" fill={C.amber} fontSize="9" textAnchor="middle">boiling (water)</text>
        <text x="440" y="450" fill={C.gray} textAnchor="middle" fontSize="10">heat added →</text>
        <text x="100" y="290" fill={C.gray} fontSize="10" transform="rotate(-90 100 290)" textAnchor="middle">temperature</text>
      </g>
    ),
    branches: [
      br("uc-qh-q", "Heat Calculations", C.red, -60, 1, [
        sub("uc-qh-1", "Sensible vs Latent", "ΔT or no ΔT.", [
          leaf("uc-qh-1a", "Specific heat Q = mcΔT", "Energy per unit mass per degree", "c(water) = 4200 J/kg·K", "NEB: Define c and give its SI unit (J/kg·K), then compute one numerical.", 1),
          leaf("uc-qh-1b", "Latent heat Q = mL", "Change of state at constant T", "L(fusion ice) = 3.34×10⁵ J/kg", "CEE: Explain why L(vaporisation) > L(fusion) for the same substance.", 2),
        ]),
      ]),
      br("uc-qh-cal", "Calorimetry & Cooling", C.green, 0, 2, [
        sub("uc-qh-2", "Mixing and Losing Heat", "Balance and cooling.", [
          leaf("uc-qh-2a", "Principle of mixtures", "Heat lost = heat gained", "m₁c₁ΔT₁ = m₂c₂ΔT₂", "NEB: State the principle, list the assumptions and solve a mixture numerical.", 1),
          leaf("uc-qh-2b", "Newton's law of cooling", "Exponential approach to room temperature", "dT/dt = −k(T − T₀)", "CEE: Explain the flat parts of the cooling curve and the role of (T − T₀).", 2),
        ]),
      ]),
    ],
  },

  "rate-of-heat-flow": {
    name: "Rate of Heat Flow: Conduction, Convection & Radiation",
    summary: "Thermal conductivity, the modes of heat transfer, blackbody radiation and Stefan's law",
    annotations: [
      { id: "cond", label: "Conduction", formulaOrValue: "Q/t = kAΔT/L", examNote: "NEB: k is thermal conductivity (W/m·K); metals conduct by free electrons.", labelX: 130, labelY: 90, targetX: 330, targetY: 190, controlX: 220, controlY: 140, color: C.blue },
      { id: "conv", label: "Convection", formulaOrValue: "Bulk movement of heated fluid", examNote: "CEE: Needs a fluid; sea breeze and chimneys are standard examples.", labelX: 660, labelY: 90, targetX: 500, targetY: 190, controlX: 590, controlY: 140, color: C.green },
      { id: "rad", label: "Radiation", formulaOrValue: "No medium needed · all bodies above 0 K emit", examNote: "NEB: Radiation is the only mode that crosses a vacuum (the Sun → Earth).", labelX: 120, labelY: 360, targetX: 340, targetY: 290, controlX: 210, controlY: 350, color: C.amber },
      { id: "stefan", label: "Stefan–Boltzmann law", formulaOrValue: "E = σT⁴ (blackbody) · E = εσT⁴ (grey body)", examNote: "CEE: Power quadruples when T doubles: T⁴ is the key.", labelX: 660, labelY: 360, targetX: 520, targetY: 290, controlX: 600, controlY: 350, color: C.red },
      { id: "black", label: "Blackbody", formulaOrValue: "Absorbs and emits all wavelengths maximally", examNote: "NEB: Wien's law λ(max)T = constant: hotter bodies peak at shorter wavelengths.", labelX: 430, labelY: 460, targetX: 440, targetY: 350, controlX: 435, controlY: 410, color: C.purple },
    ],
    renderSvg: () => (
      <g>
        <rect x="220" y="220" width="460" height="60" rx="6" fill={C.blue} fillOpacity="0.12" stroke={C.blue} strokeWidth="2" />
        <text x="450" y="255" fill="#e2e8f0" textAnchor="middle" fontSize="11" fontWeight="bold">conduction: Q/t = kAΔT/L</text>
        <line x1="680" y1="250" x2="740" y2="250" stroke={C.amber} strokeWidth="3" markerEnd="url(#arrow-amber)" />
        <text x="680" y="200" fill={C.red} fontSize="10">hot end</text>
        <text x="200" y="200" fill={C.blue} fontSize="10">cold end</text>
        <path d="M 260 340 Q 350 310 420 340 Q 500 370 580 330" fill="none" stroke={C.green} strokeWidth="2.5" markerEnd="url(#arrow-emerald)" />
        <text x="450" y="380" fill={C.green} textAnchor="middle" fontSize="10">convection: rising warm fluid</text>
        <text x="450" y="420" fill={C.purple} textAnchor="middle" fontSize="10">radiation: E = σT⁴ (no medium needed)</text>
      </g>
    ),
    branches: [
      br("uc-rhf-modes", "Three Modes", C.blue, -60, 1, [
        sub("uc-rhf-1", "How Heat Travels", "One per mechanism.", [
          leaf("uc-rhf-1a", "Conduction", "Molecule-to-molecule in solids", "Q/t = kAΔT/L", "NEB: Define thermal conductivity and state its unit; derive the rate formula from the definition.", 1),
          leaf("uc-rhf-1b", "Convection", "Bulk fluid motion", "density difference drives flow", "CEE: Explain why convection cannot occur in solids.", 2),
        ]),
      ]),
      br("uc-rhf-rad", "Radiation", C.purple, 0, 2, [
        sub("uc-rhf-2", "Emission Without a Medium", "Stefan and Wien.", [
          leaf("uc-rhf-2a", "Stefan–Boltzmann", "Power ∝ T⁴", "E = σT⁴", "CEE: At double absolute temperature the radiated power is 16×.", 1),
          leaf("uc-rhf-2b", "Blackbody & Wien", "Peak wavelength shifts", "λ(max)T = 2.9×10⁻³ m·K", "NEB: Explain why a hot iron glows red then white: the peak moves to shorter λ.", 2),
        ]),
      ]),
    ],
  },

  "ideal-gas": {
    name: "Ideal Gas: Kinetic Theory & Equation",
    summary: "Gas laws, ideal gas equation, kinetic theory postulates and the derivation of pressure",
    annotations: [
      { id: "laws", label: "Gas laws", formulaOrValue: "Boyle: PV = const · Charles: V/T = const · Gay-Lussac: P/T = const", examNote: "NEB: Each law fixes one variable: state which one is held constant.", labelX: 130, labelY: 90, targetX: 330, targetY: 190, controlX: 220, controlY: 140, color: C.blue },
      { id: "eq", label: "Ideal gas equation", formulaOrValue: "PV = nRT · R = 8.314 J/mol·K", examNote: "CEE: Use n = m/M; R is the same for all gases, unlike k per molecule.", labelX: 660, labelY: 90, targetX: 500, targetY: 190, controlX: 590, controlY: 140, color: C.green },
      { id: "kt", label: "Kinetic theory postulates", formulaOrValue: "Random motion · elastic collisions · negligible volume", examNote: "NEB: List the postulates, then state which one real gases violate.", labelX: 120, labelY: 360, targetX: 340, targetY: 290, controlX: 210, controlY: 350, color: C.amber },
      { id: "press", label: "Pressure derivation", formulaOrValue: "P = ⅓ρc̄² = ⅓(mN/V)c̄²", examNote: "CEE: The ⅓ comes from averaging over the three axes in 3-D.", labelX: 660, labelY: 360, targetX: 520, targetY: 290, controlX: 600, controlY: 350, color: C.purple },
      { id: "ke", label: "Average KE", formulaOrValue: "KE(avg) = (3/2)kT", examNote: "NEB: KE depends only on T, not on the gas's mass: at the same T all gases share average KE.", labelX: 430, labelY: 460, targetX: 440, targetY: 350, controlX: 435, controlY: 410, color: C.red },
    ],
    renderSvg: () => (
      <g>
        <rect x="230" y="180" width="440" height="260" rx="10" fill="none" stroke={C.slate} strokeWidth="3" />
        {[[290, 240], [380, 300], [470, 220], [560, 340], [350, 390], [590, 250], [450, 370], [300, 350]].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="9" fill={[C.blue, C.green, C.amber, C.red][i % 4]} fillOpacity="0.5" />
        ))}
        <line x1="290" y1="240" x2="330" y2="215" stroke={C.gray} strokeWidth="1.5" markerEnd="url(#arrow)" />
        <text x="450" y="470" fill={C.gray} textAnchor="middle" fontSize="10">molecules collide elastically with the walls → pressure</text>
      </g>
    ),
    branches: [
      br("uc-gas-laws", "Gas Laws & Equation", C.blue, -60, 1, [
        sub("uc-gas-1", "Empirical Laws", "Combine to PV = nRT.", [
          leaf("uc-gas-1a", "Boyle, Charles, Gay-Lussac", "Each pairs two variables", "PV = k · V/T = k · P/T = k", "NEB: State each law with the constant variable, then combine them into PV = nRT.", 1),
          leaf("uc-gas-1b", "Ideal gas equation", "Combines the three laws", "PV = nRT", "CEE: Explain why R is universal but a gas's behaviour deviates from ideal at high P and low T.", 2),
        ]),
      ]),
      br("uc-gas-kt", "Kinetic Theory", C.amber, 0, 2, [
        sub("uc-gas-2", "From Molecules to Pressure", "Microscopic derivation.", [
          leaf("uc-gas-2a", "Postulates", "What the model assumes", "random · elastic · point-like", "NEB: List the postulates and identify which fails for real gases (finite volume, intermolecular forces).", 1),
          leaf("uc-gas-2b", "Pressure & KE", "P = ⅓(mN/V)c̄² and KE = (3/2)kT", "P ∝ ρc̄²", "CEE: Show that average KE depends only on absolute temperature.", 2),
        ]),
      ]),
    ],
  },

  /* ═══════════════ MATHEMATICS ═══════════════ */

  "calculus": {
    name: "Limits, Derivatives & Their Geometry",
    summary: "The limit machine, tangent slopes, maxima–minima and the derivative toolkit",
    annotations: [
      { id: "lim", label: "Limit Definition", formulaOrValue: "f′(x) = lim(h→0) [f(x+h) − f(x)]/h", examNote: "CEE: The first-principles derivative of x², sin x, eˣ are exam favourites.", labelX: 120, labelY: 90, targetX: 350, targetY: 190, controlX: 220, controlY: 130, color: C.blue },
      { id: "tang", label: "Tangent Slope", formulaOrValue: "dy/dx = gradient of the tangent line", examNote: "NEB: Normal slope = −1/(dy/dx).", labelX: 660, labelY: 90, targetX: 520, targetY: 190, controlX: 600, controlY: 130, color: C.green },
      { id: "max", label: "Maxima & Minima", formulaOrValue: "f′ = 0, then f″ < 0 max · f″ > 0 min", examNote: "CEE: Second-derivative test settles which one it is.", labelX: 120, labelY: 410, targetX: 350, targetY: 320, controlX: 220, controlY: 390, color: C.amber },
      { id: "chain", label: "Chain / Product / Quotient", formulaOrValue: "(uv)′ = u′v + uv′ · (u/v)′ = (u′v − uv′)/v²", examNote: "NEB: Chain rule inside out: d/dx f(g(x)) = f′(g)·g′.", labelX: 660, labelY: 410, targetX: 520, targetY: 320, controlX: 600, controlY: 390, color: C.red },
      { id: "cont", label: "Continuity First", formulaOrValue: "Differentiable ⟹ continuous (not conversely)", examNote: "CEE: |x| at 0 — continuous, not differentiable.", labelX: 430, labelY: 460, targetX: 440, targetY: 370, controlX: 435, controlY: 415, color: C.purple },
    ],
    renderSvg: () => (
      <g>
        <line x1="200" y1="360" x2="700" y2="360" stroke={C.gray} strokeWidth="2" />
        <line x1="200" y1="360" x2="200" y2="110" stroke={C.gray} strokeWidth="2" />
        <path d="M 220 330 Q 400 90 690 180" fill="none" stroke={C.blue} strokeWidth="3.5" />
        <line x1="380" y1="205" x2="500" y2="128" stroke={C.amber} strokeWidth="2.5" />
        <circle cx="440" cy="166" r="6" fill={C.amber} />
        <text x="512" y="122" fill={C.amber} fontSize="10.5" fontWeight="bold">tangent, slope f′</text>
      </g>
    ),
    branches: [
      br("uc-calc-lim", "Limits & Continuity", C.blue, -60, 1, [
        sub("uc-calc-1", "Approaching Values", "The engine under every derivative.", [
          leaf("uc-calc-1a", "Standard limits", "sin x/x → 1 at 0", "lim(x→0) sin x/x = 1", "CEE: (1 + 1/n)ⁿ → e is the growth twin.", 1),
          leaf("uc-calc-1b", "Continuity", "Limit = value at the point", "f(a⁻) = f(a⁺) = f(a)", "NEB: Differentiable ⟹ continuous; corners break only slope.", 2),
        ]),
      ]),
      br("uc-calc-deriv", "Derivatives & Rules", C.green, 0, 2, [
        sub("uc-calc-2", "The Differentiation Toolkit", "Product, quotient, chain.", [
          leaf("uc-calc-2a", "Product & quotient", "Two-term rule pairs", "(uv)′ = u′v + uv′", "CEE: d/dx(x ln x) = ln x + 1 — forget nothing.", 1),
          leaf("uc-calc-2b", "Chain rule", "Outside first, times inside", "dy/dx = f′(g)·g′", "NEB: e^(2x) differentiates to 2e^(2x).", 2),
        ]),
      ]),
      br("uc-calc-app", "Applications", C.amber, 60, 3, [
        sub("uc-calc-3", "Shape of a Function", "Slope, extrema, concavity.", [
          leaf("uc-calc-3a", "Monotonicity", "Rising where f′ > 0", "f′ > 0 up, f′ < 0 down", "CEE: Critical points at f′ = 0 first.", 1),
          leaf("uc-calc-3b", "Second-derivative test", "Curvature decides max/min", "f″ < 0 max · f″ > 0 min", "NEB: Inflection where f″ changes sign.", 2),
        ]),
      ]),
    ],
  },

  "trigonometry": {
    name: "Trigonometric Ratios, Identities & Equations",
    summary: "Unit-circle ratios, the identity family, compound angles and general solutions",
    annotations: [
      { id: "uc", label: "Unit Circle", formulaOrValue: "sin θ = y, cos θ = x, tan θ = y/x", examNote: "CEE: ASTC decides sign; radius 1 makes ratios coordinates.", labelX: 120, labelY: 90, targetX: 360, targetY: 200, controlX: 220, controlY: 140, color: C.blue },
      { id: "pyth", label: "Pythagorean Identities", formulaOrValue: "sin²θ + cos²θ = 1 · 1 + tan²θ = sec²θ", examNote: "NEB: Divide the first by cos²θ to generate the second.", labelX: 660, labelY: 90, targetX: 540, targetY: 200, controlX: 600, controlY: 140, color: C.green },
      { id: "comp", label: "Compound Angles", formulaOrValue: "sin(A ± B) = sinA cosB ± cosA sinB", examNote: "CEE: sin 15° = sin(45° − 30°) — the expansion classic.", labelX: 120, labelY: 400, targetX: 340, targetY: 320, controlX: 210, controlY: 380, color: C.amber },
      { id: "multiple", label: "Multiple Angles", formulaOrValue: "sin2θ = 2 sinθ cosθ · cos2θ = 1 − 2sin²θ", examNote: "NEB: cos2θ has three forms — pick by what the problem holds.", labelX: 660, labelY: 400, targetX: 540, targetY: 320, controlX: 600, controlY: 380, color: C.red },
      { id: "gen", label: "General Solutions", formulaOrValue: "sinθ = 0 → nπ · sinθ = sinα → nπ + (−1)ⁿα", examNote: "CEE: Forgetting (−1)ⁿ is the #1 mark-killer here.", labelX: 430, labelY: 460, targetX: 440, targetY: 360, controlX: 435, controlY: 410, color: C.purple },
    ],
    renderSvg: () => (
      <g>
        <circle cx="450" cy="260" r="120" fill="none" stroke={C.slate} strokeWidth="2.5" />
        <line x1="310" y1="260" x2="590" y2="260" stroke={C.gray} strokeWidth="1.6" />
        <line x1="450" y1="140" x2="450" y2="380" stroke={C.gray} strokeWidth="1.6" />
        <line x1="450" y1="260" x2="535" y2="175" stroke={C.blue} strokeWidth="3.5" markerEnd="url(#arrow-cyan)" />
        <line x1="535" y1="175" x2="535" y2="260" stroke={C.amber} strokeWidth="2" strokeDasharray="4 3" />
        <text x="545" y="255" fill={C.amber} fontSize="10">sin θ</text>
        <text x="470" y="300" fill={C.green} fontSize="10">cos θ</text>
        <text x="480" y="200" fill={C.blue} fontSize="11" fontWeight="bold">θ</text>
      </g>
    ),
    branches: [
      br("uc-trig-ratios", "Ratios & the Unit Circle", C.blue, -60, 1, [
        sub("uc-trig-1", "Six Ratios, One Circle", "Coordinates of a rotating arm.", [
          leaf("uc-trig-1a", "Primary ratios", "sin, cos, tan from the arm", "sin θ = y, cos θ = x", "CEE: Sign follows the quadrant (ASTC).", 1),
          leaf("uc-trig-1b", "Reciprocals", "cosec, sec, cot", "csc θ = 1/sin θ", "NEB: Undefined where the parent is zero.", 2),
        ]),
      ]),
      br("uc-trig-id", "Identities", C.green, 0, 2, [
        sub("uc-trig-2", "The Identity Family", "Pythagorean → compound → multiple.", [
          leaf("uc-trig-2a", "Pythagorean set", "Three square identities", "sin²+cos² = 1", "CEE: Divide by cos² to build the tan/sec pair.", 1),
          leaf("uc-trig-2b", "Compound & multiple", "sin(A±B), sin2θ, cos2θ", "sin2θ = 2 sinθ cosθ", "NEB: cos2θ = 1 − 2sin²θ = 2cos²θ − 1.", 2),
        ]),
      ]),
      br("uc-trig-eq", "Equations & Solutions", C.amber, 60, 3, [
        sub("uc-trig-3", "Solving Trig Equations", "Principal value → general family.", [
          leaf("uc-trig-3a", "Principal solutions", "One period's answers", "0 ≤ θ < 2π", "CEE: Sketch the graph to count roots.", 1),
          leaf("uc-trig-3b", "General solutions", "The (−1)ⁿ formula set", "θ = nπ + (−1)ⁿα", "NEB: n ∈ ℤ — the infinite family.", 2),
        ]),
      ]),
    ],
  },
};

/** Wrap a registry entry with its depth pack (pure — never mutates the source). */
function enrich(entry: UnitConcept, unitId: string): UnitConcept {
  const depth = MINDMAP_DEPTH[unitId];
  if (!depth) return entry;
  return { ...entry, branches: applyDepth(entry.branches, depth), depth };
}

const UNIT_SUBJECTS: Record<string, string> = {
  'physical-quantities': 'physics', vectors: 'physics', 'work-energy-and-power': 'physics',
  'dc-circuits': 'physics',
  kinematics: 'physics', dynamics: 'physics', 'circular-motion': 'physics',
  gravitation: 'physics', elasticity: 'physics',
  'heat-and-temperature': 'physics', 'thermal-expansion': 'physics', 'quantity-of-heat': 'physics',
  'rate-of-heat-flow': 'physics', 'ideal-gas': 'physics', stoichiometry: 'chemistry',
  'chemical-bonding-and-shapes-of-molecules': 'chemistry',
  'chemistry-of-non-metals': 'chemistry',
  'floral-diversity': 'biology',
  'faunal-diversity': 'biology',
  'chemistry-of-metals': 'chemistry',
  'basic-concept-of-organic-chemistry': 'chemistry',
  'environmental-issues': 'biology',
  'ecology': 'biology',
  'introduction-to-biology': 'biology',
  'introductory-microbiology': 'biology',
  'vegetation': 'biology',
  'biodiversity-and-conservation': 'biology',
  'organisms-and-environment': 'biology',
  'biota-and-environment': 'biology',
  'conservation-biology': 'biology',
  'human-health-and-diseases': 'biology',
  'microbes-in-human-welfare': 'biology',
  'strategies-for-food-production': 'biology',
  'biomolecules-and-cell-biology': 'biology', 'heredity-and-evolution': 'biology',
  calculus: 'mathematics', trigonometry: 'mathematics',
  ...EXTRA_UNIT_SUBJECTS,
};

/** Exact unit-id lookup with no keyword guessing — lets callers prefer
 *  unit-specific branches over a shared keyword match. */
export function getExactUnitConcept(unitId: string, subject?: string): UnitConcept | undefined {
  if (subject && UNIT_SUBJECTS[unitId] !== subject) return undefined;
  const direct = UNIT_CONCEPTS[unitId];
  return direct ? enrich(direct, unitId) : undefined;
}

/** Resolver: exact unit id first, then topic-keyword refinement across all entries. */
export function getUnitConcept(
  unitId: string,
  topicSlug = "",
  topicTitle = "",
  subject?: string,
): UnitConcept | undefined {
  const direct = getExactUnitConcept(unitId, subject);
  // A unit overview is not an individually authored diagram for every topic.
  if (direct && (!topicSlug || topicSlug === unitId)) return direct;

  // Keyword pass: a topic may sit in a unit we haven't authored but share a
  // concept with an authored one (e.g. unit aliases, merged units).
  const hay = `${topicSlug} ${topicTitle}`.toLowerCase();
  const KEY_HINTS: Record<string, string[]> = {
    "physical-quantities": ["dimension", "significant", "measurement", "precision"],
    vectors: ["vector", "resultant", "scalar", "resolution"],
    "work-energy-and-power": ["work", "energy", "power", "conservation"],
    "dc-circuits": ["kirchhoff", "ohm", "wheatstone", "circuit", "resistance"],
    stoichiometry: ["mole", "stoichio", "avogadro", "limiting", "yield"],
    "chemical-bonding-and-shapes-of-molecules": ["bond", "vsepr", "hybrid", "shape", "polar"],
    "biomolecules-and-cell-biology": ["cell", "organelle", "biomolecule", "membrane", "mitochondri"],
    "heredity-and-evolution": ["heredity", "mendel", "dna", "evolution", "genetic"],
    calculus: ["limit", "derivative", "differenti", "maxima", "minima"],
    trigonometry: ["trigonometr", "sine", "cosine", "trigonometric identity"],
  };
  for (const [uid, hints] of Object.entries(KEY_HINTS)) {
    if (subject && UNIT_SUBJECTS[uid] !== subject) continue;
    // Match words/stems at the start of a word: 'sin' must not match 'using'.
    if (UNIT_CONCEPTS[uid] && hints.some((h) => new RegExp(`\\b${h}`).test(hay))) {
      return enrich(UNIT_CONCEPTS[uid], uid);
    }
  }
  return undefined;
}
