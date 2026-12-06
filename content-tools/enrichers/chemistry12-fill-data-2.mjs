// Chemistry XII empty-tab fill data — part 2: general/organic fundamentals,
// hydrocarbons, alcohols/phenols/ethers, aldehydes/ketones/acids, amines,
// biomolecules, chemistry in everyday life.

export const TOPICS = {
  "purification-analysis": {
    exercises: [
      { id: "1", question: "Name three purification methods and the property each uses.", steps: ["Sublimation — solid→gas directly (camphor, naphthalene)", "Crystallisation — solubility difference (impure sugar/salt)", "Distillation — boiling-point difference (liquid mixtures)"], answer: "Sublimation, crystallisation, distillation (also fractional, steam, chromatography)." },
      { id: "2", question: "When is steam distillation preferred?", steps: ["Compound is steam-volatile and immiscible with water", "Decomposes at its own b.p.", "p_total = p_water + p_organic → distils below 100 °C"], answer: "For steam-volatile, water-immiscible, heat-sensitive liquids (aniline, o-nitrophenol)." },
      { id: "3", question: "State the tests for C, H, N, S and halogens (Lassaigne frame).", steps: ["C/H — burn: CO₂ turns lime water milky; H₂O anhydrous CuSO₄ blue", "N — Prussian blue Fe₄[Fe(CN)₆]₃", "S — violet nitroprusside; halogens — AgX colours"], answer: "Combustion for C/H; sodium-fusion tests for N, S, X." },
      { id: "4", question: "Define the Dumas and Kjeldahl methods.", steps: ["Dumas — N converted to N₂, measured volume → %N", "Kjeldahl — N → NH₄⁺ → NH₃ distilled, titrated", "Kjeldahl fails for nitro/azo N"], answer: "Dumas measures N₂ volume; Kjeldahl titrates NH₃ (nitro compounds excluded)." },
    ],
    numericals: [
      "Dumas: 0.30 g compound gives 224 mL N₂ at STP → mass N = 0.224 L × 1.25 g/L = 0.28 g → %N = (0.28/0.30) × 100 ≈ 93%.",
      "Kjeldahl: 0.5 g compound needs 10 mL 0.5 M H₂SO₄ for NH₃ → %N = (1.4 × normality × volume of acid)/mass = (1.4 × 0.5 × 10)/0.5 = 14%.",
    ],
    examNotes: [
      "Choose-the-method questions: quote the physical property each method exploits — one property = one mark.",
      "Kjeldahl's limitation (nitro/azo/diazo N) is a standing 1-mark question — memorise it.",
    ],
    mcs: [
      { question: "A liquid purified by steam distillation must be:", options: ["Soluble in water", "Steam-volatile and immiscible with water", "Decomposing in steam", "Non-volatile"], answer: "B", explanation: "It distils with steam below 100 °C only if immiscible and volatile in steam." },
      { question: "Prussian blue in Lassaigne's test confirms:", options: ["Sulphur", "Nitrogen", "Halogens", "Phosphorus"], answer: "B", explanation: "Fe₄[Fe(CN)₆]₃ from NaCN + Fe salts." },
      { question: "Kjeldahl's method fails for:", options: ["Amines", "Amides", "Nitro compounds", "Proteins"], answer: "C", explanation: "Nitro/azo N is not converted to NH₄⁺ under the conditions." },
      { question: "Chromatography separates components based on:", options: ["Boiling point", "Differential adsorption/distribution between phases", "Density", "Magnetic moment"], answer: "B", explanation: "Different affinities for stationary vs mobile phase." },
    ],
    specialNotes: [
      "Fractional distillation vs simple: use fractional when b.p. difference is small (<25 K) — petroleum and ethanol-water both need the column.",
      "Carius method (halogens/S via AgX/BaSO₄ precipitates) complements Lassaigne — name both when asked for quantitative halogen analysis.",
    ],
    importantTasks: [
      "Match six mixtures to their best purification method with one-line reasons.",
      "Write the Lassaigne test chain for a compound containing both N and S (NaSCN trap).",
    ],
    confusion: [
      "❌ Distillation and fractional distillation are interchangeable. ✅ Simple distillation needs a large b.p. gap; fractional works for close-boiling liquids via repeated condensation on the column.",
    ],
  },
  "electronic-effects": {
    exercises: [
      { id: "1", question: "Define inductive, resonance and hyperconjugation effects.", steps: ["Inductive — permanent σ-bond electron shift (−I: NO₂, Cl; +I: alkyl)", "Resonance — π/lone-pair delocalisation (+R: –OH, –NH₂; −R: –NO₂, –CHO)", "Hyperconjugation — σ(C–H) delocalisation with adjacent π/p (no-bond resonance)"], answer: "Three electron-displacement effects: σ-shift, π-delocalisation, C–H σ-delocalisation." },
      { id: "2", question: "Explain hyperconjugation in propene and the ethyl carbocation.", steps: ["α C–H σ bonds overlap the adjacent p/π system", "Propene: three α-H stabilize the C=C (more H → more stable alkene)", "C₂H₅⁺: three hyperconjugative structures delocalise the + charge"], answer: "σ(C–H) donation into the adjacent empty/π system stabilises both." },
      { id: "3", question: "Rank carbocation stability: CH₃⁺, C₂H₅⁺, (CH₃)₂CH⁺, (CH₃)₃C⁺.", steps: ["Hyperconjugative H count: 0, 3, 6, 9", "+I donation also rises with alkyl groups", "Tertiary most stable"], answer: "CH₃⁺ < C₂H₅⁺ < (CH₃)₂CH⁺ < (CH₃)₃C⁺." },
    ],
    numericals: [
      "Acidity: Cl₃CCOOH (−I ×3) > Cl₂CHCOOH > ClCH₂COOH > CH₃COOH — each Cl adds one −I contribution.",
      "Alkene stability by hyperconjugative H count: 2-methyl-2-butene (9 α-H) > 2-pentene (5) > 1-pentene (2).",
    ],
    examNotes: [
      "Keep the effects' channels distinct: induction = σ bonds, short-range; resonance = π system, long-range; hyperconjugation = σ(C–H)→p/π — write all three labels.",
      "Stability comparisons must name the effect used for EACH ranking step (Markovnikov via carbocation hyperconjugation, acidity via −I).",
    ],
    mcs: [
      { question: "Hyperconjugation involves delocalisation of:", options: ["π electrons only", "σ electrons of C–H with an adjacent π/empty p orbital", "Lone pairs", "d electrons"], answer: "B", explanation: "No-bond resonance between C–H σ and the neighbouring system." },
      { question: "Which group shows the strongest −I effect?", options: ["–CH₃", "–Cl", "–NO₂", "–OH"], answer: "C", explanation: "–NO₂ is the strongest common −I group." },
      { question: "More α-hydrogens on an alkene give:", options: ["Less stability", "More stability via hyperconjugation", "No change", "Lower boiling point"], answer: "B", explanation: "More hyperconjugative structures → more stable alkene (Saytzeff link)." },
    ],
    specialNotes: [
      "Resonance beats induction in orientation questions — halogens (−I) are still o/p-directors because +R wins for orientation.",
      "Carbanion stability is the mirror image of carbocation: methyl > primary > secondary > tertiary — opposite order, worth quoting.",
    ],
    importantTasks: [
      "Draw the hyperconjugative structures of the ethyl carbocation (three no-bond forms).",
      "Rank three acids and three carbocations justifying each step with the effect named.",
    ],
  },
  "substitution-reactions": {
    exercises: [
      { id: "1", question: "Contrast SN1 and SN2 mechanisms.", steps: ["SN1 — two steps, carbocation intermediate, racemisation, 3° > 2° > 1°, polar protic solvent", "SN2 — one step, backside attack, inversion (Walden), 1° > 2° > 3°, polar aprotic solvent", "Rate: k[RX] vs k[RX][Nu]"], answer: "SN1 unimolecular via carbocation; SN2 bimolecular concerted with inversion." },
      { id: "2", question: "Why does hydrolysis of 2-bromo-2-methylpropane follow SN1?", steps: ["Tertiary carbocation is highly stable (hyperconjugation/+I)", "Steric hindrance blocks backside attack", "Polar protic solvent stabilises the ion pair"], answer: "Stable 3° carbocation → unimolecular ionisation is the fast path." },
      { id: "3", question: "Define electrophilic aromatic substitution with the nitration sequence.", steps: ["Electrophile (NO₂⁺) attacks the π ring → σ-complex", "Deprotonation restores aromaticity", "HNO₃ + 2H₂SO₄ → NO₂⁺ + H₃O⁺ + 2HSO₄⁻"], answer: "E⁺ attack + H⁺ loss = substitution that keeps the ring aromatic." },
      { id: "4", question: "Why do halogens deactivate yet direct o/p?", steps: ["−I withdrawal lowers ring electron density (deactivation)", "+R lone-pair donation stabilises o/p σ-complex", "Resonance donation wins the orientation"], answer: "−I deactivates; +R directs o/p — the two effects act on different properties." },
    ],
    numericals: [
      "SN1 rate unaffected by doubling [Nu⁻]; SN2 rate doubles — the diagnostic experiment for mechanism assignment.",
      "Solvolysis rates: t-BuBr hydrolyses 10⁵× faster than MeBr (carbocation stability) — quote the qualitative ratio.",
    ],
    examNotes: [
      "Mechanism answers need: steps, intermediates, rate law, stereochemistry, reactivity order — the five-item frame covers every variant.",
      "Energy diagrams: SN1 two humps (carbocation minimum), SN2 one hump (transition state) — draw and label them.",
    ],
    mcs: [
      { question: "SN2 reactions proceed with:", options: ["Racemisation", "Inversion of configuration", "Retention", "No stereochemistry"], answer: "B", explanation: "Backside attack inverts the stereocentre (Walden inversion)." },
      { question: "Which undergoes SN1 fastest?", options: ["CH₃Br", "C₂H₅Br", "(CH₃)₂CHBr", "(CH₃)₃CBr"], answer: "D", explanation: "Most stable carbocation forms fastest." },
      { question: "The rate law of an SN2 reaction is:", options: ["k[RX]", "k[Nu]", "k[RX][Nu]", "k[RX]²"], answer: "C", explanation: "Bimolecular — both reactants in the rate-determining step." },
    ],
    specialNotes: [
      "Solvent effect: polar protic favours SN1 (stabilises ions); polar aprotic favours SN2 (naked nucleophile) — one line each.",
      "Aryl halides resist both SN1/SN2 (partial double-bond C–X, sp² backside blocked) — the classic exception question.",
    ],
    importantTasks: [
      "Tabulate SN1 vs SN2 across five rows: steps, rate law, stereochemistry, substrate order, solvent.",
      "Draw both energy profiles and mark the intermediates/transition states.",
    ],
  },
  "radical-reactions": {
    exercises: [
      { id: "1", question: "Describe the three stages of a free-radical chain reaction.", steps: ["Initiation — Cl₂ →(hv) 2Cl•", "Propagation — Cl• + CH₄ → CH₃• + HCl; CH₃• + Cl₂ → CH₃Cl + Cl•", "Termination — radical + radical → molecule"], answer: "Initiation, propagation (chain-carrying), termination." },
      { id: "2", question: "Predict the major monochlorination product of 2-methylpropane and explain.", steps: ["H abstraction forms radicals", "3° radical (from the tertiary H) most stable", "Major product: 2-chloro-2-methylpropane"], answer: "2-chloro-2-methylpropane — via the most stable tertiary radical." },
      { id: "3", question: "State two reactions that proceed by free-radical mechanisms.", steps: ["Alkane halogenation (UV)", "Anti-Markovnikov HBr addition (peroxide effect)", "Also polymerisation and combustion"], answer: "Alkane halogenation; peroxide-effect HBr addition." },
    ],
    numericals: [
      "Chlorination product ratio from statistical vs stability: methane → CH₃Cl is clean; propane gives 1-chloro (43%) vs 2-chloro (57%) — stability beats statistics.",
      "Anti-Markovnikov HBr on propene gives 1-bromopropane — Br• adds to the terminal carbon to leave the more stable radical.",
    ],
    examNotes: [
      "Chain answers must name all three stages with one equation each — a missing termination step costs a mark.",
      "Radical stability order 3° > 2° > 1° decides regioselectivity — quote it before predicting the major product.",
    ],
    mcs: [
      { question: "Free radicals are formed by:", options: ["Heterolytic fission", "Homolytic fission", "Proton transfer", "Coordination"], answer: "B", explanation: "Each fragment takes one electron." },
      { question: "The peroxide effect operates with:", options: ["HCl", "HBr", "HI", "All HX"], answer: "B", explanation: "Only HBr's chain energetics favour the radical path." },
      { question: "Chain termination involves:", options: ["Radical + molecule", "Radical + radical", "UV light", "Catalyst"], answer: "B", explanation: "Two radicals combine/consume the unpaired electrons." },
    ],
    specialNotes: [
      "Light/heat/peroxides initiate radical chains — removing the initiator stops halogenation; the dark condition is the standard control.",
      "Radical inhibitors (BHT, vitamin E) trap radicals — connect to food preservation for an applied line.",
    ],
    importantTasks: [
      "Write the full chain mechanism for methane chlorination with nine correct equations.",
      "Predict the major product of 2-methylbutane monobromination (2-bromo-2-methylbutane) with reasoning.",
    ],
  },
  "organic-reactions-overview": {
    exercises: [
      { id: "1", question: "Classify organic reactions into four broad types.", steps: ["Substitution — one group replaces another (SN, free-radical, EAS)", "Addition — atoms add across unsaturation (electrophilic, nucleophilic)", "Elimination — atoms removed forming unsaturation (E1/E2, dehydration)", "Rearrangement + oxidation/reduction as further classes"], answer: "Substitution, addition, elimination, rearrangement." },
      { id: "2", question: "Contrast E1 and E2 eliminations.", steps: ["E1 — via carbocation, 3° favoured, competes with SN1", "E2 — concerted, needs anti-periplanar H, strong base", "Both follow Saytzeff (more substituted alkene) unless bulky base (Hofmann)"], answer: "E1 two-step via carbocation; E2 one-step concerted." },
      { id: "3", question: "Define oxidation and reduction in organic chemistry.", steps: ["Oxidation — gain of O/loss of H (KMnO₄, K₂Cr₂O₇)", "Reduction — gain of H/loss of O (LiAlH₄, H₂/Ni)", "Examples: ethanol → ethanal → ethanoic acid (oxidation ladder)"], answer: "O/H bookkeeping with named reagents for each direction." },
    ],
    numericals: [
      "Dehydration of 2-methyl-2-butanol gives 2-methyl-2-butene as major product (Saytzeff) — count the β-H options.",
      "LiAlH₄ reduces CH₃CHO → CH₃CH₂OH (4 H per mole reagent); KMnO₄ oxidises it back through the aldehyde.",
    ],
    examNotes: [
      "Conversion questions (one compound → another): state reagents AND conditions for each step — bare names lose marks.",
      "Saytzeff vs Hofmann orientation: normal base gives the more substituted alkene; bulky base (t-BuOK) gives the less substituted — one line each.",
    ],
    mcs: [
      { question: "Dehydration of alcohols is a(n):", options: ["Addition", "Substitution", "Elimination", "Rearrangement"], answer: "C", explanation: "H₂O eliminated → alkene." },
      { question: "Hofmann product predominates with:", options: ["Small base", "Bulky base", "Acid catalyst", "Heat only"], answer: "B", explanation: "Bulky bases abstract the least hindered β-H." },
      { question: "LiAlH₄ reduces:", options: ["Alkenes", "Carbonyls to alcohols", "Aromatic rings", "Ethers"], answer: "B", explanation: "Hydride donor reduces C=O to C–OH." },
    ],
    specialNotes: [
      "Reagent table to memorise: KMnO₄/K₂Cr₂O₇ (oxidise), LiAlH₄/NaBH₄ (reduce), conc. H₂SO₄ (dehydrate), HX (substitute), X₂/FeX₃ (EAS).",
      "Rearrangements accompany carbocations (1,2-shifts) — mention hydride shift when SN1 products look 'wrong'.",
    ],
    importantTasks: [
      "Write the oxidation ladder: primary alcohol → aldehyde → acid with two reagent pairs.",
      "Give one example each of the four reaction classes with the moving electrons described.",
    ],
  },
  "alkanes-12": {
    exercises: [
      { id: "1", question: "Describe conformational isomerism in ethane.", steps: ["Rotation about the C–C σ bond", "Staggered (60° dihedral) — minimum energy", "Eclipsed (0°) — maximum, repulsion between bonds"], answer: "Staggered and eclipsed conformers, interconverting freely (energy barrier ~12.5 kJ/mol)." },
      { id: "2", question: "Write the free-radical halogenation of methane fully.", steps: ["Initiation: Cl₂ → 2Cl• (UV)", "Propagation: Cl• + CH₄ → CH₃• + HCl; CH₃• + Cl₂ → CH₃Cl + Cl•", "Termination: CH₃• + Cl• → CH₃Cl (also Cl•+Cl•, CH₃•+CH₃•)"], answer: "Chain reaction giving CH₃Cl (then CH₂Cl₂, CHCl₃, CCl₄ in succession)." },
      { id: "3", question: "State the products of controlled oxidation of methane and complete combustion.", steps: ["Controlled (MoO₃): CH₃OH or HCHO", "Complete: CO₂ + 2H₂O + 890 kJ/mol", "Incomplete: C (soot) or CO"], answer: "CH₃OH/HCHO; CO₂ + H₂O; soot/CO if O₂ limited." },
    ],
    numericals: [
      "Combustion of 16 g CH₄ releases 890 kJ → 4 g gives 222.5 kJ (heat-per-gram scaling).",
      "Conformer energy: eclipsed ethane is ~12.5 kJ/mol above staggered — the barrier to rotation.",
    ],
    examNotes: [
      "Conformations: draw Newman projections for staggered/eclipsed ethane and label the dihedral angles (60°/0°) — the diagram is the answer.",
      "Radical halogenation: all three stages with equations; mention successive substitution products for full marks.",
    ],
    mcs: [
      { question: "The most stable conformer of ethane is:", options: ["Eclipsed", "Staggered", "Gauche", "All equal"], answer: "B", explanation: "Bond repulsion minimised at 60° dihedral separation." },
      { question: "Alkanes undergo halogenation by:", options: ["Electrophilic addition", "Free-radical substitution", "Nucleophilic substitution", "Elimination"], answer: "B", explanation: "UV-initiated radical chain replacing H by X." },
      { question: "Controlled oxidation of methane can give:", options: ["CO₂ only", "Methanol/formaldehyde", "Ethane", "Acetylene"], answer: "B", explanation: "Partial oxidation inserts oxygen without full combustion." },
    ],
    specialNotes: [
      "Newman vs sawhorse projections both show conformations — practise converting between them for diagram marks.",
      "Alkanes are inert because C–C and C–H σ bonds are strong and non-polar — their reactions need UV, heat or catalysts.",
    ],
    importantTasks: [
      "Draw Newman projections of ethane through one full 360° rotation and mark energy maxima/minima.",
      "Write the combustion enthalpy calculation for one mole of propane.",
    ],
  },
  "alkenes-12": {
    exercises: [
      { id: "1", question: "Explain geometrical isomerism in 2-butene and its stability order.", steps: ["Restricted C=C rotation locks configurations", "cis — CH₃ same side (dipole ≠ 0)", "trans — opposite sides, more stable (less steric strain)"], answer: "cis- and trans-2-butene; trans more stable." },
      { id: "2", question: "State Markovnikov's rule with the peroxide-effect exception.", steps: ["H⁺ adds to the H-rich carbon (more stable carbocation route)", "Peroxides switch HBr to a radical chain → anti-Markovnikov", "Applies to HBr only"], answer: "CH₃CH=CH₂ + HBr → 2-bromopropane; with peroxide → 1-bromopropane." },
      { id: "3", question: "Describe ozonolysis and its use.", steps: ["O₃ adds to C=C → ozonide", "Zn/H₂O cleaves to carbonyls", "Fragments reveal the double bond position"], answer: "Reductive ozonolysis locates the C=C in unknown alkenes." },
      { id: "4", question: "Write the addition of HBr to propene showing the carbocation step.", steps: ["H⁺ attacks → secondary carbocation CH₃–C⁺H–CH₃", "Br⁻ attacks the planar cation", "Product: 2-bromopropane"], answer: "Via the more stable 2° carbocation → Markovnikov product." },
    ],
    numericals: [
      "Ethene + Br₂: 1 mol C₂H₄ (28 g) consumes 1 mol Br₂ (160 g) — titration-based unsaturation counting.",
      "Ozonolysis of 2-butene gives 2 CH₃CHO (ethanal) — molecular formula reconstruction exercise.",
    ],
    examNotes: [
      "Always name the intermediate (carbocation/radical) and justify its stability — mechanism marks live there.",
      "Saytzeff in elimination vs Markovnikov in addition both point to the more substituted product — state the shared stability reason.",
    ],
    mcs: [
      { question: "Peroxide effect changes the orientation of addition of:", options: ["HCl", "HBr", "HI", "Br₂"], answer: "B", explanation: "Only HBr's radical chain gives the anti-Markovnikov product." },
      { question: "Ozonolysis of 2-butene yields:", options: ["2 HCHO", "2 CH₃CHO", "CH₃COCH₃ + HCHO", "Glyoxal"], answer: "B", explanation: "Symmetrical alkene cleaves to two ethanal molecules." },
      { question: "The intermediate in HBr addition to propene (no peroxide) is:", options: ["Free radical", "Secondary carbocation", "Primary carbocation", "Carbanion"], answer: "B", explanation: "Markovnikov path via the more stable 2° cation." },
    ],
    specialNotes: [
      "Alkene + cold dilute KMnO₄ → glycol (Baeyer test); hot concentrated KMnO₄ cleaves the bond — conditions decide the outcome.",
      "Polymerisation of ethene (radical, high P/T) links this unit to polythene — quote nCH₂=CH₂ → polymer.",
    ],
    importantTasks: [
      "Draw the energy diagram of HBr addition to propene marking the two possible carbocations.",
      "Reconstruct an alkene's structure from its ozonolysis products (one worked example).",
    ],
  },
  "alkynes-12": {
    exercises: [
      { id: "1", question: "Explain the acidic character of terminal alkynes.", steps: ["sp carbon (50% s-character) holds σ electrons tightly", "C–H bond strongly polarised", "Forms acetylides with Na/NH₃, AgNO₃, Cu₂Cl₂"], answer: "Terminal ≡C–H is proton-like — precipitates Ag₂C₂ (white) and Cu₂C₂ (red)." },
      { id: "2", question: "Write the hydration of ethyne (Kucherov reaction).", steps: ["Ethyne + H₂O --HgSO₄/H₂SO₄--> vinyl alcohol (enol)", "Enol tautomerises to acetaldehyde", "Internal alkynes give ketones (Markovnikov)"], answer: "CH≡CH + H₂O → CH₃CHO (via enol tautomerism)." },
      { id: "3", question: "Contrast addition to alkynes vs alkenes.", steps: ["Alkynes add 2 equivalents (alkene then alkane)", "First addition trans-dihaloalkene (anti)", "Electrophilic addition slightly slower (vinyl cation unstable)"], answer: "Two-stage addition; watch intermediate stereochemistry and stoichiometry (2 X₂)." },
    ],
    numericals: [
      "Ethyne + 2 Br₂: 26 g C₂H₄Br₂... — 1 mol C₂H₂ absorbs 2 mol Br₂ (320 g) vs alkene's 1 mol — stoichiometry test question.",
      "Acidity order: CH≡CH (pKₐ 25) > CH₂=CH₂ (44) > CH₄ (50) — quote the s-character link.",
    ],
    examNotes: [
      "Acetylide tests: ammoniacal AgNO₃ (white) and Cu₂Cl₂ (red) — terminal alkynes only; internal alkynes give no precipitate.",
      "Hydration answers must show the enol→keto tautomerism step — stopping at vinyl alcohol loses the mark.",
    ],
    mcs: [
      { question: "Terminal alkynes react with ammoniacal AgNO₃ giving:", options: ["Red ppt", "White ppt of silver acetylide", "No reaction", "Blue solution"], answer: "B", explanation: "Acidic ≡C–H forms AgC≡C–Ag." },
      { question: "Hydration of ethyne gives:", options: ["Ethanol", "Acetaldehyde", "Acetic acid", "Ethylene glycol"], answer: "B", explanation: "Enol intermediate tautomerises to CH₃CHO (Kucherov)." },
      { question: "The high acidity of ethyne is due to:", options: ["Low pKa of water", "50% s-character of sp carbon", "Weak C–C bond", "Presence of two H"], answer: "B", explanation: "More s-character holds electrons closer to carbon." },
    ],
    specialNotes: [
      "Ethyne burns with a very luminous sooty flame (oxy-acetylene ~3000 °C for welding) — an applied-use line for long answers.",
      "Preparation routes: CaC₂ + water and dehydrohalogenation — quote both with equations.",
    ],
    importantTasks: [
      "Write three addition reactions of ethyne (Br₂, HCl ×2, H₂O) with conditions.",
      "Explain why ethyne but not ethene reacts with sodium metal.",
    ],
  },
  "aromatic-12": {
    exercises: [
      { id: "1", question: "Explain the structure and stability of benzene.", steps: ["Planar hexagon, sp² carbons", "Six delocalised π electrons (Hückel 4n+2, n = 1)", "Resonance energy ≈ 150 kJ/mol; all C–C = 139 pm"], answer: "Aromatic π-sextet — equal bonds, extra stability, substitution over addition." },
      { id: "2", question: "Describe the mechanism of electrophilic substitution (nitration).", steps: ["Generate NO₂⁺: HNO₃ + 2H₂SO₄ → NO₂⁺ + H₃O⁺ + 2HSO₄⁻", "NO₂⁺ attacks ring → σ-complex (arenium ion)", "HSO₄⁻ removes H⁺ → nitrobenzene + H₂SO₄"], answer: "Three-step EAS: electrophile generation, σ-complex, deprotonation." },
      { id: "3", question: "State the directing effects of substituents with the two columns.", steps: ["o/p-directors: –CH₃, –OH, –NH₂, –Cl (donate/stabilise o,p σ-complex)", "m-directors: –NO₂, –SO₃H, –CHO, –COOH (withdraw)", "Activating vs deactivating tracks the same columns"], answer: "Donors → o/p (activate); withdrawers → m (deactivate); halogens = o/p but deactivating." },
    ],
    numericals: [
      "Toluene nitration gives ~58% o-, 4% m-, 38% p-nitrotoluene — the o/p-directing data set to quote.",
      "Benzene heat of hydrogenation 208 kJ/mol vs cyclohexatriene expectation 360 kJ/mol → resonance energy ≈ 152 kJ/mol.",
    ],
    examNotes: [
      "EAS mechanism: draw the σ-complex with the positive charge delocalised over three positions — the diagram is the core mark.",
      "Orientation questions need the σ-complex stability argument (donors stabilise o/p forms) — not just memorised lists.",
    ],
    mcs: [
      { question: "The electrophile in benzene nitration is:", options: ["NO₂⁻", "NO₂⁺", "NO⁺", "HNO₃"], answer: "B", explanation: "Nitronium ion generated by conc. H₂SO₄." },
      { question: "Which group is m-directing?", options: ["–OH", "–CH₃", "–NO₂", "–NH₂"], answer: "C", explanation: "–NO₂ withdraws by −R/−I → meta orientation." },
      { question: "Resonance energy of benzene is about:", options: ["15 kJ/mol", "150 kJ/mol", "1500 kJ/mol", "Zero"], answer: "B", explanation: "Measured from hydrogenation enthalpies." },
      { question: "Halogens direct incoming groups to:", options: ["meta", "ortho/para", "anywhere", "no substitution"], answer: "B", explanation: "−I deactivates but +R donation directs o/p." },
    ],
    specialNotes: [
      "Friedel–Crafts fails on strongly deactivated rings (nitrobenzene) — the standard exception to quote.",
      "Benzene's substituting-vs-adding behaviour is the definition-level evidence for aromaticity — open long answers with it.",
    ],
    importantTasks: [
      "Write the complete nitration mechanism with arrows described in words.",
      "Classify eight substituents into o/p and m columns and mark each as activating or deactivating.",
    ],
  },
  "alcohols": {
    exercises: [
      { id: "1", question: "Classify alcohols and give one preparation route each for 1°, 2° and 3°.", steps: ["1°/2°/3° by the carbon bearing –OH", "1° — hydroboration or Grignard + HCHO", "2° — Grignard + aldehyde; 3° — Grignard + ketone (or hydration of alkene)"], answer: "Classified by α-carbon substitution; Grignard additions give each class." },
      { id: "2", question: "Contrast the reactions of 1°, 2° and 3° alcohols with Luca's reagent.", steps: ["Conc. HCl + anhydrous ZnCl₂", "3° — immediate turbidity", "2° — minutes; 1° — no turbidity at room T"], answer: "Turbidity speed = carbocation stability order 3° > 2° > 1°." },
      { id: "3", question: "Write the dehydration of alcohols and its order of ease.", steps: ["conc. H₂SO₄/Al₂O₃, heat → alkene", "Ease: 3° > 2° > 1° (carbocation stability)", "Saytzeff product major"], answer: "3° dehydrates easiest; E1 via carbocation." },
      { id: "4", question: "Distinguish oxidation products of 1° and 2° alcohols.", steps: ["1° + K₂Cr₂O₇ → aldehyde → acid (distil off aldehyde to stop)", "2° → ketone (stops)", "3° — resistant (no α-H)"], answer: "1°→RCHO/RCOOH; 2°→R₂CO; 3° resists mild oxidation." },
    ],
    numericals: [
      "Victor Meyer test logic: nitroalkane → nitronic acid → red with HNO₂ = 1°, blue = 2°, colourless = 3° — classify given isomers.",
      "Dehydration temperature: ethanol → ether at 140 °C but ethene at 170 °C — same reagent, temperature decides.",
    ],
    examNotes: [
      "Classification tests: Luca's (3 fastest) and Victor Meyer (colour code) — quote both with the reason (carbocation/radical stability).",
      "Preparation answers: Grignard + carbonyl type determines alcohol class — state the pairing table.",
    ],
    mcs: [
      { question: "Luca's reagent is:", options: ["Conc. HCl + ZnCl₂", "HNO₃", "KMnO₄", "NaOH"], answer: "A", explanation: "Anhydrous ZnCl₂ in conc. HCl — tests alcohol class by turbidity speed." },
      { question: "Tertiary alcohols on oxidation give:", options: ["Aldehydes", "Ketones", "Acids", "Resist mild oxidation"], answer: "D", explanation: "No α-H on the carbinol carbon." },
      { question: "Ethanol + conc. H₂SO₄ at 140 °C gives:", options: ["Ethene", "Diethyl ether", "Ethyl hydrogen sulphate only", "Acetaldehyde"], answer: "B", explanation: "Two alcohol molecules condense — ether formation." },
    ],
    specialNotes: [
      "Glycerol (trihydric) tests: CuO/heat turns bismuth nitrate white and the acrolein smell distinguishes it — the polyhydric special case.",
      "Hydroboration gives anti-Markovnikov alcohol (1°) while direct hydration gives 2°/3° — the contrast pair to quote.",
    ],
    importantTasks: [
      "Tabulate 1°/2°/3° against Luca's, Victor Meyer and oxidation product columns.",
      "Write Grignard routes to 2-butanol and 2-methyl-2-propanol.",
    ],
  },
  "phenols": {
    exercises: [
      { id: "1", question: "Explain why phenol is acidic while ethanol is not.", steps: ["Phenoxide stabilised by resonance over the ring", "Ethoxide has no such delocalisation", "pKₐ: phenol ~10, ethanol ~16"], answer: "Resonance-stabilised phenoxide ion makes O–H loss favourable." },
      { id: "2", question: "Write the Kolbe–Schmidt reaction.", steps: ["Sodium phenoxide + CO₂ (125 °C, 5 atm)", "Salicylic acid sodium salt forms", "Acidification → salicylic acid (aspirin precursor)"], answer: "Phenoxide + CO₂ → o-hydroxybenzoic acid." },
      { id: "3", question: "Write the Reimer–Tiemann reaction.", steps: ["Phenol + CHCl₃ + aq. NaOH (60–70 °C)", "Dichlorocarbene electrophile attacks o-position", "Salicylaldehyde after hydrolysis"], answer: "Phenol → salicylaldehyde via :CCl₂ intermediate." },
      { id: "4", question: "State the electrophilic substitution reactions of phenol.", steps: ["Bromination — instant 2,4,6-tribromophenol (white ppt) even without catalyst", "Nitration — dilute HNO₃ gives o- and p-nitrophenol", "High activation by –OH (+R)"], answer: "Phenol reacts with bromine water directly — the standard test." },
    ],
    numericals: [
      "Phenol pKₐ ≈ 10 vs cyclohexanol ≈ 18 — the 10⁸ acidity gap from resonance stabilisation.",
      "p-Nitrophenol is more acidic than phenol (−I/−R of NO₂ stabilises phenoxide) — order: picric acid > p-nitrophenol > phenol > cyclohexanol.",
    ],
    examNotes: [
      "Acidity comparisons: electron-withdrawing groups strengthen phenol's acidity; donors weaken — quote one pair (p-nitrophenol vs p-cresol).",
      "Named reactions (Kolbe, Reimer–Tiemann) need reagents, conditions AND the product drawn — three parts each.",
    ],
    mcs: [
      { question: "Phenol with bromine water gives:", options: ["Monobromophenol", "2,4,6-tribromophenol (white ppt)", "No reaction", "Tribromoether"], answer: "B", explanation: "High ring activation substitutes all three o/p positions instantly." },
      { question: "Kolbe's reaction converts phenol to:", options: ["Salicylaldehyde", "Salicylic acid", "Phenyl acetate", "Anisole"], answer: "B", explanation: "CO₂ on sodium phenoxide → o-hydroxybenzoic acid." },
      { question: "Phenol is more acidic than ethanol because:", options: ["Phenol has more carbons", "Phenoxide is resonance-stabilised", "Ethoxide is resonance-stabilised", "Phenol is aromatic"], answer: "B", explanation: "Charge delocalisation over the ring stabilises the anion." },
    ],
    specialNotes: [
      "Phenol's –OH is activating o/p-directing despite the deactivating –OH inductive pull — resonance wins, same logic as halogens reversed.",
      "Phenol turns FeCl₃ violet (complex) — the distinguishing test from alcohols; quote it with Luca's contrast.",
    ],
    importantTasks: [
      "Write Kolbe and Reimer–Tiemann with conditions and products.",
      "Explain the acidity order: picric acid > phenol > cyclohexanol > ethanol.",
    ],
  },
  "ethers": {
    exercises: [
      { id: "1", question: "Prepare diethyl ether by continuous etherification.", steps: ["Excess ethanol + conc. H₂SO₄ at 140 °C", "Ethyl hydrogen sulphate intermediate", "Distil ether continuously (b.p. 35 °C)"], answer: "C₂H₅OH --140 °C--> C₂H₅OC₂H₅ + H₂O (intermolecular dehydration)." },
      { id: "2", question: "Write the cleavage of ethers by HI.", steps: ["Protonation of ether oxygen", "I⁻ attacks the less hindered carbon (SN2) for 1°/2°", "3° ethers cleave via carbocation (SN1)"], answer: "C₂H₅OC₂H₅ + HI → C₂H₅I + C₂H₅OH; excess HI → 2 C₂H₅I + H₂O." },
      { id: "3", question: "State the physical properties of ethers.", steps: ["Low b.p. (no O–H → no H-bonding between molecules)", "Water-soluble comparable to alcohols (H-bond acceptor)", "Highly flammable; peroxide formation on standing"], answer: "Volatile, fair water solubility, flammable, peroxide-forming." },
    ],
    numericals: [
      "Zeisel method: 1 mol OMe group liberates 1 mol CH₃I — gravimetric AgI measures alkoxy groups (0.1 mol → 23.5 g AgI).",
      "b.p. comparison: C₂H₅OC₂H₅ (35 °C) vs C₄H₁₀O isomer 1-butanol (118 °C) — H-bonding difference quantified.",
    ],
    examNotes: [
      "Ether cleavage: state which side the I⁻ attacks (less hindered, SN2) — the regiochemistry is the mark.",
      "Ethers as solvents: Grignard reactions need dry ether (coordinates Mg via lone pairs) — the applied use.",
    ],
    mcs: [
      { question: "Excess HI cleaves diethyl ether to give:", options: ["2 C₂H₅I + H₂O", "C₂H₅I + C₂H₅OH", "C₂H₅ + HI", "Ethylene"], answer: "A", explanation: "Both C–O bonds cleave with excess acid." },
      { question: "Etherification of ethanol at 140 °C is:", options: ["Intramolecular dehydration", "Intermolecular dehydration", "Oxidation", "Substitution by SO₄"], answer: "B", explanation: "Two molecules condense — ether, not alkene." },
      { question: "Ethers are less reactive than alcohols because:", options: ["No O atom", "No polar O–H bond", "Heavier", "Aromatic"], answer: "B", explanation: "The reactive O–H of alcohols is absent." },
    ],
    specialNotes: [
      "Old ether bottles form explosive peroxides — shake with FeSO₄ before distilling; a standard safety remark.",
      "Williamson synthesis (alkyl halide + sodium alkoxide) is the general ether route — asymmetric ethers need it; quote with one equation.",
    ],
    importantTasks: [
      "Write both HI-cleavage paths: SN2 for primary/secondary and SN1 for tertiary ethers.",
      "Compare b.p. and water solubility of ether vs its isomeric alcohol with the H-bonding reason.",
    ],
    confusion: [
      "❌ Ethers and alcohols of the same formula behave alike. ✅ C₂H₅OC₂H₅ and C₄H₉OH are functional isomers: no O–H bond means no H-bond donation — ethers are volatile, unreactive solvents, alcohols are higher-boiling and reactive.",
      "❌ Ether cleavage by HI gives alkene. ✅ Protonated ether undergoes C–O cleavage by I⁻ giving alkyl iodide (+ alcohol with 1 eq HI); alkenes form only from alcohol dehydration.",
    ],
  },
  "aldehydes-ketones": {
    exercises: [
      { id: "1", question: "Describe nucleophilic addition to the C=O group.", steps: ["Nu⁻ attacks the electrophilic carbon (π electrons to O)", "Tetrahedral alkoxide intermediate", "Protonation → addition product"], answer: "HCN → cyanohydrin; NaHSO₃ → bisulphite adduct; RMgX → alcohol." },
      { id: "2", question: "Why are aldehydes more reactive than ketones?", steps: ["+I of two alkyl groups reduces C⁺ character in ketones", "Steric crowding around the carbonyl carbon", "Both effects slow nucleophilic attack"], answer: "Ketones are less electrophilic and more hindered." },
      { id: "3", question: "State the distinguishing tests for aldehydes.", steps: ["Tollens' — silver mirror (RCHO → RCOO⁻)", "Fehling's — red Cu₂O ppt (aliphatic aldehydes only)", "Ketones fail both"], answer: "Tollens' mirror; Fehling's red precipitate." },
      { id: "4", question: "Explain the iodoform test.", steps: ["Methyl ketones CH₃CO– + I₂/NaOH → yellow CHI₃", "Also ethanol and 2° alcohols with CH₃CH(OH)– group", "Oxidation to methyl ketone happens first for alcohols"], answer: "Yellow iodoform ppt — positive for CH₃CO– and oxidisable equivalents." },
    ],
    numericals: [
      "Bisulphite adduct crystallisation purifies aldehydes/methyl ketones — separate 2-pentanone (reacts) from 3-pentanone (fails: no CH₃CO).",
      "Formaldehyde vs acetaldehyde: HCHO gives Fehling's faster and polymerises (paraformaldehyde) — reactivity order HCHO > RCHO > RCOR′.",
    ],
    examNotes: [
      "Cannizzaro vs aldol: no α-H → Cannizzaro (disproportionation); α-H → aldol (base) — the decision rule to quote first.",
      "Nucleophilic-addition order must mention both electronic (+I) and steric factors — one each.",
    ],
    mcs: [
      { question: "Aldehydes give a silver mirror with:", options: ["Fehling's solution", "Tollens' reagent", "NaHSO₃", "I₂/NaOH"], answer: "B", explanation: "Ag⁺ reduced to Ag metal by the aldehyde." },
      { question: "Which compound gives a positive iodoform test?", options: ["Ethanol", "Methanol", "Phenol", "Benzaldehyde"], answer: "A", explanation: "Ethanol oxidises to ethanal (CH₃CO–), which gives yellow CHI₃." },
      { question: "Cannizzaro reaction is shown by aldehydes:", options: ["With α-H", "Without α-H", "Aromatic only", "Aliphatic only"], answer: "B", explanation: "No α-H prevents aldol, forcing disproportionation." },
    ],
    specialNotes: [
      "C=O reactions are addition (not substitution) — contrast with carboxylic acid derivatives where substitution follows addition-elimination.",
      "Haloform test mechanism: three α-halogenations then C–C cleavage — write the overall equation for acetone → CHI₃ + CH₃COONa.",
    ],
    importantTasks: [
      "Tabulate aldehyde vs ketone reactivity through HCN, NaHSO₃, Tollens', Fehling's and iodoform columns.",
      "Write aldol and Cannizzaro mechanisms for ethanal and benzaldehyde respectively.",
    ],
  },
  "carboxylic-acids": {
    exercises: [
      { id: "1", question: "Explain the acidity of carboxylic acids and the effect of substituents.", steps: ["Carboxylate delocalised over two equal C–O bonds", "−I groups (Cl, NO₂) strengthen acidity", "+I groups (alkyl) weaken: HCOOH > CH₃COOH"], answer: "Resonance-stabilised carboxylate; substituents tune it (ClCH₂COOH > CH₃COOH)." },
      { id: "2", question: "Write the Hell–Volhard–Zelinsky reaction.", steps: ["RCOCH₂R′... — α-halogenation of acids", "RCH₂COOH + X₂/P (red) → RCHXCOOH", "α-H substituted via acyl halide enol"], answer: "α-halogenation with X₂/red phosphorus → α-halo acid." },
      { id: "3", question: "State the decarboxylation and soda-lime reactions.", steps: ["Na salt + soda lime → alkane (C−1)", "Simple heating of Ca salts → ketone", "NaHCO₃ test — effervescence (identifies –COOH)"], answer: "RCOONa + NaOH(CaO) → RH; carboxyls decolourise... effervescence with NaHCO₃." },
    ],
    numericals: [
      "pKₐ ladder: HCOOH 3.75 < CH₃COOH 4.76 < CH₃CH₂COOH 4.87 — +I effect weakens acidity down the homologous series.",
      "Cl₂CCOOH pKₐ 0.7 vs CH₃COOH 4.76 — three chlorines strengthen the acid ~10⁴-fold.",
    ],
    examNotes: [
      "Acidity-order answers must cite the effect on the carboxylate (stabilise → stronger acid) — not just the pKₐ numbers.",
      "Functional tests: NaHCO₃ effervescence (acid), iodoform for CH₃CO– acids (ethanoic acid positive), HVZ for α-H — match test to structure.",
    ],
    mcs: [
      { question: "The strongest acid among these is:", options: ["CH₃COOH", "ClCH₂COOH", "Cl₂CHCOOH", "CCl₃COOH"], answer: "D", explanation: "Three −I chlorines maximise carboxylate stabilisation." },
      { question: "HVZ reaction introduces:", options: ["–OH at β", "Halogen at α-carbon", "NH₂", "Double bond"], answer: "B", explanation: "X₂/red P α-halogenates carboxylic acids." },
      { question: "Carboxylic acids are stronger acids than phenols because:", options: ["They are heavier", "Carboxylate has two equivalent resonance structures", "They contain more oxygen", "They are aliphatic"], answer: "B", explanation: "Charge spread over two oxygens vs one ring for phenoxide." },
    ],
    specialNotes: [
      "Esterification is reversible (Fischer, acid-catalysed) — remove water or use excess alcohol to drive it; quote Le Chatelier.",
      "Acid chlorides, anhydrides, esters, amides: the acid-derivative family reacts by nucleophilic acyl substitution — one framework, four derivatives.",
    ],
    importantTasks: [
      "Order five acids by strength with a one-line reason for each step.",
      "Write esterification and its reverse (saponification) with conditions.",
    ],
  },
  "name-reactions": {
    exercises: [
      { id: "1", question: "Write the aldol condensation mechanism.", steps: ["Base abstracts α-H → enolate", "Enolate attacks another carbonyl → β-hydroxy aldehyde", "Heating dehydrates → α,β-unsaturated aldehyde"], answer: "2 CH₃CHO →(dil. NaOH) CH₃CH(OH)CH₂CHO →(Δ) CH₃CH=CHCHO." },
      { id: "2", question: "Write the Cannizzaro reaction.", steps: ["Aldehydes without α-H + concentrated NaOH", "Hydride transfer: one oxidised, one reduced", "2 C₆H₅CHO → C₆H₅CH₂OH + C₆H₅COONa"], answer: "Disproportionation to alcohol + acid salt." },
      { id: "3", question: "State the HVZ, Clemmensen and Wolff–Kishner reactions.", steps: ["HVZ — α-halogenation of acids (X₂/P)", "Clemmensen — C=O → CH₂ with Zn-Hg/HCl", "Wolff–Kishner — C=O → CH₂ with N₂H₄/KOH"], answer: "α-halogenation; two carbonyl-to-methylene reductions (acidic vs basic media)." },
    ],
    numericals: [
      "Crossed aldol: two different aldehydes give 4 products — practical synthesis chooses one partner without α-H (e.g. benzaldehyde + acetophenone → chalcone).",
      "Clemmensen vs Wolff–Kishner selection: acid-stable substrate → Clemmensen; base-stable → W-K — choose by functional-group tolerance.",
    ],
    examNotes: [
      "Name-reaction answers: reagents + conditions + product + one-line mechanism — four components, all four carry marks.",
      "Aldol vs Cannizzaro hinges on α-H presence — state the check before writing either mechanism.",
    ],
    mcs: [
      { question: "Aldol condensation requires:", options: ["No α-H", "At least one α-H", "Aromatic ring", "Acidic medium only"], answer: "B", explanation: "The enolate needs an α-hydrogen." },
      { question: "Cannizzaro reaction of benzaldehyde gives:", options: ["Benzoin", "Benzyl alcohol + sodium benzoate", "Styrene", "Benzoic acid only"], answer: "B", explanation: "One molecule reduced, one oxidised." },
      { question: "The Clemmensen reduction uses:", options: ["N₂H₄/KOH", "Zn-Hg/HCl", "LiAlH₄", "NaBH₄"], answer: "B", explanation: "Acidic C=O → CH₂ reduction." },
    ],
    specialNotes: [
      "Crossed Cannizzaro with formaldehyde: HCHO is always the oxidised partner (most reactive hydride donor) — the applied variant.",
      "Perkin, benzoin, Tollens/Fehling belong to the same carbonyl family — cluster them in revision.",
    ],
    importantTasks: [
      "Write mechanisms for aldol, Cannizzaro and HVZ with all intermediates.",
      "Choose between Clemmensen and Wolff–Kishner for two given substrates and justify.",
    ],
  },
  "amines-basics": {
    exercises: [
      { id: "1", question: "Classify and name amines; describe one preparation each.", steps: ["1°/2°/3° by N-substitution count", "Alkylation of NH₃ (gives mixture) — Gabriel for pure 1°", "Reduction of nitro compounds/nitriles/amides"], answer: "Gabriel phthalimide (1° only), R–X + NH₃, nitro reduction (Sn/HCl or H₂/Pd)." },
      { id: "2", question: "Contrast the basicity of NH₃, CH₃NH₂, (CH₃)₂NH and aniline.", steps: ["Gas phase: 3° > 2° > 1° > NH₃ (+I)", "Water: 2° > 1° > 3° > NH₃ (solvation of the cation matters)", "Aniline least — lone pair delocalised into the ring"], answer: "Aqueous order: (CH₃)₂NH > CH₃NH₂ > (CH₃)₃N > NH₃ > C₆H₅NH₂." },
      { id: "3", question: "State the Hinsberg test logic.", steps: ["Benzenesulphonyl chloride", "1° amine → product soluble in alkali (N–H remains)", "2° → insoluble product; 3° → no reaction"], answer: "1° soluble in NaOH, 2° insoluble, 3° unreactive — separates the three classes." },
    ],
    numericals: [
      "Hofmann bromamide: RCONH₂ + Br₂/4KOH → RNH₂ (one C less) — prepare methylamine from acetamide.",
      "Carbylamine test: RNH₂ + CHCl₃ + KOH → RNC (foul smell) — 1° amines only.",
    ],
    examNotes: [
      "Basicity questions in water MUST consider solvation of the ammonium ion — quoting only +I loses the mark.",
      "Gabriel synthesis cannot make aniline (aryl halides unreactive) or 2°/3° amines — the standard exception.",
    ],
    mcs: [
      { question: "The strongest base in aqueous solution is:", options: ["NH₃", "CH₃NH₂", "(CH₃)₂NH", "(CH₃)₃N"], answer: "C", explanation: "Balance of +I donation and solvation of the dimethylammonium ion." },
      { question: "Gabriel phthalimide synthesis gives:", options: ["Primary amines", "Secondary amines", "Tertiary amines", "Quaternary salts"], answer: "A", explanation: "N-alkyl phthalimide hydrolyses to pure RNH₂." },
      { question: "Aniline is less basic than methylamine because:", options: ["Heavier", "Lone pair delocalised into the benzene ring", "Ring blocks attack", "Higher m.p."], answer: "B", explanation: "Resonance reduces lone-pair availability." },
    ],
    specialNotes: [
      "Quaternary ammonium salts (R₄N⁺X⁻) have no lone pair — non-basic; Hofmann elimination of the hydroxide gives the least substituted alkene.",
      "C₆H₅N₂⁺Cl⁻ (diazonium) chemistry splits into Sandmeyer (CuX) and substitution (H₂O → phenol, H₃PO₂ → benzene) — map the products.",
    ],
    importantTasks: [
      "Prepare ethylamine by three routes (Gabriel, alkylation, nitro reduction) with conditions.",
      "Write the basicity order with both gas-phase and aqueous columns and explain the flip.",
    ],
  },
  "diazotisation": {
    exercises: [
      { id: "1", question: "Describe diazotisation with conditions.", steps: ["Aniline + NaNO₂ + HCl at 0–5 °C", "Nitrosonium ion (NO⁺) attacks the amine", "Benzenediazonium chloride C₆H₅N₂⁺Cl⁻ forms"], answer: "Cold, acidic nitrous acid converts 1° aromatic amines to diazonium salts." },
      { id: "2", question: "State the synthetic uses of diazonium salts.", steps: ["Sandmeyer: Cu₂Cl₂/Cu₂Br₂/CuCN → Cl, Br, CN", "KI directly → iodobenzene; HBF₄ → F", "H₂O warm → phenol; H₃PO₂ → benzene; coupling → dyes"], answer: "The –NH₂ handle converts to X, OH, H, CN and azo dyes." },
      { id: "3", question: "Explain azo coupling and its use.", steps: ["Diazonium salt couples with phenol/aniline (activated rings)", "Electrophilic attack at p-position", "Azo dye (orange/red) — extended conjugation absorbs visible light"], answer: "p-Hydroxyazobenzene — the basis of azo dye manufacture." },
    ],
    numericals: [
      "Diazotisation stoichiometry: 1 mol aniline + 1 mol NaNO₂ + 2 mol HCl → diazonium salt — titration-based amine estimation.",
      "Coupling pH: phenol couples in alkaline medium (phenoxide activated), amines in mildly acidic — the pH controls which substrate couples.",
    ],
    examNotes: [
      "Temperature is the marks-line: 0–5 °C for diazotisation (stability of the salt), warm water for hydrolysis to phenol.",
      "Azo dye answers must mention the extended conjugation → colour reason, not just the product name.",
    ],
    mcs: [
      { question: "Diazotisation is carried out at:", options: ["100 °C", "50 °C", "0–5 °C", "Room temperature only"], answer: "C", explanation: "Diazonium salts decompose on warming." },
      { question: "The Sandmeyer reaction uses:", options: ["Fe", "Cu₂Cl₂/CuBr", "Ni", "Zn"], answer: "B", explanation: "Copper(I) salts replace N₂⁺ by Cl/Br/CN." },
      { question: "Azo coupling with phenol gives:", options: ["Phenyl ether", "p-hydroxyazobenzene (dye)", "Phenol formaldehyde", "Anisole"], answer: "B", explanation: "Diazo group couples para to the –OH." },
    ],
    specialNotes: [
      "Benzenediazonium fluoroborate is the isolable dry salt — others explode dry; a safety detail examiners ask.",
      "Diazonium route replaces –NH₂ by almost anything — the synthetic 'switchboard' of aromatic chemistry; summarise in one scheme.",
    ],
    importantTasks: [
      "Draw the reaction map from benzene → aniline → diazonium → six products.",
      "Write the coupling mechanism of diazonium with phenol in alkali.",
    ],
  },
  "carbohydrates": {
    exercises: [
      { id: "1", question: "Classify carbohydrates by hydrolysis behaviour.", steps: ["Monosaccharides — cannot hydrolyse (glucose, fructose)", "Oligosaccharides — 2–10 units (sucrose, lactose, maltose)", "Polysaccharides — many units (starch, cellulose)"], answer: "Mono-, oligo- and polysaccharides." },
      { id: "2", question: "Describe the structure of glucose established chemically.", steps: ["Molecular formula C₆H₁₂O₆; reduces Tollens'/Fehling's → aldehyde", "n-Hydroxyhexanal chain from reactions (HCN addition, reduction, HI → n-hexane)", "Open-chain + cyclic hemiacetal (pyranose, C-1 anomeric)"], answer: " Aldohexose existing mainly as α/β-pyranose rings." },
      { id: "3", question: "Contrast sucrose, maltose and lactose.", steps: ["Sucrose — glucose + fructose, α,β-1,2 linkage, non-reducing", "Maltose — glucose + glucose, α-1,4, reducing", "Lactose — galactose + glucose, β-1,4, reducing"], answer: "Sucrose non-reducing (both anomers locked); the other two reducing." },
      { id: "4", question: "State the difference between starch and cellulose.", steps: ["Starch — α-glucose polymer (amylose helix + amylopectin branched), digestible", "Cellulose — β-glucose linear polymer with H-bonds, not digestible", "Enzymes are linkage-specific (α vs β)"], answer: "α vs β glycosidic linkages decide digestibility." },
    ],
    numericals: [
      "Glycosidic linkage count: hydrolysis of 1 mol maltose → 2 mol glucose — osazone/molecular formula bookkeeping.",
      "Specific rotation: sucrose +66.5° hydrolyses to invert sugar (−39.5° average) — inversion numerical from polarimetry.",
    ],
    examNotes: [
      "Glycosidic linkage questions: name the carbons involved (e.g. C1–C4) and the anomeric form (α/β) — both labels carry marks.",
      "Reducing vs non-reducing: free anomeric carbon = reducing; sucrose locks both — one sentence each.",
    ],
    mcs: [
      { question: "Sucrose is non-reducing because:", options: ["It is sweet", "Both anomeric carbons are engaged in the glycosidic bond", "It contains fructose", "It is a polysaccharide"], answer: "B", explanation: "No free hemiacetal carbon to open to the aldehyde." },
      { question: "Cellulose is made of:", options: ["α-glucose", "β-glucose", "Fructose", "Galactose"], answer: "B", explanation: "β-1,4 linkages humans cannot hydrolyse." },
      { question: "The glycosidic linkage in maltose is:", options: ["α-1,2", "α-1,4", "β-1,4", "β-1,6"], answer: "B", explanation: "Two glucose units joined α-1,4." },
    ],
    specialNotes: [
      "Anomers (α/β glucose) differ only at C-1 — mutarotation (specific rotation changes in water) is the observable proof.",
      "Glycosidic bond = acetal; hemiacetal C-1 of free glucose opens — the acetal/hemiacetal distinction decides reducing power.",
    ],
    importantTasks: [
      "Draw Haworth projections of α- and β-D-glucose and mark the anomeric carbon.",
      "Tabulate five disaccharides with their monomers, linkage and reducing nature.",
    ],
  },
  "proteins": {
    exercises: [
      { id: "1", question: "Describe the structure levels of proteins.", steps: ["Primary — amino-acid sequence (peptide bonds)", "Secondary — α-helix/β-sheet (H-bonds)", "Tertiary — 3-D folding; Quaternary — multi-subunit assembly"], answer: "Primary → secondary → tertiary → quaternary." },
      { id: "2", question: "Write the peptide bond formation reaction.", steps: ["–COOH of one amino acid + –NH₂ of next", "Condensation loses H₂O", "–CO–NH– amide linkage (partial double-bond character, planar)"], answer: "Two amino acids → dipeptide + H₂O via the peptide (amide) bond." },
      { id: "3", question: "Define denaturation with examples.", steps: ["Heat/pH disrupts secondary/tertiary structure", "Primary structure (sequence) intact", "Boiled egg, curdled milk, alcohol disinfection"], answer: "Loss of 3-D structure (and function) without bond-sequence change." },
      { id: "4", question: "State the zwitterion behaviour of amino acids.", steps: ["–NH₂ protonated to –NH₃⁺, –COOH deprotonated to –COO⁻", "Net zero at the isoelectric point", "High m.p. and water solubility follow"], answer: "Dipolar ions around pH 6; behaviour changes with pH." },
    ],
    numericals: [
      "Peptide-bond count: a 100-residue protein has 99 peptide bonds (linear chain) — sequence arithmetic.",
      "Isoelectric point: glycine pI ≈ 6.0 — neutral zwitterion at pH 6, cation below, anion above.",
    ],
    examNotes: [
      "Bond-stability answers: peptide bond has partial double-bond character (resonance) → rigid, planar — the structural consequence is the mark.",
      "Denaturation questions: always state 'primary structure intact' — that clause separates denaturation from hydrolysis.",
    ],
    mcs: [
      { question: "The peptide bond is:", options: ["An ester", "An amide (–CO–NH–)", "An ether", "An anhydride"], answer: "B", explanation: "Formed by condensation of –COOH with –NH₂." },
      { question: "Denaturation destroys:", options: ["Primary structure", "Secondary and tertiary structure", "Peptide bonds", "Amino acids"], answer: "B", explanation: "Folding unravels; sequence remains." },
      { question: "At its isoelectric point an amino acid exists as:", options: ["Cation", "Anion", "Zwitterion", "Neutral molecule"], answer: "C", explanation: "Both charges present, net zero." },
    ],
    specialNotes: [
      "Essential amino acids (8 for adults) cannot be synthesised — lysine, tryptophan etc.; a standard 2-mark list.",
      "Fibrous (keratin, collagen) vs globular (haemoglobin, enzymes) proteins tie structure class to function — one contrast line.",
    ],
    importantTasks: [
      "Draw the four structure levels schematically with the forces holding each.",
      "Write the dipeptide formation between glycine and alanine, naming the bond.",
    ],
  },
  "enzymes": {
    exercises: [
      { id: "1", question: "Define enzymes and state their characteristics.", steps: ["Globular protein catalysts (ribozymes = RNA exception)", "Highly specific — lock-and-key/induced fit", "Work in mild conditions (37 °C, pH ~7); activity depends on both"], answer: "Biological catalysts: specific, temperature/pH-sensitive, protein-based." },
      { id: "2", question: "Explain enzyme action (lock and key).", steps: ["Substrate fits the active site", "Enzyme–substrate complex forms", "Product released; enzyme regenerated"], answer: "Active-site binding lowers the reaction's activation energy." },
      { id: "3", question: "Classify enzymes by reaction type with one example each.", steps: ["Oxidoreductases — oxidases", "Transferases — transaminase; Hydrolases — lipase", "Lyases, isomerases, ligases complete the six classes"], answer: "Six classes: oxidoreductase, transferase, hydrolase, lyase, isomerase, ligase." },
    ],
    numericals: [
      "Turnover number: carbonic anhydrase hydrates ~10⁶ CO₂ molecules/min — the catalytic-efficiency figure to quote.",
      "Temperature optimum ~37 °C for human enzymes: rate doubles per 10 K until denaturation sets in (~45 °C).",
    ],
    examNotes: [
      "Enzyme answers need: protein nature, specificity, mild-condition sensitivity — three characteristic lines.",
      "Vitamins as coenzyme precursors (B₁ → TPP) links this topic to the next — one cross-reference line earns applied marks.",
    ],
    mcs: [
      { question: "Enzymes are:", options: ["Lipids", "Globular proteins (mostly)", "Nucleic acids only", "Steroids"], answer: "B", explanation: "Catalytic proteins; a few RNA exceptions." },
      { question: "Enzyme activity is maximum at:", options: ["0 °C", "Optimum temperature (~37 °C for human)", "100 °C", "Any pH"], answer: "B", explanation: "Both temperature and pH have narrow optima." },
      { question: "The specificity of an enzyme comes from:", options: ["Its size", "Its active-site shape", "Its colour", "Its molecular mass"], answer: "B", explanation: "Lock-and-key fit of substrate into the active site." },
    ],
    specialNotes: [
      "Inhibitors: competitive (reversible, resembles substrate) vs non-competitive (binds elsewhere) — drug design rests on this distinction.",
      "Apoenzyme + cofactor = holoenzyme — metal ions (Zn²⁺ in carboxypeptidase) and coenzymes (NAD) both count as cofactors.",
    ],
    importantTasks: [
      "Draw the lock-and-key cycle with substrate, complex and product.",
      "Tabulate the six enzyme classes with one named example each.",
    ],
  },
  "vitamins": {
    exercises: [
      { id: "1", question: "Classify vitamins by solubility with examples.", steps: ["Fat-soluble — A, D, E, K (stored in liver/fat)", "Water-soluble — B-complex, C (not stored, excreted)", "Solubility decides dosing frequency and toxicity risk"], answer: "A, D, E, K fat-soluble; B-complex and C water-soluble." },
      { id: "2", question: "Match deficiency diseases to vitamins.", steps: ["A — night blindness/xerophthalmia", "B₁ — beriberi; B₃ — pellagra; B₁₂ — pernicious anaemia", "C — scurvy; D — rickets"], answer: "A→night blindness, B₁→beriberi, C→scurvy, D→rickets." },
      { id: "3", question: "State the sources of vitamins A, C and D.", steps: ["A — liver, carrot (β-carotene)", "C — citrus fruits, amla", "D — sunlight synthesis in skin, fish oil"], answer: "Carrot/liver; citrus; sunlight/fish oil." },
    ],
    numericals: [
      "Vitamin D synthesis: UV converts 7-dehydrocholesterol → cholecalciferol in skin — the photochemical 'numerical' to quote.",
      "Vitamin C daily requirement ~40–60 mg; storage zero (water-soluble) — why daily intake matters vs stored A/D.",
    ],
    examNotes: [
      "Vitamin answers pair NAME + DEFICIENCY + one source — the three-column table format scores fastest.",
      "Fat- vs water-soluble decides hypervitaminosis risk (A/D toxic in excess, C simply excreted) — the applied line.",
    ],
    mcs: [
      { question: "Deficiency of vitamin C causes:", options: ["Rickets", "Scurvy", "Beriberi", "Night blindness"], answer: "B", explanation: "Ascorbic acid deficiency weakens collagen." },
      { question: "Which vitamin is synthesised in the skin?", options: ["A", "B₁₂", "C", "D"], answer: "D", explanation: "UV-driven 7-dehydrocholesterol conversion." },
      { question: "Fat-soluble vitamins include:", options: ["B and C", "A, D, E, K", "B-complex only", "C and D"], answer: "B", explanation: "ADEK stored in adipose/liver." },
    ],
    specialNotes: [
      "B₁₂ contains cobalt (bio-inorganic link!) and needs intrinsic factor for absorption — pernicious anaemia is a malabsorption, not a diet-only, disease.",
      "Vitamin K and the clotting cascade; warfarin antagonises it — the pharmacology tie-in.",
    ],
    importantTasks: [
      "Build the full A–K table: name, deficiency, source, solubility.",
      "Explain why excess vitamin A is dangerous but excess C is not.",
    ],
  },
  "hormones": {
    exercises: [
      { id: "1", question: "Define hormones and classify them chemically.", steps: ["Chemical messengers from ductless glands acting at target organs", "Steroid — cortisol, sex hormones", "Peptide/protein — insulin; Amine — adrenaline, thyroxine"], answer: "Steroid, protein/peptide and amine hormones." },
      { id: "2", question: "State the functions of insulin and thyroxine.", steps: ["Insulin — lowers blood glucose (promotes uptake/glycogenesis)", "Thyroxine — regulates basal metabolic rate (contains iodine)", "Deficiencies: diabetes; goitre/cretinism"], answer: "Glucose homeostasis; metabolic-rate control." },
      { id: "3", question: "Contrast hormones with enzymes.", steps: ["Hormones — messengers transported in blood, act at distant targets", "Enzymes — catalysts acting at the reaction site", "Hormones regulate; enzymes catalyse"], answer: "Regulatory messengers vs local catalysts." },
    ],
    numericals: [
      "Adrenaline ('emergency hormone'): glycogen → glucose within seconds — the fight-or-flight glucose mobilisation timescale.",
      "Insulin dose arithmetic: blood glucose 180 mg/dL → insulin promotes uptake toward the 70–110 mg/dL normal range.",
    ],
    examNotes: [
      "Hormone answers: gland + target + one effect — the triangle of information examiners expect.",
      "Iodine in thyroxine links to goitre prevention (iodised salt) — the Nepal-relevant applied line.",
    ],
    mcs: [
      { question: "Insulin is a:", options: ["Steroid", "Protein/peptide hormone", "Amine", "Fatty acid"], answer: "B", explanation: "51-amino-acid peptide from pancreatic β-cells." },
      { question: "Goitre results from deficiency of:", options: ["Insulin", "Iodine (thyroxine)", "Iron", "Vitamin D"], answer: "B", explanation: "Thyroxine synthesis needs iodine; the gland swells." },
      { question: "Hormones differ from enzymes in that hormones:", options: ["Are proteins only", "Act as messengers at distant targets", "Are consumed", "Work without receptors"], answer: "B", explanation: "Regulation vs catalysis; hormone receptors define the target." },
    ],
    specialNotes: [
      "Steroid hormones act inside cells (gene expression); peptide hormones act via surface receptors (second messengers) — the mechanism split.",
      "Adrenaline vs insulin: opposing regulation of blood glucose — pair them for contrast answers.",
    ],
    importantTasks: [
      "Tabulate six hormones: gland, chemical class, main function, deficiency effect.",
      "Explain the insulin–glucagon feedback pair in three steps.",
    ],
  },
  "medicinal": {
    exercises: [
      { id: "1", question: "Classify drugs by pharmacological action with examples.", steps: ["Antacid — Mg(OH)₂, ranitidine (H₂ blocker)", "Analgesic — aspirin, paracetamol; narcotic — morphine", "Antibiotic — penicillin, chloramphenicol; antiseptic vs disinfectant"], answer: "Antacids, antihistamines, analgesics, antibiotics, antiseptics." },
      { id: "2", question: "How do antihistamines work?", steps: ["Compete with histamine at receptor sites", "Block H₁ receptors → allergy relief", "Do not treat the cause — suppress the response"], answer: "Receptor antagonism of histamine." },
      { id: "3", question: "Distinguish antiseptics from disinfectants.", steps: ["Antiseptic — safe on living tissue (Dettol, tincture iodine)", "Disinfectant — objects/floors only (bleach, phenol too strong for skin)", "Same chemicals, different dilution/use"], answer: "Living tissue vs inanimate surfaces." },
    ],
    numericals: [
      "Aspirin dose arithmetic: 300–600 mg per dose, 4× daily; its hydrolysis to salicylic acid is the active form — stoichiometry of the ester bond.",
      "Chloramphenicol broad-spectrum: inhibits bacterial protein synthesis — mechanism line with the ribosome target.",
    ],
    examNotes: [
      "Drug answers: class + example + mechanism one-liner — the triangle format every time.",
      "Aspirin: inhibits prostaglandin synthesis (COX) → analgesic + antipyretic + anti-platelet — the three actions to list.",
    ],
    mcs: [
      { question: "Aspirin is a(n):", options: ["Antibiotic", "Analgesic-antipyretic", "Antacid", "Anaesthetic"], answer: "B", explanation: "Pain relief and fever reduction via prostaglandin inhibition." },
      { question: "Antiseptics differ from disinfectants in being:", options: ["Stronger", "Safe on living tissue", "Cheaper", "Aromatic"], answer: "B", explanation: "Dilution/use distinguishes them." },
      { question: "Ranitidine is classified as:", options: ["Antibiotic", "Antacid (H₂ blocker)", "Analgesic", "Hormone"], answer: "B", explanation: "Histamine H₂-receptor antagonist reducing gastric acid." },
    ],
    specialNotes: [
      "Drugs bind receptors/biomolecules — 'no drug without side effect' and dose-response are the framing lines for long answers.",
      "Narrow-spectrum vs broad-spectrum antibiotics; overuse breeds resistance — the public-health remark examiners reward.",
    ],
    importantTasks: [
      "Tabulate six drug classes with example, target and one side effect.",
      "Explain the antiseptic/disinfectant/antibiotic three-way distinction.",
    ],
  },
  "cleansers": {
    exercises: [
      { id: "1", question: "Describe the cleaning mechanism of soap.", steps: ["RCOO⁻Na⁺ — hydrophobic tail + hydrophilic head", "Tails dissolve in grease, heads face water", "Micelles form; agitation lifts grease into water"], answer: "Micelle formation emulsifies grease so water can rinse it." },
      { id: "2", question: "Why do soaps fail in hard water?", steps: ["Ca²⁺/Mg²⁺ form insoluble scum (calcium stearate)", "Soap wasted forming precipitate", "Detergents' sulphonate salts stay soluble"], answer: "Ca/Mg stearate scum; anionic detergents resist hard water." },
      { id: "3", question: "Classify synthetic detergents.", steps: ["Anionic — sodium alkyl sulphonates (washing powder)", "Cationic — quaternary ammonium ( germicidal)", "Non-ionic — ethoxylates (dishwashing)"], answer: "Anionic, cationic, non-ionic detergents." },
    ],
    numericals: [
      "Soap from fat: triglyceride + 3 NaOH → glycerol + 3 sodium stearate — saponification stoichiometry (1:3).",
      "CMC (critical micelle concentration) marks the concentration where micelles form — below it, cleaning is inefficient.",
    ],
    examNotes: [
      "Mechanism answers: draw the micelle with tail-in/grease, head-out/water — the diagram is the answer.",
      "Detergent-vs-soap environmental note: branched alkyl benzene sulphonates were non-biodegradable; linear (LAS) fixed it — the green-chemistry remark.",
    ],
    mcs: [
      { question: "Soaps fail in hard water because Ca²⁺/Mg²⁺:", options: ["React with water", "Form insoluble scum", "Are harmless", "Improve lather"], answer: "B", explanation: "Insoluble calcium/magnesium stearate wastes the soap." },
      { question: "The hydrophobic part of a soap molecule is:", options: ["–COO⁻", "The hydrocarbon tail", "Na⁺", "The benzene ring"], answer: "B", explanation: "The long alkyl chain dissolves in grease." },
      { question: "Cationic detergents are used as:", options: ["Washing powders", "Germicides", "Fuel additives", "Fertilisers"], answer: "B", explanation: "Quaternary ammonium salts disrupt bacterial membranes." },
    ],
    specialNotes: [
      "Soap is a salt of a carboxylic acid; detergent a salt of a sulphonic acid — the structural difference explains hard-water behaviour.",
      "Phosphate builders in detergents cause eutrophication — the environmental criticism and the zeolite alternative.",
    ],
    importantTasks: [
      "Draw a soap micelle and label hydrophilic/hydrophobic ends.",
      "Write the saponification equation and explain scum formation in two equations.",
    ],
  },
  "food-additives": {
    exercises: [
      { id: "1", question: "Classify food additives with examples.", steps: ["Preservatives — sodium benzoate, sorbic acid", "Sweeteners — saccharin, aspartame (artificial)", "Colourants, antioxidants (BHT), flavours"], answer: "Preservatives, sweeteners, colours, antioxidants, flavour enhancers." },
      { id: "2", question: "How do preservatives work?", steps: ["Inhibit microbial growth (lower pH, disrupt membranes)", "Sodium benzoate works best below pH 4.5", "Sulphur dioxide (sulphite) — antioxidant + preservative"], answer: "They suppress spoilage microbes — acid-type preservatives need acidic food." },
      { id: "3", question: "Contrast natural and artificial sweeteners.", steps: ["Sucrose — natural, caloric (4 kcal/g)", "Saccharin/aspartame — intense sweetness, near-zero calories", "Diabetic and diet products use them"], answer: "Artificial sweeteners give sweetness without calories." },
    ],
    numericals: [
      "Sweetness scale: saccharin ≈ 300–500× sucrose; aspartame ≈ 200× — dose-per-litre arithmetic for soft drinks.",
      "Benzoate limit: ~0.1% (1000 ppm) legal maximum — concentration-unit application.",
    ],
    examNotes: [
      "Additive answers: class + example + function one-liner — three parts, every time.",
      "Mention the safety debate (aspartame phenylalanine warning for PKU patients) — the balanced-remark line.",
    ],
    mcs: [
      { question: "Sodium benzoate is used as a:", options: ["Colour", "Preservative", "Sweetener", "Flavour"], answer: "B", explanation: "Inhibits microbes in acidic foods." },
      { question: "Saccharin is valued because it is:", options: ["Nutritious", "Sweet without calories", "A protein", "Natural sugar"], answer: "B", explanation: "Intense non-nutritive sweetener." },
      { question: "BHT in food packets acts as:", options: ["Preservative", "Antioxidant", "Colourant", "Emulsifier"], answer: "B", explanation: "Prevents oxidative rancidity of fats." },
    ],
    specialNotes: [
      "Antioxidants (BHT/BHA) vs preservatives: one stops oxygen damage, the other stops microbes — the distinction is asked directly.",
      "Food colours carry E-numbers and permitted limits — quote 'permitted within legal limits' in answers.",
    ],
    importantTasks: [
      "Tabulate additive classes with two examples each and their function.",
      "Explain why benzoate fails to preserve neutral-pH foods.",
    ],
  },
};
