// Chemistry XI empty-tab fill data — part 2: redox, states of matter,
// chemical equilibrium, chemistry of non-metals, modern manufactures.

export const TOPICS = {
  "redox-concepts": {
    exercises: [
      { id: "1", question: "Define oxidation and reduction in the electronic concept.", steps: ["Oxidation — loss of electrons", "Reduction — gain of electrons", "Both occur together (redox couple)"], answer: "Ox: M → Mⁿ⁺ + ne⁻; Red: X + ne⁻ → Xⁿ⁻." },
      { id: "2", question: "Assign oxidation numbers: Mn in MnO₂, S in Na₂S₂O₃.", steps: ["MnO₂: Mn + 2(−2) = 0 → Mn = +4", "Na₂S₂O₃: 2(+1) + 2S + 3(−2) = 0 → 2S = +4 → S = +2", "Average ON for equivalent atoms"], answer: "Mn = +4; S = +2 (average)." },
      { id: "3", question: "Identify oxidant and reductant: 2KI + Cl₂ → 2KCl + I₂.", steps: ["I⁻ (−1) → I₂ (0): oxidised → KI is reductant", "Cl₂ (0) → Cl⁻ (−1): reduced → Cl₂ is oxidant"], answer: "Oxidant Cl₂; reductant KI." },
      { id: "4", question: "What is disproportionation? Give one example.", steps: ["Same element simultaneously oxidised and reduced", "Cl₂ + H₂O → HCl + HOCl", "Cl goes to −1 and +1 from 0"], answer: "Cl₂ in water (or 3ClO⁻ → ClO₃⁻ + 2Cl⁻)." },
    ],
  },
  "balancing-redox": {
    exercises: [
      { id: "1", question: "Balance by the ion-electron method (acidic): MnO₄⁻ + C₂O₄²⁻ → Mn²⁺ + CO₂.", steps: ["MnO₄⁻ + 8H⁺ + 5e⁻ → Mn²⁺ + 4H₂O", "C₂O₄²⁻ → 2CO₂ + 2e⁻ (×5)", "Add and cancel electrons"], answer: "2MnO₄⁻ + 5C₂O₄²⁻ + 16H⁺ → 2Mn²⁺ + 10CO₂ + 8H₂O." },
      { id: "2", question: "Balance by oxidation number: Fe₂O₃ + CO → Fe + CO₂.", steps: ["Fe +3 → 0: gain 3 per Fe, 6 per Fe₂O₃", "C +2 → +4: lose 2 per CO → ×3", "Fe₂O₃ + 3CO → 2Fe + 3CO₂"], answer: "Fe₂O₃ + 3CO → 2Fe + 3CO₂." },
      { id: "3", question: "Balance in basic medium: MnO₄⁻ + I⁻ → MnO₂ + I₂.", steps: ["MnO₄⁻ + 2H₂O + 3e⁻ → MnO₂ + 4OH⁻", "2I⁻ → I₂ + 2e⁻ (×3)", "Electrons cancel: 6e⁻ each side"], answer: "2MnO₄⁻ + 6I⁻ + 4H₂O → 2MnO₂ + 3I₂ + 8OH⁻." },
    ],
  },
  "electrolysis-redox": {
    exercises: [
      { id: "1", question: "State Faraday's first law and its equation.", steps: ["Mass deposited ∝ charge passed", "Q = I × t", "m = ZIt, Z = electrochemical equivalent"], answer: "m = ZIt." },
      { id: "2", question: "What mass of Ag is deposited by 0.5 A in 965 s? (Ag = 108, F = 96500)", steps: ["Q = 0.5 × 965 = 482.5 C", "F count = 482.5/96500 = 0.005 F", "Ag⁺ + e⁻ → Ag: 1 F deposits 108 g"], answer: "0.005 × 108 = 0.54 g." },
      { id: "3", question: "State Faraday's second law.", steps: ["Same charge through different electrolytes", "Masses deposited ∝ chemical equivalents", "m₁/m₂ = E₁/E₂"], answer: "Deposited masses are in the ratio of equivalent weights." },
    ],
  },
  "kinetic-theory-practice": {
    practiceQuestions: [
      "State three postulates of the kinetic theory and derive qualitatively why pressure rises with temperature.",
      "Show why real gases deviate from kinetic-theory predictions at high pressure and low temperature.",
      "Relate average kinetic energy (3/2 kT) to why all gases at the same T share the same average energy.",
    ],
  },
  "ideal-gas-practice": {
    practiceQuestions: [
      "Derive PV = nRT by combining Boyle's, Charles' and Avogadro's laws in one line each.",
      "Calculate the molar mass of a gas: 0.5 g occupies 280 cm³ at STP.",
      "State the two values of R with units and when each is used.",
    ],
  },
  "liquid-crystals-practice": {
    practiceQuestions: [
      "Define the mesophase and name the three liquid-crystal types (nematic, smectic, cholesteric).",
      "Why do liquid crystals flow like liquids yet scatter light like crystals?",
      "State two applications: LCD displays and thermographic (cholesteric) temperature sensing.",
    ],
  },
  "hygroscopic-practice": {
    practiceQuestions: [
      "Classify silica gel, CaCl₂ and washing soda as hygroscopic, deliquescent or efflorescent, with reasons.",
      "Why does NaOH become wet and eventually a solution when left open?",
      "How does water of crystallisation differ from hygroscopic moisture?",
    ],
  },
  "unit-cell-practice": {
    practiceQuestions: [
      "Define the unit cell and explain how it generates the whole crystal lattice.",
      "State the difference between crystal lattice and unit cell with the NaCl example.",
      "Sketch (describe) a simple cubic unit cell and count the atoms belonging to it.",
    ],
  },
  "dynamic-equilibrium": {
    examNotes: [
      "Always write 'forward rate = backward rate' AND 'concentrations remain constant' — one without the other loses the mark.",
      "For physical vs chemical equilibrium, contrast 'no new substance (phase change)' with 'composition changes until rates equalise'.",
    ],
  },
  "law-mass-action": {
    examNotes: [
      "Write the Kc expression with products over reactants, each concentration to its stoichiometric power — misplaced powers are the commonest lost mark.",
      "State that K depends only on temperature; concentration, pressure and catalyst changes shift position but never change K.",
    ],
  },
  "le-chatelier-basics": {
    examNotes: [
      "For each disturbance, answer in three words: identify the stress, state the shift (left/right), name the effect on yield — e.g. 'pressure ↑ → shifts to fewer moles → more NH₃'.",
      "Catalyst answers must say 'no change in K or position; equilibrium reached faster' — omitting 'no change in K' loses the mark.",
    ],
  },
  "le-chatelier-confusion": {
    confusion: [
      "❌ A catalyst shifts the equilibrium to give more product. ✅ A catalyst only speeds both directions equally; K and the equilibrium position are unchanged.",
      "❌ Increasing pressure always increases yield. ✅ Pressure favours only the side with fewer gas moles; for Δn = 0 equilibria (H₂ + I₂ ⇌ 2HI) pressure has no effect.",
      "❌ Raising temperature always favours the forward reaction. ✅ Heat behaves like a product in exothermic steps and like a reactant in endothermic ones — the shift depends on the sign of ΔH.",
    ],
  },
  "hydrogen-topic": {
    exercises: [
      { id: "1", question: "Name the three isotopes of hydrogen with neutron counts.", steps: ["Protium ¹H — 0 neutrons", "Deuterium ²H — 1 neutron", "Tritium ³H — 2 neutrons (radioactive)"], answer: "¹H, ²H (D), ³H (T)." },
      { id: "2", question: "Why is nascent hydrogen a stronger reducing agent than molecular hydrogen?", steps: ["Freshly liberated atomic hydrogen is in an energetic state", "It reacts immediately at the site of generation", "Molecular H₂ must first split its strong H–H bond"], answer: "Atomic/nascent H reduces instantly — e.g. decolourises acidified KMnO₄, which H₂ gas cannot." },
      { id: "3", question: "State two uses of heavy water.", steps: ["Moderator in nuclear reactors — slows neutrons with little absorption", "Deuterium source and tracer in reaction studies", "D₂O is chemically similar but physically heavier"], answer: "Reactor moderator; deuterium tracer." },
      { id: "4", question: "Why is hydrogen called a clean fuel?", steps: ["Combustion: 2H₂ + O₂ → 2H₂O", "No CO₂, CO or SO₂ produced", "High heat of combustion per kg (~142 kJ/g)"], answer: "Its only combustion product is water." },
    ],
  },
  "oxygen-oxides": {
    exercises: [
      { id: "1", question: "Define allotropy and name the allotropes of oxygen.", steps: ["Same element, different physical forms", "Dioxygen O₂ and trioxygen (ozone) O₃", "Different molecular forms, same chemistry family"], answer: "O₂ and O₃." },
      { id: "2", question: "Classify with examples: acidic, basic, neutral, amphoteric, peroxide oxides.", steps: ["Acidic: CO₂, SO₂ — dissolve giving acids", "Basic: Na₂O, CaO — react with acids", "Neutral: CO, N₂O; Amphoteric: ZnO, Al₂O₃; Peroxide: Na₂O₂, BaO₂"], answer: "CO₂; Na₂O; CO; ZnO; Na₂O₂ respectively." },
      { id: "3", question: "State two uses of H₂O2 and explain the basis.", steps: ["Oxidising action releases active oxygen: H₂O₂ → H₂O + [O]", "Mild antiseptic (perhydrol) — kills anaerobes", "Bleaching of silk, wool, hair — gentle, residue-free"], answer: "Antiseptic and bleaching agent — decomposition leaves only water." },
      { id: "4", question: "Why is oxygen collected over water and what correction is needed?", steps: ["Oxygen is nearly insoluble in water", "Collected gas is saturated with water vapour", "Subtract vapour pressure of water (Dalton's law)"], answer: "P(O₂) = P(total) − P(H₂O vapour)." },
    ],
    examNotes: [
      "Oxide-classification questions expect five classes with one example each — memorise CO (neutral), ZnO (amphoteric), Na₂O₂ (peroxide).",
      "For H₂O₂, always note its dual character: oxidiser with KMnO₄, reducer with MnO₂/O₃.",
    ],
  },
  "ozone-topic": {
    exercises: [
      { id: "1", question: "How is ozone prepared from oxygen?", steps: ["Silent electric discharge in an ozoniser", "3O₂ ⇌ 2O₃ (endothermic, ~10% conversion)", "Low temperature favours O₃"], answer: "Silent discharge on dry oxygen in an ozoniser." },
      { id: "2", question: "Describe the structure of ozone.", steps: ["Bent molecule, angle ≈ 117°", "Resonance hybrid of two forms", "Bond order 1.5; central O carries partial + charge"], answer: "Bent, resonance-stabilised with two equal bonds (~128 pm)." },
      { id: "3", question: "Give the test for ozone.", steps: ["Ozone oxidises iodide to iodine", "Starch–iodide paper turns blue", "O₃ + 2KI + H₂O → 2KOH + I₂ + O₂"], answer: "Blue starch–iodide paper (also 'tailing' of mercury)." },
      { id: "4", question: "State three uses of ozone.", steps: ["Disinfecting drinking water (no residual taste)", "Bleaching oils, waxes, starch", "Air purification and ozonolysis in organic labs"], answer: "Water disinfection, bleaching, air purification." },
    ],
    examNotes: [
      "Ozone-layer depletion: cause (CFCs → Cl• radicals), one effect (UV-B → skin cancer, crop damage), one control (Montreal Protocol) — a guaranteed long-question frame.",
      "Draw the bent O₃ structure with the 117° angle and label the coordinate-bond resonance forms.",
    ],
  },
  "ozone-depletion": {
    exercises: [
      { id: "1", question: "How do CFCs destroy ozone? Write the key steps.", steps: ["UV breaks C–Cl: CFCl₃ → CFCl₂• + Cl•", "Cl• + O₃ → ClO• + O₂", "ClO• + O → Cl• + O₂ — the chlorine regenerates"], answer: "One Cl atom destroys thousands of O₃ molecules in a catalytic chain." },
      { id: "2", question: "State two effects of ozone depletion.", steps: ["More UV-B reaches the surface", "Skin cancer, cataracts, immune suppression", "Reduced crop yields and plankton loss"], answer: "Higher UV-B → health damage and ecosystem harm." },
      { id: "3", question: "Name two control measures.", steps: ["Montreal Protocol — phase-out of CFC production", "HCFC/HFC substitutes and halon bans", "Recovery and recycling of refrigerants"], answer: "CFC phase-out under the Montreal Protocol; safer substitutes." },
    ],
  },
  "nitrogen-family": {
    exercises: [
      { id: "1", question: "Why is N₂ so inert at room temperature?", steps: ["N≡N triple bond ≈ 945 kJ/mol", "Very high activation energy for cleavage", "Reacts only at high T/discharge (active nitrogen)"], answer: "The enormous triple-bond energy resists attack." },
      { id: "2", question: "Write three reactions of ammonia.", steps: ["With CuSO₄: pale-blue Cu(OH)₂ → deep-blue [Cu(NH₃)₄]²⁺", "With conc. HCl: dense white fumes of NH₄Cl", "Combustion: 4NH₃ + 3O₂ → 2N₂ + 6H₂O"], answer: "Complex formation, white-fume test, combustion." },
      { id: "3", question: "Show HNO₃ acting as an oxidising agent with copper.", steps: ["Cu + 4HNO₃(conc.) → Cu(NO₃)₂ + 2NO₂ + 2H₂O", "N +5 → +4 (reduced)", "Brown NO₂ fumes evolve"], answer: "Concentrated HNO₃ oxidises Cu to Cu²⁺ with NO₂ evolution." },
      { id: "4", question: "Name two oxyacids of nitrogen with formulae.", steps: ["Nitrous acid — HNO₂ (N +3)", "Nitric acid — HNO₃ (N +5)", "Both are monobasic"], answer: "HNO₂ and HNO₃." },
    ],
    examNotes: [
      "Ammonia questions: always include the CuSO₄ deep-blue complex and the HCl white fumes — both are classic NEB observations.",
      "Nitric acid: dilute with active metals gives N₂O/NH₄NO₃, concentrated gives NO₂ — pair the acid strength with the product.",
    ],
  },
  "nitrogen-inertness": {
    confusion: [
      "❌ Nitrogen is unreactive because it is a 'noble-like' gas. ✅ N₂ is a reactive non-metal kinetically blocked by its 945 kJ/mol triple bond — thermodynamically it wants to react (ammonia forms exothermically).",
      "❌ Active nitrogen is a compound of nitrogen. ✅ Active nitrogen is atomic N produced in an electric discharge — the same element, stripped of the stabilising bond.",
      "❌ Ammonia is neutral to litmus. ✅ NH₃ is the only common basic gas — it turns moist red litmus blue and fumes with HCl.",
    ],
  },
  "ammonia-properties": {
    confusion: [
      "❌ Ammonia burns in air with a green flame. ✅ NH₃ does not burn in air; in pure oxygen it burns with a greenish-yellow flame giving N₂ and water.",
      "❌ CuSO₄ + NH₃ gives only a blue precipitate. ✅ Excess NH₃ dissolves the Cu(OH)₂ precipitate into the deep-blue tetraammine complex [Cu(NH₃)₄]²⁺.",
      "❌ Mercurous nitrate paper blackens with chlorine. ✅ The blackening (Hg₂(NO₃)₂ → Hg) is the specific test for ammonia, not for Cl₂.",
    ],
  },
  "oxyacids-nitrogen": {
    confusion: [
      "❌ HNO₂ and HNO₃ have the same oxidation state of nitrogen. ✅ N is +3 in HNO₂ but +5 in HNO₃ — the extra oxygen raises the oxidation number.",
      "❌ Oxyacids of nitrogen are all strong acids. ✅ HNO₂ is a weak, unstable acid (decomposes to NO and HNO₃); only HNO₃ is a strong acid.",
      "❌ Hyponitrous acid is HNO. ✅ Hyponitrous acid is H₂N₂O₂ (N = +1); HNO (nitroxyl) is a different, rarer species.",
    ],
  },
  "nitric-acid-oxidising": {
    confusion: [
      "❌ HNO₃ reacts with metals like a normal acid, giving H₂. ✅ Because N is already +5, HNO₃ is reduced instead — metals give NO₂/NO/N₂O, never H₂ (except Mg with very dilute acid).",
      "❌ Iron dissolves freely in concentrated HNO₃. ✅ Cold concentrated HNO₃ passivates Fe, Al and Cr by an oxide film — dissolution needs dilute acid or warming.",
      "❌ The brown fumes with Cu are HNO₃ vapour. ✅ The brown gas is NO₂, the reduction product of the acid acting as oxidant.",
    ],
  },
  "halogens-topic": {
    exercises: [
      { id: "1", question: "Arrange F₂, Cl₂, Br₂, I₂ by oxidising power and bond energy trend.", steps: ["E° falls down the group: +2.87, +1.36, +1.09, +0.54 V", "Oxidising power F₂ > Cl₂ > Br₂ > I₂", "Bond energy peaks at Cl₂ (F₂ is weakened by lone-pair repulsion)"], answer: "F₂ > Cl₂ > Br₂ > I₂; bond energy F₂ < Cl₂ > Br₂ > I₂." },
      { id: "2", question: "Write the reactions of Cl₂ with water and with hot NaOH.", steps: ["Cl₂ + H₂O → HCl + HOCl (bleaching agent)", "Hot, concentrated: 3Cl₂ + 6NaOH → 5NaCl + NaClO₃ + 3H₂O", "Cold, dilute gives NaCl + NaOCl"], answer: "Hydrolysis to HOCl; disproportionation to chloride + chlorate when hot." },
      { id: "3", question: "State the tests for Cl₂, Br₂ and I₂.", steps: ["Cl₂ — bleaches moist litmus; turns starch–iodide blue", "Br₂ — orange-brown layer in CHCl₃", "I₂ — violet layer in CHCl₃; blue with starch"], answer: "Litmus bleaching; CHCl₃ layer orange-brown vs violet." },
    ],
    examNotes: [
      "Comparative halogen answers must run down the group in one fixed order: state, colour, oxidising power, reaction with water/alkali, reducing power of halides.",
      "Haloacids: reducing strength and acidity both increase HCl < HBr < HI because the H–X bond weakens down the group.",
    ],
  },
  "halogen-tests": {
    confusion: [
      "❌ Starch paper blue means chlorine is present. ✅ Blue starch is the iodine test; Cl₂ only turns it blue indirectly by liberating I₂ from iodide.",
      "❌ Br₂ and I₂ look the same in water. ✅ Br₂ water is orange-yellow, I₂ water is brown; in CHCl₃ the layers differ sharply — orange-brown vs violet.",
      "❌ Bleaching by chlorine is permanent like SO₂ bleaching. ✅ Cl₂ bleaches by oxidation (permanent); SO₂ bleaches by reduction (re-oxidises in air, temporary).",
    ],
  },
  "haloacids": {
    confusion: [
      "❌ HF is the strongest haloacid. ✅ HF is the weakest in water — strong H-bonding and the tight H–F bond hold the proton; acidity rises HCl < HBr < HI.",
      "❌ HI is a weaker reducer than HCl. ✅ The reverse: HI reduces readily (H–I bond weakest), liberating I₂ even with mild oxidants.",
      "❌ All haloacids fume in moist air. ✅ Only HCl fumes strongly (white HCl mist with NH₃); HF is handled in plastic because it attacks glass.",
    ],
  },
  "carbon-allotropes": {
    exercises: [
      { id: "1", question: "Name the crystalline and amorphous allotropes of carbon.", steps: ["Crystalline — diamond, graphite, fullerene (C₆₀)", "Amorphous — charcoal, coke, lamp black, gas carbon", "Same element, different bonding/structure"], answer: "Diamond, graphite, C₆₀; charcoal, coke, lamp black." },
      { id: "2", question: "Contrast the structures and uses of diamond and graphite.", steps: ["Diamond — sp³, 3-D tetrahedral network, hardest natural solid, abrasive/jewellery", "Graphite — sp², hexagonal layers, mobile π electrons, lubricant/electrodes", "Layered vs network bonding explains every property"], answer: "Diamond = 3-D sp³ network; graphite = layered sp² with delocalised electrons." },
      { id: "3", question: "Describe the fullerene C₆₀ structure.", steps: ["Truncated icosahedron — 20 hexagons + 12 pentagons", " football-shaped cage, ~7 Å diameter", "Soluble in organic solvents; hosts metal atoms inside"], answer: "A hollow football-shaped cage of 60 sp² carbons." },
      { id: "4", question: "Why does CO act as a reducing agent in metallurgy?", steps: ["C +2 → +4 on becoming CO₂", "Readily removes oxygen from oxides", "Fe₂O₃ + 3CO → 2Fe + 3CO₂"], answer: "CO is oxidised to CO₂, pulling oxygen out of metal oxides." },
    ],
    examNotes: [
      "Allotropy questions want: definition, names of allotropes, and one property difference explained by structure (diamond vs graphite is the standard pair).",
      "CO hazards: it binds haemoglobin ~200× stronger than O₂ → carboxyhaemoglobin, tissue anoxia — quote this in 'why CO is poisonous'.",
    ],
  },
  "carbon-monoxide": {
    confusion: [
      "❌ CO₂ and CO are equally toxic. ✅ CO₂ is a simple asphyxiant; CO is a chemical poison that locks O₂ off haemoglobin.",
      "❌ CO is an acidic oxide like CO₂. ✅ CO is a neutral oxide — it does not react with water, acids or bases to form salts.",
      "❌ CO cannot be a reducing agent because carbon is not in a high state. ✅ CO's reducing power comes from rising to the stable +4 state (CO₂) — the basis of blast-furnace chemistry.",
    ],
  },
  "phosphorus-topic": {
    exercises: [
      { id: "1", question: "Name the allotropes of phosphorus.", steps: ["White (yellow) phosphorus — P₄, waxy, stored under water", "Red phosphorus — polymeric, stable", "Black phosphorus — most stable, layered"], answer: "White, red and black phosphorus." },
      { id: "2", question: "Prepare phosphine in the laboratory.", steps: ["Heat white P with concentrated NaOH solution", "P₄ + 3NaOH + 3H₂O → PH₃ + 3NaH₂PO₂", "Impure gas; pass through KOH/hippuric acid to remove P₂H₄"], answer: "White phosphorus + hot NaOH gives PH₃ (spontaneously flammable impurities removed)." },
      { id: "3", question: "State the basic and reducing nature of PH₃.", steps: ["Larger P atom — lone pair less available than N → weaker base than NH₃", "Strong reducer — precipitates metals from salt solutions", "Burns to P₂O₅"], answer: "Weak base, strong reducing agent." },
    ],
  },
  "phosphine-confusion": {
    confusion: [
      "❌ PH₃ is as basic as NH₃. ✅ The P lone pair is diffuse and less available; PH₃ is a far weaker base than ammonia.",
      "❌ PH₃ can be collected over water like NH₃. ✅ It can, but the gas may contain P₂H₄ which ignites spontaneously — jars must not contain air.",
      "❌ Phosphine is harmless like ammonia. ✅ PH₃ is highly toxic (garlic odour, attacks the nervous system); NH₃ is only an irritant.",
    ],
  },
  "sulphur-topic": {
    exercises: [
      { id: "1", question: "Name the allotropes of sulphur and one use of sulphur.", steps: ["Rhombic (α) — stable below 96 °C", "Monoclinic (β) — stable 96–119 °C", "Plastic (amorphous); uses — vulcanising rubber, H₂SO₄, fungicides"], answer: "Rhombic, monoclinic, plastic sulphur; used in rubber vulcanisation." },
      { id: "2", question: "How is H₂S prepared in Kipp's apparatus?", steps: ["FeS + dilute H₂SO₄ → FeSO₄ + H₂S", "Kipp's apparatus gives the gas intermittently by lifting/lowering the acid", "Holes and reservoir control contact"], answer: "FeS + dil. H₂SO₄ in Kipp's apparatus — continuous supply on demand." },
      { id: "3", question: "State three properties of H₂S.", steps: ["Acidic — dibasic, turns blue litmus red", "Reducing — decolourises KMnO₄, converts HNO₃ to NO₂", "Analytical reagent — coloured metal sulphides (black PbS, yellow CdS)"], answer: "Weak dibasic acid, strong reducer, group reagent in qualitative analysis." },
      { id: "4", question: "Write the reaction showing SO₂ as both oxidant and reductant.", steps: ["Reductant: SO₂ + 2H₂S → 3S + 2H₂O", "Oxidant: 2H₂S + SO₂ (S reduced from +4 to 0)", "Also reduces KMnO₄; bleaches by reduction"], answer: "SO₂ + 2H₂S → 3S + 2H₂O (it reduces H₂S while being reduced itself — S from both)." },
    ],
    examNotes: [
      "SO₂ bleaching is by reduction — temporary (colour returns on oxidation in air); contrast with Cl₂ (oxidation, permanent).",
      "H₂SO₄ triple character: strong dibasic acid, oxidant when hot/concentrated (Cu → SO₂), dehydrating agent (sugar → carbon).",
    ],
  },
  "sulphur-dioxide": {
    confusion: [
      "❌ SO₂ bleaches permanently like chlorine. ✅ SO₂ bleaches by reduction; air re-oxidises the colour — the bleach is temporary.",
      "❌ SO₂ turns acidified dichromate green by oxidation. ✅ The green Cr³⁺ appears because SO₂ reduces orange Cr₂O₇²⁻ — SO₂ is the reducing agent.",
      "❌ SO₂ and CO₂ give the same test. ✅ Both turn lime water milky, but SO₂ additionally decolourises KMnO₄ — that distinction identifies SO₂.",
    ],
  },
  "sulphuric-acid-confusion": {
    confusion: [
      "❌ Dilute H₂SO₄ oxidises copper. ✅ Only hot concentrated H₂SO₄ oxidises Cu (giving SO₂); dilute acid with Cu gives no reaction since Cu is below hydrogen.",
      "❌ The charring of sugar by H₂SO₄ is simple dissolving. ✅ It is chemical dehydration — H and O are removed as water, leaving carbon.",
      "❌ H₂SO₄ is monobasic. ✅ It is dibasic — two replaceable H⁺, giving two series of salts (sulphates and bisulphates).",
    ],
  },
  "thiosulphate": {
    exercises: [
      { id: "1", question: "Write the formula of sodium thiosulphate and its use in titration.", steps: ["Na₂S₂O₃·5H₂O (hypo)", "Iodometry: 2S₂O₃²⁻ + I₂ → S₄O₆²⁻ + 2I⁻", "Starch indicator at the end point"], answer: "Na₂S₂O₃·5H₂O — standard titrant for iodine." },
      { id: "2", question: "State the photographic use of hypo.", steps: ["Fixer dissolves unexposed AgBr", "AgBr + 2S₂O₃²⁻ → [Ag(S₂O₃)₂]³⁻ + Br⁻", "Image is fixed after removal of unused AgBr"], answer: "It removes unexposed AgBr as a soluble complex." },
      { id: "3", question: "What happens when hypo reacts with dilute HCl?", steps: ["S₂O₃²⁻ + 2H⁺ → SO₂ + S↓ + H₂O", "White/yellow sulphur precipitates", "SO₂ smell — the gas"], answer: "Yellow sulphur + SO₂ — the classic decomposition with acid." },
    ],
  },
  "haber-process-topic": {
    confusion: [
      "❌ Higher temperature gives more ammonia. ✅ The reaction is exothermic — high T shifts equilibrium back; 450–500 °C is a rate–yield compromise, not a yield maximum.",
      "❌ The catalyst increases the amount of NH₃ at equilibrium. ✅ Fe catalyst only shortens the time to equilibrium; K is untouched.",
      "❌ N₂ and H₂ react completely in the converter. ✅ Only ~15% converts per pass; unreacted gas is recycled — the flow sheet shows the recycle loop.",
    ],
  },
  "ostwald-process": {
    confusion: [
      "❌ Ostwald's process makes nitric acid from nitrogen gas directly. ✅ It oxidises ammonia (from Haber) to NO, then NO₂, then absorbs in water — N₂ itself is too inert to start with.",
      "❌ The platinum catalyst is consumed in the process. ✅ Pt/Rh gauze is a catalyst; it is poisoned by impurities but not consumed.",
      "❌ NO₂ dissolves in water giving only HNO₃. ✅ 3NO₂ + H₂O → 2HNO₃ + NO — the NO must be re-oxidised and recycled.",
    ],
  },
  "contact-process": {
    confusion: [
      "❌ SO₃ is dissolved directly in water to make H₂SO₄. ✅ Direct absorption gives acid mist; SO₃ is absorbed in 98% H₂SO₄ to form oleum (H₂S₂O₇), then diluted.",
      "❌ V₂O₅ raises the yield of SO₃. ✅ Like all catalysts it only speeds equilibrium; the yield is set by T, P and the 2:1 mole contraction.",
      "❌ The process runs at atmospheric pressure for best yield. ✅ Higher pressure favours SO₃ (fewer moles), but 1–2 atm suffices because conversion is already ~97% at optimum temperature.",
    ],
  },
  "diaphragm-cell": {
    confusion: [
      "❌ Brine electrolysis gives Na metal at the cathode. ✅ In aqueous NaCl, water is reduced — H₂ evolves and NaOH forms; Na metal needs fused NaCl (Down's cell).",
      "❌ The diaphragm is there to increase current. ✅ It separates Cl₂ (anode) from NaOH/H₂ (cathode) so the products do not recombine to bleach/hypochlorite.",
      "❌ Chlorine and NaOH leave together as one product. ✅ They are the two co-products collected at opposite sides of the cell.",
    ],
  },
  "solvay-process": {
    confusion: [
      "❌ The Solvay process produces NaOH. ✅ It produces sodium carbonate (Na₂CO₃); NaOH comes from the diaphragm cell or lime-soda process.",
      "❌ Ammonia is a raw material consumed in the process. ✅ NH₃ is recycled — CO₂ + NH₃ + H₂O make the bicarbonate, and NH₃ is recovered from the mother liquor with lime.",
      "❌ NaHCO₃ is the final commercial product. ✅ NaHCO₃ is the intermediate; heating (calcination) gives light soda ash Na₂CO₃.",
    ],
  },
  "fertilizers-urea": {
    confusion: [
      "❌ Urea is made directly from ammonia and urea stock. ✅ NH₃ + CO₂ under pressure form ammonium carbamate, which dehydrates to urea — two steps, one flow sheet.",
      "❌ All chemical fertilisers supply nitrogen. ✅ They class as N, P and K fertilisers — urea (N), superphosphate (P), muriate of potash (K).",
      "❌ More fertiliser always means more crop. ✅ Overuse burns plants, pollutes groundwater (nitrate) and eutrophies rivers — dose matters.",
    ],
  },
};
