import type { UnitDepth } from "./mindmap-depth";

/**
 * Depth packs for the units added to UNIT_CONCEPTS on 2026-12-07
 * (chemistry-of-non-metals, floral-diversity, faunal-diversity,
 * chemistry-of-metals, basic-concept-of-organic-chemistry,
 * environmental-issues). Every leaf id here must exist in the registry.
 */
export const NEW_UNITS_DEPTH: Record<string, UnitDepth> = {
  "chemistry-of-non-metals": {
    unitFacts: [
      "Non-metals form anions by gaining electrons; their oxides range from acidic (SO₂) to neutral (CO, NO) to amphoteric (none common at this level except Al₂O₃, a metal oxide).",
      "Bleaching by chlorine is oxidation (permanent); bleaching by sulphur dioxide is reduction (temporary, reverses in air).",
      "Halogen oxidising power falls down the group (Cl₂ > Br₂ > I₂) while the reducing power of their halides rises (I⁻ > Br⁻ > Cl⁻).",
    ],
    unitEdgeCases: [
      "Nitrogen is inert despite being in the same group as reactive phosphorus: the N≡N triple bond (~941 kJ/mol) is the reason.",
      "H₂O₂ can oxidise or reduce depending on the partner: it oxidises KI to I₂ yet reduces KMnO₄.",
      "Ozone is a stronger oxidiser than O₂ yet less stable: it decomposes to O₂ spontaneously.",
    ],
    unitExamAsked: [
      "NEB: 'Why is ozone thermodynamically unstable yet kinetically persistent?'",
      "CEE: 'Identify the gas that turns acidified K₂Cr₂O₇ green.' (SO₂ reduces Cr(VI) → Cr(III))",
      "NEB: 'Compare the bleaching action of Cl₂ and SO₂.'",
    ],
    unitCommonMistakes: [
      "Calling SO₂-bleaching permanent: it is reduction-based and fades on exposure to oxygen.",
      "Writing NH₃ as a strong base: it is weak (Kb ≈ 1.8 × 10⁻⁵).",
      "Treating every non-metal oxide as acidic: CO and NO are neutral.",
    ],
    leaves: {
      "uc-nm-1a": {
        keyFacts: ["Isotopes have identical chemistry but different nuclear mass; D₂O freezes at 3.8 °C and boils at 101.4 °C."],
        edgeCases: ["Protium contains no neutron, so 'number of neutrons = mass number − atomic number' gives zero."],
        examAsked: ["NEB: 'Why is heavy water used as a moderator?' (slows neutrons without absorbing them much)", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Confusing isotopes (same element) with isobars (same mass number, different element)."],
      },
      "uc-nm-1b": {
        keyFacts: ["Amphoteric oxides (Al₂O₃, ZnO) react with both acid and base to give salts."],
        edgeCases: ["CO and NO are neutral oxides despite being non-metal oxides: no reaction with water, acid or base."],
        examAsked: ["CEE: 'Classify the oxide: Al₂O₃ + 2NaOH → ?' (amphoteric; NaAlO₂ + H₂O)", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Assuming every non-metal oxide is acidic: CO and NO are the standard counter-examples."],
      },
      "uc-nm-1c": {
        keyFacts: ["Oxygen in H₂O₂ is at −1, mid-way between 0 (O₂) and −2 (H₂O) in oxidation state."],
        edgeCases: ["Concentrated H₂O₂ disproportionates on heating: 2H₂O₂ → 2H₂O + O₂."],
        examAsked: ["NEB: 'Show H₂O₂ acts as both oxidising and reducing agent.' (give one equation each)", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Balancing H₂O₂ half-reactions without the acidic medium that KMnO₄ titrations actually use."],
      },
      "uc-nm-2a": {
        keyFacts: ["The N lone pair gives NH₃ its base character and its trigonal-pyramidal shape (~107°)."],
        edgeCases: ["NH₃ is a weaker base than NH₂⁻ but stronger than H₂O."],
        examAsked: ["CEE: 'Why does NH₃ turn CuSO₄ solution deep blue?' (forming [Cu(NH₃)₄]²⁺)", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Drawing NH₃ planar: the lone pair compresses the bond angle below 109.5°."],
      },
      "uc-nm-2b": {
        keyFacts: ["Conc. HNO₃ is both a strong acid and a strong oxidiser; Zn reduces it to N₂O with dilute acid."],
        edgeCases: ["Gold and platinum do NOT react with HNO₃ alone; only aqua regia dissolves them."],
        examAsked: ["NEB: 'Explain the brown ring test for nitrate.' (FeSO₄ + conc H₂SO₄ → [Fe(H₂O)₅NO]²⁺)", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Writing H₂ as the product when a metal reacts with nitric acid: NO/NO₂ appear instead."],
      },
      "uc-nm-3a": {
        keyFacts: ["Cl₂-bleaching is an oxidation of the dye chromophore; SO₂-bleaching adds hydrogen (reduction)."],
        edgeCases: ["SO₂ does not bleach all dyes, only those reducible by it: plant dyes fade, many synthetic ones resist."],
        examAsked: ["CEE: 'Which bleaching is temporary?' (SO₂)", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Thinking chlorine bleaches by reducing: it oxidises."],
      },
      "uc-nm-3b": {
        keyFacts: ["Oxidising power: Cl₂ > Br₂ > I₂; reducing power of the halides reverses: I⁻ > Br⁻ > Cl⁻."],
        edgeCases: ["I₂ is nearly insoluble in water but dissolves in KI solution by forming I₃⁻."],
        examAsked: ["NEB: 'Displace Br₂ from KBr using Cl₂, then explain the colour change.'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Assuming F₂ would be safe to test this way: it oxidises water first."],
      },
    },
  },

  "floral-diversity": {
    unitFacts: [
      "The dominant generation flips at the bryophyte–pteridophyte boundary: bryophytes are gametophyte-dominant, all vascular plants sporophyte-dominant.",
      "Endosperm in angiosperms is triploid (3n) because one male nucleus fuses with two polar nuclei.",
    ],
    unitEdgeCases: [
      "Gymnosperm seeds store haploid (n) endosperm from the female gametophyte, unlike the 3n angiosperm endosperm.",
      "The sporophyte of a bryophyte (like a moss capsule) is dependent on the gametophyte, not independent.",
    ],
    unitExamAsked: [
      "NEB: 'Give floral formulae of Brassicaceae and Solanaceae.'",
      "CEE: 'Why are bryophytes called amphibians of the plant kingdom?'",
    ],
    unitCommonMistakes: [
      "Calling fungi plants: they are heterotrophic and have no chlorophyll.",
      "Mixing up which generation is dominant in bryophytes vs pteridophytes.",
    ],
    leaves: {
      "uc-fd-1a": {
        keyFacts: ["'Alternation of generations' = the haploid gametophyte and diploid sporophyte phases alternate through meiosis and fertilisation."],
        edgeCases: ["In some algae both generations look identical (isomorphic alternation); in land plants they differ sharply."],
        examAsked: ["NEB: 'Trace the dominant phase from algae to angiosperm.'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Saying spores are diploid: spores are haploid products of meiosis."],
      },
      "uc-fd-1b": {
        keyFacts: ["A seed = embryo + stored food + seed coat; gymnosperms have 'naked' seeds, not enclosed in an ovary."],
        edgeCases: ["Gnetum (a gymnosperm) has broad leaves resembling a dicot, a classic look-alike trap."],
        examAsked: ["CEE: 'Which group first shows a true seed?' (gymnosperms)", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Equating 'naked seed' with 'no seed coat': it simply has no fruit covering."],
      },
      "uc-fd-2a": {
        keyFacts: ["Spirogyra's spiral chloroplast is the identifying feature; conjugation forms a zygospore."],
        edgeCases: ["Conjugation is isogamous (similar gametes) yet still sexual: no antheridium/archegonium."],
        examAsked: ["NEB: 'Describe conjugation in Spirogyra with a labelled diagram.'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Calling the zygospore haploid: it is the only diploid stage (2n)."],
      },
      "uc-fd-2b": {
        keyFacts: ["Double fertilisation: one male gamete fuses with the egg (→ 2n zygote), one with two polar nuclei (→ 3n endosperm)."],
        edgeCases: ["In polyembryony, extra embryos can arise from synergids or nucellus, not just the zygote."],
        examAsked: ["CEE: 'Why is endosperm 3n only in angiosperms?'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Writing 2n endosperm: only gymnosperms are haploid, angiosperms are 3n."],
      },
      "uc-fd-3a": {
        keyFacts: ["Brassicaceae: tetradynamous stamens (4 long + 2 short) and a siliqua fruit; Fabaceae: papilionaceous corolla."],
        edgeCases: ["Not all Fabaceae are annuals: the family includes herbs, shrubs and trees."],
        examAsked: ["NEB: 'Identify the family from its floral formula.'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Mixing the placentation: Brassicaceae is parietal, Solanaceae is axile."],
      },
      "uc-fd-3b": {
        keyFacts: ["Solanaceae: actinomorphic, axile placentation; Liliaceae: trimerous flowers, superior ovary."],
        edgeCases: ["Potato (Solanaceae) is a tuber, an underground stem, not a root."],
        examAsked: ["CEE: 'Which family does onion belong to?' (Liliaceae)", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Assuming all Liliaceae are monocots with inferior ovaries: the ovary is superior."],
      },
    },
  },

  "faunal-diversity": {
    unitFacts: [
      "Body symmetry, coelom type and segmentation are the three traits used to order the invertebrate phyla.",
      "Pheretima (earthworm) is hermaphrodite with cross-fertilisation; the clitellum secretes the cocoon.",
    ],
    unitEdgeCases: [
      "Frog tadpoles are herbivorous and breathe by gills, while adults are carnivorous and lung-breathing: indirect development.",
      "Echinoderms are radially symmetrical as adults but bilaterally symmetrical as larvae.",
    ],
    unitExamAsked: [
      "NEB: 'Differentiate acoelomate, pseudocoelomate and coelomate with examples.'",
      "CEE: 'Why is the frog heart called three-chambered?'",
    ],
    unitCommonMistakes: [
      "Calling Platyhelminthes coelomates: they are acoelomate.",
      "Forgetting that the earthworm's blood is red (haemoglobin dissolved in plasma) though respiratory pigment in frogs is in RBCs.",
    ],
    leaves: {
      "uc-fa-1a": {
        keyFacts: ["Porifera have choanocytes (collar cells) driving water through the canal system; Coelenterata have nematocysts."],
        edgeCases: ["Sponges can reaggregate from separated cells, a rare property in animals."],
        examAsked: ["NEB: 'Name the cells that create the water current in sponges.' (choanocytes)", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Assuming sponges have tissues/organs: they are at the cellular grade."],
      },
      "uc-fa-1b": {
        keyFacts: ["Annelids show true metameric segmentation; arthropods have jointed appendages and a chitinous exoskeleton."],
        edgeCases: ["Not every segmented animal is an annelid: arthropods are also segmented but with a different body plan."],
        examAsked: ["CEE: 'Which is the largest phylum?' (Arthropoda)", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Claiming arthropods have an open circulatory system 'just like annelids': annelids are closed."],
      },
      "uc-fa-2a": {
        keyFacts: ["Three nephridia types: pharyngeal, integumentary and septal; each is coiled with a nephrostome."],
        edgeCases: ["Nephridia are open to the body wall/coelom, NOT connected to the gut: the gut is not the excretory route."],
        examAsked: ["NEB: 'Describe the excretory system of earthworm.'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Saying the nephridia open into the intestine: they open to the exterior via nephridiopores."],
      },
      "uc-fa-2b": {
        keyFacts: ["Male genital pores are on segment 18, female pores on segment 14; spermathecae at 6/7–8/9."],
        edgeCases: ["Despite being hermaphrodite, self-fertilisation is prevented by the arrangement of pores and reciprocal mating."],
        examAsked: ["CEE: 'Where are the spermathecae located?'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Swapping the male/female pore segments."],
      },
      "uc-fa-3a": {
        keyFacts: ["Three chambers (2 atria + 1 ventricle) with mixing of oxygenated and deoxygenated blood in the ventricle."],
        edgeCases: ["Cutaneous respiration matters so much that a frog can drown when kept submerged with no access to air."],
        examAsked: ["NEB: 'Why is mixed circulation a limitation of amphibians?'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Saying frogs have four chambers: only reptiles (partial) and birds/mammals (full) separate them."],
      },
      "uc-fa-3b": {
        keyFacts: ["External fertilisation in water; the tadpole undergoes metamorphosis into the adult."],
        edgeCases: ["Some frogs show parental care or direct development, but Rana tigrina is the classic indirect example."],
        examAsked: ["CEE: 'List three changes during metamorphosis of the frog.'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Claiming internal fertilisation: frogs are external fertilisers."],
      },
    },
  },

  "chemistry-of-metals": {
    unitFacts: [
      "Metallurgy: concentration → roasting/calcination → reduction → refining; each step removes a specific impurity.",
      "Alkali metals are extracted by electrolysis of molten salts; reactivity increases down group 1 and 2.",
    ],
    unitEdgeCases: [
      "Roasting requires oxygen (sulphide ores), calcination does not (carbonate ores). Using 'roasting' for a carbonate is a common slip.",
      "Aluminium is refined by Hoope's process or electrolysis despite being abundant: it is too reactive for carbon reduction.",
    ],
    unitExamAsked: [
      "NEB: 'Differentiate roasting and calcination with one example each.'",
      "CEE: 'Write the role of cryolite in the Hall–Héroult process.'",
    ],
    unitCommonMistakes: [
      "Confusing slag (flux + gangue) with ore; slag is removed, it is not the metal.",
      "Assuming all metals are extracted by carbon reduction: Na, K, Al need electrolysis.",
    ],
    leaves: {
      "uc-met-1a": {
        keyFacts: ["Froth flotation works because sulphide particles are wetted by oil, not water; gangue is wetted by water."],
        edgeCases: ["Magnetic separation works only for magnetic ores like magnetite (Fe₃O₄)."],
        examAsked: ["NEB: 'Explain froth flotation with a diagram.'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Using flotation for oxide ores: it is specific to sulphide ores."],
      },
      "uc-met-1b": {
        keyFacts: ["Roasting: 2ZnS + 3O₂ → 2ZnO + 2SO₂. Calcination: CaCO₃ → CaO + CO₂ (no air)."],
        edgeCases: ["Both produce an oxide, so the final reduction step looks the same even though the input differed."],
        examAsked: ["CEE: 'Which process would you use on FeCO₃?' (calcination)", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Writing SO₂ as a product of calcination: it needs oxidising air."],
      },
      "uc-met-2a": {
        keyFacts: ["Down's process is the electrolysis of fused NaCl in a Downs cell; Na deposits at the cathode."],
        edgeCases: ["Sodium reacts violently with water yet is used in lamps: its emission is a simple doublet, unaffected by moisture if sealed."],
        examAsked: ["NEB: 'Why cannot Na be extracted by carbon reduction?'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Forgetting the CaCl₂ added to the melt to lower the working temperature."],
      },
      "uc-met-2b": {
        keyFacts: ["Solvay process makes Na₂CO₃ from brine, NH₃ and CO₂; CaCO₃ supplies the CO₂."],
        edgeCases: ["Na₂CO₃ solution is basic (hydrolysis of CO₃²⁻), not neutral as 'a salt' might suggest."],
        examAsked: ["CEE: 'Why is NH₃ recovered in Solvay's process?' (for reuse, lowering cost)", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Writing CO₂ as the final product instead of the intermediate NaHCO₃ that is calcined."],
      },
      "uc-met-3a": {
        keyFacts: ["Bleaching powder, Ca(OCl)Cl, is made by passing Cl₂ over slaked lime: Ca(OH)₂ + Cl₂ → Ca(OCl)Cl + H₂O."],
        edgeCases: ["It smells of chlorine because it slowly decomposes, releasing Cl₂ on standing."],
        examAsked: ["NEB: 'Write the reaction showing bleaching action of bleaching powder.'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Calling it CaCl₂: that is calcium chloride, a different, non-bleaching salt."],
      },
      "uc-met-3b": {
        keyFacts: ["Plaster of Paris has ½ H₂O per formula unit; gypsum has 2."],
        edgeCases: ["Heating gypsum above ~400 K gives dead burnt plaster that will not set."],
        examAsked: ["CEE: 'Why is Plaster of Paris stored in a moisture-proof container?'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Writing the formula as CaSO₄·H₂O instead of CaSO₄·½H₂O."],
      },
    },
  },

  "basic-concept-of-organic-chemistry": {
    unitFacts: [
      "Carbon is tetravalent and catenates, which (with functional groups) explains the millions of organic compounds.",
      "The functional group determines chemical properties; the hydrocarbon part mainly determines physical properties.",
    ],
    unitEdgeCases: [
      "Homologous members differ by CH₂ (14 u) yet are not isomers of each other: they belong to different molecular formulas.",
      "Bond-line structures hide all C and most H atoms: every vertex and line end is a carbon.",
    ],
    unitExamAsked: [
      "NEB: 'Why is the number of organic compounds so large?'",
      "CEE: 'Identify the functional group from a given IUPAC name.'",
    ],
    unitCommonMistakes: [
      "Assuming all C compounds are organic: CO, CO₂, carbonates and carbides are inorganic.",
      "Drawing bond-line structures with the H's still attached, which defeats the notation.",
    ],
    leaves: {
      "uc-org-1a": {
        keyFacts: ["Carbon forms four strong covalent bonds: no lone pairs to lose, so it neither donates nor accepts like N or O."],
        edgeCases: ["In carbocations carbon has only 3 bonds and is sp² hybridised, violating the 'tetravalent' picture only formally."],
        examAsked: ["NEB: 'Explain tetravalency with the example of methane.'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Writing C as C⁴⁺ or C⁴⁻: carbon shares electrons, it doesn't form simple ions in organic compounds."],
      },
      "uc-org-1b": {
        keyFacts: ["Catenation strength: C–C ≈ 348 kJ/mol, far stronger than Si–Si, which is why silicon chains are short."],
        edgeCases: ["Catenation allows rings and branches, not just straight chains: isomers of C₄H₁₀ are two."],
        examAsked: ["CEE: 'Why does carbon not catenate like nitrogen?'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Thinking catenation means only linear chains."],
      },
      "uc-org-2a": {
        keyFacts: ["IUPAC priority for the suffix: carboxylic acid > aldehyde > ketone > alcohol > amine."],
        edgeCases: ["A molecule with both –OH and –COOH is named as an acid with a hydroxy prefix, not an alcohol with an acid prefix."],
        examAsked: ["NEB: 'Name HO–CH₂–CH₂–COOH.' (3-hydroxypropanoic acid)", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Using the wrong suffix when several groups coexist."],
      },
      "uc-org-2b": {
        keyFacts: ["Amines are basic (lone pair on N); haloalkanes are electrophilic at carbon and undergo substitution/elimination."],
        edgeCases: ["Aniline's amine is far less basic than methylamine: the benzene ring delocalises the lone pair."],
        examAsked: ["CEE: 'Why is aniline less basic than ammonia?'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Thinking halogens are always prefixes: in haloalkanes they are part of the parent name."],
      },
      "uc-org-3a": {
        keyFacts: ["General formulas: alkane CₙH₂ₙ₊₂, alkene/cycloalkane CₙH₂ₙ, alkyne/diene CₙH₂ₙ₋₂."],
        edgeCases: ["An alkene and a cycloalkane share CₙH₂ₙ: they are isomers, distinguished by reaction not formula."],
        examAsked: ["NEB: 'Give the general formula of an alkyne and one example.'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Using CₙH₂ₙ for an alkyne: the double-BOND count changes by two H each time."],
      },
      "uc-org-3b": {
        keyFacts: ["Boiling point rises with chain length (more surface contact); solubility in water falls (hydrophobic tail grows)."],
        edgeCases: ["Branching lowers boiling point at identical molecular formula: less surface area, weaker van der Waals."],
        examAsked: ["CEE: 'Arrange hexane, 2-methylpentane and heptane by boiling point.'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Assuming more H → more soluble in water: it is usually the opposite for long chains."],
      },
    },
  },

  "environmental-issues": {
    unitFacts: [
      "Pollution effects are studied as source → effect → control; the global problems (greenhouse, ozone) are distinct from local ones (SO₂, PM, effluent).",
      "Ozone is protective in the stratosphere but a harmful pollutant at ground level.",
    ],
    unitEdgeCases: [
      "The greenhouse effect and ozone depletion are different mechanisms: one traps infrared, the other removes ultraviolet protection.",
      "CO is dangerous precisely because it binds haemoglobin ~200× more strongly than O₂ and is colourless and odourless.",
    ],
    unitExamAsked: [
      "NEB: 'Explain the greenhouse effect with a diagram.'",
      "CEE: 'How does a catalytic converter reduce pollution?'",
    ],
    unitCommonMistakes: [
      "Saying CFCs cause global warming *by* destroying ozone: the warming comes from CFCs as greenhouse gases, a separate role.",
      "Writing that high BOD means clean water: high BOD means high organic pollution.",
    ],
    leaves: {
      "uc-env-1a": {
        keyFacts: ["CO binds haemoglobin to form carboxyhaemoglobin, cutting oxygen transport; SO₂ is a precursor of acid rain."],
        edgeCases: ["CO is not an acid-rain precursor: it is a direct poison and a greenhouse precursor via oxidation to CO₂."],
        examAsked: ["NEB: 'Why is CO more dangerous than CO₂?'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Assuming CO is acidic: it is a neutral oxide."],
      },
      "uc-env-1b": {
        keyFacts: ["PM₂.₅ particles (< 2.5 µm) reach the alveoli; electrostatic precipitators charge and collect dust particles."],
        edgeCases: ["A precipitator works on particulates but NOT on gaseous pollutants: those need scrubbers or converters."],
        examAsked: ["CEE: 'Which device removes particulate matter from flue gas?'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Thinking a precipitator removes SO₂ and CO: it removes dust only."],
      },
      "uc-env-2a": {
        keyFacts: ["Eutrophication: nutrient enrichment → algal bloom → decay → O₂ depletion → fish death; BOD measures demand for O₂."],
        edgeCases: ["Phosphorus often limits in freshwater while nitrogen limits in marine systems: the limiting nutrient differs."],
        examAsked: ["NEB: 'Define BOD and explain its significance.'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Confusing BOD (biological oxygen demand) with COD (chemical oxygen demand)."],
      },
      "uc-env-2b": {
        keyFacts: ["The waste hierarchy: reduce > reuse > recycle > recover > dispose."],
        edgeCases: ["Biodegradable and non-biodegradable waste need different handling: plastics need recycling, not composting."],
        examAsked: ["CEE: 'List the 4 R's with one example each.'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Putting plastic bags in the compost: only biodegradable matter belongs there."],
      },
      "uc-env-3a": {
        keyFacts: ["Greenhouse gases absorb outgoing infrared and re-emit it, warming the surface; CO₂, CH₄, N₂O and water vapour are key."],
        edgeCases: ["Water vapour is the largest greenhouse gas by effect but feedback-controlled, unlike CO₂."],
        examAsked: ["NEB: 'What would Earth be like without greenhouse gases?' (≈ −18 °C average, frozen)", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Claiming the greenhouse effect is purely harmful: some warming is essential for life."],
      },
      "uc-env-3b": {
        keyFacts: ["CFCs break down in the stratosphere to Cl radicals; each Cl destroys thousands of O₃ molecules in a chain."],
        edgeCases: ["The Antarctic ozone hole is worst in spring because polar stratospheric clouds catalyse the release of Cl in winter."],
        examAsked: ["CEE: 'Why is the ozone hole seen over Antarctica?'", "CEE: apply this to one numerical or a labelled diagram, and state the condition under which it is valid."],
        commonMistakes: ["Thinking the ozone hole lets in infrared: it lets in UV, a different part of the spectrum from the greenhouse effect."],
      },
    },
  },
};
