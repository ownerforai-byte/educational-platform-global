// Chemistry XI empty-tab fill data — part 4: organic chemistry
// (basic concept, fundamental principles, hydrocarbons, aromatic).

export const TOPICS = {
  "organic-intro": {
    exercises: [
      { id: "1", question: "Define organic chemistry and give the modern definition of organic compounds.", steps: ["Organic chemistry — chemistry of carbon compounds", "Modern: hydrocarbons and their derivatives", "Excludes oxides, carbonates, carbides (studied as inorganic)"], answer: "The chemistry of hydrocarbons and their derivatives." },
      { id: "2", question: "Contrast organic and inorganic compounds in three properties.", steps: ["Organic — covalent, volatile, flammable, poor conductors", "Inorganic — ionic/other, non-volatile, often water-soluble", "Melting points: low (organic) vs high (inorganic)"], answer: "Organic: CH₄ — low m.p., flammable; inorganic: NaCl — high m.p., non-flammable." },
      { id: "3", question: "Why are organic compounds studied separately?", steps: ["Carbon compounds outnumber all others (millions)", "Unique behaviour: catenation, isomerism, functional groups", "Distinct methods of preparation, purification, analysis"], answer: "Their number and unique bonding behaviour need their own principles." },
      { id: "4", question: "What did Wöhler's urea synthesis establish?", steps: ["NH₄OCN (inorganic) → NH₂CONH₂ (urea), 1828", "First organic compound made in the lab", "Killed the 'vital force' theory"], answer: "Organic compounds obey ordinary chemistry — no vital force needed." },
    ],
  },
  "organic-classification": {
    exercises: [
      { id: "1", question: "Sketch the classification of organic compounds.", steps: ["Open-chain (aliphatic): alkanes, alkenes, alkynes", "Cyclic — homocyclic: alicyclic (cyclohexane) + aromatic (benzene)", "Heterocyclic: one non-C atom in the ring (pyridine)"], answer: "Open-chain vs cyclic (alicyclic, aromatic, heterocyclic)." },
      { id: "2", question: "Define alicyclic compounds with two examples.", steps: ["Ring of carbon atoms, aliphatic in behaviour", "Cyclopropane, cyclohexane", "Not aromatic — no delocalised π sextet"], answer: "Cyclopropane and cyclohexane." },
      { id: "3", question: "What makes a compound heterocyclic?", steps: ["Ring contains an atom other than carbon", "Pyridine (N), furan (O), thiophene (S)", "Many drugs and vitamins are heterocyclic"], answer: "A non-carbon atom (N, O, S) inside the ring." },
    ],
  },
  "tetra-covalency": {
    exercises: [
      { id: "1", question: "Explain the tetra-covalency of carbon.", steps: ["C (2,4) has four valence electrons", "sp³ hybridization gives four equivalent orbitals", "Four σ bonds — CH₄ tetrahedral, 109.5°"], answer: "Carbon forms four equivalent covalent bonds." },
      { id: "2", question: "Define catenation and explain why carbon excels at it.", steps: ["Self-linking of atoms into chains/rings", "C–C bond ≈ 348 kJ/mol — unusually strong", "Small size gives strong σ overlap"], answer: "Strong C–C bonds let carbon build chains, rings and networks." },
      { id: "3", question: "Why does silicon catenate less than carbon?", steps: ["Si–Si ≈ 226 kJ/mol — weaker", "Larger atom → poorer p overlap", "Chains shorter, more reactive"], answer: "Weaker, longer Si–Si bonds limit silicon chains." },
    ],
  },
  "cracking-octane": {
    exercises: [
      { id: "1", question: "Define cracking and write one equation.", steps: ["Breaking large hydrocarbons into smaller useful ones", "Heat/catalyst", "C₁₀H₂₂ → C₆H₁₄ + C₄H₈"], answer: "C₁₀H₂₂ → C₆H₁₄ + C₄H₈ (thermal cracking)." },
      { id: "2", question: "Contrast cracking with reforming.", steps: ["Cracking — splits molecules into smaller ones", "Reforming — restructures chains into branched/aromatics without size change", "Both raise petrol quality"], answer: "Cracking changes size; reforming changes structure." },
      { id: "3", question: "Define octane number and name the scale-end compounds.", steps: ["Resistance to knocking in petrol engines", "100 = iso-octane (2,2,4-trimethylpentane); 0 = n-heptane", "Higher ON → smoother burning"], answer: "Iso-octane = 100, n-heptane = 0." },
      { id: "4", question: "Why was TEL phased out of petrol?", steps: ["Raised octane effectively", "Lead poisoned catalytic converters", "Lead particulates toxic to humans"], answer: "Lead toxicity and converter damage — replaced by MTBE/ethanol." },
    ],
  },
  "formula-forms": {
    exercises: [
      { id: "1", question: "Write the molecular, contracted and bond-line formulae of butane.", steps: ["Molecular — C₄H₁₀", "Contracted — CH₃CH₂CH₂CH₃", "Bond-line — zigzag line, 4 carbons, no letters"], answer: "C₄H₁₀ · CH₃CH₂CH₂CH₃ · zigzag skeleton." },
      { id: "2", question: "Write the contracted formula of 2-methylpropane.", steps: ["Branched C₄ skeleton", "(CH₃)₃CH", "Central C bonded to three CH₃ + one H"], answer: "(CH₃)₃CH." },
      { id: "3", question: "What does a bond-line formula NOT show?", steps: ["Carbon and hydrogen atoms implied at line ends", "Shows only C–C skeleton and heteroatoms/groups", "Compact for large molecules"], answer: "It omits C and H symbols — they are implied." },
    ],
  },
  "alkyl-functional-homologous": {
    confusion: [
      "❌ Alkyl group and alkane are the same thing. ✅ Alkane CnH2n+2 is a complete molecule; the alkyl group CnH2n+1 is a fragment missing one H (–CH₃, not CH₄).",
      "❌ A functional group changes with chain length. ✅ The chain length changes physical properties; the functional group stays constant and fixes the chemistry — that is why homologues react alike.",
      "❌ Members of a homologous series have identical melting points. ✅ Only chemical type is common; m.p./b.p. rise gradually with molecular size.",
    ],
  },
  "organic-classification-confusion": {
    confusion: [
      "❌ All cyclic compounds are aromatic. ✅ Only planar conjugated rings with (4n + 2) π electrons are aromatic; cyclohexane is cyclic but aliphatic (alicyclic).",
      "❌ Heterocyclic means two different carbons. ✅ It means a ring atom other than carbon — N in pyridine, O in furan.",
      "❌ Organic compounds must come from living things. ✅ Since Wöhler's urea (1828) they are defined by carbon structure, not origin — most are now made synthetically.",
    ],
  },
  "iupac-nomenclature": {
    exercises: [
      { id: "1", question: "Name by IUPAC: CH₃–CH(CH₃)–CH₂–CH₂–CH₃.", steps: ["Longest chain = 5 C → pentane", "Number from the end giving lowest locant", "Methyl on C-2"], answer: "2-Methylpentane." },
      { id: "2", question: "Name: CH₃–CH₂–CHO and CH₃–CO–CH₂–CH₃.", steps: ["–CHO gets suffix -al and C-1: propanal", ">C=O gets -one with lowest locant: butan-2-one", "Aldehydes outrank ketones in numbering"], answer: "Propanal; butan-2-one." },
      { id: "3", question: "Name CH₂=CH–CH₂–OH by IUPAC.", steps: ["–OH is the principal group → suffix -ol", "OH-carbon gets the lowest number (C-1)", "Double bond between C-2 and C-3"], answer: "Prop-2-en-1-ol (allyl alcohol)." },
      { id: "4", question: "Name CH₃–CH(Br)–CH₂–CH₂–Cl.", steps: ["Longest chain 4 C → butane", "Halogens get lowest locants: number from the Cl end → 1-chloro, 3-bromo", "Alphabetical tie-break: bromo takes the lower number if tied"], answer: "3-bromo-1-chlorobutane." },
    ],
  },
  "lassaigne-test": {
    confusion: [
      "❌ Lassaigne's extract can be tested directly for N without fusion. ✅ Organic N is covalent and undetectable; fusion with Na converts it to ionic NaCN first.",
      "❌ Prussian blue confirms sulphur. ✅ Prussian blue Fe₄[Fe(CN)₆]₃ confirms nitrogen; sulphur gives violet sodium-nitroprusside or black PbS.",
      "❌ If N and S are both present, the N test still works normally. ✅ They form NaSCN together, giving blood-red Fe(SCN)₃ instead of Prussian blue — a classic trap.",
    ],
  },
  "isomerism-types": {
    exercises: [
      { id: "1", question: "Define isomerism and name the two main classes.", steps: ["Same molecular formula, different properties", "Structural — different bonding order", "Stereo — same order, different spatial arrangement"], answer: "Structural and stereoisomerism." },
      { id: "2", question: "Give one example each of chain, position and functional isomerism.", steps: ["Chain — n-butane vs 2-methylpropane (C₄H₁₀)", "Position — propan-1-ol vs propan-2-ol (C₃H₈O)", "Functional — ethanol vs dimethyl ether (C₂H₆O)"], answer: "C₄H₁₀ pair; propanols; ethanol/ether." },
      { id: "3", question: "Define metamerism with an example.", steps: ["Different alkyl groups on either side of a polyvalent group", "C₂H₅–O–C₂H₅ vs CH₃–O–C₃H₇", "Same formula C₄H₁₀O"], answer: "Diethyl ether vs methyl propyl ether." },
      { id: "4", question: "Define tautomerism with the keto–enol example.", steps: ["Dynamic equilibrium by proton shift", "Acetone ⇌ prop-1-en-2-ol", "Keto form usually dominates"], answer: "Keto ⇌ enol tautomerism — H moves C→O, bonds swap." },
    ],
  },
  "stereo-isomerism": {
    exercises: [
      { id: "1", question: "Explain cis–trans isomerism in 2-butene.", steps: ["C=C restricts rotation", "cis — CH₃ groups same side (b.p. 3.7 °C)", "trans — opposite sides (b.p. 0.9 °C, more stable)"], answer: "cis- and trans-2-butene; trans is more stable." },
      { id: "2", question: "Why does 1-butene show no geometrical isomerism?", steps: ["C-1 carries two identical H atoms", "Swapping positions changes nothing", "Two different groups on each C are required"], answer: "One sp² carbon has two identical groups — no cis/trans pair." },
      { id: "3", question: "State the condition for optical isomerism and give an example.", steps: ["An asymmetric (chiral) carbon — four different groups", "Lactic acid CH₃CH(OH)COOH qualifies", "d and l forms rotate polarised light oppositely"], answer: "Chiral C with 4 different groups → d/l enantiomers." },
    ],
  },
  "stereo-confusion": {
    confusion: [
      "❌ cis and trans isomers have identical physical properties. ✅ They differ in b.p., dipole moment and stability — trans-2-butene boils 3 °C lower than cis.",
      "❌ All compounds with formula C₄H₈ show geometrical isomerism. ✅ Only 2-butene does; 1-butene and 2-methylpropene have identical groups on one sp² carbon.",
      "❌ A racemic mixture is optically active. ✅ Equal d + l amounts cancel rotations — the mixture is optically inactive (externally compensated).",
    ],
  },
  "inductive-effect-topic": {
    exercises: [
      { id: "1", question: "Define inductive effect and distinguish +I from −I.", steps: ["Permanent electron shift through σ bonds", "−I — electron-withdrawing (NO₂ > CN > Cl > H)", "+I — electron-donating (alkyl groups push e⁻)"], answer: "−I groups pull electron density; +I groups push it away through σ bonds." },
      { id: "2", question: "Arrange in order of −I effect: –NO₂, –Cl, –CH₃, –COOH.", steps: ["Electronegativity/withdrawal strength decides", "–NO₂ strongest, then –COOH, –Cl", "–CH₃ is +I (donor), not −I"], answer: "–NO₂ > –COOH > –Cl > (H) > –CH₃ (+I)." },
      { id: "3", question: "Why is ClCH₂COOH a stronger acid than CH₃COOH?", steps: ["Cl pulls electrons by −I effect", "Stabilises the carboxylate anion", "H⁺ released more easily"], answer: "The −I chlorine stabilises the conjugate base, strengthening the acid." },
    ],
    examNotes: [
      "Inductive effect answers must say 'permanent, through σ bonds, dies out over 2–3 bonds' — the contrast with resonance (through π, long-range) is the mark.",
      "Acidity comparisons: more −I groups nearer –COOH → stronger acid: Cl₃CCOOH > Cl₂CHCOOH > ClCH₂COOH > CH₃COOH.",
    ],
  },
  "inductive-confusion": {
    confusion: [
      "❌ Inductive effect travels through the whole molecule unchanged. ✅ It weakens rapidly and is negligible beyond 2–3 σ bonds — unlike resonance, which reaches across the π system.",
      "❌ –CH₃ is electron-withdrawing by −I. ✅ CH₃ is the standard +I (electron-donating) group; its donors raise electron density and activate acid... it weakens acids.",
      "❌ Inductive effect needs conjugation to operate. ✅ It operates along σ bonds only; conjugation is the resonance effect's channel.",
    ],
  },
  "reaction-mechanism": {
    exercises: [
      { id: "1", question: "Contrast homolytic and heterolytic fission.", steps: ["Homolytic — each fragment takes one electron → free radicals", "Heterolytic — one fragment takes both → ions", "Cl₂ →(hv) 2Cl• vs CH₃Br → CH₃⁺ + Br⁻"], answer: "Radicals from homolysis; cation+anion from heterolysis." },
      { id: "2", question: "Define free radical and give its condition of formation.", steps: ["Fragment with an unpaired electron", "Formed by homolysis under heat/light (UV)", "Chain carriers in halogenation and combustion"], answer: "Cl• from Cl₂ under UV — unpaired-electron species." },
      { id: "3", question: "Define electrophile and nucleophile with two examples each.", steps: ["Electrophile — electron-pair acceptor: H⁺, NO₂⁺, BF₃", "Nucleophile — electron-pair donor: OH⁻, CN⁻, NH₃", "E⁺ attacks electron-rich centres; Nu⁻ attacks electron-poor ones"], answer: "E⁺ (NO₂⁺, H⁺); Nu: (OH⁻, NH₃)." },
      { id: "4", question: "Classify: AlCl₃, H₂O, CH₃⁺, CN⁻.", steps: ["AlCl₃ — electron-deficient → electrophile", "H₂O — lone pairs → nucleophile", "CH₃⁺ — cation → electrophile; CN⁻ → nucleophile"], answer: "Electrophiles: AlCl₃, CH₃⁺; nucleophiles: H₂O, CN⁻." },
    ],
  },
  "resonance-effect-topic": {
    exercises: [
      { id: "1", question: "Define resonance effect and distinguish +R from −R.", steps: ["Electron redistribution through conjugated π systems", "+R — donating groups with lone pairs: –OH, –NH₂, –OCH₃", "−R — withdrawing groups: –NO₂, –CN, –CHO"], answer: "+R donates electron pairs into the π system; −R withdraws from it." },
      { id: "2", question: "Why is phenol's ring more reactive than benzene's?", steps: ["–OH donates by +R", "Raises π-electron density at o/p positions", "Electrophiles attack faster"], answer: "The +R –OH group activates the ring (o/p-directing)." },
      { id: "3", question: "Why is nitrobenzene less reactive than benzene?", steps: ["–NO₂ withdraws by −R", "Lowers π density, especially at o/p", "Substitution slows and goes meta"], answer: "The −R –NO₂ group deactivates the ring (m-directing)." },
    ],
    examNotes: [
      "Resonance vs inductive: resonance acts through π bonds at long range and can alternate (+/−); induction acts through σ, weakening with distance — write both halves.",
      "Orientation table: o/p directors –CH₃, –OH, –NH₂, halogens; m directors –NO₂, –SO₃H, –CHO, –COOH — memorise both columns.",
    ],
  },
  "resonance-confusion": {
    confusion: [
      "❌ Resonance means the molecule oscillates between structures. ✅ The molecule is a single hybrid; canonical forms are bookkeeping, not a flickering reality.",
      "❌ Halogens are m-directors because they withdraw electrons. ✅ Halogens withdraw by −I but donate by +R — the resonance donation wins for orientation, so they are o/p-directors.",
      "❌ More canonical forms always mean more stability regardless of type. ✅ Only equivalent, similar-energy forms contribute significantly; charge-separated high-energy forms contribute little.",
    ],
  },
  "alkanes-preparation": {
    exercises: [
      { id: "1", question: "Prepare ethane by the Wurtz reaction.", steps: ["2CH₃I + 2Na → C₂H₆ + 2NaI (dry ether)", "Radical-type coupling of two alkyl halides", "Best for symmetrical alkanes"], answer: "2 CH₃I + 2 Na → CH₃CH₃ + 2 NaI." },
      { id: "2", question: "Prepare methane by decarboxylation.", steps: ["CH₃COONa + NaOH →(CaO, Δ) CH₄ + Na₂CO₃", "Soda-lime removes CO₂ from the salt", "One carbon shorter than the acid"], answer: "CH₃COONa + NaOH(CaO, Δ) → CH₄ + Na₂CO₃." },
      { id: "3", question: "Prepare ethane by catalytic hydrogenation.", steps: ["CH₂=CH₂ + H₂ →(Ni/Pt, Δ) CH₃–CH₃", "π bond broken, two C–H bonds formed", "Syn addition on the metal surface"], answer: "CH₂=CH₂ + H₂ --Ni--> C₂H₆." },
    ],
  },
  "alkanes-confusion": {
    confusion: [
      "❌ Alkanes react with halogens in the dark. ✅ Halogenation needs UV/heat to start the radical chain — in the dark the reaction barely proceeds.",
      "❌ Wurtz reaction gives a single clean product for any mixture. ✅ Two different haloalkanes give three products (R–R, R–R′, R′–R′) — useless for unsymmetrical alkanes.",
      "❌ Decarboxylation of sodium acetate gives ethane. ✅ It gives methane — the –COONa carbon is lost as Na₂CO₃, so the alkane has one carbon less than the acid.",
    ],
  },
  "alkanes-properties-confusion": {
    confusion: [
      "❌ Halogenation of methane gives only CH₃Cl. ✅ Substitution continues: CH₂Cl₂, CHCl₃ and CCl₄ form in sequence — excess Cl₂ drives it further.",
      "❌ Nitration of alkanes is like nitration of benzene. ✅ Alkanes need vapour-phase nitration at 400–500 °C (radical substitution); benzene nitrates cold with NO₂⁺ electrophile.",
      "❌ Complete and controlled oxidation of alkanes give the same products. ✅ Complete combustion gives CO₂ + H₂O; controlled oxidation gives alcohols, aldehydes or acids (e.g. ethane → acetic acid).",
    ],
  },
  "alkenes-preparation": {
    exercises: [
      { id: "1", question: "Prepare ethene from ethanol.", steps: ["Conc. H₂SO₄ acts as dehydrating agent", "C₂H₅OH --170 °C--> CH₂=CH₂ + H₂O", "At 140 °C ether forms instead — temperature decides"], answer: "C₂H₅OH --H₂SO₄, 170 °C--> C₂H₄ + H₂O." },
      { id: "2", question: "Prepare propene by dehydrohalogenation.", steps: ["2-bromopropane + alcoholic KOH", "HBr eliminated (β-elimination)", "CH₃–CH=CH₂ formed"], answer: "CH₃CHBrCH₃ + alc. KOH → CH₃CH=CH₂ + KBr + H₂O." },
      { id: "3", question: "Prepare ethene from ethyne.", steps: ["Partial catalytic hydrogenation", "CH≡CH + H₂ →(Lindlar/Pd-BaSO₄) CH₂=CH₂", "Stops at the alkene stage"], answer: "CH≡CH + H₂ --Lindlar--> CH₂=CH₂." },
    ],
  },
  "alkenes-confusion": {
    confusion: [
      "❌ Dehydration of alcohol always gives the alkene. ✅ At 140 °C with H₂SO₄ the ether forms; only ~170 °C gives the alkene — temperature controls the outcome.",
      "❌ Markovnikov addition is a rule with no reason. ✅ It follows from the more stable carbocation (secondary > primary) forming faster — peroxides switch the mechanism to radicals and reverse the result.",
      "❌ The peroxide effect applies to HCl and HI too. ✅ Only HBr shows it — the energetics of the chain steps fail for HCl and HI.",
    ],
  },
  "markovnikov-confusion": {
    confusion: [
      "❌ Markovnikov's rule puts H on the carbon with fewer hydrogens. ✅ The negative part (Br⁻) goes to the H-poorer carbon; H⁺ goes to the H-richer one — backwards is the classic error.",
      "❌ Peroxide effect changes the product by changing the rule. ✅ It changes the mechanism — radical chain instead of carbocation — so the anti-Markovnikov product forms.",
      "❌ Markovnikov addition is irrelevant to water addition. ✅ It applies equally: propene + H₂O (H₂SO₄) gives propan-2-ol, not propan-1-ol.",
    ],
  },
  "alkynes-preparation": {
    exercises: [
      { id: "1", question: "Prepare ethyne from 1,2-dibromoethane.", steps: ["First: alc. KOH removes HBr → CH₂=CHBr", "Then: NaNH₂ removes the second HBr", "CH≡CH + 2NaBr + 2NH₃"], answer: "Double dehydrohalogenation — alc. KOH then NaNH₂." },
      { id: "2", question: "Prepare ethyne from iodoform.", steps: ["2CHI₃ + 6Ag →(Δ) C₂H₂ + 6AgI", "Silver powder removes iodine", "Classic Kolbe-type preparation"], answer: "2 CHI₃ + 6 Ag --Δ--> CH≡CH + 6 AgI." },
      { id: "3", question: "Why is ethyne called an acidic hydrocarbon?", steps: ["sp carbon holds σ electrons tightly (50% s-character)", "C–H bond polarised; H removable by strong bases", "Forms acetylides with Na, Ag, Cu"], answer: "Terminal alkyne H is proton-like — reacts with Na and ammoniacal AgNO₃/Cu₂Cl₂." },
    ],
  },
  "alkynes-confusion": {
    confusion: [
      "❌ Ethyne is as acidic as acetic acid. ✅ It is far weaker (pKₐ ≈ 25 vs 4.8) — only metals and very strong bases remove the H, not water.",
      "❌ The white precipitate with ammoniacal AgNO₃ proves any alkyne. ✅ Only terminal (1-) alkynes react — internal alkynes have no acidic H and give no acetylide.",
      "❌ Hydration of ethyne gives ethanol. ✅ Markovnikov hydration with HgSO₄/H₂SO₄ gives the enol, which tautomerises to acetaldehyde (Kucherov reaction).",
    ],
  },
  "unsaturation-tests-topic": {
    exercises: [
      { id: "1", question: "Describe the bromine water test for unsaturation.", steps: ["Add bromine water (red-brown) to the hydrocarbon", "Unsaturated: colour disappears instantly in the dark", "Saturated: no decolourisation without UV"], answer: "Decolourisation of bromine water = C=C or C≡C present." },
      { id: "2", question: "Describe Baeyer's test.", steps: ["Cold dilute alkaline KMnO₄ added", "Purple disappears; brown MnO₂ forms", "Glycol (ethane-1,2-diol) formed from ethene"], answer: "KMnO₄ decolourised with brown MnO₂ — positive for unsaturation." },
      { id: "3", question: "Distinguish ethene from ethyne with one chemical test.", steps: ["Both decolourise bromine water and KMnO₄", "Ethyne + ammoniacal AgNO₃ → white Ag₂C₂ precipitate", "Ethene gives no precipitate"], answer: "Ammoniacal AgNO₃ (or Cu₂Cl₂) — white/red ppt only with ethyne." },
    ],
    examNotes: [
      "Both unsaturation tests work for ethene and ethyne — the differentiating test is the ammoniacal AgNO₃/Cu₂Cl₂ acetylide test; say so explicitly.",
      "Write products: ethene + Br₂ → 1,2-dibromoethane; ethene + [O] + H₂O → ethane-1,2-diol (glycol).",
    ],
  },
  "comparative-hydrocarbons": {
    confusion: [
      "❌ More unsaturation always means much higher boiling point. ✅ Alkane/alkene/alkyne of the same carbon number boil within ~10 °C of each other — the dispersion forces barely change.",
      "❌ Alkynes are more reactive than alkenes in every reaction. ✅ Electrophilic addition is often slower for alkynes (vinyl cations are unstable); only their acidity exceeds alkenes.",
      "❌ Physical state follows unsaturation. ✅ State follows carbon number: C₁–C₄ gases, C₅–C₁₆ liquids, higher — solids, in all three families.",
    ],
  },
  "kolbe-electrolysis": {
    confusion: [
      "❌ Kolbe's electrolysis works with dilute solutions. ✅ Concentrated sodium carboxylate is needed; dilute solution wastes current on water electrolysis.",
      "❌ The reaction happens at the cathode. ✅ The carboxylate radicals form and dimerise at the anode; H₂ evolves at the cathode.",
      "❌ Kolbe's method gives alkenes from acetate. ✅ Acetate gives ethane (alkane); succinate gives ethyne — each salt decides the product.",
    ],
  },
  "aromatic-intro-topic": {
    exercises: [
      { id: "1", question: "State the characteristics of aromatic compounds.", steps: ["Cyclic, planar, conjugated π system", "(4n + 2) π electrons (Hückel)", "Substitute rather than add; high resonance stability"], answer: "Planar cyclic conjugated systems with (4n+2) π electrons that substitute preferentially." },
      { id: "2", question: "Apply Hückel's rule to benzene and cyclooctatetraene.", steps: ["Benzene — 6 π e⁻ = 4(1)+2 → aromatic", "COT — 8 π e⁻ = 4n → antiaromatic if planar; it puckers to avoid it", "Non-planar COT is simply non-aromatic"], answer: "Benzene aromatic (n = 1); cyclooctatetraene non-aromatic (buckles)." },
      { id: "3", question: "Why does benzene give one o-disubstituted product, not two?", steps: ["Kekulé's alternating bonds predict two isomers", "All C–C bonds are equal (139 pm) in the hybrid", "Positions 1-2 and 2-3 are equivalent"], answer: "The symmetrical resonance hybrid makes all adjacent positions equivalent." },
    ],
  },
  "benzene-topic": {
    exercises: [
      { id: "1", question: "Present Kekulé's structure and the objections to it.", steps: ["Alternating 3 C=C + 3 C–C in a hexagon", "Objection 1 — should give two o-isomers (only one observed)", "Objection 2 — bond lengths should alternate (all are 139 pm)"], answer: "Kekulé's alternating bonds fail both tests; resonance resolves them." },
      { id: "2", question: "Explain the resonance stabilisation of benzene.", steps: ["Two equivalent Kekulé forms resonate", "Hybrid is ≈150 kJ/mol more stable (resonance energy)", "π cloud above and below the ring; all bonds equal"], answer: "Delocalised π system — resonance energy ≈ 150 kJ/mol." },
      { id: "3", question: "Prepare benzene from sodium benzoate.", steps: ["C₆H₅COONa + NaOH →(CaO, Δ) C₆H₆ + Na₂CO₃", "Soda-lime decarboxylation", "Same technique as CH₄ from acetate"], answer: "Soda-lime decarboxylation of sodium benzoate." },
      { id: "4", question: "Prepare benzene from phenol and from ethyne.", steps: ["Phenol: C₆H₅OH + Zn (dust, Δ) → C₆H₆ + ZnO", "Ethyne: 3C₂H₂ →(red-hot Cu/Fe tube) C₆H₆", "Trimerisation of three alkynes"], answer: "Zn-dust reduction of phenol; trimerisation of ethyne." },
    ],
    examNotes: [
      "Nitration answer frame: HNO₃ + 2H₂SO₄ → NO₂⁺ + H₃O⁺ + 2HSO₄⁻; electrophile NO₂⁺ attacks → nitrobenzene at 50–60 °C.",
      "Orientation: o/p-directors (–CH₃, –OH, –NH₂, halogens) vs m-directors (–NO₂, –SO₃H, –CHO, –COOH) — draw the σ-complex argument if asked why.",
    ],
  },
  "benzene-prep-confusion": {
    confusion: [
      "❌ Benzene is prepared by reducing benzoic acid with LiAlH₄. ✅ The NEB route is soda-lime decarboxylation of sodium benzoate; LiAlH₄ would give benzyl alcohol, not benzene.",
      "❌ Three ethyne molecules trimerise at room temperature. ✅ Cyclisation needs a red-hot copper/iron tube (~500 °C) or a Ni catalyst.",
      "❌ Zn-dust reduction of phenol gives cyclohexane. ✅ It removes only the –OH as ZnO, giving benzene; full saturation needs H₂/Ni.",
    ],
  },
  "benzene-properties-confusion": {
    confusion: [
      "❌ Benzene is miscible with water. ✅ It is non-polar and immiscible with water — it floats as a separate layer, dissolving fats instead.",
      "❌ Benzene burns with a clean blue flame. ✅ Its high C:H ratio gives a smoky, luminous flame — the classic observation for aromatic rings.",
      "❌ Benzene is a safe laboratory solvent. ✅ Benzene is carcinogenic (leukaemia risk); toluene has replaced it in the laboratory.",
    ],
  },
  "benzene-reactions-confusion": {
    confusion: [
      "❌ Benzene adds bromine instantly like an alkene. ✅ Addition destroys the aromatic π system; benzene needs FeBr₃ catalyst and substitutes instead.",
      "❌ The nitration electrophile is NO₂⁻. ✅ It is the nitronium cation NO₂⁺ generated by conc. H₂SO₄ protonating HNO₃.",
      "❌ Hydrogenation of benzene gives cyclohexene. ✅ Three H₂ add under Ni/200 °C to give cyclohexane — partial addition is not isolable under the conditions.",
    ],
  },
  "benzene-combustion-confusion": {
    confusion: [
      "❌ Benzene combusts like methane with a blue flame. ✅ High carbon content gives a smoky flame and abundant soot — evidence of unsaturation.",
      "❌ Benzene's main use is as a fuel. ✅ Its value is as a chemical feedstock (styrene, phenol, nylon precursors) and solvent; fuel use is minor.",
      "❌ Ring substitution changes the combustion equation's coefficients. ✅ Combustion is independent of substitution pattern: C₆H₆ + 7½O₂ → 6CO₂ + 3H₂O.",
    ],
  },
  "huckel-confusion": {
    confusion: [
      "❌ Any ring with alternating double bonds is aromatic. ✅ It must also be planar and hold (4n + 2) π electrons — cyclobutadiene has alternation but is antiaromatic.",
      "❌ Cyclooctatetraene is antiaromatic. ✅ It escapes antiaromaticity by puckering out of planarity — a non-aromatic tub, not an antiaromatic ring.",
      "❌ Hückel's rule applies to charged species only in theory. ✅ It applies directly: cyclopentadienyl anion (6 π e⁻) is aromatic, cyclopropenyl cation (2 π e⁻) is aromatic.",
    ],
  },
};
