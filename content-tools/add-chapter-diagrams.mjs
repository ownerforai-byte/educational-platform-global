/**
 * Batch-add 10+ authored diagram slots to key concept JSON files.
 * Run: node content-tools/add-chapter-diagrams.mjs
 *
 * Only adds diagrams to files that have fewer than 5 diagram slots already.
 * Safe to re-run.
 */

import { readFileSync, writeFileSync, readdirSync, statSync } from "fs";
import { join, relative } from "path";
import { fileURLToPath } from "url";

const root = join(fileURLToPath(import.meta.url), "..", "..");
const conceptsRoot = join(root, "content", "notes", "concepts");

/**
 * Map of unit path → array of diagram slots.
 * Key format: "<class>/<subject>/<unit>"
 * Each slot: { caption, searchQuery }
 */
const UNIT_DIAGRAMS = {
  // ── BIOLOGY ──────────────────────────────────────────────────────────────
  "class-11/biology/introductory-microbiology": [
    { caption: "Bacterial cell structure", searchQuery: "bacterial cell structure labeled diagram" },
    { caption: "Bacteria shapes (coccus, bacillus, spirillum)", searchQuery: "bacteria shapes coccus bacillus spirillum diagram" },
    { caption: "Gram staining — positive vs negative", searchQuery: "gram positive negative bacteria cell wall structure" },
    { caption: "Binary fission in bacteria", searchQuery: "binary fission bacteria stages diagram" },
    { caption: "Bacterial growth curve", searchQuery: "bacterial growth curve lag log stationary death phase" },
    { caption: "Cyanobacteria (Nostoc) structure", searchQuery: "cyanobacteria Nostoc structure diagram" },
    { caption: "Nitrogen fixation cycle", searchQuery: "nitrogen fixation bacteria rhizobium cycle" },
    { caption: "Bacteriophage T4 structure", searchQuery: "bacteriophage T4 structure labeled diagram" },
    { caption: "Lytic vs lysogenic cycle", searchQuery: "bacteriophage lytic lysogenic cycle diagram" },
    { caption: "Prokaryote vs Eukaryote comparison", searchQuery: "prokaryotic eukaryotic cell comparison diagram" },
    { caption: "Archaebacteria habitat types", searchQuery: "archaebacteria types thermophile halophile diagram" },
  ],
  "class-11/biology/biomolecules-and-cell-biology": [
    { caption: "Cell organelles overview", searchQuery: "animal cell organelles labeled diagram" },
    { caption: "Plant cell vs Animal cell", searchQuery: "plant cell animal cell comparison diagram" },
    { caption: "Mitochondria structure", searchQuery: "mitochondria structure labeled inner outer membrane" },
    { caption: "Chloroplast structure", searchQuery: "chloroplast structure labeled thylakoid stroma" },
    { caption: "DNA double helix structure", searchQuery: "DNA double helix structure Watson Crick" },
    { caption: "Cell membrane fluid mosaic model", searchQuery: "cell membrane fluid mosaic model diagram" },
    { caption: "Mitosis stages", searchQuery: "mitosis stages prophase metaphase anaphase telophase diagram" },
    { caption: "Meiosis stages", searchQuery: "meiosis stages I II division diagram" },
    { caption: "Carbohydrate structure (glucose)", searchQuery: "glucose ring structure haworth projection diagram" },
    { caption: "Protein structure levels", searchQuery: "protein primary secondary tertiary quaternary structure diagram" },
    { caption: "Endoplasmic reticulum structure", searchQuery: "endoplasmic reticulum rough smooth structure diagram" },
  ],
  "class-11/biology/floral-diversity": [
    { caption: "Parts of a flower", searchQuery: "parts of a flower labeled diagram sepal petal stamen" },
    { caption: "Types of inflorescence", searchQuery: "types of inflorescence raceme spike panicle diagram" },
    { caption: "Dicot vs Monocot root cross-section", searchQuery: "dicot monocot root cross section diagram" },
    { caption: "Leaf venation types", searchQuery: "leaf venation reticulate parallel diagram" },
    { caption: "Stomata structure and function", searchQuery: "stomata guard cells structure diagram" },
    { caption: "Angiosperm life cycle", searchQuery: "angiosperm life cycle diagram alternation of generations" },
    { caption: "Gymnosperm (Pine) structure", searchQuery: "gymnosperm pine cone structure diagram" },
    { caption: "Phylum Bryophyta (Marchantia)", searchQuery: "Marchantia liverwort structure thallus diagram" },
    { caption: "Fern life cycle (Pteridophyta)", searchQuery: "fern life cycle sporophyte gametophyte diagram" },
    { caption: "Root system types", searchQuery: "taproot fibrous root adventitious root diagram" },
    { caption: "Seed germination stages", searchQuery: "seed germination epigeal hypogeal stages diagram" },
  ],
  "class-11/biology/faunal-diversity": [
    { caption: "Classification of Kingdom Animalia", searchQuery: "kingdom animalia classification phyla diagram" },
    { caption: "Porifera (sponge) structure", searchQuery: "porifera sponge structure labeled sycon diagram" },
    { caption: "Coelenterata (Hydra) structure", searchQuery: "hydra structure labeled cnidaria diagram" },
    { caption: "Earthworm external anatomy", searchQuery: "earthworm external anatomy labeled diagram" },
    { caption: "Cockroach digestive system", searchQuery: "cockroach digestive system labeled diagram" },
    { caption: "Fish circulatory system", searchQuery: "fish heart two-chambered circulatory system diagram" },
    { caption: "Frog life cycle (metamorphosis)", searchQuery: "frog life cycle metamorphosis tadpole diagram" },
    { caption: "Vertebrate comparison (fish to mammal)", searchQuery: "vertebrate comparison fish amphibian reptile bird mammal" },
    { caption: "Arthropod exoskeleton structure", searchQuery: "arthropod exoskeleton structure diagram" },
    { caption: "Roundworm (Ascaris) anatomy", searchQuery: "Ascaris roundworm anatomy cross section diagram" },
    { caption: "Mammalian heart chambers", searchQuery: "mammalian heart four chambers diagram labeled" },
  ],
  "class-11/biology/heredity-and-evolution": [
    { caption: "Mendel's pea plant traits", searchQuery: "Mendel pea plant traits dominant recessive diagram" },
    { caption: "Monohybrid cross Punnett square", searchQuery: "monohybrid cross Punnett square diagram" },
    { caption: "Dihybrid cross Punnett square", searchQuery: "dihybrid cross Punnett square 9:3:3:1 ratio" },
    { caption: "DNA replication fork", searchQuery: "DNA replication fork leading lagging strand diagram" },
    { caption: "Chromosomes — karyotype", searchQuery: "human karyotype chromosomes diagram 46 chromosomes" },
    { caption: "Mutation types", searchQuery: "gene mutation point substitution insertion deletion diagram" },
    { caption: "Darwin's finches adaptive radiation", searchQuery: "Darwin finches adaptive radiation Galapagos diagram" },
    { caption: "Hardy-Weinberg equilibrium", searchQuery: "Hardy Weinberg equilibrium gene pool diagram" },
    { caption: "Evolution of horse (Eohippus to Equus)", searchQuery: "horse evolution Eohippus Equus diagram" },
    { caption: "Mitosis vs Meiosis comparison", searchQuery: "mitosis meiosis comparison side by side diagram" },
    { caption: "Sex determination (XX XY)", searchQuery: "sex determination XX XY human chromosome diagram" },
  ],
  "class-11/biology/ecology": [
    { caption: "Food chain in grassland", searchQuery: "grassland food chain producer consumer decomposer diagram" },
    { caption: "Food web in aquatic ecosystem", searchQuery: "aquatic ecosystem food web diagram" },
    { caption: "Energy flow pyramid", searchQuery: "ecological pyramid energy biomass number diagram" },
    { caption: "Nitrogen cycle", searchQuery: "nitrogen cycle fixation nitrification denitrification diagram" },
    { caption: "Carbon cycle", searchQuery: "carbon cycle photosynthesis respiration diagram" },
    { caption: "Water (hydrological) cycle", searchQuery: "water cycle evaporation transpiration precipitation diagram" },
    { caption: "Ecosystem components (biotic/abiotic)", searchQuery: "ecosystem biotic abiotic components diagram" },
    { caption: "Ecological succession", searchQuery: "ecological succession primary secondary seral stages" },
    { caption: "Population growth curves (J and S)", searchQuery: "population growth J curve S curve logistic exponential" },
    { caption: "Biomes of the world map", searchQuery: "world biomes map tundra desert rainforest" },
    { caption: "Ozone layer and depletion", searchQuery: "ozone layer depletion CFCs UV radiation diagram" },
  ],

  // ── PHYSICS ──────────────────────────────────────────────────────────────
  "class-11/physics/kinematics": [
    { caption: "Displacement-time graph", searchQuery: "displacement time graph uniform non-uniform motion" },
    { caption: "Velocity-time graph", searchQuery: "velocity time graph uniform acceleration diagram" },
    { caption: "Projectile motion parabola", searchQuery: "projectile motion parabolic path components diagram" },
    { caption: "Relative velocity of two objects", searchQuery: "relative velocity two objects moving diagram" },
    { caption: "Uniform circular motion", searchQuery: "uniform circular motion centripetal acceleration diagram" },
    { caption: "Free body diagram — free fall", searchQuery: "free fall diagram gravitational acceleration g" },
    { caption: "Vector addition — parallelogram law", searchQuery: "vector addition parallelogram law triangle law diagram" },
    { caption: "Equations of motion derivation", searchQuery: "equations of motion v u at s ut diagram" },
    { caption: "Frame of reference — inertial", searchQuery: "inertial non-inertial frame of reference diagram" },
    { caption: "Components of a vector", searchQuery: "vector components horizontal vertical resolution diagram" },
    { caption: "Range and maximum height of projectile", searchQuery: "projectile range maximum height angle 45 diagram" },
  ],
  "class-11/physics/dynamics": [
    { caption: "Newton's first law — inertia", searchQuery: "Newton first law inertia rest motion diagram" },
    { caption: "Newton's second law — F=ma", searchQuery: "Newton second law force mass acceleration diagram" },
    { caption: "Newton's third law — action reaction", searchQuery: "Newton third law action reaction pair diagram" },
    { caption: "Free body diagram on inclined plane", searchQuery: "free body diagram inclined plane normal force friction" },
    { caption: "Conservation of momentum collision", searchQuery: "conservation linear momentum elastic inelastic collision" },
    { caption: "Impulse-momentum theorem", searchQuery: "impulse momentum theorem force time graph area" },
    { caption: "Torque and moment arm", searchQuery: "torque moment arm perpendicular force lever diagram" },
    { caption: "Static friction vs kinetic friction", searchQuery: "static kinetic friction force graph diagram" },
    { caption: "Equilibrium of concurrent forces", searchQuery: "equilibrium concurrent forces resultant zero diagram" },
    { caption: "Rocket propulsion momentum", searchQuery: "rocket propulsion momentum conservation diagram" },
    { caption: "Atwood machine (pulley system)", searchQuery: "Atwood machine pulley two masses diagram" },
  ],
  "class-11/physics/gravitation": [
    { caption: "Universal gravitation — inverse square", searchQuery: "universal gravitation inverse square law diagram" },
    { caption: "Gravitational field lines", searchQuery: "gravitational field lines planet diagram" },
    { caption: "Orbital velocity derivation", searchQuery: "orbital velocity circular orbit derivation diagram" },
    { caption: "Escape velocity", searchQuery: "escape velocity derivation diagram" },
    { caption: "Kepler's laws of planetary motion", searchQuery: "Kepler three laws planetary motion ellipse diagram" },
    { caption: "Variation of g with altitude", searchQuery: "variation of g with altitude depth diagram" },
    { caption: "Geostationary satellite orbit", searchQuery: "geostationary satellite orbit height diagram" },
    { caption: "Weight in a lift (apparent weight)", searchQuery: "apparent weight lift elevator acceleration diagram" },
    { caption: "Moon's orbit around Earth", searchQuery: "moon orbit earth centripetal force gravity diagram" },
    { caption: "Gravitational potential energy", searchQuery: "gravitational potential energy negative r diagram" },
    { caption: "Tidal forces — Earth and Moon", searchQuery: "tidal forces moon earth bulge diagram" },
  ],
  "class-11/physics/optics": [
    { caption: "Refraction at plane surface", searchQuery: "refraction plane surface Snell's law diagram angle" },
    { caption: "Total internal reflection", searchQuery: "total internal reflection critical angle diagram" },
    { caption: "Prism refraction and dispersion", searchQuery: "prism refraction dispersion spectrum diagram" },
    { caption: "Concave and convex lens ray diagram", searchQuery: "concave convex lens ray diagram focal point" },
    { caption: "Concave mirror ray diagram", searchQuery: "concave mirror ray diagram real virtual image" },
    { caption: "Human eye structure", searchQuery: "human eye structure labeled diagram cornea lens retina" },
    { caption: "Defects of vision correction", searchQuery: "myopia hyperopia astigmatism correction lens diagram" },
    { caption: "Interference of light (Young's double slit)", searchQuery: "Young double slit experiment interference fringes diagram" },
    { caption: "Diffraction of light", searchQuery: "diffraction light single slit pattern diagram" },
    { caption: "Electromagnetic spectrum", searchQuery: "electromagnetic spectrum wavelength frequency diagram" },
    { caption: "Optical fibre total internal reflection", searchQuery: "optical fibre total internal reflection diagram" },
  ],
  "class-11/physics/work-energy-and-power": [
    { caption: "Work done by a force (F·d·cosθ)", searchQuery: "work done force displacement angle cosine diagram" },
    { caption: "Kinetic and potential energy", searchQuery: "kinetic potential energy interchange pendulum diagram" },
    { caption: "Conservation of energy — roller coaster", searchQuery: "conservation of energy roller coaster KE PE diagram" },
    { caption: "Power-velocity graph", searchQuery: "power velocity force constant diagram" },
    { caption: "Elastic and inelastic collision energy", searchQuery: "elastic inelastic collision kinetic energy diagram" },
    { caption: "Spring potential energy", searchQuery: "spring potential energy elastic deformation Hooke's law" },
    { caption: "Work-energy theorem", searchQuery: "work energy theorem net force displacement diagram" },
    { caption: "Energy transformation diagram", searchQuery: "energy transformation mechanical electrical thermal diagram" },
    { caption: "Efficiency of a machine", searchQuery: "efficiency machine useful output input energy diagram" },
    { caption: "Gravitational PE vs height graph", searchQuery: "gravitational potential energy height linear graph" },
    { caption: "Collisions in 2D (conservation)", searchQuery: "2D collision conservation momentum vector diagram" },
  ],
  "class-11/physics/heat-and-temperature": [
    { caption: "Thermometer scales comparison", searchQuery: "Celsius Fahrenheit Kelvin thermometer scale comparison" },
    { caption: "Linear thermal expansion", searchQuery: "linear thermal expansion rod coefficient diagram" },
    { caption: "Modes of heat transfer", searchQuery: "conduction convection radiation heat transfer diagram" },
    { caption: "Specific heat capacity experiment", searchQuery: "specific heat capacity calorimeter experiment diagram" },
    { caption: "Latent heat — phase change graph", searchQuery: "latent heat water heating curve phase change graph" },
    { caption: "Gas laws (Boyle, Charles, Gay-Lussac)", searchQuery: "Boyle Charles Gay-Lussac gas laws P V T diagram" },
    { caption: "Ideal gas PV diagram (isothermal)", searchQuery: "ideal gas PV diagram isothermal adiabatic curve" },
    { caption: "Thermal conduction in a rod", searchQuery: "thermal conduction rod temperature gradient diagram" },
    { caption: "Newton's law of cooling curve", searchQuery: "Newton's law of cooling exponential decay curve" },
    { caption: "Kinetic theory of gas molecules", searchQuery: "kinetic theory gas molecules speed distribution Maxwell" },
    { caption: "Heat engine efficiency Carnot cycle", searchQuery: "Carnot cycle heat engine efficiency PV diagram" },
  ],
  "class-11/physics/electric-charges": [
    { caption: "Electric field lines around charges", searchQuery: "electric field lines positive negative charge diagram" },
    { caption: "Coulomb's law force diagram", searchQuery: "Coulomb law two charges force diagram" },
    { caption: "Electric field due to a dipole", searchQuery: "electric dipole field lines diagram" },
    { caption: "Gauss's law — closed surface", searchQuery: "Gauss law electric flux closed surface diagram" },
    { caption: "Electrostatic induction", searchQuery: "electrostatic induction charging by induction diagram" },
    { caption: "Electric potential — point charge", searchQuery: "electric potential point charge radial diagram" },
    { caption: "Equipotential surfaces", searchQuery: "equipotential surfaces electric field lines perpendicular" },
    { caption: "Capacitor — parallel plate", searchQuery: "parallel plate capacitor electric field diagram" },
    { caption: "Charge distribution on conductors", searchQuery: "charge distribution conductor sharp points diagram" },
    { caption: "Lightning rod principle", searchQuery: "lightning conductor rod discharge principle diagram" },
    { caption: "Millikan oil drop experiment", searchQuery: "Millikan oil drop experiment diagram charge electron" },
  ],

  // ── CHEMISTRY ────────────────────────────────────────────────────────────
  "class-11/chemistry/atomic-structure": [
    { caption: "Rutherford nuclear model", searchQuery: "Rutherford nuclear model gold foil experiment diagram" },
    { caption: "Bohr's atomic model energy levels", searchQuery: "Bohr atomic model energy levels hydrogen spectrum" },
    { caption: "Electron orbitals s p d f", searchQuery: "electron orbitals s p d f shape diagram" },
    { caption: "Aufbau principle orbital filling", searchQuery: "Aufbau principle orbital filling order diagram" },
    { caption: "de Broglie wave-particle duality", searchQuery: "de Broglie wave particle duality electron diagram" },
    { caption: "Heisenberg uncertainty principle", searchQuery: "Heisenberg uncertainty principle diagram" },
    { caption: "Electromagnetic spectrum and atomic spectra", searchQuery: "hydrogen emission spectrum Balmer Lyman series diagram" },
    { caption: "Quantum numbers diagram", searchQuery: "quantum numbers n l m s atomic orbital diagram" },
    { caption: "Electron configuration periodic table", searchQuery: "electron configuration periodic table period block diagram" },
    { caption: "Photoelectric effect", searchQuery: "photoelectric effect Einstein photon energy diagram" },
    { caption: "Thomson plum pudding model vs Rutherford", searchQuery: "Thomson plum pudding Rutherford model comparison" },
  ],
  "class-11/chemistry/chemical-bonding-and-shapes-of-molecules": [
    { caption: "Ionic bond formation (NaCl)", searchQuery: "ionic bond formation sodium chloride electron transfer diagram" },
    { caption: "Covalent bond — shared electron pair", searchQuery: "covalent bond shared electron pair diagram H2 O2" },
    { caption: "VSEPR theory — molecular shapes", searchQuery: "VSEPR theory molecular geometry linear bent tetrahedral" },
    { caption: "Hybridization sp sp2 sp3", searchQuery: "hybridization sp sp2 sp3 orbital overlap diagram" },
    { caption: "Polar vs non-polar molecules", searchQuery: "polar nonpolar molecule dipole moment diagram" },
    { caption: "Hydrogen bonding in water", searchQuery: "hydrogen bonding water molecules intermolecular diagram" },
    { caption: "Metallic bonding electron sea", searchQuery: "metallic bonding electron sea lattice diagram" },
    { caption: "Coordinate (dative) bond", searchQuery: "coordinate dative covalent bond lone pair diagram" },
    { caption: "Lewis dot structure examples", searchQuery: "Lewis dot structure water ammonia CO2 diagram" },
    { caption: "Bond angle in CH4 NH3 H2O", searchQuery: "bond angle methane ammonia water tetrahedral diagram" },
    { caption: "Resonance structures (benzene)", searchQuery: "benzene resonance structures delocalized electrons diagram" },
  ],
  "class-11/chemistry/states-of-matter": [
    { caption: "States of matter — solid liquid gas", searchQuery: "states of matter solid liquid gas particle arrangement" },
    { caption: "Phase diagram — water", searchQuery: "phase diagram water triple point critical point" },
    { caption: "Gas laws graphs (PV, VT, PT)", searchQuery: "Boyle Charles Gay-Lussac law graphs diagram" },
    { caption: "Kinetic molecular theory", searchQuery: "kinetic molecular theory gas particle motion diagram" },
    { caption: "van der Waals equation", searchQuery: "van der Waals real gas deviation ideal diagram" },
    { caption: "Vapour pressure and boiling", searchQuery: "vapour pressure temperature boiling point diagram" },
    { caption: "Crystalline vs amorphous solid", searchQuery: "crystalline amorphous solid structure comparison diagram" },
    { caption: "Intermolecular forces comparison", searchQuery: "intermolecular forces London dipole hydrogen bond comparison" },
    { caption: "Effusion and diffusion of gases", searchQuery: "effusion diffusion gas Graham's law diagram" },
    { caption: "Surface tension and capillarity", searchQuery: "surface tension capillary rise meniscus diagram" },
    { caption: "Ionic crystal lattice structure (NaCl)", searchQuery: "sodium chloride ionic crystal lattice structure diagram" },
  ],
  "class-11/chemistry/oxidation-and-reduction": [
    { caption: "Oxidation state changes diagram", searchQuery: "oxidation state increase decrease oxidation reduction" },
    { caption: "Electrochemical cell (galvanic)", searchQuery: "electrochemical galvanic cell anode cathode salt bridge" },
    { caption: "Electrolytic cell diagram", searchQuery: "electrolytic cell electrolysis anode cathode diagram" },
    { caption: "Copper electrolysis diagram", searchQuery: "electrolysis copper sulfate solution diagram" },
    { caption: "Half-reaction method balancing", searchQuery: "half reaction method balancing redox equation diagram" },
    { caption: "Standard electrode potential", searchQuery: "standard electrode potential hydrogen electrode diagram" },
    { caption: "Corrosion of iron (rusting)", searchQuery: "iron rusting electrochemical corrosion diagram" },
    { caption: "Activity series of metals", searchQuery: "activity series metals reactivity displacement diagram" },
    { caption: "Fuel cell (hydrogen-oxygen)", searchQuery: "hydrogen oxygen fuel cell diagram electrode reaction" },
    { caption: "Bleaching action of chlorine", searchQuery: "bleaching chlorine hypochlorite oxidation diagram" },
    { caption: "Reduction of metal oxides (smelting)", searchQuery: "reduction metal oxide smelting blast furnace diagram" },
  ],

  // ── MATHEMATICS ──────────────────────────────────────────────────────────
  "class-11/mathematics/limits-and-continuity": [
    { caption: "Limit approaching from left and right", searchQuery: "limit left right approach graph function continuity" },
    { caption: "Epsilon-delta definition of limit", searchQuery: "epsilon delta definition limit graph diagram" },
    { caption: "Discontinuity types (removable, jump, infinite)", searchQuery: "types discontinuity removable jump infinite graph" },
    { caption: "Continuity at a point graph", searchQuery: "continuous function graph point continuity diagram" },
    { caption: "Squeeze theorem illustration", searchQuery: "squeeze sandwich theorem limits graph" },
    { caption: "Trigonometric limit sin(x)/x", searchQuery: "sinx over x limit approaches 1 graph diagram" },
    { caption: "Infinite limits and asymptotes", searchQuery: "vertical horizontal asymptote limit infinity graph" },
    { caption: "Piecewise function graph", searchQuery: "piecewise function graph continuity discontinuity" },
    { caption: "One-sided limits graph", searchQuery: "one sided limit left right function graph diagram" },
    { caption: "L'Hôpital's rule application", searchQuery: "L Hopital rule 0/0 infinity form graph diagram" },
  ],
  "class-11/mathematics/differentiation": [
    { caption: "Derivative as slope of tangent", searchQuery: "derivative tangent slope secant line graph" },
    { caption: "Chain rule diagram", searchQuery: "chain rule composite function differentiation diagram" },
    { caption: "Product and quotient rule", searchQuery: "product quotient rule differentiation example diagram" },
    { caption: "Increasing and decreasing function", searchQuery: "increasing decreasing function f prime positive negative" },
    { caption: "Local maxima and minima", searchQuery: "local maxima minima critical points derivative zero graph" },
    { caption: "Concavity and inflection point", searchQuery: "concavity inflection point second derivative graph" },
    { caption: "Implicit differentiation example", searchQuery: "implicit differentiation circle ellipse diagram" },
    { caption: "Tangent and normal to a curve", searchQuery: "tangent normal to curve perpendicular slope diagram" },
    { caption: "Related rates diagram", searchQuery: "related rates ladder wall problem diagram" },
    { caption: "Rolle's theorem and MVT", searchQuery: "Rolle theorem mean value theorem graph diagram" },
    { caption: "Logarithmic differentiation", searchQuery: "logarithmic differentiation y=x^x natural log" },
  ],
  "class-11/mathematics/trigonometry": [
    { caption: "Unit circle with angles and coordinates", searchQuery: "unit circle angles degrees radians coordinates diagram" },
    { caption: "Sine and cosine graphs", searchQuery: "sine cosine graph period amplitude phase shift" },
    { caption: "Tangent and cotangent graphs", searchQuery: "tangent cotangent graph asymptotes period diagram" },
    { caption: "Right triangle trigonometry (SOH CAH TOA)", searchQuery: "right triangle trigonometry SOHCAHTOA diagram" },
    { caption: "Trigonometric identities diagram", searchQuery: "trigonometric identities Pythagorean sin cos tan diagram" },
    { caption: "Sine rule triangle", searchQuery: "sine rule triangle sides angles diagram" },
    { caption: "Cosine rule triangle", searchQuery: "cosine rule triangle labeled a b c angle diagram" },
    { caption: "Inverse trigonometric function graphs", searchQuery: "inverse sine cosine tangent function graph domain range" },
    { caption: "Double angle formulas", searchQuery: "double angle formula sin 2A cos 2A diagram" },
    { caption: "Solution of a triangle — ambiguous case", searchQuery: "ambiguous case triangle sine rule two solutions" },
    { caption: "Polar coordinates and trigonometry", searchQuery: "polar coordinates r theta conversion diagram" },
  ],
  "class-11/mathematics/vectors": [
    { caption: "Vector addition (triangle and parallelogram)", searchQuery: "vector addition triangle parallelogram law diagram" },
    { caption: "Unit vector components (i, j, k)", searchQuery: "unit vector i j k components 3D diagram" },
    { caption: "Dot product (scalar product)", searchQuery: "dot product scalar product angle between vectors diagram" },
    { caption: "Cross product (vector product)", searchQuery: "cross product vector product right hand rule diagram" },
    { caption: "Position vector in coordinate plane", searchQuery: "position vector origin coordinate diagram" },
    { caption: "Vector projection diagram", searchQuery: "vector projection component onto another vector diagram" },
    { caption: "Linear dependence of vectors", searchQuery: "linear dependence vectors collinear parallel diagram" },
    { caption: "Magnitude of a 3D vector", searchQuery: "magnitude 3D vector formula Pythagorean theorem" },
    { caption: "Angle between two vectors", searchQuery: "angle between two vectors dot product formula diagram" },
    { caption: "Section formula position vector", searchQuery: "section formula internal external division position vector" },
    { caption: "Vector polygon law", searchQuery: "polygon law vector addition closed figure diagram" },
  ],
};

function readJson(path) {
  try {
    return JSON.parse(readFileSync(path, "utf-8"));
  } catch {
    return null;
  }
}

function walk(dir) {
  const files = [];
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) files.push(...walk(full));
    else if (name.endsWith(".json")) files.push(full);
  }
  return files;
}

let updated = 0;
let skipped = 0;

for (const [unitKey, diagrams] of Object.entries(UNIT_DIAGRAMS)) {
  const unitDir = join(conceptsRoot, unitKey.replace(/\//g, "/"));

  let files;
  try {
    files = readdirSync(unitDir).filter((f) => f.endsWith(".json"));
  } catch {
    console.warn(`  SKIP — dir not found: ${unitDir}`);
    continue;
  }

  for (const file of files) {
    const fullPath = join(unitDir, file);
    const d = readJson(fullPath);
    if (!d) continue;

    const existing = Array.isArray(d.diagrams) ? d.diagrams : [];

    // Only add if fewer than 5 existing slots (don't clobber already-enriched files)
    if (existing.length >= 5) {
      skipped++;
      continue;
    }

    // Build slots from the unit diagram list
    const slots = diagrams.map((s) => ({
      caption: s.caption,
      imageUrl: s.imageUrl ?? null,
      searchQuery: s.searchQuery,
    }));

    d.diagrams = slots;
    writeFileSync(fullPath, JSON.stringify(d, null, 2), "utf-8");
    updated++;
    console.log(`  ✅ ${unitKey}/${file}`);
  }
}

console.log(`\nDone. Updated: ${updated}  Skipped (already rich): ${skipped}`);
