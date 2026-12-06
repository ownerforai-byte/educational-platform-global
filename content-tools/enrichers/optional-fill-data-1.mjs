// Real optional-field content (importantConcepts, examShortTricks) for
// class-11 chemistry files. Every item is topic-specific — no templates.

export const RECORDS = {
  "class-11/chemistry/applied-chemistry/01-chemical-industry": {
    importantConcepts: [
      "Value addition: the chemical industry converts cheap raw materials (salt, limestone, air, water) into products worth many times more — e.g. brine worth pennies becomes NaOH, Cl₂ and H₂ worth thousands.",
      "Unit operations vs unit processes: physical steps (grinding, filtration, distillation) are unit operations; chemical transformations (oxidation, hydrolysis) are unit processes. A plant is an assembly of both.",
      "Nepal's chemical industry profile: cement and lime (limestone belts of Chovar, Sirsia), drinking-water and soft drinks, soap and detergent, steel re-rolling — mostly medium and small scale, heavily import-dependent for intermediates.",
    ],
    examShortTricks: [
      "For 'importance of chemical industry' questions, answer in four fixed buckets: agriculture (fertiliser), health (pharma), construction (cement/paint), employment — one example each.",
      "Distinguish 'raw material' (enters the process, e.g. NaCl) from 'auxiliary material' (helps the process, e.g. catalyst, water) — questions often mix the two.",
    ],
  },
  "class-11/chemistry/aromatic-hydrocarbons/01-aromatic-compounds": {
    importantConcepts: [
      "Aromaticity needs all four conditions together: cyclic, planar, fully conjugated, (4n+2)π electrons — benzene (6π, n=1) and naphthalene (10π, n=2) qualify; cyclooctatetraene (8π) does not.",
      "Benzene's heat of hydrogenation (208 kJ/mol) is ~152 kJ/mol lower than the hypothetical 1,3,5-cyclohexatriene (360) — this 'resonance energy' is the quantitative proof of aromatic stability.",
      "Benzene gives substitution (nitration, halogenation, sulphonation, Friedel–Crafts) instead of addition because addition would destroy the aromatic sextet.",
    ],
    examShortTricks: [
      "To test aromaticity in MCQs, count π electrons first: 2, 6, 10 → aromatic (4n+2); 4, 8 → anti-aromatic if planar.",
      "Write benzene as a hexagon with a circle in exam diagrams — it signals you know the π electrons are delocalised, and avoids the fixed-double-bond error.",
    ],
  },
  "class-11/chemistry/aromatic-hydrocarbons/02-benzene": {
    importantConcepts: [
      "Electrophilic substitution mechanism: the electrophile (e.g. NO₂⁺ from HNO₃/H₂SO₄) attacks the π cloud forming a resonance-stabilised arenium ion, then H⁺ is lost to restore aromaticity — the rate-determining step is the attack, not the deprotonation.",
      "Benzene's unusual physical constants: b.p. 80 °C, density 0.88 g/mL (floats on water), immiscible with water because it is non-polar — but it is a good solvent for iodine, sulphur and waxes.",
      "Benzene hexachloride (C₆H₆Cl₆, gammaxene) forms only under UV light — the one addition reaction benzene does undergo, because UV energy overcomes the aromatic stability.",
    ],
  },
  "class-11/chemistry/aromatic-hydrocarbons/02-kekule-structure-of-benzene-resonance-and-isomerism-in-benzene": {
    importantConcepts: [
      "Kekulé's three failures: (1) benzene should decolourise bromine water like an alkene but does not; (2) ortho-disubstitution should give two isomers (1,2 and 1,6) but gives one; (3) X-ray shows all six C–C bonds equal at 1.39 Å.",
      "Resonance hybrid: the real benzene is neither Kekulé structure but a weighted average — bond order 1.5, and the hybrid is ~150 kJ/mol more stable than either drawn form (resonance energy).",
    ],
    examShortTricks: [
      "When asked 'why one ortho isomer?', answer with the resonance-hybrid argument plus the C–C = 1.39 Å datum — quoting only 'resonance' without evidence loses the second mark.",
      "Resonance energy calculation shortcut: resonance energy = theoretical heat of hydrogenation (3 × 120 kJ) − actual (208 kJ) ≈ 152 kJ/mol.",
    ],
  },
  "class-11/chemistry/aromatic-hydrocarbons/03-preparation-properties-and-uses-of-benzene": {
    importantConcepts: [
      "Two laboratory preparations: (1) decarboxylation — C₆H₅COONa + NaOH (soda lime, heat) → C₆H₆ + Na₂CO₃; (2) trimerisation — 3 C₂H₂ through a red-hot copper tube (500 °C) → C₆H₆.",
      "Uses follow properties: high octane solvent for resins and fats, starting material for styrene (polystyrene), phenol (bakelite), aniline (dyes) and cyclohexane (nylon precursor).",
    ],
    examShortTricks: [
      "In preparation questions always state the condition with the equation — 'soda lime + heat' or 'red-hot Cu tube, 500 °C' carries a mark even if the equation is slightly off.",
      "For uses, connect each use to a property: solvent → non-polar; nylon precursor → hydrogenatable ring; dyes → nitratable ring.",
    ],
  },
  "class-11/chemistry/basic-concept-of-organic-chemistry/01-organic-chemistry-intro": {
    importantConcepts: [
      "Vitalism and its fall: Berzelius's 'organic compounds need a vital force' died in 1828 when Wöhler converted inorganic ammonium cyanate into urea (NH₄OCN → NH₂CONH₂) by simple heating.",
      "Why carbon is special: tetra-covalency (four bonds after 2s²2p² → 2s¹2p³ excitation) plus catenation (C–C bond 348 kJ/mol, strong enough for chains of thousands) — silicon's Si–Si bond (~226 kJ) is too weak for comparable chains.",
      "Inorganic exceptions: CO₂, CO, carbonates (CaCO₃), cyanides and carbides contain carbon but are studied as inorganic because they lack C–H bonds and catenation.",
    ],
    examShortTricks: [
      "If a question asks 'is Na₂CO₃ organic?', answer by the C–H test, not by 'contains carbon' — examiners set this trap every year.",
      "For 'why so many organic compounds?', give exactly three reasons: catenation, tetra-covalency, and isomerism — in that order.",
    ],
  },
  "class-11/chemistry/basic-concept-of-organic-chemistry/02-classification-organic": {
    importantConcepts: [
      "Two independent classification axes: by carbon skeleton (acyclic/open chain → alicyclic → aromatic → heterocyclic) and by functional group (alcohol −OH, aldehyde −CHO, ketone >C=O, acid −COOH, amine −NH₂, ester −COO−).",
      "Heterocyclic vs homocyclic: pyridine (N in ring) and furan (O in ring) are heterocyclic; cyclohexane is alicyclic (carbon ring, no aromatic sextet); benzene and naphthalene are aromatic.",
    ],
    examShortTricks: [
      "Classify unknowns in two steps: 'does it have a ring?' then 'is the ring all-carbon?' — this two-question tree never misclassifies pyridine vs cyclohexane questions.",
      "Memorise the functional-group table as formula → name → example (−OH hydroxyl ethanol; −CHO aldehyde ethanal; >C=O ketone propanone; −COOH carboxyl ethanoic acid).",
    ],
  },
  "class-11/chemistry/basic-concept-of-organic-chemistry/03-tetra-covalency-and-catenation-properties-of-carbon-classification-of-organic-compounds": {
    importantConcepts: [
      "Tetra-covalency mechanism: ground-state 1s²2s²2p² has only two unpaired electrons, but promoting one 2s electron to 2p costs ~406 kJ/mol and is repaid with interest by forming two extra C–H bonds — hence four equal sp³ bonds in CH₄.",
      "Catenation order C ≫ Si > Ge ≈ Sn: bond energies C–C 348, Si–Si 226, Ge–Ge 188, Sn–Sn 151 kJ/mol — long silicon chains are rare because Si–Si is weak AND Si–O is so strong (452 kJ) that silicon prefers silicates.",
    ],
    examShortTricks: [
      "When asked 'why does carbon catenate but silicon barely?', quote the two numbers: C–C 348 kJ vs Si–Si 226 kJ, plus silicon's preference for Si–O.",
      "Excited-state questions: always show both configurations (2s²2p² → 2s¹2p³) and state that hybridisation happens after promotion.",
    ],
  },
  "class-11/chemistry/basic-concept-of-organic-chemistry/05-preliminary-idea-of-cracking-and-reforming-quality-of-gasoline-octane-number-cetane-number-and-gasoline-additive": {
    importantConcepts: [
      "Octane number scale: n-heptane = 0 (knocks badly), iso-octane (2,2,4-trimethylpentane) = 100; a petrol rated 90 behaves like a mixture of 90% iso-octane and 10% n-heptane.",
      "Cracking vs reforming: C₁₀H₂₂ → C₈H₁₈ + C₂H₄ (cracking splits); hexane → cyclohexane → benzene (reforming reshapes to aromatics, raising octane).",
      "Cetane number is the diesel twin: n-cetane (=100, ignites readily) vs α-methylnaphthalene (=0); diesel wants HIGH cetane while petrol wants HIGH octane — the two scales point in opposite structural directions (long straight chains for diesel, branched for petrol).",
    ],
    examShortTricks: [
      "Memory hook: 'petrol = octane (branched good), diesel = cetane (straight good)' — one line answers four different MCQ patterns.",
      "TEL (Pb(C₂H₅)₄) raised octane but was banned for lead poisoning; modern answers should name MTBE or ethanol blending instead.",
    ],
  },
  "class-11/chemistry/bio-inorganic-chemistry/01-bio-inorganic-intro": {
    importantConcepts: [
      "Metalloenzymes: carbonic anhydrase (Zn²⁺, CO₂ transport, ~10⁶ reactions/s), carboxypeptidase (Zn²⁺, protein digestion), vitamin B₁₂ coenzyme (Co, methyl transfers) — the metal is the actual catalytic site.",
      "Na⁺/K⁺ gradient: cells keep ~140 mM K⁺ inside vs ~5 mM outside (opposite for Na⁺) using the Na⁺/K⁺ ATPase (3 Na⁺ out, 2 K⁺ in per ATP) — this gradient drives nerve impulses and glucose uptake.",
    ],
  },
  "class-11/chemistry/bio-inorganic-chemistry/02-metal-ions-biological-systems": {
    importantConcepts: [
      "Haemoglobin chemistry: each of the four Fe²⁺-haem units binds one O₂ reversibly; CO binds ~200× more strongly, which is why carboxyhaemoglobin poisoning is so efficient — treatment is pure O₂, not an antidote.",
      "Chlorophyll vs haem: both are tetrapyrrole (porphyrin-like) rings, but chlorophyll holds Mg²⁺ and harvests light while haem holds Fe²⁺ and carries O₂ — same ligand design, different metal, different job.",
      "Toxicity threshold idea: Fe, Zn, Cu are essential in trace doses but toxic in excess (Fe overload → haemochromatosis); Hg, Pb, Cd have no biological role and bind –SH groups of enzymes irreversibly.",
    ],
  },
  "class-11/chemistry/chemical-bonding-and-shapes-of-molecules/01-ionic-covalent-bond": {
    importantConcepts: [
      "Bond-type continuum: no bond is 100% ionic or covalent — NaCl is ~79% ionic, HCl ~17% ionic (dipole 1.07 D); Fajans' rules (small highly charged cation, large anion) predict the covalent drift.",
      "Lattice energy vs hydration energy decides solubility: NaCl dissolves because hydration (−784 kJ/mol for Na⁺, Cl⁻ together) outweighs lattice (+787); Ca₃(PO₄)₂ does not because its lattice (~10,000 kJ) is unbeatable.",
    ],
    examShortTricks: [
      "Compare ionic character with electronegativity difference: ΔEN > 1.7 → mostly ionic; < 1.7 → mostly covalent — apply LiF (3.0, ionic) vs HF (1.9, polar covalent) as anchors.",
      "Conductivity questions: solid ionic = no (ions fixed); molten/aqueous = yes; covalent = no (except graphite, acids in water).",
    ],
  },
  "class-11/chemistry/chemical-bonding-and-shapes-of-molecules/02-vsepr-theory": {
    importantConcepts: [
      "Repulsion order lp–lp > lp–bp > bp–bp: lone pairs occupy more angular space, so CH₄ (109.5°) → NH₃ (107°, one lp) → H₂O (104.5°, two lp) — quote the angle cascade for full marks.",
      "Steric number = σ bonds + lone pairs: 2 → linear (BeCl₂), 3 → trigonal planar (BF₃), 4 → tetrahedral (CH₄), 5 → trigonal bipyramidal (PCl₅), 6 → octahedral (SF₆).",
    ],
    examShortTricks: [
      "Draw the Lewis structure first, count lone pairs on the CENTRAL atom only, then pick the shape — skipping the Lewis step is the #1 cause of wrong VSEPR answers.",
      "XeF₄ is square planar (4 bp + 2 lp), not tetrahedral — the classic trick question; count lone pairs before naming.",
    ],
  },
  "class-11/chemistry/chemical-bonding-and-shapes-of-molecules/03-covalent-bond-and-coordinate-covalent-bond-and-properties-of-covalent-compounds": {
    importantConcepts: [
      "Coordinate (dative) bond: both electrons come from one atom — NH₄⁺ (N's lone pair → H⁺), H₃O⁺ (O's lone pair → H⁺), O₃ (central O donates to terminal O); once formed it is indistinguishable from any covalent bond.",
      "Covalent property logic: low m.p. (weak van der Waals between molecules, though the bonds themselves are strong — diamond is the covalent-network exception at 3550 °C), non-conducting, soluble in non-polar solvents.",
    ],
  },
  "class-11/chemistry/chemical-bonding-and-shapes-of-molecules/03-hybridization": {
    importantConcepts: [
      "sp³ in CH₄: one s + three p → four equivalent orbitals at 109.5°; sp² in C₂H₄: three σ from sp² orbitals at 120° plus one unhybridised p–p π bond; sp in C₂H₂: two σ at 180° plus two π bonds.",
      "Lone pairs are hybridised too: NH₃ is sp³ with one lp (pyramidal), H₂O is sp³ with two lp (bent) — hybridisation describes the electron geometry, VSEPR describes the molecular shape.",
    ],
    examShortTricks: [
      "Hybridisation shortcut: count σ bonds + lone pairs on the atom — 4 → sp³, 3 → sp², 2 → sp; never count π bonds in the count.",
      "Bond-angle ladder to memorise: sp 180° > sp² 120° > sp³ 109.5° (reduced by lp: 107° NH₃, 104.5° H₂O).",
    ],
  },
  "class-11/chemistry/chemical-bonding-and-shapes-of-molecules/04-molecular-orbital-theory": {
    importantConcepts: [
      "Bond order = (Nb − Na)/2 where Nb/Na are electrons in bonding/antibonding MOs: N₂ = (10−4)/2 = 3 (diamagnetic), O₂ = (10−6)/2 = 2 with TWO unpaired π* electrons (paramagnetic) — MOT's signature win over Lewis theory.",
      "Energy-order switch: for B₂, C₂, N₂ the order is σ2s σ*2s π2p σ2p; for O₂, F₂ it is σ2s σ*2s σ2p π2p — forgetting the switch misplaces electrons and gives wrong magnetism.",
      "He₂ does not exist: bond order (2−2)/2 = 0; but He₂⁺ exists (bond order 0.5) and has been observed spectroscopically.",
    ],
    examShortTricks: [
      "For any 'does X₂ exist / is it magnetic?' MCQ: fill the MO diagram, compute bond order, check unpaired electrons — three steps, always the same order.",
      "O₂⁻ (superoxide) bond order 1.5, O₂²⁻ (peroxide) 1.0, O₂⁺ 2.5 — memorise this ladder; at least one NEB question uses it.",
    ],
  },
  "class-11/chemistry/chemical-equilibrium/01-dynamic-equilibrium": {
    importantConcepts: [
      "Dynamic, not static: at equilibrium the forward and reverse rates are equal but NOT zero — isotope-tracer experiments (adding radioactive I₂ to an H₂/HI equilibrium) show both reactions continue.",
      "Characteristics set: concentrations constant, equilibrium can be approached from either side, requires a closed system, catalyst shortens the journey without moving the destination.",
    ],
  },
  "class-11/chemistry/chemical-equilibrium/02-law-mass-action": {
    importantConcepts: [
      "Law of mass action (Guldberg & Waage, 1864): rate ∝ product of active masses raised to stoichiometric powers; for aA + bB ⇌ cC + dD, Kc = [C]^c[D]^d / [A]^a[B]^b.",
      "Pure solids and liquids are excluded from K (their activity is 1): CaCO₃(s) ⇌ CaO(s) + CO₂(g) gives Kp = P(CO₂) alone — so the equilibrium pressure of CO₂ is fixed by temperature only.",
    ],
  },
  "class-11/chemistry/chemical-equilibrium/03-le-chateliers-principle": {
    importantConcepts: [
      "The principle predicts DIRECTION only, never magnitude: 'the system shifts to oppose the imposed change' — adding N₂ to the Haber equilibrium consumes part of it, but you cannot compute how much from the principle alone (need Kc).",
      "Temperature is the only variable that changes K itself: for N₂ + 3H₂ ⇌ 2NH₃ (ΔH = −92 kJ), heating shifts left AND lowers K; pressure shifts position but leaves K untouched.",
    ],
    examShortTricks: [
      "Write heat as a 'product' for exothermic and a 'reactant' for endothermic — then treat temperature change exactly like a concentration change and the direction falls out mechanically.",
      "Catalyst questions: answer 'no shift, equilibrium reached faster' — one line, full marks, and it kills the most common wrong option.",
    ],
  },
  "class-11/chemistry/chemical-equilibrium/05-le-chatlier-s-principle": {
    importantConcepts: [
      "Industrial applications: Haber (NH₃) uses 200 atm because 4 mol → 2 mol favours high pressure and ~450 °C as the yield-vs-rate compromise; Contact (H₂SO₄) uses 1–2 atm because Δn = 0 makes pressure pointless.",
      "Concentration removal trick: continuously liquefying/absorbing the product (NH₃ condenses, SO₃ absorbed in H₂SO₄) drags the equilibrium forward — this is how industry beats an unfavourable K.",
    ],
  },
  "class-11/chemistry/chemistry-of-metals/01-metallurgical-principles": {
    importantConcepts: [
      "The three-stage extraction chain: concentration of ore (removes gangue) → conversion to a reducible form (roasting sulphides to oxides / calcining carbonates) → reduction (C, CO, Al, H₂, or electrolysis) → refining.",
      "Thermodynamic selection rule: very reactive metals (Na, Ca, Al) sit at the bottom of the activity series and need electrolysis (carbon cannot reduce their oxides); middle metals (Zn, Fe, Pb) use carbon/CO; least reactive (Hg, Ag) need only heat — one sentence explains the whole chapter.",
    ],
  },
  "class-11/chemistry/chemistry-of-metals/02-alkali-metals": {
    importantConcepts: [
      "Group 1 trends in one sweep: radius ↑, IE ↓, reactivity ↑ down the group; Li is the anomaly — smallest, highest IE, but strongest reducing agent in aqueous solution because its hydration energy (−520 kJ/mol) is enormous.",
      "Storage and safety: all alkali metals are kept under kerosene; Li and Na float (density < 1), Cs sinks; flame colours Li crimson / Na golden-yellow / K lilac / Rb and Cs violet-blue are the identification marks.",
    ],
  },
  "class-11/chemistry/chemistry-of-metals/02-general-principles-of-extraction-of-metals": {
    importantConcepts: [
      "Concentration methods match ore properties: gravity/washing for dense ores (haematite), magnetic separation for magnetic ores (magnetite), froth flotation for sulphides (galena, zinc blende — sulphides are wetted by pine oil), leaching for Al (NaOH dissolves bauxite, leaves SiO₂).",
      "Roasting vs calcination: roasting = heating in EXCESS air for sulphides (2ZnS + 3O₂ → 2ZnO + 2SO₂); calcination = heating in LIMITED air for carbonates/hydroxides (ZnCO₃ → ZnO + CO₂).",
    ],
    examShortTricks: [
      "Sulphide → roast; carbonate → calcine; oxide → reduce directly. Classify the ore first and the whole extraction scheme writes itself.",
      "Flux choice: acidic gangue (SiO₂) needs basic flux (CaCO₃ → CaO); basic gangue needs acidic flux (SiO₂) — state the pairing, then the slag equation.",
    ],
  },
  "class-11/chemistry/chemistry-of-metals/03-alkaline-earth-metals": {
    importantConcepts: [
      "Group 2 vs Group 1: two-electron removal makes IE₁+IE₂ roughly double, so Group 2 is less reactive, harder, higher-melting, and forms 2+ ions with more covalent character (Be compounds largely covalent).",
      "Diagonal relationship Be–Mg and Mg–Li... correction: the classic diagonals are Li–Mg and Be–Al — similar charge/size ratio gives similar chemistry (Li₂CO₃ and MgCO₃ both decompose on heating; BeO and Al₂O₃ both amphoteric).",
    ],
  },
  "class-11/chemistry/chemistry-of-metals/03-refining-of-metals": {
    importantConcepts: [
      "Electro-refinement of copper: impure Cu anode dissolves (Cu → Cu²⁺ + 2e⁻), 99.99% pure Cu plates the cathode, and the 'anode mud' below the anode yields gold and silver — the by-product that pays for the process.",
      "Method-to-metal matching: distillation for volatile Zn/Hg; liquation for low-m.p. Sn/Pb; poling for oxide-impure Cu (green wood releases reducing gases); zone refining for semiconductor Si/Ge (impurities prefer the melt).",
    ],
  },
  "class-11/chemistry/chemistry-of-metals/04-alkali-metals-general-characteristics": {
    importantConcepts: [
      "Why soft and low-melting: each atom contributes only one electron to the metallic bond, so the electron sea is sparse — Na melts at 98 °C, K at 63 °C, and both can be cut with a knife.",
      "Flame test physics: heat excites the outer electron; falling back emits photons of characteristic energy — Na 589 nm (yellow), K 404/766 nm (lilac); this is emission spectroscopy in a paragraph.",
    ],
  },
  "class-11/chemistry/chemistry-of-metals/05-sodium-extraction-from-down-s-process-properties-action-with-oxygen-water-acids-nonmetals-and-ammonia-and-uses": {
    importantConcepts: [
      "Down's cell essentials: molten NaCl + CaCl₂ (eutectic drops m.p. from 801 °C to ~600 °C), steel cathode (Na⁺ + e⁻ → Na, floats on top), graphite anode (2Cl⁻ → Cl₂ + 2e⁻), iron-gauze diaphragm prevents Na + Cl₂ recombination.",
      "Reaction family: 4Na + O₂ → 2Na₂O (limited air) / Na₂O₂ (excess); 2Na + 2H₂O → 2NaOH + H₂ (violent, floats and melts); 2Na + Cl₂ → 2NaCl; 3Na + P → Na₃P; Na dissolves in liquid NH₃ giving blue conducting solutions (solvated electrons).",
    ],
    examShortTricks: [
      "Explain why Ca²⁺ is not reduced in the Down's cell: Ca is below Na in electrode potential order at these conditions — one line, but it is THE follow-up question.",
      "Group reactions by reagent (O₂, H₂O, halogens, acids) in a table — Down's-process questions always ask for at least three.",
    ],
  },
  "class-11/chemistry/chemistry-of-metals/06-sodium-compounds-detailed": {
    importantConcepts: [
      "NaOH precipitation chemistry: Cu²⁺ → pale blue Cu(OH)₂; Fe³⁺ → rust-brown Fe(OH)₃; Zn²⁺/Al³⁺ → white hydroxides that DISSOLVE in excess NaOH (amphoteric) — this dissolving-in-excess is the standard distinguishing test.",
      "NaOH + CO (200 °C, 5–10 atm) → HCOONa (sodium formate); with CO₂ → Na₂CO₃; with SO₂ → Na₂SO₃ — caustic soda absorbs acidic oxides, which is why it scrubs flue gas.",
    ],
  },
  "class-11/chemistry/chemistry-of-metals/07-alkaline-earth-metals-general-characteristics": {
    importantConcepts: [
      "Solubility trends in one table: hydroxides more soluble DOWN (Mg(OH)₂ insoluble → Ba(OH)₂ 'baryta water'); sulphates LESS soluble down (MgSO₄ soluble → BaSO₄ insoluble) — hydration energy falls faster than lattice energy for small OH⁻ but not for bulky SO₄²⁻.",
      "Thermal stability of carbonates/nitrates increases down the group (BeCO₃ decomposes at ~100 °C, BaCO₃ at ~1300 °C) — the small polarising cations at the top tear the carbonate ion apart.",
    ],
    examShortTricks: [
      "Draw the two solubility arrows in opposite directions in your rough work before answering — hydroxides down, sulphates/carbonates down-in-insolubility (up-in-solubility).",
      "BaSO₄ as 'barium meal': insoluble enough to be non-toxic yet opaque to X-rays — the perfect application question.",
    ],
  },
  "class-11/chemistry/chemistry-of-metals/08-alkaline-earth-compounds-detailed": {
    importantConcepts: [
      "Quicklime chemistry: CaCO₃ →(900 °C) CaO + CO₂; CaO + H₂O → Ca(OH)₂ (slaking, exothermic); uses — cement, soil pH correction, drying agent, self-heating army ration cans.",
      "Plaster of Paris: CaSO₄·½H₂O + 1½H₂O → CaSO₄·2H₂O (gypsum) — sets by hydration, expands slightly (sharp casts), exothermic; above 200 °C it dehydrates to dead-burnt plaster which will not set.",
      "Bleaching powder Ca(OCl)Cl releases chlorine slowly: Ca(OCl)Cl + CO₂ + H₂O → CaCO₃ + Cl₂ + H₂O — its 'available chlorine' (~35%) is what disinfects.",
    ],
    examShortTricks: [
      "Five formulas in one breath: CaO, Ca(OCl)Cl, MgO, CaSO₄·½H₂O, MgSO₄·7H₂O — direct recall, no derivation possible, so over-learn them.",
      "Link each compound to ONE distinguishing property (POP sets by hydration; bleaching powder smells of Cl₂; Epsom salt is a purgative) — property-linked recall survives exam pressure.",
    ],
  },
  "class-11/chemistry/chemistry-of-non-metals/02-allotropes-of-oxygen-oxides-applications-of-hydrogen-peroxide-medical-and-industrial-application-of-oxygen": {
    importantConcepts: [
      "Oxide classification by behaviour: acidic (CO₂, SO₂, P₄O₁₀), basic (Na₂O, CaO), amphoteric (ZnO, Al₂O₃ — react with BOTH 2HCl and 2NaOH), neutral (CO, NO, N₂O) — test with acid and base and classify by what dissolves.",
      "H₂O₂ duality: as oxidant H₂O₂ → H₂O (+O gains), e.g. 2Fe²⁺ + H₂O₂ + 2H⁺ → 2Fe³⁺ + 2H₂O; as reductant H₂O₂ → O₂ + 2H⁺ + 2e⁻, e.g. Ag₂O + H₂O₂ → 2Ag + H₂O + O₂; its clean by-product (water) is why it is the 'green' bleach.",
    ],
    examShortTricks: [
      "Assign oxidation numbers BEFORE writing H₂O₂ half-equations — the O at −1 can go to −2 (oxidant) or 0 (reductant); the direction tells you which half you are writing.",
      "Storage detail that scores: H₂O₂ is kept in wax/glass bottles, stabilised with urea or acetanilide, because rough surfaces and metal ions catalyse decomposition 2H₂O₂ → 2H₂O + O₂.",
    ],
  },
  "class-11/chemistry/chemistry-of-non-metals/02-oxygen": {
    importantConcepts: [
      "Lab preparation: 2KClO₃ →(MnO₂ catalyst, 240 °C) 2KCl + 3O₂ — MnO₂ lowers the decomposition temperature by ~200 °C without being consumed; industrial O₂ comes from fractional distillation of liquid air (b.p. N₂ 77 K vs O₂ 90 K).",
      "Allotropy: O₂ (dioxygen, paramagnetic with two unpaired π* electrons — MOT explains what Lewis cannot) vs O₃ (ozone, diamagnetic, bent 117°, stronger oxidant).",
    ],
  },
  "class-11/chemistry/chemistry-of-non-metals/03-ozone": {
    importantConcepts: [
      "Ozone structure and formation: 3O₂ → 2O₃ in silent electric discharge (corona); bent molecule (~117°) with resonance between the two O–O bond orders — average bond 1.28 Å, between single (1.48) and double (1.21).",
      "Ozone as oxidant: oxidises sulphides to sulphates (PbS + 4O₃ → PbSO₄ + 4O₂), iodide to iodine (2KI + H₂O + O₃ → 2KOH + I₂ + O₂ — the basis of the starch-paper test), and bleaches by oxidation (permanent, unlike SO₂'s temporary reductive bleach).",
    ],
    examShortTricks: [
      "Contrast bleach mechanisms in one line: Cl₂/O₃ = oxidation (permanent), SO₂ = reduction (temporary, re-oxidises in air) — this single contrast answers four classic MCQs.",
      "Tailing of mercury: O₃ attacks the meniscus making it stick to glass — a quirky but frequently asked test for ozone.",
    ],
  },
  "class-11/chemistry/chemistry-of-non-metals/04-nitrogen": {
    importantConcepts: [
      "N₂'s inertness is kinetic, not thermodynamic: the N≡N triple bond (941 kJ/mol) makes activation energy huge — thermodynamically NH₃ formation from N₂ + H₂ is favoured at room temperature, yet nothing happens without the Fe catalyst at 450 °C.",
      "Active nitrogen: an electric discharge splits ~N₂ into N atoms that glow yellow (afterglow) and react vigorously — e.g. forming nitrides with Na, Mg — proving the molecule, not the atoms, is the inert species.",
    ],
  },
  "class-11/chemistry/chemistry-of-non-metals/05-halogens": {
    importantConcepts: [
      "Reactivity order F₂ > Cl₂ > Br₂ > I₂ demonstrated by displacement: Cl₂ + 2KBr → 2KCl + Br₂ works, Br₂ + KCl does not — each halogen displaces only lighter (more reactive) halogens from their halides.",
      "Physical-state ladder: F₂/Cl₂ gases, Br₂ the only liquid non-metal at room temperature, I₂ sublimable violet solid — plus the anomaly that F₂ has no positive oxidation state (attacks water violently: 2F₂ + 2H₂O → 4HF + O₂).",
    ],
    examShortTricks: [
      "For 'which halogen is the strongest oxidising agent?' never reason from size alone — quote the displacement series order; it is the exam-standard evidence.",
      "Chlorine water bleaching: Cl₂ + H₂O → HCl + HOCl → HCl + [O]; the nascent oxygen oxidises the dye — write both steps for the mechanism mark.",
    ],
  },
  "class-11/chemistry/chemistry-of-non-metals/05-nitrogen-reason-for-inertness-of-nitrogen-and-active-nitrogen-chemical-properties-of-ammonia-and-its-applications": {
    importantConcepts: [
      "Ammonia as base, ligand and reductant: NH₃ + HCl → NH₄Cl (white fumes — the test); CuSO₄ + 4NH₃ → [Cu(NH₃)₄]SO₄ (deep-blue complex); 8NH₃ + 3CuO → 3Cu + N₂ + 6H₂O (reduces CuO on heating).",
      "Fountain experiment: NH₃'s extreme solubility (700 volumes in 1 volume of water) creates a partial vacuum that pulls water up as a fountain with litmus turning blue — the classic demonstration of basicity plus solubility.",
      "Haber connection: NH₃ synthesis N₂ + 3H₂ ⇌ 2NH₃ (Fe catalyst, 450 °C, 200 atm) is the industrial anchor of the whole ammonia chapter.",
    ],
    examShortTricks: [
      "Group ammonia reactions under three headings (basic, complexing, reducing) — questions ask for 'three properties' and the headings guarantee three different marks.",
      "Brown-ring test link: NO from nitric acid + FeSO₄ gives the brown [Fe(H₂O)₅NO]²⁺ ring — connects nitric acid to the nitrate test in one line.",
    ],
  },
  "class-11/chemistry/chemistry-of-non-metals/06-carbon": {
    importantConcepts: [
      "Allotrope-property-use chain: diamond (sp³ 3D network, hardest natural solid, insulator → cutting, jewellery), graphite (sp² layers, delocalised π electrons conduct, layers slide → lubricant, electrodes, pencil), fullerene C₆₀ (20 hexagons + 12 pentagons → drug delivery, superconducting salts).",
      "Oxides: CO (neutral oxide, powerful reductant in blast furnace, toxic via carboxyhaemoglobin ~200× O₂ affinity) vs CO₂ (acidic oxide, fire extinguisher via density + no support for combustion, causes hard water).",
    ],
    examShortTricks: [
      "Toxicity mechanism in one line: CO binds haemoglobin ~200× more strongly than O₂, starving tissues of oxygen — treatment is high-pressure O₂, never 'antidote'.",
      "Allotrope MCQs: match property to hybridisation first (hardness/insulator = sp³; conductivity/lubricity = sp²) — hybridisation decides every diamond/graphite question.",
    ],
  },
  "class-11/chemistry/chemistry-of-non-metals/06-nitrogen-halogen-compounds-detailed": {
    importantConcepts: [
      "Oxyacids ladder: H₂N₂O₂ (hyponitrous, +1), HNO₂ (nitrous, +3), HNO₃ (nitric, +5) — oxidation state rises with oxygen count; only HNO₂ and HNO₃ are syllabus-critical.",
      "HNO₃ as oxidant, concentration-dependent: dilute + Cu → NO (colourless); concentrated + Cu → NO₂ (brown fumes); very dilute + Mg/Zn → N₂O or NH₄NO₃ (hydrogen is never evolved, unlike HCl).",
      "Passivation: cold concentrated HNO₃ renders Al and Fe passive by forming a thin oxide film — hence HNO₃ is transported in aluminium drums.",
    ],
    examShortTricks: [
      "Products of metal + HNO₃ depend on concentration, not the metal alone — memorise the triangle: conc → NO₂, dilute → NO, very dilute + active metal → N₂O/NH₄NO₃.",
      "Xanthoproteic test link: conc. HNO₃ turns skin yellow (protein nitration) — a memorable biological property worth quoting.",
    ],
  },
  "class-11/chemistry/chemistry-of-non-metals/07-carbon-allotropes-detailed": {
    importantConcepts: [
      "Fullerene C₆₀ architecture: 60 carbons, 12 pentagons + 20 hexagons, truncated-icosahedron (football) shape, each carbon sp² with one delocalised electron — the only molecular (not extended) carbon allotrope.",
      "Amorphous forms: coke (metallurgical reductant), charcoal (adsorbent, ~1000 m²/g surface), lampblack (ink, tyres), wood charcoal decolourises by adsorption not reaction.",
    ],
  },
  "class-11/chemistry/chemistry-of-non-metals/07-sulphur": {
    importantConcepts: [
      "Allotropy with a transition temperature: rhombic (α, yellow octahedral S₈ crystals) stable below 96 °C; monoclinic (β, needle prisms) stable 96–119 °C — at exactly 96 °C both coexist in equilibrium.",
      "S₈ crown ring: eight atoms in a puckered ring held by van der Waals between rings — explains sulphur's brittleness, low conductivity and solubility in CS₂ (rhombic) but not water.",
    ],
    examShortTricks: [
      "The 96 °C transition number is asked directly — memorise it with 'rhombic below, monoclinic above'.",
      "Vulcanisation link: heating rubber with sulphur forms S–S cross-links between polymer chains → hard, elastic tyre rubber — the industrial use that anchors the chapter.",
    ],
  },
  "class-11/chemistry/chemistry-of-non-metals/08-phosphorus-sulphur-compounds-detailed": {
    importantConcepts: [
      "White vs red phosphorus: white = waxy P₄ tetrahedra, garlic odour, ignites ~35 °C in air (stored under water), soluble in CS₂, glows; red = polymeric chains, stable to 240 °C, insoluble, non-glowing — conversion white → red at 250 °C in inert atmosphere.",
      "Phosphine PH₃: made from white P + NaOH solution or Ca₃P₂ + water; garlic odour, violently poisonous; weakly basic (lone pair in a large diffuse orbital, so much weaker than NH₃); self-ignites because of P₂H₄ impurity — purify by freezing to remove it.",
    ],
    examShortTricks: [
      "Basicity comparison in one line: NH₃ ≫ PH₃ because nitrogen's lone pair is compact and available while phosphorus's is diffuse — quote for any Group 15 hydride comparison.",
      "Safety details score: white P under water; PH₃ must be purified before demonstrations because P₂H₄ sparks spontaneously.",
    ],
  },
  "class-11/chemistry/classification-of-elements/01-modern-periodic-law": {
    importantConcepts: [
      "Moseley's correction (1913): X-ray frequencies gave √ν ∝ (Z − b), proving the atomic NUMBER (protons), not mass, is the true periodicity variable — this resolved the Te/I and Ar/K mass-order anomalies.",
      "Block map: s-block (groups 1–2, ns¹⁻²), p-block (13–18, ns²np¹⁻⁶), d-block (3–12, filling (n−1)d), f-block (lanthanides/actinides, filling (n−2)f) — position predicts configuration and vice versa.",
    ],
    examShortTricks: [
      "For 'predict the block/group of element X (Z = ...)', write the configuration, look at the last electron's subshell — s→group = ns electrons; p→group 10 + np electrons; d→(n−1)d + ns electrons.",
      "Anomalous pairs (Te–I, Ar–K) are the standard evidence question for atomic-number ordering — quote both pairs.",
    ],
  },
  "class-11/chemistry/classification-of-elements/02-periodic-trends": {
    importantConcepts: [
      "Effective nuclear charge drives everything: across a period Zeff rises (same shell, more protons) → radius ↓, IE ↑, EA more negative, electronegativity ↑; down a group shells increase → radius ↑, IE ↓, metallic character ↑.",
      "The two IE anomalies and their reasons: Be > B (Be's 2s² is a filled, penetrating subshell; B removes from higher-energy 2p¹) and N > O (N's 2p³ is half-filled and symmetric; O's first removal creates a paired, repelled 2p⁴).",
      "Electron-affinity anomaly: Cl (−349 kJ/mol) beats F (−328) despite F's higher electronegativity, because F's tiny 2p shell suffers severe interelectronic repulsion when the extra electron arrives.",
    ],
    examShortTricks: [
      "Every trend MCQ reduces to: count shells (down) vs Zeff (across) — decide which the option changes and the answer follows.",
      "For IE comparisons involving Be/B or N/O, name the subshell argument explicitly ('half-filled stability' / 'penetration') — the reason carries the mark, not the order.",
    ],
  },
  "class-11/chemistry/foundation-and-fundamentals/01-general-introduction-and-importance-of-chemistry": {
    importantConcepts: [
      "Branch map with anchors: organic (carbon chemistry — drugs, polymers), inorganic (minerals, metals — fertilisers, cement), physical (energetics, rates — batteries, engines), analytical (identification, quality control — water testing), biochemistry (life chemistry — enzymes, DNA).",
      "Green chemistry's twelve principles in spirit: prevent waste rather than treat it, atom economy (maximise reactant atoms ending in product), safer solvents (water over benzene), catalysis over stoichiometric reagents.",
    ],
  },
  "class-11/chemistry/foundation-and-fundamentals/01-introduction-importance-chemistry": {
    importantConcepts: [
      "Chemistry's fingerprint on daily life: paracetamol (C₈H₉NO₂) and its synthesis route, urea fertiliser feeding half the world's food, PVC pipes, soap micelles — every material is a designed molecule.",
      "Nepal-specific relevance: imported urea and medicines dominate the trade deficit; local industries (cement, FMCG) need analytical chemists — chemistry is employable here, not abstract.",
    ],
  },
  "class-11/chemistry/foundation-and-fundamentals/02-basic-concepts-atoms-molecules-relative-masses-and-formulae": {
    importantConcepts: [
      "amu definition: 1 u = 1/12 the mass of one C-12 atom = 1.66 × 10⁻²⁷ kg — every atomic mass on the periodic table is a ratio against this standard.",
      "Radical bookkeeping: cationic NH₄⁺, anionic NO₃⁻, SO₄²⁻, CO₃²⁻, OH⁻ act as unbreakable units in formula writing — balance charges, never split them (Ca(NO₃)₂, not CaNO₃₂).",
    ],
    examShortTricks: [
      "Molecular-formula questions: find empirical formula from % composition, then n = molecular mass / empirical-formula mass — write both masses explicitly to catch arithmetic slips.",
      "Charge-cross method: Al³⁺ + SO₄²⁻ → Al₂(SO₄)₃ by criss-crossing charges — the fastest error-free route.",
    ],
  },
  "class-11/chemistry/foundation-and-fundamentals/03-percentage-composition": {
    importantConcepts: [
      "Percentage composition = (mass of element in one formula unit / molar mass) × 100 — e.g. urea CO(NH₂)₂: N = 28/60 × 100 = 46.7%, the highest of any solid fertiliser.",
      "Reverse direction: percentage data → empirical formula via mole ratios (assume 100 g, divide by atomic masses, normalise) — the forward and reverse uses make this the workhorse of formula analysis.",
    ],
    examShortTricks: [
      "For fertiliser questions compare N% directly: urea 46.7% > ammonium nitrate 35% > ammonium sulphate 21% — a memorised ladder answers four question variants.",
      "Ratio normalisation: if the mole ratio comes out 1 : 1.5, double it to 2 : 3 — non-integer ratios always mean 'multiply through'.",
    ],
  },
  "class-11/chemistry/fundamental-principles-of-organic-chemistry/02-qualitative-analysis-of-organic-compounds-detection-of-n-s-and-halogens-by-lassigne-s-test": {
    importantConcepts: [
      "Lassaigne's logic: covalently bound N/S/X must first be converted to IONIC sodium salts by fusion with molten Na (N → NaCN, S → Na₂S, X → NaX); the extract is then tested with standard inorganic reagents.",
      "The three tests: N — extract + FeSO₄ + H₂SO₄ → Prussian blue Fe₄[Fe(CN)₆]₃; S — sodium nitroprusside → violet, or lead acetate → black PbS; X — AgNO₃ → AgCl white / AgBr cream / AgI yellow (deepening colour = decreasing solubility).",
    ],
    examShortTricks: [
      "State WHY fusion is needed ('converts covalent to ionic') — the concept mark is separate from the colour marks and is often forgotten.",
      "N and S together → NaSCN gives blood-red Fe(SCN)₃, not Prussian blue — the classic exception question.",
    ],
  },
  "class-11/chemistry/fundamental-principles-of-organic-chemistry/03-isomerism-in-organic-compounds-definition-and-classification-of-isomerism-structural-isomerism-and-its-types": {
    importantConcepts: [
      "Structural isomerism taxonomy: chain (butane vs isobutane), position (butan-1-ol vs butan-2-ol), functional (ethanol vs dimethyl ether — C₂H₆O both), metamerism (C₂H₅–O–C₂H₅ vs CH₃–O–C₃H₇), tautomerism (keto–enol dynamic equilibrium).",
      "Isomers share the molecular formula but differ in connectivity; they differ in physical properties almost always and in chemical properties when functional groups differ.",
    ],
    examShortTricks: [
      "Count isomers systematically: vary the longest chain first, then move the substituent along it — a fixed order avoids missing any structure.",
      "Identify type by asking 'what changed?': skeleton → chain; location → position; group → functional; chain length on both sides of a divalent group → metamerism.",
    ],
  },
  "class-11/chemistry/fundamental-principles-of-organic-chemistry/04-concept-of-geometrical-isomerism-and-optical-isomerism-d-and-l-form": {
    importantConcepts: [
      "Geometrical isomerism needs a C=C where EACH carbon carries two different groups: but-2-ene gives cis (methyls same side, b.p. 3.7 °C) and trans (opposite, b.p. 0.9 °C); but-1-ene gives none because one carbon carries two H's.",
      "Optical isomerism needs a chiral (asymmetric) carbon — four different groups: butan-2-ol has one (CH₃, C₂H₅, H, OH) and rotates plane-polarised light; butan-1-ol has none and is optically inactive.",
      "d/l notation refers to rotation direction (+/−, dextrorotatory/laevorotatory), NOT to configuration (R/S) — the two labellings are determined independently.",
    ],
    examShortTricks: [
      "Test for cis-trans possibility: draw the C=C, check each carbon for two DIFFERENT substituents — both must qualify or there is no geometrical isomerism.",
      "Spot the chiral centre by hunting for the carbon with four different groups — start at branch points; a CH₂ or CH₃ can never be chiral.",
    ],
  },
  "class-11/chemistry/fundamental-principles-of-organic-chemistry/06-inductive-effect-plus-i-and-minus-i-effect": {
    importantConcepts: [
      "−I groups (−NO₂ > −CN > −COOH > −F > −Cl > −Br > −I) pull σ-electron density, stabilising the conjugate base and INCREASING acidity: Cl₃CCOOH (pKa 0.7) ≫ ClCH₂COOH (2.9) ≫ CH₃COOH (4.8).",
      "+I groups (alkyl) push density, destabilising anions and DECREASING acidity but INCREASING basicity of amines: (CH₃)₂NH > CH₃NH₂ > NH₃ in the gas phase.",
      "The effect dies with distance: each additional σ bond attenuates it roughly by a factor of a few — γ-chloro butyric acid is barely stronger than butyric acid.",
    ],
    examShortTricks: [
      "Acidity-ranking questions: count and rank the −I substituents on the α-carbon first, distance second — the pair (count, distance) settles almost every ordering problem.",
      "Never use resonance arguments where only σ bonds differ — inductive-only questions penalise mixing the two effects.",
    ],
  },
  "class-11/chemistry/fundamental-principles-of-organic-chemistry/07-resonance-effect-plus-r-and-minus-r-effect": {
    importantConcepts: [
      "+R donors (−OH, −NH₂, −OCH₃, halogens) push lone-pair density into the π system, concentrating negative charge at ortho/para — phenol nitrates 20× faster than benzene, mainly para.",
      "−R withdrawers (−NO₂, −CHO, −CN, −COOH) pull π density, depleting o/p and concentrating positive charge there — nitrobenzene nitrates ~10⁴ times SLOWER and gives the meta product.",
      "Halobenzenes are the textbook conflict: −I deactivates (slower reactions) while +R from lone pairs directs ortho/para — both effects coexist and each is examined separately.",
    ],
    examShortTricks: [
      "Predict substitution product in two steps: classify the substituent (+R or −R) → o/p director if +R; meta if −R — speed matters, this is a 10-second problem.",
      "Draw the resonance arrows from the lone pair (or into the withdrawing group) in rough work — the drawn intermediate justifies the o/p vs meta answer.",
    ],
  },
  "class-11/chemistry/fundamental-principles-organic/01-iupac-nomenclature": {
    importantConcepts: [
      "Rule hierarchy: longest chain → lowest locants for the principal group → alphabetical prefixes (di/tri ignored in alphabetising) — apply in this order and names are unique.",
      "Locant example: CH₃CH(OH)CH₂CH₃ is butan-2-ol, not 2-butanone of anything — the functional group suffix (-ol) takes the lowest locant over prefixes.",
    ],
    examShortTricks: [
      "Number from BOTH ends, pick the direction giving the principal group the lowest locant first, then substituents — the two-end comparison is the entire technique.",
      "Common traps: 2-methylpropane (not isobutane) in IUPAC answers; ethyl before methyl alphabetically in 3-ethyl-2-methylhexane.",
    ],
  },
  "class-11/chemistry/fundamental-principles-organic/02-isomerism": {
    importantConcepts: [
      "Structural vs stereo in one sentence: structural isomers differ in WHICH atoms bond to which; stereoisomers have identical connectivity but different 3D arrangement (geometrical from rigidity, optical from chirality).",
      "C₄H₁₀O has seven isomers: four alcohols (butan-1-ol, butan-2-ol, 2-methylpropan-1-ol, 2-methylpropan-2-ol) and three ethers (diethyl ether, methyl propyl ether, methyl isopropyl ether) — a complete worked enumeration.",
    ],
    examShortTricks: [
      "Enumerate isomers in families: all alcohols first, then all ethers — splitting by functional class guarantees completeness.",
      "Label each candidate with its type as you draw (chain/position/functional) — examiners award method marks for the classification column.",
    ],
  },
  "class-11/chemistry/fundamental-principles-organic/03-reaction-mechanism": {
    importantConcepts: [
      "Fission decides the attacking species: homolysis Cl₂ →(hv) 2Cl• (radicals → substitution chains); heterolysis R–X → R⁺ + X⁻ (ions → addition/ionic substitution).",
      "Curly arrows show ELECTRON-PAIR movement; fishhooks show single-electron movement — half the mechanism marks in NEB papers are for correct arrow usage.",
    ],
    examShortTricks: [
      "Identify mechanism type from reagents: sunlight/peroxide → radical; polar solvent/acid catalyst → ionic — reagent clues predict mechanism before you write a step.",
      "Always show the carbocation (or radical) intermediate explicitly — 'one-step' answers lose the intermediate mark.",
    ],
  },
  "class-11/chemistry/fundamental-principles-organic/04-inductive-effect": {
    importantConcepts: [
      "The inductive effect is PERMANENT (σ-framework polarity from electronegativity differences) and weakens along the chain — distinguish it from the temporary, π-based electromeric effect that appears only during reaction.",
      "Acidity ladder via −I: CH₃COOH (4.8) < ClCH₂COOH (2.9) < Cl₂CHCOOH (1.3) < Cl₃CCOOH (0.7) — each chlorine stabilises the carboxylate anion further.",
    ],
    examShortTricks: [
      "For 'stronger acid?' comparisons: count −I groups, then compare their strength (F > Cl > Br > I), then distance — three criteria in order.",
      "Base questions invert: +I groups (alkyl) strengthen amines; −I groups weaken them — remember the inversion to avoid auto-pilot errors.",
    ],
  },
  "class-11/chemistry/fundamental-principles-organic/05-resonance-effect": {
    importantConcepts: [
      "Resonance delocalisation always stabilises: the benzyl cation C₆H₅–CH₂⁺ spreads the charge over four positions and is far more stable than propyl cation — this is why toluene chlorinates at the ring, not the side chain, under FeCl₃.",
      "Structure rules: resonance structures must have identical atom positions, identical σ skeleton, only π/lone-pair electrons move; the hybrid has fractional bond orders (benzene C–C = 1.5).",
    ],
    examShortTricks: [
      "Rank carbocation stability: benzyl/allyl (resonance) > 3° > 2° > 1° > methyl — resonance trumps substitution, quote the full ladder.",
      "Check resonance validity: atoms never move, only electrons — if a drawn structure shifts an atom, it is not a resonance structure and scores zero.",
    ],
  },
  "class-11/chemistry/hydrocarbons/01-alkanes": {
    importantConcepts: [
      "Preparation quartet: Wurtz (2RX + 2Na → R–R, dry ether, symmetrical alkanes only), decarboxylation (CH₃COONa + NaOH/CaO → CH₄ + Na₂CO₃, loses one carbon), Kolbe electrolysis (2CH₃COO⁻ → C₂H₆ + 2CO₂ at anode), reduction (RX + Zn/HCl or LiAlH₄).",
      "Free-radical substitution mechanism: initiation Cl₂ → 2Cl• (hv); propagation Cl• + CH₄ → CH₃• + HCl, then CH₃• + Cl₂ → CH₃Cl + Cl•; termination radical + radical — the chain explains why mixtures (CH₃Cl → CCl₄) always form.",
    ],
    examShortTricks: [
      "Wurtz limitations: unsymmetrical RX gives three products (R–R, R′–R′, R–R′) — name this when asked why Wurtz is not used industrially.",
      "Decarboxylation carbon accounting: the product has ONE carbon less than the acid — check your equation by counting.",
    ],
  },
  "class-11/chemistry/hydrocarbons/02-alkenes": {
    importantConcepts: [
      "Preparation trio: dehydration (C₂H₅OH → C₂H₄ + H₂O, conc. H₂SO₄ 170 °C — at 140 °C ether forms instead), dehydrohalogenation (2-bromobutane + alc. KOH → but-2-ene major, Saytzeff), dehalogenation (vic-dibromide + Zn → alkene).",
      "Markovnikov + peroxide pair: propene + HBr → 2-bromopropane (via 2° carbocation); with peroxides → 1-bromopropane (Kharasch radical chain) — works ONLY for HBr.",
    ],
    examShortTricks: [
      "Saytzeff in words: hydrogen leaves from the β-carbon with FEWER hydrogens, giving the more substituted (more stable) alkene — quote the stability logic, not just the rule.",
      "Temperature bookmark: 170 °C alkene vs 140 °C ether for ethanol dehydration — the classic one-mark trap.",
    ],
  },
  "class-11/chemistry/hydrocarbons/03-alkynes": {
    importantConcepts: [
      "Acidity of terminal alkynes: sp carbon's 50% s-character holds electrons close, so ≡C–H (pKa ≈ 25) reacts with Na and ammoniacal AgNO₃/Cu₂Cl₂ forming white/red acetylides — the test distinguishing ethyne from ethene.",
      "Addition chemistry: ethyne + H₂O (HgSO₄/H₂SO₄) → vinyl alcohol → acetaldehyde (Markovnikov hydration + tautomerism); + HCl → vinyl chloride (PVC precursor); + HBr twice → 1,1-dibromoethane (Markovnikov both times).",
    ],
    examShortTricks: [
      "Heavy-metal acetylides (Ag₂C₂, Cu₂C₂) explode when dry — mention 'handle wet' for the safety mark in practical questions.",
      "Tautomerism answer frame: enol (unstable) ⇌ keto (stable) via proton shift — name both tautomers when asked for hydration products.",
    ],
  },
  "class-11/chemistry/hydrocarbons/04-hydrocarbons-unsaturation-detailed": {
    importantConcepts: [
      "Two standard tests: bromine water (orange → colourless, no HBr fumes) and Baeyer's (purple alkaline KMnO₄ → brown MnO₂ + glycol); ethene + [O] + H₂O → HO–CH₂–CH₂–OH.",
      "Benzene passes BOTH tests unchanged — unsaturation tests separate alkenes/alkynes from aromatics, which is why benzene's 'three double bonds' never fooled these reagents.",
    ],
    examShortTricks: [
      "State BOTH colour changes (reagent before, after) — half the marks in test questions are the colour observations.",
      "If a hydrocarbon decolourises bromine water but not Baeyer's reagent, suspect an aromatic ring or a sterically hindered alkene — reasoning questions hinge on this asymmetry.",
    ],
  },
  "class-11/chemistry/modern-chemical-manufactures/01-modern-chemical-manufactures": {
    importantConcepts: [
      "The five-process map: Haber → NH₃ (Fe, 450 °C, 200 atm); Ostwald → HNO₃ (Pt–Rh, 800 °C); Contact → H₂SO₄ (V₂O₅, 450 °C); Solvay → Na₂CO₃ (NH₃ recycled); Diaphragm cell → NaOH/Cl₂/H₂.",
      "Le Chatelier is the design logic: every condition (pressure for mole-count change, temperature compromise, product removal) is chosen to pull the equilibrium toward the product economically.",
    ],
  },
  "class-11/chemistry/modern-manufactures/01-hber-process": {
    importantConcepts: [
      "Haber conditions and why: N₂ + 3H₂ ⇌ 2NH₃, ΔH = −92 kJ — high pressure (200 atm) favours fewer moles; low temperature favours yield but slows rate, so 450 °C with Fe/K₂O/Al₂O₃ catalyst is the compromise; NH₃ is liquefied out and unreacted gases recycled.",
      "Hydrogen source: steam reforming of natural gas CH₄ + H₂O → CO + 3H₂, then water-gas shift CO + H₂O → CO₂ + H₂; nitrogen from fractional distillation of liquid air.",
    ],
    examShortTricks: [
      "The four numbers to quote: ΔH = −92 kJ, 450 °C, 200 atm, Fe catalyst — any manufacture question on ammonia is answered with these plus the recycle loop.",
      "If asked 'why not lower temperature for more yield?', answer the rate-vs-equilibrium compromise — kinetics, not thermodynamics, sets the operating temperature.",
    ],
  },
  "class-11/chemistry/modern-manufactures/02-contact-process": {
    importantConcepts: [
      "Contact process chain: S + O₂ → SO₂; 2SO₂ + O₂ ⇌ 2SO₃ (V₂O₅, 450 °C, 1–2 atm); SO₃ + H₂SO₄ → H₂S₂O₇ (oleum); oleum + H₂O → 2H₂SO₄ — direct SO₃ + H₂O is avoided because it forms an acid fog that escapes absorption.",
      "Pressure is low (1–2 atm) because Δn = 0 for the oxidation step — pressure does not shift this equilibrium, so the extra cost buys nothing; the catalyst step is the rate-limiting one.",
    ],
    examShortTricks: [
      "Oleum step is compulsory in flow-sheets: SO₃ absorbed in conc. H₂SO₄, never water — the fog reason earns the explanation mark.",
      "Catalyst poison: As₂O₃ impurities poison V₂O₅, so gases are scrubbed first — a favourite 'why purify the gas?' question.",
    ],
  },
  "class-11/chemistry/modern-manufactures/03-solvay-process": {
    importantConcepts: [
      "Solvay core reaction: NH₃ + CO₂ + H₂O → NH₄HCO₃; NH₄HCO₃ + NaCl → NaHCO₃↓ + NH₄Cl (NaHCO₃ precipitates because it is the least soluble); 2NaHCO₃ →(heat) Na₂CO₃ + CO₂ + H₂O.",
      "The recycling genius: NH₃ is recovered from NH₄Cl + Ca(OH)₂ → 2NH₃ + CaCl₂ + 2H₂O and CO₂ comes from limestone calcination — ammonia is an assistant, not a raw material, which makes the process economical.",
    ],
    examShortTricks: [
      "State the precipitation reason: NaHCO₃'s low solubility in cold brine drives it out of solution — that single line is the concept mark of the Solvay question.",
      "By-product accounting: CaCl₂ (from ammonia recovery) and the CO₂ loop — questions reward naming BOTH recycle streams.",
    ],
  },
  "class-11/chemistry/oxidation-and-reduction/04-electrolysis-qualitative-and-quantitative-aspect": {
    importantConcepts: [
      "Electrode polarity rule: in electrolysis the cathode is NEGATIVE (cations attracted, reduction) and the anode POSITIVE (anions, oxidation) — exactly opposite to a galvanic cell.",
      "Faraday's first law m = ZIt (Z = E/96500): 2 A for 30 min through CuSO₄ deposits m = (31.75/96500) × 2 × 1800 ≈ 1.19 g of copper — one worked number beats a page of theory.",
      "Product prediction order: molten salts give the parent elements; aqueous salts compete with water — cations below H (Cu²⁺, Ag⁺) deposit, above H (Na⁺, K⁺) give H₂ instead.",
    ],
    examShortTricks: [
      "Convert minutes to seconds BEFORE m = ZIt — the single most common unit slip in electrolysis numericals.",
      "Second-law ratio: same charge through AgNO₃ and CuSO₄ deposits masses in the ratio of equivalent weights 108 : 31.75 — quote E-ratio directly.",
    ],
  },
  "class-11/chemistry/oxidation-reduction/01-redox-concepts": {
    importantConcepts: [
      "Four historical definitions in one line each: oxygen gain / hydrogen loss / electron loss / oxidation-number increase — the ON definition is the only universal one.",
      "Agent inversion: the oxidising agent is itself REDUCED (MnO₄⁻ → Mn²⁺); the reducing agent is itself oxidised — MCQs bank on confusing this.",
    ],
    examShortTricks: [
      "Assign ON by the fixed ladder: free element 0, O −2 (except peroxides −1), H +1 (except metal hydrides −1), F always −1, then sum = charge — five rules cover every compound.",
      "For 'identify the reducing agent', find the species whose ON INCREASES — it is donating electrons.",
    ],
  },
  "class-11/chemistry/oxidation-reduction/02-balancing-redox": {
    importantConcepts: [
      "Ion-electron method recipe: split into half-reactions → balance atoms (O with H₂O, H with H⁺) → balance charge with electrons → equalise electrons and add → convert to basic medium by adding OH⁻ to both sides if needed.",
      "Worked example: MnO₄⁻ + 8H⁺ + 5e⁻ → Mn²⁺ + 4H₂O and Fe²⁺ → Fe³⁺ + e⁻ combine to MnO₄⁻ + 5Fe²⁺ + 8H⁺ → Mn²⁺ + 5Fe³⁺ + 4H₂O.",
    ],
    examShortTricks: [
      "Check balance by BOTH atoms and charge — a balanced-atom equation with unbalanced charge is the most common redox error.",
      "In basic medium, add one OH⁻ per H⁺ to both sides, then merge H⁺ + OH⁻ → H₂O — mechanical, error-free.",
    ],
  },
  "class-11/chemistry/oxidation-reduction/03-electrolysis": {
    importantConcepts: [
      "Preferential discharge: of competing cations, the one LOWER in the electrochemical series (easier to reduce) deposits — Cu²⁺ beats H⁺; of anions, halides beat OH⁻ at ordinary concentration (Cl₂ over O₂).",
      "Electrode material matters: inert Pt/graphite lets solution ions react; reactive copper anode dissolves itself (Cu → Cu²⁺) — which is exactly how copper refining works.",
    ],
  },
};

export const ALIASES = {
  // near-duplicate romanised folder mirrors the full-name folder
  "class-11/chemistry/fundamental-principles-organic/04-inductive-effect": "class-11/chemistry/fundamental-principles-of-organic-chemistry/06-inductive-effect-plus-i-and-minus-i-effect",
  "class-11/chemistry/fundamental-principles-organic/05-resonance-effect": "class-11/chemistry/fundamental-principles-of-organic-chemistry/07-resonance-effect-plus-r-and-minus-r-effect",
  "class-11/chemistry/fundamental-principles-organic/02-isomerism": "class-11/chemistry/fundamental-principles-of-organic-chemistry/03-isomerism-in-organic-compounds-definition-and-classification-of-isomerism-structural-isomerism-and-its-types",
  "class-11/chemistry/fundamental-principles-organic/03-reaction-mechanism": "class-11/chemistry/fundamental-principles-of-organic-chemistry/02-qualitative-analysis-of-organic-compounds-detection-of-n-s-and-halogens-by-lassigne-s-test",
  "class-11/chemistry/fundamental-principles-organic/01-iupac-nomenclature": "class-11/chemistry/fundamental-principles-organic/01-iupac-nomenclature",
};
