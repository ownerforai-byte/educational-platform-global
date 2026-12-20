/**
 * Interactive lab specs — Biology, NEB Class 11, part C.
 *
 * Field work, microscopy fundamentals, lowly plant structures, museum
 * specimens and the frog digestive dissection. Slugs match
 * `experimentSlug()` from `@/lib/practical-syllabus`.
 */

import type { PracticalLabSpec } from "../types";

export const BIOLOGY_CLASS11_LABS_C: PracticalLabSpec[] = [
  {
    mode: "observation",
    slug: "analysis-of-a-soil-sample-texture-moisture-ph-and-water-holding-capacity",
    title: "Soil sample — texture, moisture, pH and water-holding record",
    goal: "Record the four standard field analyses of a soil sample and classify its texture.",
    instrument: "Soil sample, jar, pH paper or universal indicator, balance, funnel, filter paper, water",
    columns: [
      { key: "test", label: "Test", placeholder: "Texture (jar sedimentation)", wide: true },
      { key: "observation", label: "Observation", placeholder: "three distinct layers", wide: true },
      { key: "inference", label: "Inference", placeholder: "loam: 40% sand, 40% silt, 20% clay", wide: true },
    ],
    sample: [
      { test: "Texture by jar sedimentation", observation: "", inference: "" },
      { test: "Moisture content (oven/air-dry weight loss)", observation: "", inference: "" },
      { test: "pH of soil solution", observation: "", inference: "" },
      { test: "Water-holding capacity", observation: "", inference: "" },
    ],
    expected: [
      { key: "Texture by jar sedimentation", label: "soil shaken in water settles in layers — sand at the bottom (coarsest, fastest), silt above it, clay at the top; layer proportions give the textural class (sand, loamy sand, loam, clay loam, clay)." },
      { key: "Moisture content (oven/air-dry weight loss)", label: "the sample loses weight on drying; moisture % = (wet weight − dry weight) / dry weight × 100." },
      { key: "pH of soil solution", label: "a neutral soil gives pH ≈ 6.5–7.5; most NEB crop soils are mildly acidic (pH 5.5–6.5). pH paper colour is compared with the chart." },
      { key: "Water-holding capacity", label: "clay retains the most water after drainage, loam an intermediate amount, sand the least — matching the sedimentation result." },
    ],
    prompts: [
      "Texture class named from the jar-layer proportions.",
      "Moisture percentage calculated and shown.",
      "pH value recorded with the indicator colour used.",
      "One agricultural recommendation written for the classified soil (e.g. liming for acidic soil).",
    ],
    tips: [
      "Shake the jar thoroughly and let it settle undisturbed for at least 24 hours before reading the layers.",
      "For pH, use distilled water with the soil — tap water shifts the reading.",
    ],
  },

  {
    mode: "observation",
    slug: "quadrat-method-plant-population-density-and-frequency",
    title: "Quadrat method — plant population density and frequency",
    goal: "Estimate the density and frequency of a plant species using random quadrats.",
    instrument: "Metre string, 1 m × 1 m quadrat (or frame), tape measure, marking pins",
    columns: [
      { key: "quadrat", label: "Quadrat no.", placeholder: "Q1" },
      { key: "count", label: "Individuals counted", placeholder: "12" },
      { key: "species", label: "Species present (yes/no per species)", placeholder: "yes / no" },
    ],
    sample: [
      { quadrat: "Q1", count: "", species: "" },
      { quadrat: "Q2", count: "", species: "" },
      { quadrat: "Q3", count: "", species: "" },
      { quadrat: "Q4", count: "", species: "" },
      { quadrat: "Q5", count: "", species: "" },
    ],
    expected: [
      { key: "Density", label: "density = total individuals counted / total quadrat area sampled; e.g. 60 plants in 5 one-m² quadrats = 12 plants per m²." },
      { key: "Frequency", label: "frequency = (number of quadrats in which the species occurs / total quadrats) × 100; a species in 4 of 5 quadrats has 80% frequency." },
      { key: "Randomisation", label: "quadrat positions chosen by random coordinates (two random numbers as x and y), never by eye — biased placement invalidates the estimate." },
    ],
    prompts: [
      "At least five quadrats placed by random coordinates.",
      "Density (plants per m²) and frequency (%) both calculated.",
      "One limitation of the method written (e.g. clumped distribution or edge individuals).",
    ],
    tips: [
      "Count a plant only once: decide in advance whether a plant on the quadrat boundary counts (e.g. only top-right edges).",
      "The method suits sessile organisms — plants and slow animals — not mobile ones.",
    ],
  },

  {
    mode: "observation",
    slug: "study-of-the-parts-of-a-compound-microscope-and-its-handling",
    title: "Compound microscope — parts and handling record",
    goal: "Identify every part of the compound microscope and demonstrate correct handling.",
    instrument: "Compound microscope, slide, cover slip, lens paper",
    columns: [
      { key: "part", label: "Part", placeholder: "Mechanical / optical" },
      { key: "function", label: "Function", placeholder: "magnifies the image", wide: true },
    ],
    sample: [
      { part: "Eyepiece (ocular)", function: "" },
      { part: "Objective lenses (4×, 10×, 40×, 100×)", function: "" },
      { part: "Body tube", function: "" },
      { part: "Coarse adjustment", function: "" },
      { part: "Fine adjustment", function: "" },
      { part: "Mechanical stage", function: "" },
      { part: "Diaphragm / condenser", function: "" },
      { part: "Mirror / illuminator", function: "" },
      { part: "Base and arm", function: "" },
    ],
    expected: [
      { key: "Eyepiece (ocular)", label: "usually ×10; total magnification = eyepiece × objective (e.g. 10 × 40 = 400×)." },
      { key: "Objective lenses", label: "the main magnifying lenses; the 100× oil-immersion lens requires immersion oil and is used only with care." },
      { key: "Coarse adjustment", label: "large rapid movement of the stage/body tube for initial focusing — used only with low power." },
      { key: "Fine adjustment", label: "small precise movement for sharp focus at high magnification." },
      { key: "Diaphragm / condenser", label: "controls the amount and cone of light reaching the specimen; adjust with magnification." },
    ],
    prompts: [
      "All nine labelled parts drawn or listed with functions.",
      "Carrying procedure written: support the arm with one hand and the base with the other.",
      "Focusing order written: low power first with coarse adjustment, then switch to high power with fine adjustment only.",
    ],
    tips: [
      "Never use the coarse adjustment with the high-power or oil-immersion objective — the lens can crush the slide.",
      "Clean optics only with lens paper; tissue fibre scratches coatings.",
    ],
  },

  {
    mode: "observation",
    slug: "study-of-the-vegetative-and-reproductive-structure-of-spirogyra",
    title: "Spirogyra — filament structure record",
    goal: "Record the vegetative and reproductive structures of the unbranched algal filament.",
    instrument: "Spirogyra culture, microscope, slides, iodine",
    columns: [
      { key: "structure", label: "Structure", placeholder: "vegetative filament" },
      { key: "features", label: "Features observed", placeholder: "spiral chloroplast with pyrenoids", wide: true },
      { key: "reproduction", label: "Mode of reproduction", placeholder: "fragmentation" },
    ],
    sample: [
      { structure: "Vegetative filament (trichome)", features: "", reproduction: "" },
      { structure: "Chloroplast", features: "", reproduction: "" },
      { structure: "Nucleus", features: "", reproduction: "" },
      { structure: "Conjugation — scalariform", features: "", reproduction: "" },
      { structure: "Zygospore", features: "", reproduction: "" },
    ],
    expected: [
      { key: "Vegetative filament (trichome)", label: "unbranched filaments of rectangular cells joined end to end; a large central vacuole pushes the cytoplasm to the periphery." },
      { key: "Chloroplast", label: "one to several ribbon-shaped chloroplasts arranged as an open spiral; pyrenoids (protein bodies) sit along it — the diagnostic character of Spirogyra." },
      { key: "Conjugation — scalariform", label: "two adjacent filaments form conjugation tubes through the walls; the contents of one cell (amoeboid gamete) move across as the female gamete — ladder-like (scalariform) conjugation." },
      { key: "Zygospore", label: "the fused gametes secrete a thick, reddish-brown resistant wall and become a zygospore; it remains dormant and germinates by meiosis producing a new filament." },
    ],
    prompts: [
      "Labelled drawing of a filament showing cell wall, spiral chloroplast, pyrenoid, nucleus and vacuole.",
      "Both asexual (fragmentation) and sexual (conjugation) routes written.",
      "Zygospore drawn with its thick wall.",
    ],
    tips: [
      "Spirogyra floats in mats — pick a filament with a dropper and mount in pond water.",
      "Iodine darkens the contents and makes the pyrenoids easier to see.",
    ],
  },

  {
    mode: "observation",
    slug: "study-of-the-vegetative-and-reproductive-structure-of-mucor-rhizopus",
    title: "Mucor / Rhizopus — bread-mould structure record",
    goal: "Record the vegetative and reproductive structures of a coenocytic mould.",
    instrument: "Bread mould culture (Rhizopus / Mucor), microscope, slides, lactophenol cotton blue",
    columns: [
      { key: "structure", label: "Structure", placeholder: "stolon / rhizoid" },
      { key: "features", label: "Features observed", placeholder: "colour, septation, branching", wide: true },
      { key: "function", label: "Function", placeholder: "anchorage and absorption" },
    ],
    sample: [
      { structure: "Thallus (hyphae)", features: "", function: "" },
      { structure: "Stolon", features: "", function: "" },
      { structure: "Rhizoid", features: "", function: "" },
      { structure: "Sporangiophore", features: "", function: "" },
      { structure: "Sporangium with spores", features: "", function: "" },
      { structure: "Zygospore (conjugation)", features: "", function: "" },
    ],
    expected: [
      { key: "Thallus (hyphae)", label: "branched, colourless, aseptate (coenocytic) hyphae — many nuclei in a continuous cytoplasm; the vegetative body." },
      { key: "Stolon", label: "horizontal arching hyphae that run over the substratum connecting groups of rhizoids." },
      { key: "Rhizoid", label: "root-like branched structures that anchor the mycelium and absorb nutrients; in Rhizopus they sit opposite the sporangiophore." },
      { key: "Sporangium with spores", label: "a spherical sporangium on an erect sporangiophore bears countless small black non-motile spores (sporangiospores) produced by mitosis." },
      { key: "Zygospore (conjugation)", label: "two opposing hyphae (+ and − strains) form gametangia that fuse (copulation) into a dark thick-walled zygospore — the resistant sexual stage." },
    ],
    prompts: [
      "Labelled drawing showing stolon, rhizoid, sporangiophore and sporangium in their correct relative positions.",
      "Asexual route (sporangiospores) and sexual route (zygospore) written in order.",
      "One line on why the mould appears black (mass of mature spores).",
    ],
    tips: [
      "Stain with lactophenol cotton blue: the walls and nuclei stand out against the background.",
      "Do not breathe in the dry spores — prepare mounts with a drop of stain, not dry powder.",
    ],
  },

  {
    mode: "observation",
    slug: "study-of-permanent-tissue-slides-parenchyma-to-xylem-and-phloem",
    title: "Permanent tissue slides — parenchyma, collenchyma, xylem, phloem",
    goal: "Identify the four simple permanent tissues and compare their cell characters.",
    instrument: "Permanent slides: parenchyma, collenchyma, xylem (tracheary elements), phloem (sieve tubes)",
    columns: [
      { key: "tissue", label: "Tissue", placeholder: "xylem" },
      { key: "cells", label: "Cell characters", placeholder: "dead, lignified walls", wide: true },
      { key: "function", label: "Function", placeholder: "water conduction" },
    ],
    sample: [
      { tissue: "Parenchyma", cells: "", function: "" },
      { tissue: "Collenchyma", cells: "", function: "" },
      { tissue: "Xylem (tracheids & vessels)", cells: "", function: "" },
      { tissue: "Phloem (sieve tubes & companion cells)", cells: "", function: "" },
    ],
    expected: [
      { key: "Parenchyma", label: "living, thin-walled, roughly isodiametric cells with intercellular spaces; stores food and performs photosynthesis (chlorenchyma)." },
      { key: "Collenchyma", label: "living cells with unevenly thickened corners (cellulose–pectin); gives flexible mechanical support to young stems and petioles." },
      { key: "Xylem (tracheids & vessels)", label: "dead at maturity, lignified walls, no protoplast; tracheids are elongated with pits, vessels are continuous tubes — both conduct water and minerals." },
      { key: "Phloem (sieve tubes & companion cells)", label: "living sieve-tube elements with sieve plates, no nucleus at maturity, supported by companion cells; translocates food." },
    ],
    prompts: [
      "Living vs dead status written for each of the four tissues.",
      "One labelled drawing per tissue with cell-wall thickening shown.",
      "Xylem and phloem distinguished on wall chemistry (lignin vs cellulose) and cell state.",
    ],
    tips: [
      "Stained xylem shows lignin as red (safranin); look for pits and spiral/annular thickenings.",
      "Phloem sieve plates are easiest to see in a stem cross-section, not a root.",
    ],
  },

  {
    mode: "observation",
    slug: "study-of-types-of-inflorescence",
    title: "Inflorescence types — racemose and cymose record",
    goal: "Classify collected inflorescences as racemose or cymose with their sub-types.",
    instrument: "Fresh inflorescences (mustard, gram, sunflower, cauliflower, jasmine, Colocasia…), hand lens",
    columns: [
      { key: "type", label: "Type", placeholder: "racemose — raceme" },
      { key: "example", label: "Specimen examined", placeholder: "mustard (Brassica)" },
      { key: "features", label: "Defining features seen", placeholder: "acropetal, younger flowers at top" },
    ],
    sample: [
      { type: "Raceme", example: "", features: "" },
      { type: "Corymb / umbel / capitulum / spike / spadix (racemose)", example: "", features: "" },
      { type: "Monochasial / dichasial / polyschasia cyme", example: "", features: "" },
      { type: "Special forms — cyathium / verticillaster / hypanthodium", example: "", features: "" },
    ],
    expected: [
      { key: "Raceme", label: "elongated main axis with pedicellate flowers opening acropetally — the oldest flowers are at the base (mustard, gram, radish)." },
      { key: "Corymb / umbel / capitulum / spike / spadix (racemose)", label: "corymb: lower pedicels longer so all flowers reach one level; umbel: pedicels from one point (Neem); capitulum: flattened receptacle with florets (sunflower); spike: sessile flowers on a thick axis; spadix: fleshy spathe around a spike (Colocasia, Arum)." },
      { key: "Monochasial / dichasial / polyschasia cyme", label: "cyme: the tip flower opens first and the axis ends in a flower, growth continuing by lateral branches — determinate; monochasial (one lateral, e.g. Cassia), dichasial (two laterals), polyschasia (many laterals, e.g. Solanum)." },
      { key: "Special forms — cyathium / verticillaster / hypanthodium", label: "cyathium: cup-shaped false single flower (Euphorbia); verticillaster: opposite cymes in leaf axils (Ocimum); hypanthodium: flask-shaped receptacle with internal flowers (Banyan, Peepal, Fig)." },
    ],
    prompts: [
      "At least one racemose and one cymose specimen collected and identified.",
      "Acropetal vs basipetal (centrifugal vs centripetal) opening written as the key difference.",
      "One special inflorescence drawn with its modified structure (spathe or hypanthodium).",
    ],
    tips: [
      "The single question that settles every case: does the main axis end in a flower (cymose) or keep growing (racemose)?",
      "Collect flowers at the same stage — an over-mature capitulum hides the individual florets.",
    ],
  },

  {
    mode: "observation",
    slug: "collection-and-identification-of-mushrooms-edible-vs-poisonous",
    title: "Mushrooms — edible vs poisonous identification record",
    goal: "Collect local mushrooms and separate them by the safety characters used in the field.",
    instrument: "Paper bag (not plastic), knife, hand lens, field guide, notebook",
    columns: [
      { key: "specimen", label: "Specimen", placeholder: "Agaricus sp." },
      { key: "characters", label: "Key characters (cap, gills, ring, volva, colour)", placeholder: "free pink gills, ring present", wide: true },
      { key: "verdict", label: "Edible / Inedible / Poisonous", placeholder: "edible (caution)" },
    ],
    sample: [
      { specimen: "", characters: "", verdict: "" },
      { specimen: "", characters: "", verdict: "" },
      { specimen: "", characters: "", verdict: "" },
      { specimen: "", characters: "", verdict: "" },
    ],
    expected: [
      { key: "Cap and gills", label: "gill attachment, colour and spacing are primary identifiers; free pink-to-brown gills suggest Agaricus, white gills with a volva demand extreme caution (Amanita)." },
      { key: "Ring and volva", label: "a skirt-like ring on the stalk and a sac-like volva at the base are danger characters of deadly Amanita species — never eat a mushroom showing both." },
      { key: "Flesh and spore print", label: "white flesh that does not change colour, and a white spore print, are safer signs; red markings and a volva are warning signs." },
    ],
    prompts: [
      "At least four specimens collected, photographed or drawn, with gill/ring/volva noted.",
      "Each specimen classified edible, inedible or poisonous with the reason written.",
      "A safety rule stated: no wild mushroom is eaten unless identified by an expert.",
    ],
    tips: [
      "Collect into a paper bag: plastic makes specimens slimy and hides characters.",
      "Never taste-test a mushroom; the identification record is the only output.",
    ],
  },

  {
    mode: "observation",
    slug: "study-of-museum-specimens-marchantia-and-fern",
    title: "Museum specimens — Marchantia and fern record",
    goal: "Record the alternation of generations in the museum specimens of Marchantia and a fern.",
    instrument: "Museum specimens: Marchantia thallus, fern frond (with sori), microscope, hand lens",
    columns: [
      { key: "specimen", label: "Specimen / part", placeholder: "Marchantia — archegoniophore" },
      { key: "generation", label: "Generation", placeholder: "gametophyte / sporophyte" },
      { key: "features", label: "Features observed", placeholder: "umbrella-shaped, air pores", wide: true },
    ],
    sample: [
      { specimen: "Marchantia — thallus", generation: "", features: "" },
      { specimen: "Marchantia — archegoniophore / antheridiophore", generation: "", features: "" },
      { specimen: "Marchantia — gemma cups", generation: "", features: "" },
      { specimen: "Fern — prothallus (if shown)", generation: "", features: "" },
      { specimen: "Fern — frond with sori", generation: "", features: "" },
    ],
    expected: [
      { key: "Marchantia — thallus", label: "[gametophyte] flat, dichotomously branched ribbon-like thallus with air pores, ventral scales and rhizoids — the dominant, photosynthetic generation in bryophytes and pteridophytes alike." },
      { key: "Marchantia — archegoniophore / antheridiophore", label: "[gametophyte] umbrella-shaped stalked receptacles bearing archegonia (female, finger-like underneath) or antheridia (male) — dioicous condition." },
      { key: "Marchantia — gemma cups", label: "[gametophyte] saucer-like cups on the thallus top holding gemmae — lens-shaped multiclonal buds for asexual reproduction by dispersal." },
      { key: "Fern — frond with sori", label: "[sporophyte] the true fern plant is the sporophyte; sori (clusters of sporangia) on the frond underside release spores by meiosis. The free-living heart-shaped prothallus is the gametophyte." },
    ],
    prompts: [
      "Both generations labelled for each specimen and marked dominant or independent.",
      "Marchantia drawn with thallus, air pores, gemma cups and one receptacle type.",
      "Fern life cycle sketched: spore → prothallus → gametes → zygote → frond.",
    ],
    tips: [
      "Marchantia specimens are dried and brittle — support the thallus when drawing, do not peel it.",
      "Sori arrangement (marginal, round, kidney-shaped) is the fastest fern identifier.",
    ],
  },

  {
    mode: "observation",
    slug: "plant-collection-and-herbarium-preservation",
    title: "Plant collection and herbarium preservation",
    goal: "Collect, press and mount a plant specimen to herbarium standard.",
    instrument: "Plant collection press (or heavy books + blotting paper), herbarium sheets, labels, needle, glue, hand lens",
    columns: [
      { key: "step", label: "Step", placeholder: "Collection" },
      { key: "detail", label: "What was done / recorded", placeholder: "flowers + fruits collected, locality noted", wide: true },
    ],
    sample: [
      { step: "Collection in the field", detail: "" },
      { step: "Pressing and changing blotting paper", detail: "" },
      { step: "Drying", detail: "" },
      { step: "Mounting on herbarium sheet", detail: "" },
      { step: "Label and data sheet", detail: "" },
    ],
    expected: [
      { key: "Collection in the field", label: "collect a specimen with flowers and fruits (or cones), roots where possible; record locality, habitat, habit, flower colour and collector name in the field notebook at once — field notes never survive from memory." },
      { key: "Pressing and changing blotting paper", label: "sheets arranged between blotting paper with the pressure applied; paper changed daily for the first few days so mould cannot start." },
      { key: "Drying", label: "dried completely but not scorched — colour and structure preserved; a brittle, crisp specimen is the standard." },
      { key: "Mounting on herbarium sheet", label: "specimen glued at the lower-right corner with strips of gummed paper; both sides shown where possible (habit + detail)." },
      { key: "Label and data sheet", label: "herbarium label carries: collection number, botanical name (once identified), locality, date, habitat, collector, and the determination label signed by the identifier." },
    ],
    prompts: [
      "Field data sheet filled in the field: locality, date, habitat, habit, flower/fruit notes.",
      "Pressed specimen mounted with a complete label.",
      "One duplicate sheet noted for the herbarium record (duplicate exchange).",
    ],
    tips: [
      "Collect more material than you think you need — most sheets are culled.",
      "Flower colour fades: note it in the field and paste a coloured sketch on the sheet.",
    ],
  },

  {
    mode: "observation",
    slug: "dissection-of-frog-digestive-system",
    title: "Frog — digestive system dissection record",
    goal: "Identify and record each organ of the frog digestive system in order.",
    instrument: "Pithed frog, dissecting tray, pins, scissors, forceps, hand lens",
    columns: [
      { key: "organ", label: "Organ", placeholder: "liver" },
      { key: "position", label: "Position / attachment", placeholder: "anterior, three lobes", wide: true },
      { key: "features", label: "Features and function", placeholder: "bile duct to stomach region" },
    ],
    sample: [
      { organ: "Mouth / buccal cavity", position: "", features: "" },
      { organ: "Oesophagus", position: "", features: "" },
      { organ: "Stomach", position: "", features: "" },
      { organ: "Liver", position: "", features: "" },
      { organ: "Gall bladder", position: "", features: "" },
      { organ: "Small intestine (duodenum–ileum)", position: "", features: "" },
      { organ: "Large intestine / cloaca", position: "", features: "" },
      { organ: "Pancreas", position: "", features: "" },
    ],
    expected: [
      { key: "Mouth / buccal cavity", label: "toothless (maxillary and vomerine teeth only), wide mouth; the tongue is attached at the front of the floor — a hinge for catching prey." },
      { key: "Oesophagus", label: "a short wide tube from the pharynx to the stomach; in a fresh specimen it is pushed aside easily." },
      { key: "Stomach", label: "a narrow J-shaped, muscular sac on the left side; the lesser curvature faces the liver." },
      { key: "Liver", label: "the largest gland — three lobes (right, left, median) of dark reddish-brown tissue; the bile duct runs to the duodenum." },
      { key: "Gall bladder", label: "a small greenish-blue sac embedded in the under-surface of the liver, storing bile." },
      { key: "Small intestine (duodenum–ileum)", label: "a long, uniform, pale pink tube forming U-shaped loops, fixed by the mesentery; the duodenum is the C-shaped first part cradled by the liver." },
      { key: "Large intestine / cloaca", label: "shorter, thicker wall than the small intestine, leading to the cloaca — the common chamber for gut, urinary and genital products." },
      { key: "Pancreas", label: "an irregular yellowish-white gland along the duodenal curve, tucked under the stomach — both exocrine (juice) and endocrine (islets)." },
    ],
    prompts: [
      "Each organ listed in the order food passes, with position noted.",
      "Liver, pancreas and gall bladder relationships drawn together (they are found as one group).",
      "One line on why the frog is a carnivore from the gut evidence (short gut, no caecum distinction).",
    ],
    tips: [
      "Work from the front backwards and keep the organs in tray order — reassembly is the check.",
      "Lift the liver gently to see the gall bladder and the pancreas beneath; do not tear the mesentery.",
    ],
  },
];