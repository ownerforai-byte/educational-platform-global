// Optional-field content — class-12 chemistry leftovers. Fills only EMPTY/missing fields.

export const RECORDS = {
  "class-12/chemistry/alcohols-phenols-ethers/01-alcohols-classification-preparation-physical-and-chemical-properties": {
    importantConcepts: [
      "Classification by the carbinol carbon: primary (one R — ethanol), secondary (two R — isopropanol), tertiary (three R — tert-butanol) — the class decides oxidation behaviour and Lucas-test speed.",
      "Boiling point governed by hydrogen bonding: ethanol 78 °C vs chloroethane 12 °C — the O–H bond's dipole buys sixty degrees; branching lowers it again (t-BuOH 83 °C despite similar mass).",
      "Oxidation ladder: primary → aldehyde → acid (K₂Cr₂O₇ all the way, PCC stops at aldehyde); secondary → ketone (stops); tertiary → no reaction without breaking C–C — the oxidation pattern is the class test.",
    ],
    importantStatements: [
      "Alcohols are classified as primary, secondary or tertiary according to the number of carbon atoms attached to the carbinol carbon.",
      "The extent of oxidation of an alcohol depends on its class: primary alcohols oxidise to aldehydes and then acids, secondary to ketones, while tertiary resist oxidation.",
    ],
  },
  "class-12/chemistry/alcohols-phenols-ethers/02-phenols-acidity-electrophilic-substitution-kolbe-s-reaction-reimer-tiemann-reaction": {
    formulas: [
      "Kolbe–Schmidt: sodium phenoxide + CO₂ (125 °C, 5 atm) → sodium salicylate → H⁺ → salicylic acid (aspirin's feedstock).",
      "Reimer–Tiemann: phenol + CHCl₃ + NaOH → salicylaldehyde (–CHO lands ortho to –OH).",
    ],
    importantConcepts: [
      "Phenol's acidity (pKa 10) beats ethanol's (16) by resonance: the phenoxide anion delocalises the negative charge into the ring, stabilising it; alkoxide has nowhere to send its charge. Example: phenol dissolves in NaOH solution, ethanol does not — the bench test.",
      "–OH is a strong o/p director: resonance donates electron density into ortho/para positions, making them the electrophile's landing zones. Example: bromination with Br₂ water gives 2,4,6-tribromophenol instantly — no catalyst, white precipitate.",
    ],
    importantStatements: [
      "Phenols are more acidic than alcohols because the phenoxide ion is resonance-stabilised.",
      "The hydroxyl group activates the aromatic ring and directs electrophilic substitution to the ortho and para positions.",
    ],
  },
  "class-12/chemistry/alcohols-phenols-ethers/03-ethers-preparation-and-chemical-reactions-cleavage-by-hi": {
    formulas: [
      "Williamson synthesis: R–ONa + X–R′ → R–O–R′ — best with primary halides; CH₃ONa + C₂H₅Br → CH₃OC₂H₅.",
      "Cleavage by HI: R–O–R′ + HI → R–I + R′–OH (excess HI cleaves the second C–O too) — ZnCl₂-catalysed for ethers, plain HI for aryl alkyl ethers splitting at the alkyl side (anisole → phenol + CH₃I).",
    ],
    importantConcepts: [
      "SN2 attack at the less hindered carbon: HI's iodide strikes the smaller alkyl group of an unsymmetrical ether — the site selection rule. Example: CH₃O–C(CH₃)₃ cleaves to CH₃I + tert-butanol — methyl side goes first.",
      "Aryl–alkyl ethers cleave selectively: the aryl–O bond resists SN2 (sp² carbon), so the alkyl–O bond breaks — anisole always loses its methyl, never its phenyl.",
    ],
    examples: [
      "Example: diethyl ether's synthesis — sodium ethoxide + ethyl bromide in one flask; same-molecule symmetrical ethers need acid dehydration of alcohols (2 C₂H₅OH → C₂H₅OC₂H₅ at 413 K, H₂SO₄).",
    ],
    universalFacts: [
      "Diethyl ether was the first surgical anaesthetic (1846, Morton) — low boiling (35 °C), high volatility, unconsciousness in minutes; its flammability later retired it.",
      "Ethers are chemically quiet: no O–H bond means no hydrogen bonding with themselves — hence their lower boiling points than isomeric alcohols (ether 35 °C vs butanol 118 °C).",
    ],
    importantStatements: [
      "Ethers are prepared by Williamson synthesis from alkoxides and primary alkyl halides.",
      "Ethers are cleaved by strong acids such as HI at the less hindered alkyl–oxygen bond.",
    ],
  },
  "class-12/chemistry/aldehydes-ketones-carboxylic-acids/01-aldehydes-and-ketones-preparation-physical-properties-nucleophilic-addition-reactions": {
    formulas: [
      "Nucleophilic addition: C=O + HCN → cyanohydrin (KCN catalyst); + NaHSO₃ → bisulphite adduct (aldehydes + methyl ketones only); + RMgX → alcohol after hydrolysis.",
      "Reduction toolkit: LiAlH₄ → primary/secondary alcohol; Clemmensen (Zn-Hg/HCl) or Wolff-Kishner (N₂H₄/KOH) strip the C=O to CH₂.",
    ],
    importantConcepts: [
      "The carbonyl's polarity drives everything: oxygen's pull polarises C=O (C δ⁺, O δ⁻), so nucleophiles strike carbon — the reaction family's single cause. Example: CN⁻, HSO₃⁻, RMgX all attack the same carbon.",
      "Aldehyde vs ketone reactivity: two alkyl groups crowd and donate to the ketone's carbon — steric + electronic double handicap; formaldehyde reacts fastest. Example: acetaldehyde gives a positive Tollens' silver mirror; acetone does not.",
    ],
    importantStatements: [
      "Aldehydes and ketones undergo nucleophilic addition at the carbonyl carbon because the C=O bond is polarised.",
      "Aldehydes are more reactive than ketones toward nucleophilic addition due to steric and electronic effects.",
    ],
  },
  "class-12/chemistry/aldehydes-ketones-carboxylic-acids/02-carboxylic-acids-preparation-physical-properties-acidic-character-reactions": {
    formulas: [
      "Acidity ladder: HCOOH (pKa 3.75) > CH₃COOH (4.76) > ClCH₂COOH (2.86 — stronger!) > Cl₃CCOOH (0.66) — electron-withdrawing substituents strengthen, donating weaken.",
      "Esterification: RCOOH + R′OH ⇌ RCOOR′ + H₂O (conc. H₂SO₄) — Fischer esterification; the equilibrium needs the acid catalyst and water removal.",
    ],
    importantConcepts: [
      "Why the –COOH hydrogen is acidic: the carboxylate anion delocalises the negative charge over two equivalent oxygens — resonance halves the burden. Example: acetate's two C–O bonds are identical at 127 pm, between single and double.",
      "Substituent effects are electronic bookkeeping: Cl pulls electron density, stabilising the anion → stronger acid; CH₃ pushes density, destabilising → weaker. Example: trichloroacetic acid is nearly 10⁵ times stronger than acetic acid.",
    ],
    importantStatements: [
      "Carboxylic acids are acidic because the carboxylate anion is resonance-stabilised.",
      "Electron-withdrawing substituents increase acid strength; electron-releasing substituents decrease it.",
    ],
  },
  "class-12/chemistry/aldehydes-ketones-carboxylic-acids/03-name-reactions-aldol-condensation-cannizzaro-reaction-hvz-reaction": {
    formulas: [
      "Aldol: 2 CH₃CHO →(dil. NaOH) β-hydroxybutanal →(heat) crotonaldehyde + H₂O — needs α-hydrogen; aldehydes or ketones both work.",
      "Cannizzaro: 2 HCHO + NaOH(conc.) → CH₃OH + HCOONa — for aldehydes WITHOUT α-hydrogen; disproportionation (one oxidised, one reduced).",
      "HVZ: RCH₂COOH + X₂/red P → RCHXCOOH — α-halogenation of acids; repetition gives R CX₂COOH.",
    ],
    importantConcepts: [
      "The α-hydrogen is the gatekeeper: with α-H → aldol (nucleophilic enolate adds to another carbonyl); without → Cannizzaro (hydride transfer). Example: acetaldehyde aldols; benzaldehyde Cannizzaros.",
      "Aldol's dehydration completes the condensation: the β-hydroxy aldehyde loses water on heating, giving the conjugated enal — the C–C bond-forming step of synthesis. Example: crotonaldehyde's C=C–C=O conjugation is the thermodynamic prize.",
    ],
    importantStatements: [
      "Aldehydes and ketones with α-hydrogen undergo aldol condensation; those without undergo Cannizzaro reaction with concentrated alkali.",
      "Carboxylic acids bearing α-hydrogen are halogenated at the α-position in the Hell–Volhard–Zelinsky reaction.",
    ],
  },
  "class-12/chemistry/amines/01-classification-nomenclature-and-preparation": {
    importantConcepts: [
      "Classification by N-substitution: primary (RNH₂), secondary (R₂NH), tertiary (R₃N) — the count of R groups decides reactivity and the Hinsberg result.",
      "Preparation families: reduction of nitro compounds (Sn/HCl or H₂/Pd — nitrobenzene → aniline), ammonolysis of halides (RX + NH₃ → RNH₂, with over-alkylation risk), reduction of nitriles/isocyanides, and Gabriel synthesis (pure primary amines via phthalimide). Example: Gabriel's phthalimide route avoids the secondary/tertiary mess ammonolysis creates.",
      "Basicity trend gas vs solution: in gas phase 3° > 2° > 1° > NH₃ (induction), but in water 2° > 1° > 3° > NH₃ — solvation of the protonated amine reorders the ranking. Example: trimethylamine's bulk denies its conjugate acid the hydrogens it needs for solvation.",
    ],
    importantStatements: [
      "Amines are classified as primary, secondary or tertiary according to the number of alkyl or aryl groups attached to nitrogen.",
      "The basicity of amines in solution reflects a balance of inductive effect and solvation of the ammonium ion.",
    ],
  },
  "class-12/chemistry/amines/02-physical-and-chemical-properties": {
    importantConcepts: [
      "Boiling points: primary > secondary > tertiary of the same formula class — H-bonding needs N–H; trimethylamine (3 °C) boils far below propylamine (48 °C).",
      "Solubility from hydrogen bonding: lower amines mix with water (N…H–O bonds); C₆+ amines separate — the hydrophobic tail wins at six carbons.",
      "Reactions of the N–H bond: acylation (RCOCl → amide), alkylation (RX → higher amine + quaternary salt), and carbylamine test (primary only: CHCl₃ + KOH → foul isocyanide). Example: the carbylamine stench identifies a primary amine in one sniff.",
    ],
    importantStatements: [
      "Primary and secondary amines have higher boiling points than tertiary isomers because of intermolecular hydrogen bonding.",
      "Primary amines react with chloroform and alcoholic KOH to form foul-smelling isocyanides, the basis of the carbylamine test.",
    ],
  },
  "class-12/chemistry/amines/03-basic-character-of-amines": {
    importantConcepts: [
      "The electron bookkeeping: alkyl groups push electron density onto N (+I), raising basicity; aryl groups pull it away (−I and resonance into the ring), crushing it. Example: aniline's pKaH 4.6 vs cyclohexylamine's 10.6 — six orders, all electronic.",
      "Aniline's resonance trap: the lone pair delocalises into the benzene ring, unavailable for protons — which is also why aniline activates the ring for EAS. Example: aniline's basicity is 10⁻⁶ of an alkylamine's.",
      "Solvation reorders the series in water: the ammonium ion's stability depends on how well water solvates it — secondary amines (pKaH ~10.7) top the table, tertiary (bulk) sinks. Example: gas-phase order 3° > 2° > 1° inverts in aqueous solution.",
    ],
    importantStatements: [
      "Alkyl amines are more basic than ammonia because of the electron-releasing inductive effect of alkyl groups.",
      "Aryl amines are far less basic because the lone pair on nitrogen is delocalised into the aromatic ring.",
    ],
  },
  "class-12/chemistry/amines/04-reactions-diazotisation-coupling-reactions-hinsberg-test": {
    formulas: [
      "Diazotisation: ArNH₂ + NaNO₂/HCl (0–5 °C) → ArN₂⁺Cl⁻ — the diazonium salt, organic chemistry's most versatile intermediate.",
      "Coupling: ArN₂⁺ + phenol (alkaline) → p-hydroxyazobenzene (orange dye); + aniline → p-aminoazobenzene — the –N=N– bridge born.",
    ],
    importantConcepts: [
      "Diazonium salts are the synthetic crossroads: warm in water → phenol; +CuCN → nitrile; +KI → iodide; +CuCl/HCl → chlorobenzene (Sandmeyer); +H₃PO₂ → deamination. Example: benzene's substituent can be swapped for almost anything via the –N₂⁺ window.",
      "Hinsberg's sorting trick: benzenesulphonyl chloride reacts with 1° amines (product dissolves in alkali), 2° amines (product does not), 3° amines (no reaction) — three behaviours, three identities.",
    ],
    importantStatements: [
      "Primary aromatic amines form diazonium salts with nitrous acid at low temperature.",
      "Diazonium salts undergo coupling with phenols and amines to form azo dyes.",
    ],
  },
  "class-12/chemistry/amines-12/01-amines-preparation-properties": {
    keyPoints: [
      "Amines: prepare by nitro-reduction (Sn/HCl) or ammonolysis (RX + NH₃); react by acylation, alkylation, and — primary aromatic only — diazotisation at 0–5 °C.",
    ],
  },
  "class-12/chemistry/biomolecules/01-carbohydrates-monosaccharides-glucose-fructose-disaccharides-polysaccharides": {
    formulas: [
      "Glucose's formula evidence: C₆H₁₂O₆; one –CHO (Tollens mirror), five –OH (acetylation), straight chain C2–C6; reducing — Benedict's brick-red Cu₂O.",
    ],
    importantConcepts: [
      "Aldose vs ketose: glucose is an aldohexose (–CHO at C1), fructose a ketohexase (C=O at C2) — both C₆H₁₂O₆, different chemistry. Example: fructose is sweeter (~1.7× sucrose) and reduces Benedict's via tautomerisation under alkali.",
      "Glycosidic bonds build the polymers: sucrose = glucose-α-1,2-fructose (both anomers locked → non-reducing); maltose = glucose-α-1,4-glucose (one free anomer → reducing); starch α-1,4 (helical, digestible) vs cellulose β-1,4 (straight, undigestible). Example: cows digest cellulose only via rumen microbes — humans lack the β-glucosidase.",
    ],
    importantStatements: [
      "Carbohydrates are polyhydroxy aldehydes or ketones and their condensation products.",
      "Glycosidic linkages join monosaccharide units, and the configuration of the linkage determines whether the polysaccharide is digestible.",
    ],
  },
  "class-12/chemistry/biomolecules/02-proteins-amino-acids-peptide-bond-primary-to-quaternary-structure-denaturation": {
    formulas: [
      "Peptide bond: –C(=O)–NH– formed by condensation with water loss — glycine + alanine → glycylalanine + H₂O.",
    ],
    importantConcepts: [
      "Amino acids are zwitterions at their pI: the –NH₂ takes a proton while –COOH loses one — the dipolar ion that gives proteins their buffering. Example: at pH 6 glycine is ⁺H₃N–CH₂–COO⁻, net neutral, hardly mobile in electrophoresis.",
      "Four structure levels: primary (sequence — one amino acid swap in haemoglobin = sickle cell), secondary (α-helix/β-sheet via H-bonds), tertiary (3D fold — disulphide bridges, hydrophobic core), quaternary (multi-chain assembly — haemoglobin's four subunits). Example: boiling an egg destroys tertiary structure (denaturation) but not primary — the sequence survives, the fold dies.",
    ],
    importantStatements: [
      "Proteins are polymers of amino acids joined by peptide bonds, organised into primary, secondary, tertiary and quaternary structures.",
      "Denaturation disrupts secondary and higher structures without breaking the peptide backbone.",
    ],
  },
  "class-12/chemistry/biomolecules/03-enzymes-definition-classification-enzyme-action": {
    formulas: [
      "Michaelis–Menten: v = Vmax[S]/(Km + [S]) — at [S] = Km, v = Vmax/2; Km measures affinity (smaller = tighter).",
    ],
    importantConcepts: [
      "Enzymes are biological catalysts: they lower activation energy, are specific (lock-and-key/induced-fit), and work in narrow pH–temperature windows. Example: pepsin works at pH 2 in the stomach; trypsin at pH 8 in the intestine — one food, two enzymes, two pH zones.",
      "Classification by reaction type: oxidoreductase, transferase, hydrolase, lyase, isomerase, ligase — six classes cover every catalysed reaction. Example: sucrase is a hydrolase — it splits sucrose with water.",
      "Inhibition modes: competitive (inhibitor mimics substrate — methanol vs ethanol on alcohol dehydrogenase), non-competitive (binds elsewhere, changes shape). Example: ethanol therapy for methanol poisoning is competitive inhibition as medicine.",
    ],
    importantStatements: [
      "Enzymes are protein catalysts that accelerate specific biochemical reactions by lowering activation energy.",
      "Enzyme activity depends on substrate concentration and is described quantitatively by the Michaelis–Menten equation.",
    ],
  },
  "class-12/chemistry/biomolecules/04-vitamins-classification-and-functions": {
    formulas: [
      "Fat-soluble A (vision — retinal in rhodopsin), D (bones — Ca absorption), E (antioxidant), K (clotting); water-soluble B-complex + C — the storage difference is the classification.",
    ],
    importantConcepts: [
      "Vitamin deficiencies are named diseases: A → night blindness/xerophthalmia; B1 → beri-beri; B3 → pellagra (4 Ds); C → scurvy (bleeding gums); D → rickets. Example: British sailors' lime juice cured scurvy decades before vitamin C was isolated (1932).",
      "Water-soluble vitamins need daily intake: excess C and B wash out in urine; fat-soluble A, D, E, K store in the liver — which is why polar bear liver (A overdose) poisons explorers.",
    ],
    importantStatements: [
      "Vitamins are organic compounds required in small amounts for normal metabolism, classified as fat-soluble or water-soluble.",
      "Deficiency of each vitamin produces a characteristic deficiency disease.",
    ],
  },
  "class-12/chemistry/biomolecules/05-hormones-definition-types-functions": {
    formulas: [
      "Hormone classes: steroids (cholesterol-derived — cortisol, oestrogen), peptides (insulin, oxytocin), amino-acid derivatives (adrenaline, thyroxine) — three chemical families, one messenger role.",
    ],
    importantConcepts: [
      "Hormones are chemical messengers: gland secretes → blood carries → target receptor responds at nanomolar concentrations. Example: adrenaline's fight-or-flight within seconds — glycogenolysis in liver, bronchodilation, heart rate up.",
      "Steroids cross membranes and act on DNA: peptide hormones stay outside and signal through second messengers (cAMP) — two routes, different speeds. Example: cortisol's gene-expression action takes hours; adrenaline's cAMP action takes seconds.",
      "Insulin–glucagon antagonism: insulin stores glucose (glycogenesis), glucagon releases it (glycogenolysis) — blood sugar's thermostat is a two-hormone push-pull. Example: diabetes type 1 is the insulin half failing; the thermostat loses its cooling arm.",
    ],
    importantStatements: [
      "Hormones are regulatory molecules secreted by endocrine glands and transported in blood to target tissues.",
      "Steroid hormones act through intracellular receptors, while peptide hormones act through cell-surface receptors and second messengers.",
    ],
  },
  "class-12/chemistry/biomolecules-12/02-proteins-enzymes": {
    keyPoints: [
      "Proteins: 20 amino acids → peptide bonds → four structure levels; enzymes are protein catalysts obeying Michaelis–Menten kinetics and pH–temperature windows.",
    ],
  },
  "class-12/chemistry/biomolecules-12/03-vitamins-hormones": {
    keyPoints: [
      "Vitamins A/D/E/K store in fat (deficiencies: night blindness, rickets, scurvy, beri-beri for the water-solubles); hormones (insulin, adrenaline, thyroxine, cortisol) are chemical messengers acting at target receptors.",
    ],
  },
  "class-12/chemistry/chemical-kinetics/01-rate-of-reaction-average-and-instantaneous-rate": {
    formulas: [
      "Average rate: Δ[R]/Δt over an interval — 0.5 mol/L consumed in 100 s → rate = 5 × 10⁻³ mol L⁻¹ s⁻¹.",
      "Instantaneous rate: d[R]/dt from the tangent at time t — the slope of the concentration curve at the point of interest.",
      "Stoichiometric scaling: for aA + bB → products, rate = −(1/a)d[A]/dt = −(1/b)d[B]/dt = (1/c)d[C]/dt — the 1/coefficient normalisation.",
    ],
    importantConcepts: [
      "Rate falls as reaction proceeds: concentrations drop, so the instantaneous rate declines — the tangent steepens backward. Example: H₂O₂ decomposition's curve is steep at t = 0, flat by t = ∞.",
      "Rate is always positive: the minus sign in −d[R]/dt converts a falling concentration into a positive rate — the sign convention's whole purpose.",
    ],
    examShortTricks: [
      "Plot–tangent–slope is the three-word recipe for instantaneous rate; label axes with units before reading the slope.",
      "Convert between species rates via coefficients: rate of H₂ consumption = rate of NH₃ formation (×2/3) in N₂ + 3H₂ → 2NH₃.",
    ],
    importantStatements: [
      "The rate of a reaction is the change in concentration of reactants or products per unit time.",
      "Instantaneous rate is obtained from the slope of the tangent to the concentration–time curve.",
    ],
  },
  "class-12/chemistry/chemical-kinetics/01-reaction-rate": {
    keyPoints: [
      "Rate = concentration change per unit time, always positive, scaled by stoichiometric coefficients; instantaneous rate comes from the tangent's slope.",
    ],
  },
  "class-12/chemistry/chemical-kinetics/02-factors-affecting-rate-of-reaction": {
    formulas: [
      "Arrhenius's temperature effect: rate roughly doubles per 10 K rise near room temperature — the rule of thumb hiding in k = Ae^(−Ea/RT).",
      "Concentration effect: rate ∝ [A]^m — doubling [A] with m = 2 quadruples the rate; the exponent is order, found by experiment, never by inspection.",
    ],
    importantConcepts: [
      "Four rate levers: concentration (more collisions), temperature (more energetic collisions), surface area (more contact), catalyst (lower barrier, alternative path). Example: powdered zinc out-dissolves a lump tenfold — surface area is geometry's rate contribution.",
      "A catalyst changes the path, not the destination: it lowers Ea for BOTH forward and reverse directions equally — equilibrium position untouched, only the approach speed. Example: Haber's Fe catalyst ships millions of tonnes of ammonia without shifting the equilibrium constant.",
    ],
    importantStatements: [
      "Reaction rate depends on reactant concentration, temperature, surface area and the presence of a catalyst.",
      "A catalyst lowers the activation energy of both forward and reverse reactions without altering the equilibrium position.",
    ],
  },
  "class-12/chemistry/chemistry-in-everyday-life/01-medicinal-chemicals-analgesics-tranquilizers-antipyretics-antibiotics-antihistamines-antacids": {
    importantConcepts: [
      "Drug classes by target: analgesics (aspirin blocks prostaglandin synthesis — pain signal), antipyretics (paracetamol lowers fever set-point), antihistamines (cetirizine blocks H1 receptors — allergy), antacids (Mg(OH)₂/Al(OH)₃ neutralise excess HCl), antibiotics (ampicillin blocks bacterial cell walls). Example: aspirin's irreversible acetylation of COX enzymes is why its effect outlasts its blood levels.",
      "Antibiotics are narrow vs broad spectrum: penicillin kills Gram-positive walls; tetracycline hits a wider range of bacteria — misusing broad-spectrum antibiotics breeds resistance. Example: antibiotics do nothing to viruses — the common cold needs none.",
      "Tranquilizers vs analgesics: tranquilizers (barbiturates, diazepam) calm the nervous system; analgesics kill pain — mixing the labels confuses mechanism. Example: morphine is both analgesic and depressant — classification by primary action.",
    ],
    importantStatements: [
      "Drugs act by binding to specific molecular targets such as enzymes or receptors, and their classification reflects the target or the symptom treated.",
      "Antibiotics are effective against bacteria but not against viruses.",
    ],
  },
  "class-12/chemistry/chemistry-in-everyday-life/03-food-additives-preservatives-and-artificial-sweetening-agents": {
    formulas: [
      "Sweetness scale: sucrose 1, aspartame ~200, saccharin ~300–500, sucralose ~600 — the dose shrinks proportionally; aspartame ~4 kcal/g still, used at tiny doses.",
    ],
    importantConcepts: [
      "Preservatives by mechanism: sodium benzoate (acidifies, disrupts microbe membranes), sorbic acid (blocks fungal enzymes), SO₂ (bleaches and inhibits browning in dried fruit/wine). Example: benzoate works only below pH 4.5 — it guards acidic foods, not milk.",
      "Artificial sweeteners serve diabetics and weight-watchers: they sweeten without metabolising to glucose. Example: aspartame breaks into phenylalanine — harmful in phenylketonuria; sucralose passes through unmetabolised.",
      "Food colours and antioxidants: tartrazine dyes, BHA/BHT and ascorbic acid prevent rancidity — the fat-oxidation delay. Example: vitamin C in fruit juice is an antioxidant additive that is also a nutrient.",
    ],
    importantStatements: [
      "Food additives preserve, sweeten, colour and fortify foods; each class acts by a specific chemical or biological mechanism.",
      "Artificial sweeteners provide sweetness without significant calories and are especially useful for diabetic patients.",
    ],
  },
  "class-12/chemistry/chemistry-of-element/01-p-block-elements-group-15-18-important-compounds-trends-in-properties": {
    formulas: [
      "Group 15 hydrides: NH₃ (pKaH 9.25) > PH₃ (−2) > AsH₃ — basicity falls down the group as the lone pair diffuses over larger orbitals.",
      "Group 16 acids: H₂O (pKa 15.7) > H₂S (7) > H₂Se — acidity RISES down while H-bonding falls; bond strength wins.",
    ],
    importantConcepts: [
      "Group 15's allotropy and oxidation states: N shows −3 to +5 (NH₃ to HNO₃); phosphorus's white (reactive, P₄ tetrahedra) vs red (polymeric, stable) — same element, two personalities. Example: white P ignites at ~35 °C; red P needs friction and heat.",
      "Group 17's reactivity ranking: F₂ > Cl₂ > Br₂ > I₂ — electronegativity and bond weakness order the displacement series. Example: chlorine displaces bromide: Cl₂ + 2KBr → 2KCl + Br₂ (brown) — the bench demonstration of the series.",
      "Group 18's chemistry exists: XeF₂, XeF₄, XeO₃ broke the 'inert' label (1962, Bartlett's PtF₆ oxidising Xe) — noble gases are noble, not inert.",
    ],
    importantStatements: [
      "p-Block elements show variable oxidation states and marked periodic trends in acidity, basicity and oxidising power.",
      "Halogens decrease in reactivity down the group, and a more reactive halogen displaces a less reactive one from its halide.",
    ],
  },
  "class-12/chemistry/chemistry-of-element/02-d-block-elements-general-characteristics-important-compounds-kmno4-k2cr2o7": {
    formulas: [
      "KMnO₄ redox equivalents: MnO₄⁻ + 8H⁺ + 5e⁻ → Mn²⁺ (acidic; equivalent mass = 158/5 = 31.6); MnO₄⁻ + 2H₂O + 3e⁻ → MnO₂ (neutral; 158/3).",
      "K₂Cr₂O₇: Cr₂O₇²⁻ + 14H⁺ + 6e⁻ → 2Cr³⁺ + 7H₂O (equivalent mass = 294/6 = 49) — the standard volumetric analysis reagent.",
    ],
    importantConcepts: [
      "Variable oxidation states from d-electrons: Mn spans +2 to +7 (Mn²⁺ aqua pink, MnO₂ black, MnO₄⁻ purple) — the d-shell's partial filling is the menu. Example: colour itself tracks oxidation state — Mn⁷⁺ purple, Mn⁶⁺ green, Mn²⁺ nearly colourless.",
      "Transition-metal colour = d-d transitions: partially filled d orbitals split in ligand fields; electrons jump and absorb visible light. Example: Cu²⁺ blue, Zn²⁺ colourless (d¹⁰ full — no d-d transition possible).",
      "Interstitial alloys and catalysis: small atoms (C, H, N) fit into d-lattice gaps (steel); the variable surface oxidation states make Fe, Ni, Pt catalysts. Example: the Haber catalyst's Fe surface alternates oxidation states while splitting N≡N.",
    ],
    importantStatements: [
      "Transition elements exhibit variable oxidation states and form coloured compounds because of partially filled d orbitals.",
      "Potassium permanganate and dichromate are strong oxidising agents in acid medium and are used in volumetric analysis.",
    ],
  },
  "class-12/chemistry/chemistry-of-element/03-f-block-elements-lanthanoids-and-actinoids": {
    formulas: [
      "Lanthanoid contraction: Z_eff rises across the series (La → Lu) as f-electrons shield poorly — ionic radii shrink La³⁺ 103 pm → Lu³⁺ 86 pm.",
    ],
    importantConcepts: [
      "Lanthanoid contraction's consequences: 4d and 5d pairs become near-identical in size (Zr/Hf twins) — separation costs are high because chemistry is too. Example: Zr and Hf's separation haunted the nuclear industry until solvent extraction.",
      "Actinoids span oxidation states: uranium +3 to +6 (UO₂²⁺ uranyl yellow), plutonium +3 to +7 — 5f electrons participate more than 4f, making actinoid chemistry wild. Example: nuclear fuel cycles exist because U's multiple states allow enrichment chemistry.",
      "Similarity breeds difficulty: lanthanoids differ mainly in radius, not chemistry — ion-exchange and solvent extraction are the industrial separations. Example: neodymium magnets' purity demands lanthanide-chromatography-grade separation.",
    ],
    importantStatements: [
      "The lanthanoids show a steady decrease in ionic radius with increasing atomic number, known as lanthanoid contraction.",
      "Actinoids exhibit a wider range of oxidation states than lanthanoids because their 5f electrons participate in bonding.",
    ],
  },
  "class-12/chemistry/chemistry-of-element/04-coordination-compounds-werner-s-theory-iupac-nomenclature-vbt-cft-qualitative-isomerism": {
    importantConcepts: [
      "Werner's two valences: primary (ionisable, satisfied by anions) and secondary (coordination, satisfied by ligands) — [Co(NH₃)₆]Cl₃ has three ionisable Cl⁻ and six coordinated NH₃. Example: AgNO₃ precipitates all three chlorides from [Co(NH₃)₆]Cl₃ but none from [Co(NH₃)₅Cl]Cl₂'s inner sphere.",
      "Crystal field theory's accounting: ligands split the d orbitals into t₂g and e_g sets; Δ_o decides high-spin vs low-spin and explains colour. Example: [Ti(H₂O)₆]³⁺'s single d electron jumping across Δ absorbs ~500 nm — the violet colour.",
      "Isomerism families: ionisation ([CoBr(NH₃)₅]SO₄ vs [CoSO₄(NH₃)₅]Br — different ions in solution), linkage (NO₂⁻ via N or O), geometrical (cis/trans for ML₄A₂), optical (mirror images). Example: cis-platin treats cancer; trans-platin does not — geometry is pharmacology.",
    ],
    importantStatements: [
      "Coordination compounds contain a central metal ion bonded to ligands through coordinate covalent bonds, with primary and secondary valences as proposed by Werner.",
      "Crystal field theory explains the colour and magnetic behaviour of complexes through the splitting of d-orbital energies by the ligand field.",
    ],
  },
  "class-12/chemistry/electro-chemistry/02-electrochemical-cells-galvanic-cell-cell-potential-standard-electrode-potential": {
    importantConcepts: [
      "The Daniell cell's anatomy: Zn anode (oxidation, −ve terminal) | salt bridge | Cu cathode (reduction, +ve terminal) — the salt bridge completes the circuit and keeps solutions neutral. Example: electrons flow Zn → Cu externally while ions migrate through the bridge internally.",
      "Standard electrode potential's meaning: E° is measured against SHE (0 V by definition) — positive E° means the electrode wants reduction. Example: Cu²⁺/Cu +0.34 V, Zn²⁺/Zn −0.76 V; cell E° = 0.34 − (−0.76) = +1.10 V.",
      "Cell potential predicts spontaneity: E°cell > 0 → galvanic reaction proceeds; the bigger the gap, the stronger the push. Example: the EMF series is a reactivity ladder — metals above hydrogen displace it from acids.",
    ],
    importantStatements: [
      "An electrochemical cell converts chemical energy of a spontaneous redox reaction into electrical energy.",
      "The standard cell potential equals the difference between the standard reduction potentials of cathode and anode.",
    ],
  },
  "class-12/chemistry/electro-chemistry/04-conductance-of-electrolytic-solutions": {
    importantConcepts: [
      "Conductance quantities: G (Siemens, reciprocal resistance) → κ (conductivity, S/cm) → Λm (molar conductivity = κ × 1000/M) — each removes one concentration effect. Example: dilution raises Λm because ions spread and interact less.",
      "Strong vs weak electrolytes: strong electrolytes' Λm plateaus at high dilution (complete ionisation); weak electrolytes' Λm climbs steeply (degree of ionisation grows). Example: NaCl's Λm rises gently with dilution; CH₃COOH's rockets up — the Kohlrausch contrast.",
      "Kohlrausch's law: Λ°m = ν₊λ°₊ + ν₋λ°₋ — limiting molar conductivity is the sum of ionic contributions; it lets you compute Λ° for weak acids from strong ones. Example: Λ°(CH₃COOH) = Λ°(HCl) + Λ°(CH₃COONa) − Λ°(NaCl) — the subtraction trick.",
    ],
    importantStatements: [
      "Molar conductivity increases with dilution because the total volume of solution containing one mole of electrolyte increases.",
      "Kohlrausch's law states that the limiting molar conductivity of an electrolyte is the sum of the independent contributions of its ions.",
    ],
  },
  "class-12/chemistry/electro-chemistry/05-electrolysis-and-faraday-s-laws": {
    importantConcepts: [
      "Faraday's first law: m ∝ Q = It — 2 A for 965 s is 1 F; for Cu²⁺ (n = 2) that deposits 31.75 g. Example: the electroplating shop's timer IS the mass meter.",
      "Faraday's second law: same charge through different electrolytes deposits masses in equivalent-weight ratios — Cu : Ag = 31.75 : 108 for 1 F. Example: the two-coulometer experiment verified the law in Faraday's own lab.",
      "Products depend on discharge preference: molten NaCl gives Na + Cl₂; aqueous gives H₂ + Cl₂ + NaOH (chlor-alkali) — water's presence changes the cathode product. Example: the chlor-alkali industry's three products (Cl₂, H₂, NaOH) all come from brine electrolysis.",
    ],
    importantStatements: [
      "The mass of substance deposited during electrolysis is proportional to the quantity of electricity passed.",
      "When the same quantity of electricity passes through different electrolytes, the masses deposited are proportional to their equivalent weights.",
    ],
  },
  "class-12/chemistry/electrochemistry/05-batteries-fuel-cells": {
    keyPoints: [
      "Primary (dry cell, Zn–MnO₂ — one use), secondary (lead-acid, Ni-Cd, Li-ion — rechargeable), fuel cells (H₂–O₂ — fuel from outside, water out) — three battery families by rechargability.",
    ],
  },
  "class-12/chemistry/general-and-organic-fundamentals/01-purification-and-qualitative-quantitative-analysis-of-organic-compounds": {
    importantConcepts: [
      "Purification by property: sublimation (volatile solids — camphor), crystallisation (solubility difference), distillation (boiling-point difference), steam distillation (volatile + immiscible with water — aniline), chromatography (adsorption difference). Example: aniline's steam distillation works because it volatilises below its 184 °C boiling point in steam.",
      "Qualitative element detection: Lassaigne's sodium fusion converts C, N, S, halogens into NaCN, Na₂S, NaX — then classical colour tests. Example: the Prussian blue test (Fe⁴[Fe(CN)₆]₃) confirms nitrogen in one flask.",
      "Quantitative analysis: C and H by combustion (CO₂, H₂O absorption tubes — Liebig's method), N by Dumas or Kjeldahl, halogens by Carius. Example: Kjeldahl's digestion-distillation-titration chain measures nitrogen in fertiliser bags daily.",
    ],
    importantStatements: [
      "Organic compounds are purified by exploiting differences in volatility, solubility and adsorption.",
      "The qualitative and quantitative analysis of organic compounds rests on converting their elements into detectable inorganic forms.",
    ],
  },
  "class-12/chemistry/general-and-organic-fundamentals/02-inductive-effect-resonance-hyperconjugation": {
    formulas: [
      "Inductive effect: σ-bond polarisation decays over ~3 bonds — CH₃CH₂CH₂Cl's Cl effect nearly gone at C3.",
      "Hyperconjugation count: toluene's methyl donates via 3 C–H σ bonds into the ring — more α-H, more stabilisation of the carbocation (3° > 2° > 1°).",
    ],
    importantConcepts: [
      "Inductive effect is permanent polarisation through σ bonds: electron-withdrawing (−I: –NO₂, –Cl) or releasing (+I: –CH₃) — it explains acidity and basicity differences. Example: ClCH₂COOH's acidity over CH₃COOH is pure −I.",
      "Resonance delocalises through π systems: benzene's equal bonds, carboxylate's equal oxygens — the effect that makes aromatic rings special. Example: the carboxylate anion's two equal C–O bonds (127 pm) are resonance's fingerprint.",
      "Hyperconjugation is σ–π mixing: 'no-bond resonance' spreads a carbocation's charge over adjacent C–H bonds — the 'Baker-Nathan effect'. Example: more alkyl substituents = more hyperconjugative structures = more stable carbocation, hence Markovnikov's rule.",
    ],
    importantStatements: [
      "The inductive effect is the permanent polarisation of sigma bonds transmitted through the chain.",
      "Resonance and hyperconjugation delocalise electrons and stabilise molecules, carbocations and radicals.",
    ],
  },
  "class-12/chemistry/general-and-organic-fundamentals/03-electrophilic-and-nucleophilic-substitution-reactions": {
    formulas: [
      "SN1: two steps via carbocation — rate = k[RX]; racemisation; favoured by 3° substrates and polar solvents.",
      "SN2: one step, backside attack — rate = k[RX][Nu⁻]; inversion (Walden); favoured by 1° substrates and strong nucleophiles.",
    ],
    importantConcepts: [
      "Electrophilic substitution on aromatics: E⁺ attacks the ring (nitration's NO₂⁺ from HNO₃/H₂SO₄), ring retains aromaticity by losing H⁺ — the substitution, not addition, preserves the resonance prize. Example: benzene + conc. HNO₃/H₂SO₄ at 50 °C → nitrobenzene.",
      "SN1 vs SN2 by substrate: 3° carbocations are stable (SN1 wins); 1° carbons are unhindered (SN2 wins) — substrate class picks the mechanism. Example: tert-butyl chloride hydrolyses SN1; methyl bromide reacts SN2.",
      "Nucleophilic substitution at aryl halides is hard: C–Cl with sp² carbon resists SN1/SN2 — needs electron-withdrawing o/p groups (activated 2,4-dinitrochlorobenzene reacts easily). Example: chlorobenzene's hydrolysis needs 623 K and pressure; DNB-Cl reacts at 340 K.",
    ],
    importantStatements: [
      "Nucleophilic substitution at alkyl halides proceeds by SN1 or SN2 mechanisms depending on substrate structure and conditions.",
      "Electrophilic aromatic substitution proceeds through an arenium ion and restores aromaticity by loss of a proton.",
    ],
  },
  "class-12/chemistry/general-and-organic-fundamentals/04-free-radical-reactions": {
    formulas: [
      "Radical halogenation's three phases: initiation (Cl₂ → 2Cl· by light), propagation (Cl· + CH₄ → CH₃· + HCl; CH₃· + Cl₂ → CH₃Cl + Cl·), termination (2Cl· → Cl₂).",
    ],
    importantConcepts: [
      "Radicals are electron-hungry neutral species: formed by homolytic fission under light or heat — the mechanism behind alkane halogenation and combustion's early steps. Example: methane + Cl₂ in sunlight gives a mixture (CH₃Cl to CCl₄) — the chain's lack of selectivity.",
      "Radical stability orders reactivity: 3° > 2° > 1° — hyperconjugation again; the more substituted radical survives longer to propagate. Example: 2-methylpropane's chlorination favours the tertiary site.",
    ],
    importantStatements: [
      "Free-radical substitution proceeds by a chain mechanism of initiation, propagation and termination steps.",
      "Radical stability increases with substitution, controlling the regioselectivity of halogenation.",
    ],
  },
  "class-12/chemistry/hydrocarbons/01-alkanes-conformations-combustion-free-radical-halogenation": {
    formulas: [
      "Combustion ledger: CH₄ + 2O₂ → CO₂ + 2H₂O, ΔH = −890 kJ/mol — the cleanest of the family (C: H = 1:4 minimises soot).",
      "Conformation energies: ethane staggered vs eclipsed differ by 12 kJ/mol — the torsional barrier; butane's anti/gauche pair by 3.8 kJ/mol.",
    ],
    importantConcepts: [
      "Conformations are rotations, not isomers: single-bond rotation interconverts them — Newman projections show the dihedral angle's energy cost. Example: butane's anti conformation (methyls 180° apart) is the energy minimum; eclipsed is the maximum.",
      "Halogenation is unselective for Cl₂ but selective for Br₂: bromination favours the 3° site ~1600:1 over 1° — the transition state's radical character makes stability matter. Example: isobutane + Br₂ gives almost pure tert-butyl bromide.",
    ],
    importantStatements: [
      "Alkanes undergo free-radical substitution with halogens in the presence of light or heat.",
      "Different spatial arrangements produced by rotation about single bonds are conformations, with staggered arrangements more stable than eclipsed.",
    ],
  },
  "class-12/chemistry/hydrocarbons/02-alkenes-preparation-geometrical-isomerism-electrophilic-addition-markovnikov-anti-markovnikov-oz": {
    importantConcepts: [
      "Geometrical isomerism's requirements: restricted rotation (C=C) + two different groups on each alkene carbon — but-2-ene's cis (methyls same side, b.p. 4 °C) vs trans (opposite, b.p. 1 °C, more stable). Example: cis has a net dipole; trans cancels — a physical separation handle.",
      "Markovnikov's rule is carbocation logic: H⁺ lands on the carbon with MORE hydrogens, building the more substituted (more stable) cation. Example: propene + HBr → 2-bromopropane (major) — the isopropyl cation beats the n-propyl.",
      "Anti-Markovnikov via peroxides (Kharasch effect): HBr adds the radical way — Br· attacks first, giving the more stable radical — works for HBr only. Example: propene + HBr/(C₆H₅CO)₂O₂ → 1-bromopropane.",
      "Ozonolysis locates the double bond: O₃ cleaves C=C to carbonyls — reconstruct the alkene from the fragments. Example: ozonolysis giving HCHO + CH₃CHO reveals CH₂=CH–CH₃ (propene).",
    ],
    importantStatements: [
      "Alkenes undergo electrophilic addition across the double bond, with regioselectivity described by Markovnikov's rule.",
      "Ozonolysis cleaves the double bond to carbonyl compounds and is used to locate the position of the double bond.",
    ],
  },
  "class-12/chemistry/hydrocarbons/03-alkynes-preparation-acidic-character-addition-reactions": {
    formulas: [
      "Acidic terminal C–H: R–C≡C–H + NaNH₂ → R–C≡C⁻Na⁺ + NH₃ — pKa ~25 vs alkene's 44; the sp carbon's 50 % s-character holds electrons tight.",
      "Lindlar hydrogenation: H₂/Lindlar (Pd + Pb) stops at cis-alkene; Na/NH₃ gives trans — stereocontrol by reagent.",
    ],
    importantConcepts: [
      "Why terminal alkynes are acidic: the acetylide anion's lone pair sits in an sp orbital (50 % s-character) close to the nucleus — more s, more stability, more acidity. Example: sodium acetylide + methyl iodide extends chains — C–C bond construction in one step.",
      "Addition follows Markovnikov with a hydration twist: Hg²⁺-catalysed hydration of propyne gives acetone (enol tautomerises); acetylene gives acetaldehyde — the enol-keto shuffle. Example: Kucherov's reaction turned acetylene into the industrial acetaldehyde feedstock.",
    ],
    importantStatements: [
      "Terminal alkynes are weakly acidic and form acetylide salts with strong bases.",
      "Alkynes add across the triple bond; hydration under mercury catalysis yields ketones via enol intermediates.",
    ],
  },
  "class-12/chemistry/hydrocarbons/04-aromatic-hydrocarbons-benzene-resonance-aromaticity-electrophilic-substitution-halogenation-nitr": {
    formulas: [
      "Nitration: HNO₃ + H₂SO₄ → NO₂⁺ + HSO₄⁻ + H₂O — the nitronium ion generated in situ at 50 °C.",
      "Resonance energy: benzene's hydrogenation releases 208 kJ/mol vs the hypothetical cyclohexatriene's 360 — the 152 kJ/mol aromaticity premium.",
    ],
    importantConcepts: [
      "Hückel's rule defines aromaticity: (4n + 2) π electrons in a planar cyclic conjugated system — benzene's 6 (n = 1) qualifies; cyclobutadiene's 4 does not. Example: naphthalene's 10 π (n = 2) makes it aromatic too.",
      "EAS mechanism in two steps: E⁺ adds forming the resonance-stabilised arenium ion (Wheland intermediate), then H⁺ leaves restoring aromaticity — substitution, not addition, because addition would cost the 152 kJ. Example: benzene + Br₂/FeBr₃ → bromobenzene + HBr — no decolourisation of bromine water.",
    ],
    importantStatements: [
      "Aromatic compounds are planar cyclic conjugated systems obeying Hückel's (4n + 2) rule.",
      "Benzene undergoes electrophilic substitution rather than addition because substitution preserves the resonance-stabilised aromatic ring.",
    ],
  },
  "class-12/chemistry/organic-fundamentals-12/02-electronic-effects": {
    keyPoints: [
      "Three stabilising effects: inductive (σ-chain polarisation, ~3-bond reach), resonance (π-delocalisation — equal benzene bonds), hyperconjugation (σ–π mixing — 3° carbocations and Markovnikov's rule).",
    ],
  },
  "class-12/chemistry/solutions/01-types-of-solutions-and-expression-of-concentration": {
    importantConcepts: [
      "Solution types by phase: gas-in-gas (air), liquid-in-liquid (ethanol/water — fully miscible), solid-in-liquid (salt water), solid-in-solid (brass) — seven combinations, each with examples. Example: alloys are solid solutions where one metal dissolves in another.",
      "Concentration's five currencies: molarity (mol/L — temperature-sensitive), molality (mol/kg — temperature-proof), mole fraction (pure ratio), ppm (trace), percentage by mass/volume. Example: molality wins in colligative-property calculations because mass doesn't expand with heat.",
      "Henry's law for gas solubility: p = K·x — the partial pressure sets the dissolved fraction; carbonation and the bends both live on this line. Example: scuba divers' decompression stops exist because ascending drops p(N₂) and the excess gas bubbles out.",
    ],
    importantStatements: [
      "A solution is a homogeneous mixture whose composition can be expressed in molarity, molality, mole fraction or related units.",
      "The solubility of a gas in a liquid is proportional to the partial pressure of the gas above the liquid (Henry's law).",
    ],
  },
  "class-12/chemistry/solutions/02-solubility-of-gases-and-solids-in-liquids": {
    formulas: [
      "Henry's law: p = K_H · x — O₂'s K_H ≈ 35,000 bar at 298 K means only ~9 mg/L dissolves at 0.21 bar — why aquatic life needs moving water.",
    ],
    importantConcepts: [
      "Gas solubility falls with temperature: boiling water drives out dissolved air — the reverse of solids, which mostly dissolve better hot. Example: cold soda keeps its fizz; warm soda goes flat — Henry's law at the table.",
      "Solid solubility follows like-dissolves-like: ionic solids dissolve in polar water (hydration energy vs lattice energy battle); naphthalene dissolves in benzene (both non-polar). Example: NaCl's dissolution is nearly thermoneutral (ΔH ≈ +4 kJ/mol) — hydration almost exactly pays the lattice cost.",
    ],
    importantStatements: [
      "The solubility of gases in liquids decreases with increasing temperature and increases with pressure.",
      "Solubility of solids depends on the similarity of intermolecular forces between solute and solvent.",
    ],
  },
  "class-12/chemistry/solutions/03-vapour-pressure-of-solutions-raoult-s-law": {
    importantConcepts: [
      "Raoult's law: p₁ = x₁·p₁° — the vapour pressure above a solution is the mole-fraction-weighted sum of components' pure vapour pressures. Example: 50:50 benzene-toluene (p°: 99 and 37 mmHg) gives p_total = 0.5 × 99 + 0.5 × 37 = 68 mmHg — ideal behaviour.",
      "Ideal vs non-ideal: A–B interactions matching A–A and B–B give Raoult obedience; stronger A–B → negative deviation (lower p, e.g. ethanol–chloroform H-bonding); weaker → positive (ethanol–hexane). Example: azeotropes form at deviation extremes — 95 % ethanol boils constant at 78.2 °C.",
      "Vapour-pressure lowering is a colligative property: Δp₁ = x₂·p₁° depends only on the solute's mole fraction, not its identity — count particles, not names. Example: 1 mol glucose and 1 mol urea lower water's vapour pressure identically.",
    ],
    importantStatements: [
      "Raoult's law states that the partial vapour pressure of a component in a solution equals its mole fraction times its vapour pressure in the pure state.",
      "The relative lowering of vapour pressure of a solution equals the mole fraction of the non-volatile solute.",
    ],
  },
  "class-12/chemistry/solutions/04-colligative-properties-relative-lowering-of-vapour-pressure-elevation-of-boiling-point-depressio": {
    importantConcepts: [
      "Four colligative properties, one principle: vapour-pressure lowering, boiling-point elevation (ΔT_b = K_b·m), freezing-point depression (ΔT_f = K_f·m), osmotic pressure (π = MRT) — all count solute particles. Example: water's K_b = 0.52, K_f = 1.86 K·kg/mol — the two constants every numerical needs.",
      "Everyday colligative chemistry: antifreeze (ethylene glycol drops water's f.p. to −37 °C for 50 % v/v), salt on icy roads (−21 °C eutectic), pressure-cooker logic reversed for freeze-concentration. Example: 1 molal glycol solution drops the f.p. by 1.86 K; the practical 50 % mix drops it by ~37 K because association and concentration complicate the simple line.",
      "Molar mass from colligative data: ΔT_f = K_f × (w₂/M₂) × (1000/w₁) — freezing-point depression is the classic molar-mass method for non-volatile solutes. Example: 1.8 g glucose in 100 g water depresses f.p. by 0.186 K → M = 180.",
    ],
    importantStatements: [
      "Colligative properties depend on the number of solute particles in solution, not on their nature.",
      "The elevation of boiling point and depression of freezing point are proportional to the molality of the solution.",
    ],
  },
  "class-12/chemistry/solutions/05-van-t-hoff-factor-and-abnormal-molar-masses": {
    formulas: [
      "van't Hoff factor: i = observed colligative effect / expected — NaCl i ≈ 2 (2 ions), CaCl₂ i ≈ 3, benzoic acid in benzene i ≈ 0.5 (dimerises).",
      "Correction chain: M_observed = M_normal/i — dissociation lowers the apparent molar mass; association raises it.",
    ],
    importantConcepts: [
      "Abnormal molar masses are counting errors: electrolytes split into more particles (i > 1 — apparent M too small); acids dimerise in benzene (i < 1 — apparent M too big). Example: acetic acid's benzene solution shows M ≈ 120 instead of 60 — the dimer's signature.",
      "Degree of dissociation links i to α: i = 1 + (n − 1)α — for NaCl (n = 2), i = 1 + α; measure i, get α. Example: 0.1 M NaCl with i = 1.87 ⇒ α = 0.87 — 87 % ionised.",
    ],
    importantStatements: [
      "The van't Hoff factor accounts for dissociation or association of solute particles in solution.",
      "Colligative properties of electrolytes are greater than predicted for the formula unit because of ionisation.",
    ],
  },
};

export const ALIASES = {};
