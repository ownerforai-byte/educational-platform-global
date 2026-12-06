// Chemistry enrichment — class-12 organic blocks.

export const RECORDS = {
  "class-12/chemistry/alcohols-phenols-ethers/01-alcohols-classification-preparation-physical-and-chemical-properties": {
    KP: [
      "Alcohols are classified by the carbinol carbon: primary (1 alkyl group, CH₃CH₂OH — oxidises to aldehyde then acid), secondary (2 groups, isopropanol — oxidises to ketone) and tertiary (3 groups, t-butanol — resists mild oxidation, dehydrates instead).",
      "Preparation routes to know: hydration of alkenes (conc. H₂SO₄ or oxymercuration), hydroboration–oxidation (anti-Markovnikov, 1° alcohol from terminal alkene), and reduction of aldehydes/ketones with NaBH₄.",
      "Physical trend: boiling points rise with chain length and fall with branching, and alcohols boil far above alkanes of similar mass (ethanol 78 °C vs propane −42 °C) because of intermolecular hydrogen bonding.",
      "Chemical signature tests: Lucas reagent separates 1°/2°/3° by turbidity speed (3° immediate, 2° minutes, 1° only on heating), and iodoform test identifies CH₃–CH(OH)– groups (yellow CHI₃ precipitate).",
      "Reaction map: dehydration (conc. H₂SO₄, 170 °C → alkene), oxidation (K₂Cr₂O₇/H⁺: 1°→aldehyde→acid, 2°→ketone), esterification (with RCOOH, conc. H₂SO₄) and reaction with Na (H₂ gas, the test for the –OH itself).",
    ],
    SWAP: {
      formulas: {
        "F = qvB sinθ": "Lucas test tiers: 3° alcohol + Lucas reagent clouds instantly, 2° within ~10 min, 1° only on heating — the turbidity times ARE the classification.",
        "ε = −N dΦ/dt": "Dehydration order: 3° > 2° > 1° alcohol reactivity (carbocation stability), so t-butanol dehydrates at 80 °C where ethanol needs 170 °C.",
        "F = BIL": "Esterification: CH₃COOH + C₂H₅OH ⇌ CH₃COOC₂H₅ + H₂O (conc. H₂SO₄) — write it reversible; removing water or ester drives it forward (Le Chatelier at work).",
        "L = NΦ/I": "Oxidation ladder: CH₃CH₂OH —K₂Cr₂O₇/H⁺→ CH₃CHO → CH₃COOH; the 2° isomer stops at acetone because breaking a C–C bond costs too much for mild oxidants.",
      },
    },
  },
  "class-12/chemistry/alcohols-phenols-ethers/02-phenols-acidity-electrophilic-substitution-kolbe-s-reaction-reimer-tiemann-reaction": {
    KP: [
      "Phenol is acidic (pKa ≈ 10) because the phenoxide anion delocalises its negative charge into the ring; electron-withdrawing groups (p-nitro, pKa 7.2) boost acidity and electron-donating groups (p-methyl) reduce it.",
      "Electrophilic substitution is ring-directed and fast: –OH is so activating that bromination without a catalyst gives 2,4,6-tribromophenol instantly (white precipitate — the phenol test), while nitration gives o- and p-nitrophenol.",
      "Kolbe–Schmidt: sodium phenoxide + CO₂ under pressure (125 °C) → sodium salicylate → salicylic acid — the reaction that starts every aspirin synthesis.",
      "Reimer–Tiemann: phenol + CHCl₃ + aq. NaOH (60 °C) → salicylaldehyde (o-formylphenol) — the –CHO lands ortho, with the para isomer as minor product.",
      "Phenol vs alcohol: no reaction with NaHCO₃ (weaker than carbonic acid) but dissolves in NaOH — the two-tube test that separates phenol from a carboxylic acid and from an alcohol at once.",
    ],
  },
  "class-12/chemistry/alcohols-phenols-ethers-12/02-phenols": {
    SWAP: {
      examples: {
        "Real-world application of Phenols": "Phenol at work: dilute phenol was carbolic acid, Lister's original antiseptic; today 2,4,6-trichlorophenol preserves wood and bisphenol-A builds polycarbonate — one hydroxyl-on-benzene motif, three industries.",
        "Diagram-based question on Phenols": "Draw phenol's resonance: the O lone pair delocalises into the ring, putting negative charge at ortho and para positions — the same drawing that explains both its acidity and its directing effects.",
      },
      formulas: {
        "Application formula for Phenols": "pKa ladder: p-cresol 10.3 > phenol 10.0 > p-chlorophenol 9.4 > p-nitrophenol 7.2 — each substituent's electronic effect is readable straight off the pKa.",
        "Derivation result for Phenols": "Kolbe–Schmidt net: C₆H₅ONa + CO₂ → o-HOC₆H₄COONa; acidify → salicylic acid — acetylate with acetic anhydride and the product is aspirin.",
      },
    },
  },
  "class-12/chemistry/alcohols-phenols-ethers-12/03-ethers": {
    KP: [
      "Ethers are inert sweet-smelling solvents: no O–H bond means no hydrogen-bond donation, so they dissolve organic substrates without reacting — diethyl ether ran the first anaesthesia for exactly this blandness.",
      "Williamson synthesis builds them: R–X + R'ONa → R–O–R' (SN2); use a primary halide or elimination competes — phenoxide + CH₃I gives anisole cleanly.",
      "The signature reaction is cleavage by excess HI: R–O–R' + HI → R–I + R'OH (and with more HI, the alcohol also converts) — for aryl alkyl ethers the alkyl–O bond always breaks (phenyl–O cannot undergo SN2).",
      "Peroxide hazard: ethers auto-oxidise on standing to explosive peroxides — never distil an old ether bottle to dryness; the lab rule exists because of this chemistry.",
    ],
    SWAP: {
      examples: {
        "Real-world application of Ethers": "Ether applications: diethyl ether as the historical anaesthetic and still a extraction solvent; MTBE (methyl tert-butyl ether) as the octane booster petrol blended for decades.",
        "Diagram-based question on Ethers": "Draw anisole's resonance: oxygen's lone pair delocalises into the ring, activating ortho/para — which is why anisole nitrates gently to o- and p-nitroanisole without strong acid.",
      },
      formulas: {
        "Application formula for Ethers": "Williamson worked: C₆H₅ONa + CH₃I → C₆H₅OCH₃ + NaI — anisole in one step; reverse the halide (iodobenzene + CH₃ONa) and the SN2 fails, which is the exam's favourite contrast.",
        "Derivation result for Ethers": "HI cleavage worked: CH₃O–C₂H₅ + HI → CH₃I + C₂H₅OH; with excess HI the ethanol also gives C₂H₅I — track which bond broke and why (SN2 at the less hindered carbon).",
        "F = qvB sinθ": "Ether boiling points sit between alkanes and alcohols: dimethyl ether −24 °C vs ethanol 78 °C — no O–H means no hydrogen-bond donation, only weak dipole attraction.",
        "ε = −N dΦ/dt": "Ether's Lewis basicity: the oxygen lone pairs coordinate BF₃ and Grignard reagents (RMgX dissolves BECAUSE ether solvates Mg) — the solvent is a reagent partner.",
        "F = BIL": "Aryl–alkyl ether cleavage direction: C₆H₅OCH₃ + HI → C₆H₅OH + CH₃I — the methyl side goes (SN2 feasible); the phenyl side cannot invert, so it never goes.",
        "L = NΦ/I": "Peroxide test: old ether + KI/starch turns blue — auto-oxidation products (ROOR) oxidise iodide; shake and check before every distillation.",
      },
    },
  },
  "class-12/chemistry/aldehydes-ketones-carboxylic-acids/01-aldehydes-and-ketones-preparation-physical-properties-nucleophilic-addition-reactions": {
    KP: [
      "The carbonyl C=O is polarised (C δ⁺, O δ⁻), so nucleophiles attack the carbon: HCN adds to give cyanohydrins, NaHSO₃ gives bisulphite adducts (crystalline — used to purify aldehydes), Grignards give alcohols.",
      "Aldehyde vs ketone reactivity: aldehydes are more electrophilic (one alkyl donor vs two) — hence Tollens' and Fehling's oxidise aldehydes only; the silver mirror and red Cu₂O are aldehyde-specific.",
      "Preparation routes: oxidation of 1° alcohols (PCC stops at aldehyde, permanganate overshoots to acid), dehydrogenation, and from acyl chlorides (Rosenmund: H₂/Pd-BaSO₄ stops at RCHO).",
      "Physical trend: boiling points rise with mass and fall with branching; small carbonyls (formaldehyde, acetone) are water-miscible because the O accepts hydrogen bonds — acetone cleans glassware for exactly this reason.",
      "Cannizzaro (no α-H, conc. NaOH) and aldol (with α-H, dilute base) branch on the same question: does the aldehyde have an α-hydrogen? That one question picks the reaction.",
    ],
  },
  "class-12/chemistry/aldehydes-ketones-carboxylic-acids/02-carboxylic-acids-preparation-physical-properties-acidic-character-reactions": {
    KP: [
      "Acidity ladder to memorise: HCOOH (pKa 3.75) > CH₃COOH (4.76) > substituted benzene effects; –I groups (Cl, NO₂) strengthen the acid (pKa: ClCH₂COOH 2.9 < Cl₂CHCOOH 1.3 < Cl₃CCOOH 0.7).",
      "Carboxylic acids are more acidic than phenols (pKa 10) and alcohols (pKa 16) because the carboxylate anion delocalises charge equally over TWO oxygens — draw the two equivalent resonance forms to earn the explanation.",
      "Preparation: oxidation of 1° alcohols/aldehydes (KMnO₄), hydrolysis of nitriles/esters/amides, and Grignard carbonation (RMgX + CO₂ → RCOOH) — each route maps onto a different starting class.",
      "Signature reactions: esterification (with alcohol, conc. H₂SO₄), acid chloride formation (SOCl₂ — the 'skeleton' reagent that converts –OH into everything), and HVZ (α-halogenation with Br₂/red P).",
      "Tests: NaHCO₃ effervescence (brisk CO₂ — acids alone), and Litmus red; formic acid alone gives Tollens' silver mirror (it has an aldehydic H).",
    ],
  },
  "class-12/chemistry/aldehydes-ketones-carboxylic-acids/03-name-reactions-aldol-condensation-cannizzaro-reaction-hvz-reaction": {
    KP: [
      "Aldol condensation: aldehydes/ketones WITH α-H + dilute NaOH → β-hydroxy carbonyl (aldol) → heated, loses water to α,β-unsaturated carbonyl — 2CH₃CHO → CH₃CH(OH)CH₂CHO → CH₃CH=CHCHO.",
      "Cannizzaro: aldehydes WITHOUT α-H (HCHO, C₆H₅CHO) + conc. NaOH → disproportionation: one molecule oxidised to acid, the other reduced to alcohol — 2HCHO → CH₃OH + HCOONa.",
      "HVZ (Hell–Volhard–Zelinsky): carboxylic acid + X₂/red P → α-halo acid — bromination stops exactly at the α-carbon because the reaction runs through the acyl bromide enol.",
      "The selector question: does the carbonyl have an α-H? Yes → aldol; no → Cannizzaro — one look at the substrate decides which name-reaction the exam wants.",
    ],
  },
  "class-12/chemistry/amines/01-classification-nomenclature-and-preparation": {
    KP: [
      "Amines classify by N-substitution: primary (CH₃NH₂), secondary ((CH₃)₂NH), tertiary ((CH₃)₃N) — the count of alkyl groups, not of carbon atoms, sets the class and every property.",
      "Preparation routes: alkylation of ammonia (gives mixtures — the limitation), reduction of nitro compounds (Sn/HCl or H₂/Ni: nitrobenzene → aniline), and Gabriel synthesis (phthalimide route, 1° amines only, clean).",
      "Nomenclature: simple ones as alkylamine (methylamine); systematic as alkanamine (methanamine) or with N- prefixes for N-substituted (N-methylmethanamine); C₆H₅NH₂ is aniline (benzenamine).",
    ],
  },
  "class-12/chemistry/amines/02-physical-and-chemical-properties": {
    KP: [
      "Physical trends: lower amines are gases or volatile liquids with fishy odours; boiling points rise with H-bonding (1° > 2° > alkane) but 3° amines cannot donate H-bonds, so trimethylamine boils below its 1° isomer.",
      "Water solubility falls with chain length: methylamine and ethylamine are fully miscible (H-bonds with water), but from C₄ upward the alkyl bulk wins and solubility drops.",
      "Chemistry centre: the nitrogen lone pair — basicity with acids (salt formation), alkylation/acylation on N, and reaction with nitrous acid that distinguishes the three classes in one test.",
    ],
    SWAP: {
      formulas: {
        "F = qvB sinθ": "Hinsberg separations: 1° amine sulphonamide dissolves in NaOH (acidic N–H left), 2° sulphonamide precipitates unchanged, 3° reacts not at all — one reagent, three outcomes.",
        "ε = −N dΦ/dt": "Nitrous acid distinguishes: 1° aliphatic gives N₂ gas bubbles, 1° aromatic gives diazonium salt (0–5 °C), 2° gives yellow oily N-nitrosamine, 3° no reaction at low T.",
        "F = BIL": "Acylation: C₆H₅NH₂ + CH₃COCl → acetanilide — the acyl group protects the nitrogen (less activating), a strategy used in every aniline substitution sequence.",
        "L = NΦ/I": "Salt formation: C₂H₅NH₂ + HCl → C₂H₅NH₃⁺Cl⁻ — amines dissolve in dilute acid, then free again on adding NaOH; the extraction trick for separating amines from neutral organics.",
      },
    },
  },
  "class-12/chemistry/amines/03-basic-character-of-amines": {
    KP: [
      "Gas-phase order is 3° > 2° > 1° (alkyl donation), but in WATER solvation reorders aliphatic amines to 2° > 1° > 3° — the tertiary cation is least hydrated; state both and you state the real answer.",
      "Aniline (pKb 9.4) is 10⁶× weaker than cyclohexylamine: the lone pair delocalises into the benzene ring — para-nitro weakens further (pKb 13) while para-methyl strengthens it.",
    ],
  },
  "class-12/chemistry/amines/04-reactions-diazotisation-coupling-reactions-hinsberg-test": {
    KP: [
      "Diazotisation: aniline + NaNO₂/HCl at 0–5 °C → benzenediazonium chloride — keep it cold; above 5 °C the diazonium hydrolyses to phenol and the coupling chemistry is lost.",
      "Diazonium exits: warm water → phenol; KI → iodobenzene; Cu₂Cl₂ (Sandmeyer) → chlorobenzene; H₃PO₂ → benzene — one ion, five products, the synthetic crossroads of aromatic chemistry.",
      "Coupling: diazonium + phenol (alkaline) → p-hydroxyazobenzene (orange dye); + aniline → p-aminoazobenzene — the –N=N– azo link is the chromophore of the entire dye industry.",
      "Hinsberg test: benzenesulphonyl chloride reacts with 1° (product dissolves in NaOH), 2° (product insoluble), 3° (no reaction) — the three-way separation no other single reagent achieves.",
    ],
  },
  "class-12/chemistry/hydrocarbons/01-alkanes-conformations-combustion-free-radical-halogenation": {
    KP: [
      "Conformations of ethane: staggered (12.5 kJ/mol lower) vs eclipsed — rotation is free but not equal; the staggered minimum is why Newman projections always draw it first.",
      "Combustion completeness decides the products: CH₄ + 2O₂ → CO₂ + 2H₂O (blue flame) vs limited oxygen giving CO and soot (yellow flame) — the Bunsen air-hole is combustion stoichiometry made visible.",
      "Free-radical halogenation runs chain steps: initiation (Cl₂ —light→ 2Cl·), propagation (Cl· + CH₄ → CH₃· + HCl; CH₃· + Cl₂ → CH₃Cl + Cl·), termination (radical + radical) — UV switches it on, and one photon can propagate thousands of steps.",
      "Selectivity: bromination is more selective than chlorination (3° : 2° : 1° ≈ 1600 : 82 : 1 for Br vs 5.2 : 3.9 : 1 for Cl) — chlorine is faster and sloppier, bromine slower and choosier.",
    ],
  },
  "class-12/chemistry/hydrocarbons/02-alkenes-preparation-geometrical-isomerism-electrophilic-addition-markovnikov-anti-markovnikov-oz": {
    KP: [
      "Electrophilic addition mechanism: π electrons attack H⁺ forming the more stable carbocation (Markovnikov's rule), then the anion adds — propene + HBr gives 2-bromopropane, not 1-bromopropane.",
      "Anti-Markovnikov needs peroxides: HBr + peroxide adds via a free-radical chain putting Br on the LESS substituted carbon (Kharasch effect) — works for HBr only, a named exception.",
      "Geometrical isomerism needs BOTH carbons to carry two different groups: cis-2-butene (bp 3.7 °C) vs trans-2-butene (bp 0.9 °C) — same connectivity, different dipoles, different boiling points.",
      "Ozonolysis cleaves C=C to carbonyls: CH₂=CH₂ + O₃ then Zn/H₂O → 2HCHO — reconstruct the alkene from the fragments; the exam's favourite structure-proof question.",
      "Tests: bromine water decolourises (addition, not substitution) and Baeyer's permanganate gives a brown MnO₂ precipitate/diol — both confirm unsaturation.",
    ],
  },
  "class-12/chemistry/hydrocarbons/03-alkynes-preparation-acidic-character-addition-reactions": {
    KP: [
      "Preparation: CaC₂ + 2H₂O → C₂H₂ + Ca(OH)₂ (carbide lamp) and dehydrohalogenation of vicinal dihalides with alcoholic KOH (twice, via vinyl halide).",
      "Acidic character: sp carbons hold 50 % s-character, pulling electron density so terminal alkynes (pKa 25) react with Na, NaNH₂ and Ag⁺ — the silver/ammoniacal precipitates (Ag₂C₂ white, Cu₂C₂ red) are terminal-specific tests.",
      "Additions follow Markovnikov too: propyne + HBr gives 2-bromopropene then 2,2-dibromopropane; hydrogenation over Lindlar stops at cis-alkene, over Na/liquid NH₃ gives trans — the reagent picks the geometry.",
      "Ozonolysis of alkynes gives carboxylic acids (not aldehydes) — C≡C cleaves all the way to RCOOH; the extra oxidation step is the alkyne's signature difference from alkene ozonolysis.",
    ],
  },
  "class-12/chemistry/hydrocarbons/04-aromatic-hydrocarbons-benzene-resonance-aromaticity-electrophilic-substitution-halogenation-nitr": {
    KP: [
      "Aromaticity = planar cyclic conjugated system with (4n+2) π electrons (Hückel): benzene's 6 π fit n=1; cyclooctatetraene's 8 (4n) make it non-aromatic and non-planar — count electrons before saying 'aromatic'.",
      "Resonance evidence: all C–C bonds equal at 139 pm, hydrogenation releases 208 kJ where a cyclohexatriene would release ~360 kJ — the ~150 kJ gap is resonance energy.",
      "Electrophilic substitution mechanism: E⁺ attacks the π cloud → σ-complex (arenium ion) → loss of H⁺ restores aromaticity — the ring always REAROMATISES rather than adds, which is why benzene resists addition.",
      "Directed substitution: o/p-directors (–OH, –NH₂, –CH₃, halogens) activate or mildly deactivate and steer ortho/para; meta-directors (–NO₂, –COOH) deactivate strongly — the existing substituent votes on where the next one lands.",
      "Nitration mechanics: conc. HNO₃ + conc. H₂SO₄ generates NO₂⁺ (nitronium), the electrophile; 50 °C keeps it mono-nitration — hotter, and dinitrobenzene starts.",
      "Halogenation needs a Lewis acid: Cl₂ + FeCl₃ → Cl⁺ electrophile; alkene addition needs no catalyst while benzene substitution needs one — the reactivity gap is the aromaticity proof in disguise.",
    ],
  },
  "class-12/chemistry/general-and-organic-fundamentals/01-purification-and-qualitative-quantitative-analysis-of-organic-compounds": {
    KP: [
      "Purification picks by property: sublimation for sublimable solids (naphthalene), crystallisation for soluble-in-hot/insoluble-in-cold, distillation for volatile liquids, steam distillation for steam-volatile immiscibles (aniline), differential extraction for acid/base separations.",
      "Qualitative detection: Lassaigne's test converts N to NaCN (Prussian blue), S to Na₂S (violet with sodium nitroprusside) and halogens to NaX (AgNO₃ precipitates: AgCl white, AgBr pale yellow, AgI yellow).",
      "Quantitative methods: C and H by Liebig's combustion (absorb CO₂ in KOH, H₂O in anhyd. CuSO₄), N by Duma's or Kjeldahl's method, halogen by Carius (AgX weighing) — each element has its named tube and its own trap.",
    ],
  },
  "class-12/chemistry/general-and-organic-fundamentals/02-inductive-effect-resonance-hyperconjugation": {
    KP: [
      "Inductive effect transmits through σ bonds and fades fast: Cl's –I is barely felt past the third carbon — it explains why α-chloro acids strengthen but distant ones do not.",
      "Resonance delocalises through π systems and does NOT fade: the phenoxide charge spreads over four positions, which is why resonance beats induction whenever both compete (phenol vs chloroacetic acid logic).",
      "Hyperconjugation is σ–π donation: the C–H bonds of an alkyl group feed the adjacent π system — it makes more substituted alkenes more stable (propene beats ethene by ~12 kJ/mol) and stabilises carbocations in the same order.",
    ],
  },
  "class-12/chemistry/general-and-organic-fundamentals/03-electrophilic-and-nucleophilic-substitution-reactions": {
    KP: [
      "Electrophilic substitution (aromatics): the ring's π cloud attacks E⁺, forms the σ-complex, then deprotonation restores aromaticity — benzene nitration and halogenation are the templates.",
      "Nucleophilic substitution (aliphatic) splits by mechanism: SN2 is one-step backside attack (inversion, faster for 1°, e.g. CH₃Br + OH⁻), SN1 is two-step via carbocation (racemisation, faster for 3°) — substrate structure picks the mechanism.",
    ],
  },
  "class-12/chemistry/general-and-organic-fundamentals/04-free-radical-reactions": {
    KP: [
      "Free-radical chain: initiation (light or peroxide makes radicals), propagation (radical reacts, regenerates radical), termination (two radicals couple) — alkane halogenation and anti-Markovnikov HBr addition both run this template.",
      "Radical stability order 3° > 2° > 1° comes from hyperconjugation — which is why bromination selectively attacks the most substituted C–H and why peroxides flip Markovnikov's rule.",
    ],
  },
  "class-12/chemistry/general-and-organic-fundamentals/05-important-organic-reactions-oxidation-reduction-addition-elimination": {
    KP: [
      "Oxidation reagents are selective: KMnO₄/H⁺ pushes 1° alcohols all the way to acids, PCC stops at the aldehyde, and hot alkaline KMnO₄ cleaves alkenes — name the oxidant or the answer is incomplete.",
      "Reduction counterparts: LiAlH₄ reduces everything (acids, esters, aldehydes), NaBH₄ only aldehydes/ketones, and H₂/Ni hydrogenates C=C — pick by how much reduction you want.",
      "Addition follows the electrophile-first rule on unsymmetrical bonds (Markovnikov) with the peroxide exception for HBr; halogen addition to alkenes needs no catalyst while benzene demands one.",
      "Elimination is β-elimination (E2): base pulls a β-H while X leaves — Saytzeff's rule says the MORE substituted alkene dominates (2-bromobutane → 2-butene major); alcoholic KOH eliminates, aqueous KOH substitutes, the classic paired question.",
    ],
  },
};

export const ALIASES = {};
