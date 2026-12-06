// Biology — empty-tab fill data, part 2: Class 11 — floral diversity
// (classification, fungi→angiosperms, morphology, taxonomy, families).

export const TOPICS = {
  "life-classification": {
    exercises: [
      { id: "1", question: "Outline the major systems of biological classification.", steps: ["Artificial — few characters, e.g. habitat-based", "Natural — overall resemblance, many characters", "Phylogenetic — evolutionary relationships", "Two-kingdom → five-kingdom (Whittaker) → three-domain"], answer: "Classification evolved from artificial to phylogenetic systems." },
      { id: "2", question: "Explain the taxonomic hierarchy with an example.", steps: ["Kingdom → Division → Class → Order → Family → Genus → Species", "Work one organism (e.g. mango) through all ranks", "Binomial nomenclature — Genus + species"], answer: "A nested hierarchy from broad to specific, named binomially." },
    ],
    numericals: ["Hierarchy drill: write the full classification of two organisms from memory."],
    examNotes: ["Hierarchy questions want all ranks IN ORDER — memorise 'King David Came Over For Good Spaghetti'."],
    mcs: [
      { question: "The basic unit of classification is:", options: ["Genus", "Species", "Family", "Order"], answer: "B", explanation: "Smallest natural unit." },
      { question: "The five-kingdom system was proposed by:", options: ["Linnaeus", "Whittaker", "Haeckel", "Darwin"], answer: "B", explanation: "Whittaker, 1969." },
    ],
    specialNotes: ["Binomial nomenclature rules (italics, capital genus, lower species, Latinised) are examinable separately."],
    importantTasks: ["Write full classifications of mango and human side by side."],
    importantNotes: ["Systems: artificial → natural → phylogenetic; kingdoms grew 2→5.", "Hierarchy: Kingdom–Division–Class–Order–Family–Genus–Species."],
    confusion: ["❌ Species and genus are interchangeable ranks. ✅ Genus groups related species; species is the basic reproductive unit."],
    practice: ["Classify two organisms fully.", "Write five binomial names with correct formatting."],
    practiceQuestions: ["Question bank: hierarchy + systems + nomenclature rules."],
  },
  "fungi": {
    exercises: [
      { id: "1", question: "Describe the characteristic features of fungi.", steps: ["Eukaryotic, mostly multicellular hyphae forming mycelium", "Cell wall — chitin", "Nutrition — absorptive heterotrophs (saprophytic/parasitic)", "Reproduction — spores, sexual + asexual", "Storage — glycogen"], answer: "Absorptive heterotrophs with chitinous walls and spore-based reproduction." },
      { id: "2", question: "Outline the classes of fungi (Phycomycetes, Ascomycetes, Basidiomycetes, Deuteromycetes).", steps: ["Phycomycetes — coenocytic hyphae, zygospores (Mucor)", "Ascomycetes — ascus + ascospores (yeast)", "Basidiomycetes — basidium + basidiospores (mushroom)", "Deuteromycetes — imperfect, no sexual stage (Penicillium-like forms)"], answer: "Four classes keyed by their spore-bearing structures." },
    ],
    numericals: ["Class-matching drill: assign ten fungi to their classes with the keying feature."],
    examNotes: ["Class answers must name the diagnostic structure (ascus, basidium) — the structure is the mark."],
    mcs: [
      { question: "Fungal cell walls contain:", options: ["Cellulose", "Chitin", "Peptidoglycan", "Lignin"], answer: "B", explanation: "Nitrogenous polysaccharide." },
      { question: "Yeast belongs to:", options: ["Basidiomycetes", "Ascomycetes", "Phycomycetes", "Deuteromycetes"], answer: "B", explanation: "Ascus-forming." },
    ],
    specialNotes: ["Fungi were once placed with plants; the absorptive nutrition + chitin wall justify their separate kingdom."],
    importantTasks: ["Draw Mucor, yeast and mushroom sketches labelled with class-diagnostic features."],
    importantNotes: ["Fungi: chitin wall, absorptive nutrition, spore reproduction.", "Classes keyed by zygospore/ascus/basidium/imperfect state."],
    confusion: ["❌ Fungi are plants without chlorophyll. ✅ They are a separate kingdom — absorptive heterotrophs, not photosynthesizers."],
    practice: ["Key four fungi to their classes.", "Draw and label a mushroom's basidiocarp."],
    practiceQuestions: ["Question bank: features + classes + structure questions."],
  },
  "mucor-yeast": {
    exercises: [
      { id: "1", question: "Describe the structure and reproduction of Mucor.", steps: ["Coenocytic, branched mycelium; sporangia on sporangiophores", "Asexual — sporangiospores", "Sexual — conjugation between + and − strains → zygospore", "Habitat — decaying matter (bread mould)"], answer: "A coenocytic zygomycete reproducing by sporangiospores and zygospores." },
      { id: "2", question: "Describe the structure and reproduction of yeast.", steps: ["Unicellular, oval; budding asexual reproduction", "Sexual — ascospores in ascus (occasional)", "Fermentation — ethanol + CO2", "Industrial importance — baking, brewing"], answer: "A unicellular ascomycete budding asexually and fermenting sugars." },
    ],
    numericals: ["Reproduction drill: draw Mucor's zygospore formation in three steps."],
    examNotes: ["Pair answers: Mucor = coenocytic + sporangia; yeast = unicellular + budding — the contrast is the mark."],
    mcs: [
      { question: "Yeast reproduces mainly by:", options: ["Budding", "Conjugation", "Fragmentation", "Sporangiospores"], answer: "A", explanation: "Asexual outgrowth." },
      { question: "Mucor's sexual spore is the:", options: ["Ascospore", "Zygospore", "Basidiospore", "Conidium"], answer: "B", explanation: "Zygomycete character." },
    ],
    specialNotes: ["Fermentation equation (C6H12O6 → 2 C2H5OH + 2 CO2) is worth writing in industry answers."],
    importantNotes: ["Mucor: coenocytic mycelium, sporangiospores, zygospores.", "Yeast: budding, ascospores, fermentation value."],
    confusion: ["❌ Yeast is multicellular like other fungi. ✅ It is unicellular — a distinctive ascomycete form."],
    practice: ["Draw Mucor and yeast side by side.", "Write the fermentation equation and one use."],
    practiceQuestions: ["Question bank: structure + reproduction + industry."],
  },
  "mushroom": {
    exercises: [
      { id: "1", question: "Describe the structure of a mushroom and distinguish poisonous from edible ones.", steps: ["Basidiocarp — cap (pileus), gills, stalk (stipe), annulus, volva", "Gills bear basidia → basidiospores", "Poisonous signs — volva/annulus, bright colours, white gills (Amanita)", "Cultivation — compost, spawn, humidity"], answer: "A basidiomycete fruiting body; identification features separate toxic from edible species." },
    ],
    numericals: ["Label drill: draw a mushroom with six labelled parts."],
    examNotes: ["Never advise eating wild mushrooms — safety framing is expected in answers."],
    mcs: [
      { question: "Spores are produced on the mushroom's:", options: ["Stipe", "Gills", "Cap surface", "Volva"], answer: "B", explanation: "Basidia line the gills." },
      { question: "The death-cap mushroom belongs to:", options: ["Agaricus", "Amanita", "Mucor", "Penicillium"], answer: "B", explanation: "Deadly Amanita group." },
    ],
    specialNotes: ["Economic importance: food protein, composting, mycorrhizae, antibiotics research — four solid points."],
    importantNotes: ["Mushroom structure: pileus, gills, stipe, annulus, volva.", "Basidiospores form on gills; Amanita species are deadly."],
    confusion: ["❌ Cooking removes mushroom toxins. ✅ Many amanitins are heat-stable — cooking does not detoxify."],
    practice: ["Draw and label a mushroom.", "Write four safety rules for mushroom identification."],
    practiceQuestions: ["Question bank: structure + identification + economic importance."],
  },
  "lichen": {
    exercises: [
      { id: "1", question: "Describe lichens and their economic importance.", steps: ["Symbiosis — alga (photosynthesis) + fungus (anchor, absorption)", "Types — crustose, foliose, fruticose", "Indicators — air-pollution sensitivity", "Uses — food, dyes, medicines (usnic acid), perfume fixatives"], answer: "An alga–fungus symbiosis used as pollution indicators and sources of dyes and drugs." },
    ],
    numericals: ["Type-matching drill: sketch the three lichen growth forms."],
    examNotes: ["State both partners' roles — one-partner answers miss the symbiosis mark."],
    mcs: [
      { question: "In a lichen, the alga provides:", options: ["Anchor", "Photosynthate", "Water storage", "Spores"], answer: "B", explanation: "Food from photosynthesis." },
      { question: "Lichens are sensitive to:", options: ["Wind", "Air pollution (SO2)", "Gravity", "Noise"], answer: "B", explanation: "Sulphur-dioxide indicators." },
    ],
    specialNotes: ["Crustose/foliose/fruticose mnemonic: crust flat, folio leaf-like, frutic branched."],
    importantNotes: ["Lichen = alga + fungus mutualism; three growth forms.", "Pollution bioindicators and economic uses."],
    confusion: ["❌ Lichens are single organisms. ✅ They are composite symbioses of two kingdoms."],
    practice: ["Name the two partners' roles in one sentence each.", "Sketch the three growth forms."],
    practiceQuestions: ["Question bank: symbiosis + types + importance."],
  },
  "algae": {
    exercises: [
      { id: "1", question: "Describe the characteristic features of green, brown and red algae.", steps: ["Chlorophyta — chlorophyll a/b, starch, green; Chlamydomonas, Spirogyra", "Phaeophyta — fucoxanthin, brown; laminarin; Sargassum, Fucus", "Rhodophyta — phycoerythrin, red; agar, carrageen; Polysiphonia", "Habitats — mostly aquatic"], answer: "Three algal groups keyed by pigments, stored food and examples." },
      { id: "2", question: "Describe the structure and reproduction of Chlamydomonas and Spirogyra.", steps: ["Chlamydomonas — unicellular, biflagellate, cup chloroplast; isogamous reproduction", "Spirogyra — filamentous, spiral chloroplasts; conjugation tube, zygospore", "Habitat — freshwater"], answer: "Two green-algae models: flagellate unicell and conjugating filament." },
    ],
    numericals: ["Pigment-table drill: complete a pigment–colour–food-store–example table for the three groups."],
    examNotes: ["Algal classification answers live on the pigment table — memorise pigment + stored food + one example per group."],
    mcs: [
      { question: "Agar is obtained from:", options: ["Brown algae", "Red algae", "Green algae", "Fungi"], answer: "B", explanation: "Rhodophyta cell walls." },
      { question: "Spirogyra reproduces sexually by:", options: ["Budding", "Conjugation", "Fragmentation only", "Zoospores"], answer: "B", explanation: "Filament-to-filament tube." },
    ],
    specialNotes: ["Algae are thallophytes — no true roots, stems, leaves; state this in classification answers."],
    importantNotes: ["Algal groups keyed by pigments: chlorophyll, fucoxanthin, phycoerythrin.", "Chlamydomonas (motile, isogamy) and Spirogyra (conjugation) are the study models."],
    confusion: ["❌ All algae are green. ✅ Pigments differ — brown and red algae carry accessory pigments masking chlorophyll."],
    practice: ["Complete the pigment table from memory.", "Draw Chlamydomonas and Spirogyra labelled."],
    practiceQuestions: ["Question bank: pigment table + two species' reproduction."],
  },
  "bryophytes": {
    exercises: [
      { id: "1", question: "Describe the characteristic features of bryophytes.", steps: ["Amphibians of the plant kingdom — need water for fertilisation", "Dominant gametophyte; sporophyte dependent", "No true vascular tissue — non-vascular", "Rhizoids instead of roots", "Groups — liverworts, hornworts, mosses"], answer: "Non-vascular land plants with dominant gametophytes needing water to reproduce." },
      { id: "2", question: "Outline the structure and reproduction of Funaria (moss).", steps: ["Leafy gametophyte with rhizoids; protonema stage", "Antheridia and archegonia on same plant", "Water-mediated fertilisation", "Sporophyte — capsule, operculum, peristome; spores"], answer: "A moss life cycle alternating dependent sporophyte with leafy gametophyte." },
    ],
    numericals: ["Life-cycle ordering drill: sequence ten bryophyte life-cycle events."],
    examNotes: ["'Amphibians of the plant kingdom' justification (water for fertilisation) is the classic short answer."],
    mcs: [
      { question: "The dominant phase in bryophytes is:", options: ["Sporophyte", "Gametophyte", "Both equal", "Zygote"], answer: "B", explanation: "Free-living gametophyte." },
      { question: "Bryophyte anchoring organs are:", options: ["Roots", "Rhizoids", "Tap roots", "Adventitious roots"], answer: "B", explanation: "Hair-like absorbers." },
    ],
    specialNotes: ["Bryophyte economic roles: peat (Sphagnum), soil formation, bioindicators — four quick points."],
    importantNotes: ["Bryophytes: non-vascular, gametophyte-dominant, water-dependent fertilisation.", "Funaria lifecycle: protonema → gametophyte → dependent sporophyte."],
    confusion: ["❌ Bryophytes have vascular tissue. ✅ They lack xylem/phloem — that limit explains their small size."],
    practice: ["Draw Funaria's life cycle in a cycle diagram.", "List four bryophyte features with one economic use."],
    practiceQuestions: ["Question bank: features + life cycle + economic roles."],
  },
  "pteridophytes": {
    exercises: [
      { id: "1", question: "Describe the characteristic features of pteridophytes.", steps: ["First vascular plants — xylem + phloem present", "Dominant sporophyte; independent small gametophyte (prothallus)", "Spores in sporangia/sori; homosporous or heterosporous", "Seedless — need water for fertilisation", "Examples: ferns (Pteris, Dryopteris), Equisetum"], answer: "Vascular, seedless plants with dominant sporophytes and water-dependent fertilisation." },
      { id: "2", question: "Outline the life cycle of a fern.", steps: ["Sporophyte — roots, rhizome, fronds with sori", "Meiosis in sporangia → spores", "Prothallus (gametophyte) bears antheridia/archegonia", "Water-mediated fertilisation → zygote → new sporophyte"], answer: "Alternation with both phases independent — the fern model." },
    ],
    numericals: ["Life-cycle drill: sequence ten fern life-cycle events."],
    examNotes: ["Compare bryophytes vs pteridophytes: vascular tissue, dominant phase, plant size — a three-row table wins."],
    mcs: [
      { question: "Pteridophytes are the first plants with:", options: ["Seeds", "Vascular tissue", "Flowers", "Fruits"], answer: "B", explanation: "Xylem and phloem debut." },
      { question: "The fern gametophyte is called:", options: ["Protonema", "Prothallus", "Sorus", "Rhizome"], answer: "B", explanation: "Small photosynthetic thallus." },
    ],
    specialNotes: ["Sori on frond undersides are fern identification marks — mention them in structure answers."],
    importantNotes: ["Pteridophytes: vascular, seedless, sporophyte-dominant.", "Fern lifecycle: spores → prothallus → fertilised zygote → sporophyte."],
    confusion: ["❌ Ferns produce seeds. ✅ They produce spores in sori — seeds arrive only with gymnosperms."],
    practice: ["Draw the fern life-cycle diagram.", "Write a bryophyte-vs-pteridophyte table."],
    practiceQuestions: ["Question bank: features + life cycle + comparison."],
  },
  "gymnosperms": {
    exercises: [
      { id: "1", question: "Describe the characteristic features of gymnosperms.", steps: ["Naked seeds — not enclosed in ovary/fruit", "Vascular tissue with tracheids; cambium in woody forms", "Dominant sporophyte; heterosporous — micro/megaspores", "Pollination without water; pollen tube", "Examples: Pinus, Cycas, Ginkgo"], answer: "Seed plants with exposed seeds, wind pollination and dominant sporophytes." },
      { id: "2", question: "Outline the structure and reproduction of Pinus.", steps: ["Needle leaves in fascicles; male and female cones", "Microsporangia → pollen grains (winged)", "Ovules naked on megasporophylls", "Pollination + pollen tube → zygote → naked seed"], answer: "A conifer lifecycle: cones, winged pollen, naked seeds." },
    ],
    numericals: ["Comparison drill: fern vs gymnosperm — seeds, pollination, gametophyte size."],
    examNotes: ["'Naked seed' is the definitional core — explain it (no ovary wall) not just say it."],
    mcs: [
      { question: "Gymnosperm seeds are naked because:", options: ["No integument", "Ovules not enclosed in an ovary", "Wind exposure", "Small size"], answer: "B", explanation: "No fruit formation." },
      { question: "Pinus pollen grains are:", options: ["Winged", "Spherical and heavy", "Non-motile only in water", "Motile"], answer: "A", explanation: "Wind dispersal wings." },
    ],
    specialNotes: ["Economic roles: timber, resin, paper — one line each in importance answers."],
    importantNotes: ["Gymnosperms: naked seeds, vascular, heterosporous, water-free pollination.", "Pinus: needle fascicles, cones, winged pollen."],
    confusion: ["❌ Gymnosperms bear flowers. ✅ They bear cones — flowers and fruits are angiosperm novelties."],
    practice: ["Draw a Pinus cone pair (male + female) labelled.", "Write a fern-vs-gymnosperm table."],
    practiceQuestions: ["Question bank: features + Pinus reproduction + economy."],
  },
  "angiosperm-morphology": {
    exercises: [
      { id: "1", question: "Describe the morphology of root, stem and leaf with modifications.", steps: ["Root — tap/adventitious; storage, prop, pneumatophores", "Stem — nodes/internodes; runner, tuber, tendril, thorn", "Leaf — lamina, midrib; tendril, spine, succulent modifications", "Link each modification to function"], answer: "Three vegetative organs with function-linked modifications." },
      { id: "2", question: "Describe inflorescence, flower and fruit types.", steps: ["Inflorescence — racemose vs cymose (examples: raceme, spike, panicle)", "Flower parts — calyx, corolla, androecium, gynoecium; symmetry types", "Fruits — simple, aggregate, composite with examples", "Pollination types briefly"], answer: "Reproductive morphology from bud to fruit." },
    ],
    numericals: ["Modification-matching drill: match ten plant parts to their modification type and function."],
    examNotes: ["Morphology answers are diagram-friendly — a labelled leaf or flower sketch raises marks sharply."],
    mcs: [
      { question: "The tendril of pea is a modification of:", options: ["Root", "Leaf", "Stipule", "Flower"], answer: "B", explanation: "Leaflet-derived support organ." },
      { question: "A pneumatophore is found in:", options: ["Mango", "Rhizophora", "Wheat", "Pea"], answer: "B", explanation: "Mangrove breathing root." },
    ],
    specialNotes: ["Learn three modifications per organ with the plant name — examiners ask name + example + function."],
    importantNotes: ["Vegetative morphology: root, stem, leaf and their modifications.", "Reproductive morphology: inflorescence → flower → fruit."],
    confusion: ["❌ Thorns and tendrils are both stem modifications. ✅ Pea tendrils are leaf modifications; grape tendrils are stem — check the source organ."],
    practice: ["Draw a typical flower labelled with all four whorls.", "List five modifications with examples."],
    practiceQuestions: ["Question bank: modifications + flower parts + fruit types."],
  },
  "taxonomy": {
    exercises: [
      { id: "1", question: "Define taxonomy and explain the taxonomic hierarchy.", steps: ["Taxonomy — science of naming, describing and classifying", "Hierarchy — Kingdom to Species ranks", "Taxon concept — each rank a group", "Binomial nomenclature (Linnaeus)"], answer: "Taxonomy orders biodiversity through ranked categories and binomial names." },
      { id: "2", question: "Compare artificial, natural and phylogenetic classification systems.", steps: ["Artificial — one/two characters (habit, uses)", "Natural — overall morphology, many characters", "Phylogenetic — evolutionary descent", "Modern — cladistics, molecular data"], answer: "Systems progress from few-character convenience to evolutionary truth." },
    ],
    numericals: ["Hierarchy drill: classify mango and mustard through all ranks."],
    examNotes: ["System comparison answers need criterion (which characters used) — the criterion distinguishes them."],
    mcs: [
      { question: "Binomial nomenclature was established by:", options: ["Darwin", "Linnaeus", "Whittaker", "Mendel"], answer: "B", explanation: "Species Plantarum, 1753." },
      { question: "Phylogenetic classification reflects:", options: ["Habitat", "Evolutionary relationships", "Leaf shape", "Size"], answer: "B", explanation: "Common descent." },
    ],
    specialNotes: ["Herbarium, museum, botanical garden and keys are taxonomic tools — one function each is a regular short question."],
    importantNotes: ["Taxonomy = naming + classifying + hierarchy.", "Systems: artificial, natural, phylogenetic — differing in characters used."],
    confusion: ["❌ Classification and identification are the same. ✅ Classification groups; identification matches an unknown to a group using keys."],
    practice: ["Write the mango hierarchy from memory.", "Use a dichotomous key on five leaves."],
    practiceQuestions: ["Question bank: hierarchy + systems + tools."],
  },
  "angiosperm-families": {
    exercises: [
      { id: "1", question: "Give the diagnostic features of Brassicaceae, Fabaceae, Solanaceae and Liliaceae.", steps: ["Brassicaceae — cruciform corolla, tetradynamous stamens; mustard", "Fabaceae — papilionaceous corolla, diadelphous stamens, pod; pea", "Solanaceae — five-merous, epipetalous stamens, berry capsule; tomato", "Liliaceae — perianth 6, trilocular ovary; onion/lily"], answer: "Four families keyed by floral formulae and signature features." },
      { id: "2", question: "State the economic importance of each family.", steps: ["Brassicaceae — oil (mustard), vegetables", "Fabaceae — pulses, nitrogen fixation", "Solanaceae — food (tomato, potato), narcotics (tobacco)", "Liliaceae — food (onion, garlic), medicine, ornamentals"], answer: "Family-wise economic products with examples." },
    ],
    numericals: ["Floral-formula drill: write and interpret the four families' formulae."],
    examNotes: ["Family answers need: floral formula + diagnostic feature + one economic example — the triple."],
    mcs: [
      { question: "Papilionaceous corolla is characteristic of:", options: ["Fabaceae", "Solanaceae", "Brassicaceae", "Liliaceae"], answer: "A", explanation: "Pea-family flower." },
      { question: "Mustard belongs to:", options: ["Brassicaceae", "Fabaceae", "Liliaceae", "Solanaceae"], answer: "A", explanation: "Cruciferae." },
    ],
    specialNotes: ["Practise writing floral formulae and diagrams of the four families — a recurring long question."],
    importantNotes: ["Four families with signature floral features and economic plants.", "Floral formula is the identification key."],
    confusion: ["❌ All four families have the same flower plan. ✅ Each has a distinct corolla/stamen arrangement — keying depends on it."],
    practice: ["Write the four floral formulae from memory.", "List three economic plants per family."],
    practiceQuestions: ["Question bank: diagnostics + formulae + economy."],
  },
};
