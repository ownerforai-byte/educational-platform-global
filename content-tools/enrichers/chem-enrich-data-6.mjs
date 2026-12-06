// Chemistry enrichment — class-12 biomolecules, everyday life, element chemistry.

export const RECORDS = {
  "class-12/chemistry/biomolecules/01-carbohydrates-monosaccharides-glucose-fructose-disaccharides-polysaccharides": {
    KP: [
      "Carbohydrates are polyhydroxy aldehydes/ketones (Cₓ(H₂O)ᵧ): monosaccharides (glucose, fructose — cannot hydrolyse), disaccharides (sucrose = glucose+fructose, lactose = glucose+galactose), polysaccharides (starch, cellulose — hundreds of units).",
      "Glucose evidence chain: molecular formula C₆H₁₂O₆ (osmotic/elemental analysis), five –OH (acetylation gives pentaacetate), one –CHO (Tollens/Fehling positive) → open-chain structure, confirmed optically as D-(+)-glucose.",
      "Fructose is a ketose with the same formula C₆H₁₂O₆ but a ketone at C-2 — still reduces Tollens' via enediol tautomerism, the exam's favourite 'why does a ketose reduce?' question.",
      "Sucrose is NON-reducing: both anomeric carbons are locked in the glycosidic bond (glucose C1–fructose C2), so no free –CHO group — the one sugar that fails Fehling's.",
      "Starch vs cellulose: same glucose monomers, different glycosidic links — starch α-1,4 (humans digest, amylose helix turns blue-black with iodine) vs cellulose β-1,4 (humans cannot; cows use rumen cellulase).",
    ],
  },
  "class-12/chemistry/biomolecules/02-proteins-amino-acids-peptide-bond-primary-to-quaternary-structure-denaturation": {
    KP: [
      "Proteins are α-amino-acid polymers joined by peptide bonds (–CO–NH–, formed by condensation releasing H₂O); 20 standard amino acids, 9 essential in the human diet.",
      "Amino acids are zwitterions at their isoelectric point: both –NH₃⁺ and –COO⁻ present, so they behave as salts — high melting points and water solubility follow directly.",
      "Structure hierarchy: primary (sequence), secondary (α-helix/β-sheet from H-bonds along the backbone), tertiary (whole-chain folding: disulphide, hydrophobic, ionic), quaternary (multi-subunit assembly, e.g. haemoglobin's four chains).",
      "Denaturation destroys 2°/3°/4° but NOT the primary sequence: boiled egg white, curdled milk and alcohol-sterilised skin all unfold the same way — the biological activity vanishes, the chain remains.",
    ],
  },
  "class-12/chemistry/biomolecules/03-enzymes-definition-classification-enzyme-action": {
    KP: [
      "Enzymes are biological catalysts — mostly globular proteins — that cut activation energy without changing equilibrium; turnover numbers reach 10⁶ reactions per second per active site.",
      "Classification by reaction type: oxidoreductases (redox), transferases (group transfer), hydrolases (hydrolysis — amylase, pepsin), lyases, isomerases, ligases.",
      "Lock-and-key/selective fit: the active site's shape and charges accept only the right substrate — urease acts on urea alone, which is why enzymes are a million times more selective than Pt catalysts.",
      "Activity needs conditions: pepsin peaks at pH 2, trypsin at pH 8, and 40 °C+ denatures — enzyme questions are really protein-structure questions in disguise.",
    ],
  },
  "class-12/chemistry/biomolecules/04-vitamins-classification-and-functions": {
    KP: [
      "Fat-soluble (A, D, E, K) store in liver fat; water-soluble (B-complex, C) wash out daily — this solubility split explains why B and C need regular intake while A can accumulate to toxicity.",
      "Deficiency map: A — night blindness/xerophthalmia; B1 — beri-beri; B3 — pellagra; C — scurvy (collagen synthesis fails); D — rickets (Ca absorption fails); K — clotting failure.",
      "Most vitamins are coenzyme precursors: niacin → NAD⁺, thiamine → TPP — the vitamin's chemistry is the enzyme's chemistry, one step removed.",
    ],
  },
  "class-12/chemistry/biomolecules/05-hormones-definition-types-functions": {
    KP: [
      "Hormones are chemical messengers from ductless glands travelling in blood to target organs — steroids (cortisol, sex hormones from cholesterol), peptides (insulin, oxytocin), amines (adrenaline, thyroxine).",
      "Insulin (peptide, pancreas β-cells) lowers blood glucose by promoting uptake; its deficiency is diabetes mellitus — recombinant human insulin from E. coli has been the standard therapy since 1982.",
      "Adrenaline (amine, adrenal medulla) readies the 'fight or flight' response: raises heart rate, blood pressure and glucose release — one molecule, whole-body effect, seconds to act.",
      "Thyroxine (iodinated amine, thyroid) sets metabolic rate; iodine deficiency forces the gland to enlarge — the goitre belt across the sub-Himalayan plains exists for this chemistry.",
    ],
  },
  "class-12/chemistry/biomolecules-12/01-carbohydrates": {
    KP: [
      "Carbohydrates classify by hydrolysis: monosaccharides (glucose, fructose — no hydrolysis), disaccharides (sucrose, lactose, maltose — two units), polysaccharides (starch, cellulose, glycogen).",
      "Glucose is an aldohexose (C₆H₁₂O₆, five –OH + one –CHO): Tollens/Fehling positive, pentaacetate on acetylation, and D-configuration by reference to glyceraldehyde.",
      "Sucrose is non-reducing (both anomeric carbons locked in the α-1,2 glycosidic bond) — the only common sugar failing Fehling's; invert sugar (glucose+fructose after hydrolysis) restores reduction.",
      "Starch (α-1,4 + α-1,6 glucose, digestible, blue-black with iodine) vs cellulose (β-1,4, not human-digestible, structural) — the α/β link geometry is the entire difference.",
      "Glycogen is animal starch: highly branched α-1,4 with α-1,6 branch points in liver and muscle — the body's own polysaccharide battery.",
    ],
  },
  "class-12/chemistry/chemistry-in-everyday-life/01-medicinal-chemicals-analgesics-tranquilizers-antipyretics-antibiotics-antihistamines-antacids": {
    KP: [
      "Analgesics: aspirin (acetylsalicylic acid) blocks prostaglandin synthesis — pain relief, fever lowering and blood-thinning in one molecule; paracetamol substitutes for those with aspirin's stomach effects.",
      "Tranquilizers: barbiturates (veronal) sedate sleep; diazepam-type benzodiazepines calm anxiety — they act on CNS neurotransmitter receptors, which is why dose control matters.",
      "Antibiotics kill bacteria, not viruses: penicillin blocks cell-wall cross-linking (Gram-positive especially), streptomycin/ampicillin are broad-spectrum; antivirals are a different chemistry entirely.",
      "Antihistamines block H1 receptors (diphenhydramine, cetirizine) — they suppress allergy symptoms without touching the histamine already released; adrenaline handles anaphylaxis instead.",
      "Antacids neutralise excess HCl: NaHCO₃ (fast, CO₂ side effects), Mg(OH)₂ and Al(OH)₃ (milder, lasting) — omeprazole-class proton-pump inhibitors go further and block acid SECRETION.",
    ],
    SWAP: {
      formulas: {
        "F = qvB sinθ": "Aspirin synthesis: salicylic acid + acetic anhydride → acetylsalicylic acid + acetic acid — one acetyl group converts a stomach irritant into the world's most-used drug.",
        "ε = −N dΦ/dt": "Antacid chemistry: Mg(OH)₂ + 2HCl → MgCl₂ + 2H₂O — the neutralisation is ordinary stoichiometry; the drug is the dose and the timing.",
        "F = BIL": "Penicillin's target: β-lactam ring acylates the transpeptidase enzyme that cross-links bacterial cell walls — the wall fails, the cell bursts (lysis); human cells have no wall, hence the selectivity.",
        "L = NΦ/I": "Drug dosing: therapeutic index = LD₅₀/ED₅₀ — the larger the ratio, the safer the drug; every prescription is this ratio negotiated with the patient's weight.",
      },
    },
  },
  "class-12/chemistry/chemistry-in-everyday-life/02-chemical-cleansers-soaps-and-detergents": {
    KP: [
      "Soaps are sodium salts of long-chain fatty acids (C₁₇H₃₅COONa, sodium stearate) made by saponification: fat + NaOH → soap + glycerol.",
      "Detergents are sulphonates (sodium alkylbenzene sulphonate) — they work in HARD water because their Ca²⁺/Mg²⁺ salts stay soluble, where soap scums (forms insoluble calcium stearate).",
      "The cleansing mechanism: the hydrophobic tail embeds in grease, the hydrophilic head faces water — micelles lift oil into the wash water and the rinse carries it away.",
      "Detergent drawback: branched alkyl chains resist bacterial breakdown (foaming rivers, 1950s); LAS (linear alkyl sulphonate) biodegrades — the chemistry of an environmental lesson.",
    ],
    SWAP: {
      formulas: {
        "F = qvB sinθ": "Saponification: fat ester + 3NaOH → 3C₁₇H₃₅COONa (soap) + glycerol — a triglyceride yields three soap molecules and one glycerol per hydrolysis.",
        "ε = −N dΦ/dt": "Scum formation: 2C₁₇H₃₅COO⁻ + Ca²⁺ → (C₁₇H₃₅COO)₂Ca↓ — the insoluble calcium salt is the bathtub ring; detergents' sulphonate salts don't precipitate.",
        "F = BIL": "Micelle structure: ~100 soap molecules cluster tail-in, head-out — the grease sits in the hydrocarbon core; draw the sphere with the head layer outside to answer 'how does soap work?'.",
        "L = NΦ/I": "CMC (critical micelle concentration): below ~10⁻³ M the molecules act individually; above it, micelles form — the concentration where detergency actually switches on.",
      },
    },
  },
  "class-12/chemistry/chemistry-in-everyday-life/03-food-additives-preservatives-and-artificial-sweetening-agents": {
    KP: [
      "Preservatives prevent microbial spoilage: sodium benzoate (acid foods, soft drinks), sorbic acid/sorbates (bakery), sodium metabisulphite (dried fruit, wine) — each suits a pH window.",
      "Artificial sweeteners substitute for sugar's calories: saccharin (~300× sucrose, stable to heat), aspartame (~200×, breaks down on cooking), sucralose (~600×, heat-stable) — diabetic and diet uses hang on the stability differences.",
      "Other additive classes: colours (tartrazine), flavours (vanillin), antioxidants (BHA/BHT stop rancid fat oxidation), and edible colours in sweets — the label list is a chemistry inventory.",
    ],
  },
  "class-12/chemistry/chemistry-of-element/01-p-block-elements-group-15-18-important-compounds-trends-in-properties": {
    KP: [
      "Group 15 (N, P, As, Sb, Bi): N₂ inert from its triple bond; NH₃ basic; HNO₃ oxidising; phosphorus shows white (P₄, reactive) vs red (polymeric, safe) allotropy.",
      "Group 16 (O, S, Se, Te, Po): oxygen's paramagnetism is unique; sulphur runs oxidation states −2 to +6; H₂SO₄ is the dehydrating 'king of chemicals'.",
      "Group 17 (F, Cl, Br, I): strongest oxidants, reactivity falls downward; HF attacks glass (SiF₄ formation) and F₂ displaces everything — the special cases that keep fluorine questions hard.",
      "Group 18 (He–Rn): full octets, so chemistry is sparse — but Xe forms XeF₂, XeF₄, XeF₆ with fluorine; the 'inert' gases aren't, and Bartlett's 1962 XePtF₆ opened the door.",
      "Cross-group trend: metallic character rises down each group (Bi is metallic, N is not) and acidity of hydrides rises down (HCl > HF) — two trends, one cause: size and bond strength.",
    ],
  },
  "class-12/chemistry/chemistry-of-element/02-d-block-elements-general-characteristics-important-compounds-kmno4-k2cr2o7": {
    KP: [
      "d-block generalities: variable oxidation states (Mn: +2 to +7), coloured ions from d–d transitions (Cu²⁺ blue, Ni²⁺ green), paramagnetism from unpaired d electrons, catalytic surfaces (Fe in Haber, V₂O₅ in contact), and alloy formation (similar radii).",
      "KMnO₄: Mn is +7 (purple, no d-d colour — charge transfer); it oxidises Fe²⁺→Fe³⁺ (5 e⁻ per Mn in acid), acts as self-indicator and decolourises as Mn²⁺ (colourless) forms.",
      "K₂Cr₂O₇: Cr is +6 (orange); oxidises Fe²⁺ (3 e⁻ per Cr), turns green as Cr³⁺ forms, and shows the chromate–dichromate pH equilibrium (2CrO₄²⁻ + 2H⁺ ⇌ Cr₂O₇²⁻ + H₂O) — yellow in base, orange in acid.",
      "Lanthanoid contraction: 4f electrons shield poorly, so Z_eff rises across the series and radii shrink steadily (Ce 1.85 Å → Lu 1.72 Å) — the contraction that makes 5d elements nearly as large as 4d.",
    ],
  },
  "class-12/chemistry/chemistry-of-element/03-f-block-elements-lanthanoids-and-actinoids": {
    KP: [
      "Lanthanoids fill 4f (Ce–Lu): mostly +3 states, similar radii make separation hard (ion-exchange chromatography), and the lanthanoid contraction shrinks radii steadily across the series.",
      "Actinoids fill 5f (Th–Lr): radioactive throughout, oxidation states +3 to +6 (U runs +3 to +6), 5f extends farther out than 4f so covalency is greater — Pu and U chemistry is richer than any lanthanoid's.",
      "Uses: Nd magnets (Nd₂Fe₁₄B), Eu/ Tb phosphors in screens and lamps, U/Pu in reactors — the f-block's applications ride on exactly the properties that make it hard to study.",
    ],
  },
  "class-12/chemistry/chemistry-of-element/04-coordination-compounds-werner-s-theory-iupac-nomenclature-vbt-cft-qualitative-isomerism": {
    KP: [
      "Werner's theory: metals show two valences — primary (ionisable, e.g. the 3 Cl⁻ outside) and secondary (coordination, e.g. the 6 NH₃ inside); AgNO₃ precipitates only 3 of 4 Cl⁻ in CoCl₃·4NH₃, the experiment that proved coordination spheres.",
      "Nomenclature: ligands alphabetically before the metal (pentaamminechlorocobalt(III) chloride), anionic ligands end in -ido (chlorido, cyanido), oxidation state in Roman numerals, and the whole complex bracketed with counter-ions outside.",
      "Valence bond theory: inner-orbital complexes use (n−1)d (low spin, e.g. [Fe(CN)₆]³⁻ d²sp³), outer-orbital use nd (high spin, e.g. [FeF₆]³⁻ sp³d²) — hybridisation decides geometry and magnetic moment together.",
      "Crystal field theory: ligands split the d orbitals into t₂g and e_g sets (Δo); weak-field ligands (F⁻, H₂O) give high spin, strong-field (CN⁻, CO) give low spin — the spectrochemical series is the ranking.",
      "Isomerism pairs: ionisation ([Co(NH₃)₅Br]SO₄ vs [Co(NH₃)₅SO₄]Br — different ions out), linkage (NO₂⁻ via N or O), coordination (counter-ion inside), and geometrical cis/trans for octahedral MA₄B₂.",
    ],
    SWAP: {
      formulas: {
        "V_rms = V₀/√2": "EAN rule (effective atomic number): EAN = Z − oxidation state + donated electrons — [Fe(CN)₆]⁴⁻ gives 26 − 2 + 12 = 36 (krypton), the old but still-quoted stability rule.",
        "Z_L = ωL, Z_C = 1/(ωC)": "Magnetic moment: μ = √(n(n+2)) BM for n unpaired electrons — [Fe(CN)₆]³⁻ (1 unpaired) gives 1.73 BM vs [FeF₆]³⁻ (5) at 5.92 BM; the measurement decides low vs high spin.",
        "ω₀ = 1/√(LC)": "Crystal field splitting: Δo = t₂g↔e_g gap — weak-field ligands give small Δo (high spin), strong-field give large Δo (low spin); colour itself measures Δo (absorbed light = Δo).",
      },
    },
  },
};

export const ALIASES = {};
