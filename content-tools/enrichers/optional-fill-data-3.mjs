// Real optional-field content for class-12 chemistry — organic block.

export const RECORDS = {
  "class-12/chemistry/hydrocarbons-12/01-alkanes-12": {
    formulas: [
      "General formula CₙH₂ₙ₊₂; combustion: CₙH₂ₙ₊₂ + (3n+1)/2 O₂ → nCO₂ + (n+1)H₂O",
      "Wurtz: 2RX + 2Na →(dry ether) R–R + 2NaX; decarboxylation: CH₃COONa + NaOH(CaO) → CH₄ + Na₂CO₃",
      "Free-radical halogenation: CH₄ + Cl₂ →(hv) CH₃Cl + HCl (chain: init/prop/termination)",
    ],
    examples: [
      "Example: methane chlorination gives CH₃Cl : CH₂Cl₂ : CHCl₃ : CCl₄ in roughly 1 : 2 : 3 : 4 proportions under ordinary conditions — controlling the Cl₂/CH₄ ratio enriches the mono-product.",
      "Example: Kolbe electrolysis of sodium acetate: anode 2CH₃COO⁻ − 2e⁻ → C₂H₆ + 2CO₂; cathode 2H₂O + 2e⁻ → H₂ + 2OH⁻.",
    ],
    importantConcepts: [
      "Conformational isomerism of ethane: staggered (12.5 kJ/mol lower) vs eclipsed forms separated by a small rotational barrier — Newman projections are the standard depiction.",
      "Alkanes are inert because C–C and C–H σ bonds are strong and non-polar — 'paraffin' (little affinity); they react only by radical substitution, combustion and cracking.",
    ],
    examShortTricks: [
      "Combustion numericals: count C and H to balance — C₃H₈ + 5O₂ → 3CO₂ + 4H₂O comes straight from (3n+1)/2 with n = 3.",
      "For isomer counts of alkanes: C₄H₁₀ = 2, C₅H₁₂ = 3, C₆H₁₄ = 5 — memorise the ladder.",
    ],
    importantStatements: [
      "Alkanes undergo substitution rather than addition because their strong, non-polar sigma bonds leave no site of high electron density for electrophiles.",
      "The stability of the staggered conformation of ethane results from minimum repulsion between bonding electron pairs on adjacent carbons.",
    ],
  },
  "class-12/chemistry/hydrocarbons-12/02-alkenes-12": {
    formulas: [
      "General formula CₙH₂ₙ; degree of unsaturation = one π bond",
      "Markovnikov: HX adds with H to the carbon bearing more H; peroxide effect (HBr only) reverses it",
      "Ozonolysis: C=C + O₃ → ozonide →(Zn/H₂O) two carbonyl compounds; KMnO₄ (hot, conc.) cleaves to acids/ketones",
      "Baeyer's test: cold dilute KMnO₄ → cis-1,2-diol (purple → brown MnO₂)",
    ],
    examples: [
      "Example: ozonolysis of 2-methylbut-2-ene gives acetone + acetaldehyde; reconstructing the alkene from two carbonyl fragments is the standard reverse problem — join the two C=O carbons with a C=C.",
      "Example: polymerisation: nCH₂=CH₂ →(high P, traces of O₂, 200 °C) −(CH₂–CH₂)ₙ− polyethene.",
    ],
    importantConcepts: [
      "Electrophilic addition mechanism: π bond attacks H⁺ forming the more stable carbocation (Markovnikov regioselectivity); nucleophile then captures — intermediates explain every orientation question.",
      "E–Z (cis–trans) nomenclature: restricted rotation about π bond gives configurational isomers with different physical properties (cis-but-2-ene b.p. 3.7 °C vs trans 0.9 °C).",
    ],
    examShortTricks: [
      "Reverse ozonolysis: join the two carbonyl carbons into a double bond — 10 seconds per reconstruction problem.",
      "Stability order of alkenes (tetra > tri > di > mono-substituted) decides Saytzeff products — quote it for dehydration/dehydrohalogenation questions.",
    ],
    importantStatements: [
      "Electrophilic addition to alkenes proceeds through a carbocation intermediate, and the regioselectivity follows the stability of that intermediate (Markovnikov orientation).",
      "Ozonolysis cleaves the double bond to carbonyl compounds and is used to locate the position of the double bond in an unknown alkene.",
    ],
  },
  "class-12/chemistry/hydrocarbons-12/03-alkynes-12": {
    formulas: [
      "General formula CₙH₂ₙ₋₂; sp hybridised, linear 180°",
      "Terminal alkyne acidity: RC≡CH + NaNH₂ → RC≡C⁻Na⁺ + NH₃ (pKa ≈ 25)",
      "Hydration: RC≡CH + H₂O →(HgSO₄/H₂SO₄) Markovnikov enol → aldehyde/ketone (ethyne → acetaldehyde)",
      "Alkylation: RC≡C⁻ + R′X → RC≡C–R′ (builds higher alkynes)",
    ],
    examples: [
      "Example: CaC₂ + 2H₂O → C₂H₂ + Ca(OH)₂ — industrial ethyne from calcium carbide; 64 g CaC₂ gives 22.4 L ethyne at STP.",
      "Example: ethyne + dilute HCl (HgCl₂ catalyst) → vinyl chloride CH₂=CHCl → PVC polymerisation.",
    ],
    importantConcepts: [
      "sp-hybrid acidity: 50% s-character pulls the C–H electron pair toward carbon, so terminal H is proton-donating — the ONLY common hydrocarbon family acidic enough to form acetylides.",
      "Addition to alkynes is stepwise and can be stopped at the alkene stage (Lindlar catalyst for partial hydrogenation → cis-alkene).",
    ],
    examShortTricks: [
      "Distinguish the three unsaturation families with ammoniacal AgNO₃: only terminal alkynes precipitate — one test, three-way discrimination.",
      "Hydration of ethyne uniquely gives an ALDEHYDE (all other alkynes give ketones) — the tautomerisation exception worth a mark.",
    ],
    importantStatements: [
      "Terminal alkynes are weakly acidic because the sp-hybridised carbon holds its electrons close to the nucleus, stabilising the acetylide anion.",
      "Partial hydrogenation of alkynes with Lindlar's catalyst stops at the cis-alkene, while complete hydrogenation with Ni gives the alkane.",
    ],
  },
  "class-12/chemistry/hydrocarbons-12/04-aromatic-hydrocarbons-12": {
    formulas: [
      "EAS conditions: nitration HNO₃/H₂SO₄ 50 °C; halogenation Cl₂/FeCl₃ (dark); sulphonation fuming H₂SO₄; Friedel–Crafts RCl/AlCl₃",
      "Toluene side-chain oxidation: C₆H₅CH₃ + 3[O] →(KMnO₄/H⁺) C₆H₅COOH — side chain burns to COOH regardless of length",
      "Resonance energy ≈ 150 kJ/mol; all C–C = 1.39 Å",
    ],
    examples: [
      "Example: toluene + CH₃Cl/AlCl₃ → xylene mixture (o- and p- directed by the +R methyl group); benzene + CH₃Cl gives toluene in one step.",
      "Example: benzene + Cl₂ under UV → C₆H₆Cl₆ (gammaxene, addition) vs Cl₂/FeCl₃ in the dark → chlorobenzene (substitution) — conditions switch the entire mechanism.",
    ],
    importantConcepts: [
      "Directive influence hierarchy: −NH₂, −OH (strong o/p activators) > alkyl (weak activators) > halogens (o/p deactivators) > −NO₂, −CN (meta deactivators) — the rank table answers every orientation problem.",
      "Arenium-ion mechanism: electrophile adds to ring → σ-complex (positive charge delocalised over o/p positions) → H⁺ lost; substitution beats addition because aromaticity is restored.",
    ],
    examShortTricks: [
      "Orientation in 10 seconds: +R/alkyl → ortho-para; −R → meta; halogens → ortho-para but slower — three lines cover all substituent questions.",
      "Side-chain oxidation gives ONLY benzoic acid whatever the alkyl length — a reliable MCQ answer.",
    ],
    importantStatements: [
      "Aromatic compounds preferentially undergo electrophilic substitution because substitution preserves the resonance-stabilised aromatic sextet, whereas addition destroys it.",
      "Existing substituents direct incoming electrophiles to ortho/para or meta positions according to whether they donate or withdraw electron density from the ring.",
    ],
  },
  "class-12/chemistry/organic-fundamentals-12/01-purification-analysis": {
    formulas: [
      "Rf = distance moved by spot / distance moved by solvent front (paper/TLC chromatography, 0 < Rf < 1)",
      "DUMAS method: %N = (28/22400) × (V_N2 at STP / mass) × 100; KJELDAHL: %N = (1.4 × M × V)/w",
      "Carius method for halogens/sulphur: AgX or BaSO₄ gravimetrically",
    ],
    examples: [
      "Example: sublimation purifies camphor from table salt (camphor sublimes, NaCl stays); crystallisation picks benzoic acid from a hot-saturated solution on cooling.",
      "Example: Kjeldahl: 0.3 g organic compound consumes 20 mL of 0.5 N H₂SO₄ → %N = (1.4 × 0.5 × 20)/0.3 ≈ 46.7% (urea-like).",
    ],
    importantConcepts: [
      "Purification method matching: sublimation for sublimable solids (camphor, naphthalene); distillation for volatile liquids; fractional for close b.p.; steam distillation for steam-volatile/immiscible (aniline, o-nitrophenol); chromatography for close polarities.",
      "Quantitative analysis: C by Liebig (CO₂ absorption), H by water absorption, N by Dumas/Kjeldahl, X by Carius, S by BaSO₄, O by difference.",
    ],
    examShortTricks: [
      "Choose purification by ONE property: volatility → distillation; sublimability → sublimation; steam-volatility → steam distillation; solubility difference → crystallisation — property-matching is the whole answer.",
      "Kjeldahl fails for nitro and azo compounds (N not converted to NH₄⁺) — the exception question.",
    ],
    importantStatements: [
      "Organic compounds are purified by methods that exploit a single physical property differing sharply between the target and its impurities.",
      "The carbon and hydrogen of an organic compound are estimated by complete combustion, absorbing the CO₂ in KOH and the water in anhydrous calcium chloride.",
    ],
  },
  "class-12/chemistry/organic-fundamentals-12/02-electronic-effects": {
    formulas: [
      "Acidity ladders: CH₃COOH (4.76) < ClCH₂COOH (2.86) < Cl₂CHCOOH (1.29) < Cl₃CCOOH (0.66); formic (3.75) > acetic (4.76)",
      "Basicity in water: NH₃ (9.25) > CH₃NH₂ (9.4... actually CH₃NH₂ 10.6 > NH₃) — aqueous order: (C₂H₅)₂NH > (CH₃)₂NH ≈ C₂H₅NH₂ > CH₃NH₂ > NH₃ > C₆H₅NH₂",
      "Resonance structures: benzene C–C bond order 1.5; carboxylate two equal C–O bonds",
    ],
    examples: [
      "Example: aniline is 10⁶ times weaker a base than cyclohexylamine — the lone pair delocalises into the ring (−R) and is unavailable for H⁺.",
      "Example: phenol (pKa 10) is more acidic than ethanol (pKa 16) because the phenoxide charge delocalises over the ring while ethoxide is stuck on oxygen.",
    ],
    importantConcepts: [
      "Four effects ranked by reach: inductive (σ, permanent, dies with distance) > resonance (π, permanent, full reach) > hyperconjugation (σ-π, 'no-bond resonance', needs α-H) > electromeric (temporary, only in reaction).",
      "Hyperconjugation explains alkene stability order (more α-H = more stable alkene) and o/p-directing power of alkyl groups.",
    ],
    examShortTricks: [
      "For acid/base ordering, first ask 'does resonance stabilise the charged species?' — resonance beats induction whenever both are available (phenol vs chloroacetic acid contexts).",
      "Aniline basicity: state the −R delocalisation explicitly; 'less basic because lone pair in the ring' is the full-mark phrase.",
    ],
    importantStatements: [
      "The inductive effect is the permanent polarisation of sigma bonds transmitted through the carbon chain, weakening rapidly with distance.",
      "Resonance (mesomeric) effect redistributes pi electron density through conjugated systems and can stabilise charged intermediates more strongly than inductive effects.",
    ],
  },
  "class-12/chemistry/organic-fundamentals-12/03-organic-reactions": {
    formulas: [
      "SN1: rate = k[RX], carbocation intermediate, favoured 3°, polar protic solvent, racemisation",
      "SN2: rate = k[RX][Nu⁻], one-step backside attack, favoured 1°, polar aprotic solvent, inversion (Walden)",
      "E1/E2 elimination competes with substitution; Saytzeff product major; alc. KOH → alkene, aq. KOH → alcohol",
    ],
    examples: [
      "Example: (CH₃)₃C–Br + OH⁻ → SN1 (3° cation stable) with racemised product; CH₃Br + OH⁻ → SN2 with inversion — substrate class decides the mechanism.",
      "Example: 2-bromobutane + alc. KOH → but-2-ene (major, Saytzeff) + but-1-ene (minor).",
    ],
    importantConcepts: [
      "Nucleophilicity order in protic solvents: I⁻ > Br⁻ > Cl⁻ > F⁻ (polarisability beats basicity); leaving-group ability follows the same order — iodide is both best nucleophile and best leaving group.",
      "Electrophilic vs nucleophilic substitution: alkyl halides undergo Nu substitution; nitrobenzene undergoes NO₂⁺ E-substitution — the electron density of the substrate picks the attacking species.",
    ],
    examShortTricks: [
      "Mechanism selection: 3° substrate + weak Nu → SN1; 1° + strong Nu → SN2; strong bulky base/heat → E2 — three decision rules cover nearly every problem.",
      "Inversion proof: SN2 at a chiral centre inverts configuration (R→S) — the Walden-inversion observation is the classic evidence question.",
    ],
    importantStatements: [
      "Bimolecular nucleophilic substitution proceeds by backside attack with simultaneous bond-making and bond-breaking, causing inversion of configuration.",
      "Unimolecular substitution proceeds through a planar carbocation, giving racemisation when the reaction centre is chiral.",
    ],
  },
  "class-12/chemistry/alcohols-phenols-ethers-12/01-alcohols": {
    formulas: [
      "Preparation: R–X + aq. KOH → ROH; C₂H₄ + H₂O →(H⁺) C₂H₅OH; CH₃CHO + LiAlH₄ → CH₃CH₂OH; Grignard: R–Mg–X + HCHO → 1° alcohol, + R′CHO → 2°, + R′COR″ → 3°",
      "Lucas test: ZnCl₂/HCl — 3° turbid immediately, 2° in 5 min, 1° no turbidity at room temperature",
      "Dehydration: ROH →(conc. H₂SO₄ 170 °C) alkene; order of ease 3° > 2° > 1°",
      "Oxidation: 1° → aldehyde → acid (K₂Cr₂O₇); 3° resist (no α-H)",
    ],
    examples: [
      "Example: distinguish 1°/2°/3° alcohols in one test: Lucas reagent gives immediate cloudiness for tert-butanol, delayed for isopropanol, none for ethanol.",
      "Example: iodoform test: CH₃CH(OH)– (methyl carbinol) gives yellow CHI₃ — ethanol and isopropanol positive, methanol negative.",
    ],
    importantConcepts: [
      "Acidity order of alcohols: CH₃OH > 1° > 2° > 3° — alkyl +I groups destabilise the alkoxide; phenol (pKa 10) is far more acidic than any alcohol (pKa 16) by resonance.",
      "Grignard carbon-count logic: HCHO adds one carbon (1° alcohols), other aldehydes two (2°), ketones three (3°) — count carbons before writing the product.",
    ],
    examShortTricks: [
      "Three classic tests and their targets: Lucas (1°/2°/3° alcohols), iodoform (methyl carbinols), Victor Meyer (1° red, 2° blue, 3° colourless) — one line each.",
      "Dehydration mechanism: 3° goes via the most stable carbocation, hence easiest — connect ease order to cation stability.",
    ],
    importantStatements: [
      "Alcohols are prepared by nucleophilic substitution on alkyl halides, hydration of alkenes, reduction of carbonyl compounds and addition of Grignard reagents to carbonyls.",
      "The reactivity of alcohols toward Lucas reagent decreases from tertiary through secondary to primary because the reaction proceeds through carbocation stability.",
    ],
  },
  "class-12/chemistry/alcohols-phenols-ethers-12/02-phenols": {
    formulas: [
      "Acidity: phenol pKa 10 < o-cresol 10.2 < water 15.9; electron-withdrawing nitro groups raise acidity: p-nitrophenol (7.2) ≫ phenol",
      "Kolbe–Schmitt: C₆H₅ONa + CO₂ →(125 °C, 5 atm) sodium salicylate →(H⁺) salicylic acid →(acetylation) aspirin",
      "Reimer–Tiemann: C₆H₅OH + CHCl₃ + NaOH → salicylaldehyde (o-formylphenol)",
      "Test: FeCl₃ → violet complex; bromine water → 2,4,6-tribromophenol white ppt (no catalyst needed)",
    ],
    examples: [
      "Example: phenol + bromine water gives instant white precipitate of 2,4,6-tribromophenol — phenol is activated enough to polysubstitute without FeBr₃.",
      "Example: p-nitrophenol (pKa 7.2) vs p-cresol (pKa 10.3) — −R nitro stabilises the phenoxide, +I methyl destabilises; the pKa ladder follows.",
    ],
    importantConcepts: [
      "Phenol's acidity is resonance: the negative charge of phenoxide delocalises to ortho/para ring carbons, while an alkoxide's charge is trapped on oxygen.",
      "o-Nitrophenol steam-distils while p-nitrophenol does not — INTRAMOLECULAR H-bonding (chelation) in the ortho isomer kills intermolecular association, lowering b.p.",
    ],
    examShortTricks: [
      "Acidity ordering by substituent: NO₂ (−R,−I) raises acidity at o/p positions most; CH₃ (+I) lowers — draw the resonance of phenoxide with the substituent's position in mind.",
      "Ortho-para physical-property question: intramolecular H-bond → steam-volatile (o-nitrophenol); intermolecular → non-volatile (p-nitrophenol) — one application worth memorising.",
    ],
    importantStatements: [
      "Phenols are more acidic than alcohols because the negative charge of the phenoxide ion is delocalised over the aromatic ring by resonance.",
      "Electron-withdrawing substituents at ortho and para positions increase the acidity of phenols by stabilising the phenoxide ion.",
    ],
  },
  "class-12/chemistry/alcohols-phenols-ethers-12/03-ethers": {
    formulas: [
      "Williamson synthesis: R–X + R′ONa → R–O–R′ + NaX (SN2 — use 1° halide, alkoxide can be bulky)",
      "Cleavage by HI: R–O–R′ + HI → R–I + R′OH; excess HI cleaves the second C–O too: + HI → R′–I + H₂O",
      "Markovnikov-style cleavage for unsymmetrical ethers: I⁻ attacks the LESS hindered carbon (SN2) — anisole gives phenol + CH₃I",
    ],
    examples: [
      "Example: CH₃–O–CH(CH₃)₂ + HI → CH₃I + (CH₃)₂CHOH — iodide attacks the smaller methyl side; with excess HI the isopropyl side also cleaves to isopropyl iodide.",
      "Example: anisole (C₆H₅OCH₃) + HI → phenol + CH₃I — the aryl–O bond never cleaves (sp² carbon, partial double-bond character).",
    ],
    importantConcepts: [
      "Ethers are chemically inert (no O–H, weakly polar C–O) — they are ideal solvents for Grignard reactions because the O lone pairs stabilise R–Mg–X.",
      "Williamson constraints: the HALIDE must be primary (SN2 needs backside access); making t-BuOEt requires EtBr + t-BuONa, never t-BuBr + EtONa (elimination dominates).",
    ],
    examShortTricks: [
      "HI cleavage questions: iodide attacks the less hindered alkyl side; aryl C–O is unbreakable — two rules settle every cleavage problem.",
      "Williamson trap: put the halogen on the SIMPLE partner — writing t-BuBr as the halide scores zero because elimination wins.",
    ],
    importantStatements: [
      "Ethers are prepared in the laboratory by Williamson synthesis, an SN2 reaction of an alkyl halide with a sodium alkoxide.",
      "Ethers are cleaved by hot concentrated hydrohalic acids, with the iodide attacking the less hindered alkyl–oxygen bond.",
    ],
  },
  "class-12/chemistry/alcohols-phenols-ethers/03-ethers-preparation-and-chemical-reactions-cleavage-by-hi": {
    examShortTricks: [
      "For cleavage equations always show BOTH products and specify excess HI for double cleavage — partial cleavage answers lose a mark when excess is stated.",
      "Williamson route decision: choose the halide on the side that is primary; if both sides are bulky, use the alkoxide of the bulky group + primary halide.",
    ],
  },
  "class-12/chemistry/aldehydes-ketones-acids-12/01-aldehydes-ketones": {
    formulas: [
      "Nucleophilic addition: >C=O + HCN → cyanohydrin; + NaHSO₃ → bisulphite adduct; + RMgX → alcohol (after H₃O⁺)",
      "Tollens: RCHO + 2[Ag(NH₃)₂]⁺ + 3OH⁻ → RCOO⁻ + 2Ag↓ (silver mirror) + 4NH₃ + 2H₂O; ketones NEGATIVE",
      "Haloform: CH₃CO– + I₂/NaOH → CHI₃ (yellow); aldehyde test: Schiff's reagent pink (aldehydes only)",
      "Cannizzaro: 2HCHO + NaOH(conc.) → CH₃OH + HCOONa (no α-H); Aldol: 2CH₃CHO →(dil. NaOH) β-hydroxy aldehyde (has α-H)",
    ],
    examples: [
      "Example: acetaldehyde gives silver mirror with Tollens but acetone does not — the single most-used distinction pair.",
      "Example: formaldehyde undergoes Cannizzaro (no α-carbon) while acetaldehyde undergoes aldol (α-H present) — one structural feature decides the reaction.",
    ],
    importantConcepts: [
      "Why aldehydes are more reactive than ketones: two alkyl groups in ketones donate (+I/+R) electron density and crowd the carbonyl — less δ+, more hindered; formaldehyde > aldehyde > ketone in every addition.",
      "Carbonyl polarity: C δ+ = the electrophilic site attacked by nucleophiles (CN⁻, NH₂OH, RMgX); O δ− is protonated in acid-catalysed additions.",
    ],
    examShortTricks: [
      "Test matrix: Tollens/Fehling/Benedict/Schiff → aldehyde-only; iodoform → methyl ketones + acetaldehyde; 2,4-DNP → both — memorise who responds to what.",
      "Aldol vs Cannizzaro in one question: check for α-hydrogen — its presence forces aldol, its absence forces Cannizzaro.",
    ],
    importantStatements: [
      "Aldehydes are generally more reactive than ketones toward nucleophilic addition because of greater positive character at the carbonyl carbon and less steric hindrance.",
      "Aldehydes lacking alpha hydrogen undergo Cannizzaro disproportionation with concentrated alkali, yielding an alcohol and a carboxylate salt.",
    ],
  },
  "class-12/chemistry/aldehydes-ketones-acids-12/02-carboxylic-acids": {
    formulas: [
      "Acidity: HCOOH (3.75) > C₆H₅COOH (4.2) > CH₃COOH (4.76); Cl₃CCOOH (0.66) ≫ CH₃COOH — −I stabilises the carboxylate",
      "Hell–Volhard–Zelinsky: RCH₂COOH + Br₂/P → RCHBrCOOH (α-halogenation only)",
      "Esterification: RCOOH + R′OH ⇌(conc. H₂SO₄) RCOOR′ + H₂O (Fischer, reversible)",
      "Decarboxylation: RCOONa + NaOH(CaO) → RH + Na₂CO₃ (soda lime)",
    ],
    examples: [
      "Example: trichloroacetic acid (pKa 0.66) is ~10,000× stronger than acetic acid — three chlorines stabilise the anion by −I.",
      "Example: HVZ on propanoic acid gives 2-bromopropanoic acid; formic acid (no α-H) does NOT undergo HVZ — the structural condition is examinable.",
    ],
    importantConcepts: [
      "Carboxylic acids are more acidic than phenols (pKa 10) because the carboxylate charge is shared equally between two oxygens; phenoxide spreads over carbons with less stabilisation.",
      "Formic acid is unique: it is BOTH an acid and an aldehyde (H–CO–OH), so it reduces Tollens reagent — the only carboxylic acid that does.",
    ],
    examShortTricks: [
      "Acidity comparisons: count −I groups on the α-carbon first, then resonance effects — a memorised pKa ladder (HCOOH 3.75, C₆H₅COOH 4.2, CH₃COOH 4.76) settles most questions.",
      "Esterification mechanism: acid-catalysed, reversible; removing water (Dean-Stark) or using excess alcohol drives it forward — Le Chatelier in organic clothes.",
    ],
    importantStatements: [
      "Carboxylic acids are stronger acids than alcohols and phenols because the carboxylate anion delocalises the negative charge equally over two oxygen atoms.",
      "Electron-withdrawing substituents on the carbon adjacent to the carboxyl group increase acidity by dispersing the negative charge of the carboxylate ion.",
    ],
  },
  "class-12/chemistry/aldehydes-ketones-acids-12/03-name-reactions": {
    formulas: [
      "Cannizzaro: 2HCHO + NaOH → CH₃OH + HCOONa (disproportionation, no α-H)",
      "Aldol: 2CH₃CHO →(dil. NaOH) CH₃CH(OH)CH₂CHO →(heat) CH₃CH=CHCHO (crotonaldehyde)",
      "Clemmensen: C=O + Zn–Hg/HCl → CH₂ (acidic reduction); Wolff–Kishner: C=O + N₂H₄/KOH → CH₂ (basic reduction)",
      "Hoffmann bromamide: RCONH₂ + Br₂/KOH → RNH₂ (one carbon LESS — amine from amide)",
      "Rosenmund: RCOCl + H₂/Pd-BaSO₄ → RCHO (stops at aldehyde)",
    ],
    examples: [
      "Example: acetamide + Br₂/KOH → methylamine — the carbon count drops by one because the carbonyl carbon leaves as carbonate.",
      "Example: acetyl chloride + H₂ over Pd/BaSO₄ (poisoned) → acetaldehyde; unpoisoned Pd would over-reduce to ethanol — the catalyst poison IS the selectivity.",
    ],
    importantConcepts: [
      "Every name reaction has a structural trigger: Cannizzaro needs NO α-H; aldol needs α-H; HVZ needs α-H; HVZ on formic acid fails — matching structure to reaction is the exam skill.",
      "Reduction choice: Clemmensen works where base-sensitive groups exist... inverse — Clemmensen (acidic) for base-sensitive substrates, Wolff–Kishner (basic) for acid-sensitive ones.",
    ],
    examShortTricks: [
      "Name-reaction answers need: reagents + conditions + one balanced example — three components, three marks.",
      "Hoffmann bromamide's 'one carbon down' is its fingerprint — any question converting an amide to an amine with fewer carbons is this reaction.",
    ],
    importantStatements: [
      "The Cannizzaro reaction is a disproportionation in which two molecules of an aldehyde without alpha hydrogen give one alcohol and one carboxylate in strong alkali.",
      "The Hofmann bromamide degradation converts a primary amide to a primary amine with one fewer carbon atom using bromine and alkali.",
    ],
  },
  "class-12/chemistry/amines-12/01-amines-preparation-properties": {
    formulas: [
      "Preparation: RX + NH₃(excess) → RNH₂; R–X + KCN → RCN →(LiAlH₄) RCH₂NH₂ (one carbon UP); RCONH₂ + Br₂/KOH → RNH₂ (one carbon DOWN)",
      "Basicity (aqueous): (C₂H₅)₂NH > (CH₃)₂NH > C₂H₅NH₂ > CH₃NH₂ > NH₃ > C₆H₅NH₂",
      "Hinsberg test: 1° amine + C₆H₅SO₂Cl → precipitate SOLUBLE in KOH; 2° → precipitate INSOLUBLE; 3° → no reaction",
      "Carbylamine (1° only): RNH₂ + CHCl₃ + 3KOH → RNC (foul smell) + 3KCl + 3H₂O",
    ],
    examples: [
      "Example: aniline is 10⁶ times weaker a base than cyclohexylamine — the nitrogen lone pair delocalises into the benzene ring.",
      "Example: ethylamine + CHCl₃ + KOH → ethyl isocyanide (nauseating smell) — the carbylamine test detects PRIMARY amines only.",
    ],
    importantConcepts: [
      "Aqueous basicity anomaly: secondary amines top the ladder because +I donation (stability) and solvation of the cation (availability) balance best at 2°; in the GAS phase 3° > 2° > 1° — the solvent changes the order.",
      "Separation of 1°/2°/3° mixture: Hinsberg (benzene sulphonyl chloride) fractionates all three by solubility behaviour of the sulphonamides.",
    ],
    examShortTricks: [
      "Basicity questions: memorise the aqueous ladder top-to-bottom; the two questions ('gas phase?' and 'why aniline weak?') are answered by solvation and resonance respectively.",
      "Test targeting: carbylamine → 1° only; Hinsberg → separates all three; nitrous acid → 1° gives N₂ gas, 2° gives nitrosamine (yellow oil), 3° no N₂.",
    ],
    importantStatements: [
      "Amines are stronger bases than ammonia because alkyl groups donate electron density to nitrogen, but their relative order in water also depends on solvation of the ammonium ion.",
      "Primary amines respond to the carbylamine test, forming foul-smelling isocyanides with chloroform and alcoholic potassium hydroxide.",
    ],
  },
  "class-12/chemistry/amines-12/02-diazotisation-coupling": {
    formulas: [
      "Diazotisation: C₆H₅NH₂ + NaNO₂ + 2HCl →(0–5 °C) C₆H₅N₂⁺Cl⁻ + NaCl + 2H₂O",
      "Sandmeyer: C₆H₅N₂⁺Cl⁻ + CuCl/HCl → C₆H₅Cl + N₂ (also CuBr, CuCN → benzonitrile)",
      "Coupling: C₆H₅N₂⁺Cl⁻ + phenol (alkaline) → p-hydroxyazobenzene (orange dye); + aniline → p-aminoazobenzene",
      "Replacement reactions: +H₂O/H⁺ → phenol; +H₃PO₂ → benzene; +KI → iodobenzene (no Cu needed)",
    ],
    examples: [
      "Example: benzenediazonium chloride + β-naphthol in NaOH → the brilliant orange-red dye 'aniline yellow' family — the basis of azo-dye chemistry and the diazo test.",
      "Example: diazonium + KI at room temperature gives iodobenzene directly, but chlorination/bromination need CuCl/CuBr (Sandmeyer) — I⁻ is nucleophilic enough alone.",
    ],
    importantConcepts: [
      "Why 0–5 °C: diazonium salts decompose above ~5 °C (phenol + N₂); the cold, slightly acidic medium keeps the salt intact long enough to react.",
      "Diazonium salts are synthetic gold: they replace NH₂ by Cl, Br, CN, I, OH, H — every substitution chemistry that direct electrophilic substitution cannot achieve on the ring.",
    ],
    examShortTricks: [
      "Temperature is the marks question: 0–5 °C for diazotisation; warms to decompose — quote both numbers.",
      "Sandmeyer needs CuX catalysts; iodide and hydroxide replacements do NOT — a two-column mental table answers all replacement MCQs.",
    ],
    importantStatements: [
      "Diazotisation converts a primary aromatic amine into an arenediazonium salt using nitrous acid generated in situ at 0–5 °C.",
      "Diazonium salts undergo coupling with phenols and aromatic amines to form azo dyes, the colour arising from the extended conjugated –N=N– system.",
    ],
  },
  "class-12/chemistry/biomolecules-12/01-carbohydrates": {
    formulas: [
      "General formula Cₓ(H₂O)ᵧ; glucose C₆H₁₂O₆ — open-chain + cyclic hemiacetal (pyranose)",
      "Reducing-sugar test: Fehling → red Cu₂O; Benedict → red/orange; sucrose NEGATIVE (both anomeric carbons locked in glycosidic bond)",
      "Hydrolysis: sucrose + H₂O →(invertase) glucose + fructose (invert sugar, [α] flips from +66.5° to −20°)",
    ],
    examples: [
      "Example: sucrose is non-reducing because its glycosidic bond involves BOTH anomeric carbons (C1 of glucose, C2 of fructose) — no free hemiacetal to open.",
      "Example: starch (α-1,4 + α-1,6 branches) vs cellulose (β-1,4) — humans lack cellulase, so cellulose is fibre, not food.",
    ],
    importantConcepts: [
      "Anomers: α-glucose (OH on C1 trans to CH₂OH... down) vs β-glucose (up) — mutarotation [α] +112° → +52.7° via the open chain; the equatorial OH of β makes it more stable (crystallises from β).",
      "D/L refers to configuration relative to glyceraldehyde (OH on the penultimate carbon), NOT rotation direction — glucose is D but dextrorotatory by coincidence.",
    ],
    examShortTricks: [
      "Reducing vs non-reducing: ask 'is an anomeric OH free?' — free → Fehling positive; glycosidically locked → negative. Sucrose is the classic negative.",
      "Invert-sugar question: hydrolysis of sucrose changes sign of rotation — name both products and the enzyme (invertase) for full marks.",
    ],
    importantStatements: [
      "Carbohydrates are polyhydroxy aldehydes or ketones, classified as monosaccharides, oligosaccharides and polysaccharides by hydrolysis behaviour.",
      "Sucrose is a non-reducing sugar because its glycosidic linkage involves the anomeric carbons of both monosaccharide units, leaving no free hemiacetal group.",
    ],
  },
  "class-12/chemistry/biomolecules-12/02-proteins-enzymes": {
    formulas: [
      "Peptide bond: –CO–NH– formed by condensation, planar and rigid (partial C–N double-bond character)",
      "Structure ladder: primary (sequence) → secondary (α-helix 3.6 residues/turn; β-sheet) via H-bonds → tertiary (3D fold) → quaternary (subunit assembly)",
      "Zwitterion: +H₃N–CHR–COO⁻ at isoelectric pH; denaturation breaks 2°/3° but NOT 1°",
    ],
    examples: [
      "Example: boiling an egg denatures albumin — the 3D structure unfolds (H-bonds break) but the amino-acid sequence is intact; that is why denaturation is reversible in some proteins only.",
      "Example: enzyme specificity — urease hydrolyses ONLY urea; the active site's shape and functional groups define the substrate fit (lock-and-key/induced-fit).",
    ],
    importantConcepts: [
      "Amino acids: 20 standard ones, all L-configured (except glycine — achiral); classified by side-chain polarity (non-polar, polar uncharged, acidic, basic) — the classification drives protein folding.",
      "Enzyme kinetics intuition: enzymes lower Ea by stabilising the transition state; pH and temperature optima exist because bonding in the active site is itself pH- and heat-sensitive.",
    ],
    examShortTricks: [
      "Denaturation questions: which structures break? 2°, 3°, 4° (non-covalent) — primary covalent sequence survives; quote this distinction.",
      "Zwitterion questions: at the isoelectric point the protein does not migrate in an electric field — the definition is also the application.",
    ],
    importantStatements: [
      "Proteins are polymers of amino acids joined by peptide bonds, whose sequence (primary structure) determines all higher levels of folding.",
      "Denaturation disrupts the secondary and tertiary structure of a protein by breaking hydrogen bonds and other non-covalent interactions, without cleaving the peptide backbone.",
    ],
  },
  "class-12/chemistry/biomolecules-12/03-vitamins-hormones": {
    formulas: [
      "Fat-soluble: A (retinol — vision, rhodopsin), D (calciferol — Ca absorption), E (tocopherol — antioxidant), K (phylloquinone — blood clotting)",
      "Water-soluble: B-complex and C (ascorbic acid); excess excreted — no storage toxicity",
      "Deficiency map: A → night blindness/xerophthalmia; B1 → beri-beri; B3 → pellagra; C → scurvy; D → rickets; K → clotting failure; B12 → pernicious anaemia",
    ],
    examples: [
      "Example: vitamin C's structure is an enediol-lactone; its deficiency weakens collagen cross-linking → bleeding gums of scurvy; lime juice cured British sailors ('limeys').",
      "Example: insulin (a peptide hormone, 51 residues) lowers blood glucose; adrenaline (amine hormone) raises it — the two form the glucose homeostasis pair.",
    ],
    importantConcepts: [
      "Vitamins vs hormones: vitamins are dietary coenzymes/vitamin cofactors (mostly not synthesised by the body); hormones are internally synthesised chemical messengers acting at distant targets.",
      "Fat-soluble vitamins store in the liver (hypervitaminosis possible); water-soluble ones wash out — the solubility split determines dosing safety.",
    ],
    examShortTricks: [
      "Deficiency matching table: memorise vitamin → disease in one column pair; every NEB paper asks at least two matches.",
      "Solubility classification shortcut: A-D-E-K are fat-soluble ('KEDA' letters appear in 'fat' processes); B and C are water-soluble.",
    ],
    importantStatements: [
      "Vitamins are organic compounds required in small amounts for normal metabolism that the body either cannot synthesise or synthesises insufficiently.",
      "Hormones are chemical messengers synthesised in endocrine glands and transported in blood to target organs where they regulate specific physiological processes.",
    ],
  },
  "class-12/chemistry/biomolecules/02-proteins-amino-acids-peptide-bond-primary-to-quaternary-structure-denaturation": {
    examShortTricks: [
      "Structure-level questions: name the FORCE at each level — 2° H-bonds, 3° disulphide + hydrophobic + ionic, 4° subunit interactions — force-matching is the mark scheme.",
      "Amino-acid classification: four side-chain classes with one example each (glycine, serine, aspartic acid, lysine) — classification questions reward the examples.",
    ],
  },
};

export const ALIASES = {};
