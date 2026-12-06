// Biology — empty-tab fill data, part 3: Class 11 — faunal diversity and
// biota & environment.

export const TOPICS = {
  "protista-protozoa": {
    exercises: [
      { id: "1", question: "Outline the general features and classification of Protista.", steps: ["Eukaryotic, mostly unicellular", "Locomotion — pseudopodia, flagella, cilia", "Nutrition — autotrophic and heterotrophic", "Groups: protozoa, slime moulds, algae-like protists"], answer: "Eukaryotic micro-organisms of great nutritional and locomotor diversity." },
      { id: "2", question: "Classify protozoa up to class with examples.", steps: ["Sarcodina/Rhizopoda — pseudopodia (Amoeba)", "Mastigophora/Flagellata — flagella (Trypanosoma)", "Ciliata — cilia (Paramecium)", "Sporozoa — no locomotion, parasitic (Plasmodium)"], answer: "Four protozoan classes keyed by locomotor organelles." },
    ],
    numericals: ["Class-matching drill: assign eight protozoans to classes by their locomotor structures."],
    examNotes: ["Classification answers must include the keying character — locomotion type for protozoa."],
    mcs: [
      { question: "Plasmodium belongs to:", options: ["Ciliata", "Sporozoa", "Sarcodina", "Flagellata"], answer: "B", explanation: "Non-motile parasite." },
      { question: "Pseudopodia characterise:", options: ["Amoeba", "Paramecium", "Euglena", "Plasmodium"], answer: "A", explanation: "Flowing false feet." },
    ],
    specialNotes: ["Protista are eukaryotes unlike Monera — state this distinction when comparing kingdoms."],
    importantNotes: ["Protista: eukaryotic, mostly unicellular, diverse nutrition.", "Protozoan classes by locomotion: pseudopodia, flagella, cilia, none."],
    confusion: ["❌ Protists are bacteria. ✅ They are eukaryotes — nucleated, like all other kingdoms."],
    practice: ["Key four protozoans by locomotion.", "Write one diagnostic feature per class."],
    practiceQuestions: ["Question bank: classification + locomotion + examples."],
  },
  "paramecium-plasmodium": {
    exercises: [
      { id: "1", question: "Describe the structure, habits and reproduction of Paramecium caudatum.", steps: ["Slipper-shaped, ciliated; oral groove, contractile vacuoles", "Micronucleus + macronucleus", "Asexual — transverse binary fission", "Sexual — conjugation between compatible mating types"], answer: "A ciliate with dual nuclei, fission asexually and conjugation sexually." },
      { id: "2", question: "Describe the structure and life cycle of Plasmodium vivax.", steps: ["Hosts — human (intermediate) + female Anopheles (definitive)", "Sporozoites injected → liver schizogony → merozoites → RBCs", "Erythrocytic cycle — trophozoite, schizont, merozoites; periodic fever", "Gametocytes taken up by mosquito; sporogony in mosquito"], answer: "A digenetic life cycle alternating schizogony in humans and sporogony in the mosquito." },
    ],
    numericals: ["Cycle-ordering drill: sequence ten Plasmodium life-cycle stages."],
    examNotes: ["Life-cycle answers need hosts named with roles (definitive/intermediate) — this framing earns marks."],
    mcs: [
      { question: "The definitive host of Plasmodium is:", options: ["Human", "Female Anopheles mosquito", "Male mosquito", "Monkey"], answer: "B", explanation: "Sexual cycle site." },
      { question: "Paramecium reproduces asexually by:", options: ["Budding", "Transverse binary fission", "Longitudinal fission", "Sporulation"], answer: "B", explanation: "Crosswise division." },
    ],
    specialNotes: ["Malarial fever periodicity (tertian — every 48 h) links to the erythrocytic cycle — a favourite question."],
    importantNotes: ["Paramecium: ciliature, dual nuclei, fission + conjugation.", "Plasmodium: digenetic cycle; Anopheles is the definitive host."],
    confusion: ["❌ Plasmodium's definitive host is human. ✅ Sexual reproduction occurs in the mosquito — that makes it definitive."],
    practice: ["Draw the Plasmodium cycle as a flow diagram.", "Label a Paramecium from memory."],
    practiceQuestions: ["Question bank: structure + cycles + host roles."],
  },
  "plasmodium-economic": {
    exercises: [
      { id: "1", question: "Discuss the harmful effects of Plasmodium falciparum and malaria control.", steps: ["Malignant tertian malaria — high fever, anaemia", "Complications — cerebral malaria, blackwater fever", "Control — vector control (nets, larvicides), drugs, vaccination", "Economic burden — absenteeism, health costs"], answer: "Falciparum causes the deadliest malaria; control combines vector, drug and vaccine strategies." },
    ],
    numericals: ["Prevention drill: list six control measures grouped by personal vs community level."],
    examNotes: ["Harmful-effects answers should separate symptoms from complications; control answers should be grouped."],
    mcs: [
      { question: "The most dangerous human malaria is caused by:", options: ["P. vivax", "P. falciparum", "P. ovale", "P. malariae"], answer: "B", explanation: "Malignant tertian." },
      { question: "Mosquito nets exemplify:", options: ["Drug control", "Vector control", "Vaccination", "Genetic control"], answer: "B", explanation: "Blocking transmission." },
    ],
    specialNotes: ["Nepal's malaria situation is low-endemic — cite LLIN distribution as the local control example."],
    importantNotes: ["P. falciparum — malignant tertian malaria with severe complications.", "Control: vector management, chemotherapy, immunisation."],
    confusion: ["❌ Malaria spreads by all mosquitoes. ✅ Only female Anopheles transmits Plasmodium."],
    practice: ["Group six control measures by strategy type.", "Write one paragraph on malaria's economic cost."],
    practiceQuestions: ["Question bank: effects + complications + control."],
  },
  "animalia-phyla": {
    exercises: [
      { id: "1", question: "Explain the levels of organisation, body plans, symmetry, cavities and segmentation in animals.", steps: ["Organisation — protoplasmic → tissue → organ → organ-system", "Body plan — cell aggregate vs blind sac vs tube-within-tube", "Symmetry — asymmetry, radial, bilateral", "Body cavity — acoelomate, pseudocoelomate, coelomate", "Segmentation — metameric (earthworm)"], answer: "Animals are graded by organisation, plan, symmetry, cavity and segmentation." },
      { id: "2", question: "Classify animal phyla up to class with diagnostic features.", steps: ["Porifera — pores, spongin; no true tissues", "Cnidaria — cnidoblasts, radial symmetry", "Platyhelminthes — flat, acoelomate", "Nematoda — round, pseudocoelomate", "Annelida — segmented coelomates; Arthropoda — jointed legs, exoskeleton; Mollusca, Echinodermata, Chordata"], answer: "Phyla keyed by body plan, symmetry and cavity innovations." },
    ],
    numericals: ["Keying drill: assign ten animals to their phyla with one diagnostic feature each."],
    examNotes: ["Phylum answers live on diagnostic characters — always attach the defining feature."],
    mcs: [
      { question: "Cnidoblasts are found in:", options: ["Porifera", "Cnidaria", "Annelida", "Arthropoda"], answer: "B", explanation: "Stinging cells." },
      { question: "Pseudocoelom characterises:", options: ["Platyhelminthes", "Nematoda", "Annelida", "Chordata"], answer: "B", explanation: "False body cavity." },
    ],
    specialNotes: ["Evolution of the coelom (acoelo → pseudo → true) is the storyline — present phyla in that order."],
    importantNotes: ["Animal grades: organisation, plan, symmetry, cavity, segmentation.", "Phyla keyed by structural innovations."],
    confusion: ["❌ Symmetry and segmentation are the same. ✅ Symmetry is body-plan mirroring; segmentation is repeated body units."],
    practice: ["Key ten animals to phyla.", "Draw the coelom-evolution sequence."],
    practiceQuestions: ["Question bank: phyla diagnostics + body-plan grades."],
  },
  "earthworm-general": {
    exercises: [
      { id: "1", question: "Describe the habit, habitat and external features of Pheretima posthuma.", steps: ["Nocturnal, moist soil, burrowing; respiration through skin", "Segments — metameric; clitellum; setae", "Prostomium, peristomium; dorsal pores; genital papillae", "Sexual dimorphism absent — hermaphrodite"], answer: "A nocturnal hermaphrodite burrower with metameric segmentation and clitellum." },
      { id: "2", question: "Describe the digestive system of earthworm.", steps: ["Mouth → buccal cavity → pharynx (pumping)", "Oesophagus → gizzard (grinding) → stomach", "Intestine with typhlosole (surface area)", "Rectum → anus; feeding — decaying organic matter"], answer: "A straight tube with grinding gizzard and typhlosole-enhanced intestine." },
    ],
    numericals: ["Labelling drill: draw the earthworm's digestive tract with eight labelled parts."],
    examNotes: ["System answers score by sequence + one function per organ — write both."],
    mcs: [
      { question: "The grinding organ in the earthworm gut is the:", options: ["Pharynx", "Gizzard", "Crop", "Typhlosole"], answer: "B", explanation: "Cuticular grinding." },
      { question: "Earthworm respires through:", options: ["Lungs", "Moist skin", "Gills", "Tracheae"], answer: "B", explanation: "Cutaneous respiration." },
    ],
    specialNotes: ["Typhlosole increases absorptive area — explain its function, not just its name."],
    importantNotes: ["External: metameres, clitellum, setae; hermaphrodite.", "Digestion: pharynx-pump → gizzard-grind → typhlosole intestine."],
    confusion: ["❌ Earthworms have separate sexes. ✅ They are hermaphrodites — cross-fertilisation still required."],
    practice: ["Draw the alimentary canal labelled.", "List five external features."],
    practiceQuestions: ["Question bank: external + digestive + habit."],
  },
  "earthworm-excretory-nervous": {
    exercises: [
      { id: "1", question: "Describe the excretory system with types of nephridia.", steps: ["Nephridia — coiled excretory tubules, one per segment mostly", "Septal — open into intestine (enteronephric)", "Integumentary — open to exterior (exonephric)", "Pharyngeal nephridia — ducts to buccal cavity", "Function — urea/ammonia removal, water balance"], answer: "Three nephridia types classified by location and duct opening." },
      { id: "2", question: "Describe the nervous system of earthworm.", steps: ["Circum-pharyngeal ring — dorsal brain (cerebral ganglia) + ventral nerve cord", "Segmental ganglia and nerves", "Reflex arc concept", "Sensory — epidermal receptors, no eyes"], answer: "A ladder plan: brain ring plus ventral ganglionated cord." },
    ],
    numericals: ["Type-matching drill: match the three nephridia types to location and duct."],
    examNotes: ["Enteronephric vs exonephric (intestine vs skin opening) is the standard distinction question."],
    mcs: [
      { question: "Septal nephridia open into:", options: ["Skin", "Intestine", "Dorsal pores", "Nephridiopores"], answer: "B", explanation: "Enteronephric conservation." },
      { question: "The earthworm 'brain' is:", options: ["Ventral cord", "Bilateral cerebral ganglia", "Single ganglion", "Spinal cord"], answer: "B", explanation: "Dorsal ganglionic pair." },
    ],
    specialNotes: ["Enteronephric nephridia recycle water into the gut — explain the adaptive value."],
    importantNotes: ["Nephridia: septal (enteronephric), integumentary (exonephric), pharyngeal.", "Nervous system: brain ring + ventral cord with segmental ganglia."],
    confusion: ["❌ All nephridia open to the outside. ✅ Only integumentary ones do; septal open into the intestine."],
    practice: ["Draw the septal nephridium labelled.", "Sketch the nervous-system diagram."],
    practiceQuestions: ["Question bank: nephridia types + nervous plan."],
  },
  "earthworm-reproductive": {
    exercises: [
      { id: "1", question: "Describe the male and female reproductive systems of earthworm and the process of copulation.", steps: ["Male — two pairs testes in seminal vesicles, vasa deferentia, prostate glands", "Female — one pair ovaries, oviducts, spermathecae (storage)", "Cross-fertilisation despite hermaphroditism", "Copulation — ventral contact, head-to-tail; mutual sperm exchange", "Cocoon — clitellum secretes; young emerge as worms (no larva)"], answer: "Hermaphrodite systems with cross-fertilisation and clitellar cocoon formation." },
    ],
    numericals: ["Sequence drill: order copulation-to-cocoon events in five steps."],
    examNotes: ["Hermaphrodite + cross-fertilisation is the subtle point — say both, not just hermaphrodite."],
    mcs: [
      { question: "Sperm is stored in the earthworm's:", options: ["Seminal vesicles", "Spermathecae", "Ovaries", "Prostates"], answer: "B", explanation: "Partner sperm storage." },
      { question: "The cocoon is secreted by:", options: ["Setae", "Clitellum", "Nephridia", "Prostates"], answer: "B", explanation: "Glandular band." },
    ],
    specialNotes: ["Direct development (no larva) distinguishes earthworm from many annelids — quote it."],
    importantNotes: ["Reproductive systems: testes+vesicles, ovaries+spermathecae.", "Copulation → cocoon → direct development."],
    confusion: ["❌ Hermaphrodites self-fertilise. ✅ Earthworms cross-fertilise — spermathecae store the partner's sperm."],
    practice: ["Draw the reproductive system labelled.", "Write the cocoon-formation sequence."],
    practiceQuestions: ["Question bank: systems + copulation + cocoon."],
  },
  "frog-general": {
    exercises: [
      { id: "1", question: "Describe the habit, habitat and external features of Rana tigrina.", steps: ["Amphibian — aquatic and terrestrial phases; hibernation/aestivation", "Skin — moist, scaleless, glandular; respiration role", "Body parts — head, trunk; no neck/tail (adult)", "Limbs — webbed hind feet; eyes with nictitating membrane; tympanum"], answer: "An amphibious tetrapod with moist glandular skin and swimming adaptations." },
      { id: "2", question: "Why is the frog a good laboratory specimen?", steps: ["Appropriate size and availability", "Clear organ systems visible", "Amphibian — bridges aquatic/terrestrial study", "Ethical and practical convenience"], answer: "Size, clarity and availability make the frog a standard dissection model." },
    ],
    numericals: ["External-features drill: label ten external structures of the frog."],
    examNotes: ["Link each external feature to its function (nictitating membrane → underwater vision)."],
    mcs: [
      { question: "The frog's third eyelid is the:", options: ["Tympanum", "Nictitating membrane", "Cornea", "Sclera"], answer: "B", explanation: "Underwater protection." },
      { question: "Frog skin is:", options: ["Dry and scaly", "Moist and glandular", "Hairy", "Keratinised"], answer: "B", explanation: "Cutaneous respiration." },
    ],
    specialNotes: ["Aestivation (summer) vs hibernation (winter) — define both with the frog as the example."],
    importantNotes: ["Frog external: webbed feet, nictitating membrane, tympanum, moist skin.", "Amphibian dual life drives its adaptations."],
    confusion: ["❌ Frogs drink water through the mouth. ✅ They absorb water through the skin (drinking patch)."],
    practice: ["Label the frog's external features.", "Explain three adaptations in sentences."],
    practiceQuestions: ["Question bank: external features + habits + adaptations."],
  },
  "frog-systems": {
    exercises: [
      { id: "1", question: "Describe the frog's digestive system.", steps: ["Alimentary canal — mouth/buccal cavity, pharynx, oesophagus, stomach, intestine, cloaca", "Digestive glands — liver, pancreas", "Hepatic portal system", "Digestion — enzymes and their substrates"], answer: "A short canal with liver and pancreas supporting complete digestion." },
      { id: "2", question: "Describe the blood-vascular system and heart mechanism.", steps: ["Three-chambered heart — two atria, one ventricle", "Sinus venosus, truncus arteriosus", "Double circulation — pulmonary and systemic circuits", "Mixed blood in ventricle — incomplete separation"], answer: "A three-chambered heart pumping mixed blood through double circulation." },
    ],
    numericals: ["Circulation drill: trace a blood drop from body → heart → lungs → heart → body."],
    examNotes: ["'Why mixed blood?' is the standard follow-up — explain the single ventricle consequence."],
    mcs: [
      { question: "The frog heart has:", options: ["Two chambers", "Three chambers", "Four chambers", "One chamber"], answer: "B", explanation: "Two atria + one ventricle." },
      { question: "The frog's large digestive gland is the:", options: ["Spleen", "Liver", "Kidney", "Gall bladder"], answer: "B", explanation: "Bile and metabolism." },
    ],
    specialNotes: ["Respiration: cutaneous, buccopharyngeal and pulmonary — three modes with conditions for each."],
    importantNotes: ["Digestion: short canal + liver/pancreas.", "Circulation: 3-chambered heart, double circulation, mixed blood."],
    confusion: ["❌ The frog heart fully separates oxygenated and deoxygenated blood. ✅ One ventricle allows mixing — a amphibian limitation."],
    practice: ["Draw the frog heart labelled.", "Trace double circulation in six steps."],
    practiceQuestions: ["Question bank: digestion + heart + respiration modes."],
  },
  "frog-reproductive": {
    exercises: [
      { id: "1", question: "Describe the male and female reproductive systems of the frog.", steps: ["Male — paired testes, vasa efferentia, Bidder's canal, urinogenital ducts; vocal sacs", "Female — paired ovaries, oviducts with uterus; ovulation seasonal", "Sexual dimorphism — nuptial pad, vocal sac in male", "External fertilisation — amplexus, spawning"], answer: "Paired gonads with ducts; fertilisation external during amplexus." },
    ],
    numericals: ["Sequence drill: order amplexus → spawning → fertilisation → tadpole stages."],
    examNotes: ["Sexual dimorphism features (vocal sac, nuptial pad) are quick MCQ marks — memorise them."],
    mcs: [
      { question: "The male frog's mating call organ is the:", options: ["Tympanum", "Vocal sac", "Nuptial pad", "Cloaca"], answer: "B", explanation: "Sound amplifier." },
      { question: "Frog fertilisation is:", options: ["Internal", "External in water", "Internal in soil", "None"], answer: "B", explanation: "Water-mediated." },
    ],
    specialNotes: ["Metamorphosis (egg → tadpole → frog) links reproduction to development — mention larval adaptations."],
    importantTasks: ["Draw the female frog urogenital system labelled from memory."],
    importantNotes: ["Reproduction: paired gonads, external fertilisation during amplexus.", "Dimorphism: vocal sac and nuptial pad mark the male."],
    confusion: ["❌ Frogs fertilise internally. ✅ Eggs and sperm are shed in water — external fertilisation."],
    practice: ["Draw the female urogenital system.", "Order breeding-season events."],
    practiceQuestions: ["Question bank: systems + dimorphism + fertilisation."],
  },
  "animal-adaptation": {
    exercises: [
      { id: "1", question: "Explain aquatic, terrestrial and volant adaptations with examples.", steps: ["Aquatic — streamlined body, fins, gills, swim bladder (fish)", "Terrestrial — lungs, limbs, water conservation (reptiles, mammals)", "Volant — wings, feathers, hollow bones (birds); gliding membranes (flying squirrel)", "Link each feature to its challenge"], answer: "Each habitat imposes challenges answered by matching structural adaptations." },
    ],
    numericals: ["Adaptation drill: group ten adaptations by habitat type."],
    examNotes: ["Adaptation answers must pair feature ↔ challenge — floating features earn little."],
    mcs: [
      { question: "Hollow bones adapt birds for:", options: ["Digestion", "Flight (weight reduction)", "Swimming", "Digging"], answer: "B", explanation: "Light skeleton." },
      { question: "A swim bladder controls:", options: ["Temperature", "Buoyancy", "Vision", "Hearing"], answer: "B", explanation: "Depth regulation." },
    ],
    specialNotes: ["Define primary vs secondary aquatic adaptations if asked — cetaceans are secondarily aquatic."],
    importantNotes: ["Habitats: aquatic, terrestrial, volant — each with signature adaptations.", "Adaptation = structure matched to environmental challenge."],
    confusion: ["❌ Adaptations are chosen by animals. ✅ They evolve by selection — no intention involved."],
    practice: ["Match ten features to habitats.", "Explain one volant adaptation in five steps."],
    practiceQuestions: ["Question bank: adaptation types + examples."],
  },
  "animal-behavior": {
    exercises: [
      { id: "1", question: "Define reflex action, taxes, dominance and leadership with examples.", steps: ["Reflex — involuntary, rapid, spinal response (knee-jerk)", "Taxes — oriented movement toward/away stimulus (moth to light)", "Dominance — hierarchy in groups (wolf pack order)", "Leadership — experienced individuals guiding groups (elephant matriarch)"], answer: "Behaviour graded from reflexes to social organisation." },
    ],
    numericals: ["Behaviour drill: classify ten behaviours as reflex, taxis or social."],
    examNotes: ["Behaviour terms need a definition + one animal example — the pair is the full answer."],
    mcs: [
      { question: "Moths flying to light show:", options: ["Reflex", "Positive phototaxis", "Dominance", "Migration"], answer: "B", explanation: "Stimulus-orientation." },
      { question: "Reflex actions are processed mainly in the:", options: ["Cerebrum", "Spinal cord (and lower centres)", "Skin", "Lungs"], answer: "B", explanation: "Fast, involuntary routing." },
    ],
    specialNotes: ["Innate vs learned behaviour distinction frames all behaviour answers — state it first."],
    importantNotes: ["Behaviour spectrum: reflex → taxis → social dominance/leadership.", "Each term needs an example to score."],
    confusion: ["❌ All behaviour is learned. ✅ Reflexes and taxes are innate — inherited neural programs."],
    practice: ["Classify ten behaviours by type.", "Explain dominance hierarchy in five sentences."],
    practiceQuestions: ["Question bank: definitions + classification."],
  },
  "fish-bird-migration": {
    exercises: [
      { id: "1", question: "Explain fish migration and its types.", steps: ["Catadromous — live in fresh, breed in sea (eels)", "Anadromous — live in sea, breed in fresh (salmon)", "Oceanodromous — within seas (tuna)", "Causes — breeding, feeding, climate"], answer: "Migration types keyed by the direction between fresh and salt water." },
      { id: "2", question: "Explain bird migration and its causes.", steps: ["Seasonal movement — breeding/wintering grounds", "Causes — food, climate, photoperiod, breeding", "Navigation — sun, stars, magnetic sense", "Examples — Siberian cranes to Nepal's wetlands"], answer: "Photoperiod-triggered seasonal journeys guided by celestial and magnetic cues." },
    ],
    numericals: ["Type-matching drill: assign five species to migration types."],
    examNotes: ["Catadromous vs anadromous direction is easily flipped — anchor with eel vs salmon."],
    mcs: [
      { question: "Salmon migrate:", options: ["Sea → river to breed", "River → sea to breed", "Never", "Vertically only"], answer: "A", explanation: "Anadromous." },
      { question: "Bird migration is triggered mainly by:", options: ["Hunger daily", "Photoperiod and season", "Noise", "Colour"], answer: "B", explanation: "Day-length cue." },
    ],
    specialNotes: ["Nepal link: winter migratory birds in Koshi/Chitwan wetlands — a local example for answers."],
    importantNotes: ["Fish migration: catadromous, anadromous, oceanodromous.", "Bird migration: photoperiod-triggered, magnetically and celestial navigated."],
    confusion: ["❌ Migration = random wandering. ✅ It is predictable, seasonal, round-trip movement."],
    practice: ["Match five species to migration types.", "List four migration causes."],
    practiceQuestions: ["Question bank: types + causes + navigation."],
  },
  "environmental-pollution": {
    exercises: [
      { id: "1", question: "Discuss sources, effects and control of air, water and soil pollution.", steps: ["Air — vehicles, industry; effects: respiratory disease, acid rain; control: standards, filters, fuel quality", "Water — sewage, industry, agriculture; effects: disease, eutrophication; control: treatment, standards", "Soil — pesticides, solid waste; effects: toxicity, fertility loss; control: composting, IPM", "Nepal examples — Kathmandu air, river pollution"], answer: "Each pollution type analysed as source → effect → control with local grounding." },
    ],
    numericals: ["Source–effect–control drill: complete a three-column table for air, water, soil."],
    examNotes: ["Pollution answers score by the triple (source, effect, control) for EACH type — treat them separately."],
    mcs: [
      { question: "Eutrophication results from:", options: ["Nutrient enrichment of water bodies", "Air drying", "Soil cooling", "Wind"], answer: "A", explanation: "Algal bloom → oxygen crash." },
      { question: "The primary Kathmandu air pollutant source is:", options: ["Volcanoes", "Vehicles and brick kilns", "Forest fires only", "Oceans"], answer: "B", explanation: "Urban emissions." },
    ],
    specialNotes: ["One Nepali case per pollution type grounds the answer — Kathmandu air, Bagmati water, plastic waste."],
    importantNotes: ["Pollution triple: sources, effects, controls — per medium.", "Local cases: Kathmandu air, Bagmati river, pesticide-laden soils."],
    confusion: ["❌ Pollution is only industrial. ✅ Domestic, agricultural and mobile sources all contribute — often more than industry."],
    practice: ["Build the three-column pollution table.", "Propose one control measure for a local issue."],
    practiceQuestions: ["Question bank: triple per type + local examples."],
  },
  "pesticides": {
    exercises: [
      { id: "1", question: "Classify pesticides and discuss their effects.", steps: ["Insecticides — organochlorines (DDT), organophosphates, carbamates", "Herbicides, fungicides, rodenticides", "Benefits — crop protection, vector control", "Harms — bioaccumulation, resistance, non-target kills", "Alternatives — IPM, biological control"], answer: "Pesticides protect crops but bioaccumulate and breed resistance; integrated management reduces harm." },
    ],
    numericals: ["Bioaccumulation drill: sketch DDT magnification through a food chain."],
    examNotes: ["Bioaccumulation + biomagnification must be distinguished — concentration up the food chain is biomagnification."],
    mcs: [
      { question: "DDT is a(n):", options: ["Herbicide", "Organochlorine insecticide", "Fungicide", "Fertiliser"], answer: "B", explanation: "Persistent chlorine compound." },
      { question: "Increasing toxin concentration up a food chain is:", options: ["Bioaccumulation", "Biomagnification", "Eutrophication", "Fixation"], answer: "B", explanation: "Trophic-level amplification." },
    ],
    specialNotes: ["Silent Spring's DDT story is the classic evidence — one sentence of context helps."],
    importantNotes: ["Pesticide classes: insecticides, herbicides, fungicides.", "Harms: persistence, biomagnification, resistance; IPM as the answer."],
    confusion: ["❌ Bioaccumulation and biomagnification are synonyms. ✅ Accumulation is within one organism; magnification is across the food chain."],
    practice: ["Draw a DDT biomagnification chain.", "List three IPM components."],
    practiceQuestions: ["Question bank: classes + effects + alternatives."],
  },
};
